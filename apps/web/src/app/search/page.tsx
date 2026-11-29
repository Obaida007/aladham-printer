'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, ExternalLink } from 'lucide-react';
import { api, qs } from '@/lib/api';
import { useDebounced } from '@/lib/hooks';
import { kindInfo } from '@/lib/labels';
import { Num, PageHeader } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataGrid, type DataGridColumn } from '@/components/ui/data-grid';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/misc';
import { AnalysisDialog } from '@/features/search/analysis-dialog';
import { CardDialog } from '@/components/card-dialogs/card-dialog';

type CardRow = {
  id: string;
  serialNumber: number;
  kind: string;
  workName: string;
  amount: number;
  kabsat: number;
  isPriced: boolean;
  customer: { name: string };
  pricing: { runningTotal: number; prepressTotal: number; unitPrice: number } | null;
};

/** البحث وتحليل التكلفة — مقابل شاشة frm_search في الأصل */
export default function SearchPage() {
  const [q, setQ] = React.useState('');
  const debounced = useDebounced(q, 300);
  const [analysisId, setAnalysisId] = React.useState<string | null>(null);
  const [cardId, setCardId] = React.useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['search', debounced],
    queryFn: () => api.get<CardRow[]>(`/cards${qs({ q: debounced || undefined, take: 100 })}`),
  });

  const columns = React.useMemo<Array<DataGridColumn<CardRow>>>(
    () => [
      {
        key: 'serialNumber',
        title: 'الرقم',
        numeric: true,
        value: (c) => c.serialNumber,
        className: 'font-semibold',
        render: (c) => c.serialNumber,
      },
      {
        key: 'kind',
        title: 'النوع',
        render: (c) => (
          <Badge variant="outline" className="text-2xs">
            {kindInfo(c.kind).short}
          </Badge>
        ),
      },
      {
        key: 'workName',
        title: 'العمل',
        value: (c) => c.workName,
        className: 'max-w-[260px] truncate font-medium',
        render: (c) => c.workName,
      },
      {
        key: 'customer',
        title: 'الزبون',
        value: (c) => c.customer.name,
        className: 'text-muted-foreground max-w-[160px] truncate text-xs',
        render: (c) => c.customer.name,
      },
      {
        key: 'amount',
        title: 'الكمية',
        numeric: true,
        value: (c) => c.amount,
        render: (c) => <Num value={c.amount} />,
      },
      {
        key: 'kabsat',
        title: 'الكبسات',
        numeric: true,
        value: (c) => c.kabsat,
        render: (c) => <Num value={c.kabsat} />,
      },
      {
        key: 'unitPrice',
        title: 'سعر القطعة',
        numeric: true,
        value: (c) => c.pricing?.unitPrice ?? null,
        render: (c) =>
          c.isPriced && c.pricing ? (
            <Num value={c.pricing.unitPrice} digits={2} />
          ) : (
            <Badge variant="soft-warning" className="text-2xs">
              غير مسعَّرة
            </Badge>
          ),
      },
    ],
    [],
  );

  return (
    <>
      <PageHeader
        eyebrow="البحث"
        title="البحث وتحليل التكلفة"
        description="ابحث عن بطاقة ثم افتح تحليلها: سعر البيع مقابل سعر الشراء الفعلي للورق، والهامش بعد خصمه."
      />

      {/*
        النتائج بعرض الشاشة والتحليل في نافذة.
        كان نصف الشاشة محجوزاً للتحليل: فارغاً بانتظار اختيار، ثم ضيّقاً
        لا يتّسع لجدول الأسطر ذي الأعمدة التسعة.
      */}
      <DataGrid
        rows={data}
        columns={columns}
        rowKey={(c) => c.id}
        loading={isLoading}
        error={error}
        emptyText="لا نتائج — اكتب رقم بطاقة أو اسم عمل أو زبون"
        unit="نتيجة"
        search={{
          placeholder: 'رقم البطاقة، اسم العمل، أو الزبون…',
          value: q,
          onChange: setQ,
        }}
        onRowClick={(c) => setAnalysisId(c.id)}
        actionsWidth="w-20"
        actions={(c) => (
          <>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="تحليل التكلفة"
                  onClick={() => setAnalysisId(c.id)}
                >
                  <BarChart3 className="size-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>تحليل التكلفة</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="فتح البطاقة"
                  onClick={() => setCardId(c.id)}
                >
                  <ExternalLink className="size-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>فتح البطاقة</TooltipContent>
            </Tooltip>
          </>
        )}
      />

      {analysisId && (
        <AnalysisDialog
          open
          onOpenChange={(v) => !v && setAnalysisId(null)}
          cardId={analysisId}
        />
      )}
      {cardId && (
        <CardDialog open onOpenChange={(v) => !v && setCardId(null)} cardId={cardId} />
      )}
    </>
  );
}
