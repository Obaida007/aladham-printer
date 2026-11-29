'use client';

import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, qs } from '@/lib/api';
import { useDebounced } from '@/lib/hooks';
import { PageHeader, Spinner } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { confirmDialog } from '@/components/ui/confirm';
import { DataGrid } from '@/components/ui/data-grid';
import { customersGridColumns, type Customer } from '@/features/customers/grid-columns';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const FIELDS = [
  ['name', 'الاسم'],
  ['code', 'رقم الزبون'],
  ['phone', 'الهاتف'],
  ['mobile', 'الجوال'],
  ['fax', 'الفاكس'],
  ['email', 'البريد'],
] as const;

export default function CustomersPage() {
  const qc = useQueryClient();
  const [q, setQ] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Customer | null>(null);
  const [form, setForm] = React.useState<Record<string, string>>({});
  const debounced = useDebounced(q, 300);

  const { data, isLoading, error } = useQuery({
    queryKey: ['customers', debounced],
    queryFn: () => api.get<Customer[]>(`/customers${qs({ q: debounced || undefined })}`),
  });

  // عشرة سطور في الصفحة، والجدول يكبر بمقدار ما يُطلب لا أكثر
  const columns = React.useMemo(() => customersGridColumns(), []);

  const openNew = () => {
    setEditing(null);
    setForm({});
    setOpen(true);
  };
  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({
      name: c.name,
      code: c.code ?? '',
      phone: c.phone ?? '',
      mobile: c.mobile ?? '',
      fax: c.fax ?? '',
      email: c.email ?? '',
    });
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: () => {
      const body = {
        name: form.name,
        code: form.code || null,
        phone: form.phone || null,
        mobile: form.mobile || null,
        fax: form.fax || null,
        email: form.email || null,
      };
      return editing ? api.patch(`/customers/${editing.id}`, body) : api.post('/customers', body);
    },
    onSuccess: () => {
      toast.success(editing ? 'تم التحديث' : 'تمت الإضافة');
      setOpen(false);
      qc.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل الحفظ'),
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/customers/${id}`),
    onSuccess: () => {
      toast.success('حُذف الزبون');
      qc.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل الحذف'),
  });

  return (
    <>
      <PageHeader eyebrow="البيانات الأساسية" title="الزبائن" description="كل عمل مرتبط بزبون.">
        <Button onClick={openNew}>
          <Plus className="size-4" />
          زبون جديد
        </Button>
      </PageHeader>


      <DataGrid
        rows={data}
        columns={columns}
        rowKey={(c) => String(c.id)}
        loading={isLoading}
        error={error}
        emptyText="لا زبائن"
        unit="زبون"
        search={{
          placeholder: 'الاسم أو الرقم أو الهاتف…',
          value: q,
          onChange: setQ,
        }}
        actionsWidth="w-20"
        actions={(c) => (
          <>
            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(c)}>
              <Pencil className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-destructive"
              onClick={async () => {
                const ok = await confirmDialog({
                  title: `حذف الزبون «${c.name}»؟`,
                  description:
                    c._count.works + c._count.cards > 0
                      ? `مرتبط بـ ${c._count.works} عمل و${c._count.cards} بطاقة.`
                      : undefined,
                  okText: 'حذف',
                  destructive: true,
                });
                if (ok) remove.mutate(c.id);
              }}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </>
        )}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'تعديل زبون' : 'زبون جديد'}</DialogTitle>
            <DialogDescription>الاسم وحده إلزامي.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            {FIELDS.map(([key, label]) => (
              <div key={key} className="space-y-1.5">
                <Label className="text-2xs">{label}</Label>
                <Input
                  value={form[key] ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  className={key === 'email' || key === 'phone' || key === 'mobile' ? 'ltr' : ''}
                />
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button onClick={() => save.mutate()} disabled={!form.name?.trim() || save.isPending}>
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
