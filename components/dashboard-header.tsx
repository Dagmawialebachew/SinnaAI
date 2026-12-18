import { useEffect, useState, type ReactNode } from 'react';
import { Building2, CalendarDays, Plus } from 'lucide-react';

interface DashboardHeaderProps {
  clinic: string;
  operator: string;
  now?: Date;
  onNewAppointment: () => void;
  children?: ReactNode;
}

export function useStationTime() {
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

function Greeting({ operator, clinic, now }: Pick<DashboardHeaderProps, 'operator' | 'clinic' | 'now'>) {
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

export function DashboardHeader(props: DashboardHeaderProps) {
  return (
    <div className="dashboard-banner relative isolate flex flex-col gap-5 overflow-hidden rounded-[22px] bg-clinic-forest px-5 py-6 text-white sm:px-7 sm:py-7 md:flex-row md:items-center md:justify-between">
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
      <Greeting now={props.now} clinic={props.clinic} operator={props.operator} />
      {props.children}
      <button
        type="button"
        onClick={props.onNewAppointment}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-clinic-lime px-5 text-[13px] font-bold text-clinic-forest shadow-sm transition-colors hover:bg-clinic-limeHover focus-visible:outline-white"
      >
        <Plus className="size-[18px]" aria-hidden /> New Appointment
      </button>
    </div>
  );
}
