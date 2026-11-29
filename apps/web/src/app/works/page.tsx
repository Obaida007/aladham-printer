'use client';

import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, qs } from '@/lib/api';
import { useDebounced } from '@/lib/hooks';
import { FACE_OPTIONS } from '@/lib/labels';
import { PageHeader, Spinner } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { confirmDialog } from '@/components/ui/confirm';
import { Input } from '@/components/ui/input';
import { Combobox } from '@/components/ui/combobox';
import { Switch } from '@/components/ui/misc';
import { DataGrid } from '@/components/ui/data-grid';
import { FormColItem, FormSection } from '@/components/ui/form';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { worksGridColumns, type Work } from '@/features/works/grid-columns';
import type { Template } from '@/features/templates/types';

const blank = {
  name: '',
  customerId: '',
  templateId: '',
  uv: 0,
  lam: 0,
  mat: 0,
  bals: false,
};

/** الأعمال — كل عمل يربط زبوناً بقالب، وتُبنى عليه بطاقاته */
export default function WorksPage() {
  const qc = useQueryClient();
  const [q, setQ] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Work | null>(null);
  const [form, setForm] = React.useState({ ...blank });
  const debounced = useDebounced(q, 300);

  const { data, isLoading, error } = useQuery({
    queryKey: ['works', debounced],
    queryFn: () => api.get<Work[]>(`/works${qs({ q: debounced || undefined })}`),
  });
  const { data: customers } = useQuery({
    queryKey: ['customers'],
    queryFn: () => api.get<Array<{ id: number; name: string; code: string | null }>>('/customers'),
  });
  const { data: templates } = useQuery({
    queryKey: ['templates'],
    queryFn: () => api.get<Template[]>('/templates'),
  });

  const columns = React.useMemo(() => worksGridColumns(), []);

  const openNew = () => {
    setEditing(null);
    setForm({ ...blank });
    setOpen(true);
  };

  const openEdit = (w: Work) => {
    setEditing(w);
    setForm({
      name: w.name,
      customerId: String(w.customerId),
      templateId: String(w.templateId),
      uv: w.uv,
      lam: w.lam,
      mat: w.mat,
      bals: w.bals,
    });
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: () => {
      const body = {
        name: form.name,
        customerId: Number(form.customerId),
        templateId: Number(form.templateId),
        uv: form.uv,
        lam: form.lam,
        mat: form.mat,
        bals: form.bals,
      };
      return editing ? api.patch(`/works/${editing.id}`, body) : api.post('/works', body);
    },
    onSuccess: () => {
      toast.success(editing ? 'تم التحديث' : 'تمت الإضافة');
      setOpen(false);
      qc.invalidateQueries({ queryKey: ['works'] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل الحفظ'),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/works/${id}`),
    onSuccess: () => {
      toast.success('حُذف العمل');
      qc.invalidateQueries({ queryKey: ['works'] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل الحذف'),
  });

  return (
    <>
      <PageHeader
        eyebrow="البيانات الأساسية"
        title="الأعمال"
        description="العمل يربط الزبون بقالبه ومعالجاته، فتُنقل إلى البطاقة باختياره."
      >
        <Button onClick={openNew}>
          <Plus className="size-4" />
          عمل جديد
        </Button>
      </PageHeader>


      <DataGrid
        rows={data}
        columns={columns}
        rowKey={(w) => w.id}
        loading={isLoading}
        error={error}
        emptyText="لا أعمال مطابقة"
        unit="عمل"
        search={{
          placeholder: 'اسم العمل أو الزبون…',
          value: q,
          onChange: setQ,
        }}
        actionsWidth="w-20"
        actions={(w) => (
          <>
            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(w)}>
              <Pencil className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-destructive"
              onClick={async () => {
                const ok = await confirmDialog({
                  title: `حذف العمل «${w.name}»؟`,
                  description: w._count.cards > 0 ? `مرتبط بـ ${w._count.cards} بطاقة.` : undefined,
                  okText: 'حذف',
                  destructive: true,
                });
                if (ok) remove.mutate(w.id);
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
            <DialogTitle>{editing ? 'تعديل عمل' : 'عمل جديد'}</DialogTitle>
            <DialogDescription>
              المعالجات المختارة هنا تُقترح تلقائياً عند إنشاء بطاقة لهذا العمل.
            </DialogDescription>
          </DialogHeader>

          <FormSection title="تعريف العمل">
            <FormColItem label="اسم العمل" required md={24} sm={24}>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                autoFocus
              />
            </FormColItem>
            <FormColItem label="الزبون" required md={12}>
              <Combobox
                options={(customers ?? []).map((c) => ({
                  value: String(c.id),
                  label: c.name,
                  code: c.code,
                }))}
                value={form.customerId}
                onValueChange={(v) => setForm((f) => ({ ...f, customerId: v }))}
                placeholder="اختر الزبون…"
                searchPlaceholder="الاسم أو رقم الزبون…"
              />
            </FormColItem>
            <FormColItem label="القالب" required md={12}>
              <Combobox
                options={(templates ?? []).map((t) => ({
                  value: String(t.id),
                  label: t.measure,
                  hint: `تكرار ${t.repeat} · ${t.gramage} غرام`,
                  code: t.templateNumber,
                }))}
                value={form.templateId}
                onValueChange={(v) => setForm((f) => ({ ...f, templateId: v }))}
                placeholder="اختر القالب…"
                searchPlaceholder="القياس أو رقم القالب…"
              />
            </FormColItem>
          </FormSection>

          <FormSection title="المعالجات الثابتة">
            {(
              [
                ['uv', 'UV'],
                ['mat', 'مت'],
                ['lam', 'لميع'],
              ] as const
            ).map(([key, label]) => (
              <FormColItem key={key} label={label} md={6}>
                <Select
                  value={String(form[key])}
                  onValueChange={(v) => setForm((f) => ({ ...f, [key]: Number(v) }))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FACE_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={String(o.value)}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormColItem>
            ))}
            <FormColItem label="بلص" md={6}>
              <label className="border-input bg-background flex h-9 items-center justify-between gap-2 rounded-md border px-3 text-sm">
                <span className="text-muted-foreground">مُفعَّل</span>
                <Switch
                  checked={form.bals}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, bals: v }))}
                />
              </label>
            </FormColItem>
          </FormSection>

          <DialogFooter>
            <Button
              onClick={() => save.mutate()}
              disabled={!form.name.trim() || !form.customerId || !form.templateId || save.isPending}
            >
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
