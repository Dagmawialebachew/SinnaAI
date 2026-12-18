import type { Appointment } from '@/lib/types';
import Link from 'next/link';
import { useId, type ReactNode } from 'react';
import {
  Armchair,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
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

  const arcCirc = 2 * Math.PI * 38;
  const arcOffset = arcCirc - (progressPct / 100) * arcCirc;

  const totalSlots = Math.max(scheduled, 1);
  const segmentCount = Math.min(8, Math.max(4, totalSlots));
  const filledSegments = Math.round((completed / totalSlots) * segmentCount);

  return (
    <section aria-label="Reception overview" className="space-y-4">
      {props.children}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Reception KPI 1: Scheduled Appointments (White + Radial Schedule Gauge) */}
        <Link
          href="/schedule"
          className="text-left bg-white rounded-2xl border border-slate-200/90 hover:border-[#133622]/35 p-5 shadow-xs hover:shadow-card transition-all group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133622]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 110 110"
            className="absolute -right-3 -bottom-3 w-28 h-28 pointer-events-none opacity-[0.13] group-hover:opacity-[0.19] transition-opacity"
          >
            <circle cx="55" cy="55" r="46" fill="none" stroke="#133622" strokeWidth="1.5" strokeDasharray="3 5" />
            <circle cx="55" cy="55" r="38" fill="none" stroke="#CBD5E1" strokeWidth="6" />
            <circle
              cx="55"
              cy="55"
              r="38"
              fill="none"
              stroke="#133622"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={arcCirc}
              strokeDashoffset={arcOffset}
              transform="rotate(-90 55 55)"
            />
          </svg>

          <div className="relative z-10 flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#EFFCD4] text-[#133622] flex items-center justify-center border border-[#133622]/10 transition-transform group-hover:scale-105">
              <Calendar className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div className="flex items-center gap-1.5">
              {online > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EFFCD4] text-[#133622] border border-[#133622]/15">
                  <Globe className="w-2.5 h-2.5 text-[#16794B]" />
                  <span>+{online} Online</span>
                </span>
              )}
              <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#133622] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
          </div>

          <div className="relative z-10 mt-4">
            <div className="flex items-baseline justify-between gap-2">
              <div className="text-3xl font-black font-mono tracking-tight text-[#0F291A]">
                {scheduled}
              </div>
              <span className="text-[11px] font-mono font-bold text-[#16794B]">
                {progressPct}% done
              </span>
            </div>
            <p className="text-xs font-bold text-[#0F291A] mt-1">Scheduled Appointments</p>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#133622] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-[11px] text-[#526058] mt-1.5">
              {completed} completed · {remaining} remaining
            </p>
          </div>
        </Link>

        {/* Reception KPI 2: Patients Inside Clinic (Rising Dotted-Area Sparkline) */}
        <Link
          href="/schedule"
          className="text-left bg-white rounded-2xl border border-slate-200/90 hover:border-[#133622]/35 p-5 shadow-xs hover:shadow-card transition-all group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133622]"
        >
          {seated > 0 && (
            <div className="absolute inset-x-0 top-0 h-1 bg-[#B2F12E]" aria-hidden="true" />
          )}
          <svg
            aria-hidden="true"
            viewBox="0 0 280 90"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 w-full h-24 pointer-events-none"
          >
            <defs>
              <linearGradient id={flowGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#16794B" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#B2F12E" stopOpacity="0.03" />
              </linearGradient>
              <pattern id={flowDotsId} width="8" height="8" patternUnits="userSpaceOnUse">
                <circle cx="2.5" cy="2.5" r="1.15" fill="#16794B" fillOpacity="0.22" />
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
              stroke="#16794B"
              strokeOpacity="0.65"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="270" cy="24" r="5.5" fill="#FFFFFF" />
            <circle cx="270" cy="24" r="3.6" fill="#16794B" />
          </svg>

          <div className="relative z-10 flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#EFFCD4] text-[#133622] flex items-center justify-center border border-[#133622]/10 transition-transform group-hover:scale-105">
              <Armchair className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F7F8F7] text-[#16794B] border border-[#16794B]/20">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16794B] animate-pulse" />
                <span>Live Flow</span>
              </span>
              <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#133622] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
          </div>

          <div className="relative z-10 mt-4">
            <div className="text-3xl font-black font-mono tracking-tight text-[#0F291A]">
              {active}{' '}
              <span className="text-xs font-bold text-[#526058] font-sans uppercase">Active</span>
            </div>
            <p className="text-xs font-bold text-[#0F291A] mt-1">Patients Inside Clinic</p>
            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold">
              <span className="px-2 py-0.5 rounded-md bg-[#133622] text-[#B2F12E] font-mono">
                {seated} In Chair
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#F7F8F7] text-[#526058] border border-slate-200 font-mono">
                {waiting} Lounge
              </span>
            </div>
          </div>
        </Link>

        {/* Reception KPI 3: Completed Today (Segmented Throughput Meter) */}
        <Link
          href="/payments"
          className="text-left bg-white rounded-2xl border border-slate-200/90 hover:border-[#133622]/35 p-5 shadow-xs hover:shadow-card transition-all group relative focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133622]"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#EFFCD4] text-[#16794B] flex items-center justify-center border border-[#16794B]/15 transition-transform group-hover:scale-105">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EFFCD4] text-[#133622] border border-[#133622]/15">
                <ShieldCheck className="w-3 h-3 text-[#16794B]" />
                <span>{late ? 'Review' : scheduled ? 'On Schedule' : 'Today'}</span>
              </span>
              <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-[#133622] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
          </div>

          <div className="mt-4">
            <div className="text-3xl font-black font-mono tracking-tight text-[#0F291A]">
              {completed}{' '}
              <span className="text-xs font-bold text-[#526058] font-sans uppercase">Done</span>
            </div>
            <p className="text-xs font-bold text-[#0F291A] mt-1">Completed Today</p>
            <div className="mt-2.5 flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: segmentCount }).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    idx < filledSegments ? 'bg-[#133622]' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
            <p className="text-[11px] text-[#526058] mt-1.5 truncate">
              {pendingSettlement
                ? `${pendingSettlement} ready for cashier settlement`
                : completed
                  ? 'All completed visits settled'
                  : 'No completed visits yet'}
            </p>
          </div>
        </Link>

        {/* Reception KPI 4: Next Up for Doctor (Waiting Queue Sequence Watermark) */}
        <Link
          href="/schedule"
          className={`text-left rounded-2xl border p-5 shadow-xs hover:shadow-card transition-all group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133622] ${
            waiting > 0
              ? 'bg-gradient-to-br from-white to-amber-50/45 border-amber-200/90 hover:border-amber-300'
              : 'bg-white border-slate-200/90 hover:border-slate-300'
          }`}
        >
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
              className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-transform group-hover:scale-105 ${
                waiting > 0
                  ? 'bg-amber-100/80 text-amber-800 border-amber-200'
                  : 'bg-[#F7F8F7] text-[#526058] border-slate-200'
              }`}
            >
              <Clock className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  waiting > 0
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : 'bg-[#F7F8F7] text-[#526058] border-slate-200'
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
                <div className="text-lg sm:text-xl font-extrabold tracking-tight text-[#0F291A] truncate">
                  {waitingList[0].patientName}
                </div>
                <p className="text-xs font-bold text-amber-900 mt-1 truncate">
                  Next Up · {waitingList[0].serviceName}
                </p>
                <p className="text-[11px] text-[#526058] mt-1.5">
                  {waiting} patient{waiting === 1 ? '' : 's'} checked in lounge
                </p>
              </>
            ) : (
              <>
                <div className="text-3xl font-black font-mono tracking-tight text-[#0F291A]">
                  0 <span className="text-xs font-bold text-[#526058] font-sans uppercase">In Lounge</span>
                </div>
                <p className="text-xs font-bold text-[#0F291A] mt-1">Next Up for Doctor</p>
                <p className="text-[11px] text-[#526058] mt-1.5">No patients currently waiting</p>
              </>
            )}
          </div>
        </Link>
      </div>
    </section>
  );
}
