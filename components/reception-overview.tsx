import type { Appointment } from '@/lib/types';
import Link from 'next/link';
import { useEffect, useId, useState } from 'react';
import {
  Armchair,
  Building2,
  CalendarDays,
  CalendarRange,
  CircleCheck,
  Users,
  Globe2,
  Plus,
  type LucideIcon,
} from 'lucide-react';

interface ReceptionOverviewProps {
  clinic: string;
  operator: string;
  appointments: Appointment[];
  onlinePatients: Appointment[];
  onNewAppointment: () => void;
}

function useStationTime() {
  // Keep a station left open across shifts in sync with the local date.
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 60000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

function Greeting({
  operator,
  clinic,
  now,
}: Pick<ReceptionOverviewProps, 'operator' | 'clinic'> & { now?: Date }) {
  const hour = now?.getHours() ?? 0;
  const greeting = !now
    ? 'Welcome'
    : hour < 12
      ? 'Good morning'
      : hour < 17
        ? 'Good afternoon'
        : 'Good evening';

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-white/85">
        <span className="inline-flex items-center gap-2">
          <Building2 className="size-3.5 shrink-0 text-clinic-lime" aria-hidden />
          {clinic}
        </span>
        {now && (
          <span className="inline-flex items-center gap-2">
            <CalendarDays className="size-3.5 shrink-0 text-clinic-lime" aria-hidden />
            {now.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        )}
      </div>
      <h1 className="text-[clamp(1.45rem,2.35vw,2rem)] font-semibold leading-tight tracking-[-0.045em]">
        {greeting}, {operator}
        <span className="text-clinic-lime">.</span>
      </h1>
    </div>
  );
}

const tones = {
  schedule: ['text-emerald-500', 'bg-emerald-50 text-emerald-800'],
  active: ['text-sky-500', 'bg-sky-50 text-sky-800'],
  done: ['text-violet-500', 'bg-violet-50 text-violet-800'],
  lounge: ['text-amber-500', 'bg-amber-50 text-amber-900'],
};

function Metric({
  icon: Icon,
  label,
  value,
  unit,
  detail,
  badge,
  tone,
  href,
  part,
  total,
  description,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  unit?: string;
  detail: string;
  badge: string;
  tone: keyof typeof tones;
  href?: string;
  part: number;
  total: number;
  description: string;
}) {
  const gradient = useId();
  const dots = useId();
  const [accent, tint] = tones[tone];
  const share = total ? Math.min(1, part / total) : 0;
  // The right edge rises with the share. A zero count leaves a flat baseline.
  const y = 97 - 90 * share;
  const curve = `M0 97 C150 97 158 ${y} 234 ${y}`;
  const content = (
    <>
      <svg
        role="img"
        aria-label={`${part} of ${total} ${description}`}
        viewBox="0 0 240 100"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-3/4 w-full ${accent}`}
      >
        <defs>
          <linearGradient id={gradient} x1="25%" y1="0%" x2="100%" y2="80%">
            <stop stopColor="currentColor" stopOpacity="0" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".22" />
          </linearGradient>
          <pattern id={dots} width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r=".85" fill="white" fillOpacity=".8" />
          </pattern>
        </defs>
        <path d={`${curve} H240 V100 H0Z`} fill={`url(#${gradient})`} />
        <path d={`${curve} H240 V100 H0Z`} fill={`url(#${dots})`} />
        <path
          d={curve}
          stroke="currentColor"
          strokeOpacity=".48"
          vectorEffect="non-scaling-stroke"
          strokeWidth="1.35"
          fill="none"
        />
        <circle cx="234" cy={y} r="2.5" fill="currentColor" stroke="white" />
      </svg>
      <div className="flex items-center justify-between gap-1">
        <span
          className={`grid size-6 shrink-0 place-items-center rounded-lg sm:size-8 sm:rounded-xl ${tint}`}
        >
          <Icon aria-hidden className="size-3.5 sm:size-4" />
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold xl:text-[11px] ${tone === 'schedule' ? 'bg-clinic-lime text-clinic-forest' : tint}`}
        >
          {tone === 'schedule' ? (
            <Globe2 aria-hidden className="size-3" />
          ) : (
            <span aria-hidden className="size-1.5 rounded-full bg-current" />
          )}
          {badge}
        </span>
      </div>
      <div className="mb-1 mt-3 flex flex-wrap items-baseline gap-x-1.5">
        <span className="text-[clamp(1.65rem,2.6vw,2.5rem)] font-semibold leading-none tracking-[-0.055em] text-clinic-ink tabular-nums">
          {value}
        </span>
        <span className="text-[11px] font-semibold text-clinic-muted sm:text-xs">{unit}</span>
      </div>
      <div className="text-xs font-semibold tracking-tight text-clinic-ink sm:text-[13px]">{label}</div>
      <div className="mt-2 pb-1 pr-1 text-[11px] font-medium leading-snug text-clinic-muted xl:text-xs">
        {detail}
      </div>
    </>
  );
  const summary = `${part} of ${total} ${description}`;
  const cell =
    'relative isolate flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-3 shadow-card sm:p-4 xl:px-5';
  return href ? (
    <Link
      title={summary}
      href={href}
      className={`${cell} transition-colors hover:border-emerald-300 focus-visible:outline-clinic-forest`}
    >
      {content}
    </Link>
  ) : (
    <div title={summary} className={cell}>
      {content}
    </div>
  );
}

export function ReceptionOverview(props: ReceptionOverviewProps) {
  const now = useStationTime();
  const day = now?.toDateString();
  const today = props.appointments.filter(
    (a) =>
      a.status !== 'cancelled' && a.status !== 'pending_hold' && new Date(a.startsAt).toDateString() === day,
  );
  const scheduled = today.length;
  const onlineIds = new Set(props.onlinePatients.map((a) => a.id));
  const online = today.filter((a) => onlineIds.has(a.id)).length;
  const completed = today.filter((a) => a.status === 'completed').length;
  const pending = today.filter(
    (a) => a.status === 'completed' && !a.cashierSettled && a.paymentStatus !== 'fully_paid',
  ).length;
  const seated = props.appointments.filter((a) => a.status === 'in_progress').length;
  const waiting = props.appointments.filter(
    (a) =>
      a.status === 'checked_in' ||
      (a.status === 'waiting_for_payment' && a.treatmentSession?.status === 'payment_confirmed'),
  ).length;
  const active = seated + waiting;
  const late = today.some(
    (a) =>
      a.status === 'missed' ||
      a.status === 'potentially_missed' ||
      (a.status === 'confirmed' && new Date(a.endsAt).getTime() < (now?.getTime() ?? 0)),
  );
  return (
    <section aria-label="Reception overview" className="space-y-3 sm:space-y-4">
      <div className="relative isolate flex flex-col gap-5 overflow-hidden rounded-[22px] bg-clinic-forest px-5 py-6 text-white sm:px-7 sm:py-7 md:flex-row md:items-center md:justify-between">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-[60%] text-clinic-lime opacity-[0.18]"
          viewBox="0 0 680 132"
          fill="none"
          preserveAspectRatio="none"
        >
          {Array.from({ length: 19 }, (_, i) => (
            <path
              key={i}
              stroke="currentColor"
              strokeWidth=".85"
              vectorEffect="non-scaling-stroke"
              d={`M0 ${170 + i * 6} C210 ${160 - i * 5} 226 ${-60 + i * 9} 402 ${38 + i * 6} S621 ${110 - i * 11} 718 ${-32 - i * 5}`}
            />
          ))}
        </svg>
        <Greeting now={now} clinic={props.clinic} operator={props.operator} />
        <button
          type="button"
          onClick={props.onNewAppointment}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-clinic-lime px-5 text-[13px] font-bold text-clinic-forest shadow-sm transition-colors hover:bg-clinic-limeHover focus-visible:outline-white"
        >
          <Plus className="size-[18px]" aria-hidden /> New Appointment
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4">
        <Metric
          tone="schedule"
          icon={CalendarRange}
          label="Scheduled Appointments"
          value={scheduled}
          href="/schedule"
          badge={`${online} Online`}
          detail={`${completed} completed · ${scheduled - completed} remaining`}
          part={online}
          total={scheduled}
          description="scheduled appointments booked online"
        />
        <Metric
          tone="active"
          icon={Armchair}
          label="Patients Inside Clinic"
          value={active}
          unit="Active"
          badge="Live Flow"
          detail={`${seated} in Chair · ${waiting} in Lounge`}
          part={seated}
          total={active}
          description="active patients in chairs"
        />
        <Metric
          tone="done"
          icon={CircleCheck}
          label="Completed Today"
          value={completed}
          unit="Done"
          href="/payments"
          badge={late ? 'Review' : scheduled ? 'On Schedule' : 'Today'}
          detail={
            pending
              ? `${pending} treated & ready for cashier settlement`
              : completed
                ? 'No pending cashier settlements'
                : 'No completed visits yet'
          }
          part={completed}
          total={scheduled}
          description="scheduled appointments completed"
        />
        <Metric
          tone="lounge"
          icon={Users}
          label="Next Up for Doctor"
          value={waiting}
          unit="In Lounge"
          badge="Waiting"
          detail={
            waiting
              ? `${waiting} patient${waiting === 1 ? '' : 's'} awaiting the doctor`
              : 'No patients currently in lounge'
          }
          part={waiting}
          total={active}
          description="active patients waiting in the lounge"
        />
      </div>
    </section>
  );
}
