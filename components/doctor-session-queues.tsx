'use client';

import React from 'react';
import {
  Clock,
  CheckCircle2,
  RotateCcw,
  Send,
  UserCheck,
  CreditCard,
  Stethoscope,
  ArrowRight,
  User
} from 'lucide-react';
import { Appointment, Doctor } from '@/lib/types';
import { sinnaStore } from '@/lib/store';

interface DoctorSwitcherPillProps {
  variant?: 'default' | 'dashboard';
  doctors: Doctor[];
  activeDoctorId: string;
  onChange?: (doctorId: string) => void;
}

export function DoctorSwitcherPill({
  variant,
  doctors,
  activeDoctorId,
  onChange,
}: DoctorSwitcherPillProps) {
  if (!doctors || doctors.length === 0) return null;
  const dashboard = variant === 'dashboard';

  return (
    <div className={dashboard
      ? 'inline-flex min-h-11 min-w-0 items-center gap-2 rounded-full border border-white/30 bg-clinic-forest px-4 text-xs text-white focus-within:ring-2 focus-within:ring-clinic-lime md:ml-auto md:w-[30%] md:max-w-sm'
      : 'inline-flex min-w-0 max-w-full items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200/90 text-xs shadow-2xs'
    }>
      <Stethoscope className={dashboard ? "size-4 shrink-0 text-clinic-lime" : "w-3.5 h-3.5 text-clinic-emerald shrink-0"} />
      {!dashboard && <span className="text-[11px] text-slate-400 font-semibold hidden sm:inline">Clinician:</span>}
      <select
        aria-label="Active Doctor Profile"
        value={activeDoctorId}
        onChange={(e) => {
          sinnaStore.setActiveDoctor(e.target.value);
          if (onChange) onChange(e.target.value);
        }}
        className={dashboard
          ? 'min-w-0 flex-1 cursor-pointer truncate bg-transparent font-semibold text-white focus:outline-none [&>option]:bg-white [&>option]:text-clinic-ink'
          : 'min-w-0 truncate font-semibold text-slate-800 bg-transparent focus:outline-none cursor-pointer'
        }
      >
        {doctors.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name} · {d.specialty}
          </option>
        ))}
      </select>
    </div>
  );
}

interface DoctorSessionQueuesProps {
  appointments: Appointment[];
  activeDoctorId: string;
  activeDoctorName: string;
  isOwner?: boolean;
  onResumeSuccess?: (appointmentId: string) => void;
  onAcceptReferralSuccess?: (appointmentId: string) => void;
  onOpenPatient?: (appointmentId: string) => void;
}

export function DoctorSessionQueues({
  appointments,
  activeDoctorId,
  activeDoctorName,
  isOwner = false,
  onResumeSuccess,
  onAcceptReferralSuccess,
  onOpenPatient,
}: DoctorSessionQueuesProps) {
  const belongsToActiveDoctor = (apt: Appointment) => {
    const sess = apt.treatmentSession;
    const targetId = sess?.activeDoctorId || apt.doctorId;
    const targetName = (sess?.activeDoctorName || apt.doctorName || '').toLowerCase();
    const origId = sess?.originalDoctorId;
    const origName = (sess?.originalDoctorName || '').toLowerCase();
    const activeLower = activeDoctorName.toLowerCase();

    return (
      targetId === activeDoctorId ||
      targetName === activeLower ||
      (sess?.status === 'waiting_for_payment' && (origId === activeDoctorId || origName === activeLower)) ||
      (sess?.status === 'payment_confirmed' && (origId === activeDoctorId || origName === activeLower))
    );
  };

  // 1. Patients who finished paying at reception and are ready to resume with this doctor
  const readyToResume = appointments.filter(
    (a) =>
      a.status === 'waiting_for_payment' &&
      a.treatmentSession?.status === 'payment_confirmed' &&
      belongsToActiveDoctor(a)
  );

  // 2. Patients currently waiting at reception to complete payment
  const waitingForPayment = appointments.filter(
    (a) =>
      a.status === 'waiting_for_payment' &&
      a.treatmentSession?.status !== 'payment_confirmed' &&
      belongsToActiveDoctor(a)
  );

  // 3. Patients referred to this doctor from another specialist
  const referredToMe = appointments.filter(
    (a) =>
      a.status !== 'completed' &&
      a.status !== 'cancelled' &&
      a.treatmentSession?.status === 'referred' &&
      a.treatmentSession.referral?.status === 'pending' &&
      (a.treatmentSession.referral.toDoctorId === activeDoctorId ||
        a.treatmentSession.referral.toDoctorName.toLowerCase() === activeDoctorName.toLowerCase())
  );

  if (readyToResume.length === 0 && waitingForPayment.length === 0 && referredToMe.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {/* 1. PAYMENT CONFIRMED — READY TO RESUME */}
      {readyToResume.length > 0 && (
        <div className="bg-emerald-50/80 border border-emerald-300 rounded-2xl p-4 shadow-card space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-clinic-emerald shrink-0" />
              <h3 className="text-sm font-semibold tracking-tight text-emerald-950">
                Payment Confirmed — Ready to Resume ({readyToResume.length})
              </h3>
            </div>
            <span className="text-[11px] font-medium text-emerald-800">
              Settled at reception · Resume same session without creating a new record
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {readyToResume.map((apt) => {
              const sess = apt.treatmentSession;
              const procCount = sess?.selectedProcedures?.length || 0;
              return (
                <div
                  key={apt.id}
                  className="staff-tile flex-wrap bg-white rounded-xl p-3 border border-emerald-200 flex items-center justify-between gap-3 shadow-2xs"
                >
                  <div
                    className="min-w-0 cursor-pointer"
                    onClick={() => onOpenPatient && onOpenPatient(apt.id)}
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-xs text-slate-900 hover:text-clinic-forest">
                        {apt.patientName}
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Paid {(apt.depositPaidETB || 0).toLocaleString()} ETB
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {procCount > 0 ? `${procCount} preserved treatment(s)` : apt.serviceName} · Receipt {apt.receiptNumber || 'Verified'}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isOwner}
                    onClick={() => {
                      const ok = sinnaStore.resumeTreatmentSession(apt.id);
                      if (ok && onResumeSuccess) onResumeSuccess(apt.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all shadow-2xs ${
                      isOwner
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : 'bg-clinic-emerald hover:bg-clinic-forestHover text-white active:scale-98'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Resume Treatment</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. WAITING FOR PAYMENT (AT RECEPTION) */}
      {waitingForPayment.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 shadow-card space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-amber-600 shrink-0" />
              <h3 className="text-sm font-semibold tracking-tight text-amber-950">
                Waiting for Payment at Reception ({waitingForPayment.length})
              </h3>
            </div>
            <span className="text-[11px] font-medium text-amber-800">
              Session paused &amp; preserved · Auto-updates when reception confirms payment
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {waitingForPayment.map((apt) => {
              const dueETB = Math.max(0, (apt.totalDueETB || 0) - (apt.depositPaidETB || 0));
              const procCount = apt.treatmentSession?.selectedProcedures?.length || 0;
              return (
                <div
                  key={apt.id}
                  onClick={() => onOpenPatient && onOpenPatient(apt.id)}
                  className="staff-tile flex-wrap bg-white rounded-xl p-3 border border-amber-200/90 flex items-center justify-between gap-3 shadow-2xs cursor-pointer hover:border-amber-400 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-xs text-slate-900">{apt.patientName}</span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                        <Clock className="w-2.5 h-2.5" />
                        <span>Waiting for Payment</span>
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {procCount > 0 ? `${procCount} treatment(s) saved` : apt.serviceName} · Due {dueETB.toLocaleString()} ETB
                    </p>
                  </div>

                  <span className="text-[11px] font-mono font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 shrink-0">
                    At Cashier
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. REFERRED TO THIS DOCTOR */}
      {referredToMe.length > 0 && (
        <div className="bg-clinic-wash/70 border border-clinic-forest/20 rounded-2xl p-4 shadow-card space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Send className="w-4 h-4 text-clinic-emerald shrink-0" />
              <h3 className="text-sm font-semibold tracking-tight text-clinic-ink">
                Specialist Referrals Assigned to {activeDoctorName} ({referredToMe.length})
              </h3>
            </div>
            <span className="text-[11px] font-medium text-clinic-forest">
              Forwarded with selected treatments &amp; patient chart
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {referredToMe.map((apt) => {
              const ref = apt.treatmentSession?.referral;
              const procs = ref?.procedures || apt.treatmentSession?.selectedProcedures || [];
              return (
                <div
                  key={apt.id}
                  className="staff-tile flex-wrap bg-white rounded-xl p-3 border border-clinic-forest/20 flex items-center justify-between gap-3 shadow-2xs"
                >
                  <div
                    className="min-w-0 cursor-pointer"
                    onClick={() => onOpenPatient && onOpenPatient(apt.id)}
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-xs text-slate-900 hover:text-clinic-forest">
                        {apt.patientName}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-clinic-lime/25 text-clinic-forest border border-clinic-forest/20">
                        From {ref?.fromDoctorName || 'Referring Doctor'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 truncate mt-0.5">
                      {procs.length > 0
                        ? procs.map((p) => p.name).join(', ')
                        : apt.serviceName}
                    </p>
                    {ref?.handoffNote && (
                      <p className="text-[10px] text-slate-500 italic truncate mt-0.5">
                        Note: {ref.handoffNote}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isOwner}
                    onClick={() => {
                      const ok = sinnaStore.acceptReferredTreatment(apt.id);
                      if (ok && onAcceptReferralSuccess) onAcceptReferralSuccess(apt.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all shadow-2xs ${
                      isOwner
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : 'bg-clinic-forest hover:bg-clinic-forestHover text-white active:scale-98'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Accept &amp; Treat</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
