'use client';

import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LocalSearchIndex, type SearchableFields } from '@/lib/search';
import { HighlightedLabel } from '@/components/ui/highlighted-label';

export interface ComboboxOption {
  value: string;
  label: string;
  /** يُعرض بجانب الاسم ويُبحَث به ببدايته: رقم الزبون، رقم القالب… */
  code?: string | null;
  /** سطر ثانٍ خافت تحت الاسم */
  hint?: string | null;
  /** أسماء أخرى يُعثر عليه بها */
  aliases?: string[];
  disabled?: boolean;
}

const fieldsOf = (o: ComboboxOption): SearchableFields => ({
  label: o.label,
  names: o.aliases,
  codes: [o.code, o.hint],
});

/**
 * قائمة اختيار بحقل بحث. بديل Select حين تطول القائمة (زبائن، أعمال، أصناف):
 * قائمة Select تُجبر على التمرير بين مئات السطور، وهذه تُرشِّح بالكتابة.
 *
 * البحث منقول من «السهل ويب»: يطابق صيغ الهمزة والياء والتاء المربوطة،
 * ويتجاهل التشكيل، ويقرأ الأرقام العربية، ويجد «زيتون» بكتابة «zeton».
 */
export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = 'اختر…',
  searchPlaceholder = 'اكتب للبحث…',
  emptyText = 'لا نتائج مطابقة',
  disabled,
  clearable = false,
  className,
  contentClassName,
  size = 'default',
  'aria-invalid': ariaInvalid,
}: {
  options: ComboboxOption[] | undefined;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  clearable?: boolean;
  className?: string;
  contentClassName?: string;
  size?: 'default' | 'sm';
  'aria-invalid'?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [cursor, setCursor] = React.useState(0);
  const listRef = React.useRef<HTMLDivElement>(null);

  // الفهرس يحفظ الصيغة المطويّة لكل خيار، فالقائمة تُطوى مرة لا مع كل حرف
  const index = React.useMemo(() => new LocalSearchIndex<ComboboxOption>(fieldsOf), []);

  const list = options ?? [];
  const rows = React.useMemo(
    () => (query.trim() ? index.search(list, query) : list),
    [index, list, query],
  );

  const selected = list.find((o) => o.value === value);

  React.useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  React.useEffect(() => {
    setCursor(0);
    listRef.current?.scrollTo({ top: 0 });
  }, [query]);

  const pick = (option: ComboboxOption) => {
    if (option.disabled) return;
    onValueChange(option.value);
    setOpen(false);
  };

  const move = (delta: number) => {
    setCursor((c) => {
      const next = Math.min(rows.length - 1, Math.max(0, c + delta));
      listRef.current
        ?.querySelector<HTMLElement>(`[data-row="${next}"]`)
        ?.scrollIntoView({ block: 'nearest' });
      return next;
    });
  };

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-invalid={ariaInvalid}
          disabled={disabled}
          data-slot="combobox-trigger"
          className={cn(
            'border-input bg-background flex w-full items-center gap-2 rounded-md border px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none',
            'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
            'aria-invalid:ring-destructive/20 aria-invalid:border-destructive',
            'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
            size === 'sm' ? 'h-8' : 'h-9',
            className,
          )}
        >
          <span
            className={cn(
              'min-w-0 flex-1 truncate text-start',
              !selected && 'text-muted-foreground',
            )}
          >
            {selected ? selected.label : placeholder}
          </span>
          {selected?.code && (
            <span className="num text-muted-foreground shrink-0 text-2xs">
              {selected.code}
            </span>
          )}
          {clearable && selected && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="مسح الاختيار"
              className="hover:text-destructive text-muted-foreground shrink-0 opacity-70"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onValueChange('');
              }}
            >
              <X className="size-3.5" />
            </span>
          )}
          <ChevronDown className="size-4 shrink-0 opacity-50" />
        </button>
      </PopoverPrimitive.Trigger>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={4}
          className={cn(
            'bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 z-50 w-[var(--radix-popover-trigger-width)] min-w-[220px] overflow-hidden rounded-md border shadow-md',
            contentClassName,
          )}
          onOpenAutoFocus={(e) => {
            // التركيز يذهب إلى حقل البحث لا إلى أول خيار
            e.preventDefault();
            (e.currentTarget as HTMLElement)
              .querySelector<HTMLInputElement>('input')
              ?.focus();
          }}
        >
          <div className="flex items-center gap-2 border-b px-3">
            <Search className="text-muted-foreground size-4 shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="placeholder:text-muted-foreground h-9 w-full bg-transparent text-sm outline-none"
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  move(1);
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  move(-1);
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  if (rows[cursor]) pick(rows[cursor]);
                }
              }}
            />
            <span className="num text-muted-foreground shrink-0 text-2xs">
              {rows.length}
            </span>
          </div>

          <div ref={listRef} className="scroll-slim max-h-[280px] overflow-y-auto p-1">
            {rows.length === 0 ? (
              <div className="text-muted-foreground px-3 py-6 text-center text-sm">
                {emptyText}
              </div>
            ) : (
              rows.map((o, i) => {
                const active = o.value === value;
                return (
                  <button
                    key={o.value}
                    type="button"
                    data-row={i}
                    disabled={o.disabled}
                    onMouseEnter={() => setCursor(i)}
                    onClick={() => pick(o)}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-start text-sm',
                      i === cursor && 'bg-accent text-accent-foreground',
                      o.disabled && 'pointer-events-none opacity-50',
                    )}
                  >
                    <Check
                      className={cn('size-3.5 shrink-0', active ? 'opacity-100' : 'opacity-0')}
                    />
                    <span className="min-w-0 flex-1">
                      <HighlightedLabel text={o.label} query={query} />
                      {o.hint && (
                        <span className="text-muted-foreground block truncate text-2xs">
                          {o.hint}
                        </span>
                      )}
                    </span>
                    {o.code && (
                      <span className="num text-muted-foreground shrink-0 text-2xs">
                        {o.code}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
