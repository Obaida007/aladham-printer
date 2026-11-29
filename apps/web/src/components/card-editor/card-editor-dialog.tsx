'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import type { CardKind } from '@printer/domain';
import { api } from '@/lib/api';
import { kindInfo } from '@/lib/labels';
import { DataState } from '@/components/shared';
import {
  Dialog,
  DialogBar,
  DialogBarFooter,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { CardEditor } from './card-editor';
import { toForm, toLines, type CardDetailForEdit } from './from-card';

/**
 * نموذج البطاقة في نافذة بدل صفحة. الفائدة أن الجدول الذي خلف النافذة يبقى
 * مكانه، فالعودة من الحفظ لا تُعيد تحميل الصفحة ولا تفقد الفرز والبحث.
 */
export function CardEditorDialog({
  open,
  onOpenChange,
  /** عند الإنشاء */
  kind = 'ORDER',
  /** عند التعديل */
  cardId,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  kind?: CardKind;
  cardId?: string;
  onSaved?: (id: string) => void;
}) {
  // النوع المعروض في العنوان يتبع ما يختاره المستخدم داخل النموذج
  const [liveKind, setLiveKind] = React.useState<CardKind>(kind);
  React.useEffect(() => setLiveKind(kind), [kind, open]);

  // تذييل النافذة يُمرَّر إلى النموذج ليرسم أزراره فيه، فتبقى الأزرار ثابتة
  // أسفل النافذة مهما طال النموذج (نمط FormModal في «السهل ويب»).
  const [footerSlot, setFooterSlot] = React.useState<HTMLDivElement | null>(null);

  const detail = useQuery({
    queryKey: ['card', cardId],
    queryFn: () => api.get<CardDetailForEdit>(`/cards/${cardId}`),
    enabled: open && !!cardId,
  });

  // الرقم التالي للبطاقة الجديدة — نفس مفتاح الاستعلام الذي يستعمله النموذج،
  // فـ react-query يجيب الاثنين بطلب واحد
  const nextSerial = useQuery({
    queryKey: ['next-serial'],
    queryFn: () => api.get<{ serialNumber: number }>('/cards/next-serial'),
    enabled: open && !cardId,
  });

  const shownKind = cardId ? (detail.data?.kind ?? liveKind) : liveKind;
  const info = kindInfo(shownKind);
  const serial = cardId ? detail.data?.serialNumber : nextSerial.data?.serialNumber;

  const close = () => onOpenChange(false);
  const handleSaved = (id: string) => {
    onOpenChange(false);
    onSaved?.(id);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="full"
        flush
        // النموذج طويل ويحتوي حقولاً كثيرة: الإغلاق بالنقر خارجه يُفقد العمل
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogBar>
          <div className="min-w-0 flex-1">
            <DialogTitle>{cardId ? `تعديل ${info.label}` : info.label}</DialogTitle>
            <DialogDescription className="mt-0.5 text-xs">
              {cardId ? info.description : `${info.description} — ${info.formula}`}
            </DialogDescription>
          </div>

          {/*
            الرقم التسلسلي في الرأس لا في التذييل: هو هويّة البطاقة التي
            يناديها بها المعمل، فمكانه مع اسمها. وللبطاقة الجديدة هو الرقم
            الذي سيأخذه التسلسل عند الحفظ.
          */}
          {serial != null && (
            <div className="border-primary/30 bg-primary/8 shrink-0 rounded-lg border px-3 py-1.5 text-center">
              <div className="text-muted-foreground text-2xs leading-none">
                {cardId ? 'الرقم التسلسلي' : 'الرقم التالي'}
              </div>
              <div className="num text-primary mt-1 text-lg leading-none font-bold">{serial}</div>
            </div>
          )}
        </DialogBar>

        <DialogBody>
          {cardId ? (
            <DataState loading={detail.isLoading} error={detail.error} rows={6}>
              {detail.data && (
                <CardEditor
                  key={detail.data.id}
                  embedded
                  footerSlot={footerSlot}
                  cardId={detail.data.id}
                  initialKind={detail.data.kind}
                  initialForm={toForm(detail.data)}
                  initialLines={toLines(detail.data)}
                  onSaved={handleSaved}
                  onCancel={close}
                />
              )}
            </DataState>
          ) : (
            // المفتاح يعيد تهيئة النموذج كلياً عند كل فتح جديد
            <CardEditor
              key={`new-${kind}-${open}`}
              embedded
              footerSlot={footerSlot}
              initialKind={kind}
              onKindChange={setLiveKind}
              onSaved={handleSaved}
              onCancel={close}
            />
          )}
        </DialogBody>

        <DialogBarFooter ref={setFooterSlot} />
      </DialogContent>
    </Dialog>
  );
}
