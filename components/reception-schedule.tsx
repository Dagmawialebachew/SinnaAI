import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowUpRight,
  CalendarClock,
  Check,
  ChevronRight,
  Clock3,
  Globe2,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import { sinnaStore } from '@/lib/store';
import type { Appointment, TreatmentPlan } from '@/lib/types';

interface Props {
  now?: Date;
  appointments: Appointment[];
  onlinePatients: Appointment[];
  plans: TreatmentPlan[];
  busyChairs: boolean[];
}

const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
const money = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const mrn = (a: Appointment) =>
  a.patientChart?.cardNo || a.patientChart?.medicalRecordNumber || (a.id.startsWith('BDS-') ? a.id : '');
const resume = (a: Appointment) =>
  a.status === 'waiting_for_payment' && a.treatmentSession?.status === 'payment_confirmed';
const lounge = (a: Appointment) => a.status === 'checked_in' || resume(a);

function visitState(a: Appointment) {
  if (a.seatingStatus === 'cancelled_by_doctor') return ['Seat declined', 'bg-rose-50 text-rose-800'];
  if (resume(a)) return ['Ready to resume', 'bg-teal-50 text-teal-800'];
  if (a.status === 'waiting_for_payment') return ['At cashier', 'bg-orange-50 text-orange-800'];
  if (a.treatmentSession?.status === 'referred' && a.treatmentSession.referral?.status === 'pending')
    return ['Referred', 'bg-indigo-50 text-indigo-800'];
  switch (a.status) {
    case 'completed':
      return ['Completed', 'bg-violet-50 text-violet-800'];
    case 'checked_in':
      return ['Waiting', 'bg-amber-50 text-amber-800'];
    case 'in_progress':
      return ['In chair', 'bg-sky-50 text-sky-800'];
    case 'pending_hold':
      return ['On hold', 'bg-slate-100 text-slate-700'];
    case 'missed':
      return ['Missed', 'bg-rose-50 text-rose-800'];
    case 'potentially_missed':
      return ['Review', 'bg-rose-50 text-rose-800'];
    default:
      return ['Confirmed', 'bg-emerald-50 text-emerald-800'];
  }
}

function billing(a: Appointment, plans: TreatmentPlan[]) {
  const paid = a.depositPaidETB || 0;
  if (a.paymentStatus === 'refunded') return 'Refunded';
  if (a.paymentStatus === 'fully_paid' || a.cashierSettled) return 'Settled';
  if (a.totalDueETB > 0) {
    const balance = a.totalDueETB - paid;
    if (balance <= 0) return 'Paid · ' + money.format(paid) + ' ETB';
    return (paid ? money.format(paid) + ' paid · ' : '') + money.format(balance) + ' ETB due';
  }
  if (paid) return money.format(paid) + ' ETB paid';
  const plan = plans.find((p) => p.patientId === a.id || (mrn(a) && p.patientId === mrn(a)));
  const estimate = plan?.procedures?.reduce((sum, p) => sum + p.feeETB, 0) || plan?.quoteAmountETB;
  return estimate ? 'Plan · ' + money.format(estimate) + ' ETB' : '';
}

function VisitAction({ a, chair, busy }: { a: Appointment; chair: number; busy: boolean }) {
  const primary =
    'relative inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-clinic-forest px-4 text-xs font-semibold text-white transition-colors hover:bg-clinic-forestHover focus-visible:ring-2 disabled:bg-slate-100 disabled:text-slate-500 lg:min-h-9';
  if (a.status === 'confirmed' || a.status === 'pending_hold') {
    return (
      <button type="button" className={primary} onClick={() => sinnaStore.checkInAppointment(a.id)}>
        <Check className="size-4 text-clinic-lime" aria-hidden />
        Check In
      </button>
    );
  }
  if (a.status === 'waiting_for_payment') {
    return resume(a) ? (
      <button type="button" className={primary} onClick={() => sinnaStore.resumeTreatmentSession(a.id)}>
        Return to Doctor
      </button>
    ) : (
      <button type="button" className={primary} onClick={() => sinnaStore.openPatientDrawer(a.id, 'billing')}>
        Collect Payment
      </button>
    );
  }
  if (a.status === 'checked_in') {
    const requested = a.seatingStatus === 'requested';
    return (
      <button
        type="button"
        className={primary}
        disabled={requested || busy}
        onClick={() => sinnaStore.requestSeatInChair(a.id, chair)}
      >
        {requested ? 'Awaiting Doctor' : busy ? 'Chair ' + chair + ' Busy' : 'Seat Chair ' + chair}
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-clinic-forest">
      View chart <ChevronRight className="size-4" aria-hidden />
    </span>
  );
}

function VisitRow({
  a,
  online,
  next,
  busyChairs,
  plans,
}: { a: Appointment; online: boolean; next: boolean } & Pick<Props, 'busyChairs' | 'plans'>) {
  const [status, tint] = visitState(a);
  const chair = a.chairNumber || (a.doctorName?.includes('Dawit') ? 2 : 1);
  const duration = Math.round((Date.parse(a.endsAt) - Date.parse(a.startsAt)) / 60000);
  const initials = a.patientName
    .split(/\s+/)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const time = clock.format(new Date(a.startsAt));
  return (
    <li
      className={
        'relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-4 py-4 transition-colors hover:bg-slate-50 sm:px-6 lg:grid-cols-[5rem_1.3fr_1.15fr_1fr_8rem] lg:gap-x-4 xl:grid-cols-[6rem_1.25fr_1.2fr_1fr_9rem] ' +
        (next ? 'bg-clinic-wash/50' : '')
      }
    >
      <div className="self-start pt-0.5 lg:self-center">
        <time
          dateTime={a.startsAt}
          className="block font-mono text-sm font-semibold tracking-tight text-clinic-ink"
        >
          {time}
        </time>
        <span className="text-[11px] text-clinic-muted">
          {next ? (
            <strong className="text-clinic-emerald">Next up</strong>
          ) : duration > 0 ? (
            duration + ' min'
          ) : (
            ''
          )}
        </span>
      </div>
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden
          className={
            'hidden size-10 shrink-0 place-items-center rounded-full text-xs font-bold sm:grid ' + tint
          }
        >
          {initials}
        </span>
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => sinnaStore.openPatientDrawer(a.id)}
            aria-label={'Open chart for ' + a.patientName + ' at ' + time}
            className="block text-left text-sm font-semibold tracking-tight text-clinic-ink after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-clinic-emerald"
          >
            {a.patientName}
          </button>
          <div className="mt-1 flex flex-wrap gap-x-2 text-[11px] text-clinic-muted">
            <span>{a.patientPhone}</span>
            <span>{mrn(a)}</span>
          </div>
        </div>
      </div>
      <div className="col-start-2 min-w-0 lg:col-auto">
        <div className="text-xs font-medium leading-relaxed text-clinic-ink">{a.serviceName}</div>
        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-clinic-muted">
          {a.doctorName} {a.chairNumber && <span>· Chair {a.chairNumber}</span>}
          {online && (
            <span className="inline-flex items-center gap-1 rounded-full bg-clinic-wash px-1.5 py-0.5 text-[10px] font-semibold text-clinic-forest">
              <Globe2 className="size-3" aria-hidden />
              Online
            </span>
          )}
        </div>
      </div>
      <div className="col-span-2 mt-1 flex items-center justify-between gap-2 lg:col-span-1 lg:mt-0 lg:block">
        <span
          className={
            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ' + tint
          }
        >
          <span className="size-1.5 rounded-full bg-current" />
          {status}
        </span>
        <div className="text-[11px] font-medium tabular-nums text-clinic-muted lg:mt-1">
          {billing(a, plans)}
        </div>
      </div>
      <div className="col-span-2 flex justify-end lg:col-span-1">
        <VisitAction a={a} chair={chair} busy={!!busyChairs[chair - 1]} />
      </div>
    </li>
  );
}

export function ReceptionSchedule({ now, appointments, onlinePatients, plans, busyChairs }: Props) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const day = now?.toDateString();
  const visits = appointments
    .filter((a) => a.status !== 'cancelled' && new Date(a.startsAt).toDateString() === day)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const booked = visits.filter((a) => a.status !== 'pending_hold');
  const online = new Set(onlinePatients.map((a) => a.id));
  const tabs: Record<string, Appointment[]> = {
    All: visits,
    'In chair': visits.filter((a) => a.status === 'in_progress'),
    Waiting: visits.filter(lounge),
    Completed: visits.filter((a) => a.status === 'completed'),
    Online: visits.filter((a) => online.has(a.id)),
  };
  const q = query.trim().toLowerCase();
  const rows = tabs[filter].filter(
    (a) =>
      [a.patientName, a.patientPhone, mrn(a), a.serviceName, a.doctorName].some((v) =>
        v?.toLowerCase().includes(q),
      ) ||
      (/^[+\d\s-]+$/.test(q) &&
        /\d/.test(q) &&
        a.patientPhone?.replace(/\D/g, '').includes(q.replace(/\D/g, ''))),
  );
  const next = booked.find(
    (a) => a.status === 'confirmed' && Date.parse(a.startsAt) >= (now?.getTime() ?? 0),
  );
  const done = tabs.Completed.length;
  const segments = Math.min(40, booked.length);
  const progress = booked.length ? done / booked.length : 0;
  return (
    <section
      id="operatory-schedule"
      aria-label="Today's operatory schedule"
      className="scroll-mt-20 overflow-hidden rounded-[22px] border border-slate-200/90 bg-white shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 pb-5 pt-6 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-clinic-forest text-clinic-lime">
            <CalendarClock className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="text-lg font-semibold leading-tight tracking-[-0.04em] text-clinic-ink sm:text-xl">
              Today’s operatory schedule
            </h2>
            <div
              className="mt-1 flex flex-wrap items-center gap-2 text-xs text-clinic-muted"
              aria-live="polite"
            >
              {now && (
                <>
                  <time className="font-mono font-semibold text-clinic-forest">{clock.format(now)}</time> ·{' '}
                  {booked.length} booked · {done} completed
                  {visits.length > booked.length ? ' · ' + (visits.length - booked.length) + ' on hold' : ''}
                </>
              )}
            </div>
          </div>
        </div>
        <Link
          href="/schedule"
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-200 px-4 text-xs font-semibold text-clinic-forest transition-colors hover:bg-clinic-wash"
        >
          Open schedule <ArrowUpRight className="size-4" aria-hidden />
        </Link>
      </div>
      {booked.length > 0 && (
        <div className="mx-4 mb-5 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-clinic-forest px-4 py-3 text-white sm:mx-6 sm:px-5">
          <div className="min-w-0 flex-1 basis-44">
            <div className="mb-2 flex justify-between text-[11px] font-medium">
              <span>Day progress</span>
              <span className="font-mono text-clinic-lime">{Math.round(progress * 100)}%</span>
            </div>
            <div className="flex h-1.5 gap-1 overflow-hidden rounded-full" aria-hidden>
              {booked.slice(0, segments).map((a, i) => (
                <span key={a.id} className="flex-1 rounded-full bg-white/20">
                  <span
                    className="block h-full rounded-full bg-clinic-lime"
                    style={{
                      width: Math.max(0, Math.min(1, progress * segments - i)) * 100 + '%',
                    }}
                  />
                </span>
              ))}
            </div>
          </div>
          {next && (
            <button
              type="button"
              onClick={() => sinnaStore.openPatientDrawer(next.id)}
              className="flex w-full max-w-full items-center gap-3 text-left sm:w-auto sm:min-w-[40%] sm:border-l sm:border-white/20 sm:pl-5"
            >
              <Clock3 className="size-5 shrink-0 text-clinic-lime" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] text-white/80">
                  Next arrival · {clock.format(new Date(next.startsAt))}
                </span>
                <span className="block truncate text-sm font-semibold">{next.patientName}</span>
              </span>
              <ChevronRight className="size-4 shrink-0" aria-hidden />
            </button>
          )}
        </div>
      )}
      <div className="flex flex-wrap-reverse items-center justify-between gap-3 border-b border-slate-100 px-4 pb-4 sm:px-6">
        <div
          className="flex w-full justify-between sm:w-auto sm:gap-1"
          role="group"
          aria-label="Filter visits"
        >
          {Object.entries(tabs).map(([name, list]) => (
            <button
              key={name}
              type="button"
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
              className={
                'inline-flex min-h-10 flex-col justify-center items-center gap-0.5 rounded-xl px-1 text-[10px] min-[390px]:px-2 min-[390px]:text-[11px] sm:flex-row sm:gap-1.5 sm:rounded-full sm:px-3 sm:text-xs font-semibold transition-colors ' +
                (filter === name ? 'bg-clinic-forest text-white' : 'text-clinic-muted hover:bg-slate-100')
              }
            >
              {name}
              <span
                className={
                  'font-mono text-[11px] ' + (filter === name ? 'text-clinic-lime' : 'text-clinic-muted')
                }
              >
                {list.length}
              </span>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-3 size-4 text-clinic-muted"
            aria-hidden
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search today's visits"
            placeholder="Patient, phone, MRN or service"
            className="h-10 w-full rounded-full border border-slate-200 bg-slate-50 pl-9 pr-9 text-xs focus:border-clinic-emerald focus:outline-none focus:ring-2 focus:ring-clinic-emerald/20"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery('')}
              className="absolute right-0 top-0 grid size-10 place-items-center"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>
      <div
        className="hidden grid-cols-[5rem_1.3fr_1.15fr_1fr_8rem] gap-x-4 bg-slate-50 px-6 py-3 text-[10px] font-semibold uppercase tracking-wider text-clinic-muted lg:grid xl:grid-cols-[6rem_1.25fr_1.2fr_1fr_9rem]"
        aria-hidden
      >
        <span>Time</span>
        <span>Patient</span>
        <span>Visit &amp; clinician</span>
        <span>Status &amp; billing</span>
        <span className="text-right">Action</span>
      </div>
      {rows.length ? (
        <ul className="divide-y divide-slate-100">
          {rows.map((a) => (
            <VisitRow
              key={a.id}
              a={a}
              online={online.has(a.id)}
              next={a === next}
              plans={plans}
              busyChairs={busyChairs}
            />
          ))}
        </ul>
      ) : (
        <div
          role="status"
          className="flex flex-col items-center gap-3 px-5 py-10 text-center text-sm text-clinic-muted"
        >
          <SearchX className="size-6" aria-hidden />
          {!now
            ? 'Loading today’s visits…'
            : !visits.length
              ? 'No visits scheduled today.'
              : 'No visits match these filters.'}
          {(filter !== 'All' || query) && (
            <button
              type="button"
              className="font-semibold text-clinic-forest underline"
              onClick={() => {
                setQuery('');
                setFilter('All');
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </section>
  );
}
