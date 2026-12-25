import React from 'react';

interface ToolThumbnailProps {
  toolId: string;
  toolName: string;
}

const GLOW_BY_TOOL: Record<string, string> = {
  'id-card-crop': 'rgba(139, 92, 246, 0.20)',
  'bulk-id': 'rgba(124, 58, 237, 0.18)',
  'passport-photo': 'rgba(59, 130, 246, 0.20)',
  'joint-photo': 'rgba(244, 63, 94, 0.16)',
  'photo-editor': 'rgba(236, 72, 153, 0.18)',
  'photo-resizer': 'rgba(14, 165, 233, 0.19)',
  'resume-maker': 'rgba(124, 58, 237, 0.18)',
  'wedding-card': 'rgba(217, 119, 6, 0.22)',
  'biodata-maker': 'rgba(217, 119, 6, 0.18)',
  'shok-sandesh': 'rgba(245, 158, 11, 0.22)',
  'birthday-card': 'rgba(192, 38, 211, 0.18)',
  'image-to-pdf': 'rgba(239, 68, 68, 0.17)',
  'pdf-toolkit': 'rgba(220, 38, 38, 0.20)',
  'pdf-sign': 'rgba(37, 99, 235, 0.18)',
  'upi-qr': 'rgba(16, 185, 129, 0.20)',
  'bill-maker': 'rgba(99, 102, 241, 0.18)',
  'poster-maker': 'rgba(249, 115, 22, 0.22)',
  'rate-list-maker': 'rgba(168, 85, 247, 0.19)',
  'letterhead-maker': 'rgba(109, 40, 217, 0.19)',
  'application-maker': 'rgba(139, 92, 246, 0.20)',
  'hindi-typing': 'rgba(147, 51, 234, 0.18)',
  'omr-maker': 'rgba(16, 185, 129, 0.18)',
  'age-calculator': 'rgba(124, 58, 237, 0.20)',
};

function MiniPerson({ x, y, shirt = '#3b82f6', hair = '#1e293b', skin = '#f5cfa6', scale = 1 }: {
  x: number;
  y: number;
  shirt?: string;
  hair?: string;
  skin?: string;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="12" rx="8.5" ry="7" fill={shirt} />
      <rect x="-2.2" y="1.5" width="4.4" height="5" rx="1.5" fill={skin} />
      <circle cx="0" cy="-2.2" r="5.6" fill={skin} />
      <path d="M-5.8,-2.8 C-5.8,-9.2 5.8,-9.2 5.8,-2.8 C4,-5.4 -4,-5.4 -5.8,-2.8 Z" fill={hair} />
    </g>
  );
}

function renderIconSvg(toolId: string) {
  switch (toolId) {
    case 'id-card-crop':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <defs>
            <linearGradient id="idCardGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#ede9fe" />
            </linearGradient>
            <linearGradient id="scanLineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7c3aed" stopOpacity="0" />
              <stop offset="50%" stopColor="#7c3aed" stopOpacity="1" />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
            </linearGradient>
          </defs>
          <ellipse cx="56" cy="84" rx="34" ry="5.5" fill="#6d28d9" opacity="0.16" />
          {/* Tilted card body */}
          <g transform="rotate(-4 56 46)">
            <rect x="19" y="20" width="74" height="48" rx="7" fill="url(#idCardGrad)" stroke="#c4b5fd" strokeWidth="1.5" />
            <rect x="26" y="27" width="22" height="26" rx="4" fill="#dbeafe" />
            <MiniPerson x={37} y={42} shirt="#2563eb" scale={0.95} />
            <rect x="54" y="29" width="31" height="4.5" rx="2" fill="#4c1d95" />
            <rect x="54" y="38" width="24" height="3.2" rx="1.5" fill="#94a3b8" />
            <rect x="54" y="45" width="28" height="3.2" rx="1.5" fill="#cbd5e1" />
            <rect x="26" y="59" width="58" height="3.5" rx="1.5" fill="#7c3aed" opacity="0.25" />
          </g>
          {/* 4 Crop Corners */}
          <g className="tm-part tm-hover-pop" stroke="#7c3aed" strokeWidth="3.5" strokeLinecap="round" fill="none">
            <path d="M13 28 V17 H25" />
            <path d="M87 17 H99 V28" />
            <path d="M99 64 V75 H87" />
            <path d="M25 75 H13 V64" />
          </g>
          {/* Laser scan bar */}
          <g className="tm-part tm-hover-scan">
            <rect x="15" y="44" width="82" height="3.5" rx="2" fill="url(#scanLineGrad)" />
            <rect x="15" y="46" width="82" height="7" fill="#a78bfa" opacity="0.18" />
          </g>
        </svg>
      );

    case 'bulk-id':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="86" rx="30" ry="5" fill="#4c1d95" opacity="0.15" />
          {/* Lanyard strap */}
          <path d="M56 38 L88 10 C92 7 96 12 92 17 L64 40 Z" fill="#7c3aed" opacity="0.9" />
          <path d="M56 38 L78 6 L84 10 L60 40 Z" fill="#a855f7" opacity="0.7" />
          {/* Left fanned card */}
          <g className="tm-part tm-hover-fan-left" transform="rotate(-12 44 58)">
            <rect x="26" y="30" width="34" height="48" rx="4.5" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.2" />
            <rect x="26" y="30" width="34" height="10" rx="4" fill="#d97706" />
            <circle cx="43" cy="51" r="7" fill="#fff" />
            <rect x="32" y="62" width="22" height="3" rx="1.5" fill="#92400e" opacity="0.6" />
          </g>
          {/* Right fanned card */}
          <g className="tm-part tm-hover-fan-right" transform="rotate(11 66 58)">
            <rect x="50" y="30" width="34" height="48" rx="4.5" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.2" />
            <rect x="50" y="30" width="34" height="10" rx="4" fill="#0284c7" />
            <circle cx="67" cy="51" r="7" fill="#fff" />
            <rect x="56" y="62" width="22" height="3" rx="1.5" fill="#0369a1" opacity="0.6" />
          </g>
          {/* Front center ID card */}
          <g className="tm-part tm-hover-bob">
            <rect x="37" y="29" width="36" height="50" rx="5" fill="#ffffff" stroke="#c4b5fd" strokeWidth="1.4" />
            <rect x="37" y="29" width="36" height="10" rx="4.5" fill="#4f46e5" />
            <rect x="50" y="25" width="10" height="6" rx="2" fill="#94a3b8" />
            <rect x="46" y="43" width="18" height="20" rx="3" fill="#dbeafe" />
            <MiniPerson x={55} y={55} shirt="#1d4ed8" scale={0.72} />
            <rect x="43" y="67" width="24" height="3" rx="1.5" fill="#1e293b" />
            <rect x="46" y="72" width="18" height="2.4" rx="1.2" fill="#7c3aed" opacity="0.7" />
          </g>
        </svg>
      );

    case 'passport-photo':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="85" rx="35" ry="5" fill="#1d4ed8" opacity="0.16" />
          <g className="tm-part tm-hover-tilt-l">
            {/* White glossy photo sheet */}
            <rect x="17" y="18" width="78" height="60" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            {/* 3x2 passport grid */}
            {[0, 1, 2].map((col) =>
              [0, 1].map((row) => {
                const px = 22 + col * 23;
                const py = 23 + row * 26;
                return (
                  <g key={`${col}-${row}`}>
                    <rect x={px} y={py} width="20" height="23" rx="2.5" fill="#bfdbfe" stroke="#93c5fd" strokeWidth="0.7" />
                    <MiniPerson x={px + 10} y={py + 13} shirt={row === 0 ? '#1e3a8a' : '#312e81'} scale={0.68} />
                  </g>
                );
              }),
            )}
            {/* Subtle glossy shine */}
            <path d="M18 18 L52 18 L34 78 L18 78 Z" fill="#ffffff" opacity="0.22" />
          </g>
          {/* Floating camera sparkle on hover */}
          <g className="tm-part tm-hover-pop" transform="translate(88, 19)">
            <circle cx="0" cy="0" r="8" fill="#2563eb" />
            <path d="M0 -4 L1.1 -1.1 L4 0 L1.1 1.1 L0 4 L-1.1 1.1 L-4 0 L-1.1 -1.1 Z" fill="#fef08a" />
          </g>
        </svg>
      );

    case 'joint-photo':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="84" rx="34" ry="5" fill="#be123c" opacity="0.14" />
          {/* Left card */}
          <g className="tm-part tm-hover-join-left">
            <rect x="17" y="21" width="38" height="54" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
            <rect x="21" y="25" width="30" height="40" rx="3.5" fill="#dbeafe" />
            <MiniPerson x={36} y={48} shirt="#1d4ed8" scale={1.15} />
          </g>
          {/* Right card */}
          <g className="tm-part tm-hover-join-right">
            <rect x="57" y="21" width="38" height="54" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
            <rect x="61" y="25" width="30" height="40" rx="3.5" fill="#ffe4e6" />
            <MiniPerson x={76} y={48} shirt="#be123c" hair="#3b0764" scale={1.15} />
          </g>
          {/* Center link heart/plus badge */}
          <g className="tm-part tm-hover-pop" transform="translate(56, 48)">
            <circle cx="0" cy="0" r="9" fill="#e11d48" stroke="#ffffff" strokeWidth="2.5" />
            <path d="M0 3.6 C-3.2 1.2 -4.6 -0.8 -4.6 -2.2 C-4.6 -3.8 -3.3 -4.8 -2 -4.8 C-1 -4.8 -0.3 -4.2 0 -3.4 C0.3 -4.2 1 -4.8 2 -4.8 C3.3 -4.8 4.6 -3.8 4.6 -2.2 C4.6 -0.8 3.2 1.2 0 3.6 Z" fill="#ffffff" />
          </g>
        </svg>
      );

    case 'photo-editor':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <defs>
            <linearGradient id="editFrameGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="50%" stopColor="#f9a8d4" />
              <stop offset="100%" stopColor="#c4b5fd" />
            </linearGradient>
          </defs>
          <ellipse cx="56" cy="84" rx="32" ry="5" fill="#a21caf" opacity="0.16" />
          {/* Main photo frame */}
          <rect x="26" y="19" width="54" height="58" rx="8" fill="#ffffff" stroke="#a78bfa" strokeWidth="2" />
          <rect x="30" y="23" width="46" height="44" rx="5" fill="url(#editFrameGrad)" />
          <MiniPerson x={53} y={50} shirt="#7e22ce" hair="#1e1b4b" scale={1.25} />
          {/* Floating T badge */}
          <g className="tm-part tm-hover-bob">
            <rect x="15" y="14" width="22" height="22" rx="6" fill="#7c3aed" stroke="#fff" strokeWidth="2" />
            <text x="26" y="30" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="900" fontFamily="sans-serif">T</text>
          </g>
          {/* Floating magic wand / brush */}
          <g className="tm-part tm-hover-write" transform="rotate(34 84 48)">
            <rect x="81" y="24" width="7" height="42" rx="3" fill="#4f46e5" />
            <polygon points="81,66 88,66 84.5,75" fill="#f59e0b" />
            <rect x="81" y="24" width="7" height="8" rx="2" fill="#f43f5e" />
          </g>
          {/* Sparkle */}
          <path className="tm-part tm-hover-pop" d="M84 12 L86 18 L92 20 L86 22 L84 28 L82 22 L76 20 L82 18 Z" fill="#f59e0b" />
        </svg>
      );

    case 'photo-resizer':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="85" rx="34" ry="5" fill="#0284c7" opacity="0.16" />
          {/* Large photo */}
          <g className="tm-part tm-hover-tilt-l">
            <rect x="13" y="16" width="38" height="46" rx="5" fill="#ffffff" stroke="#38bdf8" strokeWidth="1.6" />
            <rect x="17" y="20" width="30" height="34" rx="3" fill="#dbeafe" />
            <MiniPerson x={32} y={40} shirt="#1d4ed8" scale={0.95} />
          </g>
          {/* Arrow */}
          <g className="tm-part tm-hover-arrow">
            <path d="M53 39 H66 M61 33 L67 39 L61 45" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
          {/* Small resized photo */}
          <g className="tm-part tm-hover-pop">
            <rect x="70" y="24" width="29" height="34" rx="4.5" fill="#ffffff" stroke="#10b981" strokeWidth="1.6" />
            <rect x="73" y="27" width="23" height="24" rx="2.5" fill="#d1fae5" />
            <MiniPerson x={84.5} y={41} shirt="#059669" scale={0.72} />
          </g>
          {/* Signature box underneath */}
          <rect x="33" y="66" width="46" height="16" rx="4" fill="#ffffff" stroke="#93c5fd" strokeWidth="1.4" />
          <path d="M40 76 Q46 69 52 75 T66 72 T73 76" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'image-to-pdf':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="84" rx="36" ry="5" fill="#dc2626" opacity="0.14" />
          {/* Image card */}
          <g className="tm-part tm-hover-tilt-l">
            <rect x="10" y="24" width="42" height="44" rx="5" fill="#ffffff" stroke="#93c5fd" strokeWidth="1.4" />
            <rect x="13" y="27" width="36" height="34" rx="3" fill="#38bdf8" />
            <circle cx="24" cy="36" r="4" fill="#fde047" />
            <path d="M13 56 L24 44 L33 52 L40 46 L49 56 V61 H13 Z" fill="#16a34a" />
          </g>
          {/* Arrow */}
          <g className="tm-part tm-hover-arrow">
            <path d="M48 46 H63 L63 40 L72 48 L63 56 L63 50 H48 Z" fill="#dc2626" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          </g>
          {/* PDF document */}
          <g className="tm-part tm-hover-tilt-r">
            <path d="M64 16 H88 L100 28 V74 C100 77 98 79 95 79 H64 C61 79 59 77 59 74 V21 C59 18 61 16 64 16 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <path d="M88 16 V28 H100" fill="#e2e8f0" />
            <rect x="64" y="42" width="31" height="17" rx="3.5" fill="#dc2626" />
            <text x="79.5" y="54.5" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="900" fontFamily="sans-serif">PDF</text>
          </g>
        </svg>
      );

    case 'pdf-toolkit':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <defs>
            <linearGradient id="toolboxRed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>
          </defs>
          <ellipse cx="56" cy="85" rx="36" ry="5.5" fill="#7f1d1d" opacity="0.2" />
          {/* Handle */}
          <path d="M42 29 V20 C42 17 44 15 47 15 H65 C68 15 70 17 70 20 V29" fill="none" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />
          {/* PDF sheet popping up */}
          <g className="tm-part tm-hover-peek-up">
            <rect x="38" y="23" width="32" height="34" rx="3.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
            <text x="54" y="38" textAnchor="middle" fill="#dc2626" fontSize="10" fontWeight="900" fontFamily="sans-serif">PDF</text>
            <rect x="44" y="43" width="20" height="2.5" rx="1" fill="#cbd5e1" />
          </g>
          {/* Floating scissors */}
          <g className="tm-part tm-hover-wiggle" transform="rotate(24 76 30)">
            <circle cx="72" cy="36" r="4.5" fill="none" stroke="#7c3aed" strokeWidth="2.4" />
            <circle cx="81" cy="36" r="4.5" fill="none" stroke="#7c3aed" strokeWidth="2.4" />
            <path d="M74 32 L79 18 M79 32 L74 18" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          {/* Red 3D Toolbox base */}
          <rect x="21" y="38" width="70" height="42" rx="7" fill="url(#toolboxRed)" />
          <rect x="21" y="38" width="70" height="14" rx="6" fill="#dc2626" stroke="#fca5a5" strokeWidth="0.9" />
          <rect x="50" y="48" width="12" height="10" rx="2.5" fill="#fde047" stroke="#92400e" strokeWidth="1" />
          <rect x="28" y="64" width="56" height="8" rx="3" fill="#7f1d1d" opacity="0.35" />
        </svg>
      );

    case 'pdf-sign':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="84" rx="32" ry="5" fill="#1d4ed8" opacity="0.16" />
          {/* Document sheet */}
          <g transform="rotate(-4 54 47)">
            <rect x="24" y="16" width="56" height="62" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <rect x="31" y="25" width="38" height="4" rx="2" fill="#e2e8f0" />
            <rect x="31" y="33" width="42" height="3.5" rx="1.5" fill="#e2e8f0" />
            <rect x="31" y="41" width="30" height="3.5" rx="1.5" fill="#e2e8f0" />
            <path d="M31 64 Q39 50 47 62 T62 56 T72 62" fill="none" stroke="#2563eb" strokeWidth="2.8" strokeLinecap="round" className="tm-part tm-hover-pop" />
          </g>
          {/* Floating pen */}
          <g className="tm-part tm-hover-write" transform="rotate(34 78 44)">
            <rect x="74" y="18" width="8" height="42" rx="3" fill="#4f46e5" />
            <rect x="74" y="18" width="8" height="9" rx="2.5" fill="#93c5fd" />
            <polygon points="74,60 82,60 78,70" fill="#fde68a" />
            <polygon points="76.5,66 79.5,66 78,70" fill="#1e293b" />
          </g>
        </svg>
      );

    case 'resume-maker':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="85" rx="31" ry="5" fill="#6d28d9" opacity="0.16" />
          <g transform="rotate(-6 50 47)" className="tm-part tm-hover-bob">
            <rect x="25" y="15" width="52" height="64" rx="5" fill="#ffffff" stroke="#c4b5fd" strokeWidth="1.5" />
            <rect x="31" y="21" width="16" height="19" rx="3" fill="#ede9fe" />
            <MiniPerson x={39} y={32} shirt="#7c3aed" scale={0.62} />
            <rect x="51" y="23" width="20" height="4" rx="2" fill="#1e1b4b" />
            <rect x="51" y="30" width="15" height="2.8" rx="1.4" fill="#7c3aed" />
            <rect x="31" y="47" width="40" height="2.8" rx="1.4" fill="#cbd5e1" />
            <rect x="31" y="53" width="35" height="2.8" rx="1.4" fill="#e2e8f0" />
            <rect x="31" y="59" width="38" height="2.8" rx="1.4" fill="#e2e8f0" />
            <rect x="31" y="65" width="28" height="2.8" rx="1.4" fill="#7c3aed" opacity="0.5" />
          </g>
          {/* Sleek purple pen */}
          <g className="tm-part tm-hover-write" transform="rotate(28 80 50)">
            <rect x="76" y="20" width="8.5" height="44" rx="3.5" fill="#7c3aed" />
            <rect x="76" y="20" width="8.5" height="10" rx="3" fill="#c084fc" />
            <polygon points="76,64 84.5,64 80.25,74" fill="#f59e0b" />
          </g>
        </svg>
      );

    case 'wedding-card':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <defs>
            <linearGradient id="wedCardGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9f1239" />
              <stop offset="100%" stopColor="#58081e" />
            </linearGradient>
          </defs>
          <ellipse cx="56" cy="84" rx="34" ry="5" fill="#92400e" opacity="0.2" />
          {/* Envelope back */}
          <rect x="20" y="34" width="72" height="44" rx="5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.2" />
          {/* Inner royal red card peeking UP on hover */}
          <g className="tm-part tm-hover-peek-up">
            <rect x="28" y="16" width="56" height="54" rx="4" fill="url(#wedCardGrad)" stroke="#fcd34d" strokeWidth="1.6" />
            <text x="56" y="34" textAnchor="middle" fill="#fde68a" fontSize="14" fontWeight="800" fontFamily="serif">ॐ</text>
            <rect x="38" y="40" width="36" height="2" rx="1" fill="#fde68a" opacity="0.7" />
            <rect x="42" y="46" width="28" height="1.8" rx="1" fill="#fcd34d" opacity="0.5" />
          </g>
          {/* Envelope front V flap */}
          <path d="M20 38 L56 62 L92 38 V73 C92 76 90 78 87 78 H25 C22 78 20 76 20 73 Z" fill="#fde68a" stroke="#d97706" strokeWidth="1.1" />
          {/* Marigold flowers */}
          <g className="tm-part tm-hover-pop">
            <circle cx="80" cy="70" r="8" fill="#f97316" />
            <circle cx="80" cy="70" r="4.5" fill="#fbbf24" />
            <circle cx="91" cy="74" r="6" fill="#ea580c" />
            <circle cx="91" cy="74" r="3" fill="#fde047" />
          </g>
        </svg>
      );

    case 'biodata-maker':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="84" rx="30" ry="5" fill="#b45309" opacity="0.18" />
          <g className="tm-part tm-hover-tilt-l" transform="rotate(-4 56 47)">
            <rect x="28" y="14" width="56" height="66" rx="5" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
            <rect x="32" y="18" width="48" height="58" rx="3" fill="none" stroke="#f59e0b" strokeWidth="0.9" strokeDasharray="3 2" />
            <rect x="57" y="23" width="18" height="22" rx="2.5" fill="#fee2e2" stroke="#f59e0b" strokeWidth="0.9" />
            <MiniPerson x={66} y={36} shirt="#be123c" hair="#3b0764" scale={0.65} />
            <rect x="36" y="25" width="17" height="3.5" rx="1.5" fill="#92400e" />
            <rect x="36" y="33" width="15" height="2.4" rx="1" fill="#d97706" opacity="0.6" />
            <rect x="36" y="40" width="17" height="2.4" rx="1" fill="#d97706" opacity="0.4" />
            <rect x="36" y="51" width="38" height="2.6" rx="1" fill="#cbd5e1" />
            <rect x="36" y="57" width="32" height="2.6" rx="1" fill="#cbd5e1" />
            <rect x="36" y="63" width="36" height="2.6" rx="1" fill="#cbd5e1" />
          </g>
        </svg>
      );

    case 'shok-sandesh':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <defs>
            <radialGradient id="flameGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="56" cy="83" rx="34" ry="6" fill="#78350f" opacity="0.18" />
          {/* Warm glow behind flames */}
          <circle cx="40" cy="40" r="18" fill="url(#flameGlow)" className="tm-part tm-hover-pop" />
          <circle cx="67" cy="28" r="20" fill="url(#flameGlow)" className="tm-part tm-hover-pop" />
          {/* White candle */}
          <rect x="57" y="34" width="20" height="44" rx="4" fill="#fefce8" stroke="#e2e8f0" strokeWidth="1.2" />
          <ellipse cx="67" cy="34" rx="10" ry="3" fill="#fef9c3" />
          {/* Candle flame */}
          <path className="tm-part tm-hover-flicker" d="M67 16 C73 24 73 30 67 33 C61 30 61 24 67 16 Z" fill="#f59e0b" />
          <path className="tm-part tm-hover-flicker" d="M67 22 C70 27 70 30 67 32 C64 30 64 27 67 22 Z" fill="#fef08a" />
          {/* Brass diya */}
          <ellipse cx="40" cy="68" rx="19" ry="7" fill="#92400e" />
          <path d="M21 67 Q40 84 59 67 L54 78 Q40 86 26 78 Z" fill="#b45309" />
          <ellipse cx="40" cy="66" rx="15" ry="4.2" fill="#f59e0b" opacity="0.6" />
          {/* Diya flame */}
          <path className="tm-part tm-hover-flicker" d="M40 42 C46 51 46 59 40 63 C34 59 34 51 40 42 Z" fill="#f97316" />
          <path className="tm-part tm-hover-flicker" d="M40 49 C43 54 43 59 40 61 C37 59 37 54 40 49 Z" fill="#fef08a" />
          {/* Jasmine flowers */}
          <circle cx="72" cy="76" r="5" fill="#fff" stroke="#fde68a" strokeWidth="1" />
          <circle cx="81" cy="78" r="4.5" fill="#fff" stroke="#fde68a" strokeWidth="1" />
        </svg>
      );

    case 'birthday-card':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="85" rx="34" ry="5" fill="#7e22ce" opacity="0.16" />
          {/* Floating balloons behind right */}
          <g className="tm-part tm-hover-float">
            <path d="M84 44 Q82 58 76 70" stroke="#94a3b8" strokeWidth="1" fill="none" />
            <ellipse cx="84" cy="34" rx="9" ry="11" fill="#a855f7" />
            <ellipse cx="81" cy="30" rx="2.5" ry="3.5" fill="#fff" opacity="0.45" />
          </g>
          <g className="tm-part tm-hover-float-alt">
            <path d="M93 52 Q88 64 80 74" stroke="#94a3b8" strokeWidth="1" fill="none" />
            <ellipse cx="93" cy="43" rx="7.5" ry="9" fill="#eab308" />
            <ellipse cx="90.5" cy="39.5" rx="2" ry="3" fill="#fff" opacity="0.45" />
          </g>
          {/* Card body */}
          <g transform="rotate(-4 50 50)">
            <rect x="24" y="20" width="52" height="58" rx="6" fill="#ffffff" stroke="#e9d5ff" strokeWidth="1.8" />
            {/* Purple ribbon bow */}
            <rect x="24" y="45" width="52" height="5" fill="#a855f7" opacity="0.22" />
            {/* Tiered Cake */}
            <rect x="34" y="54" width="32" height="14" rx="3" fill="#f9a8d4" />
            <rect x="39" y="43" width="22" height="12" rx="3" fill="#fde68a" />
            <path d="M34 56 Q39 60 44 56 T56 56 T66 56" stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" />
            {/* Candle + flickering flame */}
            <rect x="48.5" y="33" width="3" height="10" rx="1" fill="#7c3aed" />
            <path className="tm-part tm-hover-flicker" d="M50 25 C53 29 53 32 50 34 C47 32 47 29 50 25 Z" fill="#f59e0b" />
            {/* Bow accent */}
            <g className="tm-part tm-hover-wiggle" transform="translate(26, 48)">
              <ellipse cx="-4" cy="-3" rx="4.5" ry="3" fill="#9333ea" transform="rotate(-25)" />
              <ellipse cx="4" cy="-3" rx="4.5" ry="3" fill="#7e22ce" transform="rotate(25)" />
              <circle cx="0" cy="0" r="2.6" fill="#f3e8ff" />
            </g>
          </g>
        </svg>
      );

    case 'upi-qr':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="85" rx="30" ry="5" fill="#065f46" opacity="0.18" />
          {/* Dark phone */}
          <g className="tm-part tm-hover-tilt-l">
            <rect x="31" y="13" width="44" height="69" rx="9" fill="#0f172a" />
            <rect x="34.5" y="18" width="37" height="58" rx="6" fill="#ffffff" />
            <rect x="46" y="15" width="14" height="2.4" rx="1.2" fill="#334155" />
            {/* Crisp mini QR matrix */}
            <g fill="#0f172a" transform="translate(40, 26)">
              <rect x="0" y="0" width="9" height="9" rx="1.5" fill="none" stroke="#0f172a" strokeWidth="2" />
              <rect x="3" y="3" width="3" height="3" />
              <rect x="17" y="0" width="9" height="9" rx="1.5" fill="none" stroke="#0f172a" strokeWidth="2" />
              <rect x="20" y="3" width="3" height="3" />
              <rect x="0" y="17" width="9" height="9" rx="1.5" fill="none" stroke="#0f172a" strokeWidth="2" />
              <rect x="3" y="20" width="3" height="3" />
              <rect x="12" y="2" width="3" height="3" />
              <rect x="12" y="8" width="3" height="6" />
              <rect x="17" y="12" width="4" height="4" />
              <rect x="22" y="17" width="4" height="4" />
              <rect x="12" y="18" width="6" height="3" />
              <rect x="14" y="23" width="4" height="3" />
            </g>
            {/* UPI green pill */}
            <rect x="42" y="59" width="22" height="9" rx="4.5" fill="#16a34a" />
            <text x="53" y="66" textAnchor="middle" fill="#fff" fontSize="6.5" fontWeight="900" fontFamily="sans-serif">UPI</text>
          </g>
          {/* Floating gold coins */}
          <g className="tm-part tm-hover-bob">
            <ellipse cx="78" cy="70" rx="11" ry="4.5" fill="#d97706" />
            <ellipse cx="78" cy="67" rx="11" ry="4.5" fill="#fbbf24" />
            <ellipse cx="78" cy="61" rx="11" ry="4.5" fill="#d97706" />
            <ellipse cx="78" cy="58" rx="11" ry="4.5" fill="#fde047" />
            <text x="78" y="60.5" textAnchor="middle" fill="#92400e" fontSize="7" fontWeight="900">₹</text>
          </g>
        </svg>
      );

    case 'bill-maker':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="84" rx="36" ry="5" fill="#475569" opacity="0.16" />
          {/* Bill receipt sheet sliding up on hover */}
          <g className="tm-part tm-hover-slide-out" transform="rotate(-7 42 46)">
            <path d="M22 16 H60 V74 L55 70 L50 74 L45 70 L40 74 L35 70 L30 74 L22 70 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
            <text x="41" y="34" textAnchor="middle" fill="#4f46e5" fontSize="13" fontWeight="900" fontFamily="sans-serif">₹</text>
            <rect x="29" y="40" width="24" height="2.8" rx="1" fill="#94a3b8" />
            <rect x="29" y="46" width="20" height="2.5" rx="1" fill="#cbd5e1" />
            <rect x="29" y="52" width="24" height="2.5" rx="1" fill="#cbd5e1" />
            <rect x="29" y="60" width="24" height="4" rx="1.5" fill="#7c3aed" opacity="0.25" />
          </g>
          {/* Sleek thermal POS terminal */}
          <g transform="rotate(6 76 58)">
            <rect x="57" y="40" width="34" height="36" rx="6" fill="#334155" />
            <rect x="62" y="45" width="24" height="12" rx="2.5" fill="#93c5fd" />
            {[0, 1, 2].map((c) =>
              [0, 1].map((r) => (
                <rect key={`${c}-${r}`} x={62 + c * 8.5} y={61 + r * 5.5} width="6.5" height="3.8" rx="1" fill={c === 2 && r === 1 ? '#a855f7' : '#94a3b8'} />
              )),
            )}
          </g>
        </svg>
      );

    case 'poster-maker':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="85" rx="34" ry="5" fill="#9a3412" opacity="0.18" />
          {/* Ornate festival poster */}
          <g className="tm-part tm-hover-bob">
            <rect x="33" y="15" width="52" height="62" rx="6" fill="#7c2d12" stroke="#fbbf24" strokeWidth="2.4" />
            <rect x="37" y="19" width="44" height="54" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1" />
            <path d="M37 29 Q59 17 81 29" fill="none" stroke="#c2410c" strokeWidth="2.5" />
            <circle cx="59" cy="40" r="9" fill="#9a3412" />
            <text x="59" y="44" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="900">ॐ</text>
            <rect x="44" y="54" width="30" height="3.5" rx="1.5" fill="#9a3412" />
            <rect x="48" y="61" width="22" height="3" rx="1.5" fill="#f59e0b" />
          </g>
          {/* Floating orange % offer tag */}
          <g className="tm-part tm-hover-wiggle">
            <rect x="17" y="28" width="26" height="34" rx="5" fill="#f97316" stroke="#fff" strokeWidth="2" transform="rotate(-12 30 45)" />
            <text x="30" y="51" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="900" transform="rotate(-12 30 45)">%</text>
          </g>
          {/* Glowing bottom diya */}
          <path d="M68 74 Q82 86 95 74 Z" fill="#b45309" />
          <path className="tm-part tm-hover-flicker" d="M81.5 59 C86 66 86 71 81.5 74 C77 71 77 66 81.5 59 Z" fill="#f97316" />
          <path className="tm-part tm-hover-flicker" d="M81.5 64 C84 68 84 71 81.5 73 C79 71 79 68 81.5 64 Z" fill="#fef08a" />
        </svg>
      );

    case 'rate-list-maker':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="84" rx="30" ry="5" fill="#7e22ce" opacity="0.16" />
          <g className="tm-part tm-hover-bob">
            <rect x="26" y="14" width="54" height="66" rx="6" fill="#ffffff" stroke="#a855f7" strokeWidth="1.8" />
            <rect x="26" y="14" width="54" height="14" rx="5.5" fill="#7c3aed" />
            <text x="53" y="24" textAnchor="middle" fill="#fde047" fontSize="8" fontWeight="900" fontFamily="sans-serif">RATE LIST</text>
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(33, ${35 + i * 10})`}>
                <rect x="0" y="0" width="24" height="3.5" rx="1.5" fill="#cbd5e1" />
                <rect x="29" y="-0.5" width="12" height="5" rx="2" fill={i % 2 === 0 ? '#ede9fe' : '#fef3c7'} />
              </g>
            ))}
          </g>
          {/* Floating ₹ tag */}
          <g className="tm-part tm-hover-pop" transform="translate(83, 24)">
            <circle cx="0" cy="0" r="10" fill="#f59e0b" stroke="#fff" strokeWidth="2" />
            <text x="0" y="4" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="900">₹</text>
          </g>
        </svg>
      );

    case 'letterhead-maker':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="85" rx="30" ry="5" fill="#6d28d9" opacity="0.16" />
          <g transform="rotate(-7 50 47)" className="tm-part tm-hover-bob">
            <rect x="25" y="14" width="54" height="66" rx="5" fill="#ffffff" stroke="#c4b5fd" strokeWidth="1.6" />
            {/* Purple round logo emblem */}
            <circle cx="38" cy="27" r="7" fill="#7c3aed" />
            <circle cx="38" cy="27" r="3" fill="#fde68a" />
            <rect x="49" y="23" width="23" height="3.8" rx="1.5" fill="#5b21b6" />
            <rect x="49" y="29" width="16" height="2.4" rx="1" fill="#a78bfa" />
            <rect x="31" y="38" width="42" height="2" rx="1" fill="#7c3aed" />
            <rect x="31" y="46" width="42" height="2.6" rx="1" fill="#cbd5e1" />
            <rect x="31" y="53" width="38" height="2.6" rx="1" fill="#e2e8f0" />
            <rect x="31" y="60" width="34" height="2.6" rx="1" fill="#e2e8f0" />
          </g>
          {/* Floating purple pen */}
          <g className="tm-part tm-hover-write" transform="rotate(30 78 52)">
            <rect x="74" y="22" width="8.5" height="44" rx="3.5" fill="#7c3aed" />
            <polygon points="74,66 82.5,66 78.25,75" fill="#1e293b" />
            <rect x="74" y="22" width="8.5" height="9" rx="2.5" fill="#e9d5ff" />
          </g>
        </svg>
      );

    case 'application-maker':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="84" rx="34" ry="5" fill="#5b21b6" opacity="0.18" />
          {/* Envelope back */}
          <rect x="20" y="34" width="60" height="42" rx="6" fill="#6d28d9" />
          {/* Letter peeking up on hover */}
          <g className="tm-part tm-hover-peek-up">
            <rect x="34" y="15" width="52" height="50" rx="5" fill="#ffffff" stroke="#c4b5fd" strokeWidth="1.4" />
            <rect x="41" y="23" width="22" height="3.2" rx="1.5" fill="#7c3aed" />
            <rect x="41" y="31" width="38" height="2.6" rx="1" fill="#cbd5e1" />
            <rect x="41" y="38" width="34" height="2.6" rx="1" fill="#cbd5e1" />
            <rect x="41" y="45" width="28" height="2.6" rx="1" fill="#e2e8f0" />
          </g>
          {/* Envelope front V flap */}
          <path d="M20 38 L50 60 L80 38 V70 C80 73 78 76 75 76 H25 C22 76 20 73 20 70 Z" fill="#8b5cf6" />
          <path d="M20 74 L48 54 M80 74 L52 54" stroke="#c4b5fd" strokeWidth="1.2" opacity="0.6" />
        </svg>
      );

    case 'hindi-typing':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="83" rx="38" ry="5" fill="#6d28d9" opacity="0.16" />
          {/* Keyboard base */}
          <rect x="14" y="28" width="84" height="48" rx="10" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="14" y="28" width="84" height="43" rx="10" fill="#f8fafc" />
          {/* Key A */}
          <g className="tm-part tm-hover-bob">
            <rect x="22" y="34" width="28" height="28" rx="6" fill="#cbd5e1" />
            <rect x="22" y="31" width="28" height="27" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <text x="36" y="50" textAnchor="middle" fill="#1e293b" fontSize="16" fontWeight="900" fontFamily="sans-serif">A</text>
          </g>
          {/* Arrow */}
          <g className="tm-part tm-hover-arrow">
            <path d="M51 45 H61 M57 41 L61 45 L57 49" stroke="#7c3aed" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
          {/* Key अ */}
          <g className="tm-part tm-hover-pop">
            <rect x="63" y="34" width="28" height="28" rx="6" fill="#5b21b6" />
            <rect x="63" y="31" width="28" height="27" rx="6" fill="#7c3aed" />
            <text x="77" y="50" textAnchor="middle" fill="#ffffff" fontSize="17" fontWeight="900" fontFamily="sans-serif">अ</text>
          </g>
        </svg>
      );

    case 'omr-maker':
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="85" rx="30" ry="5" fill="#10b981" opacity="0.16" />
          <g className="tm-part tm-hover-bob">
            <rect x="27" y="14" width="52" height="66" rx="5.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            {[0, 1, 2, 3, 4].map((r) => (
              <g key={r} transform={`translate(35, ${24 + r * 10})`}>
                {[0, 1, 2, 3].map((c) => {
                  const filled = (r + c) % 4 === 1;
                  return (
                    <circle
                      key={c}
                      cx={c * 10}
                      cy="0"
                      r="3.4"
                      fill={filled ? '#7c3aed' : '#ffffff'}
                      stroke={filled ? '#7c3aed' : '#94a3b8'}
                      strokeWidth="1.1"
                    />
                  );
                })}
              </g>
            ))}
          </g>
          {/* Green checkmark badge */}
          <g className="tm-part tm-hover-pop" transform="translate(78, 65)">
            <circle cx="0" cy="0" r="11" fill="#16a34a" stroke="#fff" strokeWidth="2.5" />
            <path d="M-4.5 0.5 L-1.2 3.8 L4.8 -3" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        </svg>
      );

    case 'age-calculator':
    default:
      return (
        <svg viewBox="0 0 112 96" className="w-24 h-20" aria-hidden="true">
          <ellipse cx="56" cy="84" rx="32" ry="5" fill="#7c3aed" opacity="0.18" />
          {/* Tilted Calendar */}
          <g transform="rotate(-7 50 47)" className="tm-part tm-hover-tilt-l">
            <rect x="24" y="20" width="54" height="54" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <path d="M24 28 C24 23 27 20 32 20 H70 C75 20 78 23 78 28 V34 H24 Z" fill="#7c3aed" />
            <rect x="34" y="14" width="5" height="11" rx="2.5" fill="#4c1d95" />
            <rect x="63" y="14" width="5" height="11" rx="2.5" fill="#4c1d95" />
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect key={`${r}-${c}`} x={32 + c * 10} y={42 + r * 9} width="6.5" height="5.5" rx="1.5" fill={r === 1 && c === 2 ? '#7c3aed' : '#e2e8f0'} />
              )),
            )}
          </g>
          {/* Floating round clock with spinning hand */}
          <g transform="translate(74, 62)">
            <circle cx="0" cy="0" r="15" fill="#1e1b4b" stroke="#ffffff" strokeWidth="2.5" />
            <circle cx="0" cy="0" r="11.5" fill="#ffffff" />
            <line x1="0" y1="0" x2="0" y2="-6.5" stroke="#4c1d95" strokeWidth="2.2" strokeLinecap="round" />
            <g className="tm-part tm-hover-spin">
              <line x1="0" y1="0" x2="6" y2="3" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" />
            </g>
            <circle cx="0" cy="0" r="2" fill="#7c3aed" />
          </g>
        </svg>
      );
  }
}

export function ToolThumbnail({ toolId, toolName }: ToolThumbnailProps) {
  const glowColor = GLOW_BY_TOOL[toolId] || 'rgba(124, 58, 237, 0.16)';

  return (
    <div
      className="relative h-28 w-full flex items-center justify-center overflow-visible px-3 pt-2"
      aria-label={toolName}
    >
      {/* Subtle pastel radial aura behind each centered floating 3D icon */}
      <span
        className="absolute w-24 h-20 rounded-full blur-2xl opacity-70 group-hover:opacity-100 group-hover:scale-125 transition-all duration-300 pointer-events-none"
        style={{ backgroundColor: glowColor }}
      />
      <div className="tm-icon-stage relative z-10 flex items-center justify-center">
        {renderIconSvg(toolId)}
      </div>
    </div>
  );
}
