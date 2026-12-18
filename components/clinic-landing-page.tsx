'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Calendar,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  CheckCircle2,
  ArrowRight,
  Globe,
  Sparkles,
  Award,
  Stethoscope,
  SlidersHorizontal,
  HeartHandshake,
  Building2,
  Menu,
  X,
  Pause,
  Play,
  ExternalLink,
  Instagram,
  Send,
  Lock,
} from 'lucide-react';
import { BookingLang } from '@/lib/i18n-booking';
import { useSinnaStore } from '@/lib/store';
import { PatientBookingPortal } from '@/components/patient-booking-portal';
import { SmsToast } from '@/components/sms-toast';
import { SinnaAICopilot } from '@/components/sinna-ai-copilot';
import { ChatLanguage } from '@/lib/clinical-rag-engine';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface ClinicLandingPageProps {
  clinicSlug?: string;
  initialLang?: BookingLang;
}

const FALLBACK_DENTAL_IMG =
  'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=900&auto=format&fit=crop&q=80';

function DoubleDotMark({ variant = 'light' }: { variant?: 'light' | 'dark' }) {
  return (
    <span className="inline-flex items-center shrink-0" aria-hidden="true">
      <span
        className={`w-3 h-3 rounded-full ${
          variant === 'dark' ? 'bg-white/40' : 'bg-[#133622]/25'
        }`}
      />
      <span className="w-3 h-3 rounded-full bg-[#B2F12E] -ml-1.5 ring-2 ring-transparent" />
    </span>
  );
}

function StarburstIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 1.5l1.6 6.2 5.4-3.4-2.9 5.7 6.4 2-6.4 2 2.9 5.7-5.4-3.4-1.6 6.2-1.6-6.2-5.4 3.4 2.9-5.7-6.4-2 6.4-2-2.9-5.7 5.4 3.4z" />
    </svg>
  );
}

function SparkleAccent({ className = 'w-6 h-6 text-[#B2F12E]' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z" />
    </svg>
  );
}

function ClinicSealBadge({ label = 'NAHOME DENTAL • ADDIS ABABA • ' }: { label?: string }) {
  return (
    <div
      className="relative w-24 h-24 rounded-full bg-[#133622] border-2 border-[#B2F12E]/80 shadow-xl flex items-center justify-center select-none"
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" className="w-full h-full animate-[spin_22s_linear_infinite]">
        <defs>
          <path
            id="clinic-seal-path"
            d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
          />
        </defs>
        <text
          fill="#E2F8B5"
          fontSize="8.8"
          fontWeight="700"
          letterSpacing="2.3"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          <textPath href="#clinic-seal-path">{label.repeat(2)}</textPath>
        </text>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-9 h-9 rounded-full bg-[#B2F12E] text-[#133622] flex items-center justify-center shadow-sm">
          <ArrowRight className="w-4 h-4 -rotate-45 stroke-[2.5]" />
        </div>
      </div>
    </div>
  );
}

const LANDING_I18N: Record<
  BookingLang,
  {
    gateTitle: string;
    gateSubtitle: string;
    navHome: string;
    navServices: string;
    navAbout: string;
    navResults: string;
    navFaq: string;
    staffPortal: string;
    heroEyebrow: string;
    heroTitleLine1: string;
    heroTitleLine2: string;
    heroTitleLine3: string;
    heroSubtitle: string;
    bookCta: string;
    exploreCta: string;
    trustRating: string;
    trustDeposit: string;
    tickerItems: string[];
    pauseTicker: string;
    resumeTicker: string;
    aboutEyebrow: string;
    aboutHeading: string;
    aboutBody: string;
    aboutBars: { label: string; pct: number }[];
    aboutCta: string;
    stats: { value: string; label: string }[];
    servicesEyebrow: string;
    servicesHeading: string;
    viewAllServices: string;
    hideAllServices: string;
    bookTreatment: string;
    featuredCards: {
      title: string;
      desc: string;
      fee: string;
      image: string;
      serviceId: string;
      featured?: boolean;
    }[];
    specialistsEyebrow: string;
    specialistsHeading: string;
    bookWithDoctor: string;
    baEyebrow: string;
    baHeading: string;
    baDesc: string;
    baBefore: string;
    baAfter: string;
    baCaption: string;
    locationHeading: string;
    mapsBtn: string;
    callBtn: string;
    faqEyebrow: string;
    faqHeading: string;
    faqs: { q: string; a: string }[];
    footerNote: string;
    openBookingLabel: string;
  }
> = {
  en: {
    gateTitle: 'Welcome to Nahome Dental Speciality Clinic',
    gateSubtitle: 'Choose your preferred language to explore treatments, clinical specialists, and instant Telebirr scheduling.',
    navHome: 'Home',
    navServices: 'Services',
    navAbout: 'About',
    navResults: 'Results',
    navFaq: 'FAQ',
    staffPortal: 'Staff Portal',
    heroEyebrow: "Ethiopia's Premier Dental Specialty Center",
    heroTitleLine1: 'Precision Dentistry &',
    heroTitleLine2: 'Specialist Oral Care',
    heroTitleLine3: 'in Addis Ababa',
    heroSubtitle:
      'Hospital-grade sterilization, 3D digital radiography, implants, and orthodontic excellence at Morning Star Mall, Bole Medhanialem.',
    bookCta: 'Book Appointment',
    exploreCta: 'View All Services',
    trustRating: '4.9 / 5 Verified Patient Rating',
    trustDeposit: '300 ETB Telebirr Slot Confirmation',
    tickerItems: [
      'Implantology & 3D CBCT',
      'Orthodontics & Clear Aligners',
      'Single-Visit Endodontics',
      'Aesthetic Smile Design',
      'Laser Teeth Whitening',
      'Oral & Maxillofacial Surgery',
      'Restorative Dentistry',
    ],
    pauseTicker: 'Pause marquee',
    resumeTicker: 'Play marquee',
    aboutEyebrow: 'About Our Clinic',
    aboutHeading: 'Clinical Precision & Specialist Care Across Every Discipline',
    aboutBody:
      'Nahome Dental Speciality Clinic unites Ethiopian specialist dentists, digital CAD/CAM diagnostics, and strict autoclave sterilization protocols inside serene private operatories in Bole Medhanialem.',
    aboutBars: [
      { label: 'Hospital-Grade Sterilization & Hygiene', pct: 100 },
      { label: 'Patient Comfort & Pain-Free Protocols', pct: 99 },
      { label: 'Digital 3D Diagnostic Accuracy', pct: 98 },
    ],
    aboutCta: 'Meet Our Specialists',
    stats: [
      { value: '15k+', label: 'Patients Treated' },
      { value: '14+', label: 'Years Clinical Excellence' },
      { value: '99%', label: 'Patient Satisfaction' },
      { value: '20+', label: 'Specialized Treatments' },
    ],
    servicesEyebrow: 'Our Specialties',
    servicesHeading: 'Tailored Treatments for Lasting Oral Health',
    viewAllServices: 'View All Services',
    hideAllServices: 'Show Featured Only',
    bookTreatment: 'Book Treatment',
    featuredCards: [
      {
        title: 'Ultrasonic Scaling & Care',
        desc: 'Gentle piezo-ultrasonic biofilm removal, periodontal polishing, and digital checkup with zero sensitivity.',
        fee: '1,500 ETB',
        image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=800&auto=format&fit=crop&q=80',
        serviceId: 'srv-cleaning',
      },
      {
        title: 'Titanium Implants & Crowns',
        desc: '3D-guided Swiss & German titanium dental implants with custom zirconia crowns and multi-year clinical assurance.',
        fee: '28,000 ETB',
        image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=800&auto=format&fit=crop&q=80',
        serviceId: 'srv-implant',
        featured: true,
      },
      {
        title: 'Orthodontics & Braces',
        desc: 'Precision self-ligating braces and discreet clear aligners tailored by specialist orthodontists with staged ETB plans.',
        fee: '800 ETB Consult',
        image: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?w=800&auto=format&fit=crop&q=80',
        serviceId: 'srv-braces',
      },
    ],
    specialistsEyebrow: 'Specialist Team',
    specialistsHeading: 'Lead Consultants & Attending Surgeons',
    bookWithDoctor: 'Reserve With Doctor',
    baEyebrow: 'Clinical Transformations',
    baHeading: 'Verified Restorative & Cosmetic Outcomes',
    baDesc: 'Drag across to inspect natural shade-matched composite layering and full-arch orthodontic symmetry achieved at our clinic.',
    baBefore: 'Initial Presentation',
    baAfter: 'Completed Restoration',
    baCaption: 'Natural enamel translucency · Minimal-prep layering & alignment',
    locationHeading: 'Visit Nahome Dental Speciality Clinic',
    mapsBtn: 'Open Google Maps',
    callBtn: 'Call Reception',
    faqEyebrow: 'Patient Guidance',
    faqHeading: 'Frequently Asked Questions',
    faqs: [
      {
        q: 'How does the 300 ETB Telebirr or CBE Birr reservation deposit work?',
        a: 'Your 300 ETB booking deposit locks your specialist chair immediately via instant SMS confirmation and is deducted in full from your final Ministry of Revenues (MoR) receipt at the clinic.',
      },
      {
        q: 'Are consultations and dental implants painful?',
        a: 'Every restorative, endodontic, and surgical visit uses buffered local anesthesia, micro-atraumatic instruments, and calm post-procedure care protocols.',
      },
      {
        q: 'Can orthodontic braces or multi-stage restorative work be paid in installments?',
        a: 'Yes. Formal treatment plans include clear Ethiopian Birr (ETB) staged quotes with transparent monthly or per-visit installment schedules.',
      },
      {
        q: 'What are your sterilization and hygiene standards?',
        a: 'Every operatory enforces strict Class-B vacuum autoclaving for sealed handpieces, single-use disposables, and hospital-grade surface disinfection between every patient.',
      },
    ],
    footerNote: 'Ministry of Revenues (MoR) Licensed Practice · TIN 0049283711 · Addis Ababa, Ethiopia',
    openBookingLabel: 'Schedule Appointment',
  },
  am: {
    gateTitle: 'እንኳን ወደ ናሆም ዴንታል ስፔሻሊቲ ክሊኒክ በደህና መጡ',
    gateSubtitle: 'አገልግሎቶችን ለመመልከት እና በቴሌብር ወይም በሲቢኢ ብር ቀጠሮ ለመያዝ ቋንቋ ይምረጡ።',
    navHome: 'መነሻ',
    navServices: 'አገልግሎቶች',
    navAbout: 'ስለ እኛ',
    navResults: 'ውጤቶች',
    navFaq: 'ጥያቄዎች',
    staffPortal: 'የሰራተኞች መግቢያ',
    heroEyebrow: 'በኢትዮጵያ ግንባር ቀደም የጥርስ ስፔሻሊቲ ማዕከል',
    heroTitleLine1: 'ዘመናዊ የጥርስ ህክምና እና',
    heroTitleLine2: 'የስፔሻሊስት ቀዶ ጥገና',
    heroTitleLine3: 'በአዲስ አበባ',
    heroSubtitle:
      'ከፍተኛ የንጽህና ደረጃ፣ 3D ዲጂታል ራጅ፣ የጥርስ ተከላ እና የብሬስ ህክምና በቦሌ መድኃኔዓለም ሞርኒንግ ስታር ሞል።',
    bookCta: 'ቀጠሮ ይያዙ',
    exploreCta: 'ሁሉንም አገልግሎቶች ይመልከቱ',
    trustRating: '4.9 / 5 የተረጋገጠ የታካሚ እርካታ',
    trustDeposit: 'በ300 ብር ቴሌብር ቀጠሮ ማረጋገጫ',
    tickerItems: [
      'የጥርስ ተከላ እና 3D ምርመራ',
      'ብሬስ እና የጥርስ ማስተካከል',
      'የስር (ነርቭ) ህክምና',
      'የጥርስ ውበት እና ማንጣት',
      'የአፍ እና የመንጋጋ ቀዶ ጥገና',
      'ዘመናዊ የጥርስ ሙሌት',
    ],
    pauseTicker: 'አቁም',
    resumeTicker: 'አስቀጥል',
    aboutEyebrow: 'ስለ ክሊኒካችን',
    aboutHeading: 'ዓለም አቀፍ ደረጃውን የጠበቀ የጥርስ ስፔሻሊቲ ህክምና',
    aboutBody:
      'ናሆም ዴንታል ስፔሻሊቲ ክሊኒክ ልምድ ያላቸው ስፔሻሊስት ሀኪሞችን፣ ዘመናዊ ዲጂታል መሳሪያዎችን እና ጥብቅ የአውቶክሌቭ ንጽህና ስርዓትን አጣምሮ የያዘ ማዕከል ነው።',
    aboutBars: [
      { label: 'የሆስፒታል ደረጃ ንጽህና እና ስቴሪላይዜሽን', pct: 100 },
      { label: 'ያለ ህመም ምቹ የህክምና አገልግሎት', pct: 99 },
      { label: 'የ 3D ዲጂታል ምርመራ ትክክለኛነት', pct: 98 },
    ],
    aboutCta: 'ሀኪሞቻችንን ይመልከቱ',
    stats: [
      { value: '15k+', label: 'የታከሙ ታካሚዎች' },
      { value: '14+', label: 'ዓመታት ክሊኒካዊ ልምድ' },
      { value: '99%', label: 'የታካሚ እርካታ' },
      { value: '20+', label: 'ልዩ የህክምና ዘርፎች' },
    ],
    servicesEyebrow: 'የህክምና ዘርፎቻችን',
    servicesHeading: 'ለጤናማ እና ውብ ፈገግታ የተዘጋጁ አገልግሎቶች',
    viewAllServices: 'ሁሉንም ዋጋዎች ይመልከቱ',
    hideAllServices: 'ዋናዎቹን ብቻ አሳይ',
    bookTreatment: 'ህክምና ይያዙ',
    featuredCards: [
      {
        title: 'የጥርስ ማጽዳት (Scaling)',
        desc: 'በዘመናዊ አልትራሶኒክ መሳሪያ ያለ ህመም እና ያለ መቆጥቆጥ የጥርስ ድንጋይና ቆሻሻ ማጽዳት።',
        fee: '1,500 ብር',
        image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=800&auto=format&fit=crop&q=80',
        serviceId: 'srv-cleaning',
      },
      {
        title: 'የጥርስ ተከላ (Dental Implant)',
        desc: 'በ3D እቅድ የሚታገዝ የታይታኒየም የጥርስ ተከላ እና ጠንካራ የሴራሚክ ሽፋን።',
        fee: '28,000 ብር',
        image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=800&auto=format&fit=crop&q=80',
        serviceId: 'srv-implant',
        featured: true,
      },
      {
        title: 'የብሬስ ህክምና (Orthodontics)',
        desc: 'በስፔሻሊስት የሚታዘዝ ዘመናዊ የብሬስ ማስተካከያ እና ምቹ የክፍያ አማራጭ።',
        fee: '800 ብር ምርመራ',
        image: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?w=800&auto=format&fit=crop&q=80',
        serviceId: 'srv-braces',
      },
    ],
    specialistsEyebrow: 'ስፔሻሊስት ሀኪሞች',
    specialistsHeading: 'አንጋፋ አማካሪ ሀኪሞቻችን እና ቀዶ ጠጋኞች',
    bookWithDoctor: 'ከሀኪሙ ጋር ይያዙ',
    baEyebrow: 'ክሊኒካዊ ውጤቶች',
    baHeading: 'የታከሙ ታካሚዎች እውነተኛ ውጤቶች',
    baDesc: 'ከህክምናው በፊት እና በኋላ ያለውን ልዩነት ለማየት መስመሩን ወደ ግራ እና ቀኝ ያንሸራትቱ።',
    baBefore: 'ከህክምና በፊት',
    baAfter: 'ከህክምና በኋላ',
    baCaption: 'ተፈጥሯዊ የጥርስ ቀለም እና ትክክለኛ አሰላለፍ',
    locationHeading: 'ናሆም ዴንታል ስፔሻሊቲ ክሊኒክን ይጎብኙ',
    mapsBtn: 'ጉግል ካርታ ይክፈቱ',
    callBtn: 'ወደ መቀበያ ይደውሉ',
    faqEyebrow: 'የታካሚ መመሪያ',
    faqHeading: 'በተደጋጋሚ የሚጠየቁ ጥያቄዎች',
    faqs: [
      {
        q: 'የ 300 ብር የቴሌብር ወይም የሲቢኢ ብር ቅድመ ክፍያ እንዴት ይሰራል?',
        a: 'የ 300 ብር ቅድመ ክፍያ ወንበርዎን በፍጥነት በSMS ያረጋግጣል፤ ክሊኒኩ ሲደርሱም ከጠቅላላው የህክምና ሂሳብዎ ላይ ሙሉ በሙሉ ይቀነሳል።',
      },
      {
        q: 'ህክምናው ወይም የጥርስ ተከላው ህመም አለው?',
        a: 'ሁሉም ህክምናዎች በዘመናዊ ማደንዘዣ እና ጥንቃቄ በተሞላበት መንገድ ስለሚከናወኑ ህመም አይኖርም።',
      },
      {
        q: 'የብሬስ ወይም ከፍተኛ ህክምናዎችን በክፍያ እቅድ (በየወሩ) መክፈል ይቻላል?',
        a: 'አዎን፣ ግልጽ የሆነ የህክምና እቅድ እና በየጉብኝቱ ወይም በየወሩ የሚከፈል ምቹ አማራጭ አዘጋጅተናል።',
      },
      {
        q: 'የክሊኒኩ የንጽህና አጠባበቅ እንዴት ነው?',
        a: 'መሳሪያዎች በሙሉ በClass-B አውቶክሌቭ ከፍተኛ ሙቀት ይጸዳሉ እንዲሁም ለእያንዳንዱ ታካሚ በአዲስ ማሸጊያ ይከፈታሉ።',
      },
    ],
    footerNote: 'በገቢዎች ሚኒስቴር ህጋዊ ፈቃድ ያለው ክሊኒክ · TIN 0049283711 · አዲስ አበባ',
    openBookingLabel: 'ቀጠሮ ይያዙ',
  },
  om: {
    gateTitle: 'Baga gara Nahome Dental Speciality Clinic dhuftan',
    gateSubtitle: 'Tajaajila ilkaanii ilaalchuu fi Telebirr ykn CBE Birrtiin beellama qabachuuf afaan keessan filadhaa.',
    navHome: 'Fuula Jalqabaa',
    navServices: 'Tajaajiloota',
    navAbout: "Waa'ee Keenya",
    navResults: "Bu'aa Yaalaa",
    navFaq: 'Gaaffilee',
    staffPortal: 'Seensa Hojjettootaa',
    heroEyebrow: 'Giddugala Yaala Ilkaanii Addaa Itoophiyaa',
    heroTitleLine1: 'Yaala Ilkaanii Ammayyaa fi',
    heroTitleLine2: 'Baqaqsanii Yaaluu Addaa',
    heroTitleLine3: 'Finfinneetti',
    heroSubtitle:
      'Qulqullina sadarkaa hospitaalaa, raajii dijitaalaa 3D, dhaabbii ilkaanii fi yaala breesii gamoo Morning Star Mall, Boleetti.',
    bookCta: 'Beellama Qabadhaa',
    exploreCta: 'Tajaajiloota Hunda Ilaali',
    trustRating: 'Sadarkaa 4.9 / 5 Mirkanaa’e',
    trustDeposit: 'Mirkaneessa Telebirr 300 ETB',
    tickerItems: [
      'Dhaabbii Ilkaanii & 3D CBCT',
      'Yaala Breesii & Qajeelchuu',
      'Yaala Narvii Ilkaanii',
      'Miidhagina & Addeessuu',
      'Baqaqsanii Yaaluu Afaanii',
      'Guutuu Ilkaanii Ammayyaa',
    ],
    pauseTicker: 'Dhaabi',
    resumeTicker: 'Itti fufi',
    aboutEyebrow: "Waa'ee Klinika Keenyaa",
    aboutHeading: 'Ogeessota Olaanoo fi Qulqullina Sadarkaa Addunyaa',
    aboutBody:
      'Nahome Dental Speciality Clinic ogeessota yaala ilkaanii muuxannoo olaanaa qaban, teeknooloojii dijitaalaa fi qulqullina autoclave walitti qaba.',
    aboutBars: [
      { label: 'Qulqullina Sadarkaa Hospitaalaa', pct: 100 },
      { label: 'Yaala Dhukkubbii Malee fi Mijataa', pct: 99 },
      { label: 'Qorannoo Dijitaalaa 3D Sirrii Ta’e', pct: 98 },
    ],
    aboutCta: 'Ogeessota Keenya Beekaa',
    stats: [
      { value: '15k+', label: 'Dhukkubsattoota Yaalaman' },
      { value: '14+', label: 'Waggaa Muuxannoo' },
      { value: '99%', label: 'Itti Quufinsa' },
      { value: '20+', label: 'Tajaajila Addaa' },
    ],
    servicesEyebrow: 'Tajaajiloota Keenya',
    servicesHeading: 'Kunuunsa Fayyaa Ilkaanii Waaraa Ta’e',
    viewAllServices: 'Gatii Hunda Ilaali',
    hideAllServices: 'Filatamoo Qofa Agarsiisi',
    bookTreatment: 'Yaala Qabadhaa',
    featuredCards: [
      {
        title: 'Qulqulleessa Ilkaanii',
        desc: 'Meeshaa ultrasonic ammayyaatiin dhukkubbii malee dhagaa fi xurii ilkaanii qulqulleessuu.',
        fee: '1,500 ETB',
        image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=800&auto=format&fit=crop&q=80',
        serviceId: 'srv-cleaning',
      },
      {
        title: 'Dhaabbii Ilkaanii (Implant)',
        desc: 'Dhaabbii ilkaanii titanium 3Dtiin deeggaramee fi uwwisa seraamikii cimaa.',
        fee: '28,000 ETB',
        image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=800&auto=format&fit=crop&q=80',
        serviceId: 'srv-implant',
        featured: true,
      },
      {
        title: 'Yaala Breesii (Orthodontics)',
        desc: 'Qajeelchuu ilkaanii ogeessa addaatiin qophaa’ee fi haala kaffaltii mijataa.',
        fee: '800 ETB Qorannoo',
        image: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?w=800&auto=format&fit=crop&q=80',
        serviceId: 'srv-braces',
      },
    ],
    specialistsEyebrow: 'Ogeessota Keenya',
    specialistsHeading: 'Ogeessota Olaanoo fi Baqaqsanii Yaaltota',
    bookWithDoctor: 'Ogeessa Kana Filadhaa',
    baEyebrow: "Bu'aa Yaalaa",
    baHeading: 'Jijjiirama Yaala Ilkaanii Mirkanaa’e',
    baDesc: 'Garaagarummaa yaala duraa fi boodaa ilaaluuf sarara gidduu gara bitaa fi mirgaatti sochoosaa.',
    baBefore: 'Yaala Dura',
    baAfter: 'Yaala Booda',
    baCaption: 'Halluu ilkaanii uumamaa fi qajeelchuu sirrii',
    locationHeading: 'Nahome Dental Speciality Clinic Daawwadhaa',
    mapsBtn: 'Google Maps Bani',
    callBtn: 'Bilbilaa',
    faqEyebrow: 'Qajeelfama Dhukkubsataa',
    faqHeading: 'Gaaffilee Yeroo Baay’ee Gaafataman',
    faqs: [
      {
        q: 'Kaffaltiin duraa Telebirr ykn CBE Birr 300 ETB akkamitti hojjeta?',
        a: 'Kaffaltiin 300 ETB barcuma keessan battalumatti mirkaneessa; yeroo yaala xumurtan gatii waliigalaa irraa ni hir’ifama.',
      },
      {
        q: 'Yaalli ilkaanii ykn dhaabbiin ilkaanii dhukkubbii qabaa?',
        a: 'Lakki, qoricha adoochaa ammayyaa fi meeshaa sirrii fayyadamuun dhukkubbii tokko malee raawwatama.',
      },
      {
        q: 'Yaala breesii fi karoora bal’aa suuta kaffaluun ni danda’amaa?',
        a: 'Eeyyee, karoora yaalaa ifa ta’een kaffaltii ji’a ji’aan ykn daawwannaa irratti hundaa’e ni dhiyeessina.',
      },
      {
        q: 'Sadarkaan qulqullina klinika keessanii maal fakkaata?',
        a: 'Meeshaan hundi autoclave Class-B tiin qulqullaa’ee dhukkubsataa hundaaf haaraan banama.',
      },
    ],
    footerNote: 'Klinika Eeyyama Seeraa Qabu · TIN 0049283711 · Finfinnee, Itoophiyaa',
    openBookingLabel: 'Beellama Qabadhaa',
  },
};

export function ClinicLandingPage({
  clinicSlug = 'bole-dental',
  initialLang = 'en',
}: ClinicLandingPageProps) {
  const store = useSinnaStore();
  const clinic = store.clinics[clinicSlug] || Object.values(store.clinics)[0];

  const [lang, setLang] = useState<BookingLang>(initialLang);
  const [hasChosenLang, setHasChosenLang] = useState<boolean>(initialLang !== 'en');
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | undefined>(undefined);
  const [showAllServices, setShowAllServices] = useState<boolean>(false);
  const [sliderPos, setSliderPos] = useState<number>(54);
  const [isDraggingSlider, setIsDraggingSlider] = useState<boolean>(false);
  const [isTickerPaused, setIsTickerPaused] = useState<boolean>(false);
  const [isNavWide, setIsNavWide] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [activeNavHref, setActiveNavHref] = useState<string>('#hero');

  const rootRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const headerInnerRef = useRef<HTMLDivElement>(null);
  const menuListRef = useRef<HTMLUListElement>(null);
  const langDialogRef = useRef<HTMLDialogElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const collageRef = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorHaloRef = useRef<HTMLDivElement>(null);
  const heroToothRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<HTMLDivElement>(null);
  const [isFinePointer, setIsFinePointer] = useState(false);

  const copy = LANDING_I18N[lang] || LANDING_I18N.en;

  // Open native <dialog> language selector when needed (uses top-layer & native Esc handling)
  useEffect(() => {
    const dialog = langDialogRef.current;
    if (!dialog) return;
    if (!hasChosenLang) {
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          // Ignore if already open
        }
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [hasChosenLang]);

  // Responsive navigation measurement using ResizeObserver (follows modern-web-guidance navbar pattern)
  useEffect(() => {
    const header = headerRef.current;
    const inner = headerInnerRef.current;
    const menu = menuListRef.current;
    if (!header || !inner || !menu || typeof ResizeObserver === 'undefined') return;

    let rafId = 0;
    let measureRafId = 0;
    const syncNavLayout = () => {
      header.classList.add('is-measuring');
      header.classList.add('is-wide');
      menu.removeAttribute('popover');

      const fits = inner.scrollWidth <= inner.clientWidth + 1 && window.innerWidth >= 960;
      setIsNavWide(fits);

      if (fits) {
        header.classList.add('is-wide');
        menu.removeAttribute('popover');
        setIsMobileMenuOpen(false);
      } else {
        header.classList.remove('is-wide');
        menu.setAttribute('popover', 'auto');
      }

      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        header.classList.remove('is-measuring');
      });
    };

    syncNavLayout();
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(measureRafId);
      measureRafId = requestAnimationFrame(syncNavLayout);
    });
    ro.observe(header);

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(measureRafId);
      ro.disconnect();
    };
  }, [lang]);

  // Detect fine pointer vs touch device (for Hero custom tooth cursor safety)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const pointerQuery = window.matchMedia('(pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPointerState = () => {
      setIsFinePointer(pointerQuery.matches && !motionQuery.matches);
    };
    syncPointerState();
    pointerQuery.addEventListener('change', syncPointerState);
    motionQuery.addEventListener('change', syncPointerState);
    return () => {
      pointerQuery.removeEventListener('change', syncPointerState);
      motionQuery.removeEventListener('change', syncPointerState);
    };
  }, []);

  // GPU-composited GSAP ScrollTrigger choreography + Hero 3D tilt, skipped under prefers-reduced-motion
  useEffect(() => {
    if (isBookingOpen || !hasChosenLang) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-collage-panel', {
        y: 36,
        opacity: 0,
        scale: 0.94,
        duration: 0.75,
        stagger: 0.14,
        delay: 0.15,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      if (scrollProgressRef.current && rootRef.current) {
        gsap.to(scrollProgressRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
          },
        });
      }

      gsap.utils.toArray<HTMLElement>('.section-reveal').forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      const staggerGroups: Array<{
        selector: string;
        from: gsap.TweenVars;
        start?: string;
      }> = [
        {
          selector: '.about-photo-stagger',
          from: { x: -28, opacity: 0, scale: 0.96, duration: 0.65, stagger: 0.18, ease: 'power3.out' },
        },
        {
          selector: '.about-bar-fill',
          from: { scaleX: 0, duration: 0.95, stagger: 0.16, ease: 'power3.out' },
          start: 'top 88%',
        },
        {
          selector: '.about-stat-stagger',
          from: { y: 24, opacity: 0, duration: 0.55, stagger: 0.12, ease: 'power3.out' },
          start: 'top 88%',
        },
        {
          selector: '.clinic-service-card',
          from: { y: 40, opacity: 0, scale: 0.95, duration: 0.65, stagger: 0.16, ease: 'power3.out' },
          start: 'top 84%',
        },
        {
          selector: '.doctor-card-stagger',
          from: { y: 32, opacity: 0, scale: 0.96, duration: 0.6, stagger: 0.15, ease: 'power3.out' },
          start: 'top 85%',
        },
        {
          selector: '.faq-item-stagger',
          from: { y: 20, opacity: 0, duration: 0.5, stagger: 0.09, ease: 'power2.out' },
          start: 'top 86%',
        },
      ];

      staggerGroups.forEach(({ selector, from, start }) => {
        const els = gsap.utils.toArray<HTMLElement>(selector);
        if (!els.length) return;
        gsap.from(els, {
          ...from,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: els[0].parentElement ?? els[0],
            start: start ?? 'top 85%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [isBookingOpen, hasChosenLang]);

  // One-by-one reveal when "View All Services" fee matrix is expanded
  useEffect(() => {
    if (!showAllServices || isBookingOpen || !hasChosenLang) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.expanded-service-card', {
        y: 22,
        opacity: 0,
        scale: 0.97,
        duration: 0.45,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, rootRef);

    return () => ctx.revert();
  }, [showAllServices, isBookingOpen, hasChosenLang]);

  // Global Mouse + Touch tracking halo/dot, Hero Tooth Cursor, and 3D Collage tilt
  useEffect(() => {
    if (isBookingOpen || !hasChosenLang || typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const dotEl = cursorDotRef.current;
    const haloEl = cursorHaloRef.current;
    const toothEl = heroToothRef.current;
    const heroEl = heroRef.current;
    const collageEl = collageRef.current;
    if (!dotEl || !haloEl) return;

    gsap.set([dotEl, haloEl], { xPercent: -50, yPercent: -50, opacity: 0 });
    if (toothEl) {
      gsap.set(toothEl, { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.6 });
    }

    const dotX = gsap.quickTo(dotEl, 'x', { duration: 0.12, ease: 'power3.out' });
    const dotY = gsap.quickTo(dotEl, 'y', { duration: 0.12, ease: 'power3.out' });
    const haloX = gsap.quickTo(haloEl, 'x', { duration: 0.32, ease: 'power3.out' });
    const haloY = gsap.quickTo(haloEl, 'y', { duration: 0.32, ease: 'power3.out' });
    const toothX = toothEl ? gsap.quickTo(toothEl, 'x', { duration: 0.14, ease: 'power3.out' }) : null;
    const toothY = toothEl ? gsap.quickTo(toothEl, 'y', { duration: 0.14, ease: 'power3.out' }) : null;
    const toothRot = toothEl ? gsap.quickTo(toothEl, 'rotation', { duration: 0.28, ease: 'power2.out' }) : null;
    const collageRotX = collageEl ? gsap.quickTo(collageEl, 'rotationX', { duration: 0.45, ease: 'power2.out' }) : null;
    const collageRotY = collageEl ? gsap.quickTo(collageEl, 'rotationY', { duration: 0.45, ease: 'power2.out' }) : null;

    let lastX = 0;
    let inHero = false;
    let touchHideTimer: number | null = null;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    const updateTrackers = (clientX: number, clientY: number, isTouch: boolean) => {
      dotX(clientX);
      dotY(clientY);
      haloX(clientX);
      haloY(clientY);

      const targetEl = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
      const isInteractive = Boolean(
        targetEl?.closest('a, button, summary, .clinic-service-card, .doctor-card-stagger')
      );
      const insideHero = Boolean(heroEl && targetEl && heroEl.contains(targetEl));

      if (finePointer && toothEl && toothX && toothY && toothRot) {
        toothX(clientX);
        toothY(clientY);
        const dx = Math.max(-18, Math.min(18, clientX - lastX));
        toothRot(dx * 0.9);
        if (insideHero !== inHero) {
          inHero = insideHero;
          gsap.to(toothEl, {
            opacity: insideHero ? 1 : 0,
            scale: insideHero ? (isInteractive ? 1.15 : 1) : 0.6,
            duration: 0.2,
            ease: 'power2.out',
          });
          gsap.to(dotEl, {
            opacity: insideHero ? 0 : 1,
            duration: 0.18,
          });
        } else if (insideHero) {
          gsap.to(toothEl, { scale: isInteractive ? 1.15 : 1, duration: 0.18 });
        }
      } else {
        gsap.to(dotEl, { opacity: 1, duration: 0.18 });
      }

      gsap.to(haloEl, {
        opacity: 1,
        scale: isTouch ? 1.35 : isInteractive ? 1.55 : 1,
        duration: 0.22,
        ease: 'power2.out',
      });

      if (heroEl && collageEl && collageRotX && collageRotY && (insideHero || isTouch)) {
        const rect = heroEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const normX = (clientX - rect.left) / rect.width - 0.5;
          const normY = (clientY - rect.top) / rect.height - 0.5;
          collageRotY(normX * 8);
          collageRotX(-normY * 6);
        }
      } else if (collageRotX && collageRotY && !insideHero) {
        collageRotX(0);
        collageRotY(0);
      }

      lastX = clientX;
    };

    const onMouseMove = (e: MouseEvent) => {
      updateTrackers(e.clientX, e.clientY, false);
    };

    const onMouseDown = () => {
      gsap.to(haloEl, { scale: 0.82, duration: 0.12 });
      if (toothEl && inHero) gsap.to(toothEl, { scale: 0.85, duration: 0.12 });
    };

    const onMouseUp = () => {
      gsap.to(haloEl, { scale: 1, duration: 0.2 });
      if (toothEl && inHero) gsap.to(toothEl, { scale: 1, duration: 0.2 });
    };

    const onMouseLeaveWindow = () => {
      inHero = false;
      gsap.to([dotEl, haloEl], { opacity: 0, duration: 0.25 });
      if (toothEl) gsap.to(toothEl, { opacity: 0, scale: 0.6, duration: 0.2 });
      if (collageRotX && collageRotY) {
        collageRotX(0);
        collageRotY(0);
      }
    };

    const onTouch = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      if (touchHideTimer) window.clearTimeout(touchHideTimer);
      updateTrackers(touch.clientX, touch.clientY, true);
    };

    const onTouchEnd = () => {
      if (touchHideTimer) window.clearTimeout(touchHideTimer);
      touchHideTimer = window.setTimeout(() => {
        gsap.to([dotEl, haloEl], { opacity: 0, scale: 0.7, duration: 0.35 });
        if (collageRotX && collageRotY) {
          collageRotX(0);
          collageRotY(0);
        }
      }, 650);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeaveWindow);
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      if (touchHideTimer) window.clearTimeout(touchHideTimer);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeaveWindow);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [isBookingOpen, hasChosenLang]);

  // Interactive Before/After comparison drag
  const handleSliderMove = (clientX: number) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(8, Math.min(92, pct)));
  };

  useEffect(() => {
    const onMove = (e: MouseEvent | TouchEvent) => {
      if (!isDraggingSlider) return;
      const clientX = 'touches' in e ? e.touches[0]?.clientX ?? 0 : e.clientX;
      handleSliderMove(clientX);
    };
    const onUp = () => setIsDraggingSlider(false);

    if (isDraggingSlider) {
      window.addEventListener('mousemove', onMove);
      window.addEventListener('touchmove', onMove, { passive: true });
      window.addEventListener('mouseup', onUp);
      window.addEventListener('touchend', onUp);
    }
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchend', onUp);
    };
  }, [isDraggingSlider]);

  const openBooking = (serviceId?: string) => {
    setPreselectedServiceId(serviceId);
    setIsBookingOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (href: string) => {
    setActiveNavHref(href);
    setIsMobileMenuOpen(false);
    const menuEl = menuListRef.current as (HTMLUListElement & { hidePopover?: () => void }) | null;
    if (menuEl && typeof menuEl.hidePopover === 'function') {
      try {
        menuEl.hidePopover();
      } catch {
        // Ignore if already closed
      }
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navItems = useMemo(
    () => [
      { href: '#hero', label: copy.navHome },
      { href: '#services', label: copy.navServices },
      { href: '#about', label: copy.navAbout },
      { href: '#results', label: copy.navResults },
      { href: '#faq', label: copy.navFaq },
    ],
    [copy]
  );

  // Full dynamic booking workflow view
  if (isBookingOpen) {
    return (
      <PatientBookingPortal
        clinicSlug={clinic.slug}
        initialLang={lang}
        skipLanguageModal={true}
        initialServiceId={preselectedServiceId}
        onBackToApp={() => setIsBookingOpen(false)}
      />
    );
  }

  return (
    <div
      ref={rootRef}
      className="min-h-dvh bg-[#F7F8F7] text-[#0F291A] font-sans selection:bg-[#B2F12E] selection:text-[#133622] pb-20 md:pb-0"
    >
      {/* Interactive Cursor & Touch Tracking Overlay (Desktop Mouse + Mobile Touch + Hero SVG Tooth) */}
      <div
        className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
        aria-hidden="true"
      >
        <div
          ref={cursorHaloRef}
          className="fixed top-0 left-0 w-9 h-9 rounded-full border border-[#B2F12E]/85 bg-[#B2F12E]/20 shadow-[0_0_20px_rgba(178,241,46,0.45)] will-change-transform"
        />
        <div
          ref={cursorDotRef}
          className="fixed top-0 left-0 w-2.5 h-2.5 rounded-full bg-[#133622] ring-2 ring-[#B2F12E] will-change-transform"
        />
        <div
          ref={heroToothRef}
          className="fixed top-0 left-0 w-10 h-10 will-change-transform drop-shadow-[0_6px_14px_rgba(19,54,34,0.28)]"
        >
          <svg
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
          >
            <path
              d="M12.5 8.5C9.4 8.5 7 11.1 7 14.7C7 19.2 9.2 22.7 10.6 26.8C11.6 29.8 12.1 33 14.3 33C16.2 33 16.9 28.9 20 28.9C23.1 28.9 23.8 33 25.7 33C27.9 33 28.4 29.8 29.4 26.8C30.8 22.7 33 19.2 33 14.7C33 11.1 30.6 8.5 27.5 8.5C24.9 8.5 22.6 10.2 20 10.2C17.4 10.2 15.1 8.5 12.5 8.5Z"
              fill="#FFFFFF"
              stroke="#133622"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M13.5 13.5C15.2 12.4 17.5 13.4 20 13.4"
              stroke="#B2F12E"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="30" cy="9" r="3" fill="#B2F12E" stroke="#133622" strokeWidth="1.4" />
          </svg>
        </div>
      </div>

      <SmsToast />

      {/* Native <dialog> Language Gate (Modal, Top Layer, Esc dismissible -> defaults to EN) */}
      <dialog
        ref={langDialogRef}
        aria-labelledby="lang-gate-title"
        onCancel={() => setHasChosenLang(true)}
        className="clinic-modal m-auto max-w-md w-[calc(100%-2rem)] rounded-[28px] border border-[#133622]/15 bg-white p-0 shadow-2xl text-[#0F291A] open:animate-in open:fade-in open:zoom-in-95"
      >
        <div className="bg-[#133622] text-white px-7 py-6 relative overflow-clip">
          <div className="clinic-diagonal-stripes absolute inset-0 pointer-events-none" />
          <div className="relative z-10 flex items-center gap-3 mb-3">
            <span className="w-10 h-10 rounded-full bg-[#B2F12E] text-[#133622] flex items-center justify-center shadow-sm">
              <Globe className="w-5 h-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#B2F12E]">
                {clinic.name}
              </p>
              <h1 id="lang-gate-title" className="text-lg font-extrabold leading-tight">
                Select Language / ቋንቋ ይምረጡ
              </h1>
            </div>
          </div>
          <p className="relative z-10 text-xs text-emerald-100/85 leading-relaxed">
            {copy.gateSubtitle}
          </p>
        </div>

        <div className="p-6 space-y-2.5 bg-white">
          {(
            [
              { code: 'en' as BookingLang, title: 'English', sub: 'International & Clinical View' },
              { code: 'am' as BookingLang, title: 'አማርኛ (Amharic)', sub: 'ሙሉ የኢትዮጵያ ክሊኒካዊ አገልግሎት' },
              { code: 'om' as BookingLang, title: 'Afaan Oromoo', sub: 'Tajaajila Yaala Ilkaanii Addaa' },
            ] as const
          ).map((item, idx) => (
            <button
              key={item.code}
              type="button"
              autoFocus={idx === 0}
              onClick={() => {
                setLang(item.code);
                setHasChosenLang(true);
              }}
              className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border border-slate-200 hover:border-[#133622] hover:bg-[#F7F8F7] transition-colors text-left group focus-visible:outline-2 focus-visible:outline-[#133622]"
            >
              <div>
                <p className="text-sm font-extrabold text-[#0F291A]">{item.title}</p>
                <p className="text-xs text-[#526058]">{item.sub}</p>
              </div>
              <span className="w-8 h-8 rounded-full bg-[#133622] text-[#B2F12E] flex items-center justify-center group-hover:scale-105 transition-transform">
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          ))}
        </div>
      </dialog>

      {/* 1. TOP UTILITY STRIP (Dark Forest Green + Angled Electric-Lime Social Cap) */}
      <div className="bg-[#133622] text-white text-xs border-b border-[#1E4F34] relative overflow-clip">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 min-h-[42px]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 py-2 text-emerald-50/90 font-medium">
            <a
              href={`tel:${clinic.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 hover:text-[#B2F12E] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#B2F12E]" />
              <span className="font-mono">{clinic.phone}</span>
            </a>
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#B2F12E]" />
              <span>{clinic.openHours}</span>
            </span>
            <span className="hidden lg:inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#B2F12E]" />
              <span>{clinic.location}</span>
            </span>
          </div>

          {/* Angled Electric Lime Social & Direct Action Cap */}
          <div
            className="bg-[#B2F12E] text-[#133622] py-1.5 pl-5 sm:pl-8 pr-2 sm:pr-4 flex items-center gap-1 sm:gap-2 ml-auto self-stretch"
            style={{ clipPath: 'polygon(14px 0, 100% 0, 100% 100%, 0 100%)' }}
          >
            <a
              href={`https://t.me/${clinic.telegramChannel}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Clinic Telegram Channel"
              className="w-6 h-6 rounded-full bg-[#133622] text-[#B2F12E] flex items-center justify-center hover:scale-105 transition-transform"
            >
              <Send className="w-3 h-3" />
            </a>
            <a
              href={`https://instagram.com/${clinic.instagramHandle}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Clinic Instagram"
              className="w-6 h-6 rounded-full bg-[#133622] text-[#B2F12E] flex items-center justify-center hover:scale-105 transition-transform"
            >
              <Instagram className="w-3 h-3" />
            </a>
            <a
              href={clinic.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Google Maps Location"
              className="w-6 h-6 rounded-full bg-[#133622] text-[#B2F12E] flex items-center justify-center hover:scale-105 transition-transform"
            >
              <MapPin className="w-3 h-3" />
            </a>
            <Link
              href="/login"
              className="ml-1 text-[11px] font-extrabold uppercase tracking-wide text-[#133622] hover:underline inline-flex items-center gap-1"
            >
              <Lock className="w-3 h-3" />
              <span className="hidden sm:inline">{copy.staffPortal}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. STICKY MAIN HEADER (Semantic Single-Nav Architecture) */}
      <header
        ref={headerRef}
        className={`clinic-header ${isNavWide ? 'is-wide' : ''} sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_2px_16px_-6px_rgba(19,54,34,0.08)]`}
      >
        <div
          ref={headerInnerRef}
          className="clinic-header-inner max-w-7xl mx-auto px-4 sm:px-6 h-[74px] flex items-center justify-between gap-4"
        >
          {/* Brand Wordmark */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('#hero');
            }}
            className="min-w-0 flex-1 !shrink !whitespace-normal flex items-center gap-2 sm:gap-3 group focus-visible:outline-2 focus-visible:outline-[#133622] rounded-xl"
          >
            <span className="w-10 h-10 shrink-0 rounded-full bg-[#B2F12E] text-[#133622] flex items-center justify-center shadow-sm ring-1 ring-[#133622]/15">
              <Stethoscope className="w-5 h-5 stroke-[2.2]" />
            </span>
            <div className="leading-tight">
              <span className="line-clamp-2 text-sm sm:text-base font-extrabold tracking-tight text-[#0F291A]">
                {clinic.name}
              </span>
              <span className="hidden sm:block text-[11px] font-semibold text-[#526058] tracking-wide">
                Addis Ababa · Specialty Care
              </span>
            </div>
          </a>

          {/* Navigation + Actions */}
          <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-3 shrink-0">
            <ul
              ref={menuListRef}
              id="clinic-site-menu"
              onToggle={(e) => {
                const ev = e.nativeEvent as Event & { newState?: string };
                if (ev.newState) {
                  setIsMobileMenuOpen(ev.newState === 'open');
                }
              }}
              className={`clinic-site-menu ${
                !isNavWide
                  ? 'rounded-2xl bg-white border border-slate-200 shadow-2xl p-3 space-y-1'
                  : ''
              } ${!isNavWide && isMobileMenuOpen ? '!block' : ''}`}
            >
              {navItems.map((item) => {
                const isActive = activeNavHref === item.href;
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(item.href);
                      }}
                      className={`relative block px-3 py-2 text-sm font-semibold rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-[#133622] ${
                        isActive
                          ? 'text-[#133622] font-bold bg-[#B2F12E]/25 md:bg-transparent'
                          : 'text-[#526058] hover:text-[#133622] hover:bg-slate-100/80'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && isNavWide && (
                        <span
                          className="absolute left-3 right-3 -bottom-0.5 h-[2.5px] rounded-full bg-[#133622]"
                          aria-hidden="true"
                        />
                      )}
                    </a>
                  </li>
                );
              })}
              {!isNavWide && (
                <li className="pt-2 mt-2 border-t border-slate-100 sm:hidden">
                  <div className="flex items-center justify-between gap-1 bg-[#F2F5F3] p-1 rounded-full">
                    {(['en', 'am', 'om'] as BookingLang[]).map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => {
                          setLang(l);
                          setIsMobileMenuOpen(false);
                          const menuEl = menuListRef.current as (HTMLUListElement & { hidePopover?: () => void }) | null;
                          menuEl?.hidePopover?.();
                        }}
                        className={`flex-1 py-1.5 rounded-full text-xs font-bold transition-colors ${
                          lang === l
                            ? 'bg-[#133622] text-[#B2F12E]'
                            : 'text-[#526058]'
                        }`}
                      >
                        {l === 'en' ? 'EN' : l === 'am' ? 'አማ' : 'OM'}
                      </button>
                    ))}
                  </div>
                </li>
              )}
            </ul>

            {/* Compact Language Switcher */}
            <div className="hidden sm:inline-flex items-center bg-[#F2F5F3] p-1 rounded-full border border-slate-200/90">
              {(['en', 'am', 'om'] as BookingLang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                    lang === l
                      ? 'bg-[#133622] text-[#B2F12E] shadow-xs'
                      : 'text-[#526058] hover:text-[#0F291A]'
                  }`}
                >
                  {l === 'en' ? 'EN' : l === 'am' ? 'አማ' : 'OM'}
                </button>
              ))}
            </div>

            {/* Dark Forest Green Primary CTA Pill */}
            <button
              type="button"
              onClick={() => openBooking()}
              className="inline-flex items-center justify-center gap-2 w-10 h-10 sm:w-auto sm:h-auto sm:px-5 sm:py-2.5 rounded-full bg-[#133622] hover:bg-[#1B4A2F] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133622]"
            >
              <Calendar aria-hidden="true" className="sm:hidden w-4 h-4 text-clinic-lime" />
              <span className="sr-only sm:not-sr-only">{copy.bookCta}</span>
              <span className="hidden sm:flex w-5 h-5 rounded-full bg-[#B2F12E] text-[#133622] items-center justify-center">
                <ArrowRight className="w-3 h-3 stroke-[2.5]" />
              </span>
            </button>

            {/* Mobile Popover Menu Trigger (hidden when header.is-wide) */}
            <button
              type="button"
              popoverTarget="clinic-site-menu"
              popoverTargetAction="toggle"
              aria-controls="clinic-site-menu"
              aria-expanded={isMobileMenuOpen}
              onClick={() => {
                const menuEl = menuListRef.current as (HTMLUListElement & { togglePopover?: () => void }) | null;
                if (!menuEl || typeof menuEl.togglePopover !== 'function') {
                  setIsMobileMenuOpen((prev) => !prev);
                }
              }}
              className="clinic-menu-button inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-200 bg-white text-[#133622] hover:bg-[#F7F8F7]"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </nav>
        </div>
        <div
          ref={scrollProgressRef}
          className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#133622] via-[#B2F12E] to-[#133622] origin-left scale-x-0 pointer-events-none"
          aria-hidden="true"
        />
      </header>

      {/* 3. HERO SECTION (#F7F8F7 with Micro-Dot Clinical Clusters & 3-Panel Staggered Photo Collage) */}
      <section
        id="hero"
        ref={heroRef}
        className={`relative bg-[#F7F8F7] pt-12 pb-16 lg:pt-20 lg:pb-24 overflow-clip ${
          isFinePointer ? 'cursor-none [&_a]:cursor-none [&_button]:cursor-none' : ''
        }`}
      >
        {/* Subtle decorative dot clusters matching the reference */}
        <div
          className="clinic-dot-grid absolute top-6 left-1/2 -translate-x-1/2 w-56 h-24 opacity-60 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="clinic-dot-grid absolute bottom-4 left-[18%] w-40 h-20 opacity-50 pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6">
              <div className="hero-reveal inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-xs">
                <DoubleDotMark />
                <span className="text-xs font-bold tracking-tight text-[#133622]">
                  {copy.heroEyebrow}
                </span>
              </div>

              <h1 className="hero-reveal text-[clamp(1.65rem,8.6vw,2.35rem)] sm:text-[clamp(2.35rem,4.5vw,3.65rem)] font-extrabold tracking-[-0.03em] leading-[1.06] text-[#0F291A]">
                <span className="block">{copy.heroTitleLine1}</span>
                <span className="block">{copy.heroTitleLine2}</span>
                <span className="block text-clinic-forestCard">{copy.heroTitleLine3}</span>
              </h1>

              <p className="hero-reveal text-base sm:text-lg text-[#526058] max-w-xl leading-relaxed">
                {copy.heroSubtitle}
              </p>

              <div className="hero-reveal flex flex-wrap items-center gap-5 pt-1">
                <button
                  type="button"
                  onClick={() => openBooking()}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#133622] hover:bg-clinic-forestHover text-white text-sm font-bold shadow-lg shadow-[#133622]/15 transition-all hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133622]"
                >
                  <span>{copy.bookCta}</span>
                  <ArrowRight className="w-4 h-4 text-[#B2F12E]" />
                </button>

                <a
                  href="#services"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('#services');
                  }}
                  className="text-sm font-bold text-[#0F291A] underline underline-offset-4 decoration-2 decoration-[#133622]/40 hover:decoration-[#133622] transition-colors"
                >
                  {copy.exploreCta}
                </a>
              </div>

              {/* Concise Clinical Trust Line */}
              <div className="hero-reveal pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200/80 text-xs font-semibold text-[#526058]">
                <span className="inline-flex items-center gap-1.5 text-[#0F291A]">
                  <Star className="w-4 h-4 fill-[#B2F12E] text-[#133622]" />
                  <span>{copy.trustRating}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#16794B]" />
                  <span>{copy.trustDeposit}</span>
                </span>
              </div>
            </div>

            {/* Right 3-Panel Staggered Capsule Photo Collage */}
            <div className="hero-reveal lg:col-span-6 relative [perspective:1100px]">
              <div ref={collageRef} className="relative max-w-lg mx-auto will-change-transform">
                {/* Lime corner sparkle */}
                <SparkleAccent className="w-8 h-8 text-[#B2F12E] absolute -bottom-3 -right-2 z-20 drop-shadow-sm" />

                <div className="grid grid-cols-12 gap-3.5 items-center">
                  {/* Left Panel (offset lower) */}
                  <div className="col-span-6 pt-10 space-y-3.5">
                    <div className="hero-collage-panel relative aspect-[4/4.3] rounded-[28px] overflow-clip bg-white p-1.5 shadow-xl ring-1 ring-slate-200/80">
                      <img
                        src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=900&auto=format&fit=crop&q=80"
                        alt={`${clinic.name} surgical dental suite`}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_DENTAL_IMG;
                        }}
                        className="w-full h-full object-cover rounded-[22px]"
                      />
                    </div>
                    {/* Circular Stamp Badge anchoring left-bottom overlap */}
                    <div className="flex justify-end pr-2 -mt-10 relative z-20">
                      <ClinicSealBadge />
                    </div>
                  </div>

                  {/* Right Stacked Two Panels */}
                  <div className="col-span-6 space-y-3.5">
                    <div className="hero-collage-panel relative aspect-[4/4.4] rounded-[28px] overflow-clip bg-white p-1.5 shadow-xl ring-1 ring-slate-200/80">
                      <img
                        src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=800&auto=format&fit=crop&q=80"
                        alt="Specialist dental consultation"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_DENTAL_IMG;
                        }}
                        className="w-full h-full object-cover rounded-[22px]"
                      />
                    </div>
                    <div className="hero-collage-panel relative aspect-[16/10.5] rounded-[26px] overflow-clip bg-white p-1.5 shadow-lg ring-1 ring-slate-200/80">
                      <img
                        src="https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=800&auto=format&fit=crop&q=80"
                        alt="Modern restorative dental care"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_DENTAL_IMG;
                        }}
                        className="w-full h-full object-cover rounded-[20px]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SPECIALTY MARQUEE TICKER RIBBON (Dark Forest Green + Electric Lime Starbursts + WCAG Pause Control) */}
      <div className="bg-[#133622] text-white border-y border-[#1E4F34] relative overflow-clip">
        <div className="flex items-center">
          <div className="flex-1 overflow-clip py-4">
            <div
              className="animate-marquee items-center whitespace-nowrap"
              data-paused={isTickerPaused ? 'true' : 'false'}
            >
              {[0, 1].map((dup) => (
                <div key={dup} className="inline-flex items-center">
                  {copy.tickerItems.map((item, idx) => (
                    <React.Fragment key={`${dup}-${idx}`}>
                      <span className="px-6 text-sm sm:text-base font-bold tracking-tight text-white">
                        {item}
                      </span>
                      <StarburstIcon className="w-4 h-4 text-[#B2F12E] shrink-0" />
                    </React.Fragment>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="pr-4 pl-3 bg-[#133622] border-l border-[#1E4F34] py-2.5 shrink-0 z-10">
            <button
              type="button"
              onClick={() => setIsTickerPaused((prev) => !prev)}
              aria-label={isTickerPaused ? copy.resumeTicker : copy.pauseTicker}
              title={isTickerPaused ? copy.resumeTicker : copy.pauseTicker}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1D4A31] hover:bg-[#255C3E] text-[#B2F12E] text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#B2F12E]"
            >
              {isTickerPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {isTickerPaused ? copy.resumeTicker : copy.pauseTicker}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 5. ABOUT OUR CLINIC & CLINICAL PRECISION BARS (#FFFFFF) */}
      <section id="about" className="bg-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
          {/* Centered Section Header */}
          <div className="section-reveal text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#133622]">
              <DoubleDotMark />
              <span>{copy.aboutEyebrow}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F291A] leading-tight">
              {copy.aboutHeading}
            </h2>
          </div>

          {/* 2-Column Asymmetric Photo Collage + Precision Progress Bars */}
          <div className="section-reveal grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Dual Stacked Landscape Collage + Circular Certification Seal */}
            <div className="lg:col-span-6 relative">
              <div className="space-y-4">
                <div className="about-photo-stagger w-11/12 aspect-[16/9] rounded-[24px] overflow-clip bg-slate-100 shadow-lg ring-1 ring-slate-200">
                  <img
                    src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=900&auto=format&fit=crop&q=80"
                    alt="Clinical specialists collaborating"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_DENTAL_IMG;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="about-photo-stagger w-11/12 ml-auto aspect-[16/9] rounded-[24px] overflow-clip bg-slate-100 shadow-lg ring-1 ring-slate-200">
                  <img
                    src="https://images.unsplash.com/photo-1598256989800-fe5f95da9787?w=900&auto=format&fit=crop&q=80"
                    alt="Digital dental diagnostic examination"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_DENTAL_IMG;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="hidden sm:block absolute top-1/2 -translate-y-1/2 right-2 z-20">
                <ClinicSealBadge label="MINISTRY VERIFIED • CLINIC • " />
              </div>
            </div>

            {/* Right Clinical Summary & 3 Precision Metric Bars */}
            <div className="lg:col-span-6 space-y-7">
              <p className="text-base text-[#526058] leading-relaxed">{copy.aboutBody}</p>

              <div className="space-y-5">
                {copy.aboutBars.map((bar) => (
                  <div key={bar.label} className="space-y-2">
                    <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#0F291A]">
                      <span>{bar.label}</span>
                      <span className="font-mono text-[#133622]">{bar.pct}%</span>
                    </div>
                    <div className="relative h-2 w-full rounded-full bg-[#E5EAE7]">
                      <div
                        className="about-bar-fill origin-left h-full rounded-full bg-[#133622] relative"
                        style={{ width: `${bar.pct}%` }}
                      >
                        <span
                          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-4 h-4 rounded-full bg-white border-[3px] border-[#B2F12E] shadow-xs"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <a
                  href="#specialists"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('#specialists');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#133622] hover:bg-[#1B4A2F] text-white text-sm font-bold shadow-sm transition-colors"
                >
                  <span>{copy.aboutCta}</span>
                  <ArrowRight className="w-4 h-4 text-[#B2F12E]" />
                </a>
              </div>
            </div>
          </div>

          {/* 4-Column KPI Metrics Row with Lime Double-Dot Dividers */}
          <div className="section-reveal grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-slate-200/80">
            {copy.stats.map((stat, idx) => (
              <div
                key={stat.label}
                className="about-stat-stagger relative flex items-center justify-between pr-4 py-2"
              >
                <div>
                  <p className="text-3xl sm:text-4xl font-extrabold tracking-tight font-mono text-[#0F291A]">
                    {stat.value}
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-[#526058] mt-1">
                    {stat.label}
                  </p>
                </div>
                {idx < copy.stats.length - 1 && (
                  <div className="hidden lg:flex items-center gap-3" aria-hidden="true">
                    <DoubleDotMark />
                    <span className="h-10 w-px bg-slate-200" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SERVICES SHOWCASE SECTION (Dark Forest Green #133622 + Translucent Side Cards + Highlighted Lime Center Card) */}
      <section
        id="services"
        className="bg-[#133622] text-white relative overflow-clip border-y border-[#1E4F34]"
      >
        {/* Top Diagonal Accent Strip */}
        <div className="clinic-diagonal-stripes h-7 w-full border-b border-white/10" aria-hidden="true" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20 space-y-10">
          {/* Header Row */}
          <div className="section-reveal flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#B2F12E]">
                <DoubleDotMark variant="dark" />
                <span>{copy.servicesEyebrow}</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {copy.servicesHeading}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowAllServices((prev) => !prev)}
              className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#B2F12E] text-[#133622] text-xs sm:text-sm font-extrabold transition-colors shadow-sm"
            >
              <span>{showAllServices ? copy.hideAllServices : copy.viewAllServices}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* 3-Column Subgrid Signature Showcase */}
          <div className="section-reveal clinic-services-grid">
            {copy.featuredCards.map((card) =>
              card.featured ? (
                /* Highlighted Center Card: Solid Electric Lime #B2F12E, Copy Top + Photo Bottom */
                <article
                  key={card.title}
                  className="clinic-service-card rounded-[26px] bg-[#B2F12E] text-[#0F291A] p-6 shadow-xl flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#133622] text-[#B2F12E] text-[11px] font-bold font-mono">
                        {card.fee}
                      </span>
                      <Sparkles className="w-4 h-4 text-[#133622]" />
                    </div>
                    <h3 className="text-xl font-extrabold tracking-tight">{card.title}</h3>
                    <p className="text-xs sm:text-sm text-[#133622]/85 leading-relaxed">
                      {card.desc}
                    </p>
                    <button
                      type="button"
                      onClick={() => openBooking(card.serviceId)}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#133622] hover:gap-2.5 transition-all"
                    >
                      <span>{copy.bookTreatment}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="aspect-[16/10] rounded-[18px] overflow-clip bg-[#133622]/10">
                    <img
                      src={card.image}
                      alt={card.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_DENTAL_IMG;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </article>
              ) : (
                /* Flanking Cards: Translucent Dark Emerald #1D4A31, Photo Top + Copy Bottom */
                <article
                  key={card.title}
                  className="clinic-service-card rounded-[26px] bg-[#1D4A31] border border-white/10 p-6 flex flex-col justify-between gap-5"
                >
                  <div className="aspect-[16/10] rounded-[18px] overflow-clip bg-[#133622]">
                    <img
                      src={card.image}
                      alt={card.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_DENTAL_IMG;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                        {card.title}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[#B2F12E] text-[11px] font-bold font-mono shrink-0">
                        {card.fee}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                      {card.desc}
                    </p>
                    <button
                      type="button"
                      onClick={() => openBooking(card.serviceId)}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#B2F12E] hover:gap-2.5 transition-all"
                    >
                      <span>{copy.bookTreatment}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              )
            )}
          </div>

          {/* Expandable Complete Clinic Fee Schedule Matrix from Live Store */}
          {showAllServices && (
            <div className="pt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {clinic.services.map((srv) => (
                <div
                  key={srv.id}
                  className="expanded-service-card rounded-2xl bg-[#1A442D] border border-white/10 p-5 flex flex-col justify-between gap-3 hover:border-[#B2F12E]/50 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm font-bold text-white leading-snug">
                        {lang === 'am' ? srv.nameAm : srv.nameEn}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#B2F12E] text-[#133622] text-xs font-extrabold font-mono shrink-0">
                        {srv.priceETB.toLocaleString()} ETB
                      </span>
                    </div>
                    <p className="text-xs text-emerald-100/75 mt-2 leading-relaxed">
                      {srv.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                    <span className="text-emerald-200/70 font-mono">
                      {srv.durationMinutes} min · {clinic.depositPolicyETB} ETB Deposit
                    </span>
                    <button
                      type="button"
                      onClick={() => openBooking(srv.id)}
                      className="font-bold text-[#B2F12E] inline-flex items-center gap-1 hover:underline"
                    >
                      <span>{copy.bookTreatment}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Diagonal Accent Strip */}
        <div className="clinic-diagonal-stripes h-7 w-full border-t border-white/10" aria-hidden="true" />
      </section>

      {/* 7. ATTENDING SPECIALISTS & INTERACTIVE BEFORE/AFTER SECTION (#F7F8F7) */}
      <section id="specialists" className="bg-[#F7F8F7] py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
          {/* Specialists Grid */}
          <div className="section-reveal space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-[#133622]">
                  <DoubleDotMark />
                  <span>{copy.specialistsEyebrow}</span>
                </div>
                <h2 className="text-3xl font-extrabold tracking-tight text-[#0F291A]">
                  {copy.specialistsHeading}
                </h2>
              </div>
              <span className="text-xs font-mono font-bold px-3 py-1.5 rounded-full bg-white border border-slate-200 text-[#133622]">
                {clinic.doctors.length} Board-Certified Consultants
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {clinic.doctors.map((doc) => (
                <article
                  key={doc.id}
                  className="doctor-card-stagger rounded-[24px] bg-white border border-slate-200/90 p-6 shadow-sm flex flex-col sm:flex-row md:flex-col xl:flex-row items-start sm:items-center md:items-start xl:items-center justify-between gap-5"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#133622] text-[#B2F12E] font-extrabold text-lg flex items-center justify-center shrink-0 shadow-sm">
                      {doc.name
                        .replace('Dr. ', '')
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-lg font-extrabold text-[#0F291A]">{doc.name}</h3>
                      <p className="text-xs font-bold text-[#16794B]">{doc.specialty}</p>
                      <p className="text-xs text-[#526058]">
                        {lang === 'am' ? doc.titleAm : doc.titleEn} ·{' '}
                        {doc.availableDays.join(', ')}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openBooking()}
                    className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#133622] hover:bg-[#1B4A2F] text-white text-xs font-bold transition-colors"
                  >
                    <span>{copy.bookWithDoctor}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#B2F12E]" />
                  </button>
                </article>
              ))}
            </div>
          </div>

          {/* Interactive Before & After + Clinic Location Split */}
          <div id="results" className="section-reveal grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Before / After Comparison Slider */}
            <div className="lg:col-span-7 rounded-[28px] bg-white border border-slate-200/90 p-6 shadow-sm flex flex-col justify-between gap-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-[#133622]">
                  <DoubleDotMark />
                  <span>{copy.baEyebrow}</span>
                </div>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#0F291A]">
                  {copy.baHeading}
                </h2>
                <p className="text-xs sm:text-sm text-[#526058]">{copy.baDesc}</p>
              </div>

              <div
                ref={sliderRef}
                onMouseDown={(e) => {
                  setIsDraggingSlider(true);
                  handleSliderMove(e.clientX);
                }}
                onTouchStart={(e) => {
                  setIsDraggingSlider(true);
                  if (e.touches[0]) handleSliderMove(e.touches[0].clientX);
                }}
                className="relative aspect-[16/9.5] w-full rounded-[20px] overflow-clip select-none cursor-ew-resize border border-slate-200"
              >
                {/* After (Base) */}
                <img
                  src="https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=1000&auto=format&fit=crop&q=85"
                  alt={copy.baAfter}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_DENTAL_IMG;
                  }}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />
                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[#133622] text-[#B2F12E] text-[11px] font-bold">
                  {copy.baAfter}
                </span>

                {/* Before (Clipped) */}
                <div
                  className="absolute inset-0 overflow-clip"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  <img
                    src="https://images.unsplash.com/photo-1598256989800-fe5f95da9787?w=1000&auto=format&fit=crop&q=85"
                    alt={copy.baBefore}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_DENTAL_IMG;
                    }}
                    className="absolute inset-0 w-full h-full object-cover grayscale contrast-110 pointer-events-none"
                  />
                  <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-[11px] font-bold">
                    {copy.baBefore}
                  </span>
                </div>

                {/* Divider & Handle */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-[#B2F12E] pointer-events-none"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-[#133622] border-2 border-[#B2F12E] text-[#B2F12E] shadow-lg flex items-center justify-center">
                    <SlidersHorizontal className="w-4 h-4" />
                  </div>
                </div>
              </div>

              <p className="text-xs font-semibold text-[#526058] flex items-center gap-2">
                <Award className="w-4 h-4 text-[#16794B]" />
                <span>{copy.baCaption}</span>
              </p>
            </div>

            {/* Clinic Location & Direct Visit Card */}
            <div className="lg:col-span-5 rounded-[28px] bg-[#133622] text-white p-7 flex flex-col justify-between gap-6 relative overflow-clip">
              <div className="clinic-diagonal-stripes absolute inset-0 opacity-45 pointer-events-none" />
              <div className="relative z-10 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1D4A31] text-[#B2F12E] text-xs font-bold">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Bole Medhanialem · Addis Ababa</span>
                </div>

                <h2 className="text-2xl font-extrabold tracking-tight leading-snug">
                  {copy.locationHeading}
                </h2>

                <div className="space-y-3 text-sm text-emerald-50/90">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#B2F12E] shrink-0 mt-0.5" />
                    <span>{clinic.location}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#B2F12E] shrink-0 mt-0.5" />
                    <span>{clinic.openHours}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#B2F12E] shrink-0 mt-0.5" />
                    <span className="font-mono">{clinic.phone}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <HeartHandshake className="w-4 h-4 text-[#B2F12E] shrink-0 mt-0.5" />
                    <span>Telebirr, CBE Birr &amp; Chapa Accepted · MoR TIN {clinic.tinNumber}</span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap gap-3 pt-3 border-t border-white/15">
                <a
                  href={clinic.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#B2F12E] hover:bg-[#c5f952] text-[#133622] text-xs font-extrabold transition-colors"
                >
                  <span>{copy.mapsBtn}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={`tel:${clinic.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1D4A31] hover:bg-[#255C3E] border border-white/15 text-white text-xs font-bold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#B2F12E]" />
                  <span>{copy.callBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION (Native <details> + ::details-content guidance compliant) */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="faq-accordion bg-white py-16 lg:py-20 border-t border-slate-200/80"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="section-reveal text-center space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#133622]">
              <DoubleDotMark />
              <span>{copy.faqEyebrow}</span>
            </div>
            <h2 id="faq-heading" className="text-3xl font-extrabold tracking-tight text-[#0F291A]">
              {copy.faqHeading}
            </h2>
          </div>

          <div className="section-reveal space-y-3">
            {copy.faqs.map((faq) => (
              <details
                key={faq.q}
                className="faq-item-stagger group rounded-2xl border border-slate-200/90 bg-[#F7F8F7] open:bg-white open:border-[#133622]/30 open:shadow-sm transition-colors"
              >
                <summary className="px-5 py-4 text-sm sm:text-base font-bold text-[#0F291A] select-none focus-visible:outline-2 focus-visible:outline-[#133622] rounded-2xl">
                  <span>{faq.q}</span>
                </summary>
                <div className="px-5 pb-4 pl-12 text-xs sm:text-sm text-[#526058] leading-relaxed">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 9. ARCHITECTURAL DARK FOREST-GREEN FOOTER */}
      <footer className="bg-[#133622] text-white border-t border-[#1E4F34]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 pb-20 md:pb-14 md:pr-56 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2 max-w-md">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#B2F12E] text-[#133622] flex items-center justify-center">
                <Stethoscope className="w-4 h-4 stroke-[2.2]" />
              </span>
              <span className="text-base font-extrabold tracking-tight">{clinic.name}</span>
            </div>
            <p className="text-xs text-emerald-100/75 leading-relaxed">{copy.footerNote}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-emerald-100/90">
            <button
              type="button"
              onClick={() => openBooking()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B2F12E] hover:bg-[#c5f952] text-[#133622] font-extrabold transition-colors"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{copy.openBookingLabel}</span>
            </button>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1D4A31] hover:bg-[#255C3E] border border-white/15 text-white font-bold transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#B2F12E]" />
              <span>{copy.staffPortal}</span>
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Action Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5 flex items-center gap-3 shadow-lg">
        <a
          href={`tel:${clinic.phone.replace(/\s+/g, '')}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full border border-slate-300 text-[#133622] text-xs font-extrabold"
        >
          <Phone className="w-3.5 h-3.5" />
          <span>{copy.callBtn}</span>
        </a>
        <button
          type="button"
          onClick={() => openBooking()}
          className="flex-[1.5] inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#133622] text-white text-xs font-extrabold"
        >
          <span>{copy.bookCta}</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#B2F12E]" />
        </button>
      </div>

      <SinnaAICopilot
        mode="patient"
        currentLang={lang as ChatLanguage}
        triggerPosition="landing-page"
        onLanguageChange={(newLang) => setLang(newLang as BookingLang)}
      />
    </div>
  );
}
