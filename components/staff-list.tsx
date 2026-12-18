import type { ReactNode } from 'react';
import {
  Armchair,
  CalendarClock,
  ClipboardList,
  CreditCard,
  FileText,
  PhoneCall,
  ReceiptText,
  Stethoscope,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

const icons = {
  appointments: CalendarClock,
  patients: Users,
  recalls: PhoneCall,
  plans: ClipboardList,
  quotes: FileText,
  invoices: ReceiptText,
  payments: CreditCard,
  ledger: Wallet,
  doctors: Stethoscope,
  chairs: Armchair,
  services: ClipboardList,
} satisfies Record<string, LucideIcon>;

export function ListIcon({ kind }: { kind: keyof typeof icons }) {
  const Icon = icons[kind];
  return (
    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-clinic-forest text-clinic-lime">
      <Icon className="size-5" aria-hidden />
    </span>
  );
}

interface ProgressProps {
  label: string;
  count: number;
  total: number;
  children?: ReactNode;
  percentage?: boolean;
}

export function ListProgress({ label, count, total, children, percentage }: ProgressProps) {
  const segments = Math.min(40, total);
  const ratio = total ? count / total : 0;
  return (
    <div className="staff-progress mx-4 mb-5 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-clinic-forest px-4 py-3 text-white sm:mx-6 sm:px-5">
      <div className="min-w-0 flex-1 basis-44">
        <div className="mb-2 flex justify-between gap-2 text-[11px] font-medium">
          <span>{label}</span>
          <span className="shrink-0 font-mono text-clinic-lime" aria-live="polite">
            {percentage && total ? Math.round(ratio * 100) + '%' : count + ' / ' + total}
          </span>
        </div>
        <div className="flex h-1.5 gap-1 overflow-hidden rounded-full bg-white/10" aria-hidden>
          {Array.from({ length: segments }, (_, i) => (
            <span key={i} className="flex-1 rounded-full bg-white/20">
              <span
                className="block h-full rounded-full bg-clinic-lime"
                style={{ width: Math.max(0, Math.min(1, ratio * segments - i)) * 100 + '%' }}
              />
            </span>
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}

export function ListSummary({
  kind,
  label,
  count,
  total,
  detail,
  value,
}: Omit<ProgressProps, 'percentage' | 'children'> & {
  kind: keyof typeof icons;
  detail: string;
  value: ReactNode;
}) {
  const Icon = icons[kind];
  return (
    <ListProgress label={label} count={count} total={total}>
      <div className="flex min-w-0 items-center gap-3 sm:min-w-[36%] sm:border-l sm:border-white/20 sm:pl-5">
        <Icon className="size-5 shrink-0 text-clinic-lime" aria-hidden />
        <div className="min-w-0">
          <p className="text-[11px] text-white/85">{detail}</p>
          <p className="text-sm font-semibold tabular-nums [overflow-wrap:anywhere]">{value}</p>
        </div>
      </div>
    </ListProgress>
  );
}
