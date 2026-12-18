import { Smartphone } from 'lucide-react';
import type { Appointment } from '@/lib/types';

export function isOnlineBooking(a: Appointment) {
  return Boolean(a.isOnlineBooking || a.source === 'online' || a.source === 'copilot' ||
    a.notes?.includes('Online') || a.notes?.includes('Booked via'));
}

export function OnlineBookingBadge({ filter = false }: { filter?: boolean }) {
  return (
    <span lang="am" className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-amharic font-bold ${filter ? 'text-[13px]' : 'rounded-full bg-clinic-wash px-2 py-0.5 text-sm text-clinic-forest ring-1 ring-inset ring-clinic-emerald/20'}`}>
      <Smartphone aria-hidden className="size-4" />
      ኦላይን
    </span>
  );
}
