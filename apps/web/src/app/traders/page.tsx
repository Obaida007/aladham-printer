'use client';

import { LookupPage } from '@/features/lookups/lookup-page';

export default function Page() {
  return (
    <LookupPage
      path="traders"
      title="التجار"
      description="مصدر شراء ألواح الكرتون"
      unit="تاجر"
      withContact
    />
  );
}
