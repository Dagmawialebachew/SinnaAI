import Link from 'next/link';
import { useEffect, useId, useState, type ReactNode } from 'react';
import {
  Armchair,
  ArrowUpRight,
  Building2,
  CalendarDays,
  CalendarRange,
  CircleAlert,
  CreditCard,
  Globe2,
  Plus,
  type LucideIcon,
} from 'lucide-react';

interface ReceptionOverviewProps {
  clinic: string;
  operator: string;
  scheduled: number;
  completed: number;
  online: number;
  seated: number;
  waiting: number;
  collected: number;
  transactions: number;
  outstanding: number;
  balances: number;
  onNewAppointment: () => void;
}

function Greeting({ operator, clinic }: Pick<ReceptionOverviewProps, 'operator' | 'clinic'>) {
  // Keep a station left open across shifts in sync with the local date.
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 60000);
    return () => window.clearInterval(timer);
  }, []);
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

function Metric({
  icon: Icon,
  label,
  value,
  detail,
  currency,
  warning,
  href,
  children,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  detail: string;
  currency?: boolean;
  warning?: boolean;
  href?: string;
  children?: ReactNode;
}) {
  const gradient = useId();
  const dots = useId();
  const accent = warning ? 'text-rose-500' : 'text-emerald-500';
  const content = (
    <>
      {/* Decorative corner wash, independent of the metric and its history. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 100"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-4/5 w-full ${accent}`}
      >
        <defs>
          <linearGradient id={gradient} x1="35%" y1="20%" x2="100%" y2="85%">
            <stop stopColor="currentColor" stopOpacity="0" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".18" />
          </linearGradient>
          <pattern id={dots} width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r=".85" fill="white" fillOpacity=".8" />
          </pattern>
        </defs>
        <path d="M0 98 C182 98 158 15 240 10 V100 H0Z" fill={`url(#${gradient})`} />
        <path d="M0 98 C182 98 158 15 240 10 V100 H0Z" fill={`url(#${dots})`} />
        <path d="M0 98 C182 98 158 15 240 10" stroke={`url(#${gradient})`} strokeWidth="1.5" fill="none" />
      </svg>
      <div className="flex items-center gap-1.5 text-[11px] font-semibold leading-tight text-clinic-ink sm:gap-2.5 sm:text-[13px]">
        <span
          className={`grid size-6 shrink-0 place-items-center rounded-lg border bg-white shadow-sm sm:size-8 sm:rounded-xl ${warning ? 'border-rose-100 text-rose-600' : 'border-slate-200/80 text-clinic-emerald'}`}
        >
          <Icon aria-hidden className="size-3.5 sm:size-4" />
        </span>
        {label}
        {href && (
          <ArrowUpRight
            aria-hidden
            className="ml-auto hidden size-4 shrink-0 text-clinic-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 xl:block"
          />
        )}
      </div>
      <div className="my-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 sm:my-4">
        <span className="text-[clamp(1.5rem,2.6vw,2.5rem)] font-semibold leading-none tracking-[-0.055em] text-clinic-ink tabular-nums [overflow-wrap:anywhere]">
          {value.toLocaleString('en-US')}
        </span>
        {currency && (
          <span className="text-[10px] font-semibold tracking-wide text-clinic-muted sm:text-xs">ETB</span>
        )}
        {children}
      </div>
      <div
        className={`mt-auto flex items-center gap-1.5 border-t border-black/[.06] pt-2.5 text-[11px] font-medium sm:text-xs ${warning ? 'text-rose-800' : 'text-clinic-muted'}`}
      >
        <span aria-hidden className={`size-1.5 shrink-0 rounded-full bg-current ${accent}`} />
        {detail}
      </div>
    </>
  );
  const cell =
    'relative isolate flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-3 shadow-card sm:p-4 xl:px-5';
  return href ? (
    <Link
      href={href}
      className={`${cell} group transition-colors hover:border-emerald-300 focus-visible:outline-clinic-forest`}
    >
      {content}
    </Link>
  ) : (
    <div className={cell}>{content}</div>
  );
}
export function ReceptionOverview(props: ReceptionOverviewProps) {
  const { scheduled, completed, online, seated, waiting, collected, transactions, outstanding, balances } =
    props;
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
        <Greeting clinic={props.clinic} operator={props.operator} />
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
          icon={CalendarRange}
          label="Scheduled"
          value={scheduled}
          href="/schedule"
          detail={`${completed} completed · ${scheduled - completed} left`}
        >
          {online > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-clinic-wash px-2 py-1 text-[10px] font-semibold text-clinic-forest">
              <Globe2 className="size-3" aria-hidden />
              {online} online
            </span>
          )}
        </Metric>
        <Metric
          icon={Armchair}
          label="In clinic"
          value={waiting + seated}
          detail={`${seated} seated · ${waiting} waiting`}
        />
        <Metric
          icon={CreditCard}
          label="Collected today"
          value={collected}
          currency
          href="/payments"
          detail={`${transactions} MoR transaction${transactions === 1 ? '' : 's'}`}
        />
        <Metric
          icon={CircleAlert}
          label="Overdue balances"
          value={outstanding}
          currency
          warning={balances > 0}
          detail={
            balances ? `${balances} pending settlement${balances === 1 ? '' : 's'}` : 'All balances settled'
          }
        />
      </div>
    </section>
  );
}
