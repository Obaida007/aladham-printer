/**
 * بناء المخرَج الساكن.
 *
 * السطر `NEXT_EXPORT=1 next build` لا يعمل على ويندوز — بادئة المتغيّر
 * صيغةُ أصداف يونكس، وموجّه الأوامر يقرؤها اسمَ برنامج. وهذا السكربت
 * يضبط المتغيّر ثم يستدعي البناء، فيعمل الأمر نفسه على ويندوز وعلى
 * السيرفر سواء.
 */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

// مسار next يُحَلّ من الحزمة لا من PATH: تشغيل السكربت بـ node مباشرةً
// لا يضع node_modules/.bin في PATH كما يفعل pnpm run
const nextBin = createRequire(import.meta.url).resolve('next/dist/bin/next');

const result = spawnSync(process.execPath, [nextBin, 'build'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    NEXT_EXPORT: '1',
    // مع `output: 'export'` يصير مجلد البناء هو المخرَج الساكن نفسه —
    // لا يبقى فيه شيء من آثار الخادم. فليكن اسمه `out` كما هو المعتاد،
    // ولا يدوس على .next التي يستعملها خادم التطوير
    NEXT_DIST_DIR: process.env.NEXT_DIST_DIR ?? 'out',
  },
});

process.exit(result.status ?? 1);
