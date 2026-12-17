'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { NahomeBooking } from '@/components/nahome-booking';
import { ClinicLandingPage } from '@/components/clinic-landing-page';
import { useSinnaStore } from '@/lib/store';

function BookPageContent() {
  const store = useSinnaStore();
  const searchParams = useSearchParams();
  const clinicParam = searchParams.get('clinic') || searchParams.get('c');
  const rawLang = searchParams.get('lang');
  const language = rawLang === 'am' || rawLang === 'om' || rawLang === 'en' ? rawLang : undefined;

  if (!clinicParam || (clinicParam === 'nahome' && !store.clinics.nahome)) {
    return <NahomeBooking key={language} initialLang={language} />;
  }
  return <ClinicLandingPage clinicSlug={clinicParam} initialLang={language} />;
}

export default function BookPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-700">Loading…</div>}>
      <BookPageContent />
    </Suspense>
  );
}
