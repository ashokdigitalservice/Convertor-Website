import React from 'react';

export function OrnateCorner({ color = '#d4af37', className = '' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <path d="M4 76V18C4 10.268 10.268 4 18 4H76" stroke={color} strokeWidth="2" />
      <path d="M12 68V24C12 17.373 17.373 12 24 12H68" stroke={color} strokeWidth="1" strokeDasharray="3 2" />
      <circle cx="24" cy="24" r="14" stroke={color} strokeWidth="1.2" opacity="0.85" />
      <path
        d="M24 12C26 17 31 22 36 24C31 26 26 31 24 36C22 31 17 26 12 24C17 22 22 17 24 12Z"
        fill={color}
        opacity="0.75"
      />
      <circle cx="24" cy="24" r="3" fill={color} />
      <circle cx="54" cy="12" r="2.2" fill={color} opacity="0.8" />
      <circle cx="12" cy="54" r="2.2" fill={color} opacity="0.8" />
    </svg>
  );
}

export function MandalaWatermark({ color = '#d4af37', className = '' }: { color?: string; className?: string }) {
  const petals = Array.from({ length: 16 });
  return (
    <svg viewBox="0 0 240 240" fill="none" className={className} aria-hidden="true">
      <circle cx="120" cy="120" r="108" stroke={color} strokeWidth="1" opacity="0.45" />
      <circle cx="120" cy="120" r="96" stroke={color} strokeWidth="0.8" strokeDasharray="4 4" opacity="0.5" />
      <circle cx="120" cy="120" r="68" stroke={color} strokeWidth="1" opacity="0.45" />
      <circle cx="120" cy="120" r="42" stroke={color} strokeWidth="1" opacity="0.5" />
      {petals.map((_, i) => {
        const angle = (i * 360) / 16;
        return (
          <g key={i} transform={`rotate(${angle} 120 120)`}>
            <path
              d="M120 16 C128 36 128 54 120 74 C112 54 112 36 120 16 Z"
              stroke={color}
              strokeWidth="0.9"
              opacity="0.5"
            />
            <path
              d="M120 52 C125 64 125 74 120 84 C115 74 115 64 120 52 Z"
              fill={color}
              opacity="0.22"
            />
            <circle cx="120" cy="24" r="2" fill={color} opacity="0.55" />
          </g>
        );
      })}
    </svg>
  );
}

export function GaneshaEmblem({ color = '#d4af37', className = 'w-14 h-14' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
      {/* Crown */}
      <path d="M36 28 L42 15 L50 22 L58 15 L64 28 Z" fill={color} opacity="0.9" />
      <circle cx="50" cy="12" r="3.5" fill={color} />
      {/* Halo */}
      <circle cx="50" cy="48" r="34" stroke={color} strokeWidth="1.2" strokeDasharray="2 3" opacity="0.55" />
      {/* Ears */}
      <ellipse cx="27" cy="48" rx="11" ry="15" stroke={color} strokeWidth="2.5" fill={color} fillOpacity="0.16" />
      <ellipse cx="73" cy="48" rx="11" ry="15" stroke={color} strokeWidth="2.5" fill={color} fillOpacity="0.16" />
      {/* Head & Forehead */}
      <path d="M36 33 C36 26 64 26 64 33 L64 52 C64 60 58 66 50 66 C42 66 36 60 36 52 Z" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="2.5" />
      {/* Tilak */}
      <path d="M46 37 H54 M47 41 H53" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <circle cx="50" cy="34" r="1.8" fill={color} />
      {/* Eyes */}
      <path d="M41 46 Q44 43 47 46" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <path d="M53 46 Q56 43 59 46" stroke={color} strokeWidth="2" strokeLinecap="round" />
      {/* Trunk curving gracefully */}
      <path d="M46 50 C46 64 46 76 54 81 C59 84 65 82 65 76 C65 72 61 70 58 72" stroke={color} strokeWidth="4.5" strokeLinecap="round" fill="none" />
      {/* Tusks */}
      <path d="M43 58 L38 64" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M57 58 L61 61" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      {/* Shoulders base */}
      <path d="M28 84 C34 74 44 72 50 72 C56 72 66 74 72 84" stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export function OmEmblem({ color = '#d4af37', className = 'w-12 h-12' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="35" stroke={color} strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
      <text x="40" y="54" textAnchor="middle" fill={color} fontSize="42" fontWeight="700" fontFamily="serif">
        ॐ
      </text>
    </svg>
  );
}

export function DiyaEmblem({ color = '#b45309', className = 'w-12 h-12' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <path d="M40 12 C48 24 49 34 40 40 C31 34 32 24 40 12 Z" fill="#f59e0b" />
      <path d="M40 22 C44 28 44 33 40 36 C36 33 36 28 40 22 Z" fill="#fef3c7" />
      <path d="M14 44 C14 58 26 66 40 66 C54 66 66 58 66 44 Z" fill={color} />
      <ellipse cx="40" cy="44" rx="26" ry="5" fill={color} opacity="0.7" />
      <path d="M22 50 C26 55 34 57 40 57 C46 57 54 55 58 50" stroke="#fde68a" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

export function KalashEmblem({ color = '#d4af37', className = 'w-12 h-12' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      {/* Mango leaves */}
      <path d="M40 28 C30 22 22 22 18 28 C24 30 32 32 40 32 Z" fill={color} opacity="0.75" />
      <path d="M40 28 C50 22 58 22 62 28 C56 30 48 32 40 32 Z" fill={color} opacity="0.75" />
      {/* Coconut */}
      <circle cx="40" cy="22" r="9" fill={color} opacity="0.9" />
      {/* Pot neck */}
      <rect x="30" y="31" width="20" height="6" rx="2" fill={color} />
      {/* Pot body */}
      <path d="M30 37 C18 42 18 62 32 68 H48 C62 62 62 42 50 37 Z" fill={color} opacity="0.85" />
      <path d="M26 52 H54" stroke="#ffffff" strokeWidth="1.5" opacity="0.6" />
      <circle cx="40" cy="52" r="4" fill="#ffffff" opacity="0.6" />
    </svg>
  );
}

export function CrescentEmblem({ color = '#047857', className = 'w-12 h-12' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <path
        d="M48 16 C32 16 20 27 20 41 C20 55 32 66 48 66 C53 66 57 65 61 63 C55 68 47 71 39 71 C21 71 8 58 8 41 C8 24 21 11 39 11 C47 11 55 14 61 19 C57 17 53 16 48 16 Z"
        fill={color}
      />
      <polygon points="56,28 58,34 64,34 59,38 61,44 56,40 51,44 53,38 48,34 54,34" fill={color} />
    </svg>
  );
}

export function EkOnkarEmblem({ color = '#b45309', className = 'w-12 h-12' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="34" stroke={color} strokeWidth="1.5" opacity="0.5" />
      <text x="40" y="54" textAnchor="middle" fill={color} fontSize="40" fontWeight="700">
        ੴ
      </text>
    </svg>
  );
}

export function CrossEmblem({ color = '#475569', className = 'w-12 h-12' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect x="35" y="14" width="10" height="52" rx="2" fill={color} />
      <rect x="20" y="28" width="40" height="10" rx="2" fill={color} />
    </svg>
  );
}

export function FloralCrest({ color = '#d4af37', className = 'w-28 h-8' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 180 36" fill="none" className={className} aria-hidden="true">
      <path d="M8 18 H68" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M112 18 H172" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M90 6 C94 12 98 15 104 18 C98 21 94 24 90 30 C86 24 82 21 76 18 C82 15 86 12 90 6 Z" fill={color} />
      <circle cx="70" cy="18" r="2.8" fill={color} />
      <circle cx="110" cy="18" r="2.8" fill={color} />
    </svg>
  );
}

export function RibbonBanner({
  text,
  bg = '#d4af37',
  textColor = '#3b0712',
  className = '',
}: {
  text: string;
  bg?: string;
  textColor?: string;
  className?: string;
}) {
  return (
    <div className={`inline-flex items-center justify-center relative ${className}`}>
      <svg viewBox="0 0 320 44" className="w-full max-w-[260px] h-auto" aria-hidden="true">
        <polygon points="0,4 28,4 18,22 28,40 0,40 12,22" fill={bg} opacity="0.72" />
        <polygon points="320,4 292,4 302,22 292,40 320,40 308,22" fill={bg} opacity="0.72" />
        <rect x="24" y="4" width="272" height="36" rx="4" fill={bg} />
        <rect x="28" y="8" width="264" height="28" rx="2" fill="none" stroke={textColor} strokeOpacity="0.3" strokeWidth="1" />
        <text x="160" y="27" textAnchor="middle" fill={textColor} fontSize="14" fontWeight="700">
          {text}
        </text>
      </svg>
    </div>
  );
}

export function BaraatSilhouette({ color = '#d4af37', className = 'w-24 h-16' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 72" fill={color} className={className} aria-hidden="true">
      {/* Subtle royal groom on horse vector silhouette */}
      <circle cx="62" cy="16" r="5.5" />
      <path d="M58 22 L68 22 L70 40 L55 39 Z" />
      <path d="M56 12 L68 12 L64 7 Z" />
      {/* Horse body */}
      <path d="M36 42 C36 33 50 31 66 31 C76 31 86 33 90 42 L94 64 L88 64 L85 50 L74 49 L71 64 L65 64 L66 50 L50 50 L44 64 L38 64 L41 49 C36 48 34 45 36 42 Z" />
      {/* Horse neck & head */}
      <path d="M84 35 L95 19 L106 23 L103 28 L94 27 L91 39 Z" />
      {/* Tail */}
      <path d="M36 40 C26 42 22 52 24 62 C29 56 32 50 37 46 Z" />
      {/* Umbrella / Chhatri */}
      <path d="M48 16 Q62 4 76 16 Z" opacity="0.85" />
      <rect x="61" y="16" width="1.8" height="10" />
    </svg>
  );
}

export function BirthdayBalloons({ className = 'w-28 h-32' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 140" fill="none" className={className} aria-hidden="true">
      <path d="M32 68 Q28 96 42 128" stroke="#64748b" strokeWidth="1.2" />
      <path d="M62 58 Q60 92 50 128" stroke="#64748b" strokeWidth="1.2" />
      <path d="M90 74 Q82 100 60 128" stroke="#64748b" strokeWidth="1.2" />
      <ellipse cx="32" cy="44" rx="18" ry="24" fill="#ef4444" />
      <ellipse cx="26" cy="36" rx="5" ry="9" fill="#ffffff" opacity="0.35" />
      <ellipse cx="62" cy="34" rx="20" ry="26" fill="#a855f7" />
      <ellipse cx="55" cy="25" rx="5" ry="10" fill="#ffffff" opacity="0.35" />
      <ellipse cx="90" cy="50" rx="17" ry="22" fill="#2563eb" />
      <ellipse cx="85" cy="42" rx="4" ry="8" fill="#ffffff" opacity="0.35" />
    </svg>
  );
}

export function BirthdayCake({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 90 90" fill="none" className={className} aria-hidden="true">
      {/* Stand */}
      <rect x="14" y="72" width="62" height="5" rx="2.5" fill="#94a3b8" />
      <rect x="41" y="77" width="8" height="8" fill="#64748b" />
      <rect x="28" y="83" width="34" height="4" rx="2" fill="#475569" />
      {/* Bottom Tier */}
      <rect x="18" y="48" width="54" height="24" rx="4" fill="#fbcfe8" stroke="#ec4899" strokeWidth="2" />
      <path d="M18 56 Q27 64 36 56 Q45 64 54 56 Q63 64 72 56" stroke="#ffffff" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* Top Tier */}
      <rect x="26" y="30" width="38" height="19" rx="4" fill="#fde68a" stroke="#f59e0b" strokeWidth="2" />
      {/* Candles */}
      <rect x="34" y="16" width="4" height="14" rx="1" fill="#3b82f6" />
      <rect x="43" y="14" width="4" height="16" rx="1" fill="#ec4899" />
      <rect x="52" y="16" width="4" height="14" rx="1" fill="#10b981" />
      <circle cx="36" cy="12" r="3" fill="#f59e0b" />
      <circle cx="45" cy="10" r="3" fill="#f97316" />
      <circle cx="54" cy="12" r="3" fill="#f59e0b" />
    </svg>
  );
}

export function BirthdayGift({ className = 'w-16 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect x="14" y="34" width="52" height="36" rx="4" fill="#f97316" stroke="#ea580c" strokeWidth="2" />
      <rect x="10" y="24" width="60" height="12" rx="3" fill="#fb923c" stroke="#ea580c" strokeWidth="2" />
      <rect x="36" y="24" width="8" height="46" fill="#fde047" />
      <path d="M40 24 C30 10 18 14 26 24 Z" fill="#fde047" stroke="#eab308" strokeWidth="1.5" />
      <path d="M40 24 C50 10 62 14 54 24 Z" fill="#fde047" stroke="#eab308" strokeWidth="1.5" />
    </svg>
  );
}

export function BuntingFlags({ className = 'w-full h-10' }: { className?: string }) {
  const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#a855f7', '#ec4899', '#f97316', '#06b6d4'];
  return (
    <svg viewBox="0 0 320 42" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path d="M0 4 Q160 20 320 4" stroke="#64748b" strokeWidth="1.5" fill="none" />
      {colors.map((c, i) => {
        const x1 = i * 40 + 4;
        const x2 = x1 + 32;
        const xm = (x1 + x2) / 2;
        const yTop = 6 + Math.sin(((i + 0.5) / 8) * Math.PI) * 6;
        return <polygon key={i} points={`${x1},${yTop} ${x2},${yTop} ${xm},${yTop + 26}`} fill={c} />;
      })}
    </svg>
  );
}
