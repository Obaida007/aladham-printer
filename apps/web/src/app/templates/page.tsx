'use client';

import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { PageHeader, Spinner } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { confirmDialog } from '@/components/ui/confirm';
import { Input } from '@/components/ui/input';
import { NumberInput } from '@/components/ui/number-input';
import { DataGrid } from '@/components/ui/data-grid';
import { FormColItem, FormSection } from '@/components/ui/form';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { templatesGridColumns } from '@/features/templates/grid-columns';
import { REFERENCE_SHEET, type Template } from '@/features/templates/types';

const blank = {
  measure: '',
  templateNumber: '',
  length: '',
  width: '',
  repeat: '',
  gramage: '',
};

/** القوالب — القياس والتكرار اللذان تبني عليهما كل بطاقة عمل */
export default function TemplatesPage() {
  const qc = useQueryClient();
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Template | null>(null);
  const [form, setForm] = React.useState({ ...blank });

  const { data, isLoading, error } = useQuery({
    queryKey: ['templates'],
    queryFn: () => api.get<Template[]>('/templates'),
  });

  const columns = React.useMemo(() => templatesGridColumns(), []);

  const openNew = () => {
    setEditing(null);
    setForm({ ...blank });
    setOpen(true);
  };

  const openEdit = (t: Template) => {
    setEditing(t);
    setForm({
      measure: t.measure,
      templateNumber: t.templateNumber,
      length: String(t.length),
      width: String(t.width),
      repeat: String(t.repeat),
      gramage: String(t.gramage),
    });
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: () => {
      const body = {
        measure: form.measure,
        templateNumber: form.templateNumber,
        length: Number(form.length),
        width: Number(form.width),
        repeat: Number(form.repeat),
        gramage: Number(form.gramage),
      };
      return editing ? api.patch(`/templates/${editing.id}`, body) : api.post('/templates', body);
    },
    onSuccess: () => {
      toast.success(editing ? 'تم التحديث' : 'تمت الإضافة');
      setOpen(false);
      qc.invalidateQueries({ queryKey: ['templates'] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل الحفظ'),
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/templates/${id}`),
    onSuccess: () => {
      toast.success('حُذف القالب');
      qc.invalidateQueries({ queryKey: ['templates'] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل الحذف'),
  });

  const valid =
    form.measure.trim() !== '' &&
    Number(form.length) > 0 &&
    Number(form.width) > 0 &&
    Number(form.repeat) > 0;

  return (
    <>
      <PageHeader
        eyebrow="البيانات الأساسية"
        title="القوالب"
        description={`عمود «من لوح ${REFERENCE_SHEET.length} × ${REFERENCE_SHEET.width}» مرجع سريع للتفصيل، لا بديل عن جدول اختيار اللوح في البطاقة.`}
      >
        <Button onClick={openNew}>
          <Plus className="size-4" />
          قالب جديد
        </Button>
      </PageHeader>

      <DataGrid
        rows={data}
        columns={columns}
        rowKey={(t) => String(t.id)}
        loading={isLoading}
        error={error}
        emptyText="لا قوالب"
        unit="قالب"
        search={{
          placeholder: 'الوصف أو رقم القالب أو القياس…',
          fields: (t) => ({
            label: t.measure,
            codes: [t.templateNumber, `${t.length}×${t.width}`, t.gramage],
          }),
        }}
        actionsWidth="w-20"
        actions={(t) => (
          <>
            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(t)}>
              <Pencil className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-destructive"
              onClick={async () => {
                const ok = await confirmDialog({
                  title: `حذف القالب «${t.measure}»؟`,
                  description: t._count.works > 0 ? `مرتبط بـ ${t._count.works} عمل.` : undefined,
                  okText: 'حذف',
                  destructive: true,
                });
                if (ok) remove.mutate(t.id);
              }}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </>
        )}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'تعديل قالب' : 'قالب جديد'}</DialogTitle>
          </DialogHeader>

          <FormSection title="تعريف القالب" description="القياس بالسنتيمتر">
            <FormColItem label="الوصف" required md={16} sm={24}>
              <Input
                value={form.measure}
                onChange={(e) => setForm((f) => ({ ...f, measure: e.target.value }))}
                placeholder="الاسم الظاهر في قوائم الأعمال…"
                autoFocus
              />
            </FormColItem>
            <FormColItem label="رقم القالب" md={8}>
              <Input
                value={form.templateNumber}
                onChange={(e) => setForm((f) => ({ ...f, templateNumber: e.target.value }))}
              />
            </FormColItem>
            <FormColItem label="الطول" required md={6}>
              <NumberInput
                value={form.length}
                onChange={(e) => setForm((f) => ({ ...f, length: e.target.value }))}
              />
            </FormColItem>
            <FormColItem label="العرض" required md={6}>
              <NumberInput
                value={form.width}
                onChange={(e) => setForm((f) => ({ ...f, width: e.target.value }))}
              />
            </FormColItem>
            <FormColItem label="التكرار" required md={6} hint="قطع على اللوح">
              <NumberInput
                value={form.repeat}
                onChange={(e) => setForm((f) => ({ ...f, repeat: e.target.value }))}
              />
            </FormColItem>
            <FormColItem label="الغراماج" md={6} hint="غ/م²">
              <NumberInput
                value={form.gramage}
                onChange={(e) => setForm((f) => ({ ...f, gramage: e.target.value }))}
              />
            </FormColItem>
          </FormSection>

          <DialogFooter>
            <Button onClick={() => save.mutate()} disabled={!valid || save.isPending}>
              {save.isPending ? <Spinner /> : null}
              {editing ? 'تحديث' : 'إضافة'}
            </Button>
            <Button variant="outline" onClick={() => setOpen(false)}>
              إلغاء
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
