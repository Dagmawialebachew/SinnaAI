import { OnlineBookingBadge, isOnlineBooking } from '@/components/online-booking-badge';
import {
  Armchair,
  ArrowRight,
  ArrowUpRight,
  ArrowLeftRight,
  Banknote,
  CheckCircle2,
  Clock3,
  Globe2,
  Landmark,
  ReceiptText,
  Smartphone,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { sinnaStore } from '@/lib/store';
import type { Appointment, ChairSeatingRequest, OperatoryChair } from '@/lib/types';
import { DentalChairIllustration } from './dental-chair-illustration';

const methods = [
  ['telebirr_manual', 'Telebirr', Smartphone],
  ['cbe_manual', 'CBE Birr', Landmark],
  ['cash', 'Cash', Banknote],
  ['chapa_online', 'Chapa', Globe2],
] as const;

interface Station {
  chair: OperatoryChair;
  patient?: Appointment;
  request?: ChairSeatingRequest | null;
  busy: boolean;
}
interface FloorProps {
  waiting: Appointment[];
  stations: Station[];
  cashier: Appointment[];
  onWalkIn: () => void;
  onOpen: (id: string, tab?: 'today' | 'billing') => void;
  onSeat: (id: string, chair: number) => void;
  checkoutDetails: (a: Appointment) => { balance: number; fallback: boolean; procedure?: string };
  onPay: (id: string, method: (typeof methods)[number][0]) => void;
}

const action =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-clinic-forest px-4 text-xs font-semibold text-white transition-colors hover:bg-clinic-forestHover disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500';
const money = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

function ZoneTitle({
  icon: Icon,
  label,
  count,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  count: string | number;
  tone: string;
}) {
  return (
    <h3 className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-clinic-ink">
      <span className={'grid size-8 place-items-center rounded-xl ' + tone}>
        <Icon className="size-4" aria-hidden />
      </span>
      {label}
      <span className="ml-auto rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-clinic-muted">
        {count}
      </span>
    </h3>
  );
}

function Patient({
  a,
  onOpen,
  billing = false,
}: {
  a: Appointment;
  onOpen: FloorProps['onOpen'];
  billing?: boolean;
}) {
  const online = isOnlineBooking(a);
  const mrn =
    a.patientChart?.cardNo || a.patientChart?.medicalRecordNumber || (a.id.startsWith('BDS-') ? a.id : null);
  return (
    <button
      type="button"
      onClick={() => onOpen(a.id, billing ? 'billing' : 'today')}
      className="group flex min-h-11 w-full items-center gap-3 rounded-xl text-left"
    >
      <span
        aria-hidden
        className={
          'grid size-10 shrink-0 place-items-center rounded-full text-xs font-semibold ' +
          (billing ? 'bg-violet-50 text-violet-800' : 'bg-amber-50 text-amber-900')
        }
      >
        {a.patientName
          .trim()
          .split(/\s+/)
          .map((n) => n[0])
          .slice(0, 2)
          .join('')
          .toUpperCase()}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold tracking-tight text-clinic-ink group-hover:underline">
          {a.patientName}
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-clinic-muted">
          {billing ? mrn || a.patientPhone : a.patientPhone || mrn}
          {online && <OnlineBookingBadge />}
        </span>
      </span>
      <ArrowUpRight
        className="size-4 shrink-0 text-clinic-muted group-hover:text-clinic-forest"
        aria-hidden
      />
    </button>
  );
}

function LoungeVisit({
  a,
  stations,
  onOpen,
  onSeat,
}: { a: Appointment } & Pick<FloorProps, 'stations' | 'onOpen' | 'onSeat'>) {
  const returning = a.status === 'waiting_for_payment' && a.treatmentSession?.status === 'payment_confirmed';
  const requested = a.seatingStatus === 'requested';
  const declined = a.seatingStatus === 'cancelled_by_doctor';
  const referred =
    a.treatmentSession?.status === 'referred' && a.treatmentSession.referral?.status === 'pending';
  const number = a.doctorName?.includes('Dawit') || a.chairNumber === 2 ? 2 : 1;
  const other = number === 1 ? 2 : 1;
  const busy = stations[number - 1].busy;
  const doctor = a.doctorName || stations[number - 1].chair.currentDoctorName;
  const checkIn = Date.parse(a.checkedInAt || '');
  return (
    <article className="space-y-3 py-4">
      <Patient a={a} onOpen={onOpen} />
      <div className="rounded-2xl bg-slate-50 p-3.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
          <span
            className={
              'inline-flex items-center gap-1.5 ' +
              (declined ? 'text-rose-700' : returning ? 'text-clinic-emerald' : 'text-amber-800')
            }
          >
            <Clock3 className="size-3.5" aria-hidden />
            {returning
              ? 'Paid · Ready to return'
              : requested
                ? 'Awaiting doctor'
                : declined
                  ? 'Seat declined'
                  : referred
                    ? 'Referred'
                    : 'Waiting'}
          </span>
          {Number.isFinite(checkIn) && (
            <span className="font-medium text-clinic-muted">
              In at {new Date(checkIn).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
        <p className="mt-3 font-semibold leading-relaxed text-clinic-ink">{a.serviceName}</p>
        <p className="mt-1 text-clinic-muted">
          Chair {number}
          {doctor && ' · ' + doctor}
        </p>
        {declined && a.seatingCancelledAt && <p className="mt-1 text-rose-700">{a.seatingCancelledAt}</p>}
      </div>
      {returning ? (
        <button
          type="button"
          className={action + ' w-full'}
          onClick={() => sinnaStore.resumeTreatmentSession(a.id)}
        >
          Return to {a.treatmentSession?.originalDoctorName || doctor || 'doctor'}
          <ArrowRight className="size-4" aria-hidden />
        </button>
      ) : requested ? (
        <p className="text-xs font-medium text-clinic-muted">Waiting for {doctor || 'doctor'} to accept</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={action + ' flex-1'}
            disabled={busy}
            onClick={() => onSeat(a.id, number)}
          >
            {busy ? 'Chair ' + number + ' Busy' : (declined ? 'Re-request Chair ' : 'Seat Chair ') + number}
            {!busy && <ArrowRight className="size-3.5 text-clinic-lime" aria-hidden />}
          </button>
          <button
            type="button"
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-slate-200 px-3 text-xs font-semibold text-clinic-forest hover:bg-slate-50"
            onClick={() =>
              sinnaStore.reassignDoctorAndChair(
                a.id,
                other === 1 ? 'Dr. Senait Tadesse' : 'Dr. Dawit Bekele',
                other,
              )
            }
          >
            <ArrowLeftRight className="size-3.5" aria-hidden />
            Chair {other}
          </button>
        </div>
      )}
    </article>
  );
}

function Chair({
  station,
  next,
  onOpen,
  onSeat,
}: { station: Station; next?: Appointment } & Pick<FloorProps, 'onOpen' | 'onSeat'>) {
  const { chair, patient, request, busy } = station;
  const n = chair.chairNumber;
  const active = patient || chair.status === 'occupied';
  const status = active
    ? 'In treatment'
    : request
      ? 'Awaiting doctor'
      : chair.status === 'sanitizing'
        ? 'Sanitizing'
        : 'Available';
  const name = patient?.patientName || request?.patientName || chair.currentPatientName;
  const record = patient?.id || request?.appointmentId;
  const doctor = patient?.doctorName || request?.doctorName || chair.currentDoctorName;
  return (
    <article
      className={
        'relative isolate overflow-hidden rounded-2xl border p-4 ' +
        (active
          ? 'border-emerald-200 bg-gradient-to-br from-white to-emerald-50'
          : request
            ? 'border-amber-200 bg-amber-50/50'
            : 'border-slate-200 bg-slate-50/70')
      }
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-1/3 bg-[radial-gradient(#13362222_1px,transparent_1px)] [background-size:7px_7px] [mask-image:linear-gradient(to_right,transparent,black)]"
      />
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="font-semibold tracking-tight text-clinic-ink">Chair {n}</h4>
        <span
          className={
            'inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold ' +
            (active
              ? 'bg-clinic-forest text-white'
              : request
                ? 'bg-amber-100 text-amber-900'
                : 'bg-white text-clinic-emerald ring-1 ring-emerald-100')
          }
        >
          <span className={'size-1.5 rounded-full ' + (active ? 'bg-clinic-lime' : 'bg-current')} />
          {status}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-1">
        <div className="min-w-0 flex-1 text-[11px] leading-relaxed text-clinic-muted">
          {record ? (
            <button
              type="button"
              className="block text-left text-[13px] font-semibold text-clinic-ink after:absolute after:inset-0 hover:underline"
              onClick={() => onOpen(record)}
            >
              {name}
              <ArrowUpRight className="ml-1 inline size-3.5" aria-hidden />
            </button>
          ) : (
            <p className="font-medium">{name || chair.roomName}</p>
          )}
          {patient && isOnlineBooking(patient) && <OnlineBookingBadge />}
          {doctor && <p>{doctor}</p>}
          {active && chair.occupiedSince && <p>Since {chair.occupiedSince}</p>}
          {request && !active && <p>{request.serviceName}</p>}
        </div>
        <DentalChairIllustration
          status={active ? 'occupied' : chair.status}
          className="pointer-events-none w-[26%] max-w-[76px] shrink-0"
        />
      </div>
      {!busy && next && (
        <button
          type="button"
          className="mt-2 flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 text-left text-xs font-semibold text-clinic-forest hover:bg-clinic-wash"
          onClick={() => onSeat(next.id, n)}
        >
          Send {next.patientName.split(' ')[0]} to Chair {n}
          <ArrowRight className="size-4" aria-hidden />
        </button>
      )}
    </article>
  );
}

function Bill({
  a,
  checkoutDetails,
  onOpen,
  onPay,
}: { a: Appointment } & Pick<FloorProps, 'checkoutDetails' | 'onOpen' | 'onPay'>) {
  const { balance, procedure, fallback } = checkoutDetails(a);
  const hold = a.status === 'waiting_for_payment';
  return (
    <article className="space-y-3 py-4">
      <Patient a={a} onOpen={onOpen} billing />
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5">
        <p className="text-xs font-medium leading-relaxed text-clinic-ink">{procedure}</p>
        <p className="mt-1 text-[11px] text-clinic-muted">
          {hold
            ? 'Return to ' + (a.treatmentSession?.originalDoctorName || a.doctorName || 'doctor')
            : 'Completed' + (a.doctorName ? ' · ' + a.doctorName : '')}
        </p>
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-1 border-t border-dashed border-slate-300 pt-2.5">
          <span className="text-[11px] font-medium text-clinic-muted">Balance due</span>
          <strong className="text-xl font-semibold tracking-tight text-clinic-ink tabular-nums">
            {money.format(balance)} <span className="text-xs">ETB</span>
          </strong>
        </div>
        {a.depositPaidETB > 0 && (
          <p className="text-right text-[11px] text-clinic-emerald">
            {money.format(a.depositPaidETB)} ETB paid
          </p>
        )}
        {fallback && (
          <p className="mt-1 text-[11px] font-medium text-amber-800">
            Default fee applied · Verify before collecting
          </p>
        )}
      </div>
      <fieldset className="min-w-0">
        <legend className="mb-2 text-[11px] font-semibold text-clinic-muted">Collect payment</legend>
        <div className="grid grid-cols-2 gap-2">
          {methods.map(([method, label, Icon]) => (
            <button
              type="button"
              key={method}
              onClick={() => onPay(a.id, method)}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-clinic-forest transition-colors hover:border-clinic-emerald hover:bg-clinic-wash"
            >
              <Icon className="size-4 text-clinic-emerald" aria-hidden />
              {label}
            </button>
          ))}
        </div>
      </fieldset>
    </article>
  );
}

export function ReceptionFloor({
  waiting,
  stations,
  cashier,
  onWalkIn,
  onOpen,
  onSeat,
  checkoutDetails,
  onPay,
}: FloorProps) {
  const occupied = stations.filter((s) => s.patient || s.chair.status === 'occupied').length;
  return (
    <section
      id="clinic-floor"
      aria-label="Clinic Floor"
      className="scroll-mt-20 overflow-hidden rounded-[22px] border border-slate-200/90 bg-white shadow-card [overflow-wrap:anywhere]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 bg-clinic-forest px-4 py-4 text-white sm:px-6">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold tracking-tight sm:text-xl">Clinic Floor</h2>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-clinic-lime">
            <span className="size-1.5 rounded-full bg-current" />
            Live
          </span>
        </div>
        <nav
          aria-label="Floor areas"
          className="order-last flex w-full justify-between gap-2 border-t border-white/15 pt-2 text-xs font-medium text-white/85 lg:order-none lg:w-auto lg:gap-6 lg:border-none lg:pt-0"
        >
          {(
            [
              ['lounge', 'Waiting', waiting.length],
              ['chairs', 'Chairs', occupied + '/' + stations.length],
              ['cashier', 'To pay', cashier.length],
            ] as const
          ).map(([id, label, count]) => (
            <a key={id} href={'#floor-' + id} className="flex min-h-9 items-center gap-2 hover:text-white">
              {label}
              <strong className="font-mono text-clinic-lime">{count}</strong>
            </a>
          ))}
        </nav>
        <button
          type="button"
          onClick={onWalkIn}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-clinic-lime px-3 text-xs font-semibold text-clinic-forest hover:bg-clinic-limeHover sm:px-4"
        >
          <UserPlus className="size-4" aria-hidden />
          Check In<span className="sr-only min-[380px]:not-sr-only">Patient</span>
        </button>
      </div>
      <div className="grid divide-y divide-slate-200/80 lg:grid-cols-[1fr_1.08fr_1fr] lg:divide-x lg:divide-y-0">
        <section id="floor-lounge" className="min-w-0 scroll-mt-20 p-4 sm:p-5">
          <ZoneTitle
            label="Waiting lounge"
            icon={Users}
            count={waiting.length}
            tone="bg-amber-50 text-amber-800"
          />
          <div className="mt-3 max-h-[32rem] divide-y divide-slate-100 overflow-y-auto border-t border-slate-100">
            {waiting.map((a) => (
              <LoungeVisit key={a.id} a={a} stations={stations} onOpen={onOpen} onSeat={onSeat} />
            ))}
            {!waiting.length && (
              <div className="py-10 text-center text-sm text-clinic-muted">
                <Users className="mx-auto mb-3 size-6" aria-hidden />
                No patients waiting
                <button
                  type="button"
                  onClick={onWalkIn}
                  className="mx-auto mt-3 block min-h-10 rounded-full bg-clinic-wash px-4 text-xs font-semibold text-clinic-forest"
                >
                  Add Walk-In
                </button>
              </div>
            )}
          </div>
        </section>
        <section id="floor-chairs" className="min-w-0 scroll-mt-20 p-4 sm:p-5">
          <ZoneTitle
            label="Operatories"
            icon={Armchair}
            count={occupied + '/' + stations.length}
            tone="bg-emerald-50 text-clinic-emerald"
          />
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {stations.map((s) => (
              <Chair key={s.chair.id} station={s} next={waiting[0]} onSeat={onSeat} onOpen={onOpen} />
            ))}
          </div>
        </section>
        <section id="floor-cashier" className="min-w-0 scroll-mt-20 p-4 sm:p-5">
          <ZoneTitle
            label="Cashier"
            icon={ReceiptText}
            count={cashier.length}
            tone="bg-violet-50 text-violet-800"
          />
          <div className="mt-3 max-h-[32rem] divide-y divide-slate-100 overflow-y-auto border-t border-slate-100">
            {cashier.map((a) => (
              <Bill key={a.id} a={a} checkoutDetails={checkoutDetails} onOpen={onOpen} onPay={onPay} />
            ))}
            {!cashier.length && (
              <div className="py-10 text-center text-sm text-clinic-muted">
                <CheckCircle2 className="mx-auto mb-3 size-6 text-clinic-emerald" aria-hidden />
                No payments pending
              </div>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}
