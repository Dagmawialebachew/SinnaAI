import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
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
  detail: ReactNode;
  currency?: boolean;
  warning?: boolean;
  href?: string;
  children?: ReactNode;
}) {
  const content = (
    <>
      <div className="flex items-center gap-1.5 text-[11px] min-[390px]:text-xs font-semibold text-clinic-muted">
        <Icon
          aria-hidden
          className={warning ? 'size-4 shrink-0 text-rose-600' : 'size-4 shrink-0 text-clinic-emerald'}
        />
        {label}
        {href && (
          <ArrowUpRight
            aria-hidden
            className="ml-auto hidden size-4 text-clinic-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 xl:block"
          />
        )}
      </div>
      <div className="my-2.5 flex items-baseline gap-1.5 flex-wrap">
        <span
          className={`font-mono text-[clamp(1.3rem,2vw,1.875rem)] leading-none font-bold tracking-[-0.06em] [overflow-wrap:anywhere] ${warning ? 'text-rose-800' : 'text-clinic-ink'}`}
        >
          {value.toLocaleString('en-US')}
        </span>
        {currency && <span className="text-[10px] font-bold tracking-wider text-clinic-muted">ETB</span>}
        {children}
      </div>
      <div
        className={`text-[11px] font-medium sm:text-xs ${warning ? 'text-rose-700' : 'text-clinic-muted'}`}
      >
        {detail}
      </div>
    </>
  );
  const cell = 'min-w-0 bg-white px-3 py-4 sm:px-4 sm:py-5 xl:px-6';
  return href ? (
    <Link
      href={href}
      className={`${cell} group transition-colors hover:bg-brand-surface focus-visible:-outline-offset-4`}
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
  const progress = scheduled ? Math.min(100, (completed / scheduled) * 100) : 0;
  return (
    <section
      aria-label="Reception overview"
      className="overflow-hidden rounded-[22px] border border-slate-200/90 bg-white shadow-card"
    >
      <div className="relative isolate flex flex-col gap-5 overflow-hidden bg-clinic-forest px-5 py-6 text-white sm:px-7 sm:py-7 md:flex-row md:items-center md:justify-between">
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
      <div className="grid grid-cols-2 gap-px bg-slate-200/80 md:grid-cols-4">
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
          <svg
            viewBox="0 0 36 36"
            aria-hidden="true"
            className="ml-auto hidden size-7 self-center -rotate-90 xl:block"
            fill="none"
            strokeWidth="4"
          >
            <circle cx="18" cy="18" r="15" className="stroke-slate-100" />
            <circle
              cx="18"
              cy="18"
              r="15"
              pathLength="100"
              strokeDasharray={`${progress} 100`}
              strokeLinecap={progress ? 'round' : 'butt'}
              className="stroke-clinic-emerald"
            />
          </svg>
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
