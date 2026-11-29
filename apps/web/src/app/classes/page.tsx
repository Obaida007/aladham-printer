'use client';

import { LookupPage } from '@/features/lookups/lookup-page';

export default function Page() {
  return (
    <LookupPage
      path="classes"
      title="أصناف الكرتون"
      description="يُستند إليه في تصفية اختيار اللوح"
      unit="صنف"
    />
  );
}
