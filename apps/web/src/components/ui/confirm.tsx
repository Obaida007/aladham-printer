'use client';

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

/**
 * تأكيد بنافذة التطبيق — منقول عن «السهل ويب» (components/ui/confirm.tsx).
 * كان البرنامج يستعمل confirm() الأصلية: نافذة المتصفّح بخطّه وبالإنجليزية،
 * تُجمّد الصفحة ولا تحتمل وصفاً ولا تمييزاً للحذف عن غيره.
 *
 *   if (await confirmDialog({ title: 'حذف الزبون؟', destructive: true })) …
 */
export interface ConfirmOptions {
  title: React.ReactNode;
  /** سطر تحت السؤال: ما الذي يعنيه الاختيار */
  description?: React.ReactNode;
  okText?: string;
  cancelText?: string;
  /** الإجراء يحذف أو يُتلف ⇒ زرّ التأكيد أحمر */
  destructive?: boolean;
}

function ConfirmBody({
  options,
  onAnswer,
}: {
  options: ConfirmOptions;
  onAnswer: (value: boolean) => void;
}) {
  const [open, setOpen] = React.useState(true);
  const answered = React.useRef(false);

  const answer = (value: boolean) => {
    if (answered.current) return;
    answered.current = true;
    setOpen(false);
    // نترك حركة الإغلاق تنتهي، ثم نُفرِّغ الجذر المنفصل بأنفسنا: Radix يزيل
    // عقدته عند انتهاء الحركة داخل شجرة التطبيق، أما هنا فقد تبقى العقدة
    // معلّقة فوق الصفحة وتبتلع النقرات.
    setTimeout(() => {
      onAnswer(value);
      clearHost();
    }, 160);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && answer(false)}>
      <DialogContent size="sm" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {options.destructive && (
              <AlertTriangle className="text-destructive size-4 shrink-0" />
            )}
            {options.title}
          </DialogTitle>
          {options.description && (
            <DialogDescription>{options.description}</DialogDescription>
          )}
        </DialogHeader>
        <DialogFooter>
          <Button
            variant={options.destructive ? 'destructive' : 'default'}
            onClick={() => answer(true)}
            autoFocus
          >
            {options.okText ?? 'موافق'}
          </Button>
          <Button variant="outline" onClick={() => answer(false)}>
            {options.cancelText ?? 'إلغاء'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

let container: HTMLElement | null = null;
let root: Root | null = null;
let key = 0;

/** يُفرِّغ الجذر المنفصل بعد الإجابة فلا تبقى عقدة فوق الصفحة */
function clearHost() {
  root?.render(null);
}

/** يفتح النافذة ويعيد وعداً بالإجابة. */
export function confirmDialog(options: ConfirmOptions): Promise<boolean> {
  if (typeof document === 'undefined') return Promise.resolve(false);

  if (!container) {
    container = document.createElement('div');
    container.setAttribute('data-slot', 'confirm-host');
    document.body.appendChild(container);
  }
  root ??= createRoot(container);
  key += 1;

  return new Promise<boolean>((resolve) => {
    root!.render(<ConfirmBody key={key} options={options} onAnswer={resolve} />);
  });
}
