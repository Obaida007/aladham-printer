"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Boxes,
  Calculator,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  ClipboardList,
  LayoutDashboard,
  Layers,
  Menu,
  Moon,
  Package,
  Receipt,
  Search,
  Shapes,
  Sun,
  Truck,
  Users,
  Warehouse,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CalculatorDialog } from "@/features/calculator/calculator-dialog";
import { Button } from "@/components/ui/button";
import {
  Separator,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/misc";

type NavItem = {
  href: string;
  label: string;
  icon: React.ElementType;
  exact?: boolean;
};

/**
 * التنقّل — قسمان لا أربعة.
 *
 * كان الشريط يحمل خمسة عشر مدخلاً في أربع مجموعات، منها مجموعة كاملة
 * «بطاقة جديدة» بأربعة مداخل لا تفتح صفحات بل نوافذ، فكان البحث عن الشاشة
 * أطول من الوصول إليها. الآن: ما يُستعمل كل يوم فوق، وما يُضبط مرةً تحت،
 * وإنشاء البطاقة من زرّه في شاشة البطاقات حيث موضعه الطبيعي.
 */
type NavGroup = { title: string; items: NavItem[]; collapsible?: boolean };

/**
 * ثلاث مجموعات: ما يُستعمل كل يوم، والسجلّات التي تُحرَّر أحياناً،
 * والمراجع القصيرة التي تُضبط مرة. والأخيرتان قابلتان للطيّ، فمن لا
 * يحتاجهما يُخفيهما ويبقى أمامه العمل اليومي وحده.
 */
const NAV: NavGroup[] = [
  {
    title: "العمل اليومي",
    items: [
      { href: "/", label: "لوحة المؤشرات", icon: LayoutDashboard, exact: true },
      { href: "/cards", label: "بطاقات العمل", icon: ClipboardList },
      { href: "/deliveries", label: "وصولات التسليم", icon: Truck },
      { href: "/inventory", label: "مخزون الكرتون", icon: Boxes },
      { href: "/search", label: "البحث وتحليل التكلفة", icon: Search },
    ],
  },
  {
    title: "السجلّات",
    collapsible: true,
    items: [
      { href: "/customers", label: "الزبائن", icon: Users },
      { href: "/works", label: "الأعمال", icon: Layers },
      { href: "/templates", label: "القوالب", icon: Shapes },
    ],
  },
  {
    title: "المراجع",
    collapsible: true,
    items: [
      { href: "/traders", label: "التجار", icon: Warehouse },
      { href: "/classes", label: "أصناف الكرتون", icon: Package },
      { href: "/stocks", label: "المستودعات", icon: Boxes },
    ],
  },
  {
    title: "أدوات",
    collapsible: true,
    items: [
      { href: "/reports", label: "التقارير", icon: Receipt },
    ],
  },
];

const COLLAPSED_KEY = "sidebar-collapsed";
const GROUPS_KEY = "sidebar-closed-groups";

function isActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function ThemeToggle({ collapsed }: { collapsed: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  return (
    <RailButton
      label="تبديل المظهر"
      collapsed={collapsed}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      {mounted && resolvedTheme === "dark" ? (
        <Sun className="size-4" />
      ) : (
        <Moon className="size-4" />
      )}
    </RailButton>
  );
}

/** زرّ أيقونة في الشريط، يشرح نفسه بتلميح حين يكون الشريط مطويّاً */
function RailButton({
  label,
  collapsed,
  onClick,
  children,
}: {
  label: string;
  collapsed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const button = (
    <Button
      variant="ghost"
      size="icon-sm"
      className="text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
      onClick={onClick}
      aria-label={label}
    >
      {children}
    </Button>
  );

  if (!collapsed) return button;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="left">{label}</TooltipContent>
    </Tooltip>
  );
}

function NavLink({
  item,
  active,
  collapsed,
}: {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
}) {
  const link = (
    <Link
      href={item.href}
      aria-label={collapsed ? item.label : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-md py-2 text-sm transition-colors",
        collapsed ? "justify-center px-0" : "px-3",
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
          : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
      )}
    >
      <item.icon
        className={cn(
          "size-4 shrink-0",
          active ? "text-sidebar-primary" : "opacity-70",
        )}
      />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );

  if (!collapsed) return link;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="left">{item.label}</TooltipContent>
    </Tooltip>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(false);

  // الطيّ يبقى على حاله بين الجلسات
  React.useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSED_KEY) === "1");
    } catch {
      /* التخزين غير متاح */
    }
  }, []);

  const toggleCollapsed = () =>
    setCollapsed((v) => {
      try {
        localStorage.setItem(COLLAPSED_KEY, v ? "0" : "1");
      } catch {
        /* التخزين غير متاح */
      }
      return !v;
    });

  const [calcOpen, setCalcOpen] = React.useState(false);

  /**
   * اختصار الحاسبة: Alt + C.
   *
   * يُقرأ بـ `code` لا بـ `key`، فالمفتاح الفيزيائي نفسه يعمل سواء كانت
   * لوحة المفاتيح عربية أو إنكليزية — وهو الشرط هنا، إذ يُكتب في البرنامج
   * بالعربية طوال الوقت.
   *
   * النوافذ التي تعرف قياساتها (البطاقة) تلتقط الاختصار قبل هذا في طور
   * الالتقاط وتُلغيه، فتفتح الحاسبة مملوءةً ببياناتها بدل الفارغة.
   */
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.code !== 'KeyC') return;
      e.preventDefault();
      setCalcOpen(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  React.useEffect(() => setOpen(false), [pathname]);

  // المجموعات المطويّة تُحفظ بأسمائها، فتبقى على حالها بين الجلسات
  const [closedGroups, setClosedGroups] = React.useState<string[]>([]);
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(GROUPS_KEY);
      if (raw) setClosedGroups(JSON.parse(raw) as string[]);
    } catch {
      /* التخزين غير متاح */
    }
  }, []);

  const toggleGroup = (title: string) =>
    setClosedGroups((prev) => {
      const next = prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title];
      try {
        localStorage.setItem(GROUPS_KEY, JSON.stringify(next));
      } catch {
        /* التخزين غير متاح */
      }
      return next;
    });

  return (
    <div className="bg-background flex min-h-dvh">
      <aside
        className={cn(
          "bg-sidebar text-sidebar-foreground border-sidebar-border fixed inset-y-0 start-0 z-40 flex shrink-0 flex-col border-e transition-[transform,width] duration-200 lg:translate-x-0",
          collapsed ? "w-16" : "w-60",
          open ? "translate-x-0" : "translate-x-full lg:translate-x-0",
          "no-print",
        )}
      >
        {/* الهوية */}
        <div
          className={cn(
            "flex h-14 shrink-0 items-center gap-2.5",
            collapsed ? "justify-center px-0" : "px-4",
          )}
        >
          {/*
            اللوغو على بلاطة بيضاء: ألوانه الأربعة مصمَّمة على خلفية فاتحة،
            ووضعها مباشرةً على الأزرق الملكي يطفئ الورقة الرمادية منها.
          */}
          <div className="grid size-8 shrink-0 place-items-center rounded-md bg-white p-1 shadow-sm">
            {/* صورة عادية لا next/image: محسّن الصور يحتاج sharp وقت
                التشغيل، والبرنامج يعمل على جهاز في المطبعة بلا إنترنت،
                واللوغو أربعة كيلوبايت لا تحتاج تحسيناً. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="شعار الشركة"
              width={108}
              height={75}
              className="h-auto w-full object-contain"
            />
          </div>
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <div className="font-display truncate text-sm font-semibold">
         فيصل و ادهم
              </div>
              <div className="text-sidebar-foreground/55 truncate text-2xs">
                كرتون · بطاقات · تسعير
              </div>
            </div>
          )}
        </div>

        <Separator className="bg-sidebar-border" />

        <nav className="scroll-slim flex-1 overflow-y-auto px-2 py-3">
          {NAV.map((group, groupIndex) => {
            // الشريط المطويّ لا يتّسع لعناوين المجموعات، فتُفصل بخطّ
            const closed = !collapsed && group.collapsible && closedGroups.includes(group.title);
            const hasActive = group.items.some((i) => isActive(pathname, i));
            return (
              <div key={group.title} className={cn(groupIndex > 0 && "mt-4")}>
                {collapsed ? (
                  groupIndex > 0 && (
                    <Separator className="bg-sidebar-border mx-auto mb-3 w-8" />
                  )
                ) : group.collapsible ? (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.title)}
                    aria-expanded={!closed}
                    className="text-sidebar-foreground/45 hover:text-sidebar-foreground/80 flex w-full items-center gap-1 px-3 pb-1.5 text-2xs font-medium tracking-wide"
                  >
                    <ChevronLeft
                      className={cn(
                        "size-3 shrink-0 transition-transform",
                        closed ? "rotate-0" : "-rotate-90",
                      )}
                    />
                    {group.title}
                    {/* مجموعة مطويّة فيها الشاشة الحالية: نقطة تدلّ عليها */}
                    {closed && hasActive && (
                      <span className="bg-sidebar-primary ms-1 size-1.5 rounded-full" />
                    )}
                  </button>
                ) : (
                  <div className="text-sidebar-foreground/45 px-3 pb-1.5 text-2xs font-medium tracking-wide">
                    {group.title}
                  </div>
                )}
                {!closed && (
                  <ul className="space-y-0.5">
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <NavLink
                          item={item}
                          active={isActive(pathname, item)}
                          collapsed={collapsed}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>

        <Separator className="bg-sidebar-border" />

        <div
          className={cn(
            "flex shrink-0 items-center gap-1 p-2",
            collapsed && "flex-col-reverse",
          )}
        >
          <ThemeToggle collapsed={collapsed} />

          {/*
            الحاسبة أداة لا شاشة: سؤالها («كم يخرج من هذا اللوح؟») يطرأ
            أثناء العمل لا بدلاً منه، فتُفتح نافذةً فوق أي صفحة بدل أن
            تغادر البطاقة التي تحرّرها لتسأل ثم تعود وقد فقدت موضعك.
          */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                onClick={() => setCalcOpen(true)}
                aria-label="حساب التفصيل والهدر"
              >
                <Calculator className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left">
              حساب التفصيل والهدر
              <kbd className="bg-foreground/15 ms-1.5 rounded px-1 py-0.5 font-mono text-2xs ltr">
                Alt + C
              </kbd>
            </TooltipContent>
          </Tooltip>

          {!collapsed && <span className="flex-1" />}
          <div className="hidden lg:block">
            <RailButton
              label={collapsed ? "توسيع الشريط" : "طيّ الشريط"}
              collapsed={collapsed}
              onClick={toggleCollapsed}
            >
              {/* السهم يشير حيث تذهب حافة الشريط: نحو الحافة ليُطوى */}
              {collapsed ? (
                <ChevronsLeft className="size-4" />
              ) : (
                <ChevronsRight className="size-4" />
              )}
            </RailButton>
          </div>
        </div>
      </aside>

      {/* ظلّ خلف الشريط على الشاشات الصغيرة */}
      {open && (
        <button
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="إغلاق القائمة"
        />
      )}

      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col",
          collapsed ? "lg:ms-16" : "lg:ms-60",
        )}
      >
        {/*
          شريط علوي دائم يحمل البحث العام: حقل واحد يسأل البطاقات والزبائن
          والأعمال والمخزون معاً، فلا يحتاج المستخدم أن يعرف في أي شاشة
          يبحث قبل أن يبحث. كان الشريط يظهر على الجوّال وحده ولا يحمل شيئاً
          سوى زرّ القائمة.
        */}
        <header className="bg-background/85 no-print sticky top-0 z-20 flex h-14 items-center gap-3 border-b px-4 backdrop-blur lg:hidden">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setOpen((v) => !v)}
          >
            <Menu className="size-5" />
          </Button>
          <span className="font-display text-sm font-semibold">
            إدارة المطبعة
          </span>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
        </main>
      </div>
      <CalculatorDialog open={calcOpen} onOpenChange={setCalcOpen} />
    </div>
  );
}
