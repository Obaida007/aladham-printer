# النشر: واجهةٌ ساكنة وخدمةٌ خلفها

هذه طريقة النشر التي تشبه لارفيل: مجلدُ ملفّاتٍ ساكنة يخدمه nginx مباشرةً،
وخلفه خدمةٌ واحدة تُشغَّل مرّة وتبقى.

| الطبقة | في لارفيل | هنا |
|---|---|---|
| الواجهة | `public/` | `apps/web/out/` — HTML و JS و CSS، يخدمها nginx |
| الخدمة | `php-fpm` | `node dist/main` تحت systemd، على المنفذ ٤٠٠١ |
| القاعدة | MySQL | PostgreSQL |

الفرق الوحيد الجوهري: `php-fpm` يُشغَّل من النظام ويُنهي العملية بعد كل
طلب، أما Nest فعمليةٌ **واحدة باقية** تُدار بـ systemd. لا بديل عن ذلك،
فهي تحمل مسبح الاتصالات ومُعالِج Prisma.

---

## ١ — البناء على جهازك

لا يُبنى على السيرفر: `node_modules` وحدها أضعافُ حجم المشروع، وبناء
الواجهة يحتاج ذاكرةً قد لا تتوفّر على خادمٍ صغير.

```powershell
pnpm install
pnpm --filter @printer/domain build
pnpm --filter @printer/web build:static
```

والناتج `apps/web/out` — نحو ٢٫٥ ميغابايت، ٩٧ ملفاً.

> **تنبيه:** الخدمة لا تُبنى على ويندوز لترفع إلى لينكس. ‏Prisma يُنزّل
> محرّكاً ثنائياً لنظام البناء (`query_engine-windows.dll.node`)، ولن
> يعمل على السيرفر. الخدمة تُبنى على السيرفر نفسه، والواجهة وحدها هي
> التي تُبنى عندك وتُرفع.

---

## ٢ — ما يُرفَع

- `apps/web/out/` ← الواجهة المبنيّة (من جهازك)
- مصدر الخدمة: `apps/api` و `packages/domain` و ملفّات الجذر
  (`package.json`، `pnpm-workspace.yaml`، `pnpm-lock.yaml`)

---

## ٣ — على السيرفر

```bash
cd /var/www/aladham

# الخدمة: تُبنى هنا ليأتي محرّك Prisma لنظام لينكس
pnpm install --prod=false
pnpm --filter @printer/domain build
pnpm --filter @printer/api exec prisma generate
pnpm --filter @printer/api exec prisma migrate deploy
pnpm --filter @printer/api build
```

وملف البيئة `apps/api/.env`:

```
DATABASE_URL=postgresql://aladham:<كلمة السر>@localhost:5432/aladham
PORT=4001
```

‏`CORS_ORIGIN` لا يلزم: الواجهة والخدمة على الأصل نفسه، فالمتصفّح لا
يرى طلباً عابراً للأصول أصلاً.

---

## ٤ — الخدمة تحت systemd

`/etc/systemd/system/aladham-api.service`:

```ini
[Unit]
Description=Aladham API
After=network.target postgresql.service

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/aladham/apps/api
EnvironmentFile=/var/www/aladham/apps/api/.env
ExecStart=/usr/bin/node dist/main
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now aladham-api
sudo systemctl status aladham-api
```

---

## ٥ — nginx

`/etc/nginx/sites-available/aladham.al-sahil.net`:

```nginx
server {
    listen 80;
    server_name aladham.al-sahil.net;

    root /var/www/aladham/apps/web/out;
    index index.html;

    # الخدمة: كل ما تحت /api يذهب إلى Nest
    location /api/ {
        proxy_pass http://127.0.0.1:4001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # التصدير يكتب /cards.html لا /cards/index.html، فيلزم تجريب .html
    location / {
        try_files $uri $uri.html $uri/index.html /404.html;
    }

    # الملفّات المبصومة لا تتغيّر أبداً: اسمها يحمل بصمة محتواها
    location /_next/static/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # صفحات HTML لا تُخزَّن: وإلا بقي المستخدم على نسخةٍ قديمة بعد التحديث
    location ~* \.html$ {
        add_header Cache-Control "no-cache";
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/aladham.al-sahil.net /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d aladham.al-sahil.net
```

---

## ٦ — التحديث بعد ذلك

عند تغيير الواجهة وحدها — وهو الأغلب — لا تُلمَس الخدمة:

```bash
rsync -a --delete out/ root@السيرفر:/var/www/aladham/apps/web/out/
```

لا إعادة تشغيل ولا انقطاع: nginx يقرأ الملفّات الجديدة من الطلب التالي.

وعند تغيير الخدمة:

```bash
cd /var/www/aladham
pnpm --filter @printer/api build
sudo systemctl restart aladham-api
```

---

## ٧ — ما يبقى ناقصاً

**البرنامج بلا تحقّق هويّة.** لا تسجيل دخول ولا كلمة سرّ: من يعرف
العنوان يرى كل شيء ويعدّله. قبل أن يحمل بيانات حقيقية، لا بدّ من واحدة:

- حصر الوصول بشبكة Tailscale أو VPN — الأبسط والأوثق
- أو `auth_basic` في nginx — حاجزٌ واحد للجميع، يكفي للاختبار
- أو تحقّق هويّة داخل البرنامج بمستخدمين وصلاحيات — الأتمّ والأطول

لحجز العنوان بكلمة سرّ واحدة مؤقّتاً:

```bash
sudo apt install apache2-utils
sudo htpasswd -c /etc/nginx/.htpasswd aladham
```

ثم في كتلة `server` أعلاه:

```nginx
auth_basic "المطبعة";
auth_basic_user_file /etc/nginx/.htpasswd;
```
