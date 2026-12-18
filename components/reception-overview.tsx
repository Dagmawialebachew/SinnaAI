import type { Appointment } from '@/lib/types';
import Link from 'next/link';
import { OnlineBookingBadge } from './online-booking-badge';
import { useId, type CSSProperties, type ReactNode } from 'react';
import {
  Armchair,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react';

interface ReceptionOverviewProps {
  now?: Date;
  children: ReactNode;
  appointments: Appointment[];
  onlinePatients: Appointment[];
}

export function ReceptionOverview(props: ReceptionOverviewProps) {
  const { now } = props;
  const flowGradId = useId();
  const flowDotsId = useId();

  const day = now?.toDateString();
  const today = props.appointments.filter(
    (a) =>
      a.status !== 'cancelled' &&
      a.status !== 'pending_hold' &&
      new Date(a.startsAt).toDateString() === day
  );
  const scheduled = today.length;
  const onlineIds = new Set(props.onlinePatients.map((a) => a.id));
  const online = today.filter((a) => onlineIds.has(a.id)).length;
  const completed = today.filter((a) => a.status === 'completed').length;
  const remaining = Math.max(0, scheduled - completed);
  const progressPct = scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0;

  const pendingSettlement = today.filter(
    (a) => a.status === 'completed' && !a.cashierSettled && a.paymentStatus !== 'fully_paid'
  ).length;

  const seated = props.appointments.filter((a) => a.status === 'in_progress').length;
  const waitingList = props.appointments.filter(
    (a) =>
      a.status === 'checked_in' ||
      (a.status === 'waiting_for_payment' && a.treatmentSession?.status === 'payment_confirmed')
  );
  const waiting = waitingList.length;
  const active = seated + waiting;

  const late = today.some(
    (a) =>
      a.status === 'missed' ||
      a.status === 'potentially_missed' ||
      (a.status === 'confirmed' && new Date(a.endsAt).getTime() < (now?.getTime() ?? 0))
  );

  const totalSlots = Math.max(scheduled, 1);
  const segmentCount = Math.min(8, Math.max(4, totalSlots));
  const filledSegments = Math.round((completed / totalSlots) * segmentCount);

  return (
    <section aria-label="Reception overview" className="space-y-4">
      {props.children}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Reception KPI 1: Scheduled Appointments (Sleek Forest Top Accent + Minimal Slot Bars) */}
        <Link
          href="/schedule"
          style={{ '--kpi-idx': 0 } as CSSProperties}
          className="kpi-card-animate text-left bg-white rounded-2xl border border-slate-200/85 hover:border-clinic-forest/40 p-5 shadow-[0_1px_2px_rgba(26,79,158,0.04),0_8px_20px_-8px_rgba(26,79,158,0.06)] group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinic-forest"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-clinic-forest" aria-hidden="true" />
          {/* Minimalist Schedule Slot Bars (no circles) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 72"
            className="absolute right-2 bottom-1 w-28 h-16 pointer-events-none opacity-[0.075] group-hover:opacity-[0.13] transition-opacity"
          >
            <rect x="14" y="42" width="10" height="24" rx="3" fill="var(--clinic-forest)" />
            <rect x="32" y="30" width="10" height="36" rx="3" fill="var(--clinic-forest)" />
            <rect x="50" y="18" width="10" height="48" rx="3" fill="var(--clinic-forest)" />
            <rect x="68" y="26" width="10" height="40" rx="3" fill="var(--clinic-forest)" />
            <rect x="86" y="12" width="10" height="54" rx="3" fill="var(--clinic-secondary)" />
            <rect x="104" y="34" width="10" height="32" rx="3" fill="var(--clinic-forest)" />
          </svg>

          <div className="relative z-10 flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-clinic-wash text-clinic-forest flex items-center justify-center border border-clinic-forest/10 transition-transform duration-200 group-hover:scale-105">
              <Calendar className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div className="flex items-center gap-1.5">
              {online > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-clinic-wash text-clinic-forest border border-clinic-forest/15">
                  <span className="text-xs">+{online}</span> <OnlineBookingBadge filter />
                </span>
              )}
              <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-clinic-forest group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
          </div>

          <div className="relative z-10 mt-4">
            <div className="flex items-baseline justify-between gap-2">
              <div className="text-[2rem] leading-none font-black font-mono tracking-[-0.04em] text-clinic-ink">
                {scheduled}
              </div>
              <span className="text-[11px] font-mono font-bold text-clinic-emerald">
                {progressPct}% done
              </span>
            </div>
            <p className="text-xs font-bold text-clinic-ink mt-2">Scheduled Appointments</p>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200/90 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-clinic-forest to-clinic-emerald transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-[11px] text-clinic-muted mt-1.5">
              {completed} completed · {remaining} remaining
            </p>
          </div>
        </Link>

        {/* Reception KPI 2: Patients Inside Clinic (Electric Lime Top Border + Rising Dotted-Area Sparkline) */}
        <Link
          href="/schedule"
          style={{ '--kpi-idx': 1 } as CSSProperties}
          className="kpi-card-animate text-left bg-white rounded-2xl border border-slate-200/85 hover:border-clinic-forest/40 p-5 shadow-[0_1px_2px_rgba(26,79,158,0.04),0_8px_20px_-8px_rgba(26,79,158,0.06)] group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinic-forest"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-clinic-lime" aria-hidden="true" />
          <svg
            aria-hidden="true"
            viewBox="0 0 280 90"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 w-full h-24 pointer-events-none"
          >
            <defs>
              <linearGradient id={flowGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--clinic-secondary)" stopOpacity="0.18" />
                <stop offset="100%" stopColor="var(--clinic-lime)" stopOpacity="0.03" />
              </linearGradient>
              <pattern id={flowDotsId} width="8" height="8" patternUnits="userSpaceOnUse">
                <circle cx="2.5" cy="2.5" r="1.15" fill="var(--clinic-secondary)" fillOpacity="0.22" />
              </pattern>
            </defs>
            <path
              d="M0 86 C 85 84, 145 72, 198 46 C 232 30, 254 24, 270 24 L 280 24 L 280 90 L 0 90 Z"
              fill={`url(#${flowGradId})`}
            />
            <path
              d="M0 86 C 85 84, 145 72, 198 46 C 232 30, 254 24, 270 24 L 280 24 L 280 90 L 0 90 Z"
              fill={`url(#${flowDotsId})`}
            />
            <path
              d="M0 86 C 85 84, 145 72, 198 46 C 232 30, 254 24, 270 24"
              fill="none"
              stroke="var(--clinic-secondary)"
              strokeOpacity="0.65"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="270" cy="24" r="5.5" fill="#FFFFFF" />
            <circle cx="270" cy="24" r="3.6" fill="var(--clinic-secondary)" />
          </svg>

          <div className="relative z-10 flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-clinic-wash text-clinic-forest flex items-center justify-center border border-clinic-forest/10 transition-transform duration-200 group-hover:scale-105">
              <Armchair className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-clinic-canvas text-clinic-emerald border border-clinic-emerald/20">
                <span className="w-1.5 h-1.5 rounded-full bg-clinic-emerald animate-pulse" />
                <span>Live Flow</span>
              </span>
              <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-clinic-forest group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
          </div>

          <div className="relative z-10 mt-4">
            <div className="text-[2rem] leading-none font-black font-mono tracking-[-0.04em] text-clinic-ink">
              {active}{' '}
              <span className="text-xs font-bold text-clinic-muted font-sans uppercase">Active</span>
            </div>
            <p className="text-xs font-bold text-clinic-ink mt-2">Patients Inside Clinic</p>
            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold">
              <span className="px-2 py-0.5 rounded-md bg-clinic-forest text-clinic-lime font-mono">
                {seated} In Chair
              </span>
              <span className="px-2 py-0.5 rounded-md bg-clinic-canvas text-clinic-muted border border-slate-200 font-mono">
                {waiting} Lounge
              </span>
            </div>
          </div>
        </Link>

        {/* Reception KPI 3: Completed Today (Emerald Top Accent Border + Segmented Meter) */}
        <Link
          href="/payments"
          style={{ '--kpi-idx': 2 } as CSSProperties}
          className="kpi-card-animate text-left bg-white rounded-2xl border border-slate-200/85 hover:border-clinic-forest/40 p-5 shadow-[0_1px_2px_rgba(26,79,158,0.04),0_8px_20px_-8px_rgba(26,79,158,0.06)] group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinic-forest"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-clinic-emerald" aria-hidden="true" />
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-clinic-wash text-clinic-emerald flex items-center justify-center border border-clinic-emerald/15 transition-transform duration-200 group-hover:scale-105">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-clinic-wash text-clinic-forest border border-clinic-forest/15">
                <ShieldCheck className="w-3 h-3 text-clinic-emerald" />
                <span>{late ? 'Review' : scheduled ? 'On Schedule' : 'Today'}</span>
              </span>
              <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-clinic-forest group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
          </div>

          <div className="mt-4">
            <div className="text-[2rem] leading-none font-black font-mono tracking-[-0.04em] text-clinic-ink">
              {completed}{' '}
              <span className="text-xs font-bold text-clinic-muted font-sans uppercase">Done</span>
            </div>
            <p className="text-xs font-bold text-clinic-ink mt-2">Completed Today</p>
            <div className="mt-2.5 flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: segmentCount }).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    idx < filledSegments ? 'bg-clinic-forest' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
            <p className="text-[11px] text-clinic-muted mt-1.5 truncate">
              {pendingSettlement
                ? `${pendingSettlement} ready for cashier settlement`
                : completed
                  ? 'All completed visits settled'
                  : 'No completed visits yet'}
            </p>
          </div>
        </Link>

        {/* Reception KPI 4: Next Up for Doctor (Amber Top Accent + Queue Sequence) */}
        <Link
          href="/schedule"
          style={{ '--kpi-idx': 3 } as CSSProperties}
          className={`kpi-card-animate text-left rounded-2xl border p-5 shadow-[0_1px_2px_rgba(26,79,158,0.04),0_8px_20px_-8px_rgba(26,79,158,0.06)] group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinic-forest ${
            waiting > 0
              ? 'bg-gradient-to-br from-white to-amber-50/45 border-amber-200/90 hover:border-amber-300'
              : 'bg-white border-slate-200/85 hover:border-slate-300'
          }`}
        >
          <div
            className={`absolute inset-x-0 top-0 h-1 ${waiting > 0 ? 'bg-amber-400' : 'bg-slate-200'}`}
            aria-hidden="true"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 130 100"
            className="absolute right-0 bottom-0 w-32 h-24 pointer-events-none opacity-[0.11] group-hover:opacity-[0.18] transition-opacity"
          >
            <line x1="28" y1="78" x2="114" y2="30" stroke="#92400E" strokeWidth="2" strokeDasharray="4 4" />
            <circle cx="32" cy="76" r="8" fill="#D97706" />
            <circle cx="72" cy="54" r="10" fill="none" stroke="#92400E" strokeWidth="2.5" />
            <circle cx="72" cy="54" r="4" fill="#D97706" />
            <circle cx="108" cy="34" r="14" fill="none" stroke="#92400E" strokeWidth="2" />
            <path d="M108 26 V34 L114 38" fill="none" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
          </svg>

          <div className="relative z-10 flex items-center justify-between">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-transform duration-200 group-hover:scale-105 ${
                waiting > 0
                  ? 'bg-amber-100/80 text-amber-800 border-amber-200'
                  : 'bg-clinic-canvas text-clinic-muted border-slate-200'
              }`}
            >
              <Clock className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  waiting > 0
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : 'bg-clinic-canvas text-clinic-muted border-slate-200'
                }`}
              >
                <span>{waiting > 0 ? `${waiting} Waiting` : 'Clear'}</span>
              </span>
              <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-amber-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
          </div>

          <div className="relative z-10 mt-4">
            {waiting > 0 ? (
              <>
                <div className="text-lg sm:text-xl leading-tight font-extrabold tracking-tight text-clinic-ink truncate">
                  {waitingList[0].patientName}
                </div>
                <p className="text-xs font-bold text-amber-900 mt-2 truncate">
                  Next Up · {waitingList[0].serviceName}
                </p>
                <p className="text-[11px] text-clinic-muted mt-1.5">
                  {waiting} patient{waiting === 1 ? '' : 's'} checked in lounge
                </p>
              </>
            ) : (
              <>
                <div className="text-[2rem] leading-none font-black font-mono tracking-[-0.04em] text-clinic-ink">
                  0 <span className="text-xs font-bold text-clinic-muted font-sans uppercase">In Lounge</span>
                </div>
                <p className="text-xs font-bold text-clinic-ink mt-2">Next Up for Doctor</p>
                <p className="text-[11px] text-clinic-muted mt-1.5">No patients currently waiting</p>
              </>
            )}
          </div>
        </Link>
      </div>
    </section>
  );
}
