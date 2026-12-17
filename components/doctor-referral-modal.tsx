'use client';

import React, { useState, useMemo } from 'react';
import {
  X,
  Send,
  Stethoscope,
  UserCheck,
  Check,
  AlertCircle,
  ClipboardList,
  Calendar
} from 'lucide-react';
import { Doctor, SessionProcedureSnapshot, OperatoryChair } from '@/lib/types';

interface DoctorReferralModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientName: string;
  patientMrn?: string;
  currentDoctorId: string;
  currentDoctorName: string;
  doctors: Doctor[];
  chairs?: OperatoryChair[];
  selectedProcedures: SessionProcedureSnapshot[];
  onConfirmReferral: (targetDoctor: Doctor, handoffNote: string) => void;
}

export function DoctorReferralModal({
  isOpen,
  onClose,
  patientName,
  patientMrn,
  currentDoctorId,
  currentDoctorName,
  doctors,
  chairs = [],
  selectedProcedures,
  onConfirmReferral,
}: DoctorReferralModalProps) {
  const availableSpecialists = useMemo(
    () => doctors.filter((d) => d.id !== currentDoctorId && d.name !== currentDoctorName),
    [doctors, currentDoctorId, currentDoctorName]
  );

  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(
    availableSpecialists[0]?.id || ''
  );
  const [handoffNote, setHandoffNote] = useState<string>('');

  // Ensure selectedDoctorId stays valid if props change
  const effectiveDoctor = useMemo(() => {
    return (
      availableSpecialists.find((d) => d.id === selectedDoctorId) ||
      availableSpecialists[0] ||
      null
    );
  }, [availableSpecialists, selectedDoctorId]);

  if (!isOpen) return null;

  const totalETB = selectedProcedures.reduce((sum, p) => sum + (p.feeETB || 0), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveDoctor) return;
    onConfirmReferral(effectiveDoctor, handoffNote.trim());
    setHandoffNote('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs animate-fade-in font-sans">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200/80 bg-slate-50/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-clinic-forest text-white flex items-center justify-center shadow-2xs shrink-0">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Send To — Specialist Referral
              </h3>
              <p className="text-[11px] text-slate-500">
                Forward selected treatment(s) &amp; clinical record to another doctor
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors"
            aria-label="Close referral modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Patient & Selected Treatments Summary */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">{patientName}</span>
                {patientMrn && (
                  <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                    {patientMrn}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-500">
                From: <strong className="text-slate-700">{currentDoctorName}</strong>
              </span>
            </div>

            <div className="pt-2 border-t border-slate-200/70 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <span className="flex items-center gap-1">
                  <ClipboardList className="w-3 h-3 text-clinic-emerald" />
                  Selected Treatments to Forward ({selectedProcedures.length})
                </span>
                <span className="font-mono text-slate-800">{totalETB.toLocaleString()} ETB</span>
              </div>

              {selectedProcedures.length === 0 ? (
                <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Current visit service and clinical chart will be forwarded.</span>
                </p>
              ) : (
                <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                  {selectedProcedures.map((proc) => (
                    <div
                      key={proc.id}
                      className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-slate-200/80 text-[11px]"
                    >
                      <span className="font-medium text-slate-800 truncate pr-2">
                        {proc.name}
                      </span>
                      <span className="font-mono font-bold text-slate-700 shrink-0">
                        {proc.feeETB.toLocaleString()} ETB
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Specialist Selection */}
          <div className="space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Select Receiving Specialist Doctor
            </label>

            {availableSpecialists.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center">
                No other doctors are configured for this clinic. Add specialists in Admin Settings.
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {availableSpecialists.map((doc) => {
                  const isSelected = effectiveDoctor?.id === doc.id;
                  const occupiedChair = chairs.find(
                    (c) =>
                      c.status === 'occupied' &&
                      c.currentDoctorName &&
                      c.currentDoctorName.toLowerCase().includes(doc.name.split(' ')[1]?.toLowerCase() || doc.name.toLowerCase())
                  );

                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setSelectedDoctorId(doc.id)}
                      className={`w-full p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
                        isSelected
                          ? 'bg-clinic-wash/70 border-clinic-forest ring-1 ring-clinic-forest/30 shadow-2xs'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected ? 'bg-clinic-forest text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <Stethoscope className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-slate-900">{doc.name}</span>
                            {occupiedChair ? (
                              <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 border border-amber-200">
                                In Chair {occupiedChair.chairNumber}
                              </span>
                            ) : (
                              <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-emerald-50 text-clinic-emerald border border-emerald-200">
                                Available
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-semibold text-clinic-forest mt-0.5">
                            {doc.specialty}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1 font-mono">
                            <Calendar className="w-2.5 h-2.5" />
                            <span>Days: {doc.availableDays.join(', ')}</span>
                          </p>
                        </div>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-1 ${
                          isSelected
                            ? 'bg-clinic-forest border-clinic-forest text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Clinical Handoff Note */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Clinical Handoff Note (Optional)
            </label>
            <textarea
              rows={2}
              value={handoffNote}
              onChange={(e) => setHandoffNote(e.target.value)}
              placeholder="e.g. Deep mesial caries on #36 requiring endodontic evaluation / surgical extraction..."
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-clinic-forest/20 focus:border-clinic-forest resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!effectiveDoctor}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-clinic-forest hover:bg-clinic-forestHover disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs transition-all flex items-center gap-1.5"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>
                Send To {effectiveDoctor ? effectiveDoctor.name : 'Specialist'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
