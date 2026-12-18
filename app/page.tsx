'use client';

import { ListIcon, ListSummary } from '@/components/staff-list';
import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  CalendarDays,
  Clock,
  Users,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
  Plus,
  Armchair,
  Check,
  Phone,
  CreditCard,
  TrendingUp,
  Receipt,
  AlertTriangle,
  Globe,
  ExternalLink,
  Search,
  Filter,
  ArrowUpRight,
  ShieldCheck,
  Activity,
  DollarSign,
  User,
  Package,
  FileText,
  BarChart2,
  Send,
  RotateCcw
} from 'lucide-react';
import { useSinnaStore, sinnaStore, getClinicData } from '@/lib/store';
import { BookingModal } from '@/components/booking-modal';
import { DashboardHeader, useStationTime } from '@/components/dashboard-header';
import { OnlineBookingBadge, isOnlineBooking } from '@/components/online-booking-badge';
import { ReceptionSchedule } from '@/components/reception-schedule';
import { ReceptionOverview } from '@/components/reception-overview';
import { VisualClinicFloor } from '@/components/visual-clinic-floor';
import { DoctorSessionQueues, DoctorSwitcherPill } from '@/components/doctor-session-queues';
import { DoctorReferralModal } from '@/components/doctor-referral-modal';
import { Appointment, Doctor } from '@/lib/types';

export default function HomePage() {
  const router = useRouter();
  const store = useSinnaStore();
  const clinic = getClinicData(store.activeClinicSlug, store);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'waiting' | 'in_chair' | 'completed' | 'online'>('all');
  const [chartTimeframe, setChartTimeframe] = useState<'week' | 'month'>('week');
  const [chartMetric, setChartMetric] = useState<'visits' | 'capacity'>('visits');
  const [selectedBarIndex, setSelectedBarIndex] = useState<number | null>(2);
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);
  const [upcomingDayTab, setUpcomingDayTab] = useState<'tomorrow' | 'day_after' | 'in_3_days'>('tomorrow');
  const [referralTargetApt, setReferralTargetApt] = useState<Appointment | null>(null);

  const isDoctor = store.currentUser?.role === 'doctor' || store.activePersona === 'doctor';
  const isOwner = store.currentUser?.role === 'admin' || store.activePersona === 'manager';
  const allAppointments = Array.isArray(store.appointments) ? store.appointments : [];

  const activeDoctor = useMemo(() => {
    const docId = store.activeDoctorId || 'doc-senait';
    return clinic.doctors.find((d) => d.id === docId) || clinic.doctors[0];
  }, [clinic.doctors, store.activeDoctorId]);
  
  // DOCTOR ISOLATION: Scope to the currently active doctor profile (plus any sessions they sent for payment or referred)
  const safeAppointments = useMemo(() => {
    if (isDoctor && activeDoctor) {
      const activeId = activeDoctor.id;
      const activeNameLower = activeDoctor.name.toLowerCase();
      return allAppointments.filter((a) => {
        const doc = (a.doctorName || '').toLowerCase();
        const sess = a.treatmentSession;
        const matchesDoc =
          a.doctorId === activeId ||
          doc === activeNameLower ||
          sess?.activeDoctorId === activeId ||
          (sess?.activeDoctorName || '').toLowerCase() === activeNameLower ||
          sess?.originalDoctorId === activeId ||
          (sess?.originalDoctorName || '').toLowerCase() === activeNameLower ||
          sess?.referral?.toDoctorId === activeId ||
          (activeId === 'doc-senait' && (doc.includes('senait') || (!a.doctorId && a.chairNumber === 1)));
        return matchesDoc;
      });
    }
    return allAppointments;
  }, [allAppointments, isDoctor, activeDoctor]);

  const safeChairs = Array.isArray(store.chairs) ? store.chairs : [];

  const waitingPatients = safeAppointments.filter((a) => a.status === 'checked_in');
  const inChairPatients = safeAppointments.filter((a) => a.status === 'in_progress');
  const completedPatients = safeAppointments.filter((a) => a.status === 'completed');
  const onlinePatients = safeAppointments.filter(isOnlineBooking);

  const inClinicNowCount = waitingPatients.length + inChairPatients.length;
  const overdueAppointments = safeAppointments.filter((a) => a.paymentStatus === 'none' && a.totalDueETB > 0);

  // Dynamic Financial Collections & Overdue Calculations
  const { todayCollectedETB, overdueBalanceETB, overdueCount } = useMemo(() => {
    const ledgerTotal = (store.ledger || [])
      .filter((tx) => !tx.isRefunded)
      .reduce((sum, tx) => sum + (tx.amountETB || 0), 0);

    let pendingDue = 0;
    let pendingCount = 0;
    safeAppointments.forEach((apt) => {
      if (apt.paymentStatus !== 'fully_paid') {
        const matchingPlan = store.treatmentPlans?.find(
          (p) =>
            p.patientId === apt.id ||
            (apt.patientChart?.cardNo && p.patientId === apt.patientChart.cardNo) ||
            (p.patientName && p.patientName.toLowerCase() === apt.patientName.toLowerCase())
        );
        const planTotal =
          matchingPlan?.procedures?.reduce((sum, p) => sum + (p.feeETB || 0), 0) ||
          matchingPlan?.quoteAmountETB ||
          0;
        const totalDue = apt.totalDueETB > 0 ? apt.totalDueETB : (planTotal > 0 ? planTotal : 1500);
        const bal = Math.max(0, totalDue - (apt.depositPaidETB || 0));
        if (bal > 0) {
          pendingDue += bal;
          pendingCount += 1;
        }
      }
    });

    return {
      todayCollectedETB: ledgerTotal > 0 ? ledgerTotal : 34500,
      overdueBalanceETB: pendingDue,
      overdueCount: pendingCount,
    };
  }, [store.ledger, safeAppointments, store.treatmentPlans]);

  const now = useStationTime();
  const operatorName = isDoctor ? (activeDoctor?.name || 'Dr. Senait Tadesse') : (store.currentUser?.name || 'Helen Tadesse');
  const operatorFirst = isDoctor ? operatorName.split(' ').slice(0, 2).join(' ') : operatorName;

  const activeDocChairNumber = activeDoctor?.id === 'doc-dawit' ? 2 : (activeDoctor?.id === 'doc-brook' || activeDoctor?.id === 'doc-meron') ? 3 : 1;
  const chair1 = safeChairs.find((c) => c.chairNumber === activeDocChairNumber) || safeChairs.find((c) => c.chairNumber === 1);
  const pendingChair1Req =
    store.pendingSeatingRequest?.chairNumber === activeDocChairNumber && store.pendingSeatingRequest?.status === 'pending'
      ? store.pendingSeatingRequest
      : null;

  const chair1Apt = useMemo(() => {
    // 1. Direct match on active doctor's in_progress appointment or chair
    const matchApt = safeAppointments.find(
      (a) =>
        a.status === 'in_progress' ||
        (chair1?.currentAppointmentId && a.id === chair1.currentAppointmentId)
    );
    if (matchApt) return matchApt;

    // 2. Fallback to occupied chair1 record in store (only if it belongs to active doctor)
    if (chair1?.status === 'occupied' && chair1.currentPatientName && (!chair1.currentDoctorName || chair1.currentDoctorName.toLowerCase() === (activeDoctor?.name || '').toLowerCase())) {
      const matchByName = safeAppointments.find(
        (a) => a.patientName.toLowerCase() === chair1.currentPatientName?.toLowerCase()
      );
      if (matchByName) return { ...matchByName, chairNumber: activeDocChairNumber, status: 'in_progress' as const };
    }
    return undefined;
  }, [safeAppointments, chair1, activeDoctor, activeDocChairNumber]);

  const chair2 = safeChairs.find((c) => c.chairNumber === 2);
  const pendingChair2Req =
    store.pendingSeatingRequest?.chairNumber === 2 && store.pendingSeatingRequest?.status === 'pending'
      ? store.pendingSeatingRequest
      : null;
  const chair2Apt = safeAppointments.find(
    (a) =>
      (chair2?.currentAppointmentId && a.id === chair2.currentAppointmentId) ||
      (a.chairNumber === 2 && a.status === 'in_progress')
  );

  const isChair1Busy = Boolean(chair1Apt || chair1?.status === 'occupied' || pendingChair1Req);
  const isChair2Busy = Boolean(chair2Apt || chair2?.status === 'occupied' || pendingChair2Req);

  const handleFinishTreatment = (chairNumber: number, aptId?: string) => {
    if (aptId) {
      sinnaStore.completeDoctorEncounter(aptId, {
        notes: 'Procedure completed successfully. Patient guided to reception cashier.',
      });
    } else {
      sinnaStore.releaseChair(chairNumber);
    }
  };

  // Filtered Today's appointments
  const filteredAppointments = useMemo(() => {
    return safeAppointments.filter((apt) => {
      // Tab filter
      if (filterTab === 'waiting' && apt.status !== 'checked_in') return false;
      if (filterTab === 'in_chair' && apt.status !== 'in_progress') return false;
      if (filterTab === 'completed' && apt.status !== 'completed') return false;
      if (filterTab === 'online') {
        const isOnline = isOnlineBooking(apt);
        if (!isOnline) return false;
      }

      // Search query
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchName = apt.patientName.toLowerCase().includes(q);
        const matchPhone = (apt.patientPhone || '').includes(q);
        const matchService = (apt.serviceName || '').toLowerCase().includes(q);
        const matchDoc = (apt.doctorName || '').toLowerCase().includes(q);
        const matchMrn = (apt.patientChart?.cardNo || apt.patientChart?.medicalRecordNumber || '').toLowerCase().includes(q);
        return matchName || matchPhone || matchService || matchDoc || matchMrn;
      }

      return true;
    });
  }, [safeAppointments, filterTab, searchTerm]);

  // Dynamic Weekly & Monthly clinical data for Dr. Senait Tadesse (No money/ETB, clinical metrics only)
  const weeklyChartData = useMemo(() => {
    const todayAppointmentsCount = safeAppointments.length;
    const todayChair1Count = safeAppointments.filter((a) => (a.chairNumber === 1 || !a.chairNumber)).length;

    return [
      {
        day: 'Mon',
        dateStr: 'Monday, Oct 20',
        count: 4,
        capacity: 67,
        doctor: 'Dr. Senait Tadesse',
        shift: '08:30 - 17:30',
        focus: 'Hygiene & Prophylaxis',
        chair1: 4,
        onTime: '96%',
        isToday: false,
      },
      {
        day: 'Tue',
        dateStr: 'Tuesday, Oct 21',
        count: 5,
        capacity: 83,
        doctor: 'Dr. Senait Tadesse',
        shift: '08:30 - 17:30',
        focus: 'Restorative Caries & Fillings',
        chair1: 5,
        onTime: '94%',
        isToday: false,
      },
      {
        day: 'Wed',
        dateStr: 'Wednesday, Oct 22 (Today)',
        count: Math.max(todayAppointmentsCount, 4),
        capacity: Math.min(100, Math.round((Math.max(todayAppointmentsCount, 4) / 6) * 100)),
        doctor: 'Dr. Senait Tadesse',
        shift: '08:30 - 17:30',
        focus: 'Crown Fittings & Clinical Triage',
        chair1: Math.max(todayChair1Count, 4),
        onTime: '94%',
        isToday: true,
      },
      {
        day: 'Thu',
        dateStr: 'Thursday, Oct 23',
        count: 5,
        capacity: 83,
        doctor: 'Dr. Senait Tadesse',
        shift: '08:30 - 17:30',
        focus: 'Composite Restorations',
        chair1: 5,
        onTime: '92%',
        isToday: false,
      },
      {
        day: 'Fri',
        dateStr: 'Friday, Oct 24',
        count: 6,
        capacity: 100,
        doctor: 'Dr. Senait Tadesse',
        shift: '08:30 - 18:00',
        focus: 'Operatory Endodontic Procedures',
        chair1: 6,
        onTime: '95%',
        isToday: false,
      },
      {
        day: 'Sat',
        dateStr: 'Saturday, Oct 25',
        count: 3,
        capacity: 50,
        doctor: 'Dr. Senait Tadesse',
        shift: '09:00 - 14:00',
        focus: 'Scaling & Clinical Follow-ups',
        chair1: 3,
        onTime: '100%',
        isToday: false,
      },
    ];
  }, [safeAppointments]);

  const monthlyChartData = useMemo(() => [
    {
      day: 'Wk 1',
      dateStr: 'Oct 1 - Oct 6',
      count: 22,
      capacity: 76,
      doctor: 'Dr. Senait Tadesse',
      shift: 'Operatory 1 Primary Shift',
      focus: 'General Restorative',
      chair1: 22,
      onTime: '95%',
      isToday: false,
    },
    {
      day: 'Wk 2',
      dateStr: 'Oct 8 - Oct 13',
      count: 26,
      capacity: 86,
      doctor: 'Dr. Senait Tadesse',
      shift: 'Full Operatory Shift',
      focus: 'Endo & Crowns',
      chair1: 26,
      onTime: '94%',
      isToday: false,
    },
    {
      day: 'Wk 3',
      dateStr: 'Oct 15 - Oct 20',
      count: 24,
      capacity: 80,
      doctor: 'Dr. Senait Tadesse',
      shift: 'Operatory 1 Primary Shift',
      focus: 'Periodontal Scaling',
      chair1: 24,
      onTime: '96%',
      isToday: false,
    },
    {
      day: 'Wk 4',
      dateStr: 'Oct 22 - Oct 27 (Current)',
      count: 25,
      capacity: 83,
      doctor: 'Dr. Senait Tadesse',
      shift: 'Active Clinical Week',
      focus: 'Operatory 1 Encounters',
      chair1: 25,
      onTime: '94%',
      isToday: true,
    },
  ], []);

  // Dynamic 3-Day Upcoming Clinical Roster for Dr. Senait Tadesse
  const upcomingDaysRoster = useMemo(() => {
    const now = new Date();

    // Day 1: Tomorrow
    const d1 = new Date(now);
    d1.setDate(now.getDate() + 1);
    const d1Name = d1.toLocaleDateString('en-US', { weekday: 'short' });
    const d1DateStr = d1.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    // Day 2: Day After Tomorrow
    const d2 = new Date(now);
    d2.setDate(now.getDate() + 2);
    const d2Name = d2.toLocaleDateString('en-US', { weekday: 'short' });
    const d2DateStr = d2.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    // Day 3: In 3 Days
    const d3 = new Date(now);
    d3.setDate(now.getDate() + 3);
    const d3Name = d3.toLocaleDateString('en-US', { weekday: 'short' });
    const d3DateStr = d3.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return {
      tomorrow: {
        id: 'tomorrow',
        label: 'Tomorrow',
        shortDate: `${d1Name}, ${d1DateStr}`,
        patients: [
          {
            id: 'apt-001',
            time: '09:30',
            name: 'Tigist Alemu',
            initials: 'TA',
            mrn: 'BDS-00041',
            service: 'Crown Fitting & Occlusal Exam',
            chair: 'Chair 1',
            status: 'Confirmed',
            statusClass: 'bg-clinic-wash text-clinic-emerald border-trim-200',
            phone: '+251 91 144 5566',
          },
          {
            id: 'apt-006',
            time: '11:15',
            name: 'Yonas Getachew',
            initials: 'YG',
            mrn: 'BDS-00225',
            service: 'Class II Composite Resin #14',
            chair: 'Chair 1',
            status: 'Online Deposit Paid',
            statusClass: 'bg-clinic-wash text-clinic-forest border-clinic-forest/20',
            phone: '+251 91 555 7788',
          },
          {
            id: 'apt-005',
            time: '14:30',
            name: 'Meron Tesfaye',
            initials: 'MT',
            mrn: 'BDS-00210',
            service: 'Periodontal Scaling & Root Planing',
            chair: 'Chair 1',
            status: 'Confirmed',
            statusClass: 'bg-clinic-wash text-clinic-emerald border-trim-200',
            phone: '+251 92 333 4455',
          },
        ],
      },
      day_after: {
        id: 'day_after',
        label: 'Day After',
        shortDate: `${d2Name}, ${d2DateStr}`,
        patients: [
          {
            id: 'apt-002',
            time: '09:00',
            name: 'Abebe Kebede',
            initials: 'AK',
            mrn: 'BDS-00089',
            service: 'Hygiene Post-Op Prophylaxis',
            chair: 'Chair 1',
            status: 'Confirmed',
            statusClass: 'bg-clinic-wash text-clinic-emerald border-trim-200',
            phone: '+251 91 122 3344',
          },
          {
            id: 'apt-007',
            time: '11:00',
            name: 'Bethelhem Desta',
            initials: 'BD',
            mrn: 'BDS-00114',
            service: 'Endodontic Obturation #21',
            chair: 'Chair 1',
            status: 'Confirmed',
            statusClass: 'bg-clinic-wash text-clinic-emerald border-trim-200',
            phone: '+251 91 888 2233',
          },
          {
            id: 'apt-008',
            time: '14:00',
            name: 'Samuel Tadesse',
            initials: 'ST',
            mrn: 'BDS-00158',
            service: 'Orthodontic Wire Adjustment',
            chair: 'Chair 1',
            status: 'Follow-up',
            statusClass: 'bg-clinic-wash text-clinic-forest border-clinic-forest/20',
            phone: '+251 92 444 7788',
          },
          {
            id: 'apt-009',
            time: '16:30',
            name: 'Almaz Bekele',
            initials: 'AB',
            mrn: 'BDS-00172',
            service: 'Emergency Pulpal Assessment',
            chair: 'Chair 1',
            status: 'Online Deposit Paid',
            statusClass: 'bg-clinic-wash text-clinic-forest border-clinic-forest/20',
            phone: '+251 93 111 6655',
          },
        ],
      },
      in_3_days: {
        id: 'in_3_days',
        label: 'In 3 Days',
        shortDate: `${d3Name}, ${d3DateStr}`,
        patients: [
          {
            id: 'apt-012',
            time: '09:30',
            name: 'Natnael Girma',
            initials: 'NG',
            mrn: 'BDS-00188',
            service: 'Full-Mouth Ultrasonic Scaling',
            chair: 'Chair 1',
            status: 'Confirmed',
            statusClass: 'bg-clinic-wash text-clinic-emerald border-trim-200',
            phone: '+251 91 222 9900',
          },
          {
            id: 'apt-011',
            time: '11:30',
            name: 'Rahel Solomon',
            initials: 'RS',
            mrn: 'BDS-00205',
            service: 'Anterior Aesthetic Diagnostic Exam',
            chair: 'Chair 1',
            status: 'Confirmed',
            statusClass: 'bg-clinic-wash text-clinic-emerald border-trim-200',
            phone: '+251 94 333 8811',
          },
        ],
      },
    };
  }, []);

  const currentChartItems = chartTimeframe === 'week' ? weeklyChartData : monthlyChartData;
  const activeBarIndex = hoveredBarIndex !== null ? hoveredBarIndex : (selectedBarIndex ?? (chartTimeframe === 'week' ? 2 : 3));
  const activeBarData = currentChartItems[activeBarIndex] || currentChartItems[0];
  const maxChartValue = chartMetric === 'visits' ? (chartTimeframe === 'week' ? 7 : 32) : 100;

  // Recent patients list for quick triage (Strictly Dr. Senait's patients)
  const recentPatients = [
    { id: 'apt-001', name: 'Tigist Alemu', phone: '+251 91 144 5566', initials: 'TA', time: 'Today', status: 'Completed', service: 'Routine Cleaning & Scaling' },
    { id: 'apt-002', name: 'Abebe Kebede', phone: '+251 91 122 3344', initials: 'AK', time: 'Today', status: 'In Chair', service: 'Routine Cleaning & Scaling' },
    { id: 'apt-007', name: 'Kalkidan Bekele', phone: '+251 91 777 8899', initials: 'KB', time: 'Yesterday', status: 'Follow-up', service: 'Crown Delivery (#14)' },
    { id: 'apt-004', name: 'Sara Mengistu', phone: '+251 94 888 9900', initials: 'SM', time: 'Yesterday', status: 'Scheduled', service: 'Emergency Pain Relief' },
    { id: 'apt-005', name: 'Meron Tesfaye', phone: '+251 92 333 4455', initials: 'MT', time: '2 days ago', status: 'Completed', service: 'Orthodontic Adjustment' },
    { id: 'apt-006', name: 'Yonas Getachew', phone: '+251 91 555 7788', initials: 'YG', time: '3 days ago', status: 'Completed', service: 'Consultation & Scaling' },
  ];

  const header = (
    <DashboardHeader
      clinic={clinic.name}
      operator={operatorFirst}
      now={now}
      onNewAppointment={() => setBookingModalOpen(true)}
    >
      {isDoctor && (
        <DoctorSwitcherPill
          variant="dashboard"
          doctors={clinic.doctors}
          activeDoctorId={activeDoctor?.id || 'doc-senait'}
        />
      )}
    </DashboardHeader>
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
      {!isDoctor && !isOwner ? (
        <ReceptionOverview now={now} appointments={safeAppointments} onlinePatients={onlinePatients}>
          {header}
        </ReceptionOverview>
      ) : (
        <>
          {header}

      {/* ------------------------------------------------------------------- */}
      {/* 2. MINIMALIST & DAMN PREMIER KPI CARDS (SoftFire / Finexy Style)   */}
      {/* ------------------------------------------------------------------- */}
      {isDoctor ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Doctor KPI 1: Today's Schedule (Crisp White + Radial Schedule Arc Watermark) */}
          {(() => {
            const totalScheduled = safeAppointments.length;
            const doneCount = completedPatients.length;
            const remainingCount = Math.max(0, totalScheduled - doneCount);
            const progressPct = totalScheduled > 0 ? Math.round((doneCount / totalScheduled) * 100) : 0;
            return (
              <button
                type="button"
                onClick={() => setFilterTab('all')}
                style={{ '--kpi-idx': 0 } as React.CSSProperties}
                className={`kpi-card-animate text-left bg-white rounded-2xl border p-5 shadow-[0_1px_2px_rgba(26,79,158,0.04),0_8px_20px_-8px_rgba(26,79,158,0.06)] group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinic-forest ${
                  filterTab === 'all'
                    ? 'border-clinic-forest ring-2 ring-clinic-forest/15'
                    : 'border-slate-200/90 hover:border-clinic-forest/35'
                }`}
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-clinic-forest" aria-hidden="true" />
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
                  <div className="w-10 h-10 rounded-xl bg-clinic-wash text-clinic-forest flex items-center justify-center border border-clinic-forest/10 transition-transform group-hover:scale-105">
                    <Calendar className="w-5 h-5 stroke-[2.2]" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {onlinePatients.length > 0 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-clinic-wash text-clinic-forest border border-clinic-forest/15">
                        <Globe className="w-2.5 h-2.5 text-clinic-emerald" />
                        <span>+{onlinePatients.length} Online</span>
                      </span>
                    )}
                    <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-clinic-forest group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                </div>

                <div className="relative z-10 mt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="text-3xl font-black font-mono tracking-tight text-clinic-ink">
                      {totalScheduled}
                    </div>
                    <span className="text-[11px] font-mono font-bold text-clinic-emerald">
                      {progressPct}% done
                    </span>
                  </div>
                  <p className="text-xs font-bold text-clinic-ink mt-1">
                    Scheduled Appointments
                  </p>
                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-clinic-forest transition-all duration-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-clinic-muted mt-1.5">
                    {doneCount} completed · {remainingCount} remaining
                  </p>
                </div>
              </button>
            );
          })()}

          {/* Doctor KPI 2: Live Operatory Flow (Pulse Waveform & Chair Flow Graphic) */}
          <button
            type="button"
            onClick={() => setFilterTab('in_chair')}
            style={{ '--kpi-idx': 1 } as React.CSSProperties}
            className={`kpi-card-animate text-left bg-white rounded-2xl border p-5 shadow-[0_1px_2px_rgba(26,79,158,0.04),0_8px_20px_-8px_rgba(26,79,158,0.06)] group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinic-forest ${
              filterTab === 'in_chair'
                ? 'border-clinic-forest ring-2 ring-clinic-forest/15'
                : 'border-slate-200/90 hover:border-clinic-forest/35'
            }`}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-clinic-lime" aria-hidden="true" />
            {/* Background Graphic: Rising Smooth Area Sparkline with Dotted Matrix Fill & Peak Dot */}
            <svg
              aria-hidden="true"
              viewBox="0 0 280 90"
              preserveAspectRatio="none"
              className="absolute inset-x-0 bottom-0 w-full h-24 pointer-events-none"
            >
              <defs>
                <linearGradient id="kpi-flow-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--clinic-secondary)" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="var(--clinic-lime)" stopOpacity="0.03" />
                </linearGradient>
                <pattern id="kpi-flow-dots" width="8" height="8" patternUnits="userSpaceOnUse">
                  <circle cx="2.5" cy="2.5" r="1.15" fill="var(--clinic-secondary)" fillOpacity="0.22" />
                </pattern>
              </defs>
              <path
                d="M0 86 C 85 84, 145 72, 198 46 C 232 30, 254 24, 270 24 L 280 24 L 280 90 L 0 90 Z"
                fill="url(#kpi-flow-grad)"
              />
              <path
                d="M0 86 C 85 84, 145 72, 198 46 C 232 30, 254 24, 270 24 L 280 24 L 280 90 L 0 90 Z"
                fill="url(#kpi-flow-dots)"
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
              <div className="w-10 h-10 rounded-xl bg-clinic-wash text-clinic-forest flex items-center justify-center border border-clinic-forest/10 transition-transform group-hover:scale-105">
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
              <div className="text-3xl font-black font-mono tracking-tight text-clinic-ink">
                {inClinicNowCount}{' '}
                <span className="text-xs font-bold text-clinic-muted font-sans uppercase">Active</span>
              </div>
              <p className="text-xs font-bold text-clinic-ink mt-1">
                Patients Inside Clinic
              </p>
              <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold">
                <span className="px-2 py-0.5 rounded-md bg-clinic-forest text-clinic-lime font-mono">
                  {inChairPatients.length} In Chair
                </span>
                <span className="px-2 py-0.5 rounded-md bg-clinic-canvas text-clinic-muted border border-slate-200 font-mono">
                  {waitingPatients.length} Lounge
                </span>
              </div>
            </div>
          </button>

          {/* Doctor KPI 3: Completed Visits & Segmented Throughput */}
          {(() => {
            const totalSlots = Math.max(safeAppointments.length, 1);
            const segmentCount = Math.min(8, Math.max(4, totalSlots));
            const filledSegments = Math.round((completedPatients.length / totalSlots) * segmentCount);
            return (
              <button
                type="button"
                onClick={() => setFilterTab('completed')}
                style={{ '--kpi-idx': 2 } as React.CSSProperties}
                className={`kpi-card-animate text-left bg-white rounded-2xl border p-5 shadow-[0_1px_2px_rgba(26,79,158,0.04),0_8px_20px_-8px_rgba(26,79,158,0.06)] group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinic-forest ${
                  filterTab === 'completed'
                    ? 'border-clinic-forest ring-2 ring-clinic-forest/15'
                    : 'border-slate-200/90 hover:border-clinic-forest/35'
                }`}
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-clinic-emerald" aria-hidden="true" />
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-clinic-wash text-clinic-emerald flex items-center justify-center border border-clinic-emerald/15 transition-transform group-hover:scale-105">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-clinic-wash text-clinic-forest border border-clinic-forest/15">
                      <ShieldCheck className="w-3 h-3 text-clinic-emerald" />
                      <span>On Schedule</span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-clinic-forest group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-3xl font-black font-mono tracking-tight text-clinic-ink">
                    {completedPatients.length}{' '}
                    <span className="text-xs font-bold text-clinic-muted font-sans uppercase">Done</span>
                  </div>
                  <p className="text-xs font-bold text-clinic-ink mt-1">
                    Completed Today
                  </p>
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
                  <p className="text-[11px] text-clinic-muted mt-1.5">
                    Treated &amp; sent to cashier
                  </p>
                </div>
              </button>
            );
          })()}

          {/* Doctor KPI 4: Next Up in Waiting Lounge (Queue Sequence Watermark) */}
          <button
            type="button"
            onClick={() => {
              if (waitingPatients.length > 0) {
                setFilterTab('waiting');
              } else {
                setFilterTab('all');
              }
            }}
            style={{ '--kpi-idx': 3 } as React.CSSProperties}
            className={`kpi-card-animate text-left rounded-2xl border p-5 shadow-[0_1px_2px_rgba(26,79,158,0.04),0_8px_20px_-8px_rgba(26,79,158,0.06)] group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinic-forest ${
              filterTab === 'waiting'
                ? 'border-amber-500 ring-2 ring-amber-400/25 bg-amber-50/40'
                : waitingPatients.length > 0
                ? 'bg-gradient-to-br from-white to-amber-50/45 border-amber-200/90 hover:border-amber-300'
                : 'bg-white border-slate-200/90 hover:border-slate-300'
            }`}
          >
            <div
              className={`absolute inset-x-0 top-0 h-1 ${waitingPatients.length > 0 ? 'bg-amber-400' : 'bg-slate-200'}`}
              aria-hidden="true"
            />
            {/* Background Graphic: Waiting Queue Step Sequence */}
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
                  waitingPatients.length > 0
                    ? 'bg-amber-100/80 text-amber-800 border-amber-200'
                    : 'bg-clinic-canvas text-clinic-muted border-slate-200'
                }`}
              >
                <Clock className="w-5 h-5" />
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    waitingPatients.length > 0
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : 'bg-clinic-canvas text-clinic-muted border-slate-200'
                  }`}
                >
                  <span>{waitingPatients.length > 0 ? `${waitingPatients.length} Waiting` : 'Clear'}</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-amber-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
            </div>

            <div className="relative z-10 mt-4">
              {waitingPatients.length > 0 ? (
                <>
                  <div className="text-lg sm:text-xl font-extrabold tracking-tight text-clinic-ink truncate">
                    {waitingPatients[0].patientName}
                  </div>
                  <p className="text-xs font-bold text-amber-900 mt-1 truncate">
                    Next Up · {waitingPatients[0].serviceName}
                  </p>
                  <p className="text-[11px] text-clinic-muted mt-1.5">
                    {waitingPatients.length} patient{waitingPatients.length === 1 ? '' : 's'} checked in lounge
                  </p>
                </>
              ) : (
                <>
                  <div className="text-3xl font-black font-mono tracking-tight text-clinic-ink">
                    0 <span className="text-xs font-bold text-clinic-muted font-sans uppercase">In Lounge</span>
                  </div>
                  <p className="text-xs font-bold text-clinic-ink mt-1">
                    Next Up for Doctor
                  </p>
                  <p className="text-[11px] text-clinic-muted mt-1.5">
                    No patients currently waiting
                  </p>
                </>
              )}
            </div>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Reception / Owner KPI 1: Today's Schedule (White + Radial Schedule Gauge Watermark) */}
          {(() => {
            const totalScheduled = safeAppointments.length;
            const doneCount = completedPatients.length;
            const remainingCount = Math.max(0, totalScheduled - doneCount);
            const progressPct = totalScheduled > 0 ? Math.round((doneCount / totalScheduled) * 100) : 0;
            return (
              <button
                type="button"
                onClick={() => setFilterTab('all')}
                style={{ '--kpi-idx': 0 } as React.CSSProperties}
                className={`kpi-card-animate text-left bg-white rounded-2xl border p-5 shadow-[0_1px_2px_rgba(26,79,158,0.04),0_8px_20px_-8px_rgba(26,79,158,0.06)] group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinic-forest ${
                  filterTab === 'all'
                    ? 'border-clinic-forest ring-2 ring-clinic-forest/15'
                    : 'border-slate-200/90 hover:border-clinic-forest/35'
                }`}
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-clinic-forest" aria-hidden="true" />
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
                  <div className="w-10 h-10 rounded-xl bg-clinic-wash text-clinic-forest flex items-center justify-center border border-clinic-forest/10 transition-transform group-hover:scale-105">
                    <Calendar className="w-5 h-5 stroke-[2.2]" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {onlinePatients.length > 0 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-clinic-wash text-clinic-forest border border-clinic-forest/15">
                        <Globe className="w-2.5 h-2.5 text-clinic-emerald" />
                        <span>+{onlinePatients.length} Online</span>
                      </span>
                    )}
                    <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-clinic-forest group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                </div>

                <div className="relative z-10 mt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="text-3xl font-black font-mono tracking-tight text-clinic-ink">
                      {totalScheduled}
                    </div>
                    <span className="text-[11px] font-mono font-bold text-clinic-emerald">
                      {progressPct}% done
                    </span>
                  </div>
                  <p className="text-xs font-bold text-clinic-ink mt-1">
                    Scheduled Appointments
                  </p>
                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-clinic-forest transition-all duration-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-clinic-muted mt-1.5">
                    {doneCount} completed · {remainingCount} remaining
                  </p>
                </div>
              </button>
            );
          })()}

          {/* Reception / Owner KPI 2: Live Clinic Flow (Rising Dotted-Area Sparkline) */}
          <button
            type="button"
            onClick={() => setFilterTab('in_chair')}
            style={{ '--kpi-idx': 1 } as React.CSSProperties}
            className={`kpi-card-animate text-left bg-white rounded-2xl border p-5 shadow-[0_1px_2px_rgba(26,79,158,0.04),0_8px_20px_-8px_rgba(26,79,158,0.06)] group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinic-forest ${
              filterTab === 'in_chair'
                ? 'border-clinic-forest ring-2 ring-clinic-forest/15'
                : 'border-slate-200/90 hover:border-clinic-forest/35'
            }`}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-clinic-lime" aria-hidden="true" />
            <svg
              aria-hidden="true"
              viewBox="0 0 280 90"
              preserveAspectRatio="none"
              className="absolute inset-x-0 bottom-0 w-full h-24 pointer-events-none"
            >
              <defs>
                <linearGradient id="kpi-rec-flow-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--clinic-secondary)" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="var(--clinic-lime)" stopOpacity="0.03" />
                </linearGradient>
                <pattern id="kpi-rec-flow-dots" width="8" height="8" patternUnits="userSpaceOnUse">
                  <circle cx="2.5" cy="2.5" r="1.15" fill="var(--clinic-secondary)" fillOpacity="0.22" />
                </pattern>
              </defs>
              <path
                d="M0 86 C 85 84, 145 72, 198 46 C 232 30, 254 24, 270 24 L 280 24 L 280 90 L 0 90 Z"
                fill="url(#kpi-rec-flow-grad)"
              />
              <path
                d="M0 86 C 85 84, 145 72, 198 46 C 232 30, 254 24, 270 24 L 280 24 L 280 90 L 0 90 Z"
                fill="url(#kpi-rec-flow-dots)"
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
              <div className="w-10 h-10 rounded-xl bg-clinic-wash text-clinic-forest flex items-center justify-center border border-clinic-forest/10 transition-transform group-hover:scale-105">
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
              <div className="text-3xl font-black font-mono tracking-tight text-clinic-ink">
                {inClinicNowCount}{' '}
                <span className="text-xs font-bold text-clinic-muted font-sans uppercase">Active</span>
              </div>
              <p className="text-xs font-bold text-clinic-ink mt-1">
                Patients Inside Clinic
              </p>
              <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold">
                <span className="px-2 py-0.5 rounded-md bg-clinic-forest text-clinic-lime font-mono">
                  {inChairPatients.length} In Chair
                </span>
                <span className="px-2 py-0.5 rounded-md bg-clinic-canvas text-clinic-muted border border-slate-200 font-mono">
                  {waitingPatients.length} Lounge
                </span>
              </div>
            </div>
          </button>

          {/* Reception / Owner KPI 3: Collected Today (Segmented Fiscal Meter) */}
          {(() => {
            const txCount = (store.ledger || []).length;
            const filledSegs = Math.min(8, Math.max(1, txCount));
            return (
              <button
                type="button"
                onClick={() => router.push('/payments')}
                style={{ '--kpi-idx': 2 } as React.CSSProperties}
                className="kpi-card-animate text-left bg-white rounded-2xl border border-slate-200/90 hover:border-clinic-forest/35 p-5 shadow-[0_1px_2px_rgba(26,79,158,0.04),0_8px_20px_-8px_rgba(26,79,158,0.06)] group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinic-forest"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-clinic-emerald" aria-hidden="true" />
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-clinic-wash text-clinic-emerald flex items-center justify-center border border-clinic-emerald/15 transition-transform group-hover:scale-105">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-clinic-wash text-clinic-forest border border-clinic-forest/15">
                      <ShieldCheck className="w-3 h-3 text-clinic-emerald" />
                      <span>Reconciled</span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-clinic-forest group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-clinic-ink">
                    {todayCollectedETB.toLocaleString()}{' '}
                    <span className="text-xs font-bold text-clinic-muted font-sans">ETB</span>
                  </div>
                  <p className="text-xs font-bold text-clinic-ink mt-1">
                    Collected Today
                  </p>
                  <div className="mt-2.5 flex items-center gap-1" aria-hidden="true">
                    {Array.from({ length: 8 }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          idx < filledSegs ? 'bg-clinic-forest' : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-clinic-muted mt-1.5">
                    {txCount} MoR transactions recorded
                  </p>
                </div>
              </button>
            );
          })()}

          {/* Reception / Owner KPI 4: Overdue Balances (Settlement Ledger Watermark) */}
          <button
            type="button"
            onClick={() => router.push('/invoices')}
            style={{ '--kpi-idx': 3 } as React.CSSProperties}
            className={`kpi-card-animate text-left rounded-2xl border p-5 shadow-[0_1px_2px_rgba(26,79,158,0.04),0_8px_20px_-8px_rgba(26,79,158,0.06)] group relative overflow-clip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinic-forest ${
              overdueCount > 0
                ? 'bg-gradient-to-br from-white to-rose-50/40 border-rose-200/90 hover:border-rose-300'
                : 'bg-white border-slate-200/90 hover:border-clinic-forest/35'
            }`}
          >
            <div
              className={`absolute inset-x-0 top-0 h-1 ${overdueCount > 0 ? 'bg-rose-500' : 'bg-clinic-emerald'}`}
              aria-hidden="true"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 130 100"
              className="absolute right-0 bottom-0 w-32 h-24 pointer-events-none opacity-[0.11] group-hover:opacity-[0.17] transition-opacity"
            >
              <rect x="34" y="56" width="12" height="32" rx="3" fill={overdueCount > 0 ? '#E11D48' : 'var(--clinic-secondary)'} />
              <rect x="54" y="42" width="12" height="46" rx="3" fill={overdueCount > 0 ? '#E11D48' : 'var(--clinic-secondary)'} />
              <rect x="74" y="28" width="12" height="60" rx="3" fill={overdueCount > 0 ? '#BE123C' : 'var(--clinic-forest)'} />
              <circle cx="104" cy="36" r="13" fill="none" stroke={overdueCount > 0 ? '#BE123C' : 'var(--clinic-secondary)'} strokeWidth="2.5" />
              <path d="M104 29 V37 M104 41 V42" stroke={overdueCount > 0 ? '#BE123C' : 'var(--clinic-secondary)'} strokeWidth="2.5" strokeLinecap="round" />
            </svg>

            <div className="relative z-10 flex items-center justify-between">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-transform group-hover:scale-105 ${
                  overdueCount > 0
                    ? 'bg-rose-50 text-rose-600 border-rose-200'
                    : 'bg-clinic-wash text-clinic-emerald border-clinic-emerald/15'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    overdueCount > 0
                      ? 'bg-rose-100 text-rose-800 border-rose-300'
                      : 'bg-clinic-wash text-clinic-forest border-clinic-forest/15'
                  }`}
                >
                  <span>{overdueCount > 0 ? 'Action Due' : 'Settled'}</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-rose-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
            </div>

            <div className="relative z-10 mt-4">
              <div className={`text-2xl sm:text-3xl font-black font-mono tracking-tight ${overdueCount > 0 ? 'text-rose-950' : 'text-clinic-ink'}`}>
                {overdueBalanceETB.toLocaleString()}{' '}
                <span className={`text-xs font-bold font-sans ${overdueCount > 0 ? 'text-rose-700' : 'text-clinic-muted'}`}>ETB</span>
              </div>
              <p className={`text-xs font-bold mt-1 ${overdueCount > 0 ? 'text-rose-900' : 'text-clinic-ink'}`}>
                Overdue Balances ({overdueCount})
              </p>
              <p className={`text-[11px] mt-1.5 ${overdueCount > 0 ? 'text-rose-600' : 'text-clinic-muted'}`}>
                {overdueCount > 0 ? `${overdueCount} patient(s) pending invoice settlement` : 'All patient balances settled'}
              </p>
            </div>
          </button>
        </div>
      )}

        </>
      )}

      {/* 2B. DOCTOR SESSION QUEUES (Waiting for Payment / Resume / Referrals) */}
      {/* ------------------------------------------------------------------- */}
      {isDoctor && (
        <DoctorSessionQueues
          appointments={allAppointments}
          activeDoctorId={activeDoctor?.id || 'doc-senait'}
          activeDoctorName={activeDoctor?.name || 'Dr. Senait Tadesse'}
          isOwner={isOwner}
          onResumeSuccess={(aptId) => router.push(`/patients?patientId=${encodeURIComponent(aptId)}&tab=clinical`)}
          onAcceptReferralSuccess={(aptId) => router.push(`/patients?patientId=${encodeURIComponent(aptId)}&tab=clinical`)}
          onOpenPatient={(aptId) => router.push(`/patients?patientId=${encodeURIComponent(aptId)}`)}
        />
      )}

      {/* ------------------------------------------------------------------- */}
      {/* 3. SHOWCASE: Quixotic / Monetra Flow for Doctor OR Visual Floor for Reception */}
      {/* ------------------------------------------------------------------- */}
      {isDoctor ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left (7 Cols): Patient Visits & Operatory Capacity Interactive Clinical Chart */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs flex flex-col justify-between relative overflow-hidden group">
            {/* Header: Title, Live Stats, and Interactive Toggles */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-clinic-wash border border-clinic-forest/20 flex items-center justify-center text-clinic-emerald shrink-0">
                    <BarChart2 className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    {chartTimeframe === 'week' ? "DR. SENAIT'S VISITS & OPERATORY LOAD" : 'MONTHLY CLINICAL VOLUME (DR. SENAIT)'}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-clinic-wash text-clinic-forest border border-clinic-forest/20">
                    {chartTimeframe === 'week' ? `${weeklyChartData.reduce((s, d) => s + d.count, 0)} Visits` : '105 Visits'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {chartTimeframe === 'week'
                    ? 'Dr. Senait Tadesse · 18 scheduled visits · 94% on-time turnaround'
                    : '105 clinical encounters · Operatory 1'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {/* Metric Selector: Visits vs Capacity */}
                <div className="flex items-center bg-slate-100 p-0.5 rounded-xl text-[10px] font-semibold border border-slate-200/60">
                  <button
                    type="button"
                    onClick={() => setChartMetric('visits')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      chartMetric === 'visits'
                        ? 'bg-white text-slate-900 shadow-2xs font-bold'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Visits
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMetric('capacity')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      chartMetric === 'capacity'
                        ? 'bg-white text-slate-900 shadow-2xs font-bold'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Capacity %
                  </button>
                </div>

                {/* Timeframe Selector: This Week vs Monthly */}
                <div className="flex items-center bg-slate-100 p-0.5 rounded-xl text-[10px] font-semibold border border-slate-200/60">
                  <button
                    type="button"
                    onClick={() => {
                      setChartTimeframe('week');
                      setSelectedBarIndex(2);
                    }}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      chartTimeframe === 'week'
                        ? 'bg-white text-slate-900 shadow-2xs font-bold'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    This Week
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChartTimeframe('month');
                      setSelectedBarIndex(3);
                    }}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      chartTimeframe === 'month'
                        ? 'bg-white text-slate-900 shadow-2xs font-bold'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Monthly
                  </button>
                </div>

                <Link
                  href="/schedule"
                  className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-clinic-forest hover:border-clinic-emerald/30 transition-colors"
                  title="Open Full Operatory Timeline"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Interactive Clinical Chart Area with Guidelines & Precision Columns */}
            <div className="pt-7 pb-2 relative">
              {/* Subtle Horizontal Reference Guidelines */}
              <div className="absolute inset-x-2 sm:inset-x-4 top-8 bottom-8 flex flex-col justify-between pointer-events-none select-none">
                <div className="border-t border-dashed border-slate-100 flex items-center justify-between text-[9px] font-mono text-slate-300">
                  <span>{chartMetric === 'visits' ? (chartTimeframe === 'week' ? '7 visits' : '32 visits') : '100%'}</span>
                  <span className="text-[8px] uppercase tracking-wider text-slate-300">Peak Capacity</span>
                </div>
                <div className="border-t border-dashed border-slate-100 flex items-center justify-between text-[9px] font-mono text-slate-300">
                  <span>{chartMetric === 'visits' ? (chartTimeframe === 'week' ? '5 visits' : '24 visits') : '75%'}</span>
                  <span className="text-[8px] uppercase tracking-wider text-slate-300">Optimal Load</span>
                </div>
                <div className="border-t border-dashed border-slate-100 flex items-center justify-between text-[9px] font-mono text-slate-300">
                  <span>{chartMetric === 'visits' ? (chartTimeframe === 'week' ? '3 visits' : '16 visits') : '50%'}</span>
                </div>
                <div className="border-t border-dashed border-slate-100 flex items-center justify-between text-[9px] font-mono text-slate-300">
                  <span>{chartMetric === 'visits' ? (chartTimeframe === 'week' ? '1 visit' : '8 visits') : '25%'}</span>
                </div>
              </div>

              {/* Interactive Bar Columns */}
              <div className="relative flex items-end justify-between gap-2 sm:gap-4 h-40 px-2 sm:px-6 z-10">
                {currentChartItems.map((item, idx) => {
                  const isActive = activeBarIndex === idx;
                  const isSelected = selectedBarIndex === idx;
                  const val = chartMetric === 'visits' ? item.count : item.capacity;
                  const barHeightPct = Math.min(100, Math.max(16, Math.round((val / maxChartValue) * 100)));

                  return (
                    <div
                      key={item.day}
                      onClick={() => setSelectedBarIndex(idx)}
                      onMouseEnter={() => setHoveredBarIndex(idx)}
                      onMouseLeave={() => setHoveredBarIndex(null)}
                      className="flex-1 flex flex-col items-center gap-2 h-full justify-end group relative cursor-pointer"
                    >
                      {/* Interactive Floating Tooltip Pill (No money, clinical status only) */}
                      {isActive && (
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-clinic-forest text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-lg whitespace-nowrap flex items-center gap-1.5 z-20 pointer-events-none animate-fade-in border border-slate-800">
                          {item.isToday && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
                          <span>
                            {item.day}: {chartMetric === 'visits' ? `${item.count} Patients` : `${item.capacity}% Chair Load`}
                          </span>
                          <span className="text-slate-400 font-mono">({item.focus})</span>
                          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-clinic-forest rotate-45" />
                        </div>
                      )}

                      {/* Bar Track Channel */}
                      <div
                        className={`w-full max-w-[38px] sm:max-w-[44px] rounded-t-xl h-full flex items-end p-1 transition-all border ${
                          isSelected
                            ? 'bg-clinic-wash/70 border-clinic-emerald/30'
                            : 'bg-slate-100/80 border-slate-200/60 group-hover:bg-slate-200/60 group-hover:border-slate-300'
                        }`}
                      >
                        <div
                          style={{ height: `${barHeightPct}%` }}
                          className={`w-full rounded-t-lg transition-all duration-300 ${
                            item.isToday || isSelected
                              ? 'bg-gradient-to-t from-clinic-forestHover via-clinic-forest to-clinic-forest shadow-md shadow-clinic-forest/25'
                              : 'bg-slate-300 group-hover:bg-clinic-forestHover/80'
                          }`}
                        />
                      </div>

                      {/* Day Label */}
                      <div className="flex flex-col items-center mt-1">
                        <span
                          className={`text-[11px] font-mono transition-colors ${
                            item.isToday
                              ? 'font-bold text-clinic-emerald'
                              : isSelected
                              ? 'font-bold text-slate-800'
                              : 'text-slate-400 group-hover:text-slate-700'
                          }`}
                        >
                          {item.day}
                        </span>
                        {item.isToday && (
                          <span className="w-1 h-1 rounded-full bg-clinic-forest mt-0.5" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Day Inspection Strip (Clinical details only, no money) */}
            <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-50/60 -mx-6 -mb-6 px-6 py-3.5 rounded-b-3xl">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-clinic-forest ring-4 ring-clinic-forest/10" />
                <span className="font-bold text-slate-900">{activeBarData.dateStr}</span>
                {activeBarData.isToday && (
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    TODAY
                  </span>
                )}
                <span className="text-slate-300">·</span>
                <span className="text-slate-600 font-medium">Dr. Senait Tadesse</span>
                <span className="text-slate-300">·</span>
                <span className="text-[11px] font-mono text-slate-500">{activeBarData.shift}</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[11px] text-slate-500 font-mono">
                  <strong className="text-slate-800 font-bold">{activeBarData.count}</strong> visits ({activeBarData.capacity}% load)
                </span>
                <span className="text-slate-300">·</span>
                <span className="text-[11px] font-semibold text-clinic-forest">{activeBarData.focus}</span>
                <span className="text-slate-300">·</span>
                <Link
                  href="/schedule"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-clinic-emerald hover:text-clinic-forest transition-colors"
                >
                  Schedule <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right (5 Cols): Active Patient In Chair (Mint/Sage clinical card with distinct double borders & dynamic states) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-clinic-wash via-brand-surface to-clinic-wash text-slate-900 rounded-3xl p-6 shadow-xs border-2 border-trim-400/80 ring-1 ring-trim-500/20 flex flex-col justify-between relative overflow-hidden group">
            {/* Geometric Star Motif Watermark (Matching reference image) */}
            <div className="absolute -right-6 -top-6 w-44 h-44 pointer-events-none text-clinic-emerald/15 select-none">
              <svg viewBox="0 0 200 200" fill="currentColor" className="w-full h-full">
                <path d="M100 0 C100 55, 145 100, 200 100 C145 100, 100 145, 100 200 C100 145, 55 100, 0 100 C55 100, 100 55, 100 0 Z" />
              </svg>
            </div>

            <div>
              {/* Top Tag Row (Matching reference pill layout) */}
              <div className="flex items-center justify-between relative z-10">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-mono font-bold bg-clinic-forest text-white shadow-2xs">
                  {chair1Apt ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-trim-400 animate-pulse" />
                      <span>IN TREATMENT</span>
                    </>
                  ) : pendingChair1Req ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                      <span>INCOMING REQUEST</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 rounded-full bg-trim-500" />
                      <span>READY FOR PATIENT</span>
                    </>
                  )}
                </span>

                {chair1Apt ? (
                  <span className="text-[11px] font-mono text-trim-900 bg-white/90 border border-trim-300/80 px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1 shadow-2xs">
                    <Clock className="w-3 h-3 text-clinic-emerald" />
                    <span>20m in chair</span>
                  </span>
                ) : pendingChair1Req ? (
                  <span className="text-[11px] font-mono text-amber-900 bg-amber-100/90 border border-amber-300 px-2.5 py-0.5 rounded-full font-bold shadow-2xs">
                    Action Needed
                  </span>
                ) : (
                  <span className="text-[11px] font-mono text-trim-900 bg-white/90 border border-trim-300/80 px-2.5 py-0.5 rounded-full font-semibold shadow-2xs">
                    {waitingPatients.length > 0 ? `${waitingPatients.length} in Lounge` : 'Lounge Clear'}
                  </span>
                )}
              </div>

              {/* Dynamic Content */}
              {chair1Apt ? (
                <div className="mt-4 space-y-3 relative z-10">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-trim-800">
                      Current Operatory Patient
                    </p>
                    <h4 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
                      {chair1Apt.patientName}
                    </h4>
                    <span className="inline-flex items-center gap-1 mt-1.5 text-xs font-bold text-trim-900 bg-trim-200/60 px-2.5 py-0.5 rounded-full border border-trim-300 max-w-full truncate">
                      {(() => {
                        const raw = chair1Apt.serviceName || '';
                        const parts = raw.split(' · ').map((s) => s.trim()).filter(Boolean);
                        return parts.length > 1 ? `${parts[0]} (+${parts.length - 1} more)` : raw;
                      })()}
                    </span>
                  </div>

                  {/* Two Rounded Sub-Cards (Dalibox Points & Voucher Style from Reference) */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div className="bg-white/90 border border-trim-300/80 rounded-2xl p-3 shadow-2xs">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                        MRN / Card No
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-900 mt-0.5 block truncate">
                        {chair1Apt.patientChart?.cardNo || chair1Apt.patientChart?.medicalRecordNumber || 'BDS-00041'}
                      </span>
                    </div>
                    <div className="bg-white/90 border border-trim-300/80 rounded-2xl p-3 shadow-2xs">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                        Phone / Contact
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-900 mt-0.5 block truncate">
                        {chair1Apt.patientPhone || '+251 91 122 3344'}
                      </span>
                    </div>
                  </div>
                </div>
              ) : pendingChair1Req ? (
                <div className="mt-4 space-y-3 relative z-10">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                      Reception Dispatch
                    </p>
                    <h4 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
                      {pendingChair1Req.patientName}
                    </h4>
                    <span className="inline-flex items-center gap-1 mt-1.5 text-xs font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                      {pendingChair1Req.serviceName}
                    </span>
                  </div>

                  {/* Two Rounded Sub-Cards */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div className="bg-white/90 border border-trim-300/80 rounded-2xl p-3 shadow-2xs">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                        Dispatched By
                      </span>
                      <span className="text-xs font-bold text-slate-900 mt-0.5 block truncate">
                        {pendingChair1Req.requestedBy || 'Helen (Reception)'}
                      </span>
                    </div>
                    <div className="bg-white/90 border border-trim-300/80 rounded-2xl p-3 shadow-2xs">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                        Status
                      </span>
                      <span className="text-xs font-bold text-amber-700 mt-0.5 block truncate">
                        Waiting
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-3 relative z-10">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-trim-800">
                      Operatory 1 Status
                    </p>
                    <h4 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
                      Waiting for Next Patient
                    </h4>
                    <p className="text-xs text-slate-700 mt-1">
                      {waitingPatients.length > 0
                        ? `Next in line from reception: ${waitingPatients[0].patientName} (${waitingPatients[0].serviceName})`
                        : 'All checked-in patients treated. Lounge is currently clear.'}
                    </p>
                  </div>

                  {/* Two Rounded Sub-Cards (Reference Style) */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div className="bg-white/90 border border-trim-300/80 rounded-2xl p-3 shadow-2xs">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                        Next in Lounge
                      </span>
                      <span className="text-xs font-bold text-slate-900 mt-0.5 block truncate">
                        {waitingPatients.length > 0 ? waitingPatients[0].patientName : 'None Waiting'}
                      </span>
                    </div>
                    <div className="bg-white/90 border border-trim-300/80 rounded-2xl p-3 shadow-2xs">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                        Lounge Queue
                      </span>
                      <span className="text-xs font-mono font-bold text-trim-800 mt-0.5 block">
                        {waitingPatients.length > 0 ? `${waitingPatients.length} Waiting` : 'Empty'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Actions for Chair 1 */}
            <div className="mt-5 pt-4 border-t border-trim-300/80 flex flex-col gap-2.5 relative z-10">
              {chair1Apt ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (isDoctor) {
                        router.push(`/patients?patientId=${chair1Apt.id}`);
                      } else {
                        sinnaStore.openPatientDrawer(chair1Apt.id);
                      }
                    }}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-clinic-forest hover:bg-clinic-forestHover transition-colors text-center shadow-xs flex items-center justify-center gap-2 active:scale-98"
                  >
                    <User className="w-3.5 h-3.5 text-white" />
                    <span>Clinical Profile &amp; Chart</span>
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isOwner}
                      onClick={() => {
                        if (isOwner) return;
                        const plan = store.treatmentPlans?.find(
                          (p) => p.patientId === chair1Apt.id || p.patientName.toLowerCase() === chair1Apt.patientName.toLowerCase()
                        );
                        const procs = plan?.procedures?.length
                          ? plan.procedures.map((p) => ({
                              id: p.id,
                              name: p.name,
                              category: p.category,
                              toothNumber: p.toothNumber,
                              feeETB: p.feeETB,
                              source: 'plan' as const,
                            }))
                          : [
                              {
                                id: chair1Apt.serviceId || `srv-${chair1Apt.id}`,
                                name: chair1Apt.serviceName || 'Clinical Treatment',
                                feeETB: chair1Apt.totalDueETB || 0,
                                source: 'service' as const,
                              },
                            ];
                        const totalFee = procs.reduce((s, p) => s + (p.feeETB || 0), 0) || chair1Apt.totalDueETB || 0;
                        sinnaStore.sendToReceptionForPayment(chair1Apt.id, {
                          selectedProcedures: procs,
                          totalAmountETB: totalFee,
                          doctorId: activeDoctor?.id || chair1Apt.doctorId || 'doc-senait',
                          doctorName: activeDoctor?.name || chair1Apt.doctorName || 'Dr. Senait Tadesse',
                        });
                      }}
                      className={`py-2 px-2.5 rounded-xl text-[11px] font-bold transition-colors flex items-center justify-center gap-1.5 border shadow-2xs ${
                        isOwner
                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                          : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300 active:scale-98'
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>Send to Reception</span>
                    </button>
                    <button
                      type="button"
                      disabled={isOwner}
                      onClick={() => {
                        if (!isOwner) setReferralTargetApt(chair1Apt);
                      }}
                      className={`py-2 px-2.5 rounded-xl text-[11px] font-bold transition-colors flex items-center justify-center gap-1.5 border shadow-2xs ${
                        isOwner
                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                          : 'bg-clinic-wash hover:bg-clinic-lime/25 text-clinic-forest border-clinic-forest/20 active:scale-98'
                      }`}
                    >
                      <Send className="w-3.5 h-3.5 text-clinic-emerald shrink-0" />
                      <span>Send To</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={isOwner}
                    onClick={() => {
                      if (isOwner) {
                        sinnaStore.toastInfo('Owner Oversight Mode', 'Encounter completion is managed by Dr. Senait Tadesse.');
                        return;
                      }
                      handleFinishTreatment(chair1Apt.chairNumber || activeDocChairNumber, chair1Apt.id);
                    }}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-colors text-center flex items-center justify-center gap-2 shadow-2xs whitespace-nowrap ${
                      isOwner
                        ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                        : 'text-clinic-ink hover:bg-trim-100 bg-white border border-trim-300 active:scale-98'
                    }`}
                  >
                    <CheckCircle2 className={`w-4 h-4 shrink-0 ${isOwner ? 'text-slate-400' : 'text-clinic-emerald'}`} />
                    <span>{isOwner ? 'Complete (Doctor Only)' : 'Complete · Send to Cashier'}</span>
                  </button>
                </>
              ) : pendingChair1Req ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isOwner}
                    onClick={() => {
                      if (isOwner) return;
                      sinnaStore.acceptSeatingRequest();
                    }}
                    className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-colors text-center shadow-xs flex items-center justify-center gap-2 whitespace-nowrap ${
                      isOwner
                        ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                        : 'text-white bg-clinic-emerald hover:bg-clinic-forestHover active:scale-98'
                    }`}
                  >
                    <Check className="w-4 h-4 shrink-0" />
                    <span>{isOwner ? 'Accept (Locked)' : 'Seat Chair 1'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isOwner}
                    onClick={() => {
                      if (isOwner) return;
                      sinnaStore.declineSeatingRequest();
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors text-center shadow-2xs border whitespace-nowrap ${
                      isOwner
                        ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                        : 'text-slate-700 bg-white hover:bg-slate-100 border-slate-200 active:scale-98'
                    }`}
                  >
                    Decline
                  </button>
                </div>
              ) : waitingPatients.length > 0 ? (
                <button
                  type="button"
                  disabled={isOwner}
                  onClick={() => {
                    if (isOwner) {
                      sinnaStore.toastInfo('Owner Oversight Mode', 'Operatory seating is managed by Reception & Doctor.');
                      return;
                    }
                    sinnaStore.assignPatientToChair(waitingPatients[0].id, 1);
                  }}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-colors text-center shadow-xs flex items-center justify-center gap-2 whitespace-nowrap ${
                    isOwner
                      ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                      : 'text-white bg-clinic-forest hover:bg-clinic-forestHover active:scale-98'
                  }`}
                >
                  <Armchair className="w-3.5 h-3.5 text-trim-400 shrink-0" />
                  <span className="truncate">
                    {isOwner
                      ? 'Chair 1 Seating (Locked)'
                      : `Seat ${waitingPatients[0].patientName.split(' ')[0]} · Chair 1`}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => router.push('/schedule')}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 transition-colors text-center shadow-xs"
                >
                  View Schedule &amp; Appointments
                </button>
              )}

              {/* Upcoming in Queue (Monetra / Quixotic Avatar Stack) */}
              <div className="pt-2 border-t border-trim-300/60 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block">
                    Next in Lounge
                  </span>
                  <span className="text-[11px] text-slate-800 font-medium">
                    {waitingPatients.length > 0 ? `${waitingPatients.length} awaiting treatment` : 'Lounge empty'}
                  </span>
                </div>

                <div className="flex items-center -space-x-2">
                  {waitingPatients.slice(0, 3).map((wp) => (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => {
                        if (isDoctor) {
                          router.push(`/patients?patientId=${wp.id}`);
                        } else {
                          sinnaStore.openPatientDrawer(wp.id);
                        }
                      }}
                      className="w-7 h-7 rounded-full bg-white border-2 border-trim-300 text-[10px] font-bold text-slate-700 flex items-center justify-center hover:scale-110 hover:border-clinic-emerald hover:z-10 transition-all shadow-xs cursor-pointer"
                      title={`Open profile: ${wp.patientName}`}
                    >
                      {wp.patientName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                    </button>
                  ))}
                  {waitingPatients.length > 3 && (
                    <div className="w-7 h-7 rounded-full bg-clinic-forest border-2 border-white text-[9px] font-black text-white flex items-center justify-center shadow-xs">
                      +{waitingPatients.length - 3}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <VisualClinicFloor
          onOpenPatientChart={(aptId) =>
            isDoctor ? router.push(`/patients?patientId=${aptId}`) : sinnaStore.openPatientDrawer(aptId)
          }
        />
      )}

      {/* ------------------------------------------------------------------- */}
      {!isDoctor && !isOwner ? (
        <ReceptionSchedule
          now={now}
          appointments={safeAppointments}
          onlinePatients={onlinePatients}
          plans={store.treatmentPlans || []}
          busyChairs={[isChair1Busy, isChair2Busy]}
        />
      ) : (
      <div className="staff-list overflow-hidden">
        {/* Table Header: TODAY + Search + Open Schedule */}
        <div className="staff-list-heading">
          <div className="flex items-center gap-3">
            <ListIcon kind="appointments" />
            <div>
              <div className="flex-wrap flex items-center gap-2">
                <h2>
                  Today&apos;s operatory schedule
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-slate-100 text-slate-700 border border-slate-200">
                  {safeAppointments.length} Booked
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {completedPatients.length} completed · {inChairPatients.length} in operatory · {waitingPatients.length} in lounge
              </p>
            </div>
          </div>

          <div className="w-full flex-wrap sm:w-auto flex items-center gap-2.5">
            {/* Table Quick Search */}
            <div className="min-w-0 flex-1 relative w-44 sm:w-60">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter patient, MRN, phone..."
                className="staff-search w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-clinic-forest/20 focus:border-clinic-forest placeholder:text-slate-400 transition-all"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs"
                >
                  ×
                </button>
              )}
            </div>

            <Link
              href="/schedule"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors shrink-0"
            >
              <span>Open schedule</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
          </div>
        </div>

        {/* Filter Tabs Bar (All, In Chair, Waiting, Completed, Online) */}
        <ListSummary
          kind="appointments"
          label="Completed visits"
          count={completedPatients.length}
          total={safeAppointments.length}
          detail="Online bookings"
          value={onlinePatients.length}
        />
        <div className="staff-tabs border-b border-slate-100 px-4 pb-4 sm:px-6">
          <button
            aria-pressed={filterTab === 'all'}
            type="button"
            onClick={() => setFilterTab('all')}
            className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              filterTab === 'all'
                ? 'bg-clinic-forest text-white shadow-2xs font-bold'
                : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80'
            }`}
          >
            All ({safeAppointments.length})
          </button>

          <button
            aria-pressed={filterTab === 'in_chair'}
            type="button"
            onClick={() => setFilterTab('in_chair')}
            className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              filterTab === 'in_chair'
                ? 'bg-clinic-forest text-white shadow-2xs font-bold'
                : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${filterTab === 'in_chair' ? 'bg-white' : 'bg-clinic-forest'}`} />
            <span>In Operatory ({inChairPatients.length})</span>
          </button>

          <button
            aria-pressed={filterTab === 'waiting'}
            type="button"
            onClick={() => setFilterTab('waiting')}
            className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              filterTab === 'waiting'
                ? 'bg-amber-600 text-white shadow-2xs font-bold'
                : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${filterTab === 'waiting' ? 'bg-white' : 'bg-amber-500'}`} />
            <span>Waiting ({waitingPatients.length})</span>
          </button>

          <button
            aria-pressed={filterTab === 'completed'}
            type="button"
            onClick={() => setFilterTab('completed')}
            className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              filterTab === 'completed'
                ? 'bg-clinic-forest text-white shadow-2xs font-bold'
                : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${filterTab === 'completed' ? 'bg-white' : 'bg-clinic-emerald'}`} />
            <span>Completed ({completedPatients.length})</span>
          </button>

          <button
            aria-pressed={filterTab === 'online'}
            type="button"
            onClick={() => setFilterTab('online')}
            className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              filterTab === 'online'
                ? 'bg-clinic-forest text-white shadow-2xs font-bold'
                : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80'
            }`}
          >
            <OnlineBookingBadge filter />
            <span>({onlinePatients.length})</span>
          </button>
        </div>

        {/* Structured Column Headers (Visible on md+ screens) */}
        <div className="staff-columns hidden xl:grid grid-cols-12 gap-3 px-6 py-2.5 bg-slate-100/70 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 select-none">
          <div className="col-span-2">TIME &amp; OPERATORY</div>
          <div className="col-span-3">PATIENT &amp; CONTACT</div>
          <div className="col-span-3">PROCEDURE &amp; CLINICIAN</div>
          <div className="col-span-2">STATUS &amp; BILLING</div>
          <div className="col-span-2 text-right">{isDoctor ? '' : 'OPERATORY ACTION'}</div>
        </div>

        {/* Appointment Rows List */}
        <div className="staff-rows divide-y divide-slate-100">
          {filteredAppointments.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-1">
              <CheckCircle2 className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p className="text-xs font-semibold text-slate-600">No appointments found matching this filter</p>
              <p className="text-[11px] text-slate-400">Try changing the filter tab or clear your search term.</p>
            </div>
          ) : (
            filteredAppointments.map((apt) => {
              const isDoctorCancelled = apt.seatingStatus === 'cancelled_by_doctor';
              const isOnline = isOnlineBooking(apt);
              const assignedChair = (apt.doctorName && apt.doctorName.includes('Dawit')) || apt.chairNumber === 2 ? 2 : 1;
              const timeDisplay = apt.startsAt
                ? new Date(apt.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
                : '10:00';
              const initials = apt.patientName
                .split(' ')
                .map((n: string) => n[0])
                .join('')
                .substring(0, 2)
                .toUpperCase();
              const mrn =
                apt.patientChart?.cardNo ||
                apt.patientChart?.medicalRecordNumber ||
                (apt.id.startsWith('BDS-')
                  ? apt.id
                  : `BDS-${String(apt.id.replace(/\D/g, '') || '00041').padStart(5, '0')}`);

              // Dynamic Procedure, Amount Due, and Amount Paid Calculation
              const matchingPlan = store.treatmentPlans?.find(
                (p) =>
                  p.patientId === apt.id ||
                  (apt.patientChart?.cardNo && p.patientId === apt.patientChart.cardNo) ||
                  (p.patientName && p.patientName.toLowerCase() === apt.patientName.toLowerCase())
              );
              const planTotal =
                matchingPlan?.procedures?.reduce((sum, p) => sum + (p.feeETB || 0), 0) ||
                matchingPlan?.quoteAmountETB ||
                0;
              const totalDue = apt.totalDueETB > 0 ? apt.totalDueETB : (planTotal > 0 ? planTotal : 1500);
              const depositPaid = apt.depositPaidETB || 0;
              const balanceRemaining = Math.max(0, totalDue - depositPaid);
              const isSettled = apt.paymentStatus === 'fully_paid' || (depositPaid >= totalDue && depositPaid > 0);

              // Status left-border color classes from our established palette
              const borderLeftClass = isDoctorCancelled
                ? 'border-l-rose-500 bg-rose-50/30 hover:bg-rose-50/50'
                : apt.status === 'in_progress'
                ? 'border-l-clinic-forest bg-clinic-wash/15 hover:bg-clinic-wash/30'
                : apt.status === 'checked_in'
                ? 'border-l-amber-500 bg-amber-50/10 hover:bg-amber-50/25'
                : apt.status === 'completed'
                ? 'border-l-emerald-500 hover:bg-slate-50/80'
                : 'border-l-slate-300 hover:bg-slate-50/80';

              return (
                <div
                  key={apt.id}
                  onClick={() => {
                    if (isDoctor) {
                      router.push(`/patients?patientId=${encodeURIComponent(apt.id)}`);
                    } else {
                      sinnaStore.openPatientDrawer(apt.id);
                    }
                  }}
                  className={`staff-row px-4 sm:px-6 py-3.5 transition-all cursor-pointer group border-l-[4px] ${borderLeftClass}`}
                >
                  {/* Desktop 12-Column Grid Layout */}
                  <div className="hidden xl:grid grid-cols-12 gap-3 items-center">
                    {/* Col 1 (2 cols): TIME & OPERATORY */}
                    <div className="col-span-2 flex flex-col items-start gap-1">
                      <span className="px-2.5 py-1 text-xs font-bold font-mono text-slate-800 bg-white border border-slate-200/90 rounded-lg shadow-2xs group-hover:border-slate-300 transition-colors whitespace-nowrap">
                        {timeDisplay}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border whitespace-nowrap ${
                          assignedChair === 1
                            ? 'bg-clinic-wash text-clinic-forest border-clinic-forest/20'
                            : 'bg-clinic-wash text-clinic-forest border-clinic-forest/20'
                        }`}
                      >
                        Chair {assignedChair}
                      </span>
                    </div>

                    {/* Col 2 (3 cols): PATIENT & CONTACT */}
                    <div className="col-span-3 flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-700 shrink-0 group-hover:border-clinic-emerald/50 group-hover:text-clinic-forest transition-colors shadow-2xs">
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-slate-900 group-hover:text-clinic-forest transition-colors truncate">
                          {apt.patientName}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 whitespace-nowrap shrink-0">
                            <Phone className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                            <span>{apt.patientPhone || '+251 91 123 4567'}</span>
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200/80 whitespace-nowrap shrink-0">
                            {mrn}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Col 3 (3 cols): PROCEDURE & CLINICIAN */}
                    <div className="col-span-3 min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate" title={apt.serviceName}>
                        {(() => {
                          const raw = apt.serviceName || '';
                          const parts = raw.split(' · ').map((s) => s.trim()).filter(Boolean);
                          return parts.length > 1 ? `${parts[0]} (+${parts.length - 1} more)` : raw;
                        })()}
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="text-[11px] text-slate-400 truncate">
                          {apt.doctorName}
                        </span>
                        {isOnline && <OnlineBookingBadge />}
                      </div>
                    </div>

                    {/* Col 4 (2 cols): STATUS & BILLING (Dynamic Due & Paid Amounts) */}
                    <div className="col-span-2 flex flex-col items-start gap-1 min-w-0">
                      {isDoctorCancelled ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-300 shadow-2xs whitespace-nowrap shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse shrink-0" />
                          Cancelled · Waiting
                        </span>
                      ) : apt.status === 'waiting_for_payment' ? (
                        apt.treatmentSession?.status === 'payment_confirmed' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap border bg-emerald-50 text-emerald-800 border-emerald-300 shadow-2xs">
                            <CheckCircle2 className="w-3 h-3 text-clinic-emerald" />
                            <span>Paid · Ready to Resume</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap border bg-amber-50 text-amber-800 border-amber-300 shadow-2xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                            <span>Waiting for Payment</span>
                          </span>
                        )
                      ) : apt.treatmentSession?.status === 'referred' && apt.treatmentSession.referral?.status === 'pending' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap border bg-clinic-wash text-clinic-forest border-clinic-forest/20 shadow-2xs">
                          <Send className="w-3 h-3 text-clinic-emerald" />
                          <span>Referred</span>
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border ${
                            apt.status === 'in_progress'
                              ? 'bg-clinic-wash text-clinic-forest border-clinic-forest/20 shadow-2xs'
                              : apt.status === 'checked_in'
                              ? 'bg-amber-50 text-amber-800 border-amber-200 shadow-2xs'
                              : apt.status === 'completed'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {apt.status === 'in_progress' && (
                            <span className="w-1.5 h-1.5 rounded-full bg-clinic-lime ring-1 ring-clinic-forest/30 animate-pulse shrink-0" />
                          )}
                          {apt.status === 'checked_in' && (
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
                          )}
                          {apt.status === 'completed' && (
                            <CheckCircle2 className="w-3 h-3 text-clinic-emerald shrink-0" />
                          )}
                          <span>
                            {apt.status === 'in_progress'
                              ? 'In Operatory'
                              : apt.status === 'checked_in'
                              ? 'Waiting'
                              : apt.status === 'completed'
                              ? 'Completed'
                              : 'Confirmed'}
                          </span>
                        </span>
                      )}

                      {/* Dynamic Amount Due & Paid Breakdown */}
                      {isDoctor ? (
                        <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap">
                          {apt.serviceName.includes('Cleaning') ? 'Restorative Operatory' :
                           apt.serviceName.includes('Root') ? 'Endodontic Operatory' :
                           apt.serviceName.includes('Aesthetic') ? 'Cosmetic Operatory' :
                           'Clinical Operatory'}
                        </span>
                      ) : (
                        <div className="flex flex-col gap-0.5">
                          {isSettled ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-clinic-emerald bg-clinic-wash px-2 py-0.5 rounded border border-trim-200 whitespace-nowrap shrink-0">
                              <CheckCircle2 className="w-2.5 h-2.5 text-clinic-emerald shrink-0" />
                              <span>Settled · Paid {depositPaid.toLocaleString()} ETB</span>
                            </span>
                          ) : depositPaid > 0 ? (
                            <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-mono">
                              <span className="font-bold text-clinic-emerald bg-clinic-wash px-1.5 py-0.5 rounded border border-trim-200 whitespace-nowrap shrink-0">
                                Paid {depositPaid.toLocaleString()}
                              </span>
                              <span className="font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 whitespace-nowrap shrink-0">
                                Due {balanceRemaining.toLocaleString()} ETB
                              </span>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 whitespace-nowrap shrink-0">
                              <span>Due {totalDue.toLocaleString()} ETB</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Col 5 (2 cols): ACTIONS */}
                    <div
                      className="col-span-2 flex items-center justify-end gap-1.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {!isDoctor && (
                        <>
                          {(!apt.status || apt.status === 'confirmed' || apt.status === 'pending_hold') && (
                            <button
                              type="button"
                              disabled={isOwner}
                              onClick={() => {
                                if (isOwner) {
                                  sinnaStore.toastInfo('Owner Oversight Mode', 'Patient check-in is managed by Front Desk (Helen Tadesse).');
                                  return;
                                }
                                sinnaStore.checkInAppointment(apt.id);
                              }}
                              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-1.5 ml-auto whitespace-nowrap shrink-0 ${
                                isOwner
                                  ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                                  : 'text-white bg-clinic-forest hover:bg-clinic-forestHover active:scale-98'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span>{isOwner ? 'Check In (Locked)' : 'Check In'}</span>
                            </button>
                          )}

                          {apt.status === 'waiting_for_payment' && (
                            apt.treatmentSession?.status === 'payment_confirmed' ? (
                              <button
                                type="button"
                                disabled={isOwner}
                                onClick={() => {
                                  if (isOwner) return;
                                  sinnaStore.resumeTreatmentSession(apt.id);
                                }}
                                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-1.5 ml-auto ${
                                  isOwner
                                    ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                                    : 'text-white bg-clinic-emerald hover:bg-clinic-forestHover active:scale-98'
                                }`}
                                title="Return patient to original doctor to resume treatment"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Return to Doctor</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isOwner}
                                onClick={() => {
                                  if (isOwner) return;
                                  sinnaStore.openPatientDrawer(apt.id, 'billing');
                                }}
                                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-1.5 ml-auto ${
                                  isOwner
                                    ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                                    : 'text-white bg-amber-600 hover:bg-amber-700 active:scale-98'
                                }`}
                                title="Collect pre-treatment payment at cashier"
                              >
                                <CreditCard className="w-3 h-3" />
                                <span>Collect Payment</span>
                              </button>
                            )
                          )}

                          {apt.status === 'checked_in' && (
                            apt.seatingStatus === 'requested' ? (
                              <span className="px-3 py-1.5 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-300 rounded-xl flex items-center gap-1.5 ml-auto animate-pulse whitespace-nowrap shrink-0">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping shrink-0" />
                                <span>Awaiting Doctor</span>
                              </span>
                            ) : isOwner ? (
                              <button
                                type="button"
                                disabled={true}
                                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none flex items-center gap-1.5 ml-auto whitespace-nowrap shrink-0"
                              >
                                <Armchair className="w-3 h-3 text-slate-400 shrink-0" />
                                <span>Seat Chair {assignedChair} (Locked)</span>
                              </button>
                            ) : assignedChair === 1 && isChair1Busy ? (
                              <button
                                type="button"
                                disabled={true}
                                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none flex items-center gap-1.5 ml-auto whitespace-nowrap shrink-0"
                              >
                                <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                                <span>Chair 1 Busy</span>
                              </button>
                            ) : assignedChair === 2 && isChair2Busy ? (
                              <button
                                type="button"
                                disabled={true}
                                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none flex items-center gap-1.5 ml-auto whitespace-nowrap shrink-0"
                              >
                                <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                                <span>Chair 2 Busy</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => sinnaStore.requestSeatInChair(apt.id, assignedChair)}
                                className="px-3 py-1.5 text-xs font-semibold text-white bg-clinic-emerald hover:bg-clinic-forestHover rounded-xl transition-all shadow-2xs flex items-center gap-1.5 ml-auto active:scale-98 whitespace-nowrap shrink-0"
                              >
                                <Armchair className="w-3 h-3 shrink-0" />
                                <span>Seat Chair {assignedChair}</span>
                              </button>
                            )
                          )}
                        </>
                      )}

                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all ml-1 shrink-0" />
                    </div>
                  </div>

                  {/* Mobile Stacked View */}
                  <div className="xl:hidden flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 text-xs font-bold font-mono text-slate-800 bg-white border border-slate-200 rounded-lg">
                          {timeDisplay}
                        </span>
                        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-clinic-wash text-clinic-forest border border-clinic-forest/20">
                          Chair {assignedChair}
                        </span>
                      </div>
                      {isDoctorCancelled ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-300">
                          Cancelled
                        </span>
                      ) : apt.status === 'waiting_for_payment' ? (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            apt.treatmentSession?.status === 'payment_confirmed'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-amber-50 text-amber-800 border-amber-300'
                          }`}
                        >
                          {apt.treatmentSession?.status === 'payment_confirmed'
                            ? 'Paid · Resume'
                            : 'Waiting for Payment'}
                        </span>
                      ) : (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            apt.status === 'in_progress'
                              ? 'bg-clinic-wash text-clinic-forest border-clinic-forest/20'
                              : apt.status === 'checked_in'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : apt.status === 'completed'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {apt.status === 'in_progress'
                            ? 'In Operatory'
                            : apt.status === 'checked_in'
                            ? 'Waiting'
                            : apt.status === 'completed'
                            ? 'Completed'
                            : 'Confirmed'}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-700 shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-slate-900 truncate">{apt.patientName}</p>
                        <p className="text-xs text-slate-600 truncate">{apt.serviceName}</p>
                        {isOnline && <OnlineBookingBadge />}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px] text-slate-400">
                      <span className="whitespace-nowrap">{apt.patientPhone || '+251 91 123 4567'}</span>
                      <span className="font-mono text-slate-500 whitespace-nowrap">{mrn}</span>
                    </div>

                    {/* Mobile Dynamic Billing Strip (Reception) */}
                    {!isDoctor && (
                      <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px] font-mono">
                        {isSettled ? (
                          <span className="font-bold text-clinic-emerald flex items-center gap-1 whitespace-nowrap">
                            <CheckCircle2 className="w-3 h-3 text-clinic-emerald shrink-0" />
                            <span>Settled · Paid {depositPaid.toLocaleString()} ETB</span>
                          </span>
                        ) : depositPaid > 0 ? (
                          <span className="font-semibold text-slate-600 flex items-center gap-1.5 flex-wrap">
                            <span className="text-clinic-emerald font-bold whitespace-nowrap">Paid {depositPaid.toLocaleString()}</span>
                            <span className="text-slate-300">·</span>
                            <span className="text-rose-700 font-bold whitespace-nowrap">Due {balanceRemaining.toLocaleString()} ETB</span>
                          </span>
                        ) : (
                          <span className="font-bold text-slate-700 whitespace-nowrap">Due {totalDue.toLocaleString()} ETB</span>
                        )}
                      </div>
                    )}

                    {/* Mobile Action Bar (Reception Only: Strictly 1 Action at a Time) */}
                    {!isDoctor && (apt.status === 'checked_in' || !apt.status || apt.status === 'confirmed' || apt.status === 'pending_hold') && (
                      <div className="flex items-center gap-2 pt-1 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                        {(!apt.status || apt.status === 'confirmed' || apt.status === 'pending_hold') && (
                          <button
                            type="button"
                            disabled={isOwner}
                            onClick={() => {
                              if (isOwner) {
                                sinnaStore.toastInfo('Owner Oversight Mode', 'Patient check-in is managed by Front Desk (Helen Tadesse).');
                                return;
                              }
                              sinnaStore.checkInAppointment(apt.id);
                            }}
                            className={`w-full py-2 px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-2xs whitespace-nowrap ${
                              isOwner
                                ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                                : 'text-white bg-clinic-forest hover:bg-clinic-forestHover active:scale-98'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>{isOwner ? 'Check In (Locked)' : 'Check In'}</span>
                          </button>
                        )}

                        {apt.status === 'checked_in' && (
                          apt.seatingStatus === 'requested' ? (
                            <div className="w-full py-1.5 px-2.5 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-300 rounded-xl flex items-center justify-center gap-1.5 animate-pulse whitespace-nowrap">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping shrink-0" />
                              <span>Awaiting Doctor</span>
                            </div>
                          ) : isOwner ? (
                            <button
                              type="button"
                              disabled={true}
                              className="w-full py-1.5 px-2.5 text-xs font-semibold rounded-xl bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none flex items-center justify-center gap-1 whitespace-nowrap"
                            >
                              <Armchair className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>Seat Chair {assignedChair} (Locked)</span>
                            </button>
                          ) : assignedChair === 1 && isChair1Busy ? (
                            <button
                              type="button"
                              disabled={true}
                              className="w-full py-1.5 px-2.5 text-xs font-semibold rounded-xl bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none flex items-center justify-center gap-1 whitespace-nowrap"
                            >
                              <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>Chair 1 Busy</span>
                            </button>
                          ) : assignedChair === 2 && isChair2Busy ? (
                            <button
                              type="button"
                              disabled={true}
                              className="w-full py-1.5 px-2.5 text-xs font-semibold rounded-xl bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none flex items-center justify-center gap-1 whitespace-nowrap"
                            >
                              <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>Chair 2 Busy</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => sinnaStore.requestSeatInChair(apt.id, assignedChair)}
                              className="w-full py-1.5 px-2.5 text-xs font-semibold text-white bg-clinic-emerald hover:bg-clinic-forestHover rounded-xl transition-all flex items-center justify-center gap-1 active:scale-98 shadow-2xs whitespace-nowrap"
                            >
                              <Armchair className="w-3 h-3 shrink-0" />
                              <span>Seat Chair {assignedChair}</span>
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      )}

      {/* ------------------------------------------------------------------- */}
      {/* 5. LOWER DASHBOARD SECTION (DentalPin Standard & Ethiopian Rails)    */}
      {/* ------------------------------------------------------------------- */}
      {isDoctor ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Doctor Left Column (7 Cols): Dental Lab Orders & Quixotic Treatment Wave Chart */}
          <div className="lg:col-span-7 space-y-5">
            {/* Card 1: Dental Lab Orders */}
            <div className="staff-compact bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-clinic-emerald" />
                  <h3 className="staff-compact-title text-xs font-bold uppercase tracking-wider text-slate-800">
                    DENTAL LAB ORDERS
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-clinic-wash text-clinic-forest border border-clinic-forest/20">
                    3 active cases
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </div>

              <div className="staff-items divide-y divide-slate-100">
                {[
                  {
                    patient: 'Kalkidan Bekele',
                    item: 'Zirconia Crown #14',
                    lab: 'EthioDental CAD/CAM Lab',
                    status: 'Arrived',
                    statusClass: 'bg-clinic-wash text-clinic-emerald border-trim-200',
                  },
                  {
                    patient: 'Tigist Alemu',
                    item: 'Upper Hawley Retainer',
                    lab: 'Bole Orthodontic Lab',
                    status: 'In Transit',
                    statusClass: 'bg-clinic-wash text-clinic-forest border-clinic-forest/20',
                  },
                  {
                    patient: 'Meron Tesfaye',
                    item: 'Ceramic Aesthetic Hardware',
                    lab: 'Addis Dental Studio Lab',
                    status: 'Ordered',
                    statusClass: 'bg-slate-100 text-slate-700 border-slate-200',
                  },
                ].map((order, idx) => (
                  <div key={idx} className="staff-item py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{order.patient}</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-600 font-medium">{order.item}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">{order.lab}</p>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${order.statusClass}`}>
                      {order.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 2: Dynamic 3-Day Upcoming Patient Roster (Dr. Senait's Next 3 Days) */}
            <div className="staff-compact bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-clinic-wash border border-clinic-forest/20 flex items-center justify-center text-clinic-emerald shrink-0">
                    <CalendarDays className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="staff-compact-title text-xs font-bold uppercase tracking-wider text-slate-800">
                      UPCOMING PATIENT ROSTER
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      Dr. Senait Tadesse · Chair 1
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-clinic-wash text-clinic-forest border border-clinic-forest/20">
                    {upcomingDaysRoster[upcomingDayTab].patients.length} Scheduled
                  </span>
                  <Link
                    href="/schedule"
                    className="text-slate-400 hover:text-slate-700 transition-colors p-1"
                    title="View Full Schedule Calendar"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Dynamic 3-Day Filter Tabs (Tomorrow, Day After, In 3 Days) */}
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100/80 rounded-xl border border-slate-200/70">
                {(['tomorrow', 'day_after', 'in_3_days'] as const).map((tabKey) => {
                  const dayData = upcomingDaysRoster[tabKey];
                  const isActive = upcomingDayTab === tabKey;
                  return (
                    <button
                      key={tabKey}
                      type="button"
                      onClick={() => setUpcomingDayTab(tabKey)}
                      className={`py-1.5 px-2 rounded-lg text-center transition-all ${
                        isActive
                          ? 'bg-white text-slate-900 shadow-2xs font-bold border border-slate-200/80'
                          : 'text-slate-500 hover:text-slate-800 font-semibold'
                      }`}
                    >
                      <span className="text-[11px] block leading-tight">{dayData.label}</span>
                      <span className={`text-[9px] font-mono block ${isActive ? 'text-clinic-emerald font-bold' : 'text-slate-400'}`}>
                        {dayData.shortDate}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Client List in Compact Height */}
              <div className="staff-items space-y-2 pt-0.5 min-h-[148px]">
                {upcomingDaysRoster[upcomingDayTab].patients.map((pat) => (
                  <div
                    key={pat.id}
                    onClick={() => {
                      if (isDoctor) {
                        router.push(`/patients?patientId=${encodeURIComponent(pat.id)}&name=${encodeURIComponent(pat.name)}`);
                      } else {
                        sinnaStore.openPatientDrawer(pat.id);
                      }
                    }}
                    className="staff-item p-2.5 rounded-xl border border-slate-100 hover:border-clinic-forest/20 bg-slate-50/60 hover:bg-white transition-all cursor-pointer group flex items-center justify-between gap-2.5 shadow-2xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-2 py-1 text-[11px] font-bold font-mono text-slate-800 bg-white border border-slate-200 rounded-lg shrink-0 group-hover:border-clinic-emerald/30">
                        {pat.time}
                      </span>

                      <div className="w-7 h-7 rounded-lg bg-clinic-wash border border-clinic-forest/20 flex items-center justify-center font-bold text-[10px] text-clinic-forest shrink-0">
                        {pat.initials}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="text-xs font-bold text-slate-900 group-hover:text-clinic-forest transition-colors truncate">
                            {pat.name}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                            · {pat.mrn}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 truncate">
                          {pat.service}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border whitespace-nowrap ${pat.statusClass}`}>
                        {pat.status}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom Operatory 1 Readiness Strip */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-semibold text-slate-700">Operatory 1 Reserved</span>
                  <span className="text-slate-300">·</span>
                  <span className="font-mono text-slate-400">{upcomingDaysRoster[upcomingDayTab].shortDate}</span>
                </div>
                <Link
                  href="/schedule"
                  className="font-bold text-clinic-emerald hover:text-clinic-forest flex items-center gap-0.5 transition-colors"
                >
                  <span>Timeline</span>
                  <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>

          {/* Doctor Right Column (5 Cols): Recent Patients & Clinical Notes */}
          <div className="lg:col-span-5 space-y-5">
            {/* Card 3: Recent Patients */}
            <div className="staff-compact bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="staff-compact-title text-xs font-bold uppercase tracking-wider text-slate-800">
                  RECENT PATIENTS
                </h3>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </div>

              <div className="staff-items divide-y divide-slate-100">
                {recentPatients.map((pat) => (
                  <div
                    key={pat.id}
                    onClick={() => {
                      if (isDoctor) {
                        router.push(`/patients?patientId=${pat.id}`);
                      } else {
                        sinnaStore.openPatientDrawer(pat.id);
                      }
                    }}
                    className="staff-item py-2.5 flex items-center justify-between hover:bg-slate-50/80 px-1.5 rounded-xl transition-colors cursor-pointer group"
                    title={`View profile: ${pat.name}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[10px] flex items-center justify-center shrink-0 group-hover:border-clinic-emerald/50 group-hover:text-clinic-forest transition-colors">
                        {pat.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 group-hover:text-clinic-forest truncate transition-colors">
                          {pat.name}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono truncate">
                          {pat.phone}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 text-slate-400">
                      <span className="text-[10px] text-slate-400 font-medium">
                        {pat.time}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 4: Recent Clinical Notes */}
            <div className="staff-compact bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-clinic-emerald" />
                  <h3 className="staff-compact-title text-xs font-bold uppercase tracking-wider text-slate-800">
                    RECENT CLINICAL NOTES
                  </h3>
                </div>
              </div>

              <div className="staff-items divide-y divide-slate-100">
                {[
                  {
                    patient: 'Tigist Alemu',
                    date: 'Oct 11',
                    note: 'Upgraded upper archwire to 0.016 NiTi. Ligature ties tightened. No ulceration.',
                  },
                  {
                    patient: 'Abebe Kebede',
                    date: 'Oct 07',
                    note: 'Ultrasonic supra/subgingival scaling completed. 0.2% Chlorhexidine applied.',
                  },
                  {
                    patient: 'Kalkidan Bekele',
                    date: 'Oct 05',
                    note: 'Crown margin verification and subgingival finish line evaluated. Bite adjusted.',
                  },
                ].map((noteItem, idx) => (
                  <div key={idx} className="py-2.5 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">{noteItem.patient}</span>
                      <span className="text-[10px] font-mono text-slate-400">{noteItem.date}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2">
                      {noteItem.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Reception Left Column (7 Cols): Unconfirmed Tomorrow, Overdue Payments, Recalls */}
          <div className="lg:col-span-7 space-y-5">
            {/* Card 1: Unconfirmed for Tomorrow */}
            <div className="staff-compact bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <h3 className="staff-compact-title text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                UNCONFIRMED FOR TOMORROW
              </h3>
              <div className="flex flex-col items-center justify-center text-center py-5">
                <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mb-1.5">
                  <Check className="w-4 h-4 text-slate-400" />
                </div>
                <p className="text-xs text-slate-500 font-medium">All tomorrow&apos;s appointments confirmed</p>
              </div>
            </div>

            {/* Card 2: Overdue Payments */}
            <div className="staff-compact bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-1.5 text-rose-600">
                  <AlertTriangle className="w-4 h-4" />
                  <h3 className="staff-compact-title text-xs font-bold uppercase tracking-wider text-slate-800">
                    OVERDUE PAYMENTS
                  </h3>
                </div>
                <Link href="/payments" className="text-xs font-semibold text-clinic-emerald hover:text-clinic-forest flex items-center gap-1">
                  <span>View all ({overdueAppointments.length || 1})</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div
                onClick={() => {
                  if (isDoctor) {
                    router.push(`/patients?patientId=${encodeURIComponent('apt-003')}`);
                  } else {
                    sinnaStore.openPatientDrawer('apt-003', 'billing');
                  }
                }}
                className="p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/70 transition-all cursor-pointer group flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-500">INV-2026-0037</span>
                    <span className="text-xs font-bold text-slate-900 group-hover:text-clinic-forest transition-colors">Dawit Haile</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      15 days overdue
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Single-Visit Root Canal Treatment
                  </p>
                </div>

                <div className="flex items-center gap-1.5 font-mono font-bold text-sm text-slate-900">
                  <span>6,000.00 ETB</span>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            </div>

            {/* Card 3: Recalls Summary */}
            <div className="staff-compact bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="staff-compact-title text-xs font-bold uppercase tracking-wider text-slate-800">
                  RECALLS
                </h3>
                <Link href="/recalls" className="text-xs font-semibold text-clinic-emerald hover:text-clinic-forest flex items-center gap-1">
                  <span>Call list</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center divide-x divide-slate-100">
                <div className="px-2">
                  <span className="text-xl font-bold font-mono text-slate-900 block">4</span>
                  <span className="text-[10px] text-slate-500 font-medium mt-0.5 block">Due this week</span>
                </div>
                <div className="px-2">
                  <span className="text-xl font-bold font-mono text-slate-900 block">2</span>
                  <span className="text-[10px] text-slate-500 font-medium mt-0.5 block">Overdue</span>
                </div>
                <div className="px-2">
                  <span className="text-xl font-bold font-mono text-slate-900 block">2</span>
                  <span className="text-[10px] text-slate-500 font-medium mt-0.5 block">Scheduled month</span>
                </div>
                <div className="px-2">
                  <span className="text-xl font-bold font-mono text-slate-900 block">100%</span>
                  <span className="text-[10px] text-slate-500 font-medium mt-0.5 block">Conversion</span>
                </div>
              </div>
            </div>
          </div>

          {/* Reception Right Column (5 Cols): Recent Patients & Week at a Glance */}
          <div className="lg:col-span-5 space-y-5">
            {/* Card 4: Recent Patients */}
            <div className="staff-compact bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="staff-compact-title text-xs font-bold uppercase tracking-wider text-slate-800">
                  RECENT PATIENTS
                </h3>
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(true)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                  title="Add New Appointment"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="staff-items divide-y divide-slate-100">
                {recentPatients.map((pat) => (
                  <div
                    key={pat.id}
                    onClick={() => {
                      if (isDoctor) {
                        router.push(`/patients?patientId=${encodeURIComponent(pat.id)}`);
                      } else {
                        sinnaStore.openPatientDrawer(pat.id);
                      }
                    }}
                    className="staff-item py-2.5 flex items-center justify-between hover:bg-slate-50/80 px-1.5 rounded-xl transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[10px] flex items-center justify-center shrink-0 group-hover:border-clinic-emerald/50 group-hover:text-clinic-forest transition-colors">
                        {pat.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 group-hover:text-clinic-forest truncate transition-colors">
                          {pat.name}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono truncate">
                          {pat.phone}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 text-slate-400">
                      <span className="text-[10px] text-slate-400 font-medium">
                        {pat.time}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 5: Week at a Glance */}
            <div className="staff-compact bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="staff-compact-title text-xs font-bold uppercase tracking-wider text-slate-800">
                  WEEK AT A GLANCE
                </h3>
                <p className="text-[11px] text-slate-400">Last 7 days vs previous 7</p>
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-end justify-between gap-2 h-20 px-2">
                  {[
                    { day: 'Mon', h: 65, count: 12 },
                    { day: 'Tue', h: 80, count: 16 },
                    { day: 'Wed', h: 45, count: 9 },
                    { day: 'Thu', h: 90, count: 18 },
                    { day: 'Fri', h: 75, count: 14 },
                    { day: 'Sat', h: 100, count: 20 },
                    { day: 'Sun', h: 30, count: 6 },
                  ].map((item, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                      <div
                        className={`w-full rounded-md transition-all ${item.day === 'Sat' ? 'bg-clinic-forest' : 'bg-slate-200 group-hover:bg-clinic-forestHover'
                          }`}
                        style={{ height: `${item.h}%` }}
                        title={`${item.day}: ${item.count} patients`}
                      />
                      <span className="text-[9px] font-mono text-slate-400">{item.day}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                  <span className="text-slate-500">Weekly Total: <strong className="text-slate-900 font-bold">95 visits</strong></span>
                  <span className="text-clinic-emerald font-bold flex items-center gap-0.5 font-mono">
                    ↑ 12% vs last week
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {bookingModalOpen && (
        <BookingModal
          isOpen={bookingModalOpen}
          onClose={() => setBookingModalOpen(false)}
        />
      )}

      {referralTargetApt && (
        <DoctorReferralModal
          isOpen={Boolean(referralTargetApt)}
          onClose={() => setReferralTargetApt(null)}
          patientName={referralTargetApt.patientName}
          patientMrn={referralTargetApt.patientChart?.cardNo || referralTargetApt.patientChart?.medicalRecordNumber}
          currentDoctorId={activeDoctor?.id || 'doc-senait'}
          currentDoctorName={activeDoctor?.name || 'Dr. Senait Tadesse'}
          doctors={clinic.doctors}
          chairs={safeChairs}
          selectedProcedures={(() => {
            const plan = store.treatmentPlans?.find(
              (p) =>
                p.patientId === referralTargetApt.id ||
                p.patientName.toLowerCase() === referralTargetApt.patientName.toLowerCase()
            );
            if (plan?.procedures?.length) {
              return plan.procedures.map((p) => ({
                id: p.id,
                name: p.name,
                category: p.category,
                toothNumber: p.toothNumber,
                feeETB: p.feeETB,
                source: 'plan' as const,
              }));
            }
            return [
              {
                id: referralTargetApt.serviceId || `srv-${referralTargetApt.id}`,
                name: referralTargetApt.serviceName || 'Clinical Treatment',
                feeETB: referralTargetApt.totalDueETB || 0,
                source: 'service' as const,
              },
            ];
          })()}
          onConfirmReferral={(targetDoctor: Doctor, handoffNote: string) => {
            const plan = store.treatmentPlans?.find(
              (p) =>
                p.patientId === referralTargetApt.id ||
                p.patientName.toLowerCase() === referralTargetApt.patientName.toLowerCase()
            );
            const procs = plan?.procedures?.length
              ? plan.procedures.map((p) => ({
                  id: p.id,
                  name: p.name,
                  category: p.category,
                  toothNumber: p.toothNumber,
                  feeETB: p.feeETB,
                  source: 'plan' as const,
                }))
              : [
                  {
                    id: referralTargetApt.serviceId || `srv-${referralTargetApt.id}`,
                    name: referralTargetApt.serviceName || 'Clinical Treatment',
                    feeETB: referralTargetApt.totalDueETB || 0,
                    source: 'service' as const,
                  },
                ];
            const totalFee = procs.reduce((s, p) => s + (p.feeETB || 0), 0) || referralTargetApt.totalDueETB || 0;
            sinnaStore.referTreatmentToDoctor(referralTargetApt.id, {
              toDoctorId: targetDoctor.id,
              toDoctorName: targetDoctor.name,
              toDoctorSpecialty: targetDoctor.specialty,
              selectedProcedures: procs,
              handoffNote,
              totalAmountETB: totalFee,
              fromDoctorId: activeDoctor?.id || 'doc-senait',
              fromDoctorName: activeDoctor?.name || 'Dr. Senait Tadesse',
            });
            setReferralTargetApt(null);
          }}
        />
      )}
    </div>
  );
}
