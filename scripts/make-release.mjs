// بناء حزمة نشر مستقلة في release/printer-app
// الاستعمال: node scripts/make-release.mjs [--skip-build] [--skip-dump] [--skip-install]
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'release', 'printer-app');
const args = new Set(process.argv.slice(2));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const pnpm = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';

const WEB_PORT = 3000;
const API_PORT = 3001;

// نبني في مجلد منفصل عن .next حتى لا نتعارض مع خادم تطوير يعمل بالتوازي
const WEB_DIST = '.next-release';
const webDistPath = path.join(root, 'apps', 'web', WEB_DIST);

function run(command, cmdArgs, cwd = root, env = process.env) {
  console.log(`\n$ ${command} ${cmdArgs.join(' ')}   (${path.relative(root, cwd) || '.'})`);
  const shell = process.platform === 'win32';
  // مع shell:true يجب تغليف المسارات التي تحوي فراغات بعلامتي تنصيص
  const exe = shell && /\s/.test(command) ? `"${command}"` : command;
  const r = spawnSync(exe, shell ? cmdArgs.map((a) => (/\s/.test(a) ? `"${a}"` : a)) : cmdArgs, {
    cwd,
    env,
    shell,
    stdio: 'inherit',
  });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${command} exited with code ${r.status}`);
}

function readJson(p) {
  return JSON.parse(readFileSync(p, 'utf8'));
}

// ───────────────────────────── 1) بناء الحزم ─────────────────────────────
if (!args.has('--skip-build')) {
  run(pnpm, ['--filter', '@printer/domain', 'build']);
  run(pnpm, ['--filter', '@printer/api', 'build']);
  rmSync(webDistPath, { recursive: true, force: true });
  run(npm, ['exec', '--', 'next', 'build'], path.join(root, 'apps', 'web'), {
    ...process.env,
    NEXT_DIST_DIR: WEB_DIST,
  });
}

for (const required of [
  path.join(root, 'packages', 'domain', 'dist', 'index.js'),
  path.join(root, 'apps', 'api', 'dist', 'main.js'),
  path.join(webDistPath, 'BUILD_ID'),
]) {
  if (!existsSync(required)) throw new Error(`مخرجات البناء ناقصة: ${required}`);
}

// ───────────────────────── 2) تهيئة مجلد الإصدار ─────────────────────────
rmSync(out, { recursive: true, force: true });
mkdirSync(path.join(out, 'api'), { recursive: true });
mkdirSync(path.join(out, 'web'), { recursive: true });
mkdirSync(path.join(out, 'database'), { recursive: true });

const domainPkg = readJson(path.join(root, 'packages', 'domain', 'package.json'));
const apiPkg = readJson(path.join(root, 'apps', 'api', 'package.json'));
const webPkg = readJson(path.join(root, 'apps', 'web', 'package.json'));

// حزمة المنطق المشترك تُنسخ مبنيّةً داخل node_modules لكل تطبيق
// (لا نستعمل تبعية file: لأن npm ينشئ لها وصلة رمزية بمسار مطلق لا يصلح للنقل)
function vendorDomain(appDir) {
  const target = path.join(appDir, 'node_modules', '@printer', 'domain');
  mkdirSync(target, { recursive: true });
  cpSync(path.join(root, 'packages', 'domain', 'dist'), path.join(target, 'dist'), {
    recursive: true,
  });
  writeFileSync(
    path.join(target, 'package.json'),
    JSON.stringify(
      {
        name: domainPkg.name,
        version: domainPkg.version ?? '1.0.0',
        private: true,
        main: './dist/index.js',
        types: './dist/index.d.ts',
        exports: { '.': { types: './dist/index.d.ts', default: './dist/index.js' } },
      },
      null,
      2,
    ) + '\n',
    'utf8',
  );
}

// ───────────────────────────── 3) الخدمة (API) ─────────────────────────────
cpSync(path.join(root, 'apps', 'api', 'dist'), path.join(out, 'api', 'dist'), {
  recursive: true,
});
mkdirSync(path.join(out, 'api', 'prisma'), { recursive: true });
cpSync(
  path.join(root, 'apps', 'api', 'prisma', 'schema.prisma'),
  path.join(out, 'api', 'prisma', 'schema.prisma'),
);

const apiDeps = { ...apiPkg.dependencies };
delete apiDeps['@printer/domain'];
// prisma CLI يُشحن مع الخدمة ليتمكّن الجهاز الهدف من إنشاء الجداول دون إنترنت
apiDeps.prisma = apiPkg.devDependencies.prisma;

writeFileSync(
  path.join(out, 'api', 'package.json'),
  JSON.stringify(
    {
      name: 'printer-api',
      version: '1.0.0',
      private: true,
      scripts: {
        start: 'node --env-file=.env dist/main.js',
        'db:push': 'prisma db push --schema prisma/schema.prisma',
      },
      dependencies: apiDeps,
    },
    null,
    2,
  ) + '\n',
  'utf8',
);

// ───────────────────────────── 4) الواجهة (Web) ─────────────────────────────
// يُنسخ باسم .next لأن حزمة الإصدار تشغّل next start بالإعداد الافتراضي
cpSync(webDistPath, path.join(out, 'web', '.next'), {
  recursive: true,
  filter: (src) => !src.split(path.sep).includes('cache'),
});
// إعدادات وقت التشغيل فقط (transpilePackages تخصّ البناء ولا لزوم لها هنا).
// نكتبها بصيغة .mjs حتى لا تحتاج حزمة الإصدار إلى TypeScript.
writeFileSync(
  path.join(out, 'web', 'next.config.mjs'),
  [
    '/** @type {import(\'next\').NextConfig} */',
    'const nextConfig = {',
    '  async rewrites() {',
    '    return [',
    '      {',
    "        source: '/api/:path*',",
    "        destination: `${process.env.API_URL ?? 'http://localhost:" +
      API_PORT +
      "'}/api/:path*`,",
    '      },',
    '    ];',
    '  },',
    '};',
    '',
    'export default nextConfig;',
    '',
  ].join('\n'),
  'utf8',
);
if (existsSync(path.join(root, 'apps', 'web', 'public'))) {
  cpSync(path.join(root, 'apps', 'web', 'public'), path.join(out, 'web', 'public'), {
    recursive: true,
  });
}

const webDeps = { ...webPkg.dependencies };
delete webDeps['@printer/domain'];

writeFileSync(
  path.join(out, 'web', 'package.json'),
  JSON.stringify(
    {
      name: 'printer-web-app',
      version: '1.0.0',
      private: true,
      scripts: { start: `next start -p ${WEB_PORT}` },
      dependencies: webDeps,
    },
    null,
    2,
  ) + '\n',
  'utf8',
);

// ───────────────────── 5) تثبيت تبعيات الإنتاج داخل الإصدار ─────────────────────
if (!args.has('--skip-install')) {
  const installEnv = { ...process.env, PRISMA_SKIP_POSTINSTALL_GENERATE: '1' };
  run(npm, ['install', '--omit=dev', '--no-audit', '--no-fund'], path.join(out, 'api'), installEnv);
  run(npm, ['install', '--omit=dev', '--no-audit', '--no-fund'], path.join(out, 'web'), installEnv);
}

vendorDomain(path.join(out, 'api'));
vendorDomain(path.join(out, 'web'));

// عميل Prisma يُولَّد لهذا النظام داخل مجلد الإصدار
run(npm, ['exec', '--', 'prisma', 'generate', '--schema', 'prisma/schema.prisma'], path.join(out, 'api'));

// ───────────────────── 6) نسخة قاعدة البيانات (schema + data) ─────────────────────
const dumpPath = path.join(out, 'database', 'printer-backup.sql');
if (!args.has('--skip-dump')) {
  const envText = readFileSync(path.join(root, 'apps', 'api', '.env'), 'utf8');
  const urlMatch = envText.match(/^\s*DATABASE_URL\s*=\s*"?([^"\r\n]+)"?/m);
  if (!urlMatch) throw new Error('DATABASE_URL غير موجود في apps/api/.env');
  const url = new URL(urlMatch[1]);
  const pgDump = [
    'C:/Program Files/PostgreSQL/17/bin/pg_dump.exe',
    'C:/Program Files/PostgreSQL/16/bin/pg_dump.exe',
    'pg_dump',
  ].find((p) => p === 'pg_dump' || existsSync(p));

  run(
    pgDump,
    [
      '--host', url.hostname,
      '--port', url.port || '5432',
      '--username', decodeURIComponent(url.username),
      '--dbname', url.pathname.replace(/^\//, ''),
      '--no-owner',
      '--no-privileges',
      '--clean',
      '--if-exists',
      '--encoding', 'UTF8',
      '--file', dumpPath,
    ],
    out,
    { ...process.env, PGPASSWORD: decodeURIComponent(url.password) },
  );
}

// ───────────────────────── 7) ملفات الإعداد والتشغيل ─────────────────────────
const envExample = [
  '# اتصال قاعدة البيانات على هذا الجهاز — عدّل كلمة المرور',
  'DATABASE_URL="postgresql://postgres:CHANGE_ME@localhost:5432/printer?schema=public"',
  `PORT=${API_PORT}`,
  `CORS_ORIGIN="http://localhost:${WEB_PORT}"`,
  '',
].join('\r\n');
writeFileSync(path.join(out, 'api', '.env.example'), envExample, 'utf8');
if (!existsSync(path.join(out, 'api', '.env'))) {
  writeFileSync(path.join(out, 'api', '.env'), envExample, 'utf8');
}

// \u0628\u062F\u0648\u0646 BOM: cmd.exe \u0644\u0627 \u064A\u062A\u0639\u0631\u0651\u0641 \u0639\u0644\u064A\u0647 \u0641\u064A\u0641\u0634\u0644 \u062A\u0646\u0641\u064A\u0630 \u0623\u0648\u0644 \u0633\u0637\u0631. \u0627\u0644\u062A\u0631\u0645\u064A\u0632 UTF-8
// \u064A\u0635\u0628\u062D \u0645\u0641\u0647\u0648\u0645\u0627\u064B \u0628\u0639\u062F chcp 65001 \u0641\u064A \u0627\u0644\u0633\u0637\u0631 \u0627\u0644\u062B\u0627\u0646\u064A\u060C \u0648\u0628\u0639\u062F\u0647 \u062A\u0623\u062A\u064A \u0627\u0644\u0646\u0635\u0648\u0635 \u0627\u0644\u0639\u0631\u0628\u064A\u0629.
const cmd = (lines) => ['@echo off', 'chcp 65001 >nul', ...lines, ''].join('\r\n');

writeFileSync(
  path.join(out, '1-إعداد-قاعدة-البيانات.cmd'),
  cmd([
    'setlocal',
    'cd /d "%~dp0"',
    'echo ====================================================',
    'echo   انشاء قاعدة البيانات printer واستعادة البيانات',
    'echo ====================================================',
    'echo.',
    'set /p PGUSER_IN=اسم مستخدم PostgreSQL [postgres]: ',
    'if "%PGUSER_IN%"=="" set PGUSER_IN=postgres',
    'set /p PGPASSWORD=كلمة مرور المستخدم %PGUSER_IN%: ',
    'set "PSQL=psql"',
    'rem نأخذ psql من أحدث إصدار PostgreSQL مثبّت على الجهاز',
    'for /d %%d in ("C:\\Program Files\\PostgreSQL\\*") do if exist "%%d\\bin\\psql.exe" set "PSQL=%%d\\bin\\psql.exe"',
    'echo.',
    'echo [1/2] انشاء قاعدة البيانات printer ...',
    '"%PSQL%" -U %PGUSER_IN% -h localhost -d postgres -c "CREATE DATABASE printer" 2>nul',
    'echo [2/2] استعادة الجداول والبيانات ...',
    '"%PSQL%" -U %PGUSER_IN% -h localhost -d printer -v ON_ERROR_STOP=1 -f "database\\printer-backup.sql"',
    'if errorlevel 1 goto failed',
    'echo.',
    'echo تم. الان عدل الملف api\\.env ووضع كلمة المرور مكان CHANGE_ME',
    'echo ثم شغل الملف: 2-تشغيل-البرنامج.cmd',
    'goto end',
    ':failed',
    'echo.',
    'echo فشلت الاستعادة. راجع الرسالة اعلاه.',
    ':end',
    'echo.',
    'pause',
  ]),
  'utf8',
);

writeFileSync(
  path.join(out, '2-تشغيل-البرنامج.cmd'),
  cmd([
    'setlocal',
    'cd /d "%~dp0"',
    'where node >nul 2>nul || (echo Node.js غير مثبت. ثبته من nodejs.org ثم اعد المحاولة. & pause & exit /b 1)',
    'if not exist "api\\.env" copy "api\\.env.example" "api\\.env" >nul',
    'findstr /C:"CHANGE_ME" "api\\.env" >nul && (echo عدل الملف api\\.env ووضع كلمة مرور postgres مكان CHANGE_ME. & pause & exit /b 1)',
    'echo تشغيل الخدمة والواجهة ...',
    'start "Printer API" "%~dp0api\\start-api.cmd"',
    'start "Printer Web" "%~dp0web\\start-web.cmd"',
    'echo.',
    `echo انتظر بضع ثوان ثم افتح المتصفح على:  http://localhost:${WEB_PORT}`,
    'timeout /t 6 >nul',
    `start "" http://localhost:${WEB_PORT}`,
  ]),
  'utf8',
);

writeFileSync(
  path.join(out, 'api', 'start-api.cmd'),
  cmd([
    'cd /d "%~dp0"',
    'title Printer API',
    'echo === خدمة البرنامج (API) — لا تغلق هذه النافذة ===',
    'node --env-file=.env dist\\main.js',
    'echo.',
    'echo توقفت الخدمة.',
    'pause',
  ]),
  'utf8',
);

writeFileSync(
  path.join(out, 'web', 'start-web.cmd'),
  cmd([
    'cd /d "%~dp0"',
    'title Printer Web',
    `if "%API_URL%"=="" set "API_URL=http://localhost:${API_PORT}"`,
    'echo === واجهة البرنامج — لا تغلق هذه النافذة ===',
    `node node_modules\\next\\dist\\bin\\next start -p ${WEB_PORT}`,
    'echo.',
    'echo توقفت الواجهة.',
    'pause',
  ]),
  'utf8',
);

writeFileSync(
  path.join(out, 'اقرأني.txt'),
  '\uFEFF' +
    [
      'برنامج إدارة مطبعة الكرتون — نسخة جاهزة للتشغيل',
      '='.repeat(52),
      '',
      'المتطلبات على الجهاز الجديد',
      '---------------------------',
      '1) Node.js 20.6 أو أحدث      https://nodejs.org   (نسخة LTS)',
      '2) PostgreSQL 16 أو 17       https://www.postgresql.org/download/windows/',
      '   احفظ كلمة مرور المستخدم postgres التي تضعها أثناء التثبيت.',
      '',
      'خطوات التشغيل',
      '-------------',
      'انسخ هذا المجلد كاملاً إلى الجهاز الجديد، ثم:',
      '',
      '  الخطوة 1  شغّل:  1-إعداد-قاعدة-البيانات.cmd',
      '            يطلب كلمة مرور postgres، ينشئ قاعدة printer،',
      '            ويستعيد كل الجداول والبيانات من database\\printer-backup.sql',
      '',
      '  الخطوة 2  افتح الملف  api\\.env  بالمفكرة،',
      '            واستبدل CHANGE_ME بكلمة مرور postgres نفسها، ثم احفظ.',
      '',
      '  الخطوة 3  شغّل:  2-تشغيل-البرنامج.cmd',
      '            يفتح نافذتين (الخدمة والواجهة) ثم المتصفح تلقائياً على:',
      `            http://localhost:${WEB_PORT}`,
      '',
      'ملاحظات',
      '-------',
      '• أبقِ النافذتين مفتوحتين أثناء العمل؛ إغلاقهما يوقف البرنامج.',
      `• الواجهة على المنفذ ${WEB_PORT} والخدمة على ${API_PORT}. لتغييرهما عدّل api\\.env`,
      '  والسطر الأخير في 2-تشغيل-البرنامج.cmd.',
      '• للعمل من جهاز آخر على الشبكة: افتح المنفذين في جدار الحماية،',
      `  واستبدل localhost في CORS_ORIGIN باسم الجهاز أو عنوانه.`,
      '• لا يحتاج البرنامج إلى إنترنت إطلاقاً: الخطوط العربية مضمَّنة داخل الحزمة.',
      '• هذه الحزمة مبنيّة لنظام Windows؛ محرّكات Prisma داخلها خاصة بهذا النظام.',
      '  للتشغيل على Linux أو macOS أعد البناء على ذلك النظام.',
      '• النسخة الاحتياطية في database\\ تحتوي بياناتك كما هي وقت البناء.',
      '  لقاعدة فارغة بدلاً منها: من مجلد api شغّل  npm run db:push',
      '',
      `تاريخ البناء: ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
    ].join('\r\n'),
  'utf8',
);

console.log(`\n✔ حزمة النشر جاهزة في: ${out}`);
