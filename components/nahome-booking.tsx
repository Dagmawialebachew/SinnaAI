'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Asterisk,
  CalendarDays,
  ChevronDown,
  Globe2,
  Languages,
  Sparkle,
} from 'lucide-react';
import { BookingLang, LOCALIZED_SERVICES } from '@/lib/i18n-booking';
import { PatientBookingPortal } from './patient-booking-portal';
import styles from './nahome-booking.module.css';

const languages = { en: 'English', am: 'አማርኛ', om: 'Afaan Oromoo' };
const copy = {
  en: {
    title: 'Plan your',
    accent: 'dental visit.',
    book: 'Book an appointment',
    intro: 'Choose a service, a specialist and a time that works for you.',
    services: 'Services',
    how: 'How to book',
    online: 'Online booking',
    steps: ['Choose a service', 'Pick a specialist', 'Select a time', 'Enter your details'],
    help: 'Can I change my selection?',
    answer: 'Yes. Use the back arrow before confirming to change the service, specialist or time.',
    language: 'Change language',
  },
  am: {
    title: 'የጥርስ ሕክምና',
    accent: 'ቀጠሮ ይያዙ።',
    book: 'ቀጠሮ ይያዙ',
    intro: 'አገልግሎት፣ ሐኪም እና ለእርስዎ የሚመች ሰዓት ይምረጡ።',
    services: 'አገልግሎቶች',
    how: 'ቀጠሮ አያያዝ',
    online: 'የመስመር ላይ ቀጠሮ',
    steps: ['አገልግሎት ይምረጡ', 'ሐኪም ይምረጡ', 'ሰዓት ይምረጡ', 'መረጃዎን ያስገቡ'],
    help: 'ምርጫዬን መቀየር እችላለሁ?',
    answer: 'አዎ። ከማረጋገጥዎ በፊት ወደ ኋላ በመመለስ አገልግሎት፣ ሐኪም ወይም ሰዓት መቀየር ይችላሉ።',
    language: 'ቋንቋ ይቀይሩ',
  },
  om: {
    title: 'Beellama',
    accent: 'ilkaanii qabadhaa.',
    book: 'Beellama qabadhaa',
    intro: 'Tajaajila, ogeessaa fi yeroo isiniif mijatu filadhaa.',
    services: 'Tajaajiloota',
    how: 'Akkaataa beellamaa',
    online: 'Beellama interneetii',
    steps: ['Tajaajila filadhaa', 'Ogeessa filadhaa', 'Yeroo filadhaa', 'Odeeffannoo galchaa'],
    help: 'Filannoo koo jijjiiruu nan danda’aa?',
    answer:
      'Eeyyee. Osoo hin mirkaneessin gara duubaatti deebi’uun tajaajila, ogeessa ykn yeroo jijjiiruu dandeessu.',
    language: 'Afaan jijjiiraa',
  },
};

function Portrait({ welcome }: { welcome: boolean }) {
  return (
    <div className={styles.art} aria-hidden="true">
      <img
        src={welcome ? '/booking/visit.webp' : '/booking/dentist.webp'}
        alt=""
        width="1254"
        height="1254"
      />
      <div className={styles.seal}>{welcome ? <Languages /> : <CalendarDays />}</div>
      <Sparkle className={styles.star} fill="currentColor" />
      <Sparkle className={styles.small} fill="currentColor" />
    </div>
  );
}

export function NahomeBooking({ initialLang }: { initialLang?: BookingLang }) {
  const [language, setLanguage] = useState(initialLang);
  const [booking, setBooking] = useState<{ serviceId?: string }>();
  const heading = useRef<HTMLHeadingElement>(null);
  const lang = language ?? 'en';
  const t = copy[lang];
  const welcome = !language;

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [booking, language]);

  if (booking)
    return (
      <PatientBookingPortal
        nahomePreview
        initialLang={lang}
        initialServiceId={booking.serviceId}
        skipLanguageModal
        onBackToApp={() => setBooking(undefined)}
        onLanguageChange={setLanguage}
      />
    );

  const book = (
    <button className={styles.primary} onClick={() => setBooking({})}>
      {t.book}
      <ArrowRight />
    </button>
  );
  return (
    <main lang={lang} className={styles.page} data-welcome={welcome}>
      <div className={styles.bar}>
        <div className={styles.wrap}>
          <span>
            <CalendarDays />
            {t.online}
          </span>
          <span>
            Powered by <strong>Sinna Dental AI</strong>
          </span>
        </div>
      </div>
      <header className={styles.wrap}>
        <button className={styles.brand} onClick={() => setLanguage(undefined)}>
          <i aria-hidden="true" />
          Nahome Speciality Clinic
        </button>
        {welcome ? (
          <span className={styles.hint}>
            <Globe2 /> English · አማርኛ · Afaan Oromoo
          </span>
        ) : (
          <>
            <nav>
              <a href="#services">{t.services}</a>
              <a href="#steps">{t.how}</a>
              <a href="#faq">FAQ</a>
            </nav>
            <label className={styles.switch}>
              <Globe2 />
              {lang.toUpperCase()}
              <ChevronDown />
              <select
                aria-label={t.language}
                value={lang}
                onChange={(e) => setLanguage(e.target.value as BookingLang)}
              >
                {Object.entries(languages).map(([code, label]) => (
                  <option lang={code} key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </header>
      <section className={styles.hero}>
        <div className={styles.wrap}>
          <div className={styles.copy}>
            <div className={styles.kicker}>
              <i />
              {welcome ? 'ቋንቋ ይምረጡ · Afaan filadhaa' : 'Nahome Speciality Clinic'}
            </div>
            <h1 ref={heading} tabIndex={-1}>
              {welcome ? 'Choose your' : t.title}
              <em>{welcome ? 'language.' : t.accent}</em>
            </h1>
            {welcome ? (
              <div className={styles.options}>
                {Object.entries(languages).map(([code, label]) => (
                  <button key={code} lang={code} onClick={() => setLanguage(code as BookingLang)}>
                    {label}
                    <ArrowRight />
                  </button>
                ))}
              </div>
            ) : (
              <>
                <p>{t.intro}</p>
                <div className={styles.actions}>
                  {book}
                  <a href="#services">
                    {t.services}
                    <ArrowUpRight />
                  </a>
                </div>
              </>
            )}
          </div>
          <Portrait welcome={welcome} />
        </div>
      </section>
      <ol className={styles.strip}>
        {t.steps.map((step) => (
          <li key={step}>
            <Asterisk aria-hidden="true" />
            {step}
          </li>
        ))}
      </ol>
      {!welcome && (
        <>
          <section id="services" className={styles.wrap}>
            <h2>{t.services}</h2>
            <div className={styles.services}>
              {LOCALIZED_SERVICES.map((service) => (
                <button key={service.id} onClick={() => setBooking({ serviceId: service.id })}>
                  <span>
                    {service.name[lang]}
                    <small>{service.description[lang]}</small>
                  </span>
                  <ArrowUpRight />
                </button>
              ))}
            </div>
          </section>
          <section className={styles.guide} id="steps">
            <div className={styles.wrap}>
              <h2>{t.how}</h2>
              <ol>
                {t.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              {book}
            </div>
          </section>
          <section className={styles.wrap} id="faq">
            <h2>FAQ</h2>
            <details>
              <summary>{t.help}</summary>
              <p>{t.answer}</p>
            </details>
          </section>
          <footer>Nahome Speciality Clinic · Sinna Dental AI</footer>
        </>
      )}
    </main>
  );
}
