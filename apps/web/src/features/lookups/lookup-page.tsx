'use client';

import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { Num, PageHeader, Spinner } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { confirmDialog } from '@/components/ui/confirm';
import { Input } from '@/components/ui/input';
import { DataGrid, type DataGridColumn } from '@/components/ui/data-grid';
import { FormColItem, FormSection } from '@/components/ui/form';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

/**
 * شاشة مرجع بسيط — التجار والأصناف والمستودعات.
 *
 * الثلاثة تتشابه تماماً: اسم، وعدّاد ألواح، وإضافة وتعديل وحذف. كانت
 * مجموعةً في صفحة واحدة بثلاث بطاقات متلاصقة، فلا يتّسع لأيّها جدول ولا
 * بحث ولا ترقيم. هنا لكلٍّ صفحته، والمشترك بينها في هذا الملف.
 */
export type LookupRow = {
  id: number;
  name: string;
  phone?: string | null;
  fax?: string | null;
  _count: { sheets: number };
};

export function LookupPage({
  path,
  title,
  description,
  /** التجار وحدهم لهم هاتف وفاكس */
  withContact = false,
  unit,
}: {
  path: 'traders' | 'classes' | 'stocks';
  title: string;
  description: string;
  withContact?: boolean;
  unit: string;
}) {
  const qc = useQueryClient();
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<LookupRow | null>(null);
  const [form, setForm] = React.useState({ name: '', phone: '', fax: '' });

  const { data, isLoading, error } = useQuery({
    queryKey: [path],
    queryFn: () => api.get<LookupRow[]>(`/${path}`),
  });

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', phone: '', fax: '' });
    setOpen(true);
  };

  const openEdit = (row: LookupRow) => {
    setEditing(row);
    setForm({ name: row.name, phone: row.phone ?? '', fax: row.fax ?? '' });
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: () => {
      const body = withContact
        ? { name: form.name, phone: form.phone || null, fax: form.fax || null }
        : { name: form.name };
      return editing ? api.patch(`/${path}/${editing.id}`, body) : api.post(`/${path}`, body);
    },
    onSuccess: () => {
      toast.success(editing ? 'تم التحديث' : 'تمت الإضافة');
      setOpen(false);
      qc.invalidateQueries({ queryKey: [path] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل الحفظ'),
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/${path}/${id}`),
    onSuccess: () => {
      toast.success('تم الحذف');
      qc.invalidateQueries({ queryKey: [path] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل الحذف'),
  });

  const columns = React.useMemo<Array<DataGridColumn<LookupRow>>>(
    () => [
      {
        key: 'name',
        title: 'الاسم',
        value: (r) => r.name,
        className: 'font-medium',
        render: (r) => r.name,
      },
      {
        key: 'phone',
        title: 'الهاتف',
        numeric: true,
        hidden: !withContact,
        value: (r) => r.phone,
        className: 'text-xs ltr',
        render: (r) => r.phone || '—',
      },
      {
        key: 'fax',
        title: 'الفاكس',
        numeric: true,
        hidden: !withContact,
        value: (r) => r.fax,
        className: 'text-xs ltr',
        render: (r) => r.fax || '—',
      },
      {
        key: 'sheets',
        title: 'الألواح',
        numeric: true,
        value: (r) => r._count.sheets,
        render: (r) => <Num value={r._count.sheets} />,
      },
    ],
    [withContact],
  );

  return (
    <>
      <PageHeader eyebrow="البيانات الأساسية" title={title} description={description}>
        <Button onClick={openNew}>
          <Plus className="size-4" />
          إضافة
        </Button>
      </PageHeader>

      <DataGrid
        rows={data}
        columns={columns}
        rowKey={(r) => String(r.id)}
        loading={isLoading}
        error={error}
        emptyText={`لا ${unit}`}
        unit={unit}
        search={{
          placeholder: withContact ? 'الاسم أو الهاتف…' : 'الاسم…',
          fields: (r) => ({ label: r.name, codes: [r.phone, r.fax] }),
        }}
        actionsWidth="w-20"
        actions={(r) => (
          <>
            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(r)}>
              <Pencil className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-destructive"
              onClick={async () => {
                const ok = await confirmDialog({
                  title: `حذف «${r.name}»؟`,
                  description:
                    r._count.sheets > 0 ? `مرتبط بـ ${r._count.sheets} لوح.` : undefined,
                  okText: 'حذف',
                  destructive: true,
                });
                if (ok) remove.mutate(r.id);
              }}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </>
        )}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size={withContact ? 'md' : 'sm'}>
          <DialogHeader>
            <DialogTitle>
              {editing ? 'تعديل' : 'إضافة'} — {title}
            </DialogTitle>
          </DialogHeader>

          <FormSection title="البيانات">
            <FormColItem label="الاسم" required md={withContact ? 12 : 24} sm={24}>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                autoFocus
              />
            </FormColItem>
            {withContact && (
              <>
                <FormColItem label="الهاتف" md={6}>
                  <Input
                    className="ltr"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  />
                </FormColItem>
                <FormColItem label="الفاكس" md={6}>
                  <Input
                    className="ltr"
                    value={form.fax}
                    onChange={(e) => setForm((f) => ({ ...f, fax: e.target.value }))}
                  />
                </FormColItem>
              </>
            )}
          </FormSection>

          <DialogFooter>
            <Button onClick={() => save.mutate()} disabled={!form.name.trim() || save.isPending}>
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
