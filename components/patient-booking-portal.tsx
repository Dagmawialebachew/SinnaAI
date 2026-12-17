'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Smartphone,
  Printer,
  Globe,
  X,
  ExternalLink,
  Sparkles,
  CalendarCheck2,
  UserCheck,
  AlertCircle,
  Stethoscope,
  ChevronDown,
} from 'lucide-react';
import {
  BookingLang,
  BOOKING_DICTIONARY,
  LOCALIZED_SERVICES,
  LocalizedService,
} from '@/lib/i18n-booking';
import { useSinnaStore, sinnaStore } from '@/lib/store';
import { Doctor, Appointment } from '@/lib/types';
import { SmsToast } from '@/components/sms-toast';
import { SinnaAICopilot } from '@/components/sinna-ai-copilot';
import { ChatLanguage } from '@/lib/clinical-rag-engine';

interface PatientBookingPortalProps {
  clinicSlug?: string;
  initialLang?: BookingLang;
  skipLanguageModal?: boolean;
  initialServiceId?: string;
  onBackToApp?: () => void;
}

function getUpcoming4Days() {
  const days = [];
  const dayNamesEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayNamesAm = ['እሁድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'አርብ', 'ቅዳሜ'];
  const dayNamesOm = ['Dilbata', 'Wiixata', 'Kibxata', 'Roobii', 'Kamisa', 'Jimaata', 'Sanbata'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const now = new Date();
  for (let i = 0; i < 4; i++) {
    const d = new Date(now.getTime() + i * 86400000);
    const dayOfWeek = d.getDay();
    const dayOfMonth = d.getDate();
    const month = monthNames[d.getMonth()];
    const isoDate = d.toISOString().split('T')[0];

    let labelEn = `${dayNamesEn[dayOfWeek]}, ${month} ${dayOfMonth}`;
    let labelAm = `${dayNamesAm[dayOfWeek]} (${month} ${dayOfMonth})`;
    let labelOm = `${dayNamesOm[dayOfWeek]} (${month} ${dayOfMonth})`;

    let displayDay = `${dayNamesEn[dayOfWeek]}`;
    if (i === 0) {
      labelEn = `Today (${month} ${dayOfMonth})`;
      labelAm = `ዛሬ (${month} ${dayOfMonth})`;
      labelOm = `Har'a (${month} ${dayOfMonth})`;
      displayDay = 'Today';
    } else if (i === 1) {
      labelEn = `Tomorrow (${month} ${dayOfMonth})`;
      labelAm = `ነገ (${month} ${dayOfMonth})`;
      labelOm = `Boru (${month} ${dayOfMonth})`;
      displayDay = 'Tomorrow';
    }

    days.push({
      isoDate,
      labelEn,
      labelAm,
      labelOm,
      displayDay,
      dayNum: dayOfMonth,
      dayName: dayNamesEn[dayOfWeek],
      monthName: month,
    });
  }
  return days;
}

const MORNING_SLOTS = ['09:00 AM', '09:45 AM', '10:30 AM', '11:15 AM'];
const AFTERNOON_SLOTS = ['02:00 PM', '02:45 PM', '03:30 PM', '04:15 PM'];

type ServiceCategory = 'all' | 'consultation' | 'hygiene' | 'emergency' | 'restorative' | 'cosmetic';

const CATEGORIES: { id: ServiceCategory; labelEn: string; labelAm: string; labelOm: string }[] = [
  { id: 'all', labelEn: 'All', labelAm: 'ሁሉም', labelOm: 'Hunda' },
  { id: 'consultation', labelEn: 'Checkup', labelAm: 'ምርመራ', labelOm: 'Qorannoo' },
  { id: 'hygiene', labelEn: 'Cleaning', labelAm: 'ማጽዳት', labelOm: 'Qulqullina' },
  { id: 'emergency', labelEn: 'Urgent', labelAm: 'አስቸኳይ', labelOm: 'Ariifachiisaa' },
  { id: 'restorative', labelEn: 'Root Canal', labelAm: 'የስር ህክምና', labelOm: 'Hiddamoo' },
  { id: 'cosmetic', labelEn: 'Whitening', labelAm: 'ማንጣት', labelOm: 'Miidhagina' },
];

export function PatientBookingPortal({
  clinicSlug,
  initialLang = 'en',
  skipLanguageModal = false,
  initialServiceId,
  onBackToApp,
}: PatientBookingPortalProps) {
  const store = useSinnaStore();
  const targetSlug = clinicSlug || store.activeClinicSlug;
  const clinic =
    (targetSlug && store.clinics[targetSlug]) ||
    store.clinics[store.activeClinicSlug] ||
    Object.values(store.clinics)[0];

  const [lang, setLang] = useState<BookingLang>(initialLang);
  const [showLanguageModal, setShowLanguageModal] = useState<boolean>(!skipLanguageModal);
  const t = BOOKING_DICTIONARY[lang] || BOOKING_DICTIONARY.en;

  const cleanStepTitle = (label: string) => label.replace(/^\d+\.\s*/, '');
  const upcomingDays = useMemo(() => getUpcoming4Days(), []);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>('all');
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  const initialSrv = useMemo(() => {
    if (initialServiceId) {
      const found = LOCALIZED_SERVICES.find(
        (s) => s.id === initialServiceId || s.id.toLowerCase().includes(initialServiceId.toLowerCase())
      );
      if (found) return found;
    }
    return LOCALIZED_SERVICES[0];
  }, [initialServiceId]);

  const [selectedService, setSelectedService] = useState<LocalizedService>(initialSrv);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor>(clinic.doctors[0]);
  const [selectedIsoDate, setSelectedIsoDate] = useState<string>(upcomingDays[1].isoDate);
  const [selectedDateDisplay, setSelectedDateDisplay] = useState<string>(
    initialLang === 'am'
      ? upcomingDays[1].labelAm
      : initialLang === 'om'
      ? upcomingDays[1].labelOm
      : upcomingDays[1].labelEn
  );
  const [customDateValue, setCustomDateValue] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<string>('10:30 AM');

  // Form fields & post-interaction validation state (validated on blur/submit, cleared on input)
  const [patientName, setPatientName] = useState<string>('');
  const [patientPhone, setPatientPhone] = useState<string>('+251 9');
  const [patientNotes, setPatientNotes] = useState<string>('');
  const [paymentRail, setPaymentRail] = useState<'telebirr' | 'cbe_birr'>('telebirr');
  const [touchedFields, setTouchedFields] = useState<{ name: boolean; phone: boolean }>({
    name: false,
    phone: false,
  });
  const [submitAttempted, setSubmitAttempted] = useState<boolean>(false);
  const [liveErrorAnnouncement, setLiveErrorAnnouncement] = useState<string>('');

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);
  const [holdTimer, setHoldTimer] = useState<number>(599);
  const [autoMatchNotice, setAutoMatchNotice] = useState<string | null>(null);

  const langDialogRef = useRef<HTMLDialogElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const announceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Open/close native <dialog> for upfront language choice
  useEffect(() => {
    const dialog = langDialogRef.current;
    if (!dialog) return;
    if (showLanguageModal) {
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          // Ignore if already modal
        }
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [showLanguageModal]);

  // Smoothly scroll and move focus to active step heading on step transitions
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (stepHeadingRef.current) {
      stepHeadingRef.current.focus({ preventScroll: true });
    }
  }, [step, confirmedAppointment]);

  // Update date label cleanly when switching language
  useEffect(() => {
    if (!customDateValue) {
      const matched = upcomingDays.find((d) => d.isoDate === selectedIsoDate);
      if (matched) {
        setSelectedDateDisplay(
          lang === 'am' ? matched.labelAm : lang === 'om' ? matched.labelOm : matched.labelEn
        );
      }
    }
  }, [lang, upcomingDays, selectedIsoDate, customDateValue]);

  // Calm reservation hold countdown on steps 3 and 4
  useEffect(() => {
    if ((step !== 3 && step !== 4) || holdTimer <= 0 || confirmedAppointment) return;
    const interval = setInterval(() => {
      setHoldTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [step, holdTimer, confirmedAppointment]);

  useEffect(() => {
    return () => {
      if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    };
  }, []);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  // Validation helpers (Ethiopian mobile format: at least 9 digits after stripping formatting)
  const isNameValid = patientName.trim().length >= 2;
  const cleanPhoneDigits = patientPhone.replace(/\D/g, '');
  const isPhoneValid = cleanPhoneDigits.length >= 9;

  const nameErrorText = useMemo(() => {
    if (isNameValid) return '';
    return lang === 'am'
      ? 'እባክዎ ሙሉ ስምዎን ያስገቡ (ቢያንስ 2 ፊደላት)።'
      : lang === 'om'
      ? 'Maaloo maqaa guutuu keessan galchaa.'
      : 'Please enter your full name (at least 2 characters).';
  }, [isNameValid, lang]);

  const phoneErrorText = useMemo(() => {
    if (isPhoneValid) return '';
    return lang === 'am'
      ? 'እባክዎ ትክክለኛ የኢትዮጵያ ስልክ ቁጥር ያስገቡ (ለምሳሌ +251 91 122 3344)።'
      : lang === 'om'
      ? 'Maaloo lakkoofsa bilbilaa sirrii galchaa (fkn +251 91 122 3344).'
      : 'Enter a valid Ethiopian phone number (e.g. +251 91 122 3344).';
  }, [isPhoneValid, lang]);

  const showNameError = (touchedFields.name || submitAttempted) && !isNameValid;
  const showPhoneError = (touchedFields.phone || submitAttempted) && !isPhoneValid;

  const triggerPoliteErrorAnnouncement = (msg: string) => {
    if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    setLiveErrorAnnouncement('');
    announceTimerRef.current = setTimeout(() => {
      setLiveErrorAnnouncement(msg);
    }, 350);
  };

  const handleAutoSelectDoctor = () => {
    const srvId = (selectedService.id || '').toLowerCase();
    const srvName = (selectedService.name.en || '').toLowerCase();

    let matchedDoc = clinic.doctors[0];
    let reasonEn = 'Lead specialist for restorative & aesthetic care';
    let reasonAm = 'ለስነ-ውበት እና አጠቃላይ ህክምና ተስማሚ ባለሙያ';
    let reasonOm = 'Ogeettii yaala miidhaginaa fi hiddamoo';

    if (
      srvId.includes('extraction') ||
      srvId.includes('emergency') ||
      srvId.includes('surgery') ||
      srvName.includes('emergency') ||
      srvName.includes('pain') ||
      srvName.includes('extraction') ||
      srvName.includes('surgery')
    ) {
      const dawit = clinic.doctors.find((d) => d.id === 'doc-dawit' || d.name.includes('Dawit'));
      if (dawit) {
        matchedDoc = dawit;
        reasonEn = 'Oral surgery & emergency specialist';
        reasonAm = 'ለአስቸኳይ እና የጥርስ ቀዶ-ህክምና ልዩ ባለሙያ';
        reasonOm = 'Ogeessa baqaqsanii yaaluu fi ariifachiisaa';
      }
    } else {
      const senait = clinic.doctors.find((d) => d.id === 'doc-senait' || d.name.includes('Senait'));
      if (senait) matchedDoc = senait;
    }

    setSelectedDoctor(matchedDoc);
    setAutoMatchNotice(
      lang === 'am'
        ? `${matchedDoc.name} · ${reasonAm}`
        : lang === 'om'
        ? `${matchedDoc.name} · ${reasonOm}`
        : `${matchedDoc.name} · ${reasonEn}`
    );
  };

  const checkSlotAvailability = (slot: string) => {
    const totalChairs = store.chairs.length || 2;
    const conflictingApts = store.appointments.filter((apt) => {
      if (apt.status === 'cancelled') return false;
      const aptDate = apt.startsAt ? apt.startsAt.split('T')[0] : '';
      if (aptDate !== selectedIsoDate) return false;
      const aptTime = new Date(apt.startsAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      return aptTime === slot || (apt.notes && apt.notes.includes(slot));
    });

    const isDoctorBusy = conflictingApts.some((a) => a.doctorId === selectedDoctor.id);
    if (isDoctorBusy) return { available: false, label: t.slotDoctorBusy };
    if (conflictingApts.length >= totalChairs) return { available: false, label: t.slotChairsFull };
    return { available: true };
  };

  const handleCustomDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!val) return;
    setCustomDateValue(val);
    setSelectedIsoDate(val);
    const parsed = new Date(val);
    setSelectedDateDisplay(
      parsed.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
    );
  };

  const handleSelectQuickDay = (dayObj: (typeof upcomingDays)[0]) => {
    setCustomDateValue('');
    setSelectedIsoDate(dayObj.isoDate);
    setSelectedDateDisplay(
      lang === 'am' ? dayObj.labelAm : lang === 'om' ? dayObj.labelOm : dayObj.labelEn
    );
  };

  const handleConfirmReservation = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);

    if (!isNameValid) {
      nameInputRef.current?.focus();
      triggerPoliteErrorAnnouncement(nameErrorText);
      return;
    }
    if (!isPhoneValid) {
      phoneInputRef.current?.focus();
      triggerPoliteErrorAnnouncement(phoneErrorText);
      return;
    }

    setIsProcessing(true);

    setTimeout(() => {
      const [time, period] = selectedSlot.split(' ');
      const [hStr, mStr] = time.split(':');
      let hours = parseInt(hStr, 10);
      if (period === 'PM' && hours < 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;

      const startDate = new Date(selectedIsoDate);
      startDate.setHours(hours, parseInt(mStr, 10), 0, 0);

      const startsAt = startDate.toISOString();
      const endsAt = new Date(
        startDate.getTime() + selectedService.durationMinutes * 60000
      ).toISOString();

      const lastNineDigits = cleanPhoneDigits.slice(-9);
      const existing = store.appointments.find((a) => {
        const aPhone = (a.patientPhone || '').replace(/\D/g, '').slice(-9);
        const aDate = a.startsAt ? a.startsAt.split('T')[0] : '';
        return (
          lastNineDigits.length >= 9 &&
          aPhone === lastNineDigits &&
          aDate === selectedIsoDate &&
          a.status !== 'cancelled'
        );
      });

      if (existing) {
        setIsProcessing(false);
        setConfirmedAppointment(existing);
        sinnaStore.toastWarning(
          'Appointment Already Registered',
          `An active reservation already exists for this phone number [${existing.id}].`
        );
        return;
      }

      const prefix =
        clinic.mrrPrefix ||
        (clinic.name
          ? clinic.name
              .split(' ')
              .map((w: string) => w[0])
              .join('')
              .slice(0, 3)
              .toUpperCase()
          : 'BDS');
      const cardNo = `${prefix}-${Math.floor(10000 + Math.random() * 90000)}`;
      const createdApt = sinnaStore.createAppointment({
        id: cardNo,
        clinicId: clinic.id,
        patientName: patientName.trim(),
        patientPhone: patientPhone.trim(),
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        serviceId: selectedService.id,
        serviceName: selectedService.name[lang] || selectedService.name.en,
        startsAt,
        endsAt,
        status: 'confirmed',
        paymentStatus: selectedService.depositRequired ? 'deposit_paid' : 'none',
        notes: patientNotes.trim()
          ? `Patient Note: ${patientNotes.trim()} [Slot: ${selectedSlot}]`
          : `Slot: ${selectedSlot}`,
        totalDueETB: selectedService.priceETB,
        depositPaidETB: selectedService.depositRequired ? selectedService.depositAmountETB : 0,
        depositMethod: paymentRail === 'telebirr' ? 'telebirr' : 'cbe',
        source: 'online',
        isOnlineBooking: true,
        bookedVia: 'Sinna Web Portal (Online Self-Service)',
      });

      const smsAm = `ሰላም ${patientName.trim()}፣ የታካሚ ካርድ ቁጥርዎ ${createdApt.id} ነው። በ ${clinic.name} የቀጠሮዎ ቀን ${selectedDateDisplay} በ ${selectedSlot} ሰዓት ተይዟል። ${selectedService.depositRequired ? `${selectedService.depositAmountETB} ብር ቅድመ ክፍያ ተቀብለናል።` : ''} አድራሻ: ${clinic.location}። ስልክ: ${clinic.phone}`;
      const smsEn = `Hello ${patientName.trim()}, your patient card number is ${createdApt.id}. Your appointment at ${clinic.name} with ${selectedDoctor.name} is confirmed for ${selectedDateDisplay} at ${selectedSlot}. ${selectedService.depositRequired ? `${selectedService.depositAmountETB} ETB deposit received.` : ''} Location: ${clinic.location}. Phone: ${clinic.phone}`;

      sinnaStore.sendSms({
        id: `sms-${Date.now()}`,
        recipientName: patientName.trim(),
        recipientPhone: patientPhone.trim(),
        templateType: 'confirmation',
        contentAm: smsAm,
        contentEn: smsEn,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });

      setConfirmedAppointment(createdApt);
      setIsProcessing(false);
    }, 700);
  };

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'all') return LOCALIZED_SERVICES;
    if (selectedCategory === 'consultation')
      return LOCALIZED_SERVICES.filter((s) => s.id === 'srv-card-exam');
    if (selectedCategory === 'hygiene')
      return LOCALIZED_SERVICES.filter((s) => s.id === 'srv-cleaning');
    if (selectedCategory === 'emergency')
      return LOCALIZED_SERVICES.filter((s) => s.id === 'srv-emergency');
    if (selectedCategory === 'restorative')
      return LOCALIZED_SERVICES.filter((s) => s.id === 'srv-rootcanal');
    if (selectedCategory === 'cosmetic')
      return LOCALIZED_SERVICES.filter((s) => s.id === 'srv-whitening');
    return LOCALIZED_SERVICES;
  }, [selectedCategory]);

  const stepTitles = [
    cleanStepTitle(t.step1Treatment),
    lang === 'am' ? 'ሀኪም ይምረጡ' : lang === 'om' ? 'Ogeessa Filadhu' : 'Specialist',
    cleanStepTitle(t.step2Time),
    cleanStepTitle(t.step3Details),
  ];

  const depositCTA =
    selectedService.depositRequired && selectedService.depositAmountETB > 0
      ? lang === 'am'
        ? `ቀጠሮውን አረጋግጥ (${selectedService.depositAmountETB} ብር)`
        : lang === 'om'
        ? `Mirkaneessi (${selectedService.depositAmountETB} ETB)`
        : `Confirm & Pay ${selectedService.depositAmountETB} ETB`
      : t.confirmBtn;

  return (
    <div className="min-h-dvh bg-[#F7F8F7] text-[#0F291A] font-sans pb-36 selection:bg-[#B2F12E] selection:text-[#133622]">
      <SmsToast />

      {/* Live region for polite validation announcements */}
      <div aria-live="polite" className="visually-hidden">
        {liveErrorAnnouncement}
      </div>

      {/* Native <dialog> Language Gate (Matching Landing Page Modal Pattern) */}
      <dialog
        ref={langDialogRef}
        aria-labelledby="booking-lang-title"
        onCancel={() => setShowLanguageModal(false)}
        className="clinic-modal m-auto max-w-md w-[calc(100%-2rem)] rounded-[28px] border border-[#133622]/15 bg-white p-0 shadow-2xl text-[#0F291A]"
      >
        <div className="bg-[#133622] text-white px-6 py-5 relative overflow-clip">
          <div className="clinic-diagonal-stripes absolute inset-0 pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-[#B2F12E] text-[#133622] flex items-center justify-center">
                <Globe className="w-4 h-4" />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#B2F12E]">
                  {clinic.name}
                </p>
                <h2 id="booking-lang-title" className="text-base font-extrabold leading-tight">
                  Choose Language / ቋንቋ ይምረጡ
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowLanguageModal(false)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              aria-label="Close language selector"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-2.5 bg-white">
          {(
            [
              { code: 'en' as BookingLang, title: 'English', sub: 'International Clinical View' },
              { code: 'am' as BookingLang, title: 'አማርኛ (Amharic)', sub: 'ሙሉ የኢትዮጵያ ክሊኒካዊ አገልግሎት' },
              { code: 'om' as BookingLang, title: 'Afaan Oromoo', sub: 'Tajaajila Yaala Ilkaanii' },
            ] as const
          ).map((item, idx) => (
            <button
              key={item.code}
              type="button"
              autoFocus={idx === 0}
              onClick={() => {
                setLang(item.code);
                setShowLanguageModal(false);
              }}
              className={`w-full min-h-[54px] flex items-center justify-between px-4 py-3 rounded-2xl border transition-colors text-left ${
                lang === item.code
                  ? 'border-[#133622] bg-[#F2FCE2]'
                  : 'border-slate-200 hover:border-[#133622]/40 hover:bg-[#F7F8F7]'
              }`}
            >
              <div>
                <span className="block text-sm font-extrabold text-[#0F291A]">{item.title}</span>
                <span className="block text-xs text-[#526058]">{item.sub}</span>
              </div>
              <span className="w-7 h-7 rounded-full bg-[#133622] text-[#B2F12E] flex items-center justify-center">
                {lang === item.code ? <Check className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </span>
            </button>
          ))}
        </div>
      </dialog>

      {/* ===================================================================== */}
      {/* 1. CALM STICKY TOP HEADER + SEGMENTED STEP PROGRESS                   */}
      {/* ===================================================================== */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* Left: Back Navigation or Brand Mark */}
          {step > 1 && !confirmedAppointment ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full bg-[#F7F8F7] hover:bg-slate-200/70 border border-slate-200 text-xs font-bold text-[#133622] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backBtn}</span>
            </button>
          ) : onBackToApp && !confirmedAppointment ? (
            <button
              type="button"
              onClick={onBackToApp}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full bg-[#F7F8F7] hover:bg-slate-200/70 border border-slate-200 text-xs font-bold text-[#133622] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home</span>
            </button>
          ) : (
            <Link
              href="/book"
              className="inline-flex items-center gap-2.5 min-w-0"
            >
              <span className="w-9 h-9 rounded-full bg-[#B2F12E] text-[#133622] flex items-center justify-center shrink-0">
                <Stethoscope className="w-4 h-4 stroke-[2.2]" />
              </span>
              <span className="text-sm font-extrabold tracking-tight text-[#0F291A] truncate">
                {clinic.name}
              </span>
            </Link>
          )}

          {/* Center: Minimalist Step Indicator */}
          {!confirmedAppointment && (
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#133622] text-[#B2F12E] shrink-0">
              {step} / 4
            </span>
          )}

          {/* Right: Compact Language Switcher & Close */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center bg-[#F2F5F3] p-0.5 rounded-full border border-slate-200/80">
              {(['en', 'am', 'om'] as BookingLang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                    lang === l
                      ? 'bg-[#133622] text-[#B2F12E]'
                      : 'text-[#526058] hover:text-[#0F291A]'
                  }`}
                >
                  {l === 'en' ? 'EN' : l === 'am' ? 'አማ' : 'OM'}
                </button>
              ))}
            </div>

            {onBackToApp && (
              <button
                type="button"
                onClick={onBackToApp}
                aria-label="Close booking portal"
                className="w-9 h-9 rounded-full border border-slate-200 text-[#526058] hover:text-[#0F291A] hover:bg-slate-100 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Accessible 4-Step Segmented Progress Track */}
        {!confirmedAppointment && (
          <nav
            aria-label="Booking progress"
            className="max-w-lg mx-auto px-4 pb-2.5"
          >
            <ol className="grid grid-cols-4 gap-1.5">
              {stepTitles.map((title, idx) => {
                const sNum = idx + 1;
                const isDone = sNum < step;
                const isCurrent = sNum === step;
                return (
                  <li key={title} aria-current={isCurrent ? 'step' : undefined}>
                    <div
                      className={`h-1.5 rounded-full transition-colors ${
                        isCurrent
                          ? 'bg-[#133622]'
                          : isDone
                          ? 'bg-[#B2F12E]'
                          : 'bg-slate-200'
                      }`}
                    />
                    <span
                      className={`block mt-1 text-[10px] truncate ${
                        isCurrent
                          ? 'font-bold text-[#133622]'
                          : isDone
                          ? 'font-semibold text-[#16794B]'
                          : 'font-medium text-[#526058]'
                      }`}
                    >
                      {title}
                    </span>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
      </header>

      {/* ===================================================================== */}
      {/* 2. FOCUSED MOBILE-FIRST WORKSPACE CONTAINER                           */}
      {/* ===================================================================== */}
      <main className="max-w-lg mx-auto px-4 pt-5 space-y-4">
        {/* Compact Expandable Clinic Context Bar (Collapsed cleanly so booking stays above fold) */}
        {!confirmedAppointment && (
          <details className="rounded-2xl bg-white border border-slate-200/90 px-4 py-2.5 text-xs shadow-2xs group">
            <summary className="list-none flex items-center justify-between gap-2 cursor-pointer select-none">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-[#16794B] shrink-0" />
                <span className="font-bold text-[#0F291A] truncate">{clinic.name}</span>
                <span className="text-[#526058] truncate hidden sm:inline">
                  · {clinic.location.split(',')[0]}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 text-[#526058] font-semibold">
                <span className="inline-flex items-center gap-1 text-[#0F291A]">
                  <Star className="w-3.5 h-3.5 fill-[#B2F12E] text-[#133622]" />
                  <span>{clinic.rating}</span>
                </span>
                <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
              </div>
            </summary>

            <div className="mt-3 pt-3 border-t border-slate-100 space-y-2.5 text-xs text-[#526058]">
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#16794B] shrink-0 mt-0.5" />
                <span>{clinic.location}</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#16794B] shrink-0" />
                <span>{clinic.openHours}</span>
              </p>
              <div className="flex items-center gap-2 pt-1">
                <a
                  href={clinic.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F8F7] hover:bg-slate-200/70 text-[#133622] font-bold"
                >
                  <span>{t.directionsBtn}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={`tel:${clinic.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F8F7] hover:bg-slate-200/70 text-[#133622] font-bold"
                >
                  <Phone className="w-3 h-3" />
                  <span>{clinic.phone}</span>
                </a>
              </div>
            </div>
          </details>
        )}

        {/* Calm Slot Hold Notice on Steps 3 & 4 (Subtle neutral pill, no flashing banner) */}
        {(step === 3 || step === 4) && !confirmedAppointment && (
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-white border border-slate-200/90 text-xs">
            <span className="inline-flex items-center gap-2 text-[#526058] font-medium">
              <Clock className="w-3.5 h-3.5 text-[#16794B] shrink-0" />
              <span>{t.holdTimeNotice}</span>
            </span>
            <span className="font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#EFFCD4] text-[#133622] shrink-0">
              {formatTimer(holdTimer)}
            </span>
          </div>
        )}

        {/* =================================================================== */}
        {/* STEP 1: CHOOSE TREATMENT (Calm Card Radios + Category Chips)        */}
        {/* =================================================================== */}
        {!confirmedAppointment && step === 1 && (
          <section className="space-y-4">
            <div className="space-y-1">
              <h1
                ref={stepHeadingRef}
                tabIndex={-1}
                className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F291A] outline-none"
              >
                {t.servicesTitle}
              </h1>
              <p className="text-sm text-[#526058]">{t.quickBookSubtitle}</p>
            </div>

            {/* Category Filter Chips (44px+ comfortable tap height) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {CATEGORIES.map((cat) => {
                const isCatActive = selectedCategory === cat.id;
                const catLabel =
                  lang === 'am' ? cat.labelAm : lang === 'om' ? cat.labelOm : cat.labelEn;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`min-h-[40px] px-4 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                      isCatActive
                        ? 'bg-[#133622] text-[#B2F12E] shadow-xs'
                        : 'bg-white border border-slate-200/90 text-[#526058] hover:text-[#0F291A]'
                    }`}
                  >
                    {catLabel}
                  </button>
                );
              })}
            </div>

            <fieldset className="space-y-2.5">
              <legend className="visually-hidden">{t.servicesTitle}</legend>
              {filteredServices.map((srv) => {
                const isSelected = selectedService.id === srv.id;
                const inputId = `srv-radio-${srv.id}`;
                return (
                  <label
                    key={srv.id}
                    htmlFor={inputId}
                    className={`block p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-white border-[#133622] shadow-sm'
                        : 'bg-white border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    <input
                      id={inputId}
                      type="radio"
                      name="booking-service"
                      value={srv.id}
                      checked={isSelected}
                      onChange={() => setSelectedService(srv)}
                      className="visually-hidden"
                    />
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        {srv.id === 'srv-card-exam' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EFFCD4] text-[#133622]">
                            <Sparkles className="w-3 h-3 text-[#16794B]" />
                            <span>
                              {lang === 'am'
                                ? 'የመጀመሪያ ጉብኝት'
                                : lang === 'om'
                                ? 'Daawwannaa Jalqabaa'
                                : 'First Visit · Card'}
                            </span>
                          </span>
                        )}
                        <span className="block font-bold text-sm text-[#0F291A]">
                          {srv.name[lang] || srv.name.en}
                        </span>
                        <span className="block text-xs text-[#526058] leading-relaxed line-clamp-2">
                          {srv.description[lang] || srv.description.en}
                        </span>
                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className="font-mono font-extrabold text-sm text-[#0F291A]">
                          {srv.priceETB.toLocaleString()} ETB
                        </span>
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                            isSelected
                              ? 'bg-[#B2F12E] text-[#133622]'
                              : 'border-2 border-slate-300 text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#526058]">
                      <span className="font-mono inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>
                          {srv.durationMinutes} {t.durationMin}
                        </span>
                      </span>
                      <span className={srv.depositRequired ? 'text-[#16794B] font-semibold' : ''}>
                        {srv.depositRequired
                          ? `${srv.depositAmountETB} ETB Telebirr deposit`
                          : 'No upfront deposit'}
                      </span>
                    </div>
                  </label>
                );
              })}
            </fieldset>
          </section>
        )}

        {/* =================================================================== */}
        {/* STEP 2: CHOOSE SPECIALIST (Clean Radio Cards + 1-Tap Best Match)    */}
        {/* =================================================================== */}
        {!confirmedAppointment && step === 2 && (
          <section className="space-y-4">
            <div className="space-y-1">
              <h1
                ref={stepHeadingRef}
                tabIndex={-1}
                className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F291A] outline-none"
              >
                {t.selectDoctor}
              </h1>
              <p className="text-sm text-[#526058]">
                {selectedService.name[lang] || selectedService.name.en}
              </p>
            </div>

            {/* Calm One-Tap Specialist Matcher */}
            <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 space-y-2">
              <button
                type="button"
                onClick={handleAutoSelectDoctor}
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#F2FCE2] hover:bg-[#EFFCD4] border border-[#133622]/15 text-[#133622] text-xs font-extrabold flex items-center justify-center gap-2 transition-colors"
              >
                <UserCheck className="w-4 h-4 text-[#16794B]" />
                <span>
                  {lang === 'am'
                    ? 'ለህክምናዎ ተስማሚ ሀኪም ይምረጡ'
                    : lang === 'om'
                    ? 'Ogeessa Sirrii Filadhu'
                    : 'Match Recommended Specialist'}
                </span>
              </button>
              {autoMatchNotice && (
                <p className="text-xs font-medium text-[#16794B] flex items-center justify-center gap-1.5 pt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{autoMatchNotice}</span>
                </p>
              )}
            </div>

            <fieldset className="space-y-2.5">
              <legend className="visually-hidden">{t.selectDoctor}</legend>
              {clinic.doctors.map((doc) => {
                const isDocSelected = selectedDoctor.id === doc.id;
                const hasImageError = imageErrors[doc.id];
                const doctorInitials = doc.name
                  .replace('Dr. ', '')
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2);
                const activePhotoUrl =
                  doc.id === 'doc-senait'
                    ? 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&auto=format&fit=crop&q=80'
                    : doc.photoUrl;
                const inputId = `doc-radio-${doc.id}`;

                return (
                  <label
                    key={doc.id}
                    htmlFor={inputId}
                    className={`flex items-center justify-between gap-3.5 p-4 rounded-2xl border-2 cursor-pointer transition-all min-h-[82px] ${
                      isDocSelected
                        ? 'bg-white border-[#133622] shadow-sm'
                        : 'bg-white border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    <input
                      id={inputId}
                      type="radio"
                      name="booking-doctor"
                      value={doc.id}
                      checked={isDocSelected}
                      onChange={() => setSelectedDoctor(doc)}
                      className="visually-hidden"
                    />
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className="relative w-14 h-14 rounded-2xl bg-[#133622] text-[#B2F12E] flex items-center justify-center font-extrabold text-sm shrink-0 overflow-hidden ring-1 ring-[#133622]/15">
                        <span>{doctorInitials}</span>
                        {activePhotoUrl && !hasImageError && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={activePhotoUrl}
                            alt={doc.name}
                            className="absolute inset-0 w-full h-full object-cover block"
                            onError={() =>
                              setImageErrors((prev) => ({ ...prev, [doc.id]: true }))
                            }
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <span className="block font-extrabold text-sm text-[#0F291A] truncate">
                          {doc.name}
                        </span>
                        <span className="block text-xs text-[#526058] truncate">
                          {doc.specialty}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#16794B] pt-0.5">
                          <Star className="w-3 h-3 fill-[#B2F12E] text-[#133622]" />
                          <span className="text-[#0F291A]">4.9</span>
                          <span className="text-slate-300">·</span>
                          <span>{doc.availableDays.join(', ')}</span>
                        </span>
                      </div>
                    </div>

                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isDocSelected
                          ? 'bg-[#B2F12E] text-[#133622]'
                          : 'border-2 border-slate-300 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                  </label>
                );
              })}
            </fieldset>
          </section>
        )}

        {/* =================================================================== */}
        {/* STEP 3: DATE & TIME SELECTION (48px Mobile Slots)                   */}
        {/* =================================================================== */}
        {!confirmedAppointment && step === 3 && (
          <section className="space-y-5">
            <div className="space-y-1">
              <h1
                ref={stepHeadingRef}
                tabIndex={-1}
                className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F291A] outline-none"
              >
                {cleanStepTitle(t.step2Time)}
              </h1>
              <p className="text-sm text-[#526058]">
                {selectedDoctor.name} · {selectedDateDisplay}
              </p>
            </div>

            {/* 4-Day Quick Strip */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-3.5">
              <div className="grid grid-cols-4 gap-2">
                {upcomingDays.map((dayObj) => {
                  const isQuickSelected = selectedIsoDate === dayObj.isoDate && !customDateValue;
                  return (
                    <button
                      key={dayObj.isoDate}
                      type="button"
                      onClick={() => handleSelectQuickDay(dayObj)}
                      className={`min-h-[72px] p-2 rounded-2xl text-center transition-colors border ${
                        isQuickSelected
                          ? 'bg-[#133622] border-[#133622] text-white shadow-xs'
                          : 'bg-[#F7F8F7] border-slate-200 text-[#0F291A] hover:border-slate-300'
                      }`}
                    >
                      <span
                        className={`block text-[10px] font-bold uppercase truncate ${
                          isQuickSelected ? 'text-[#B2F12E]' : 'text-[#526058]'
                        }`}
                      >
                        {dayObj.displayDay === 'Today' || dayObj.displayDay === 'Tomorrow'
                          ? dayObj.displayDay
                          : dayObj.dayName}
                      </span>
                      <span className="block text-base font-extrabold font-mono mt-0.5">
                        {dayObj.dayNum}
                      </span>
                      <span
                        className={`block text-[10px] ${
                          isQuickSelected ? 'text-emerald-100/80' : 'text-[#526058]'
                        }`}
                      >
                        {dayObj.monthName}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div>
                <label
                  htmlFor="booking-custom-date"
                  className="block text-xs font-bold text-[#526058] mb-1.5"
                >
                  {t.selectAnyDate}
                </label>
                <input
                  id="booking-custom-date"
                  type="date"
                  min={upcomingDays[0].isoDate}
                  value={customDateValue}
                  onChange={handleCustomDateChange}
                  className="clinic-form-input w-full px-3.5 rounded-xl border border-slate-200 bg-[#F7F8F7] font-mono text-[#0F291A] focus:bg-white focus:border-[#133622] focus:outline-none"
                />
              </div>
            </div>

            {/* Morning & Afternoon Slots */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-4">
              <fieldset className="space-y-2">
                <legend className="text-xs font-extrabold uppercase tracking-wider text-[#526058]">
                  Morning
                </legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {MORNING_SLOTS.map((slot) => {
                    const status = checkSlotAvailability(slot);
                    const isSlotSelected = selectedSlot === slot && status.available;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={!status.available}
                        onClick={() => setSelectedSlot(slot)}
                        className={`min-h-[48px] px-3 rounded-xl font-mono text-sm font-bold transition-colors border ${
                          !status.available
                            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                            : isSlotSelected
                            ? 'bg-[#133622] border-[#133622] text-[#B2F12E] shadow-xs'
                            : 'bg-[#F7F8F7] border-slate-200 text-[#0F291A] hover:border-[#133622]/40'
                        }`}
                      >
                        <span className={!status.available ? 'line-through block text-xs' : ''}>
                          {slot}
                        </span>
                        {!status.available && (
                          <span className="block font-sans text-[10px] font-semibold">
                            {status.label}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="space-y-2">
                <legend className="text-xs font-extrabold uppercase tracking-wider text-[#526058]">
                  Afternoon
                </legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {AFTERNOON_SLOTS.map((slot) => {
                    const status = checkSlotAvailability(slot);
                    const isSlotSelected = selectedSlot === slot && status.available;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={!status.available}
                        onClick={() => setSelectedSlot(slot)}
                        className={`min-h-[48px] px-3 rounded-xl font-mono text-sm font-bold transition-colors border ${
                          !status.available
                            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                            : isSlotSelected
                            ? 'bg-[#133622] border-[#133622] text-[#B2F12E] shadow-xs'
                            : 'bg-[#F7F8F7] border-slate-200 text-[#0F291A] hover:border-[#133622]/40'
                        }`}
                      >
                        <span className={!status.available ? 'line-through block text-xs' : ''}>
                          {slot}
                        </span>
                        {!status.available && (
                          <span className="block font-sans text-[10px] font-semibold">
                            {status.label}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          </section>
        )}

        {/* =================================================================== */}
        {/* STEP 4: PATIENT DETAILS & PAYMENT (Semantic Form + Mobile Inputs)   */}
        {/* =================================================================== */}
        {!confirmedAppointment && step === 4 && (
          <form
            id="booking-details-form"
            onSubmit={handleConfirmReservation}
            noValidate
            aria-labelledby="step4-heading"
            className="space-y-4"
          >
            <div className="space-y-1">
              <h1
                id="step4-heading"
                ref={stepHeadingRef}
                tabIndex={-1}
                className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F291A] outline-none"
              >
                {cleanStepTitle(t.step3Details)}
              </h1>
              <p className="text-sm text-[#526058]">{t.smsGuarantee}</p>
            </div>

            {/* Clean Compact Summary Strip */}
            <div className="rounded-2xl bg-[#133622] text-white p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-emerald-100/80">{t.step1Treatment}</span>
                <span className="font-bold text-right truncate">
                  {selectedService.name[lang] || selectedService.name.en}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-emerald-100/80">Doctor &amp; Slot</span>
                <span className="font-bold text-[#B2F12E] text-right truncate">
                  {selectedDoctor.name} · {selectedDateDisplay} · {selectedSlot}
                </span>
              </div>
              {selectedService.depositRequired && (
                <div className="pt-2 border-t border-white/15 flex items-center justify-between font-mono">
                  <span className="text-emerald-100/80 font-sans">Reservation Deposit</span>
                  <span className="font-extrabold text-sm text-[#B2F12E]">
                    {selectedService.depositAmountETB} ETB
                  </span>
                </div>
              )}
            </div>

            {/* Single-Column Mobile Form Fields (16px font, post-interaction validation) */}
            <div className="rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 space-y-4">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label
                  htmlFor="booking-patient-name"
                  className="block text-sm font-bold text-[#0F291A]"
                >
                  {t.fullNameLabel} <span aria-hidden="true" className="text-rose-600">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  id="booking-patient-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  enterKeyHint="next"
                  placeholder={t.fullNamePlaceholder}
                  value={patientName}
                  aria-invalid={showNameError ? 'true' : 'false'}
                  aria-describedby={showNameError ? 'booking-name-error' : undefined}
                  onChange={(e) => setPatientName(e.target.value)}
                  onBlur={() => setTouchedFields((prev) => ({ ...prev, name: true }))}
                  className={`clinic-form-input w-full px-3.5 rounded-xl border bg-[#F7F8F7] text-[#0F291A] focus:bg-white focus:outline-none focus:border-[#133622] transition-colors ${
                    showNameError ? 'user-invalid-fallback border-rose-600 bg-rose-50' : 'border-slate-300'
                  }`}
                />
                {showNameError && (
                  <p id="booking-name-error" className="text-xs font-semibold text-rose-700 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{nameErrorText}</span>
                  </p>
                )}
              </div>

              {/* Phone Number (Format hint placed above input so autofill never covers it) */}
              <div className="space-y-1.5">
                <label
                  htmlFor="booking-patient-phone"
                  className="block text-sm font-bold text-[#0F291A]"
                >
                  {t.phoneLabel} <span aria-hidden="true" className="text-rose-600">*</span>
                </label>
                <p id="booking-phone-hint" className="text-xs text-[#526058]">
                  {t.phoneHelp}
                </p>
                <input
                  ref={phoneInputRef}
                  id="booking-patient-phone"
                  name="tel"
                  type="tel"
                  inputMode="tel"
                  required
                  autoComplete="tel"
                  enterKeyHint="next"
                  placeholder={t.phonePlaceholder}
                  value={patientPhone}
                  aria-invalid={showPhoneError ? 'true' : 'false'}
                  aria-describedby={
                    showPhoneError ? 'booking-phone-hint booking-phone-error' : 'booking-phone-hint'
                  }
                  onChange={(e) => setPatientPhone(e.target.value)}
                  onBlur={() => setTouchedFields((prev) => ({ ...prev, phone: true }))}
                  className={`clinic-form-input w-full px-3.5 rounded-xl border bg-[#F7F8F7] font-mono text-[#0F291A] focus:bg-white focus:outline-none focus:border-[#133622] transition-colors ${
                    showPhoneError ? 'user-invalid-fallback border-rose-600 bg-rose-50' : 'border-slate-300'
                  }`}
                />
                {showPhoneError && (
                  <p id="booking-phone-error" className="text-xs font-semibold text-rose-700 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{phoneErrorText}</span>
                  </p>
                )}
              </div>

              {/* Optional Clinical Notes */}
              <div className="space-y-1.5">
                <label
                  htmlFor="booking-patient-notes"
                  className="block text-sm font-bold text-[#0F291A]"
                >
                  Notes (Optional)
                </label>
                <input
                  id="booking-patient-notes"
                  name="notes"
                  type="text"
                  enterKeyHint="done"
                  placeholder="e.g. Tooth sensitivity or preferred timing"
                  value={patientNotes}
                  onChange={(e) => setPatientNotes(e.target.value)}
                  className="clinic-form-input w-full px-3.5 rounded-xl border border-slate-300 bg-[#F7F8F7] text-[#0F291A] focus:bg-white focus:outline-none focus:border-[#133622] transition-colors"
                />
              </div>

              {/* Payment Method Radio Fieldset */}
              {selectedService.depositRequired && (
                <fieldset className="space-y-2 pt-1">
                  <legend className="text-sm font-bold text-[#0F291A]">{t.paymentRail}</legend>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        {
                          id: 'telebirr' as const,
                          name: 'Telebirr',
                          code: '*127#',
                          Icon: Smartphone,
                        },
                        {
                          id: 'cbe_birr' as const,
                          name: 'CBE Birr',
                          code: 'CBE App',
                          Icon: CreditCard,
                        },
                      ] as const
                    ).map((rail) => {
                      const isActive = paymentRail === rail.id;
                      return (
                        <label
                          key={rail.id}
                          htmlFor={`pay-${rail.id}`}
                          className={`min-h-[60px] p-3 rounded-2xl border-2 cursor-pointer flex items-center gap-2.5 transition-colors ${
                            isActive
                              ? 'border-[#133622] bg-[#F2FCE2]/45'
                              : 'border-slate-200 bg-[#F7F8F7] hover:border-slate-300'
                          }`}
                        >
                          <input
                            id={`pay-${rail.id}`}
                            type="radio"
                            name="paymentRail"
                            value={rail.id}
                            checked={isActive}
                            onChange={() => setPaymentRail(rail.id)}
                            className="visually-hidden"
                          />
                          <span
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                              isActive
                                ? 'bg-[#133622] text-[#B2F12E]'
                                : 'bg-white border border-slate-200 text-[#526058]'
                            }`}
                          >
                            <rail.Icon className="w-4 h-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-extrabold text-[#0F291A]">
                              {rail.name}
                            </span>
                            <span className="block text-[11px] font-mono text-[#526058]">
                              {rail.code}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}
            </div>
          </form>
        )}

        {/* =================================================================== */}
        {/* CONFIRMED DIGITAL BOARDING PASS (Calm Forest & Electric Lime Pass)   */}
        {/* =================================================================== */}
        {confirmedAppointment && (
          <section className="space-y-5 pt-2">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-full bg-[#B2F12E] text-[#133622] flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-7 h-7 stroke-[2.2]" />
              </div>
              <h1
                ref={stepHeadingRef}
                tabIndex={-1}
                className="text-2xl font-extrabold tracking-tight text-[#0F291A] outline-none"
              >
                {t.instantBookingSuccess}
              </h1>
              <p className="text-sm text-[#526058] max-w-sm mx-auto">{t.smsGuarantee}</p>
            </div>

            <div className="rounded-[24px] bg-white border border-slate-200/90 shadow-sm overflow-clip">
              {/* Top Pass Header */}
              <div className="bg-[#133622] text-white px-5 py-4 flex items-center justify-between gap-3">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-emerald-100/75 font-mono">
                    {t.reservationId}
                  </span>
                  <span className="text-lg font-mono font-extrabold text-white">
                    {confirmedAppointment.id}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B2F12E] text-[#133622] text-xs font-extrabold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Confirmed</span>
                </span>
              </div>

              {/* Pass Grid */}
              <div className="p-5 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-[#526058]">{t.fullNameLabel}</span>
                    <span className="block font-bold text-sm text-[#0F291A] mt-0.5 truncate">
                      {confirmedAppointment.patientName}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#526058]">Phone</span>
                    <span className="block font-mono font-bold text-sm text-[#0F291A] mt-0.5">
                      {confirmedAppointment.patientPhone}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#526058]">Specialist</span>
                    <span className="block font-bold text-sm text-[#0F291A] mt-0.5 truncate">
                      {confirmedAppointment.doctorName}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[#526058]">Time</span>
                    <span className="block font-bold text-sm text-[#0F291A] mt-0.5">
                      {selectedDateDisplay} · {selectedSlot}
                    </span>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-[#526058]">Treatment</span>
                    <span className="block font-bold text-sm text-[#0F291A]">
                      {confirmedAppointment.serviceName}
                    </span>
                  </div>
                  {confirmedAppointment.depositPaidETB > 0 && (
                    <div className="text-right shrink-0">
                      <span className="block text-[#526058]">Deposit Paid</span>
                      <span className="block font-mono font-extrabold text-sm text-[#16794B]">
                        {confirmedAppointment.depositPaidETB} ETB
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-[#526058]">
                  <MapPin className="w-4 h-4 text-[#16794B] shrink-0" />
                  <span>{clinic.location}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 min-h-[48px] px-4 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-[#0F291A] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Printer className="w-4 h-4 text-[#526058]" />
                <span>Print Pass</span>
              </button>
              {onBackToApp ? (
                <button
                  type="button"
                  onClick={onBackToApp}
                  className="flex-1 min-h-[48px] px-4 rounded-full bg-[#133622] hover:bg-[#1B4A2F] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <span>{t.returnHome}</span>
                  <ArrowRight className="w-4 h-4 text-[#B2F12E]" />
                </button>
              ) : (
                <Link
                  href="/book"
                  className="flex-1 min-h-[48px] px-4 rounded-full bg-[#133622] hover:bg-[#1B4A2F] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <span>{t.returnHome}</span>
                  <ArrowRight className="w-4 h-4 text-[#B2F12E]" />
                </Link>
              )}
            </div>
          </section>
        )}
      </main>

      {/* ===================================================================== */}
      {/* 3. STICKY THUMB-ZONE ACTION BAR (Steps 1–4, effortless on mobile)     */}
      {/* ===================================================================== */}
      {!confirmedAppointment && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-4 py-3 shadow-[0_-6px_24px_-8px_rgba(19,54,34,0.12)]">
          <div className="max-w-lg mx-auto flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#0F291A] truncate">
                {selectedService.name[lang] || selectedService.name.en}
              </p>
              <p className="text-xs font-mono font-bold text-[#16794B]">
                {selectedService.priceETB.toLocaleString()} ETB
                {selectedService.depositRequired && (
                  <span className="text-[#526058] font-sans font-normal">
                    {' '}
                    · {selectedService.depositAmountETB} ETB deposit
                  </span>
                )}
              </p>
            </div>

            {step < 4 ? (
              <button
                key="step-continue-btn"
                type="button"
                onClick={() => {
                  const next = (step + 1) as 1 | 2 | 3 | 4;
                  if (next === 4) {
                    setSubmitAttempted(false);
                  }
                  setStep(next);
                }}
                className="min-h-[48px] px-5 rounded-full bg-[#133622] hover:bg-[#1B4A2F] text-white text-sm font-bold inline-flex items-center gap-2.5 shrink-0 transition-colors shadow-sm"
              >
                <span>{t.continueBtn}</span>
                <span className="w-6 h-6 rounded-full bg-[#B2F12E] text-[#133622] flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
              </button>
            ) : (
              <button
                key="step-confirm-btn"
                type="submit"
                form="booking-details-form"
                disabled={isProcessing}
                className="min-h-[48px] px-5 rounded-full bg-[#133622] hover:bg-[#1B4A2F] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center gap-2.5 shrink-0 transition-colors shadow-sm"
              >
                {isProcessing ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-[#B2F12E] rounded-full animate-spin" />
                    <span>{t.verifyingPayment}</span>
                  </>
                ) : (
                  <>
                    <span>{depositCTA}</span>
                    <span className="w-6 h-6 rounded-full bg-[#B2F12E] text-[#133622] flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Assistant kept clear above sticky thumb action bar */}
      {confirmedAppointment && (
        <SinnaAICopilot
          mode="patient"
          currentLang={lang as ChatLanguage}
          onLanguageChange={(newLang) => setLang(newLang as BookingLang)}
        />
      )}
    </div>
  );
}
