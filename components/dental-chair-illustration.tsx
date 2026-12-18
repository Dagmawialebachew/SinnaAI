// Custom Medical Vector Illustration of Dental Operatory Chair
export function DentalChairIllustration({
  status,
  className = "w-20 h-20"
}: {
  status: 'occupied' | 'available' | 'sanitizing';
  className?: string;
}) {
  const isOccupied = status === 'occupied';
  const isAvailable = status === 'available';

  const baseColor = isOccupied ? '#133622' : isAvailable ? '#16794B' : '#D97706';
  const accentColor = isOccupied ? '#B2F12E' : isAvailable ? '#16794B' : '#FBBF24';
  const fillColor = isOccupied ? '#EFFCD4' : isAvailable ? '#ECFDF5' : '#FFFBEB';

  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Hydraulic Floor Base */}
      <ellipse cx="50" cy="88" rx="34" ry="7" fill="#CBD5E1" />
      <rect x="45" y="70" width="10" height="18" rx="2" fill="#64748B" />
      <rect x="42" y="68" width="16" height="4" rx="2" fill="#475569" />

      {/* Chair Seat Base */}
      <rect x="30" y="58" width="40" height="12" rx="4" fill={fillColor} stroke={baseColor} strokeWidth="2.5" />

      {/* Reclined Ergonomic Backrest */}
      <path
        d="M32 60 L20 30 C19 27 21 24 24 24 L34 24 C37 24 39 26 40 29 L48 60 Z"
        fill={fillColor}
        stroke={baseColor}
        strokeWidth="2.5"
      />

      {/* Headrest */}
      <rect x="18" y="14" width="18" height="9" rx="3.5" fill={fillColor} stroke={baseColor} strokeWidth="2" />

      {/* Patient Cushion Overlay */}
      <path d="M26 30 L32 54" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
      <line x1="36" y1="62" x2="64" y2="62" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />

      {/* Overhead Operating Light Stem */}
      <path d="M72 70 L72 32 L62 26" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="58" cy="24" rx="7" ry="4" fill={accentColor} fillOpacity="0.4" stroke={baseColor} strokeWidth="1.5" />

      {/* Instrument Tray */}
      <rect x="68" y="44" width="18" height="6" rx="1.5" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" />
      <line x1="72" y1="50" x2="72" y2="70" stroke="#94A3B8" strokeWidth="2" />
    </svg>
  );
}
