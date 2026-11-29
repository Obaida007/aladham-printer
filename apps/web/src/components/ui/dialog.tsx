'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { XIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogPortal = DialogPrimitive.Portal;
const DialogClose = DialogPrimitive.Close;

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        // بلا backdrop-blur: الضبابية تُجبر المتصفّح على إعادة رسم الصفحة كاملةً
        // خلف كل نافذة، وهي أثقل عملية في الشاشة على الأجهزة المتوسطة.
        'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/55',
        className,
      )}
      {...props}
    />
  );
}

/** أحجام النوافذ — الكبيرة تُستعمل لنماذج الإنشاء والتعديل الكاملة */
const dialogSizes = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
  '2xl': 'sm:max-w-6xl',
  full: 'sm:max-w-[min(1500px,96vw)]',
} as const;

export type DialogSize = keyof typeof dialogSizes;

function DialogContent({
  className,
  children,
  showCloseButton = true,
  size = 'md',
  /** true ⇒ المحتوى عمود مرن بارتفاع محدود، يُمرَّر داخله DialogBody */
  flush = false,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean;
  size?: DialogSize;
  flush?: boolean;
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          'bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-1/2 start-1/2 z-50 w-full max-w-[calc(100%-1rem)] translate-x-1/2 -translate-y-1/2 rounded-xl border shadow-lg duration-150',
          flush
            ? 'flex max-h-[94dvh] flex-col gap-0 overflow-hidden p-0'
            : 'grid max-h-[94dvh] gap-4 overflow-y-auto p-6',
          dialogSizes[size],
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            className="ring-offset-background focus:ring-ring hover:bg-accent no-print absolute top-3.5 end-3.5 z-10 grid size-7 place-items-center rounded-md opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0"
          >
            <XIcon />
            <span className="sr-only">إغلاق</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-header"
      className={cn('flex flex-col gap-1.5 text-center sm:text-right', className)}
      {...props}
    />
  );
}

/**
 * رأس ثابت لنافذة flush — لا يتمرّر مع المحتوى.
 * الخلفية الرمادية الخفيفة تفصل الرأس والتذييل عن ورقة النموذج البيضاء،
 * فيُقرأ الثلاثة كطبقات لا كسطح واحد (نمط FormModal في «السهل ويب»).
 */
function DialogBar({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-bar"
      className={cn(
        'bg-muted/40 flex shrink-0 flex-wrap items-center gap-3 border-b px-5 py-3 pe-12',
        className,
      )}
      {...props}
    />
  );
}

/** جسم متمرّر لنافذة flush */
function DialogBody({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-body"
      className={cn('scroll-slim min-h-0 flex-1 overflow-y-auto px-5 py-4', className)}
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-start', className)}
      {...props}
    />
  );
}

/** تذييل ثابت لنافذة flush */
function DialogBarFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-bar-footer"
      className={cn(
        'bg-muted/30 flex shrink-0 flex-wrap items-center justify-end gap-2 border-t px-5 py-3',
        className,
      )}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn('font-display text-lg leading-tight font-semibold', className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogBar,
  DialogBarFooter,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
