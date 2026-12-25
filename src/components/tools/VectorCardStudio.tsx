import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Printer,
  Upload,
  LayoutGrid,
  Type,
  Sparkles,
  Image as ImageIcon,
  Layers,
  Shapes,
  QrCode,
  Search,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  ChevronUp,
  ChevronDown,
  ZoomIn,
  ZoomOut,
  Plus,
  Minus,
  Copy,
  CopyPlus,
  Palette,
  MapPin,
  MessageCircle,
  Link2,
  RotateCw,
  RotateCcw,
  FlipHorizontal2,
  Move,
  X,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { readFileAsDataUrl } from './ToolShell';
import {
  BaraatSilhouette,
  BirthdayBalloons,
  BirthdayCake,
  BirthdayGift,
  BuntingFlags,
  CrescentEmblem,
  DiyaEmblem,
  FloralCrest,
  GaneshaEmblem,
  KalashEmblem,
  MandalaWatermark,
  OmEmblem,
  OrnateCorner,
  RibbonBanner,
} from './VectorArt';
import {
  POSTER_FRAME_SHAPES,
  getFrameWrapperStyle,
  type PosterFrameShape,
} from './PosterSymbols';

const INPUT_CLASS =
  'w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600';
const LABEL_CLASS = 'block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1';

export type CardStudioMode = 'wedding' | 'shok' | 'birthday';
type RailTab = 'designs' | 'text' | 'symbols' | 'photos' | 'background' | 'shapes' | 'layers';
type CardPattern = 'none' | 'dots' | 'grid' | 'diamond' | 'floral' | 'rings';

interface OverlayElement {
  id: string;
  page: number; // 1..5
  kind: 'text' | 'symbol' | 'photo' | 'shape' | 'qr';
  label: string;
  visible: boolean;
  locked: boolean;
  x: number; // % 0..100
  y: number; // % 0..100
  size: number; // px
  color: string;
  opacity: number; // 0..1
  rotation?: number; // deg
  flipX?: boolean;
  // Specific payloads
  text?: string;
  bold?: boolean;
  font?: 'serif' | 'sans';
  symbolId?: string;
  photoSrc?: string;
  photoShape?: PosterFrameShape;
  shapeId?: string;
  qrUrl?: string;
}

interface WeddingTheme {
  id: string;
  name: string;
  bg: string;
  bgGradient: string;
  accent: string;
  accentSoft: string;
  text: string;
  ribbonBg: string;
  ribbonText: string;
  showBaraat?: boolean;
  isLight?: boolean;
}

const WEDDING_THEMES: WeddingTheme[] = [
  {
    id: 'maharani-velvet',
    name: 'महारानी वेलवेट',
    bg: '#4b0816',
    bgGradient: 'radial-gradient(circle at 50% 42%, #7a1026 0%, #4b0816 70%, #2d040c 100%)',
    accent: '#e2bc6b',
    accentSoft: 'rgba(226, 188, 107, 0.22)',
    text: '#fef3c7',
    ribbonBg: '#d4af37',
    ribbonText: '#3b0712',
    showBaraat: true,
  },
  {
    id: 'ivory-gold',
    name: 'आइवरी गोल्ड फ़ॉइल',
    bg: '#fbf6ec',
    bgGradient: 'radial-gradient(circle at 50% 35%, #fffdf8 0%, #f3e8d2 100%)',
    accent: '#9a7128',
    accentSoft: 'rgba(154, 113, 40, 0.14)',
    text: '#4a3210',
    ribbonBg: '#b88a32',
    ribbonText: '#ffffff',
    isLight: true,
  },
  {
    id: 'panna-darbar',
    name: 'पन्ना दरबार',
    bg: '#083a2b',
    bgGradient: 'radial-gradient(circle at 50% 40%, #0d5841 0%, #062a1f 100%)',
    accent: '#e6c576',
    accentSoft: 'rgba(230, 197, 118, 0.2)',
    text: '#fef3c7',
    ribbonBg: '#d4af37',
    ribbonText: '#052e22',
    showBaraat: true,
  },
  {
    id: 'midnight-gold',
    name: 'मिडनाइट गोल्ड',
    bg: '#0d1b3e',
    bgGradient: 'radial-gradient(circle at 50% 35%, #19316b 0%, #09122b 100%)',
    accent: '#f0cf7b',
    accentSoft: 'rgba(240, 207, 123, 0.2)',
    text: '#fef9c3',
    ribbonBg: '#e2bc6b',
    ribbonText: '#0d1b3e',
  },
  {
    id: 'blush-rose',
    name: 'ब्लश रोज़ गोल्ड',
    bg: '#fdf2f0',
    bgGradient: 'radial-gradient(circle at 50% 40%, #fffaf9 0%, #f8e2df 100%)',
    accent: '#9e5347',
    accentSoft: 'rgba(158, 83, 71, 0.14)',
    text: '#58251e',
    ribbonBg: '#b76e60',
    ribbonText: '#ffffff',
    isLight: true,
  },
  {
    id: 'genda-phool',
    name: 'गेंदा फूल',
    bg: '#b45309',
    bgGradient: 'radial-gradient(circle at 50% 40%, #ea580c 0%, #9a3412 85%)',
    accent: '#fde68a',
    accentSoft: 'rgba(253, 230, 138, 0.22)',
    text: '#fffbeb',
    ribbonBg: '#fbbf24',
    ribbonText: '#7c2d12',
    showBaraat: true,
  },
  {
    id: 'rani-silk',
    name: 'रानी सिल्क',
    bg: '#7d1249',
    bgGradient: 'radial-gradient(circle at 50% 40%, #a21c60 0%, #5c0a34 100%)',
    accent: '#f5d27b',
    accentSoft: 'rgba(245, 210, 123, 0.2)',
    text: '#fef3c7',
    ribbonBg: '#e2bc6b',
    ribbonText: '#5c0a34',
    showBaraat: true,
  },
  {
    id: 'morpankhi-silk',
    name: 'मोरपंखी सिल्क',
    bg: '#0c4a52',
    bgGradient: 'radial-gradient(circle at 50% 40%, #0e6f7a 0%, #08333a 100%)',
    accent: '#f0ce79',
    accentSoft: 'rgba(240, 206, 121, 0.2)',
    text: '#ecfeff',
    ribbonBg: '#d4af37',
    ribbonText: '#08333a',
  },
  {
    id: 'shahi-cream',
    name: 'शाही क्रीम सिंदूरी',
    bg: '#fffaf0',
    bgGradient: 'linear-gradient(180deg, #fffdf7 0%, #f9efe0 100%)',
    accent: '#991b1b',
    accentSoft: 'rgba(153, 27, 27, 0.12)',
    text: '#450a0a',
    ribbonBg: '#991b1b',
    ribbonText: '#fef3c7',
    isLight: true,
  },
  {
    id: 'lotus-gold',
    name: 'कमल गोल्डन',
    bg: '#fef1f5',
    bgGradient: 'radial-gradient(circle at 50% 35%, #fff7f9 0%, #f7d9e4 100%)',
    accent: '#831843',
    accentSoft: 'rgba(131, 24, 67, 0.14)',
    text: '#500724',
    ribbonBg: '#be185d',
    ribbonText: '#ffffff',
    isLight: true,
  },
];

const PREMIUM_TEXTURES = [
  { id: 'velvet-maroon', name: 'Velvet Maroon', css: 'radial-gradient(circle at 30% 30%, #8f1632 0%, #4b0816 55%, #23030a 100%)' },
  { id: 'emerald-silk', name: 'Emerald Silk', css: 'radial-gradient(circle at 60% 25%, #0f6e50 0%, #06392a 60%, #021c14 100%)' },
  { id: 'royal-magenta', name: 'Rani Magenta', css: 'linear-gradient(135deg, #be185d 0%, #701a75 55%, #3b0764 100%)' },
  { id: 'saffron-glow', name: 'Marigold Glow', css: 'radial-gradient(circle at 50% 30%, #fb923c 0%, #c2410c 60%, #7c2d12 100%)' },
  { id: 'peacock-teal', name: 'Peacock Teal', css: 'linear-gradient(145deg, #0d9488 0%, #115e59 55%, #042f2e 100%)' },
  { id: 'ivory-paper', name: 'Ivory Paper', css: 'radial-gradient(circle at 50% 40%, #fffdf8 0%, #f1e6cf 100%)' },
  { id: 'blush-cloud', name: 'Blush Cloud', css: 'radial-gradient(circle at 35% 30%, #fff5f5 0%, #f5d0d0 65%, #e8b4b4 100%)' },
  { id: 'midnight-star', name: 'Midnight Gold', css: 'radial-gradient(circle at 50% 25%, #1e3a8a 0%, #0f172a 65%, #020617 100%)' },
];

const SYMBOL_LIBRARY = [
  { id: 'ganesha', cat: 'Shubh', label: 'गणेश जी' },
  { id: 'om', cat: 'Shubh', label: 'ॐ' },
  { id: 'swastik', cat: 'Shubh', label: 'स्वास्तिक' },
  { id: 'kalash', cat: 'Shubh', label: 'कलश' },
  { id: 'diya', cat: 'Shubh', label: 'दीया' },
  { id: 'crescent', cat: 'Shubh', label: 'चाँद तारा' },
  { id: 'mandala', cat: 'Borders', label: 'मंडल' },
  { id: 'toran', cat: 'Borders', label: 'तोरण' },
  { id: 'crest', cat: 'Borders', label: 'बॉर्डर' },
  { id: 'baraat', cat: 'Wedding', label: 'बारात' },
  { id: 'lotus', cat: 'Flowers', label: 'कमल' },
  { id: 'bell', cat: 'Wedding', label: 'घंटी' },
  { id: 'cake', cat: 'Birthday', label: 'केक' },
  { id: 'balloons', cat: 'Birthday', label: 'गुब्बारे' },
  { id: 'gift', cat: 'Birthday', label: 'उपहार' },
];

const SHAPE_LIBRARY = [
  { id: 'box', label: 'Box' },
  { id: 'rounded', label: 'Rounded box' },
  { id: 'circle', label: 'Circle' },
  { id: 'line', label: 'Line' },
  { id: 'dotted', label: 'Dotted line' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'star', label: 'Star' },
  { id: 'heart', label: 'Heart' },
  { id: 'double-frame', label: 'Double frame' },
  { id: 'arch', label: 'Arch' },
  { id: 'ribbon', label: 'Ribbon' },
];

interface ShokTheme {
  id: string;
  name: string;
  bg: string;
  border: string;
  accent: string;
  photoSide: 'left' | 'right' | 'center' | 'none';
  layout: 'two-family' | 'letter' | 'tribute' | 'schedule' | 'crescent';
  defaultHeading: string;
}

const SHOK_THEMES: ShokTheme[] = [
  { id: 'two-family', name: 'शोक संदेश – दो परिवार', bg: '#ffffff', border: '#0f172a', accent: '#0f172a', photoSide: 'left', layout: 'two-family', defaultHeading: 'शोक – संदेश' },
  { id: 'letter', name: 'शोक संदेश – पत्र', bg: '#fffef9', border: '#334155', accent: '#1e293b', photoSide: 'none', layout: 'letter', defaultHeading: 'शोक संदेश पत्र' },
  { id: 'bhavbhini', name: 'भावभीनी श्रद्धांजलि', bg: '#fdfbf7', border: '#78350f', accent: '#78350f', photoSide: 'center', layout: 'tribute', defaultHeading: 'भावभीनी श्रद्धांजलि' },
  { id: 'photo-right', name: 'दो भाग – फोटो दाएँ', bg: '#ffffff', border: '#1e293b', accent: '#1e293b', photoSide: 'right', layout: 'two-family', defaultHeading: 'शोक – संदेश' },
  { id: 'uthavna', name: 'शोक सभा (उठावना)', bg: '#f8fafc', border: '#334155', accent: '#0f172a', photoSide: 'center', layout: 'tribute', defaultHeading: 'शोक सभा एवं उठावना' },
  { id: 'terahvin', name: 'तेरहवीं एवं ब्रह्मभोज', bg: '#fffdf7', border: '#475569', accent: '#1e293b', photoSide: 'left', layout: 'schedule', defaultHeading: 'तेरहवीं एवं ब्रह्मभोज निमंत्रण' },
  { id: 'punyatithi', name: 'प्रथम पुण्यतिथि', bg: '#fdfaf3', border: '#7c2d12', accent: '#7c2d12', photoSide: 'center', layout: 'tribute', defaultHeading: 'प्रथम पुण्यतिथि स्मरण' },
  { id: 'soyam', name: 'इत्तला – सोयम / चेहल्लुम', bg: '#f0fdf4', border: '#065f46', accent: '#065f46', photoSide: 'none', layout: 'crescent', defaultHeading: 'इत्तला – सोयम / चेहल्लुम' },
];

interface BirthdayTheme {
  id: string;
  name: string;
  bg: string;
  bgGradient: string;
  accent: string;
  subText: string;
  text: string;
  boxBg: string;
  style: 'balloons' | 'bunting' | 'royal' | 'coral' | 'princess' | 'champion';
}

const BIRTHDAY_THEMES: BirthdayTheme[] = [
  { id: 'balloon-party', name: 'गुब्बारा पार्टी', bg: '#fff1e6', bgGradient: 'radial-gradient(circle, #fff7ed 0%, #ffeadb 100%)', accent: '#d9480f', subText: '#7c2d12', text: '#be185d', boxBg: 'rgba(255,255,255,0.88)', style: 'balloons' },
  { id: 'first-bday', name: 'पहला जन्मदिन', bg: '#eff6ff', bgGradient: 'linear-gradient(180deg, #e0f2fe 0%, #fef9f3 100%)', accent: '#1d4ed8', subText: '#1e3a8a', text: '#0f172a', boxBg: 'rgba(255,255,255,0.9)', style: 'bunting' },
  { id: 'amrit-mahotsav', name: 'अमृत महोत्सव', bg: '#0f172a', bgGradient: 'radial-gradient(circle at 50% 35%, #1e293b 0%, #090d1a 100%)', accent: '#f5d073', subText: '#cbd5e1', text: '#fef3c7', boxBg: 'rgba(255,255,255,0.08)', style: 'royal' },
  { id: 'janamdin-badhai', name: 'जन्मदिन बधाई', bg: '#ffe4e6', bgGradient: 'linear-gradient(135deg, #fb7185 0%, #f43f5e 45%, #e11d48 100%)', accent: '#fef08a', subText: '#ffe4e6', text: '#ffffff', boxBg: 'rgba(255,255,255,0.18)', style: 'coral' },
  { id: 'nanhi-pari', name: 'नन्ही परी', bg: '#fdf2f8', bgGradient: 'radial-gradient(circle, #ffffff 0%, #fce7f3 100%)', accent: '#be185d', subText: '#831843', text: '#9d174d', boxBg: 'rgba(255,255,255,0.86)', style: 'princess' },
  { id: 'little-champ', name: 'लिटिल चैंपियन', bg: '#1e3a8a', bgGradient: 'radial-gradient(circle at 50% 40%, #2563eb 0%, #172554 100%)', accent: '#fde047', subText: '#dbeafe', text: '#ffffff', boxBg: 'rgba(255,255,255,0.14)', style: 'champion' },
  { id: 'party-flags', name: 'पार्टी झंडियाँ', bg: '#fefce8', bgGradient: 'radial-gradient(circle, #ffffff 0%, #fef9c3 100%)', accent: '#b45309', subText: '#713f12', text: '#dc2626', boxBg: 'rgba(255,255,255,0.9)', style: 'bunting' },
  { id: 'golden-wish', name: 'गोल्डन सेलिब्रेशन', bg: '#faf5eb', bgGradient: 'radial-gradient(circle, #fffdf8 0%, #f3e5c7 100%)', accent: '#9a6b1d', subText: '#5c4014', text: '#7c2d12', boxBg: 'rgba(255,255,255,0.86)', style: 'balloons' },
];

const PAGE_LABELS = [
  'Cover (guest name)',
  'Cover',
  'Invitation',
  'Ceremonies',
  'Family & RSVP',
];

function MarigoldToran() {
  const count = 13;
  return (
    <div className="absolute top-0 left-0 right-0 flex flex-col items-center pointer-events-none z-10">
      <div className="w-full flex justify-around px-1 -mt-1">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex flex-col items-center">
            <div
              className="w-2.5 h-6 rounded-b-full bg-gradient-to-b from-green-600 to-green-800 border border-green-900/30"
              style={{ transform: i % 2 === 0 ? 'rotate(-8deg)' : 'rotate(8deg)' }}
            />
            <div className="w-3.5 h-3.5 -mt-1.5 rounded-full bg-gradient-to-br from-amber-300 via-orange-400 to-orange-600 shadow-xs" />
          </div>
        ))}
      </div>
      {/* Left & Right hanging garlands */}
      <div className="w-full flex justify-between px-4 -mt-3">
        {[0, 1].map((side) => (
          <div key={side} className="flex flex-col items-center">
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <div
                key={k}
                className="w-3 h-3 rounded-full -mt-0.5 bg-gradient-to-br from-yellow-300 via-orange-400 to-amber-600 shadow-xs"
              />
            ))}
            <div className="w-3.5 h-3 rounded-b-full bg-amber-400 mt-0.5" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ExtraSymbolSvg({ id, color, size }: { id: string; color: string; size: number }) {
  const cls = 'w-full h-full';
  switch (id) {
    case 'ganesha': return <GaneshaEmblem color={color} className={cls} />;
    case 'om': return <OmEmblem color={color} className={cls} />;
    case 'kalash': return <KalashEmblem color={color} className={cls} />;
    case 'diya': return <DiyaEmblem color={color} className={cls} />;
    case 'crescent': return <CrescentEmblem color={color} className={cls} />;
    case 'mandala': return <MandalaWatermark color={color} className={cls} />;
    case 'baraat': return <BaraatSilhouette color={color} className={cls} />;
    case 'crest': return <FloralCrest color={color} className={cls} />;
    case 'cake': return <BirthdayCake className={cls} />;
    case 'balloons': return <BirthdayBalloons className={cls} />;
    case 'gift': return <BirthdayGift className={cls} />;
    case 'swastik':
      return (
        <svg viewBox="0 0 64 64" style={{ width: size, height: size }} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round">
          <path d="M32 10 V54 M10 32 H54 M32 10 H50 M54 32 V50 M32 54 H14 M10 32 V14" />
          <circle cx="21" cy="21" r="2.5" fill={color} stroke="none" />
          <circle cx="43" cy="21" r="2.5" fill={color} stroke="none" />
          <circle cx="43" cy="43" r="2.5" fill={color} stroke="none" />
          <circle cx="21" cy="43" r="2.5" fill={color} stroke="none" />
        </svg>
      );
    case 'lotus':
      return (
        <svg viewBox="0 0 80 56" style={{ width: size, height: size * 0.7 }} fill={color} opacity="0.9">
          <path d="M40 6 C48 20 50 32 40 46 C30 32 32 20 40 6 Z" />
          <path d="M40 46 C26 38 18 28 20 14 C30 22 36 32 40 46 Z" opacity="0.82" />
          <path d="M40 46 C54 38 62 28 60 14 C50 22 44 32 40 46 Z" opacity="0.82" />
          <path d="M40 46 C20 48 8 40 6 26 C18 30 30 38 40 46 Z" opacity="0.65" />
          <path d="M40 46 C60 48 72 40 74 26 C62 30 50 38 40 46 Z" opacity="0.65" />
        </svg>
      );
    case 'bell':
      return (
        <svg viewBox="0 0 64 64" style={{ width: size, height: size }} fill={color}>
          <path d="M32 8 C20 8 16 20 16 32 L10 44 H54 L48 32 C48 20 44 8 32 8 Z" />
          <circle cx="32" cy="50" r="5" />
        </svg>
      );
    case 'toran':
      return (
        <svg viewBox="0 0 120 30" style={{ width: size * 1.4, height: size * 0.35 }} fill={color}>
          {[10, 30, 50, 70, 90, 110].map((cx) => (
            <g key={cx}>
              <path d={`M${cx - 8} 4 Q${cx} 26 ${cx + 8} 4 Z`} />
              <circle cx={cx} cy="22" r="4" fill="#fbbf24" />
            </g>
          ))}
        </svg>
      );
    default:
      return <OmEmblem color={color} className={cls} />;
  }
}

function OverlayShapeRender({ id, color, size }: { id: string; color: string; size: number }) {
  if (id === 'line') return <div style={{ width: size * 2, height: 3, backgroundColor: color }} />;
  if (id === 'dotted') return <div style={{ width: size * 2, borderTop: `3px dotted ${color}` }} />;
  if (id === 'circle') return <div style={{ width: size, height: size, borderRadius: '9999px', border: `2px solid ${color}`, backgroundColor: `${color}22` }} />;
  if (id === 'rounded') return <div style={{ width: size * 1.6, height: size * 0.75, borderRadius: 12, border: `2px solid ${color}`, backgroundColor: `${color}22` }} />;
  if (id === 'double-frame') return <div style={{ width: size * 1.7, height: size, border: `4px double ${color}` }} />;
  if (id === 'arch') return <div style={{ width: size, height: size * 1.3, border: `2px solid ${color}`, borderRadius: '9999px 9999px 0 0', backgroundColor: `${color}15` }} />;
  if (id === 'ribbon') return <RibbonBanner text="★" bg={color} textColor="#ffffff" />;
  if (id === 'diamond') return <div style={{ width: size * 0.8, height: size * 0.8, backgroundColor: color, transform: 'rotate(45deg)' }} />;
  if (id === 'heart') {
    return (
      <svg viewBox="0 0 64 64" style={{ width: size, height: size }} fill={color}>
        <path d="M32 56 C12 42 6 30 6 20 C6 11 13 6 21 6 C26 6 30 9 32 14 C34 9 38 6 43 6 C51 6 58 11 58 20 C58 30 52 42 32 56 Z" />
      </svg>
    );
  }
  if (id === 'star') {
    return (
      <svg viewBox="0 0 64 64" style={{ width: size, height: size }} fill={color}>
        <polygon points="32,4 40,24 62,24 44,38 50,58 32,46 14,58 20,38 2,24 24,24" />
      </svg>
    );
  }
  return <div style={{ width: size * 1.4, height: size * 0.8, border: `2px solid ${color}`, backgroundColor: `${color}22` }} />;
}

interface VectorCardStudioProps {
  mode: CardStudioMode;
  initialData?: Record<string, unknown>;
  onChangeData?: (data: Record<string, unknown>, title: string) => void;
  onExport?: (summary: string) => void;
}

export function VectorCardStudio({ mode, initialData, onChangeData, onExport }: VectorCardStudioProps) {
  const [railTab, setRailTab] = useState<RailTab>('designs');
  const [designScope, setDesignScope] = useState<'all' | 'page1'>('all');
  const [activePage, setActivePage] = useState(1);
  const [showAllPages, setShowAllPages] = useState(true);
  const [cardSize, setCardSize] = useState<'5x7' | 'a4' | 'square'>('5x7');
  const [lang, setLang] = useState<'hi' | 'en'>((initialData?.lang as 'hi' | 'en') || 'hi');
  const [zoom, setZoom] = useState(95);
  const [symbolType, setSymbolType] = useState<'ganesha' | 'om' | 'kalash' | 'diya' | 'crescent'>(
    mode === 'shok' ? 'om' : 'ganesha'
  );
  const [symbolQuery, setSymbolQuery] = useState('');
  const [symbolCat, setSymbolCat] = useState('All');
  const [photo, setPhoto] = useState<string | null>(null);

  // Background customizations
  const [pageBgOverride, setPageBgOverride] = useState<Record<number, string>>({});
  const [pattern, setPattern] = useState<CardPattern>('none');
  const [bgPhoto, setBgPhoto] = useState<string | null>(null);
  const [bgPhotoOpacity, setBgPhotoOpacity] = useState(35);
  const [bgPhotoBlur, setBgPhotoBlur] = useState(0);

  // Overlay Elements (Text, Symbols, Photos, Shapes, QR codes)
  const [overlays, setOverlays] = useState<OverlayElement[]>([]);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const dragRef = useRef<{
    id: string;
    page: number;
    mode: 'move' | 'resize';
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
    startSize: number;
  } | null>(null);

  // QR Builder inputs
  const [qrInputType, setQrInputType] = useState<'location' | 'whatsapp' | 'link'>('location');
  const [qrInputVal, setQrInputVal] = useState('https://maps.google.com/?q=Udaipur+Lake+Palace');

  // Wedding 5-page state
  const [weddingThemeId, setWeddingThemeId] = useState(String(initialData?.weddingThemeId || WEDDING_THEMES[0].id));
  const [page1ThemeId, setPage1ThemeId] = useState<string | null>(null);
  const [wInvocation, setWInvocation] = useState(String(initialData?.wInvocation || '|| श्री गणेशाय नमः ||'));
  const [wHeading, setWHeading] = useState(String(initialData?.wHeading || 'शुभ विवाह'));
  const [wDate, setWDate] = useState(String(initialData?.wDate || 'सोमवार, 15 फरवरी 2027'));
  const [wGroom, setWGroom] = useState(String(initialData?.wGroom || 'अभिषेक'));
  const [wBride, setWBride] = useState(String(initialData?.wBride || 'प्रियंका'));
  const [wInviteLabel, setWInviteLabel] = useState(String(initialData?.wInviteLabel || 'स्नेह निमंत्रण...'));
  const [wHost, setWHost] = useState(String(initialData?.wHost || 'श्रीमती सुनीता एवं श्री राजेश सिंह'));
  const [wVenue, setWVenue] = useState(String(initialData?.wVenue || 'द लेक पैलेस, पिछोला झील, उदयपुर'));
  const [wPhone, setWPhone] = useState(String(initialData?.wPhone || 'मो.: 98765 43210'));

  // Page 3 Main Invitation
  const [wShloka, setWShloka] = useState('वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥');
  const [wParentsBride, setWParentsBride] = useState('(सुपुत्री श्रीमती मीना एवं श्री अशोक राठौड़)');
  const [wPanigrahan, setWPanigrahan] = useState('पाणिग्रहणः रात्रि 9 बजे • द लेक पैलेस, पिछोला झील, उदयपुर');
  const [wNivedak, setWNivedak] = useState('निवेदकः समस्त सिंह परिवार');

  // Page 4 Ceremonies
  const [ev1Title, setEv1Title] = useState('तिलक एवं हल्दी');
  const [ev1Time, setEv1Time] = useState('शनिवार, 13 फरवरी 2027\nप्रातः 10 बजे से');
  const [ev2Title, setEv2Title] = useState('मेहंदी');
  const [ev2Time, setEv2Time] = useState('शनिवार, 13 फरवरी 2027\nसायं 4 बजे से');
  const [ev3Title, setEv3Title] = useState('महिला संगीत');
  const [ev3Time, setEv3Time] = useState('रविवार, 14 फरवरी 2027\nरात्रि 7 बजे से');
  const [ev4Title, setEv4Title] = useState('बारात एवं फेरे');
  const [ev4Time, setEv4Time] = useState('सोमवार, 15 फरवरी 2027\nसायं 6 बजे से');
  const [wReception, setWReception] = useState('मंगलवार, 16 फरवरी 2027 • रात्रि 8 बजे से\nद लेक पैलेस, पिछोला झील, उदयपुर');

  // Page 5 Family & RSVP
  const [wBlessingFrom, setWBlessingFrom] = useState('स्व. श्री रामप्रसाद सिंह • स्व. श्रीमती कमला देवी');
  const [wDarshanLeft, setWDarshanLeft] = useState('श्रीमती सावित्री देवी (दादी)\nश्री महेश सिंह (ताऊ जी)\nश्री सुरेश सिंह (चाचा जी)');
  const [wDarshanRight, setWDarshanRight] = useState('श्री नरेश सिंह (फूफा जी)\nश्री दीपक सिंह (भैया)\nएवं समस्त सिंह परिवार');
  const [wBalManuhar, setWBalManuhar] = useState('"मेरे भैया की शादी में ज़रूर-ज़रूर आना"\n– अंशु, गोलू, पीहू, आरव');
  const [wRsvpContacts, setWRsvpContacts] = useState('श्री राजेश सिंह: 98765 43210  |  श्री दीपक सिंह: 91234 56789');
  const [wClosingLine, setWClosingLine] = useState('आपकी उपस्थिति ही हमारा उपहार है');

  // Shok Sandesh state
  const [shokThemeId, setShokThemeId] = useState(String(initialData?.shokThemeId || SHOK_THEMES[0].id));
  const [sHeading, setSHeading] = useState(String(initialData?.sHeading || 'शोक – संदेश'));
  const [sLine1, setSLine1] = useState(String(initialData?.sLine1 || 'अत्यन्त दुःख के साथ सूचित करना पड़ रहा है कि राजेन्द्र पटेल एवं'));
  const [sRelation, setSRelation] = useState(String(initialData?.sRelation || 'स्व. डॉ. महेश पटेल के पूजनीय पिताजी'));
  const [sDeceased, setSDeceased] = useState(String(initialData?.sDeceased || 'श्री रामनारायण जी पटेल'));
  const [sPassing, setSPassing] = useState(String(initialData?.sPassing || 'का स्वर्गवास दिनांक 8/12/2026, मंगलवार को हो गया है।'));
  const [sProgram, setSProgram] = useState(
    String(
      initialData?.sProgram ||
        'अगहन सुदी 8, गुरुवार दि. 17/12/2026 को कड़ाई चढ़ेगी एवं\nअगहन सुदी 9, शुक्रवार दि. 18/12/2026 को गंगापूजन एवं रसोई रखी गई है।'
    )
  );
  const [sFamilyLeft, setSFamilyLeft] = useState(
    String(initialData?.sFamilyLeft || 'विवेक, आकाश, कुलदीप\nरोहित, अभिषेक, मयंक, पीयूष\nएवं समस्त पटेल परिवार')
  );
  const [sFamilyRight, setSFamilyRight] = useState(
    String(initialData?.sFamilyRight || 'पं. सोहनलाल, भगवानदास, पं. नरेश पटेल\nबाबूलाल, मदनलाल, सुरेश, कल्याण पटेल\nचन्दनलाल, बनवारीलाल, गोविन्द पटेल')
  );
  const [sVenue, setSVenue] = useState(String(initialData?.sVenue || 'ग्राम – रामपुर, तह. आष्टा, जि. सीहोर (म.प्र.) · मो. 98765 43210'));

  // Birthday state
  const [bdayThemeId, setBdayThemeId] = useState(String(initialData?.bdayThemeId || BIRTHDAY_THEMES[0].id));
  const [bHeading, setBHeading] = useState(String(initialData?.bHeading || 'जन्मदिन मुबारक'));
  const [bIntro, setBIntro] = useState(String(initialData?.bIntro || 'हमारे लाडले'));
  const [bName, setBName] = useState(String(initialData?.bName || 'आरव'));
  const [bMilestone, setBMilestone] = useState(String(initialData?.bMilestone || 'का पहला जन्मदिन'));
  const [bMessage, setBMessage] = useState(String(initialData?.bMessage || 'इस ख़ुशी के मौक़े पर आप सपरिवार सादर आमंत्रित हैं।'));
  const [bDate, setBDate] = useState(String(initialData?.bDate || 'दिनांक: रविवार, 20 दिसंबर 2026'));
  const [bTime, setBTime] = useState(String(initialData?.bTime || 'समय: शाम 7 बजे से'));
  const [bVenue, setBVenue] = useState(String(initialData?.bVenue || 'स्थान: होटल सिटी पैलेस, इंदौर'));
  const [bHost, setBHost] = useState(String(initialData?.bHost || 'निवेदक: शर्मा परिवार · 98765 43210'));

  const activeWedding = WEDDING_THEMES.find((t) => t.id === weddingThemeId) || WEDDING_THEMES[0];
  const getPageTheme = (p: number) =>
    p === 1 && page1ThemeId
      ? WEDDING_THEMES.find((t) => t.id === page1ThemeId) || activeWedding
      : activeWedding;
  const activeShok = SHOK_THEMES.find((t) => t.id === shokThemeId) || SHOK_THEMES[0];
  const activeBday = BIRTHDAY_THEMES.find((t) => t.id === bdayThemeId) || BIRTHDAY_THEMES[0];

  const toggleLanguage = (next: 'hi' | 'en') => {
    setLang(next);
    if (mode === 'wedding') {
      if (next === 'en') {
        setWInvocation('|| Shri Ganeshaya Namah ||');
        setWHeading('Wedding Invitation');
        setWDate('Monday, 15 February 2027');
        setWGroom('Abhishek');
        setWBride('Priyanka');
        setWInviteLabel('Warmly Invited...');
        setWHost('Mrs. Sunita & Mr. Rajesh Singh');
        setWVenue('The Lake Palace, Pichola Lake, Udaipur');
        setWPhone('Mob.: 98765 43210');
        setWParentsBride('(Daughter of Mrs. Meena & Mr. Ashok Rathore)');
        setWPanigrahan('Wedding Rituals: 9:00 PM • The Lake Palace, Udaipur');
        setWNivedak('Hosted by: The Singh Family');
        setEv1Title('Tilak & Haldi');
        setEv2Title('Mehndi');
        setEv3Title('Sangeet Night');
        setEv4Title('Baraat & Pheras');
        setWClosingLine('Your presence is our greatest blessing');
      } else {
        setWInvocation('|| श्री गणेशाय नमः ||');
        setWHeading('शुभ विवाह');
        setWDate('सोमवार, 15 फरवरी 2027');
        setWGroom('अभिषेक');
        setWBride('प्रियंका');
        setWInviteLabel('स्नेह निमंत्रण...');
        setWHost('श्रीमती सुनीता एवं श्री राजेश सिंह');
        setWVenue('द लेक पैलेस, पिछोला झील, उदयपुर');
        setWPhone('मो.: 98765 43210');
        setWParentsBride('(सुपुत्री श्रीमती मीना एवं श्री अशोक राठौड़)');
        setWPanigrahan('पाणिग्रहणः रात्रि 9 बजे • द लेक पैलेस, पिछोला झील, उदयपुर');
        setWNivedak('निवेदकः समस्त सिंह परिवार');
        setEv1Title('तिलक एवं हल्दी');
        setEv2Title('मेहंदी');
        setEv3Title('महिला संगीत');
        setEv4Title('बारात एवं फेरे');
        setWClosingLine('आपकी उपस्थिति ही हमारा उपहार है');
      }
    } else if (mode === 'birthday') {
      if (next === 'en') {
        setBHeading('Happy Birthday');
        setBIntro('Our Little Star');
        setBName('Aarav');
        setBMilestone('turns 1');
        setBMessage('Join us for cake, fun, and dinner as we celebrate together.');
        setBDate('Date: Sunday, 20 December 2026');
        setBTime('Time: 7:00 PM onwards');
        setBVenue('Venue: Hotel City Palace, Indore');
        setBHost('Host: Sharma Family · 98765 43210');
      } else {
        setBHeading('जन्मदिन मुबारक');
        setBIntro('हमारे लाडले');
        setBName('आरव');
        setBMilestone('का पहला जन्मदिन');
        setBMessage('इस ख़ुशी के मौक़े पर आप सपरिवार सादर आमंत्रित हैं।');
        setBDate('दिनांक: रविवार, 20 दिसंबर 2026');
        setBTime('समय: शाम 7 बजे से');
        setBVenue('स्थान: होटल सिटी पैलेस, इंदौर');
        setBHost('निवेदक: शर्मा परिवार · 98765 43210');
      }
    }
  };

  useEffect(() => {
    const title =
      mode === 'wedding'
        ? `Wedding Card — ${wGroom} & ${wBride}`
        : mode === 'shok'
        ? `Shok Sandesh — ${sDeceased}`
        : `Birthday Card — ${bName}`;
    onChangeData?.(
      { mode, lang, weddingThemeId, wGroom, wBride, wDate, wHost, wVenue, wPhone, shokThemeId, sDeceased, bdayThemeId, bName },
      title
    );
  }, [mode, lang, weddingThemeId, wGroom, wBride, wDate, wHost, wVenue, wPhone, shokThemeId, sDeceased, bdayThemeId, bName, onChangeData]);

  // Overlay helpers
  const addTextOverlay = (heading: boolean) => {
    const id = `ov-${Date.now()}`;
    setOverlays((prev) => [
      ...prev,
      {
        id,
        page: mode === 'wedding' ? activePage : 1,
        kind: 'text',
        label: heading ? 'Heading' : 'Text line',
        visible: true,
        locked: false,
        x: 50,
        y: 50,
        size: heading ? 26 : 14,
        color: mode === 'wedding' ? getPageTheme(activePage).accent : '#1e293b',
        opacity: 1,
        text: heading ? (lang === 'hi' ? 'सादर आमंत्रण' : 'Warm Welcome') : (lang === 'hi' ? 'नया संदेश लिखें' : 'Edit this text'),
        bold: heading,
        font: 'serif',
      },
    ]);
    setSelectedOverlayId(id);
    setRailTab('text');
  };

  const addSymbolOverlay = (symbolId: string, label: string) => {
    const id = `ov-${Date.now()}`;
    const targetPage = mode === 'wedding' ? activePage : 1;
    const slots = [
      { x: 18, y: 15 },
      { x: 82, y: 15 },
      { x: 50, y: 11 },
      { x: 18, y: 84 },
      { x: 82, y: 84 },
      { x: 50, y: 88 },
    ];
    const pageCount = overlays.filter((o) => o.page === targetPage && o.kind === 'symbol').length;
    const slot = slots[pageCount % slots.length];
    const jitter = Math.floor(pageCount / slots.length) * 3;
    setOverlays((prev) => [
      ...prev,
      {
        id,
        page: targetPage,
        kind: 'symbol',
        label,
        visible: true,
        locked: false,
        x: Math.min(90, Math.max(10, slot.x + (slot.x > 50 ? -jitter : jitter))),
        y: Math.min(90, Math.max(10, slot.y + (slot.y > 50 ? -jitter : jitter))),
        size: 68,
        color: mode === 'wedding' ? getPageTheme(activePage).accent : '#9a7128',
        opacity: 1,
        rotation: 0,
        flipX: false,
        symbolId,
      },
    ]);
    setSelectedOverlayId(id);
  };

  const addPhotoOverlay = async (file: File) => {
    const src = await readFileAsDataUrl(file);
    const id = `ov-${Date.now()}`;
    setOverlays((prev) => [
      ...prev,
      {
        id,
        page: mode === 'wedding' ? activePage : 1,
        kind: 'photo',
        label: file.name.slice(0, 14) || 'Photo',
        visible: true,
        locked: false,
        x: 24,
        y: 44,
        size: 88,
        color: mode === 'wedding' ? getPageTheme(activePage).accent : '#ffffff',
        opacity: 1,
        photoSrc: src,
        photoShape: 'rounded',
      },
    ]);
    setSelectedOverlayId(id);
  };

  const addShapeOverlay = (shapeId: string, label: string) => {
    const id = `ov-${Date.now()}`;
    setOverlays((prev) => [
      ...prev,
      {
        id,
        page: mode === 'wedding' ? activePage : 1,
        kind: 'shape',
        label,
        visible: true,
        locked: false,
        x: 50,
        y: 50,
        size: 64,
        color: mode === 'wedding' ? getPageTheme(activePage).accent : '#7c3aed',
        opacity: 0.85,
        shapeId,
      },
    ]);
    setSelectedOverlayId(id);
  };

  const addQrOverlay = async (kind: 'location' | 'whatsapp' | 'link', rawVal: string) => {
    let payload = rawVal.trim();
    if (!payload) return;
    if (kind === 'whatsapp' && !payload.startsWith('http')) {
      const digits = payload.replace(/\D/g, '');
      payload = `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}?text=${encodeURIComponent(`Namaste! We are delighted to attend the wedding of ${wGroom} & ${wBride}.`)}`;
    }
    const qrDataUrl = await QRCode.toDataURL(payload, { width: 160, margin: 1 });
    const id = `ov-${Date.now()}`;
    setOverlays((prev) => [
      ...prev,
      {
        id,
        page: mode === 'wedding' ? activePage : 1,
        kind: 'qr',
        label: kind === 'location' ? 'Location QR' : kind === 'whatsapp' ? 'WhatsApp RSVP QR' : 'Link QR',
        visible: true,
        locked: false,
        x: 78,
        y: 78,
        size: 74,
        color: '#ffffff',
        opacity: 1,
        qrUrl: qrDataUrl,
      },
    ]);
    setSelectedOverlayId(id);
  };

  const updateOverlay = (id: string, patch: Partial<OverlayElement>) => {
    setOverlays((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  };

  const removeOverlay = (id: string) => {
    setOverlays((prev) => prev.filter((o) => o.id !== id));
    if (selectedOverlayId === id) setSelectedOverlayId(null);
  };

  const duplicateOverlay = (id: string) => {
    const src = overlays.find((o) => o.id === id);
    if (!src) return;
    const newId = `ov-${Date.now()}`;
    setOverlays((prev) => [
      ...prev,
      {
        ...src,
        id: newId,
        x: Math.min(94, src.x + 5),
        y: Math.min(94, src.y + 5),
        locked: false,
      },
    ]);
    setSelectedOverlayId(newId);
  };

  const moveOverlayLayer = (id: string, dir: 'up' | 'down') => {
    setOverlays((prev) => {
      const idx = prev.findIndex((o) => o.id === id);
      if (idx < 0) return prev;
      const target = dir === 'up' ? idx + 1 : idx - 1;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const cardEl = cardRefs.current[drag.page];
      if (!cardEl) return;
      const rect = cardEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      if (drag.mode === 'move') {
        const dxPct = ((e.clientX - drag.startClientX) / rect.width) * 100;
        const dyPct = ((e.clientY - drag.startClientY) / rect.height) * 100;
        const nextX = Math.round(Math.min(98, Math.max(2, drag.startX + dxPct)) * 10) / 10;
        const nextY = Math.round(Math.min(98, Math.max(2, drag.startY + dyPct)) * 10) / 10;
        setOverlays((prev) =>
          prev.map((o) => (o.id === drag.id ? { ...o, x: nextX, y: nextY } : o)),
        );
      } else {
        const scale = Math.max(0.4, zoom / 100);
        const deltaPx = Math.max(e.clientX - drag.startClientX, e.clientY - drag.startClientY) / scale;
        const nextSize = Math.round(Math.min(320, Math.max(16, drag.startSize + deltaPx * 1.6)));
        setOverlays((prev) =>
          prev.map((o) => (o.id === drag.id ? { ...o, size: nextSize } : o)),
        );
      }
    };

    const handleUp = () => {
      dragRef.current = null;
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [zoom]);

  const beginOverlayDrag = (
    e: React.PointerEvent,
    overlay: OverlayElement,
    dragMode: 'move' | 'resize',
  ) => {
    e.stopPropagation();
    if (overlay.locked) return;
    e.preventDefault();
    setSelectedOverlayId(overlay.id);
    if (mode === 'wedding') setActivePage(overlay.page);
    dragRef.current = {
      id: overlay.id,
      page: overlay.page,
      mode: dragMode,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startX: overlay.x,
      startY: overlay.y,
      startSize: overlay.size,
    };
  };

  const filteredSymbols = useMemo(() => {
    const q = symbolQuery.trim().toLowerCase();
    return SYMBOL_LIBRARY.filter((s) => {
      if (symbolCat !== 'All' && s.cat !== symbolCat) return false;
      if (!q) return true;
      return s.label.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.cat.toLowerCase().includes(q);
    });
  }, [symbolCat, symbolQuery]);

  const patternCss = (p: CardPattern, accent: string): React.CSSProperties => {
    const c = `${accent}30`;
    switch (p) {
      case 'dots':
        return { backgroundImage: `radial-gradient(${c} 1.5px, transparent 1.5px)`, backgroundSize: '18px 18px' };
      case 'grid':
        return { backgroundImage: `linear-gradient(${c} 1px, transparent 1px), linear-gradient(90deg, ${c} 1px, transparent 1px)`, backgroundSize: '26px 26px' };
      case 'diamond':
        return { backgroundImage: `repeating-linear-gradient(45deg, ${c} 0, ${c} 1px, transparent 1px, transparent 16px), repeating-linear-gradient(-45deg, ${c} 0, ${c} 1px, transparent 1px, transparent 16px)` };
      case 'rings':
        return { backgroundImage: `repeating-radial-gradient(circle at 50% 50%, transparent 0, transparent 22px, ${c} 23px)` };
      case 'floral':
        return { backgroundImage: `radial-gradient(circle at 12px 12px, ${c} 4px, transparent 5px), radial-gradient(circle at 32px 32px, ${c} 3px, transparent 4px)`, backgroundSize: '44px 44px' };
      default:
        return {};
    }
  };

  const renderEmblem = (color: string, cls = 'w-14 h-14') => {
    if (symbolType === 'om') return <OmEmblem color={color} className={cls} />;
    if (symbolType === 'kalash') return <KalashEmblem color={color} className={cls} />;
    if (symbolType === 'diya') return <DiyaEmblem color={color} className={cls} />;
    if (symbolType === 'crescent') return <CrescentEmblem color={color} className={cls} />;
    return <GaneshaEmblem color={color} className={cls} />;
  };

  const selectedOverlay = overlays.find((o) => o.id === selectedOverlayId) || null;
  const aspectClass =
    cardSize === 'a4'
      ? 'max-w-[510px] aspect-[210/297]'
      : cardSize === 'square'
      ? 'max-w-[490px] aspect-square'
      : 'max-w-[490px] aspect-[5/7]';

  const renderOverlaysOnPage = (pageNum: number) =>
    overlays
      .filter((o) => o.page === pageNum && o.visible)
      .map((o) => {
        const isSelected = selectedOverlayId === o.id;
        const rot = o.rotation || 0;
        const scaleX = o.flipX ? -1 : 1;
        const photoFrame =
          o.kind === 'photo'
            ? getFrameWrapperStyle(o.photoShape || 'rounded', o.size, 3, o.color || '#ffffff')
            : null;
        return (
          <div
            key={o.id}
            onPointerDown={(e) => beginOverlayDrag(e, o, 'move')}
            onClick={(e) => {
              e.stopPropagation();
              if (!o.locked) setSelectedOverlayId(o.id);
            }}
            className={`absolute z-30 select-none touch-none ${
              o.locked ? 'cursor-default' : 'cursor-move'
            } ${isSelected ? 'ring-2 ring-orange-500 ring-offset-2 ring-offset-transparent rounded-md' : 'hover:ring-1 hover:ring-violet-400/70 rounded-md'}`}
            style={{
              left: `${o.x}%`,
              top: `${o.y}%`,
              transform: `translate(-50%, -50%) rotate(${rot}deg) scaleX(${scaleX})`,
              opacity: o.opacity,
            }}
            title={o.locked ? `${o.label} (Locked)` : `Drag to move ${o.label}`}
          >
            {o.kind === 'text' && (
              <div
                className={`whitespace-nowrap drop-shadow pointer-events-none px-1 ${o.font === 'serif' ? 'font-serif' : ''}`}
                style={{ color: o.color, fontSize: `${o.size}px`, fontWeight: o.bold ? 800 : 500 }}
              >
                {o.text}
              </div>
            )}
            {o.kind === 'symbol' && o.symbolId && (
              <div
                style={{ width: o.size, height: o.size }}
                className="flex items-center justify-center pointer-events-none"
              >
                <ExtraSymbolSvg id={o.symbolId} color={o.color} size={o.size} />
              </div>
            )}
            {o.kind === 'photo' && o.photoSrc && photoFrame && (
              <div style={photoFrame.outer} className="pointer-events-none">
                <img
                  src={o.photoSrc}
                  alt={o.label}
                  draggable={false}
                  className="w-full h-full object-cover pointer-events-none"
                  style={photoFrame.inner}
                />
              </div>
            )}
            {o.kind === 'shape' && o.shapeId && (
              <div className="pointer-events-none flex items-center justify-center">
                <OverlayShapeRender id={o.shapeId} color={o.color} size={o.size} />
              </div>
            )}
            {o.kind === 'qr' && o.qrUrl && (
              <div className="bg-white p-1.5 rounded-lg shadow-xl text-center pointer-events-none">
                <img src={o.qrUrl} alt={o.label} draggable={false} style={{ width: o.size, height: o.size }} />
                <div className="text-[8px] font-bold text-slate-800 mt-0.5 leading-none">{o.label}</div>
              </div>
            )}

            {/* Direct corner resize handle for free-hand scaling */}
            {isSelected && !o.locked && (
              <button
                type="button"
                aria-label={`Resize ${o.label}`}
                onPointerDown={(e) => beginOverlayDrag(e, o, 'resize')}
                onClick={(e) => e.stopPropagation()}
                className="no-print absolute -bottom-2.5 -right-2.5 w-5 h-5 rounded-full bg-orange-500 hover:bg-orange-600 border-2 border-white shadow-md cursor-nwse-resize touch-none flex items-center justify-center z-40"
                title="Drag corner to resize"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
              </button>
            )}
          </div>
        );
      });

  const renderWeddingPageFrame = (pageNum: number, children: React.ReactNode) => {
    const theme = getPageTheme(pageNum);
    const bgStyle = pageBgOverride[pageNum] || theme.bgGradient;
    const isActive = activePage === pageNum;

    return (
      <div key={pageNum} className="w-full flex flex-col items-center space-y-2 break-after-page">
        {/* Page Header Bar matching screenshots */}
        <div className="no-print w-full max-w-[490px] flex items-center justify-between text-xs px-1">
          <button
            type="button"
            onClick={() => setActivePage(pageNum)}
            className={`font-bold cursor-pointer ${isActive ? 'text-violet-700 dark:text-violet-400' : 'text-slate-500'}`}
          >
            Page {pageNum} <span className="font-normal text-slate-400">— {PAGE_LABELS[pageNum - 1]}</span>
          </button>
          <div className="flex items-center gap-1.5 text-slate-400">
            <button type="button" onClick={() => setActivePage(Math.max(1, pageNum - 1))} className="p-1 hover:text-violet-700 cursor-pointer" aria-label="Previous page">
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={() => setActivePage(Math.min(5, pageNum + 1))} className="p-1 hover:text-violet-700 cursor-pointer" aria-label="Next page">
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={() => { setActivePage(pageNum); setRailTab('layers'); }} className="p-1 hover:text-violet-700 cursor-pointer" aria-label="Page layers">
              <Layers className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={() => { setActivePage(pageNum); setRailTab('background'); }} className="p-1 hover:text-violet-700 cursor-pointer" aria-label="Page background">
              <Palette className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* The Card Page */}
        <div
          ref={(el) => {
            cardRefs.current[pageNum] = el;
          }}
          onClick={() => {
            setActivePage(pageNum);
            setSelectedOverlayId(null);
          }}
          className={`relative w-full ${aspectClass} rounded-sm shadow-2xl overflow-hidden flex flex-col justify-between p-7 sm:p-9 transition-all ${
            isActive ? 'ring-2 ring-violet-500' : ''
          }`}
          style={{ background: bgStyle, color: theme.text }}
        >
          {/* Optional Background Photo */}
          {bgPhoto && (
            <img
              src={bgPhoto}
              alt=""
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              style={{ opacity: bgPhotoOpacity / 100, filter: `blur(${bgPhotoBlur}px)` }}
            />
          )}

          {/* Optional SVG Pattern */}
          {pattern !== 'none' && (
            <div className="absolute inset-0 pointer-events-none" style={patternCss(pattern, theme.accent)} />
          )}

          {/* Double Ornate Frame & 4 Corners (skip full corner frame on page 2 arch style) */}
          {pageNum !== 2 && (
            <>
              <div className="absolute inset-3 border-2 pointer-events-none" style={{ borderColor: theme.accent }} />
              <div className="absolute inset-4.5 border pointer-events-none opacity-70" style={{ borderColor: theme.accent }} />
              <OrnateCorner color={theme.accent} className="absolute top-3 left-3 w-14 h-14 pointer-events-none" />
              <OrnateCorner color={theme.accent} className="absolute top-3 right-3 w-14 h-14 rotate-90 pointer-events-none" />
              <OrnateCorner color={theme.accent} className="absolute bottom-3 right-3 w-14 h-14 rotate-180 pointer-events-none" />
              <OrnateCorner color={theme.accent} className="absolute bottom-3 left-3 w-14 h-14 -rotate-90 pointer-events-none" />
            </>
          )}

          {children}

          {/* User-Added Overlay Elements */}
          {renderOverlaysOnPage(pageNum)}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {/* TOP CANVA-STYLE ACTION TOOLBAR (Matching screenshots) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-3.5 py-2 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setRailTab('background')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <span
              className="w-4 h-4 rounded-full border border-slate-300"
              style={{ backgroundColor: mode === 'wedding' ? getPageTheme(activePage).bg : mode === 'shok' ? activeShok.bg : activeBday.bg }}
            />
            <span>Page colour</span>
          </button>
          <span className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-0.5 hidden sm:inline-block" />
          <button type="button" onClick={() => addTextOverlay(true)} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg hover:bg-violet-50 dark:hover:bg-slate-800 cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Heading
          </button>
          <button type="button" onClick={() => addTextOverlay(false)} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg hover:bg-violet-50 dark:hover:bg-slate-800 cursor-pointer">
            <Type className="w-3.5 h-3.5" /> Text
          </button>
          <button type="button" onClick={() => setRailTab('photos')} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg hover:bg-violet-50 dark:hover:bg-slate-800 cursor-pointer">
            <ImageIcon className="w-3.5 h-3.5" /> Photo
          </button>
          <button type="button" onClick={() => setRailTab('symbols')} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg hover:bg-violet-50 dark:hover:bg-slate-800 cursor-pointer">
            <Sparkles className="w-3.5 h-3.5" /> Symbol
          </button>
          <button type="button" onClick={() => setRailTab('shapes')} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg hover:bg-violet-50 dark:hover:bg-slate-800 cursor-pointer">
            <Shapes className="w-3.5 h-3.5" /> Shape
          </button>
          <button type="button" onClick={() => setRailTab('shapes')} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg hover:bg-violet-50 dark:hover:bg-slate-800 cursor-pointer">
            <QrCode className="w-3.5 h-3.5" /> QR
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-0.5 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => toggleLanguage('hi')}
              className={`px-2.5 py-1 text-xs font-bold rounded-md cursor-pointer ${
                lang === 'hi' ? 'bg-violet-700 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              हिंदी
            </button>
            <button
              type="button"
              onClick={() => toggleLanguage('en')}
              className={`px-2.5 py-1 text-xs font-bold rounded-md cursor-pointer ${
                lang === 'en' ? 'bg-violet-700 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              English
            </button>
          </div>

          <select
            value={cardSize}
            onChange={(e) => setCardSize(e.target.value as '5x7' | 'a4' | 'square')}
            className="px-2 py-1 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950"
          >
            <option value="5x7">5 × 7 inch</option>
            <option value="a4">A4 Portrait</option>
            <option value="square">Square 1:1</option>
          </select>

          <button
            type="button"
            onClick={() => {
              window.print();
              onExport?.(`Printed ${mode} card`);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs sm:text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl cursor-pointer shadow-xs"
          >
            <Printer className="w-4 h-4" />
            Download / Print
          </button>
        </div>
      </div>

      {/* MAIN STUDIO: LEFT ICON RAIL + DRAWER | RIGHT MULTI-PAGE CANVAS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT SIDEBAR: Vertical Icon Rail + Contextual Drawer */}
        <div className="lg:col-span-4 no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex min-h-[640px] max-h-[78vh] sticky top-20">
          {/* Vertical Icon Rail */}
          <div className="w-[66px] bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col items-center py-3 gap-1.5 shrink-0">
            {([
              ['designs', 'Designs', LayoutGrid],
              ['text', 'Text', Type],
              ['symbols', 'Symbols', Sparkles],
              ['photos', 'Photos', ImageIcon],
              ['background', 'BG', Palette],
              ['shapes', 'Shapes', Shapes],
              ['layers', 'Layers', Layers],
            ] as const).map(([id, label, Icon]) => {
              const active = railTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setRailTab(id)}
                  className={`w-13 py-2 rounded-xl flex flex-col items-center gap-1 text-[10px] font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-violet-700 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Drawer Content */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
            {/* DESIGNS TAB */}
            {railTab === 'designs' && mode === 'wedding' && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                    Designs <span className="font-normal text-slate-400">{WEDDING_THEMES.length}</span>
                  </span>
                </div>
                <div className="grid grid-cols-2 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setDesignScope('all')}
                    className={`py-1.5 rounded-lg cursor-pointer ${designScope === 'all' ? 'bg-white dark:bg-slate-900 text-violet-700 shadow-xs' : 'text-slate-500'}`}
                  >
                    Whole card
                  </button>
                  <button
                    type="button"
                    onClick={() => setDesignScope('page1')}
                    className={`py-1.5 rounded-lg cursor-pointer ${designScope === 'page1' ? 'bg-white dark:bg-slate-900 text-violet-700 shadow-xs' : 'text-slate-500'}`}
                  >
                    Only page 1
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {WEDDING_THEMES.map((t) => {
                    const selected = designScope === 'page1' ? page1ThemeId === t.id : weddingThemeId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          if (designScope === 'page1') {
                            setPage1ThemeId(t.id);
                          } else {
                            setWeddingThemeId(t.id);
                            setPage1ThemeId(null);
                            setPageBgOverride({});
                          }
                        }}
                        className={`text-left rounded-xl p-1.5 border-2 transition-all cursor-pointer ${
                          selected ? 'border-violet-600 bg-violet-50/50 dark:bg-violet-950/30 shadow-xs' : 'border-slate-200 dark:border-slate-800 hover:border-violet-300'
                        }`}
                      >
                        <div
                          className="relative aspect-[5/7] rounded-lg overflow-hidden p-2 flex flex-col items-center justify-center text-center"
                          style={{ background: t.bgGradient }}
                        >
                          <div className="absolute inset-1.5 border rounded" style={{ borderColor: t.accent }} />
                          <div className="w-5 h-5 mb-1">
                            <GaneshaEmblem color={t.accent} className="w-full h-full" />
                          </div>
                          <div className="text-[8px] font-bold" style={{ color: t.accent }}>शुभ विवाह</div>
                          <div className="w-10 h-0.5 my-1 rounded" style={{ backgroundColor: t.ribbonBg }} />
                          <div className="text-[7px] font-semibold" style={{ color: t.text }}>अभिषेक · प्रियंका</div>
                          {selected && (
                            <span className="absolute bottom-1 px-1.5 py-0.5 text-[7px] font-bold text-white bg-violet-700 rounded">
                              In use
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 mt-1 truncate">{t.name}</div>
                        <div className="text-[9px] text-slate-400">5 पेज · tall</div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {railTab === 'designs' && mode === 'shok' && (
              <div className="grid grid-cols-2 gap-2.5">
                {SHOK_THEMES.map((t) => {
                  const selected = t.id === shokThemeId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setShokThemeId(t.id);
                        setSHeading(t.defaultHeading);
                        if (t.layout === 'crescent') setSymbolType('crescent');
                        else if (symbolType === 'crescent') setSymbolType('om');
                      }}
                      className={`text-left rounded-xl p-1.5 border-2 cursor-pointer ${
                        selected ? 'border-violet-600 bg-violet-50/40' : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="aspect-[7/5] rounded-lg p-2 flex flex-col justify-between border-2" style={{ backgroundColor: t.bg, borderColor: t.border }}>
                        <div className="text-[7px] font-bold text-center border px-1" style={{ color: t.accent, borderColor: t.border }}>
                          {t.defaultHeading.slice(0, 12)}
                        </div>
                        <div className="space-y-1">
                          <div className="h-1 bg-slate-300 rounded w-full" />
                          <div className="h-1 bg-slate-200 rounded w-4/5 mx-auto" />
                        </div>
                      </div>
                      <div className="text-[11px] font-bold mt-1 truncate">{t.name}</div>
                    </button>
                  );
                })}
              </div>
            )}

            {railTab === 'designs' && mode === 'birthday' && (
              <div className="grid grid-cols-2 gap-2.5">
                {BIRTHDAY_THEMES.map((t) => {
                  const selected = t.id === bdayThemeId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setBdayThemeId(t.id)}
                      className={`text-left rounded-xl p-1.5 border-2 cursor-pointer ${
                        selected ? 'border-violet-600 bg-violet-50/40' : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="aspect-[5/7] rounded-lg p-2 flex flex-col items-center justify-between text-center" style={{ background: t.bgGradient }}>
                        <div className="text-[7px] font-bold" style={{ color: t.accent }}>{bHeading.slice(0, 14)}</div>
                        <div className="w-8 h-8 rounded-full border-2 border-dashed bg-white/80" style={{ borderColor: t.accent }} />
                        <div className="text-[8px] font-bold" style={{ color: t.text }}>{bName}</div>
                      </div>
                      <div className="text-[11px] font-bold mt-1 truncate">{t.name}</div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* TEXT TAB */}
            {railTab === 'text' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-1.5">
                  <button type="button" onClick={() => addTextOverlay(true)} className="py-2 text-xs font-bold bg-violet-700 hover:bg-violet-800 text-white rounded-xl cursor-pointer">
                    + Add Heading
                  </button>
                  <button type="button" onClick={() => addTextOverlay(false)} className="py-2 text-xs font-bold border border-violet-300 text-violet-700 hover:bg-violet-50 rounded-xl cursor-pointer">
                    + Add Body Text
                  </button>
                </div>

                {/* Selected overlay text editor */}
                {selectedOverlay && selectedOverlay.kind === 'text' && (
                  <div className="p-2.5 rounded-xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-violet-800 dark:text-violet-300">
                      <span>Selected Added Text</span>
                      <button type="button" onClick={() => removeOverlay(selectedOverlay.id)} className="text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                    <input value={selectedOverlay.text || ''} onChange={(e) => updateOverlay(selectedOverlay.id, { text: e.target.value })} className={INPUT_CLASS} />
                    <div className="flex items-center gap-2">
                      <input type="color" value={selectedOverlay.color} onChange={(e) => updateOverlay(selectedOverlay.id, { color: e.target.value })} className="w-7 h-7 rounded cursor-pointer" />
                      <button type="button" onClick={() => updateOverlay(selectedOverlay.id, { bold: !selectedOverlay.bold })} className={`px-2 py-1 text-xs rounded border font-bold cursor-pointer ${selectedOverlay.bold ? 'bg-violet-700 text-white' : ''}`}>B</button>
                      <button type="button" onClick={() => updateOverlay(selectedOverlay.id, { font: selectedOverlay.font === 'serif' ? 'sans' : 'serif' })} className="px-2 py-1 text-xs rounded border cursor-pointer">{selectedOverlay.font === 'serif' ? 'Serif' : 'Sans'}</button>
                      <input type="range" min={10} max={44} value={selectedOverlay.size} onChange={(e) => updateOverlay(selectedOverlay.id, { size: Number(e.target.value) })} className="flex-1 accent-violet-700" />
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <label>X <input type="range" min={8} max={92} value={selectedOverlay.x} onChange={(e) => updateOverlay(selectedOverlay.id, { x: Number(e.target.value) })} className="w-full accent-violet-700" /></label>
                      <label>Y <input type="range" min={6} max={94} value={selectedOverlay.y} onChange={(e) => updateOverlay(selectedOverlay.id, { y: Number(e.target.value) })} className="w-full accent-violet-700" /></label>
                    </div>
                  </div>
                )}

                {mode === 'wedding' && (
                  <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] font-bold text-slate-800 dark:text-white">
                      Editing Page {activePage} ({PAGE_LABELS[activePage - 1]})
                    </div>
                    {(activePage === 1 || activePage === 2) && (
                      <>
                        <div><label className={LABEL_CLASS}>Invocation</label><input value={wInvocation} onChange={(e) => setWInvocation(e.target.value)} className={INPUT_CLASS} /></div>
                        <div><label className={LABEL_CLASS}>Main Heading</label><input value={wHeading} onChange={(e) => setWHeading(e.target.value)} className={INPUT_CLASS} /></div>
                        <div><label className={LABEL_CLASS}>Date Ribbon</label><input value={wDate} onChange={(e) => setWDate(e.target.value)} className={INPUT_CLASS} /></div>
                        <div className="grid grid-cols-2 gap-2">
                          <div><label className={LABEL_CLASS}>Groom</label><input value={wGroom} onChange={(e) => setWGroom(e.target.value)} className={INPUT_CLASS} /></div>
                          <div><label className={LABEL_CLASS}>Bride</label><input value={wBride} onChange={(e) => setWBride(e.target.value)} className={INPUT_CLASS} /></div>
                        </div>
                        <div><label className={LABEL_CLASS}>Invite Label</label><input value={wInviteLabel} onChange={(e) => setWInviteLabel(e.target.value)} className={INPUT_CLASS} /></div>
                        <div><label className={LABEL_CLASS}>Host (प्रेषक)</label><input value={wHost} onChange={(e) => setWHost(e.target.value)} className={INPUT_CLASS} /></div>
                        <div><label className={LABEL_CLASS}>Venue</label><input value={wVenue} onChange={(e) => setWVenue(e.target.value)} className={INPUT_CLASS} /></div>
                        <div><label className={LABEL_CLASS}>Phone</label><input value={wPhone} onChange={(e) => setWPhone(e.target.value)} className={INPUT_CLASS} /></div>
                      </>
                    )}
                    {activePage === 3 && (
                      <>
                        <div><label className={LABEL_CLASS}>Shloka</label><textarea rows={2} value={wShloka} onChange={(e) => setWShloka(e.target.value)} className={INPUT_CLASS} /></div>
                        <div><label className={LABEL_CLASS}>Bride Parents Line</label><input value={wParentsBride} onChange={(e) => setWParentsBride(e.target.value)} className={INPUT_CLASS} /></div>
                        <div><label className={LABEL_CLASS}>Panigrahan Time &amp; Venue</label><input value={wPanigrahan} onChange={(e) => setWPanigrahan(e.target.value)} className={INPUT_CLASS} /></div>
                        <div><label className={LABEL_CLASS}>Nivedak</label><input value={wNivedak} onChange={(e) => setWNivedak(e.target.value)} className={INPUT_CLASS} /></div>
                      </>
                    )}
                    {activePage === 4 && (
                      <>
                        <div className="grid grid-cols-2 gap-2">
                          <div><label className={LABEL_CLASS}>Event 1</label><input value={ev1Title} onChange={(e) => setEv1Title(e.target.value)} className={INPUT_CLASS} /></div>
                          <div><label className={LABEL_CLASS}>Date/Time</label><input value={ev1Time} onChange={(e) => setEv1Time(e.target.value)} className={INPUT_CLASS} /></div>
                          <div><label className={LABEL_CLASS}>Event 2</label><input value={ev2Title} onChange={(e) => setEv2Title(e.target.value)} className={INPUT_CLASS} /></div>
                          <div><label className={LABEL_CLASS}>Date/Time</label><input value={ev2Time} onChange={(e) => setEv2Time(e.target.value)} className={INPUT_CLASS} /></div>
                          <div><label className={LABEL_CLASS}>Event 3</label><input value={ev3Title} onChange={(e) => setEv3Title(e.target.value)} className={INPUT_CLASS} /></div>
                          <div><label className={LABEL_CLASS}>Date/Time</label><input value={ev3Time} onChange={(e) => setEv3Time(e.target.value)} className={INPUT_CLASS} /></div>
                          <div><label className={LABEL_CLASS}>Event 4</label><input value={ev4Title} onChange={(e) => setEv4Title(e.target.value)} className={INPUT_CLASS} /></div>
                          <div><label className={LABEL_CLASS}>Date/Time</label><input value={ev4Time} onChange={(e) => setEv4Time(e.target.value)} className={INPUT_CLASS} /></div>
                        </div>
                        <div><label className={LABEL_CLASS}>Reception (आशीर्वाद समारोह)</label><textarea rows={2} value={wReception} onChange={(e) => setWReception(e.target.value)} className={INPUT_CLASS} /></div>
                      </>
                    )}
                    {activePage === 5 && (
                      <>
                        <div><label className={LABEL_CLASS}>स्वर्ग से आशीर्वाद</label><input value={wBlessingFrom} onChange={(e) => setWBlessingFrom(e.target.value)} className={INPUT_CLASS} /></div>
                        <div><label className={LABEL_CLASS}>दर्शनाभिलाषी (Left)</label><textarea rows={3} value={wDarshanLeft} onChange={(e) => setWDarshanLeft(e.target.value)} className={INPUT_CLASS} /></div>
                        <div><label className={LABEL_CLASS}>दर्शनाभिलाषी (Right)</label><textarea rows={3} value={wDarshanRight} onChange={(e) => setWDarshanRight(e.target.value)} className={INPUT_CLASS} /></div>
                        <div><label className={LABEL_CLASS}>बाल मनुहार</label><textarea rows={2} value={wBalManuhar} onChange={(e) => setWBalManuhar(e.target.value)} className={INPUT_CLASS} /></div>
                        <div><label className={LABEL_CLASS}>सम्पर्क (RSVP Phones)</label><input value={wRsvpContacts} onChange={(e) => setWRsvpContacts(e.target.value)} className={INPUT_CLASS} /></div>
                        <div><label className={LABEL_CLASS}>Closing Line</label><input value={wClosingLine} onChange={(e) => setWClosingLine(e.target.value)} className={INPUT_CLASS} /></div>
                      </>
                    )}
                  </div>
                )}

                {mode === 'shok' && (
                  <div className="space-y-2 pt-2 border-t">
                    <div><label className={LABEL_CLASS}>Heading</label><input value={sHeading} onChange={(e) => setSHeading(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Opening Line</label><input value={sLine1} onChange={(e) => setSLine1(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Relation</label><input value={sRelation} onChange={(e) => setSRelation(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Deceased Name</label><input value={sDeceased} onChange={(e) => setSDeceased(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Date of Passing</label><input value={sPassing} onChange={(e) => setSPassing(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Programme</label><textarea rows={3} value={sProgram} onChange={(e) => setSProgram(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Left Family</label><textarea rows={2} value={sFamilyLeft} onChange={(e) => setSFamilyLeft(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Right Family</label><textarea rows={2} value={sFamilyRight} onChange={(e) => setSFamilyRight(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Venue &amp; Phone</label><input value={sVenue} onChange={(e) => setSVenue(e.target.value)} className={INPUT_CLASS} /></div>
                  </div>
                )}

                {mode === 'birthday' && (
                  <div className="space-y-2 pt-2 border-t">
                    <div><label className={LABEL_CLASS}>Heading</label><input value={bHeading} onChange={(e) => setBHeading(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Intro</label><input value={bIntro} onChange={(e) => setBIntro(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Name</label><input value={bName} onChange={(e) => setBName(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Milestone</label><input value={bMilestone} onChange={(e) => setBMilestone(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Message</label><textarea rows={2} value={bMessage} onChange={(e) => setBMessage(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Date</label><input value={bDate} onChange={(e) => setBDate(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Time</label><input value={bTime} onChange={(e) => setBTime(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Venue</label><input value={bVenue} onChange={(e) => setBVenue(e.target.value)} className={INPUT_CLASS} /></div>
                    <div><label className={LABEL_CLASS}>Host</label><input value={bHost} onChange={(e) => setBHost(e.target.value)} className={INPUT_CLASS} /></div>
                  </div>
                )}
              </div>
            )}

            {/* SYMBOLS TAB (Matching screenshot!) */}
            {railTab === 'symbols' && (
              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Symbols &amp; pictures <span className="block text-[10px] font-normal text-slate-400">Click to put on Page {activePage}</span>
                </div>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={symbolQuery}
                    onChange={(e) => setSymbolQuery(e.target.value)}
                    placeholder="Search – Ganesh, diya, kalash, cake..."
                    className="w-full pl-8 pr-2.5 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  {['All', 'Shubh', 'Borders', 'Wedding', 'Flowers', 'Birthday'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSymbolCat(cat)}
                      className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border cursor-pointer ${
                        symbolCat === cat ? 'bg-violet-700 text-white border-violet-700' : 'border-slate-200 dark:border-slate-700 text-slate-600'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                {selectedOverlay && selectedOverlay.kind === 'symbol' && (
                  <div className="p-2.5 rounded-xl bg-orange-50/80 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 space-y-2 text-[10px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-orange-900 dark:text-orange-200 truncate">
                        Selected: {selectedOverlay.label}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => duplicateOverlay(selectedOverlay.id)}
                          className="p-1 rounded hover:bg-orange-100 text-orange-700 cursor-pointer"
                          title="Duplicate"
                        >
                          <CopyPlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeOverlay(selectedOverlay.id)}
                          className="p-1 rounded hover:bg-rose-100 text-rose-600 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-[10px] text-orange-700 dark:text-orange-300 flex items-center gap-1">
                      <Move className="w-3 h-3 shrink-0" /> Drag anywhere on card or pull orange corner dot
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <label>
                        Size ({selectedOverlay.size}px)
                        <input
                          type="range"
                          min={16}
                          max={320}
                          value={selectedOverlay.size}
                          onChange={(e) => updateOverlay(selectedOverlay.id, { size: Number(e.target.value) })}
                          className="w-full accent-orange-500"
                        />
                      </label>
                      <label>
                        Rotate ({selectedOverlay.rotation || 0}°)
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          value={selectedOverlay.rotation || 0}
                          onChange={(e) => updateOverlay(selectedOverlay.id, { rotation: Number(e.target.value) })}
                          className="w-full accent-orange-500"
                        />
                      </label>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-1.5">
                        Color
                        <input
                          type="color"
                          value={selectedOverlay.color}
                          onChange={(e) => updateOverlay(selectedOverlay.id, { color: e.target.value })}
                          className="w-6 h-5 rounded border border-slate-300 cursor-pointer"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => updateOverlay(selectedOverlay.id, { flipX: !selectedOverlay.flipX })}
                        className="px-2 py-0.5 rounded border border-orange-300 bg-white dark:bg-slate-900 text-orange-800 dark:text-orange-200 font-semibold cursor-pointer inline-flex items-center gap-1"
                      >
                        <FlipHorizontal2 className="w-3 h-3" /> Flip
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  {filteredSymbols.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => addSymbolOverlay(s.id, s.label)}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-violet-500 hover:bg-violet-50/40 flex flex-col items-center gap-1 cursor-pointer"
                    >
                      <div className="w-10 h-10 flex items-center justify-center">
                        <ExtraSymbolSvg id={s.id} color="#9a7128" size={34} />
                      </div>
                      <span className="text-[10px] font-medium truncate w-full text-center">{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* PHOTOS TAB */}
            {railTab === 'photos' && (
              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-900 dark:text-white">Add Photo to Page {activePage}</div>
                <label className="flex flex-col items-center justify-center gap-2 py-6 border-2 border-dashed border-violet-300 dark:border-violet-800 rounded-2xl text-xs font-semibold text-violet-700 dark:text-violet-300 cursor-pointer hover:bg-violet-50/50">
                  <Upload className="w-6 h-6" />
                  <span>Upload Couple / Family Photo</span>
                  <span className="text-[10px] text-slate-400 font-normal">Adds movable photo on Page {activePage}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        if (mode !== 'wedding') setPhoto(await readFileAsDataUrl(f));
                        else await addPhotoOverlay(f);
                      }
                    }}
                    className="hidden"
                  />
                </label>

                {selectedOverlay && selectedOverlay.kind === 'photo' && (
                  <div className="p-3 rounded-xl bg-violet-50/60 dark:bg-violet-950/30 border border-violet-200 space-y-2.5 text-[11px]">
                    <div className="font-bold flex justify-between">
                      <span>Selected Photo Frame</span>
                      <button type="button" onClick={() => removeOverlay(selectedOverlay.id)} className="text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {POSTER_FRAME_SHAPES.map((sh) => (
                        <button
                          key={sh.id}
                          type="button"
                          onClick={() => updateOverlay(selectedOverlay.id, { photoShape: sh.id })}
                          className={`p-1.5 rounded-lg border flex flex-col items-center gap-1 text-[10px] font-semibold cursor-pointer ${
                            (selectedOverlay.photoShape || 'rounded') === sh.id
                              ? 'bg-violet-700 text-white border-violet-700'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <span
                            className={`w-6 h-6 block ${
                              (selectedOverlay.photoShape || 'rounded') === sh.id ? 'bg-white/90' : 'bg-violet-500/70'
                            }`}
                            style={sh.previewStyle}
                          />
                          <span>{sh.label}</span>
                        </button>
                      ))}
                    </div>
                    <label className="block">Size ({selectedOverlay.size}px) <input type="range" min={48} max={280} value={selectedOverlay.size} onChange={(e) => updateOverlay(selectedOverlay.id, { size: Number(e.target.value) })} className="w-full accent-violet-700" /></label>
                    <label className="block">Rotate ({selectedOverlay.rotation || 0}°) <input type="range" min={-180} max={180} value={selectedOverlay.rotation || 0} onChange={(e) => updateOverlay(selectedOverlay.id, { rotation: Number(e.target.value) })} className="w-full accent-violet-700" /></label>
                    <div className="grid grid-cols-2 gap-2">
                      <label>X <input type="range" min={5} max={95} value={selectedOverlay.x} onChange={(e) => updateOverlay(selectedOverlay.id, { x: Number(e.target.value) })} className="w-full accent-violet-700" /></label>
                      <label>Y <input type="range" min={5} max={95} value={selectedOverlay.y} onChange={(e) => updateOverlay(selectedOverlay.id, { y: Number(e.target.value) })} className="w-full accent-violet-700" /></label>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* BACKGROUND TAB (Matching screenshot!) */}
            {railTab === 'background' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">Two Colours / Solid</div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {['#4b0816', '#fdf2f0', '#fbf6ec', '#083a2b', '#0d1b3e', '#4c1d95', '#b45309', '#7d1249', '#0c4a52', '#ffffff', '#fef9c3', '#1e293b'].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setPageBgOverride((prev) => ({ ...prev, [activePage]: hex }))}
                        className="h-7 rounded-md border border-slate-300 shadow-xs cursor-pointer"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">Pattern</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['none', 'dots', 'grid', 'diamond', 'floral', 'rings'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPattern(p)}
                        className={`py-2 text-[11px] font-semibold capitalize rounded-lg border cursor-pointer ${
                          pattern === p ? 'border-violet-600 bg-violet-50 text-violet-800' : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">Premium Texture</div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {PREMIUM_TEXTURES.map((tex) => (
                      <button
                        key={tex.id}
                        type="button"
                        onClick={() => setPageBgOverride((prev) => ({ ...prev, [activePage]: tex.css }))}
                        title={tex.name}
                        className="h-11 rounded-lg border border-slate-300 shadow-xs cursor-pointer"
                        style={{ background: tex.css }}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">Background Photo</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <label className="py-1.5 text-center text-[11px] font-semibold border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer hover:bg-slate-50">
                      {bgPhoto ? 'Change photo' : 'Upload photo'}
                      <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setBgPhoto(await readFileAsDataUrl(e.target.files[0]))} className="hidden" />
                    </label>
                    <button type="button" onClick={() => setBgPhoto(null)} className="py-1.5 text-[11px] font-semibold border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer">
                      Remove
                    </button>
                  </div>
                  <div className="text-[11px] space-y-1.5">
                    <label className="flex items-center justify-between gap-2">
                      <span>Photo strength</span>
                      <span className="font-mono">{bgPhotoOpacity}%</span>
                    </label>
                    <input type="range" min={5} max={100} value={bgPhotoOpacity} onChange={(e) => setBgPhotoOpacity(Number(e.target.value))} className="w-full accent-violet-700" />
                    <label className="flex items-center justify-between gap-2">
                      <span>Blur</span>
                      <span className="font-mono">{bgPhotoBlur}px</span>
                    </label>
                    <input type="range" min={0} max={14} value={bgPhotoBlur} onChange={(e) => setBgPhotoBlur(Number(e.target.value))} className="w-full accent-violet-700" />
                  </div>
                </div>

                {mode === 'wedding' && (
                  <button
                    type="button"
                    onClick={() => {
                      const val = pageBgOverride[activePage];
                      if (!val) return;
                      setPageBgOverride({ 1: val, 2: val, 3: val, 4: val, 5: val });
                    }}
                    className="w-full py-2 text-xs font-bold text-violet-700 border border-violet-300 rounded-xl hover:bg-violet-50 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Use this background on all pages
                  </button>
                )}
              </div>
            )}

            {/* SHAPES & QR TAB (Matching screenshot!) */}
            {railTab === 'shapes' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Shapes &amp; QR</div>
                  <div className="text-[10px] text-slate-400">Boxes behind text, lines, frames</div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {SHAPE_LIBRARY.map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => addShapeOverlay(sh.id, sh.label)}
                      className="p-2 rounded-xl bg-violet-50/70 dark:bg-slate-800 hover:bg-violet-100 flex flex-col items-center gap-1.5 cursor-pointer"
                    >
                      <div className="h-6 flex items-center justify-center">
                        <div className="scale-50">
                          <OverlayShapeRender id={sh.id} color="#7c3aed" size={28} />
                        </div>
                      </div>
                      <span className="text-[9px] font-semibold text-slate-700 dark:text-slate-200 truncate">{sh.label}</span>
                    </button>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">QR Code</div>
                  <div className="space-y-1.5">
                    {([
                      ['location', 'Location', 'Google Maps link of the venue', MapPin, 'text-violet-600'],
                      ['whatsapp', 'Reply on WhatsApp', 'Guests tap to confirm they are coming', MessageCircle, 'text-emerald-600'],
                      ['link', 'Any link / phone', 'Website, live stream, phone number', Link2, 'text-blue-600'],
                    ] as const).map(([type, title, desc, Icon, color]) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          setQrInputType(type);
                          if (type === 'location') setQrInputVal('https://maps.google.com/?q=Udaipur');
                          else if (type === 'whatsapp') setQrInputVal(wPhone.replace(/\D/g, '') || '9876543210');
                          else setQrInputVal('https://toolmitra.in');
                        }}
                        className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer ${
                          qrInputType === type ? 'border-violet-600 bg-violet-50/50 dark:bg-violet-950/30' : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${color}`} />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white">{title}</div>
                          <div className="text-[10px] text-slate-500 truncate">{desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                  <input
                    value={qrInputVal}
                    onChange={(e) => setQrInputVal(e.target.value)}
                    placeholder={qrInputType === 'whatsapp' ? 'Phone e.g. 9876543210' : 'https://...'}
                    className={INPUT_CLASS}
                  />
                  <button
                    type="button"
                    onClick={() => void addQrOverlay(qrInputType, qrInputVal)}
                    className="w-full py-2 text-xs font-bold text-white bg-violet-700 hover:bg-violet-800 rounded-xl cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <QrCode className="w-3.5 h-3.5" /> Add QR to Page {activePage}
                  </button>
                </div>
              </div>
            )}

            {/* LAYERS TAB */}
            {railTab === 'layers' && (
              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Layers — Page {activePage}
                </div>
                {mode === 'wedding' && (
                  <div className="flex flex-wrap gap-1">
                    {[1, 2, 3, 4, 5].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setActivePage(p)}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border cursor-pointer ${
                          activePage === p ? 'bg-violet-700 text-white border-violet-700' : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        P{p}
                      </button>
                    ))}
                  </div>
                )}

                {selectedOverlay && (
                  <div className="p-2.5 rounded-xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200 space-y-2 text-[10px]">
                    <div className="font-bold text-xs text-violet-900 dark:text-violet-200">Move &amp; Resize: {selectedOverlay.label}</div>
                    <div className="grid grid-cols-2 gap-2">
                      <label>X ({Math.round(selectedOverlay.x)}%) <input type="range" min={2} max={98} value={selectedOverlay.x} onChange={(e) => updateOverlay(selectedOverlay.id, { x: Number(e.target.value) })} className="w-full accent-violet-700" /></label>
                      <label>Y ({Math.round(selectedOverlay.y)}%) <input type="range" min={2} max={98} value={selectedOverlay.y} onChange={(e) => updateOverlay(selectedOverlay.id, { y: Number(e.target.value) })} className="w-full accent-violet-700" /></label>
                      <label>Size ({selectedOverlay.size}px) <input type="range" min={16} max={320} value={selectedOverlay.size} onChange={(e) => updateOverlay(selectedOverlay.id, { size: Number(e.target.value) })} className="w-full accent-violet-700" /></label>
                      <label>Rotate ({selectedOverlay.rotation || 0}°) <input type="range" min={-180} max={180} value={selectedOverlay.rotation || 0} onChange={(e) => updateOverlay(selectedOverlay.id, { rotation: Number(e.target.value) })} className="w-full accent-violet-700" /></label>
                      <label className="col-span-2">Opacity ({Math.round(selectedOverlay.opacity * 100)}%) <input type="range" min={0.15} max={1} step={0.05} value={selectedOverlay.opacity} onChange={(e) => updateOverlay(selectedOverlay.id, { opacity: Number(e.target.value) })} className="w-full accent-violet-700" /></label>
                    </div>
                  </div>
                )}

                {overlays.filter((o) => o.page === (mode === 'wedding' ? activePage : 1)).length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                    No extra elements on this page yet. Add Text, Symbols, Photos, Shapes, or QR codes!
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {overlays
                      .filter((o) => o.page === (mode === 'wedding' ? activePage : 1))
                      .slice()
                      .reverse()
                      .map((o) => (
                        <div
                          key={o.id}
                          onClick={() => setSelectedOverlayId(o.id)}
                          className={`p-2 rounded-xl border flex items-center justify-between gap-2 text-xs cursor-pointer ${
                            selectedOverlayId === o.id ? 'border-violet-600 bg-violet-50/50' : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <span className="font-semibold truncate">{o.label}</span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button type="button" onClick={(e) => { e.stopPropagation(); moveOverlayLayer(o.id, 'up'); }} className="p-1 hover:bg-slate-100 rounded cursor-pointer"><ChevronUp className="w-3.5 h-3.5" /></button>
                            <button type="button" onClick={(e) => { e.stopPropagation(); moveOverlayLayer(o.id, 'down'); }} className="p-1 hover:bg-slate-100 rounded cursor-pointer"><ChevronDown className="w-3.5 h-3.5" /></button>
                            <button type="button" onClick={(e) => { e.stopPropagation(); updateOverlay(o.id, { visible: !o.visible }); }} className="p-1 hover:bg-slate-100 rounded cursor-pointer">
                              {o.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                            </button>
                            <button type="button" onClick={(e) => { e.stopPropagation(); updateOverlay(o.id, { locked: !o.locked }); }} className="p-1 hover:bg-slate-100 rounded cursor-pointer">
                              {o.locked ? <Lock className="w-3.5 h-3.5 text-amber-600" /> : <Unlock className="w-3.5 h-3.5" />}
                            </button>
                            <button type="button" onClick={(e) => { e.stopPropagation(); removeOverlay(o.id); }} className="p-1 hover:bg-rose-50 text-rose-500 rounded cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT LIVE CANVAS STAGE */}
        <div className="lg:col-span-8 print-area space-y-4">
          {/* Canvas Bottom-Style Quick Controls */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs">
            <div className="flex items-center gap-2">
              {mode === 'wedding' && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowAllPages((v) => !v)}
                    className="px-2.5 py-1 rounded-lg bg-violet-50 text-violet-700 font-bold cursor-pointer"
                  >
                    {showAllPages ? 'Pages 1–5 (All)' : `Page ${activePage}/5 Only`}
                  </button>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setActivePage(p)}
                        className={`w-6 h-6 rounded-md font-bold cursor-pointer ${
                          activePage === p ? 'bg-violet-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setZoom((z) => Math.max(65, z - 10))} className="p-1 border rounded hover:bg-slate-50 cursor-pointer"><ZoomOut className="w-3.5 h-3.5" /></button>
              <span className="font-mono w-10 text-center">{zoom}%</span>
              <button type="button" onClick={() => setZoom((z) => Math.min(120, z + 10))} className="p-1 border rounded hover:bg-slate-50 cursor-pointer"><ZoomIn className="w-3.5 h-3.5" /></button>
            </div>
          </div>

          {/* Floating Free-hand Transform Toolbar whenever any overlay is selected */}
          {selectedOverlay && (
            <div className="no-print flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-orange-50 dark:bg-slate-900 border border-orange-300 dark:border-orange-700 rounded-xl shadow-sm text-[11px]">
              <div className="flex items-center gap-1.5 font-bold text-orange-900 dark:text-orange-200">
                <Move className="w-3.5 h-3.5 text-orange-600" />
                <span className="truncate max-w-[120px]">{selectedOverlay.label}</span>
                <span className="hidden sm:inline font-normal text-orange-700/80 dark:text-orange-300/80">
                  · Drag to move · Corner dot to resize
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => updateOverlay(selectedOverlay.id, { size: Math.max(16, selectedOverlay.size - 8) })}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-orange-200 dark:border-slate-700 hover:bg-orange-100 cursor-pointer"
                  title="Smaller"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono font-bold w-10 text-center text-slate-800 dark:text-slate-100">
                  {selectedOverlay.size}
                </span>
                <button
                  type="button"
                  onClick={() => updateOverlay(selectedOverlay.id, { size: Math.min(320, selectedOverlay.size + 8) })}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-orange-200 dark:border-slate-700 hover:bg-orange-100 cursor-pointer"
                  title="Larger"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateOverlay(selectedOverlay.id, { rotation: (selectedOverlay.rotation || 0) - 15 })}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-orange-200 dark:border-slate-700 hover:bg-orange-100 cursor-pointer"
                  title="Rotate left 15°"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateOverlay(selectedOverlay.id, { rotation: (selectedOverlay.rotation || 0) + 15 })}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-orange-200 dark:border-slate-700 hover:bg-orange-100 cursor-pointer"
                  title="Rotate right 15°"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateOverlay(selectedOverlay.id, { flipX: !selectedOverlay.flipX })}
                  className={`p-1.5 rounded-lg border cursor-pointer ${
                    selectedOverlay.flipX
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-white dark:bg-slate-800 border-orange-200 dark:border-slate-700 hover:bg-orange-100'
                  }`}
                  title="Flip horizontal"
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                </button>
                {selectedOverlay.kind !== 'qr' && (
                  <input
                    type="color"
                    value={selectedOverlay.color}
                    onChange={(e) => updateOverlay(selectedOverlay.id, { color: e.target.value })}
                    className="w-7 h-7 rounded-lg border border-orange-200 bg-white cursor-pointer"
                    title="Change color"
                  />
                )}
                <button
                  type="button"
                  onClick={() => moveOverlayLayer(selectedOverlay.id, 'up')}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-orange-200 dark:border-slate-700 hover:bg-orange-100 cursor-pointer"
                  title="Bring forward"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveOverlayLayer(selectedOverlay.id, 'down')}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-orange-200 dark:border-slate-700 hover:bg-orange-100 cursor-pointer"
                  title="Send backward"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => duplicateOverlay(selectedOverlay.id)}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-orange-200 dark:border-slate-700 hover:bg-orange-100 cursor-pointer"
                  title="Duplicate"
                >
                  <CopyPlus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeOverlay(selectedOverlay.id)}
                  className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOverlayId(null)}
                  className="px-2 py-1 rounded-lg bg-slate-900 text-white font-bold cursor-pointer inline-flex items-center gap-1"
                >
                  <X className="w-3 h-3" /> Done
                </button>
              </div>
            </div>
          )}

          <div className="bg-[#f3f1f8] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-8 flex flex-col items-center gap-10 overflow-x-auto min-h-[640px]">
            <div style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }} className="w-full flex flex-col items-center gap-10">
              {/* ====== 5-PAGE WEDDING CARD DECK ====== */}
              {mode === 'wedding' && (
                <>
                  {/* PAGE 1 — Cover (guest name) */}
                  {(showAllPages || activePage === 1) &&
                    renderWeddingPageFrame(
                      1,
                      (() => {
                        const t = getPageTheme(1);
                        return (
                          <>
                            <MandalaWatermark color={t.accent} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] pointer-events-none opacity-40" />
                            <div className="relative z-10 flex items-center justify-between gap-2 pt-3">
                              <div className="flex flex-col items-center shrink-0">
                                {renderEmblem(t.accent, 'w-16 h-16')}
                                <span className="text-[10px] font-semibold mt-0.5" style={{ color: t.accent }}>{wInvocation}</span>
                              </div>
                              <div className="flex-1 text-center space-y-2">
                                <h2 className="text-3xl sm:text-4xl font-bold font-serif" style={{ color: t.accent }}>{wHeading}</h2>
                                <RibbonBanner text={wDate} bg={t.ribbonBg} textColor={t.ribbonText} />
                              </div>
                            </div>

                            <div className="relative z-10 text-center space-y-1">
                              <div className="text-4xl sm:text-5xl font-bold" style={{ color: t.accent }}>{wGroom}</div>
                              <div className="text-sm font-medium flex items-center justify-center gap-3">
                                <span className="h-px w-8" style={{ backgroundColor: t.accent }} />
                                <span>{lang === 'hi' ? 'संग' : 'Weds'}</span>
                                <span className="h-px w-8" style={{ backgroundColor: t.accent }} />
                              </div>
                              <div className="text-4xl sm:text-5xl font-bold" style={{ color: t.accent }}>{wBride}</div>
                            </div>

                            <div className="relative z-10 space-y-2">
                              <div className="text-lg font-semibold italic" style={{ color: t.accent }}>{wInviteLabel}</div>
                              <div className="rounded-lg border px-4 py-3 space-y-3 text-xs" style={{ borderColor: t.accent, backgroundColor: t.accentSoft }}>
                                <div className="flex items-end gap-2">
                                  <span className="font-semibold whitespace-nowrap">{lang === 'hi' ? 'श्रीमान् / श्रीमती' : 'Mr. / Mrs.'}</span>
                                  <span className="flex-1 border-b border-dotted" style={{ borderColor: t.accent }} />
                                </div>
                                <div className="border-b border-dotted w-full h-2.5" style={{ borderColor: t.accent }} />
                              </div>
                            </div>

                            <div className="relative z-10 flex items-end justify-between gap-2 pb-1">
                              <div className="space-y-1 text-left">
                                <span className="inline-block px-3 py-0.5 text-[10px] font-bold rounded-sm" style={{ backgroundColor: t.ribbonBg, color: t.ribbonText }}>
                                  {lang === 'hi' ? 'प्रेषक' : 'From'}
                                </span>
                                <div className="text-sm font-bold">{wHost}</div>
                                <div className="text-[11px] opacity-90">{wVenue}</div>
                                <div className="text-[11px] font-mono opacity-90">{wPhone}</div>
                              </div>
                              {t.showBaraat && <BaraatSilhouette color={t.accent} className="w-24 h-16 opacity-65 shrink-0" />}
                            </div>
                          </>
                        );
                      })()
                    )}

                  {/* PAGE 2 — Inner Cover with Marigold Toran & Arch */}
                  {(showAllPages || activePage === 2) &&
                    renderWeddingPageFrame(
                      2,
                      (() => {
                        const t = getPageTheme(2);
                        return (
                          <>
                            <MarigoldToran />
                            <div className="relative z-10 flex-1 flex flex-col items-center justify-center pt-12 pb-6">
                              <div
                                className="w-[82%] h-[86%] border-2 rounded-t-[999px] flex flex-col items-center justify-center text-center px-6 py-8 gap-3 relative"
                                style={{ borderColor: t.accent }}
                              >
                                <div className="w-16 h-16">{renderEmblem(t.accent, 'w-16 h-16')}</div>
                                <div className="text-sm font-semibold tracking-wider" style={{ color: t.accent }}>{wHeading}</div>
                                <div className="text-4xl font-bold font-serif" style={{ color: t.accent }}>{wGroom}</div>
                                <div className="text-sm opacity-90">{lang === 'hi' ? 'संग' : 'Weds'}</div>
                                <div className="text-4xl font-bold font-serif" style={{ color: t.accent }}>{wBride}</div>
                                <div className="h-px w-20 my-1" style={{ backgroundColor: t.accent }} />
                                <div className="text-xs font-bold">{wDate}</div>
                                <div className="text-[11px] opacity-90 max-w-[220px]">{wVenue}</div>
                              </div>
                            </div>
                            <div className="relative z-10 text-center pb-2 space-y-0.5 text-[11px]">
                              <div className="font-bold" style={{ color: t.accent }}>॥ शुभ मंगल सावधान ॥</div>
                              <div className="opacity-85">{wNivedak}</div>
                            </div>
                          </>
                        );
                      })()
                    )}

                  {/* PAGE 3 — Main Invitation */}
                  {(showAllPages || activePage === 3) &&
                    renderWeddingPageFrame(
                      3,
                      (() => {
                        const t = getPageTheme(3);
                        return (
                          <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4 py-6 space-y-4">
                            <p className="text-[11px] italic whitespace-pre-line opacity-90 leading-relaxed" style={{ color: t.accent }}>
                              {wShloka}
                            </p>
                            <h3 className="text-2xl sm:text-3xl font-bold font-serif" style={{ color: t.accent }}>
                              {lang === 'hi' ? 'सादर आमंत्रण' : 'Cordial Invitation'}
                            </h3>
                            <p className="text-xs leading-relaxed max-w-[330px] opacity-95">
                              परमपिता परमेश्वर की असीम कृपा एवं पूज्य बुजुर्गों के आशीर्वाद से {wHost} अपने सुपुत्र
                            </p>
                            <div className="space-y-1 py-1">
                              <div className="text-3xl sm:text-4xl font-bold font-serif" style={{ color: t.accent }}>
                                {lang === 'hi' ? `चि. ${wGroom}` : wGroom}
                              </div>
                              <div className="text-sm font-medium">{lang === 'hi' ? 'संग' : '&'}</div>
                              <div className="text-3xl sm:text-4xl font-bold font-serif" style={{ color: t.accent }}>
                                {lang === 'hi' ? `सौ. का. ${wBride}` : wBride}
                              </div>
                              <div className="text-[11px] opacity-85 pt-1">{wParentsBride}</div>
                            </div>
                            <p className="text-xs max-w-[320px] opacity-95">
                              {lang === 'hi' ? 'के शुभ विवाह के पावन अवसर पर आपको सपरिवार सादर आमंत्रित करते हैं।' : 'request the honour of your presence to celebrate their wedding.'}
                            </p>
                            <div className="pt-2 space-y-1">
                              <div className="text-sm font-extrabold" style={{ color: t.accent }}>{wDate}</div>
                              <div className="text-[11px] opacity-90">{wPanigrahan}</div>
                            </div>
                            <div className="pt-2 text-xs font-bold">{wNivedak}</div>
                          </div>
                        );
                      })()
                    )}

                  {/* PAGE 4 — Ceremonies (मंगल उत्सव) */}
                  {(showAllPages || activePage === 4) &&
                    renderWeddingPageFrame(
                      4,
                      (() => {
                        const t = getPageTheme(4);
                        const events = [
                          { title: ev1Title, time: ev1Time, icon: 'kalash' },
                          { title: ev2Title, time: ev2Time, icon: 'lotus' },
                          { title: ev3Title, time: ev3Time, icon: 'diya' },
                          { title: ev4Title, time: ev4Time, icon: 'baraat' },
                        ];
                        return (
                          <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-3 py-6 space-y-5">
                            <div className="space-y-1.5">
                              <h3 className="text-2xl sm:text-3xl font-bold font-serif" style={{ color: t.accent }}>
                                {lang === 'hi' ? 'मंगल उत्सव' : 'Wedding Ceremonies'}
                              </h3>
                              <FloralCrest color={t.accent} className="w-32 h-5 mx-auto opacity-80" />
                            </div>

                            <div className="grid grid-cols-2 gap-3 w-full max-w-[380px]">
                              {events.map((ev) => (
                                <div
                                  key={ev.title}
                                  className="rounded-xl border p-3.5 flex flex-col items-center justify-center gap-1.5"
                                  style={{ borderColor: `${t.accent}66`, backgroundColor: t.accentSoft }}
                                >
                                  <div className="w-9 h-9 flex items-center justify-center">
                                    <ExtraSymbolSvg id={ev.icon} color={t.accent} size={32} />
                                  </div>
                                  <div className="text-sm font-bold" style={{ color: t.accent }}>{ev.title}</div>
                                  <div className="text-[10px] whitespace-pre-line opacity-90 leading-snug">{ev.time}</div>
                                </div>
                              ))}
                            </div>

                            <div className="space-y-1 pt-2">
                              <div className="text-base font-bold" style={{ color: t.accent }}>
                                {lang === 'hi' ? 'आशीर्वाद समारोह' : 'Reception'}
                              </div>
                              <div className="text-[11px] whitespace-pre-line opacity-90 leading-relaxed">{wReception}</div>
                            </div>
                          </div>
                        );
                      })()
                    )}

                  {/* PAGE 5 — Family & RSVP (स्नेह निमंत्रण) */}
                  {(showAllPages || activePage === 5) &&
                    renderWeddingPageFrame(
                      5,
                      (() => {
                        const t = getPageTheme(5);
                        return (
                          <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4 py-6 space-y-4">
                            <div className="space-y-1.5">
                              <h3 className="text-2xl sm:text-3xl font-bold font-serif" style={{ color: t.accent }}>
                                {lang === 'hi' ? 'स्नेह निमंत्रण' : 'Family & RSVP'}
                              </h3>
                              <FloralCrest color={t.accent} className="w-28 h-4 mx-auto opacity-80" />
                            </div>

                            <div className="space-y-0.5">
                              <div className="text-xs font-bold" style={{ color: t.accent }}>
                                {lang === 'hi' ? 'स्वर्ग से आशीर्वाद' : 'Heavenly Blessings'}
                              </div>
                              <div className="text-[11px] opacity-95">{wBlessingFrom}</div>
                            </div>

                            <div className="w-full max-w-[360px] space-y-1.5">
                              <div className="text-xs font-bold" style={{ color: t.accent }}>
                                {lang === 'hi' ? 'दर्शनाभिलाषी' : 'With Best Compliments'}
                              </div>
                              <div className="grid grid-cols-2 gap-3 text-[11px] opacity-95 whitespace-pre-line leading-relaxed">
                                <div>{wDarshanLeft}</div>
                                <div>{wDarshanRight}</div>
                              </div>
                            </div>

                            <div className="space-y-1 pt-1">
                              <div className="text-xs font-bold" style={{ color: t.accent }}>
                                {lang === 'hi' ? 'बाल मनुहार' : 'Little Inviters'}
                              </div>
                              <div className="text-[11px] italic whitespace-pre-line opacity-95">{wBalManuhar}</div>
                            </div>

                            <div className="space-y-1 pt-1">
                              <div className="text-xs font-bold" style={{ color: t.accent }}>
                                {lang === 'hi' ? 'सम्पर्क' : 'RSVP Contact'}
                              </div>
                              <div className="text-[11px] font-mono opacity-95">{wRsvpContacts}</div>
                            </div>

                            <div className="pt-2 border-t w-48" style={{ borderColor: `${t.accent}55` }}>
                              <div className="text-sm font-serif italic" style={{ color: t.accent }}>{wClosingLine}</div>
                            </div>
                          </div>
                        );
                      })()
                    )}
                </>
              )}

              {/* ====== SHOK SANDESH PRINTABLE CARD ====== */}
              {mode === 'shok' && (
                <div
                  ref={(el) => {
                    cardRefs.current[1] = el;
                  }}
                  onClick={() => setSelectedOverlayId(null)}
                  className="relative w-full max-w-[680px] aspect-[7/5] shadow-xl p-6 sm:p-8 flex flex-col justify-between text-slate-900"
                  style={{ background: pageBgOverride[1] || activeShok.bg, border: `4px solid ${activeShok.border}` }}
                >
                  <div className="absolute inset-2 border pointer-events-none" style={{ borderColor: activeShok.border }} />
                  <div className="relative z-10 flex items-start gap-4">
                    {activeShok.photoSide === 'left' && (
                      <label className="w-24 h-28 sm:w-28 sm:h-32 shrink-0 border-2 border-dashed border-slate-500 bg-slate-50 flex items-center justify-center overflow-hidden cursor-pointer">
                        {photo ? <img src={photo} alt="Deceased" className="w-full h-full object-cover grayscale" /> : <span className="text-xs font-semibold text-slate-500">+ Photo</span>}
                        <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setPhoto(await readFileAsDataUrl(e.target.files[0]))} className="hidden no-print" />
                      </label>
                    )}
                    <div className="flex-1 space-y-2.5 text-center">
                      <div className="flex items-center justify-between px-2">
                        <span className="text-sm font-semibold" style={{ color: activeShok.accent }}>{activeShok.layout === 'crescent' ? 'इन्ना लिल्लाहि...' : 'ॐ शान्ति'}</span>
                        <span className="px-5 py-1 text-xl sm:text-2xl font-bold border-4 border-double inline-block" style={{ borderColor: activeShok.border, color: activeShok.accent }}>{sHeading}</span>
                        <span className="text-sm font-semibold" style={{ color: activeShok.accent }}>{activeShok.layout === 'crescent' ? '☪' : 'ॐ शान्ति'}</span>
                      </div>
                      {activeShok.photoSide === 'center' && (
                        <div className="flex justify-center pt-1">
                          <label className="w-24 h-28 border-2 border-dashed border-slate-500 bg-slate-50 flex items-center justify-center overflow-hidden cursor-pointer">
                            {photo ? <img src={photo} alt="Deceased" className="w-full h-full object-cover grayscale" /> : <span className="text-xs font-semibold text-slate-500">+ Photo</span>}
                            <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setPhoto(await readFileAsDataUrl(e.target.files[0]))} className="hidden no-print" />
                          </label>
                        </div>
                      )}
                      <div className="flex items-end gap-2 text-sm px-1">
                        <span className="font-bold whitespace-nowrap">श्रीमान्</span>
                        <span className="flex-1 border-b border-slate-800" />
                      </div>
                      <p className="text-sm sm:text-base font-medium leading-snug">{sLine1}</p>
                    </div>
                    {activeShok.photoSide === 'right' && (
                      <label className="w-24 h-28 sm:w-28 sm:h-32 shrink-0 border-2 border-dashed border-slate-500 bg-slate-50 flex items-center justify-center overflow-hidden cursor-pointer">
                        {photo ? <img src={photo} alt="Deceased" className="w-full h-full object-cover grayscale" /> : <span className="text-xs font-semibold text-slate-500">+ Photo</span>}
                        <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setPhoto(await readFileAsDataUrl(e.target.files[0]))} className="hidden no-print" />
                      </label>
                    )}
                  </div>
                  <div className="relative z-10 text-center space-y-1 my-2">
                    <div className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1">
                      <span className="text-sm sm:text-base font-semibold">{sRelation}</span>
                      <span className="text-2xl sm:text-3xl font-bold" style={{ color: activeShok.accent }}>{sDeceased}</span>
                    </div>
                    <p className="text-xs sm:text-sm">{sPassing}</p>
                  </div>
                  <div className="relative z-10 text-center space-y-1 py-2 border-y border-slate-300">
                    <p className="text-xs font-semibold text-slate-600">अतः उनकी आत्मशान्ति हेतु कार्यक्रम :-</p>
                    <p className="text-sm sm:text-base font-bold whitespace-pre-line leading-relaxed">{sProgram}</p>
                  </div>
                  <div className="relative z-10 grid grid-cols-2 gap-4 text-xs sm:text-sm pt-2">
                    <div className="text-left"><div className="font-semibold text-slate-600 mb-0.5">शोक संतप्त परिवार –</div><div className="font-bold whitespace-pre-line leading-snug">{sFamilyLeft}</div></div>
                    <div className="text-right"><div className="font-semibold text-slate-600 mb-0.5">शोकाकुल परिवार –</div><div className="font-bold whitespace-pre-line leading-snug">{sFamilyRight}</div></div>
                  </div>
                  <div className="relative z-10 flex items-center justify-between border-t-2 pt-2 mt-2 text-xs sm:text-sm font-bold" style={{ borderColor: activeShok.border }}>
                    <span>कार्यक्रम स्थल :</span>
                    <span>{sVenue}</span>
                  </div>
                  {renderOverlaysOnPage(1)}
                </div>
              )}

              {/* ====== BIRTHDAY VECTOR CARD ====== */}
              {mode === 'birthday' && (
                <div
                  ref={(el) => {
                    cardRefs.current[1] = el;
                  }}
                  onClick={() => setSelectedOverlayId(null)}
                  className="relative w-full max-w-[460px] aspect-[5/7] rounded-lg shadow-2xl overflow-hidden flex flex-col justify-between items-center text-center p-7 sm:p-9"
                  style={{ background: pageBgOverride[1] || activeBday.bgGradient }}
                >
                  {(activeBday.style === 'bunting' || activeBday.style === 'princess') && <BuntingFlags className="absolute top-0 left-0 right-0 w-full h-11 pointer-events-none" />}
                  {activeBday.style === 'royal' && (
                    <>
                      <div className="absolute inset-3 border-2 pointer-events-none" style={{ borderColor: activeBday.accent }} />
                      <MandalaWatermark color={activeBday.accent} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] opacity-30 pointer-events-none" />
                    </>
                  )}
                  {activeBday.style === 'balloons' && (
                    <>
                      <BirthdayBalloons className="absolute -left-2 top-6 w-28 h-32 pointer-events-none" />
                      <BirthdayBalloons className="absolute -right-2 top-8 w-24 h-28 scale-x-[-1] opacity-85 pointer-events-none" />
                    </>
                  )}
                  <div className="relative z-10 pt-5">
                    <h2 className="text-3xl sm:text-4xl font-extrabold tracking-wide drop-shadow-sm" style={{ color: activeBday.accent }}>{bHeading}</h2>
                  </div>
                  <label className="relative z-10 w-36 h-36 sm:w-40 sm:h-40 rounded-full border-4 border-dashed bg-white/90 shadow-md flex items-center justify-center overflow-hidden cursor-pointer" style={{ borderColor: activeBday.accent }}>
                    {photo ? <img src={photo} alt={bName} className="w-full h-full object-cover" /> : <span className="text-sm font-semibold text-slate-500">+ Photo</span>}
                    <input type="file" accept="image/*" onChange={async (e) => e.target.files?.[0] && setPhoto(await readFileAsDataUrl(e.target.files[0]))} className="hidden no-print" />
                  </label>
                  <div className="relative z-10 space-y-1">
                    <p className="text-sm font-semibold" style={{ color: activeBday.subText }}>{bIntro}</p>
                    <div className="text-4xl sm:text-5xl font-extrabold leading-none" style={{ color: activeBday.text }}>{bName}</div>
                    <p className="text-base font-bold pt-1" style={{ color: activeBday.subText }}>{bMilestone}</p>
                    <p className="text-xs sm:text-sm max-w-xs mx-auto pt-1 opacity-90" style={{ color: activeBday.subText }}>{bMessage}</p>
                  </div>
                  <div
                    className="relative z-10 w-full rounded-xl px-4 py-3 text-xs sm:text-sm font-medium space-y-0.5 backdrop-blur-sm border border-white/40"
                    style={{ backgroundColor: activeBday.boxBg, color: activeBday.style === 'royal' || activeBday.style === 'coral' || activeBday.style === 'champion' ? '#ffffff' : '#334155' }}
                  >
                    <div>{bDate}</div>
                    <div>{bTime}</div>
                    <div className="font-semibold">{bVenue}</div>
                  </div>
                  <div className="relative z-10 w-full flex items-end justify-between pt-1">
                    <BirthdayCake className="w-16 h-16 shrink-0" />
                    <div className="text-xs font-bold pb-2" style={{ color: activeBday.subText }}>
                      <FloralCrest color={activeBday.accent} className="w-20 h-4 mx-auto mb-0.5 opacity-70" />
                      {bHost}
                    </div>
                    <BirthdayGift className="w-14 h-14 shrink-0" />
                  </div>
                  {renderOverlaysOnPage(1)}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
