import type { NextConfig } from 'next';

/**
 * التصدير الساكن: `NEXT_EXPORT=1` يجعل البناء يكتب مجلد `out` من HTML
 * و JS و CSS ساكنة لا تحتاج Node لتُخدَم — كمجلد `public` في لارفيل.
 *
 * يُشغَّل عبر `pnpm --filter @printer/web build:static`.
 *
 * التطبيق كلّه يُرسَم في المتصفّح (لا route handlers ولا middleware ولا
 * server actions)، فلا شيء يُفقَد في التصدير. ما يختلف شيئان:
 *
 *   ١ — التحويل أدناه يختفي، فيصير توجيه `/api` إلى NestJS مسؤوليةَ
 *       الوسيط (nginx). والمتصفّح ينادي `/api/...` نسبيّاً في الحالين،
 *       فطبقة النداء في `src/lib/api.ts` لم تتبدّل.
 *   ٢ — `next start` لا يعمل مع المخرَج الساكن: المجلد يُخدَم مباشرةً.
 */
const staticExport = process.env.NEXT_EXPORT === '1';

const nextConfig: NextConfig = {
  // @printer/domain يُستهلك كمصدر TypeScript مباشرة من مساحة العمل
  transpilePackages: ['@printer/domain'],

  ...(staticExport ? { output: 'export' as const } : {}),

  // بناء الإصدار يكتب في مجلد منفصل (NEXT_DIST_DIR=.next-release) حتى لا
  // يدوس على .next التي يستعملها خادم التطوير إن كان يعمل في الوقت نفسه
  distDir: process.env.NEXT_DIST_DIR ?? '.next',

  // مكتبات الأيقونات والرسوم تُستورَد كحزمة واحدة فيها آلاف الوحدات؛
  // هذا الخيار يحوّل كل استيراد إلى مساره المباشر، فيختفي معظم زمن
  // الترجمة في التطوير ويصغر الحزمة في الإنتاج.
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts', 'sonner', 'radix-ui'],
  },

  // خرائط المصدر في الإنتاج تضاعف حجم ما يُنزَّل بلا فائدة للمستخدم
  productionBrowserSourceMaps: false,

  // رفضٌ صريح: `rewrites` لا يصحّ مع `output: 'export'` — لا يُتجاهَل بل
  // يُفشل البناء، لأن التحويل يحتاج خادماً يقرأ الطلب
  ...(staticExport
    ? {}
    : {
        async rewrites() {
          return [
            {
              source: '/api/:path*',
              destination: `${process.env.API_URL ?? 'http://localhost:3001'}/api/:path*`,
            },
          ];
        },
      }),
};

export default nextConfig;
