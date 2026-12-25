import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Printer,
  Search,
  Sparkles,
  Store,
  Type,
  Palette,
  QrCode,
  Upload,
  Phone,
  RotateCcw,
  Plus,
  Trash2,
  Share2,
  Image as ImageIcon,
  Check,
  Copy,
  Shapes,
  Layers,
  LayoutGrid,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  FlipHorizontal2,
  ArrowUp,
  ArrowDown,
  Minus,
  RotateCw,
  CopyPlus,
  X,
  Move,
  Contrast,
} from 'lucide-react';
import { readFileAsDataUrl } from './ToolShell';
import type { SaveableToolProps } from './CardResumeTools';
import {
  POSTER_FRAME_SHAPES,
  POSTER_SHAPES,
  POSTER_SIZES,
  POSTER_SYMBOLS,
  PosterSymbolArt,
  SYMBOL_CATEGORIES,
  getFrameWrapperStyle,
  type PosterFrameShape,
  type PosterSizeId,
  type SymbolCategory,
} from './PosterSymbols';

type PosterCategory = 'all' | 'festivals' | 'national' | 'wishes' | 'shop';
type PosterLang = 'hi' | 'en';
type SideTab = 'shop' | 'designs' | 'text' | 'symbols' | 'photos' | 'background' | 'shapes' | 'layers';

interface PhotoLayer {
  id: string;
  src: string;
  caption: string;
  shape: PosterFrameShape;
  size: number;
  x: number;
  y: number;
  rotation: number;
  opacity: number;
  borderWidth: number;
  borderColor: string;
  zoom: number;
  zIndex: number;
  visible: boolean;
  locked: boolean;
  isLogo?: boolean;
}

interface SymbolLayer {
  id: string;
  symbolId: string;
  label: string;
  color: string;
  size: number;
  x: number;
  y: number;
  rotation: number;
  opacity: number;
  flipX: boolean;
  zIndex: number;
  visible: boolean;
  locked: boolean;
}

interface TextLayer {
  id: string;
  text: string;
  color: string;
  size: number;
  bold: boolean;
  font: 'sans' | 'serif' | 'mono';
  x: number;
  y: number;
  rotation: number;
  zIndex: number;
  visible: boolean;
  locked: boolean;
  bgPill: boolean;
}

type SelectedRef =
  | { kind: 'photo'; id: string }
  | { kind: 'symbol'; id: string }
  | { kind: 'text'; id: string }
  | { kind: 'signature'; id: 'signature' }
  | null;

interface PosterTemplate {
  id: string;
  category: Exclude<PosterCategory, 'all'>;
  nameHi: string;
  nameEn: string;
  bg: string;
  bgGradient: string;
  footerBg: string;
  accent: string;
  textColor: string;
  headingColor: string;
  subColor: string;
  isLight?: boolean;
  topHi: string;
  topEn: string;
  titleHi: string;
  titleEn: string;
  subHi: string;
  subEn: string;
  msgHi: string;
  msgEn: string;
  artwork:
    | 'christmas'
    | 'diwali'
    | 'holi'
    | 'eid'
    | 'ramadan'
    | 'navratri'
    | 'shivratri'
    | 'ganesh'
    | 'janmashtami'
    | 'rakhi'
    | 'basant'
    | 'gurpurab'
    | 'baisakhi'
    | 'mahavir'
    | 'buddha'
    | 'easter'
    | 'republic'
    | 'independence'
    | 'women'
    | 'birthday'
    | 'anniversary'
    | 'newyear'
    | 'hiring'
    | 'closed'
    | 'nocredit'
    | 'offer';
}

const POSTER_TEMPLATES: PosterTemplate[] = [
  // === ALL RELIGIONS FESTIVALS ===
  {
    id: 'christmas',
    category: 'festivals',
    nameHi: 'क्रिसमस',
    nameEn: 'Christmas',
    bg: '#083a27',
    bgGradient: 'radial-gradient(circle at 50% 28%, #156647 0%, #093d29 55%, #042116 100%)',
    footerBg: '#041d13',
    accent: '#fde68a',
    textColor: '#fef9c3',
    headingColor: '#fef08a',
    subColor: '#ffffff',
    topHi: 'आप सभी को',
    topEn: 'Wishing You All',
    titleHi: 'क्रिसमस',
    titleEn: 'Merry Christmas',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Joy, Peace & Blessings',
    msgHi: 'यह बड़ा दिन आपके घर में प्यार और खुशियाँ लाए।',
    msgEn: 'May this festive season fill your home with warmth and happiness.',
    artwork: 'christmas',
  },
  {
    id: 'diwali',
    category: 'festivals',
    nameHi: 'दीपावली',
    nameEn: 'Diwali',
    bg: '#3b0764',
    bgGradient: 'radial-gradient(circle at 50% 26%, #7e22ce 0%, #4c1d95 52%, #1e0a3c 100%)',
    footerBg: '#1c062e',
    accent: '#fbbf24',
    textColor: '#fef3c7',
    headingColor: '#fde047',
    subColor: '#ffffff',
    topHi: 'आप सभी को',
    topEn: 'Happy & Prosperous',
    titleHi: 'दीपावली',
    titleEn: 'Diwali',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Festival of Lights',
    msgHi: 'माँ लक्ष्मी आपके जीवन में सुख, समृद्धि और उजाला भर दें।',
    msgEn: 'May the glow of diyas bring endless prosperity and peace to your family.',
    artwork: 'diwali',
  },
  {
    id: 'holi',
    category: 'festivals',
    nameHi: 'होली',
    nameEn: 'Holi',
    bg: '#ffffff',
    bgGradient: 'radial-gradient(circle at 18% 20%, #fce7f3 0%, #ffffff 45%, #e0f2fe 100%)',
    footerBg: '#be185d',
    accent: '#fde047',
    textColor: '#1e293b',
    headingColor: '#be185d',
    subColor: '#4c1d95',
    isLight: true,
    topHi: 'आप सभी को रंगों के पर्व',
    topEn: 'Happy Festival of Colours',
    titleHi: 'होली',
    titleEn: 'Happy Holi',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Colours of Joy & Harmony',
    msgHi: 'प्यार और भाईचारे के रंग आपके जीवन में हमेशा बिखरे रहें।',
    msgEn: 'May your life be splashed with bright happiness and sweet memories.',
    artwork: 'holi',
  },
  {
    id: 'eid',
    category: 'festivals',
    nameHi: 'ईद मुबारक',
    nameEn: 'Eid Mubarak',
    bg: '#064e3b',
    bgGradient: 'radial-gradient(circle at 50% 20%, #0d9488 0%, #065f46 52%, #022c22 100%)',
    footerBg: '#022c22',
    accent: '#fbbf24',
    textColor: '#ecfdf5',
    headingColor: '#fde68a',
    subColor: '#ffffff',
    topHi: 'आप सभी को',
    topEn: 'Warm Wishes For',
    titleHi: 'ईद मुबारक',
    titleEn: 'Eid Mubarak',
    subHi: 'दिल की गहराइयों से मुबारकबाद',
    subEn: 'Peace, Joy & Barakah',
    msgHi: 'यह ईद आपके घर में खुशियाँ, सुकून और बरकत लेकर आए।',
    msgEn: 'May Allah bless you and your loved ones with happiness and prosperity.',
    artwork: 'eid',
  },
  {
    id: 'ramadan',
    category: 'festivals',
    nameHi: 'रमज़ान मुबारक',
    nameEn: 'Ramadan',
    bg: '#0f172a',
    bgGradient: 'radial-gradient(circle at 50% 22%, #1e3a8a 0%, #0f172a 60%, #020617 100%)',
    footerBg: '#020617',
    accent: '#f59e0b',
    textColor: '#e2e8f0',
    headingColor: '#fcd34d',
    subColor: '#ffffff',
    topHi: 'पाक महीने',
    topEn: 'Blessed Month Of',
    titleHi: 'रमज़ान मुबारक',
    titleEn: 'Ramadan Mubarak',
    subHi: 'दुआओं और रहमतों का महीना',
    subEn: 'Faith, Prayer & Kindness',
    msgHi: 'अल्लाह आपकी हर दुआ कुबूल करे और घर में अमन-चैन बनाए रखे।',
    msgEn: 'May this holy month illuminate your heart with faith and peace.',
    artwork: 'ramadan',
  },
  {
    id: 'navratri',
    category: 'festivals',
    nameHi: 'नवरात्रि / दुर्गा पूजा',
    nameEn: 'Navratri',
    bg: '#7f1d1d',
    bgGradient: 'radial-gradient(circle at 50% 28%, #dc2626 0%, #991b1b 55%, #450a0a 100%)',
    footerBg: '#450a0a',
    accent: '#fbbf24',
    textColor: '#fef2f2',
    headingColor: '#fde047',
    subColor: '#ffffff',
    topHi: 'आप सभी को पावन पर्व',
    topEn: 'Subh Navratri',
    titleHi: 'नवरात्रि',
    titleEn: 'Navratri',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Durga Puja Greetings',
    msgHi: 'माँ दुर्गा आप सभी को शक्ति, स्वास्थ्य और अपार सफलता प्रदान करें।',
    msgEn: 'May Goddess Durga bless you with strength, courage, and joy.',
    artwork: 'navratri',
  },
  {
    id: 'shivratri',
    category: 'festivals',
    nameHi: 'महाशिवरात्रि',
    nameEn: 'Mahashivratri',
    bg: '#eff6ff',
    bgGradient: 'radial-gradient(circle at 50% 25%, #ffffff 0%, #dbeafe 55%, #c7d2fe 100%)',
    footerBg: '#1e3a8a',
    accent: '#fde047',
    textColor: '#1e293b',
    headingColor: '#1e3a8a',
    subColor: '#3730a3',
    isLight: true,
    topHi: 'ॐ नमः शिवाय',
    topEn: 'Om Namah Shivaya',
    titleHi: 'महाशिवरात्रि',
    titleEn: 'Mahashivratri',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Divine Blessings of Lord Shiva',
    msgHi: 'भोलेनाथ की कृपा आप और आपके परिवार पर सदैव बनी रहे।',
    msgEn: 'May Lord Shiva shower peace, wisdom, and good health upon you.',
    artwork: 'shivratri',
  },
  {
    id: 'ganesh',
    category: 'festivals',
    nameHi: 'गणेश चतुर्थी',
    nameEn: 'Ganesh Chaturthi',
    bg: '#9a3412',
    bgGradient: 'radial-gradient(circle at 50% 24%, #ea580c 0%, #9a3412 58%, #431407 100%)',
    footerBg: '#431407',
    accent: '#fde047',
    textColor: '#ffedd5',
    headingColor: '#fef08a',
    subColor: '#ffffff',
    topHi: 'गणपति बप्पा मोरया',
    topEn: 'Ganpati Bappa Morya',
    titleHi: 'गणेश चतुर्थी',
    titleEn: 'Ganesh Chaturthi',
    subHi: 'की मंगल शुभकामनाएँ',
    subEn: 'New Beginnings & Wisdom',
    msgHi: 'विघ्नहर्ता श्री गणेश आपके हर कार्य को सफल और मंगलमय बनाएं।',
    msgEn: 'May Lord Ganesha remove all obstacles and bring joy to your life.',
    artwork: 'ganesh',
  },
  {
    id: 'janmashtami',
    category: 'festivals',
    nameHi: 'जन्माष्टमी',
    nameEn: 'Janmashtami',
    bg: '#1e3a8a',
    bgGradient: 'radial-gradient(circle at 50% 24%, #2563eb 0%, #1e3a8a 58%, #0f172a 100%)',
    footerBg: '#0f172a',
    accent: '#34d399',
    textColor: '#eff6ff',
    headingColor: '#fde047',
    subColor: '#ffffff',
    topHi: 'जय श्री कृष्णा',
    topEn: 'Jai Shri Krishna',
    titleHi: 'जन्माष्टमी',
    titleEn: 'Janmashtami',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Celebrate Divine Joy',
    msgHi: 'बाल गोपाल आपके घर को खुशियों, प्रेम और संगीत से भर दें।',
    msgEn: 'May Lord Krishna fill your home with love, laughter, and harmony.',
    artwork: 'janmashtami',
  },
  {
    id: 'rakhi',
    category: 'festivals',
    nameHi: 'रक्षाबंधन',
    nameEn: 'Raksha Bandhan',
    bg: '#831843',
    bgGradient: 'radial-gradient(circle at 50% 25%, #db2777 0%, #9d174d 58%, #500724 100%)',
    footerBg: '#500724',
    accent: '#fde047',
    textColor: '#fce7f3',
    headingColor: '#fef08a',
    subColor: '#ffffff',
    topHi: 'भाई-बहन के प्रेम का पर्व',
    topEn: 'Bond of Love & Care',
    titleHi: 'रक्षाबंधन',
    titleEn: 'Raksha Bandhan',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Happy Rakhi',
    msgHi: 'यह पावन बंधन जीवन भर विश्वास और स्नेह से जुड़ा रहे।',
    msgEn: 'Celebrating the timeless bond of love, trust, and protection.',
    artwork: 'rakhi',
  },
  {
    id: 'basant',
    category: 'festivals',
    nameHi: 'बसंत पंचमी',
    nameEn: 'Basant Panchami',
    bg: '#78350f',
    bgGradient: 'radial-gradient(circle at 50% 26%, #d97706 0%, #92400e 58%, #451a03 100%)',
    footerBg: '#451a03',
    accent: '#fde047',
    textColor: '#fef3c7',
    headingColor: '#fef08a',
    subColor: '#ffffff',
    topHi: 'या कुन्देन्दुतुषारहारधवला',
    topEn: 'Festival of Knowledge',
    titleHi: 'बसंत पंचमी',
    titleEn: 'Basant Panchami',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Blessings of Maa Saraswati',
    msgHi: 'माँ सरस्वती आपको ज्ञान, बुद्धि और उज्ज्वल भविष्य का आशीर्वाद दें।',
    msgEn: 'May Maa Saraswati bless you with wisdom, creativity, and success.',
    artwork: 'basant',
  },
  {
    id: 'gurpurab',
    category: 'festivals',
    nameHi: 'गुरु पर्व',
    nameEn: 'Gurpurab',
    bg: '#172554',
    bgGradient: 'radial-gradient(circle at 50% 24%, #b45309 0%, #1e3a8a 60%, #0c142c 100%)',
    footerBg: '#0c142c',
    accent: '#fbbf24',
    textColor: '#fef3c7',
    headingColor: '#fde047',
    subColor: '#ffffff',
    topHi: 'वाहेगुरु जी का खालसा',
    topEn: 'Satnam Waheguru',
    titleHi: 'गुरुपर्व',
    titleEn: 'Happy Gurpurab',
    subHi: 'की लख-लख बधाइयाँ',
    subEn: 'Guru Nanak Jayanti',
    msgHi: 'गुरु नानक देव जी की शिक्षाएँ आपके जीवन में शांति और सेवा लाएँ।',
    msgEn: 'May the teachings of Guru Nanak Dev Ji guide your path with peace.',
    artwork: 'gurpurab',
  },
  {
    id: 'baisakhi',
    category: 'festivals',
    nameHi: 'बैसाखी',
    nameEn: 'Baisakhi',
    bg: '#92400e',
    bgGradient: 'radial-gradient(circle at 50% 28%, #f59e0b 0%, #b45309 58%, #451a03 100%)',
    footerBg: '#451a03',
    accent: '#fef08a',
    textColor: '#fffbeb',
    headingColor: '#ffffff',
    subColor: '#fef08a',
    topHi: 'आप सभी को',
    topEn: 'Harvest of Joy',
    titleHi: 'बैसाखी',
    titleEn: 'Happy Baisakhi',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Warm Wishes to All',
    msgHi: 'यह फसल का पर्व आपके घर में खुशहाली और नई उमंग लेकर आए।',
    msgEn: 'Wishing you a joyful harvest filled with prosperity and smiles.',
    artwork: 'baisakhi',
  },
  {
    id: 'mahavir',
    category: 'festivals',
    nameHi: 'महावीर जयंती',
    nameEn: 'Mahavir Jayanti',
    bg: '#fffbeb',
    bgGradient: 'radial-gradient(circle at 50% 24%, #ffffff 0%, #fef3c7 62%, #fde68a 100%)',
    footerBg: '#92400e',
    accent: '#fbbf24',
    textColor: '#451a03',
    headingColor: '#92400e',
    subColor: '#78350f',
    isLight: true,
    topHi: 'अहिंसा परमो धर्मः',
    topEn: 'Ahimsa Paramo Dharma',
    titleHi: 'महावीर जयंती',
    titleEn: 'Mahavir Jayanti',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Peace, Truth & Compassion',
    msgHi: 'भगवान महावीर का संदेश आपके जीवन में संयम और शांति लाए।',
    msgEn: 'May Lord Mahavir inspire us toward peace, non-violence, and truth.',
    artwork: 'mahavir',
  },
  {
    id: 'buddha',
    category: 'festivals',
    nameHi: 'बुद्ध पूर्णिमा',
    nameEn: 'Buddha Purnima',
    bg: '#3f2e1d',
    bgGradient: 'radial-gradient(circle at 50% 24%, #a16207 0%, #451a03 65%, #1c1008 100%)',
    footerBg: '#1c1008',
    accent: '#fde047',
    textColor: '#fef3c7',
    headingColor: '#fef08a',
    subColor: '#ffffff',
    topHi: 'बुद्धं शरणं गच्छामि',
    topEn: 'Path of Enlightenment',
    titleHi: 'बुद्ध पूर्णिमा',
    titleEn: 'Buddha Purnima',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Peace & Compassion',
    msgHi: 'करुणा और शांति का मार्ग आपके जीवन को सदैव प्रकाशित करे।',
    msgEn: 'May the light of wisdom and inner peace guide you always.',
    artwork: 'buddha',
  },
  {
    id: 'easter',
    category: 'festivals',
    nameHi: 'गुड फ्राइडे / ईस्टर',
    nameEn: 'Easter',
    bg: '#3b0764',
    bgGradient: 'radial-gradient(circle at 50% 26%, #6b21a8 0%, #3b0764 60%, #1e0338 100%)',
    footerBg: '#1e0338',
    accent: '#fde047',
    textColor: '#f3e8ff',
    headingColor: '#fef08a',
    subColor: '#ffffff',
    topHi: 'प्रेम और आशा का संदेश',
    topEn: 'Grace, Hope & Renewal',
    titleHi: 'शुभ ईस्टर',
    titleEn: 'Happy Easter',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Peace & Blessings',
    msgHi: 'ईश्वर की कृपा आपके परिवार पर प्रेम, विश्वास और खुशियाँ बरसाए।',
    msgEn: 'May hope, peace, and renewal bless you and your loved ones.',
    artwork: 'easter',
  },

  // === NATIONAL & SPECIAL DAYS ===
  {
    id: 'republic-day',
    category: 'national',
    nameHi: 'गणतंत्र दिवस',
    nameEn: 'Republic Day',
    bg: '#fff7ed',
    bgGradient: 'linear-gradient(180deg, #ffedd5 0%, #ffffff 48%, #dcfce7 100%)',
    footerBg: '#1e3a8a',
    accent: '#fb923c',
    textColor: '#0f172a',
    headingColor: '#c2410c',
    subColor: '#15803d',
    isLight: true,
    topHi: '26 जनवरी',
    topEn: '26 January',
    titleHi: 'गणतंत्र दिवस',
    titleEn: 'Republic Day',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Jai Hind · Proud to be Indian',
    msgHi: 'देश हमारा सबसे प्यारा, इसकी शान बढ़ाते रहें।',
    msgEn: 'Saluting the spirit of unity, freedom, and our Constitution.',
    artwork: 'republic',
  },
  {
    id: 'independence-day',
    category: 'national',
    nameHi: 'स्वतंत्रता दिवस',
    nameEn: 'Independence Day',
    bg: '#ffffff',
    bgGradient: 'linear-gradient(180deg, #fed7aa 0%, #ffffff 50%, #bbf7d0 100%)',
    footerBg: '#14532d',
    accent: '#f97316',
    textColor: '#0f172a',
    headingColor: '#1e3a8a',
    subColor: '#ea580c',
    isLight: true,
    topHi: '15 अगस्त',
    topEn: '15 August',
    titleHi: 'स्वतंत्रता दिवस',
    titleEn: 'Independence Day',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Vande Mataram',
    msgHi: 'आज़ादी का यह पावन पर्व देशभक्ति और एकता का संदेश देता है।',
    msgEn: 'Celebrating the pride, courage, and freedom of India.',
    artwork: 'independence',
  },
  {
    id: 'womens-day',
    category: 'national',
    nameHi: 'महिला दिवस',
    nameEn: 'Women’s Day',
    bg: '#fdf2f8',
    bgGradient: 'radial-gradient(circle at 50% 25%, #ffffff 0%, #fce7f3 55%, #f3e8ff 100%)',
    footerBg: '#9d174d',
    accent: '#f9a8d4',
    textColor: '#3b0764',
    headingColor: '#be185d',
    subColor: '#6b21a8',
    isLight: true,
    topHi: 'अंतर्राष्ट्रीय',
    topEn: 'International',
    titleHi: 'महिला दिवस',
    titleEn: 'Women’s Day',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'Respect, Strength & Grace',
    msgHi: 'नारी है तो घर है, घर है तो संसार है।',
    msgEn: 'Honoring the grace, strength, and achievements of every woman.',
    artwork: 'women',
  },

  // === WISHES & CELEBRATIONS ===
  {
    id: 'birthday',
    category: 'wishes',
    nameHi: 'जन्मदिन बधाई',
    nameEn: 'Happy Birthday',
    bg: '#4c1d95',
    bgGradient: 'radial-gradient(circle at 50% 26%, #9333ea 0%, #581c87 58%, #2e1065 100%)',
    footerBg: '#2e1065',
    accent: '#fde047',
    textColor: '#faf5ff',
    headingColor: '#fef08a',
    subColor: '#ffffff',
    topHi: 'ढेर सारी शुभकामनाएँ',
    topEn: 'Wishing You A Very',
    titleHi: 'जन्मदिन मुबारक',
    titleEn: 'Happy Birthday',
    subHi: 'सदा खुश और स्वस्थ रहें',
    subEn: 'May All Dreams Come True',
    msgHi: 'यह नया साल आपके जीवन में नई खुशियाँ और सफलता लेकर आए।',
    msgEn: 'Cheers to another wonderful year full of joy and success.',
    artwork: 'birthday',
  },
  {
    id: 'anniversary',
    category: 'wishes',
    nameHi: 'सालगिरह बधाई',
    nameEn: 'Anniversary',
    bg: '#881337',
    bgGradient: 'radial-gradient(circle at 50% 24%, #be123c 0%, #881337 60%, #4c0519 100%)',
    footerBg: '#4c0519',
    accent: '#fda4af',
    textColor: '#fff1f2',
    headingColor: '#fde68a',
    subColor: '#ffffff',
    topHi: 'शादी की',
    topEn: 'Happy Wedding',
    titleHi: 'सालगिरह मुबारक',
    titleEn: 'Anniversary',
    subHi: 'की हार्दिक बधाई',
    subEn: 'Together Forever',
    msgHi: 'आपकी जोड़ी यूँ ही प्यार, सम्मान और खुशियों से सजी रहे।',
    msgEn: 'Wishing you endless love and laughter for years to come.',
    artwork: 'anniversary',
  },
  {
    id: 'newyear',
    category: 'wishes',
    nameHi: 'नया साल',
    nameEn: 'New Year',
    bg: '#0f172a',
    bgGradient: 'radial-gradient(circle at 50% 22%, #334155 0%, #0f172a 58%, #020617 100%)',
    footerBg: '#020617',
    accent: '#fbbf24',
    textColor: '#f8fafc',
    headingColor: '#fde047',
    subColor: '#ffffff',
    topHi: 'नव वर्ष 2027',
    topEn: 'Welcome 2027',
    titleHi: 'नया साल मुबारक',
    titleEn: 'Happy New Year',
    subHi: 'की हार्दिक शुभकामनाएँ',
    subEn: 'New Goals · New Joy',
    msgHi: 'आने वाला साल आपके लिए स्वास्थ्य, सुख और तरक्की लेकर आए।',
    msgEn: 'May the new year bring bright opportunities and lasting joy.',
    artwork: 'newyear',
  },

  // === SHOP & CUSTOM NOTICES ===
  {
    id: 'staff-hiring',
    category: 'shop',
    nameHi: 'स्टाफ चाहिए',
    nameEn: 'Staff Needed',
    bg: '#eff6ff',
    bgGradient: 'linear-gradient(180deg, #dbeafe 0%, #ffffff 55%, #e0f2fe 100%)',
    footerBg: '#1d4ed8',
    accent: '#fde047',
    textColor: '#0f172a',
    headingColor: '#1d4ed8',
    subColor: '#0f172a',
    isLight: true,
    topHi: 'नौकरी का मौका',
    topEn: 'We Are Hiring',
    titleHi: 'स्टाफ चाहिए',
    titleEn: 'Staff Needed',
    subHi: 'कंप्यूटर ऑपरेटर / हेल्पर',
    subEn: 'Operator & Front Desk',
    msgHi: '• हिंदी व अंग्रेजी टाइपिंग • समय: सुबह 9 से शाम 7 • तुरंत संपर्क करें',
    msgEn: '• Hindi & English typing • Timing: 9 AM – 7 PM • Contact immediately',
    artwork: 'hiring',
  },
  {
    id: 'shop-closed',
    category: 'shop',
    nameHi: 'दुकान बंद रहेगी',
    nameEn: 'Shop Closed',
    bg: '#1e1b4b',
    bgGradient: 'radial-gradient(circle at 50% 24%, #4338ca 0%, #1e1b4b 62%, #0f0d2b 100%)',
    footerBg: '#0f0d2b',
    accent: '#f87171',
    textColor: '#e0e7ff',
    headingColor: '#fef08a',
    subColor: '#ffffff',
    topHi: 'महत्वपूर्ण सूचना',
    topEn: 'Important Notice',
    titleHi: 'दुकान बंद रहेगी',
    titleEn: 'Shop Closed',
    subHi: 'दिनांक: ____ / ____ / 202_',
    subEn: 'Date: ____ / ____ / 202_',
    msgHi: 'असुविधा के लिए खेद है। कल से कार्य सामान्य रूप से चालू रहेगा।',
    msgEn: 'Sorry for the inconvenience. Regular services resume tomorrow.',
    artwork: 'closed',
  },
  {
    id: 'no-credit',
    category: 'shop',
    nameHi: 'उधार बंद है',
    nameEn: 'No Credit Notice',
    bg: '#fff7ed',
    bgGradient: 'radial-gradient(circle at 50% 35%, #ffffff 0%, #ffedd5 65%, #fed7aa 100%)',
    footerBg: '#c2410c',
    accent: '#fde047',
    textColor: '#431407',
    headingColor: '#dc2626',
    subColor: '#7c2d12',
    isLight: true,
    topHi: 'जरूरी सूचना',
    topEn: 'Polite Notice',
    titleHi: 'उधार बंद है',
    titleEn: 'No Credit Please',
    subHi: 'कृपया नकद व UPI से भुगतान करें',
    subEn: 'Cash & UPI Payments Only',
    msgHi: 'उधार मांग कर शर्मिंदा न करें। आपके सहयोग के लिए धन्यवाद।',
    msgEn: 'Thank you for your kind understanding and continued support.',
    artwork: 'nocredit',
  },
  {
    id: 'mega-offer',
    category: 'shop',
    nameHi: 'मेगा ऑफर',
    nameEn: 'Mega Offer',
    bg: '#7f1d1d',
    bgGradient: 'radial-gradient(circle at 50% 24%, #ef4444 0%, #991b1b 58%, #450a0a 100%)',
    footerBg: '#450a0a',
    accent: '#fde047',
    textColor: '#ffffff',
    headingColor: '#fef08a',
    subColor: '#ffffff',
    topHi: 'धमाकेदार छूट',
    topEn: 'Limited Time Deal',
    titleHi: 'मेगा ऑफर',
    titleEn: 'Mega Sale',
    subHi: 'सभी सेवाओं पर विशेष डिस्काउंट',
    subEn: 'Up to 50% Off Today',
    msgHi: 'ऑफर सीमित समय के लिए है — आज ही पधारें और लाभ उठाएं।',
    msgEn: 'Visit our store today and grab exciting festive discounts!',
    artwork: 'offer',
  },
];

function PosterArtwork({ kind, accent }: { kind: PosterTemplate['artwork']; accent: string }) {
  switch (kind) {
    case 'christmas':
      return (
        <svg viewBox="0 0 220 128" className="w-44 h-28 mx-auto drop-shadow-md">
          <g fill="rgba(255,255,255,0.65)">
            <circle cx="32" cy="22" r="2.2" /><circle cx="186" cy="30" r="2.6" /><circle cx="52" cy="58" r="1.8" /><circle cx="170" cy="68" r="2" /><circle cx="24" cy="90" r="2" /><circle cx="195" cy="88" r="2.2" />
          </g>
          <polygon points="110,16 74,56 146,56" fill="#15803d" />
          <polygon points="110,36 62,84 158,84" fill="#16a34a" />
          <polygon points="110,58 50,110 170,110" fill="#15803d" />
          <rect x="101" y="110" width="18" height="14" fill="#78350f" />
          <polygon points="110,4 114,13 123,13 116,19 118,28 110,22 102,28 104,19 97,13 106,13" fill="#facc15" />
          <circle cx="96" cy="58" r="4" fill="#ef4444" /><circle cx="128" cy="70" r="4" fill="#facc15" /><circle cx="88" cy="92" r="4.5" fill="#60a5fa" /><circle cx="136" cy="96" r="4" fill="#ef4444" /><circle cx="114" cy="84" r="3.5" fill="#fde047" />
          <rect x="64" y="102" width="22" height="20" rx="2" fill="#dc2626" /><rect x="73" y="102" width="4" height="20" fill="#fde047" />
          <rect x="134" y="104" width="24" height="18" rx="2" fill="#2563eb" /><rect x="144" y="104" width="4" height="18" fill="#ffffff" />
        </svg>
      );
    case 'diwali':
      return (
        <svg viewBox="0 0 220 120" className="w-44 h-24 mx-auto">
          <circle cx="110" cy="40" r="32" fill="none" stroke={accent} strokeWidth="1.5" strokeDasharray="3 5" opacity="0.6" />
          <path d="M58,82 Q110,124 162,82 Z" fill="#b45309" stroke="#fde047" strokeWidth="2" />
          <ellipse cx="110" cy="82" rx="52" ry="12" fill="#d97706" />
          <path d="M110,22 Q132,56 110,74 Q88,56 110,22 Z" fill="#fde047" />
          <path d="M110,38 Q121,58 110,70 Q99,58 110,38 Z" fill="#f97316" />
          <g fill="#fde047" opacity="0.8"><circle cx="48" cy="36" r="3" /><circle cx="174" cy="32" r="3" /><circle cx="38" cy="60" r="2" /><circle cx="182" cy="58" r="2" /></g>
        </svg>
      );
    case 'holi':
      return (
        <svg viewBox="0 0 220 116" className="w-44 h-24 mx-auto">
          <circle cx="62" cy="62" r="30" fill="#ec4899" opacity="0.85" />
          <circle cx="152" cy="58" r="28" fill="#06b6d4" opacity="0.85" />
          <circle cx="110" cy="46" r="32" fill="#facc15" opacity="0.9" />
          <circle cx="96" cy="78" r="22" fill="#8b5cf6" opacity="0.85" />
          <circle cx="132" cy="76" r="18" fill="#22c55e" opacity="0.8" />
          <circle cx="42" cy="30" r="6" fill="#f97316" /><circle cx="178" cy="28" r="7" fill="#ec4899" /><circle cx="184" cy="82" r="5" fill="#facc15" />
        </svg>
      );
    case 'eid':
    case 'ramadan':
      return (
        <svg viewBox="0 0 220 120" className="w-44 h-24 mx-auto">
          <path d="M126,20 A34,34 0 1,0 126,88 A27,27 0 1,1 126,20 Z" fill="#fde047" />
          <polygon points="136,36 139,44 147,44 141,49 143,57 136,52 129,57 131,49 125,44 133,44" fill="#fde047" />
          <line x1="56" y1="0" x2="56" y2="38" stroke="#fde047" strokeWidth="1.5" />
          <path d="M46,38 H66 L70,58 L56,72 L42,58 Z" fill="#fbbf24" opacity="0.9" />
          <line x1="176" y1="0" x2="176" y2="30" stroke="#fde047" strokeWidth="1.5" />
          <path d="M168,30 H184 L188,46 L176,58 L164,46 Z" fill="#fde68a" opacity="0.9" />
          <path d="M24,118 Q110,82 196,118 Z" fill="rgba(255,255,255,0.16)" />
        </svg>
      );
    case 'republic':
    case 'independence':
      return (
        <svg viewBox="0 0 220 110" className="w-44 h-24 mx-auto">
          <rect x="24" y="18" width="172" height="22" rx="4" fill="#f97316" />
          <rect x="24" y="40" width="172" height="22" fill="#ffffff" stroke="#e2e8f0" />
          <rect x="24" y="62" width="172" height="22" rx="4" fill="#16a34a" />
          <circle cx="110" cy="51" r="9.5" fill="none" stroke="#1e3a8a" strokeWidth="2" />
          <circle cx="110" cy="51" r="2.2" fill="#1e3a8a" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
            <line key={a} x1="110" y1="51" x2={110 + 9 * Math.cos((a * Math.PI) / 180)} y2={51 + 9 * Math.sin((a * Math.PI) / 180)} stroke="#1e3a8a" strokeWidth="0.9" />
          ))}
        </svg>
      );
    case 'birthday':
      return (
        <svg viewBox="0 0 220 120" className="w-44 h-24 mx-auto">
          <ellipse cx="56" cy="48" rx="18" ry="22" fill="#ec4899" /><path d="M56,70 Q50,86 58,98" fill="none" stroke="#fde047" strokeWidth="1.5" />
          <ellipse cx="164" cy="44" rx="18" ry="22" fill="#38bdf8" /><path d="M164,66 Q170,84 162,98" fill="none" stroke="#fde047" strokeWidth="1.5" />
          <rect x="76" y="70" width="68" height="36" rx="6" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
          <rect x="86" y="54" width="48" height="18" rx="4" fill="#f472b6" />
          <rect x="108" y="34" width="4" height="20" fill="#fde047" />
          <path d="M110,18 Q116,28 110,34 Q104,28 110,18 Z" fill="#fb923c" />
        </svg>
      );
    case 'anniversary':
      return (
        <svg viewBox="0 0 220 112" className="w-40 h-24 mx-auto">
          <path d="M90,90 C60,72 44,50 44,34 C44,20 56,12 68,12 C78,12 85,18 90,26 C95,18 102,12 112,12 C124,12 136,20 136,34 C136,50 120,72 90,90 Z" fill="#fb7185" opacity="0.92" />
          <path d="M138,94 C114,80 102,62 102,50 C102,38 112,32 122,32 C130,32 135,36 138,42 C141,36 146,32 154,32 C164,32 174,38 174,50 C174,62 162,80 138,94 Z" fill="#fde047" opacity="0.9" />
        </svg>
      );
    case 'nocredit':
      return (
        <svg viewBox="0 0 120 100" className="w-24 h-20 mx-auto">
          <polygon points="60,10 108,88 12,88" fill="#fef3c7" stroke="#dc2626" strokeWidth="6" strokeLinejoin="round" />
          <rect x="56" y="34" width="8" height="28" rx="4" fill="#dc2626" />
          <circle cx="60" cy="74" r="5" fill="#dc2626" />
        </svg>
      );
    case 'hiring':
      return (
        <svg viewBox="0 0 180 100" className="w-36 h-20 mx-auto">
          <circle cx="90" cy="50" r="36" fill="#2563eb" opacity="0.12" />
          <path d="M52,58 L108,34 V78 L52,58 Z" fill="#2563eb" />
          <rect x="44" y="50" width="12" height="16" rx="4" fill="#f59e0b" />
          <rect x="74" y="64" width="10" height="20" rx="3" fill="#1e3a8a" />
          <path d="M118,40 Q130,54 118,70" fill="none" stroke="#f97316" strokeWidth="4" strokeLinecap="round" />
          <path d="M128,32 Q146,54 128,78" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'closed':
      return (
        <svg viewBox="0 0 180 100" className="w-36 h-20 mx-auto">
          <rect x="42" y="38" width="96" height="50" rx="4" fill="#fef3c7" stroke="#f87171" strokeWidth="3" />
          <path d="M34,38 L46,20 H134 L146,38 Z" fill="#ef4444" />
          <rect x="74" y="52" width="32" height="36" fill="#1e1b4b" />
          <rect x="52" y="52" width="14" height="16" fill="#93c5fd" />
          <rect x="114" y="52" width="14" height="16" fill="#93c5fd" />
        </svg>
      );
    case 'offer':
      return (
        <svg viewBox="0 0 180 100" className="w-36 h-20 mx-auto">
          <polygon points="90,6 106,26 132,20 132,46 154,58 134,74 134,94 108,86 90,98 72,86 46,94 46,74 26,58 48,46 48,20 74,26" fill="#fde047" />
          <text x="90" y="62" textAnchor="middle" fill="#991b1b" fontWeight="900" fontSize="34">%</text>
        </svg>
      );
    default:
      // Graceful ornate emblem for Navratri, Shivratri, Ganesh, Janmashtami, Rakhi, Basant, Gurpurab, Baisakhi, Mahavir, Buddha, Easter, Women's Day, New Year
      return (
        <svg viewBox="0 0 180 110" className="w-40 h-24 mx-auto">
          <circle cx="90" cy="55" r="40" fill="none" stroke={accent} strokeWidth="1.8" strokeDasharray="4 4" opacity="0.7" />
          <circle cx="90" cy="55" r="28" fill={accent} opacity="0.18" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <ellipse
              key={a}
              cx="90"
              cy="28"
              rx="6"
              ry="14"
              fill={accent}
              opacity="0.88"
              transform={`rotate(${a} 90 55)`}
            />
          ))}
          <circle cx="90" cy="55" r="12" fill={accent} />
          <circle cx="90" cy="55" r="6" fill="#ffffff" opacity="0.75" />
        </svg>
      );
  }
}

export function PosterMakerStudio({
  initialData,
  defaultShop,
  defaultPhone,
  defaultAddress,
  onChangeData,
  onExport,
}: SaveableToolProps & {
  defaultShop?: string;
  defaultPhone?: string;
  defaultAddress?: string;
}) {
  const [templateId, setTemplateId] = useState(String(initialData?.templateId || 'christmas'));
  const [category, setCategory] = useState<PosterCategory>('all');
  const [query, setQuery] = useState('');
  const [symbolQuery, setSymbolQuery] = useState('');
  const [symbolCategory, setSymbolCategory] = useState<SymbolCategory>('all');
  const [lang, setLang] = useState<PosterLang>((initialData?.lang as PosterLang) || 'hi');
  const [sizeId, setSizeId] = useState<PosterSizeId>('square');
  const [sizeMenuOpen, setSizeMenuOpen] = useState(false);
  const [sideTab, setSideTab] = useState<SideTab>('symbols');

  // Background & Theme controls
  const [bgOverride, setBgOverride] = useState<string | null>(null);
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [bgImageOpacity, setBgImageOpacity] = useState(35);
  const [headingColorOverride, setHeadingColorOverride] = useState<string | null>(null);
  const [fontStyle, setFontStyle] = useState<'sans' | 'serif' | 'mono'>('sans');
  const [showRays, setShowRays] = useState(true);
  const [showMandalaBg, setShowMandalaBg] = useState(false);
  const [showGoldBorder, setShowGoldBorder] = useState(false);
  const [showDotsBg, setShowDotsBg] = useState(false);

  // Shop / Signature / QR
  const [showQr, setShowQr] = useState(false);
  const [signatureSrc, setSignatureSrc] = useState<string | null>(null);
  const [sigSize, setSigSize] = useState(110);
  const [sigPos, setSigPos] = useState({ x: 18, y: 74 });
  const [sigBg, setSigBg] = useState(true);

  // Unified draggable canvas layers
  const [photoLayers, setPhotoLayers] = useState<PhotoLayer[]>([]);
  const [symbolLayers, setSymbolLayers] = useState<SymbolLayer[]>([]);
  const [extraTexts, setExtraTexts] = useState<TextLayer[]>([]);
  const [selected, setSelected] = useState<SelectedRef>(null);
  const [nextZ, setNextZ] = useState(30);
  const [shareNotice, setShareNotice] = useState<string | null>(null);
  const [canvasZoom, setCanvasZoom] = useState(100);

  // Drag / resize state
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    mode: 'move' | 'resize';
    target: NonNullable<SelectedRef>;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    origSize: number;
  } | null>(null);

  const [shopName, setShopName] = useState(String(initialData?.shopName || defaultShop || 'आपकी दुकान का नाम'));
  const [shopTag, setShopTag] = useState(String(initialData?.shopTag || 'आपका काम · सभी ऑनलाइन सेवाएं'));
  const [phone, setPhone] = useState(String(initialData?.phone || defaultPhone || '98765 43210'));
  const [address, setAddress] = useState(String(initialData?.address || defaultAddress || 'दुकान का पता'));

  const tpl = POSTER_TEMPLATES.find((t) => t.id === templateId) || POSTER_TEMPLATES[0];
  const currentSize = POSTER_SIZES.find((s) => s.id === sizeId) || POSTER_SIZES[0];

  const [topText, setTopText] = useState(lang === 'hi' ? tpl.topHi : tpl.topEn);
  const [titleText, setTitleText] = useState(lang === 'hi' ? tpl.titleHi : tpl.titleEn);
  const [subText, setSubText] = useState(lang === 'hi' ? tpl.subHi : tpl.subEn);
  const [msgText, setMsgText] = useState(lang === 'hi' ? tpl.msgHi : tpl.msgEn);

  const [qrUrl, setQrUrl] = useState('');
  useEffect(() => {
    if (!showQr) return;
    let active = true;
    void QRCode.toDataURL(`${shopName} | Call: ${phone} | ${address}`, { width: 120, margin: 1 }).then((u) => {
      if (active) setQrUrl(u);
    });
    return () => {
      active = false;
    };
  }, [showQr, shopName, phone, address]);

  const applyTemplate = (nextTpl: PosterTemplate, nextLang: PosterLang = lang) => {
    setTemplateId(nextTpl.id);
    setBgOverride(null);
    setHeadingColorOverride(null);
    setTopText(nextLang === 'hi' ? nextTpl.topHi : nextTpl.topEn);
    setTitleText(nextLang === 'hi' ? nextTpl.titleHi : nextTpl.titleEn);
    setSubText(nextLang === 'hi' ? nextTpl.subHi : nextTpl.subEn);
    setMsgText(nextLang === 'hi' ? nextTpl.msgHi : nextTpl.msgEn);
  };

  const switchLang = (nextLang: PosterLang) => {
    setLang(nextLang);
    setTopText(nextLang === 'hi' ? tpl.topHi : tpl.topEn);
    setTitleText(nextLang === 'hi' ? tpl.titleHi : tpl.titleEn);
    setSubText(nextLang === 'hi' ? tpl.subHi : tpl.subEn);
    setMsgText(nextLang === 'hi' ? tpl.msgHi : tpl.msgEn);
  };

  useEffect(() => {
    onChangeData?.(
      { templateId, lang, shopName, shopTag, phone, address },
      `Poster — ${tpl.nameEn}`
    );
  }, [templateId, lang, shopName, shopTag, phone, address, tpl.nameEn, onChangeData]);

  // Close size dropdown on outside click
  useEffect(() => {
    if (!sizeMenuOpen) return;
    const onDocClick = () => setSizeMenuOpen(false);
    window.addEventListener('click', onDocClick);
    return () => window.removeEventListener('click', onDocClick);
  }, [sizeMenuOpen]);

  const filteredTemplates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return POSTER_TEMPLATES.filter((t) => {
      if (category !== 'all' && t.category !== category) return false;
      if (!q) return true;
      return (
        t.nameEn.toLowerCase().includes(q) ||
        t.nameHi.includes(q) ||
        t.titleEn.toLowerCase().includes(q) ||
        t.titleHi.includes(q)
      );
    });
  }, [category, query]);

  const filteredSymbols = useMemo(() => {
    const q = symbolQuery.trim().toLowerCase();
    return POSTER_SYMBOLS.filter((s) => {
      if (symbolCategory !== 'all' && s.category !== symbolCategory) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.hindi.includes(q) ||
        s.tags.toLowerCase().includes(q)
      );
    });
  }, [symbolCategory, symbolQuery]);

  // Helper to allocate top z-index
  const bumpZ = () => {
    const z = nextZ + 1;
    setNextZ(z);
    return z;
  };

  // Add Photo / Logo Layer
  const handleAddPhoto = async (e: React.ChangeEvent<HTMLInputElement>, isLogo = false) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const src = await readFileAsDataUrl(file);
    const id = `ph-${Date.now()}`;
    const newLayer: PhotoLayer = {
      id,
      src,
      caption: '',
      shape: isLogo ? 'circle' : 'circle',
      size: isLogo ? 72 : 112,
      x: isLogo ? 14 : 80,
      y: isLogo ? 14 : 20,
      rotation: 0,
      opacity: 100,
      borderWidth: 3,
      borderColor: '#fde68a',
      zoom: 100,
      zIndex: bumpZ(),
      visible: true,
      locked: false,
      isLogo,
    };
    setPhotoLayers((prev) => [...prev, newLayer]);
    setSelected({ kind: 'photo', id });
    setSideTab('photos');
    e.target.value = '';
  };

  const handleSignatureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSignatureSrc(await readFileAsDataUrl(file));
    setSelected({ kind: 'signature', id: 'signature' });
    e.target.value = '';
  };

  const handleBgImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBgImage(await readFileAsDataUrl(file));
    e.target.value = '';
  };

  // Add Symbol / God vector / Border / Shape
  const addSymbolLayer = (symbolId: string, label: string, color: string, defaultSize = 96) => {
    const id = `sym-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const isToran = symbolId === 'toran';
    const isFrame = symbolId === 'frame-corner' || symbolId === 'jharokha';
    const isGarland = symbolId === 'garland';
    const newSym: SymbolLayer = {
      id,
      symbolId,
      label,
      color,
      size: isToran ? 340 : isFrame ? 280 : defaultSize,
      x: isToran ? 50 : isGarland ? 10 : isFrame ? 50 : 50,
      y: isToran ? 6 : isGarland ? 28 : isFrame ? 42 : 24,
      rotation: 0,
      opacity: 100,
      flipX: false,
      zIndex: isFrame ? 12 : bumpZ(),
      visible: true,
      locked: false,
    };
    setSymbolLayers((prev) => [...prev, newSym]);
    setSelected({ kind: 'symbol', id });
  };

  // Add Text / Heading
  const addExtraText = (isHeading = false) => {
    const id = `txt-${Date.now()}`;
    const newTxt: TextLayer = {
      id,
      text: isHeading
        ? lang === 'hi'
          ? 'विशेष शुभकामना'
          : 'Special Wishes'
        : lang === 'hi'
        ? 'यहाँ अपना संदेश लिखें'
        : 'Your custom message',
      color: isHeading ? headingColorOverride || tpl.headingColor : tpl.textColor,
      size: isHeading ? 28 : 16,
      bold: true,
      font: isHeading ? 'serif' : 'sans',
      x: 50,
      y: isHeading ? 18 : 66,
      rotation: 0,
      zIndex: bumpZ(),
      visible: true,
      locked: false,
      bgPill: false,
    };
    setExtraTexts((prev) => [...prev, newTxt]);
    setSelected({ kind: 'text', id });
    setSideTab('text');
  };

  // Updaters
  const updatePhoto = (id: string, patch: Partial<PhotoLayer>) => {
    setPhotoLayers((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };
  const updateSymbol = (id: string, patch: Partial<SymbolLayer>) => {
    setSymbolLayers((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };
  const updateText = (id: string, patch: Partial<TextLayer>) => {
    setExtraTexts((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  // Duplicate / Delete / Z-order helpers for currently selected item
  const deleteSelected = () => {
    if (!selected) return;
    if (selected.kind === 'photo') setPhotoLayers((p) => p.filter((x) => x.id !== selected.id));
    if (selected.kind === 'symbol') setSymbolLayers((s) => s.filter((x) => x.id !== selected.id));
    if (selected.kind === 'text') setExtraTexts((t) => t.filter((x) => x.id !== selected.id));
    if (selected.kind === 'signature') setSignatureSrc(null);
    setSelected(null);
  };

  const duplicateSelected = () => {
    if (!selected) return;
    if (selected.kind === 'photo') {
      const item = photoLayers.find((x) => x.id === selected.id);
      if (!item) return;
      const id = `ph-${Date.now()}`;
      setPhotoLayers((p) => [...p, { ...item, id, x: Math.min(90, item.x + 6), y: Math.min(82, item.y + 6), zIndex: bumpZ() }]);
      setSelected({ kind: 'photo', id });
    } else if (selected.kind === 'symbol') {
      const item = symbolLayers.find((x) => x.id === selected.id);
      if (!item) return;
      const id = `sym-${Date.now()}`;
      setSymbolLayers((s) => [...s, { ...item, id, x: Math.min(90, item.x + 7), y: Math.min(82, item.y + 7), zIndex: bumpZ() }]);
      setSelected({ kind: 'symbol', id });
    } else if (selected.kind === 'text') {
      const item = extraTexts.find((x) => x.id === selected.id);
      if (!item) return;
      const id = `txt-${Date.now()}`;
      setExtraTexts((t) => [...t, { ...item, id, x: Math.min(88, item.x + 5), y: Math.min(80, item.y + 6), zIndex: bumpZ() }]);
      setSelected({ kind: 'text', id });
    }
  };

  const shiftZSelected = (dir: 'front' | 'back') => {
    if (!selected) return;
    const targetZ = dir === 'front' ? bumpZ() : Math.max(2, 10);
    if (selected.kind === 'photo') updatePhoto(selected.id, { zIndex: targetZ });
    if (selected.kind === 'symbol') updateSymbol(selected.id, { zIndex: targetZ });
    if (selected.kind === 'text') updateText(selected.id, { zIndex: targetZ });
  };

  // Direct pointer drag & corner resize on the poster canvas
  const beginDrag = (
    e: React.PointerEvent,
    target: NonNullable<SelectedRef>,
    mode: 'move' | 'resize' = 'move'
  ) => {
    e.stopPropagation();
    setSelected(target);

    let origX = 50;
    let origY = 50;
    let origSize = 90;
    let locked = false;

    if (target.kind === 'photo') {
      const p = photoLayers.find((x) => x.id === target.id);
      if (!p) return;
      origX = p.x;
      origY = p.y;
      origSize = p.size;
      locked = p.locked;
    } else if (target.kind === 'symbol') {
      const s = symbolLayers.find((x) => x.id === target.id);
      if (!s) return;
      origX = s.x;
      origY = s.y;
      origSize = s.size;
      locked = s.locked;
    } else if (target.kind === 'text') {
      const t = extraTexts.find((x) => x.id === target.id);
      if (!t) return;
      origX = t.x;
      origY = t.y;
      origSize = t.size;
      locked = t.locked;
    } else if (target.kind === 'signature') {
      origX = sigPos.x;
      origY = sigPos.y;
      origSize = sigSize;
    }

    if (locked) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      mode,
      target,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX,
      origY,
      origSize,
    };
  };

  const onCanvasPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    const el = canvasRef.current;
    if (!drag || !el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;

    if (drag.mode === 'move') {
      const newX = Math.max(2, Math.min(98, drag.origX + (dx / rect.width) * 100));
      const newY = Math.max(2, Math.min(86, drag.origY + (dy / rect.height) * 100));
      if (drag.target.kind === 'photo') updatePhoto(drag.target.id, { x: Math.round(newX), y: Math.round(newY) });
      if (drag.target.kind === 'symbol') updateSymbol(drag.target.id, { x: Math.round(newX), y: Math.round(newY) });
      if (drag.target.kind === 'text') updateText(drag.target.id, { x: Math.round(newX), y: Math.round(newY) });
      if (drag.target.kind === 'signature') setSigPos({ x: Math.round(newX), y: Math.round(newY) });
    } else {
      const delta = Math.round((dx + dy) * 0.7);
      if (drag.target.kind === 'photo') {
        updatePhoto(drag.target.id, { size: Math.max(40, Math.min(320, drag.origSize + delta)) });
      } else if (drag.target.kind === 'symbol') {
        updateSymbol(drag.target.id, { size: Math.max(28, Math.min(380, drag.origSize + delta)) });
      } else if (drag.target.kind === 'text') {
        updateText(drag.target.id, { size: Math.max(10, Math.min(64, drag.origSize + Math.round(delta / 4))) });
      } else if (drag.target.kind === 'signature') {
        setSigSize(Math.max(50, Math.min(220, drag.origSize + delta)));
      }
    }
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  // Share helpers
  const buildShareText = () => {
    const lines = [
      `✨ ${topText}`,
      `*${titleText}*`,
      subText,
      '',
      msgText,
      ...extraTexts.map((t) => t.text).filter(Boolean),
      '',
      `— ${shopName}`,
      phone ? `📞 ${phone}` : '',
      address ? `📍 ${address}` : '',
    ].filter((l) => l !== undefined);
    return lines.join('\n').trim();
  };

  const handleWhatsAppShare = async () => {
    const text = buildShareText();
    try {
      if (navigator.share) {
        await navigator.share({ title: `${titleText} — ${shopName}`, text });
        setShareNotice('Shared!');
        setTimeout(() => setShareNotice(null), 2200);
        return;
      }
    } catch {
      // Fallback to WhatsApp web link
    }
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
    setShareNotice('WhatsApp opened');
    setTimeout(() => setShareNotice(null), 2500);
    onExport?.(`Shared ${tpl.nameEn} poster on WhatsApp`);
  };

  const handleCopyWish = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
      setShareNotice('Copied!');
      setTimeout(() => setShareNotice(null), 2000);
    } catch {
      setShareNotice('Copy manually');
      setTimeout(() => setShareNotice(null), 2000);
    }
  };

  const selectedPhoto = selected?.kind === 'photo' ? photoLayers.find((p) => p.id === selected.id) || null : null;
  const selectedSymbol = selected?.kind === 'symbol' ? symbolLayers.find((s) => s.id === selected.id) || null : null;
  const selectedText = selected?.kind === 'text' ? extraTexts.find((t) => t.id === selected.id) || null : null;

  // Unified layers list sorted top-to-bottom by zIndex
  const allLayers = useMemo(() => {
    const items: Array<{
      kind: 'photo' | 'symbol' | 'text' | 'signature';
      id: string;
      label: string;
      sub: string;
      zIndex: number;
      visible: boolean;
      locked: boolean;
    }> = [];
    photoLayers.forEach((p, idx) =>
      items.push({
        kind: 'photo',
        id: p.id,
        label: p.caption || (p.isLogo ? 'Shop Logo' : `Photo ${idx + 1}`),
        sub: `${p.shape} · ${p.size}px`,
        zIndex: p.zIndex,
        visible: p.visible,
        locked: p.locked,
      })
    );
    symbolLayers.forEach((s) =>
      items.push({
        kind: 'symbol',
        id: s.id,
        label: s.label,
        sub: `Vector · ${s.size}px`,
        zIndex: s.zIndex,
        visible: s.visible,
        locked: s.locked,
      })
    );
    extraTexts.forEach((t) =>
      items.push({
        kind: 'text',
        id: t.id,
        label: t.text.slice(0, 22) || 'Text line',
        sub: `${t.size}px`,
        zIndex: t.zIndex,
        visible: t.visible,
        locked: t.locked,
      })
    );
    if (signatureSrc) {
      items.push({
        kind: 'signature',
        id: 'signature',
        label: 'Signature / Stamp',
        sub: `${sigSize}px`,
        zIndex: 45,
        visible: true,
        locked: false,
      });
    }
    return items.sort((a, b) => b.zIndex - a.zIndex);
  }, [photoLayers, symbolLayers, extraTexts, signatureSrc, sigSize]);

  return (
    <div className="space-y-3">
      {/* Row 1: Main Header Toolbar matching screenshot (Language, Poster Size Dropdown, Share, Print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-3.5 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-slate-800 dark:text-white inline-flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-purple-700" />
            {POSTER_TEMPLATES.length} Templates · {POSTER_SYMBOLS.length} Vectors
          </span>

          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>

          {/* Hindi / English Toggle */}
          <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => switchLang('hi')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                lang === 'hi' ? 'bg-purple-700 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              हिंदी
            </button>
            <button
              type="button"
              onClick={() => switchLang('en')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                lang === 'en' ? 'bg-purple-700 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              English
            </button>
          </div>

          {/* Rich Poster Size Picker Dropdown (matching "Square post ⌄" in screenshot) */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setSizeMenuOpen((o) => !o)}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-bold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-purple-500 rounded-xl cursor-pointer shadow-2xs"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-purple-700" />
              <span>{currentSize.shortLabel}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${sizeMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {sizeMenuOpen && (
              <div className="absolute left-0 top-full mt-1.5 z-50 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-2 space-y-2">
                {(['Social', 'Print', 'Card'] as const).map((grp) => (
                  <div key={grp}>
                    <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {grp === 'Social' ? 'Social & WhatsApp' : grp === 'Print' ? 'Print Sheets' : 'Cards & Flyers'}
                    </div>
                    <div className="space-y-0.5">
                      {POSTER_SIZES.filter((s) => s.category === grp).map((opt) => {
                        const active = opt.id === sizeId;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setSizeId(opt.id);
                              setSizeMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs cursor-pointer transition-colors ${
                              active
                                ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 font-bold'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className={`inline-block rounded-xs border ${
                                  active ? 'border-purple-700 bg-purple-200' : 'border-slate-400 bg-slate-100 dark:bg-slate-800'
                                }`}
                                style={{
                                  width: opt.id === 'landscape' || opt.id === 'a4-land' || opt.id === 'flyer-3x2' ? 16 : 11,
                                  height: opt.id === 'status' ? 18 : opt.id === 'square' ? 11 : opt.id === 'landscape' || opt.id === 'a4-land' || opt.id === 'flyer-3x2' ? 10 : 14,
                                }}
                              />
                              <span>{opt.label}</span>
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">{opt.dims}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleWhatsAppShare()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer shadow-xs"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </button>
          <button
            type="button"
            onClick={() => void handleCopyWish()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
          >
            {shareNotice === 'Copied!' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{shareNotice || 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              window.print();
              onExport?.(`Printed ${tpl.nameEn} poster (${currentSize.shortLabel}, ${lang})`);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Download / Print</span>
          </button>
        </div>
      </div>

      {/* Main Canva-Style Studio matching image_e5dd7822.png */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        {/* LEFT SIDEBAR: Vertical Icon Rail + Drawer */}
        <div className="lg:col-span-5 no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex min-h-[640px] max-h-[760px]">
          {/* Vertical Icon Rail (exact order from screenshot) */}
          <div className="w-[70px] bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col items-center py-2.5 gap-1.5 shrink-0 overflow-y-auto">
            {([
              ['shop', 'Your shop', Store],
              ['designs', 'Designs', Sparkles],
              ['text', 'Text', Type],
              ['symbols', 'Symbols', Shapes],
              ['photos', 'Photos', ImageIcon],
              ['background', 'Background', Contrast],
              ['shapes', 'Shapes', LayoutGrid],
              ['layers', 'Layers', Layers],
            ] as const).map(([id, label, Icon]) => {
              const active = sideTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSideTab(id)}
                  className={`w-[58px] py-2 rounded-xl flex flex-col items-center gap-1 text-[10px] font-semibold cursor-pointer transition-all ${
                    active
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="leading-none">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Drawer Content */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
            {/* SYMBOLS & GOD VECTORS TAB (matching screenshot) */}
            {sideTab === 'symbols' && (
              <div className="space-y-3">
                <div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">Symbols &amp; pictures</div>
                  <div className="text-[11px] text-slate-500">Click to put on the poster · Drag &amp; resize freely</div>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={symbolQuery}
                    onChange={(e) => setSymbolQuery(e.target.value)}
                    placeholder="Search — Ganesh, diya, kalash, cake..."
                    className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {SYMBOL_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSymbolCategory(cat.id)}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-full border cursor-pointer transition-colors ${
                        symbolCategory === cat.id
                          ? 'bg-purple-700 text-white border-purple-700'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-purple-400'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {filteredSymbols.map((sym) => (
                    <button
                      key={sym.id}
                      type="button"
                      onClick={() => addSymbolLayer(sym.id, sym.hindi || sym.name, sym.defaultColor, sym.defaultSize)}
                      className="group p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-900/5 dark:bg-slate-950 hover:border-orange-500 hover:bg-orange-50/40 dark:hover:bg-orange-950/20 flex flex-col items-center gap-1 cursor-pointer transition-all"
                      title={`Add ${sym.name}`}
                    >
                      <div className="w-12 h-12 rounded-lg bg-slate-900/90 flex items-center justify-center p-1 overflow-hidden">
                        <PosterSymbolArt id={sym.id} color={sym.defaultColor} size={40} />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-200 leading-tight text-center truncate w-full">
                        {lang === 'hi' ? sym.hindi : sym.name}
                      </span>
                    </button>
                  ))}
                </div>

                {filteredSymbols.length === 0 && (
                  <div className="text-center py-8 text-xs text-slate-400">
                    No symbol found for &quot;{symbolQuery}&quot;
                  </div>
                )}

                {/* Selected symbol quick editor */}
                {selectedSymbol && (
                  <div className="mt-3 p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-purple-900 dark:text-purple-200">
                        Editing: {selectedSymbol.label}
                      </span>
                      <button type="button" onClick={deleteSelected} className="text-rose-600 p-1 hover:bg-rose-100 rounded cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <label className="space-y-1">
                        <span className="font-semibold text-slate-600 dark:text-slate-300">Size: {selectedSymbol.size}px</span>
                        <input
                          type="range"
                          min={28}
                          max={380}
                          value={selectedSymbol.size}
                          onChange={(e) => updateSymbol(selectedSymbol.id, { size: Number(e.target.value) })}
                          className="w-full accent-purple-700"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold text-slate-600 dark:text-slate-300">Rotate: {selectedSymbol.rotation}°</span>
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          value={selectedSymbol.rotation}
                          onChange={(e) => updateSymbol(selectedSymbol.id, { rotation: Number(e.target.value) })}
                          className="w-full accent-purple-700"
                        />
                      </label>
                    </div>
                    <div className="flex items-center gap-2 text-[10px]">
                      <label className="flex items-center gap-1.5 font-semibold">
                        <span>Color</span>
                        <input
                          type="color"
                          value={selectedSymbol.color}
                          onChange={(e) => updateSymbol(selectedSymbol.id, { color: e.target.value })}
                          className="w-6 h-6 rounded border cursor-pointer"
                        />
                      </label>
                      <label className="flex-1 flex items-center gap-1">
                        <span>Opacity</span>
                        <input
                          type="range"
                          min={15}
                          max={100}
                          value={selectedSymbol.opacity}
                          onChange={(e) => updateSymbol(selectedSymbol.id, { opacity: Number(e.target.value) })}
                          className="w-full accent-purple-700"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => updateSymbol(selectedSymbol.id, { flipX: !selectedSymbol.flipX })}
                        className={`px-2 py-1 rounded border font-semibold cursor-pointer ${
                          selectedSymbol.flipX ? 'bg-purple-700 text-white border-purple-700' : 'border-slate-300'
                        }`}
                      >
                        Flip
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* PHOTOS TAB: Full Upload, 9 Frame Shapes, Free Resize, Rotate, Border, Zoom, Drag */}
            {sideTab === 'photos' && (
              <div className="space-y-3">
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Photos &amp; Frames (फोटो व फ्रेम)
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col items-center justify-center gap-1 py-3.5 border-2 border-dashed border-violet-300 dark:border-violet-800 rounded-xl text-[11px] font-bold text-violet-700 dark:text-violet-300 cursor-pointer hover:bg-violet-50/60 dark:hover:bg-violet-950/30 text-center px-2">
                    <Upload className="w-5 h-5" />
                    <span>+ Add Photo</span>
                    <span className="text-[9px] text-slate-400 font-normal">Sender / God / Family</span>
                    <input type="file" accept="image/*" onChange={(e) => void handleAddPhoto(e, false)} className="hidden" />
                  </label>
                  <label className="flex flex-col items-center justify-center gap-1 py-3.5 border-2 border-dashed border-amber-300 dark:border-amber-800 rounded-xl text-[11px] font-bold text-amber-800 dark:text-amber-300 cursor-pointer hover:bg-amber-50/60 dark:hover:bg-amber-950/30 text-center px-2">
                    <Store className="w-5 h-5" />
                    <span>+ Add Logo</span>
                    <span className="text-[9px] text-slate-400 font-normal">Shop / Trust Logo</span>
                    <input type="file" accept="image/*" onChange={(e) => void handleAddPhoto(e, true)} className="hidden" />
                  </label>
                </div>

                {photoLayers.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
                    Upload a photo above — you can switch between <b>9 shapes</b> (Circle, Square, Arch, Heart, Star, Hexagon, Diamond, Oval, Rounded), resize from <b>40px to 320px</b>, rotate, and drag anywhere on the poster!
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold text-slate-500">Added Photos ({photoLayers.length}) — click to edit</div>
                    <div className="flex flex-wrap gap-1.5">
                      {photoLayers.map((p, i) => {
                        const active = selected?.kind === 'photo' && selected.id === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setSelected({ kind: 'photo', id: p.id })}
                            className={`flex items-center gap-1.5 px-2 py-1 rounded-xl border text-[11px] font-semibold cursor-pointer ${
                              active ? 'border-purple-700 bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200' : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <img src={p.src} alt="" className="w-6 h-6 rounded object-cover" />
                            <span>{p.caption || (p.isLogo ? 'Logo' : `Photo ${i + 1}`)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {selectedPhoto && (
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-purple-200 dark:border-purple-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-purple-800 dark:text-purple-300">
                        Photo Transform Controls
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={duplicateSelected}
                          className="p-1 text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-800 rounded cursor-pointer"
                          title="Duplicate"
                        >
                          <CopyPlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={deleteSelected}
                          className="p-1 text-rose-600 hover:bg-rose-100 rounded cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* 9 Frame Shapes */}
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 mb-1.5">Frame Shape (आकार बदलें)</div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {POSTER_FRAME_SHAPES.map((sh) => {
                          const active = selectedPhoto.shape === sh.id;
                          return (
                            <button
                              key={sh.id}
                              type="button"
                              onClick={() => updatePhoto(selectedPhoto.id, { shape: sh.id })}
                              className={`flex flex-col items-center gap-1 py-1.5 px-1 rounded-xl border text-[10px] font-semibold cursor-pointer ${
                                active
                                  ? 'bg-purple-700 text-white border-purple-700'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-purple-400'
                              }`}
                            >
                              <span
                                className={`w-5 h-5 block ${active ? 'bg-amber-300' : 'bg-purple-600/80'}`}
                                style={sh.previewStyle}
                              />
                              <span>{lang === 'hi' ? sh.hindi : sh.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Size slider + -/+ buttons */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        <span>Size (छोटा / बड़ा)</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updatePhoto(selectedPhoto.id, { size: Math.max(40, selectedPhoto.size - 12) })}
                            className="w-5 h-5 rounded border border-slate-300 flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono w-10 text-center">{selectedPhoto.size}px</span>
                          <button
                            type="button"
                            onClick={() => updatePhoto(selectedPhoto.id, { size: Math.min(320, selectedPhoto.size + 12) })}
                            className="w-5 h-5 rounded border border-slate-300 flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="range"
                        min={40}
                        max={320}
                        value={selectedPhoto.size}
                        onChange={(e) => updatePhoto(selectedPhoto.id, { size: Number(e.target.value) })}
                        className="w-full accent-purple-700"
                      />
                    </div>

                    {/* Rotate & Opacity & Zoom */}
                    <div className="grid grid-cols-2 gap-2.5 text-[10px]">
                      <label className="space-y-1">
                        <span className="font-semibold text-slate-500">Rotate: {selectedPhoto.rotation}°</span>
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          value={selectedPhoto.rotation}
                          onChange={(e) => updatePhoto(selectedPhoto.id, { rotation: Number(e.target.value) })}
                          className="w-full accent-purple-700"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold text-slate-500">Opacity: {selectedPhoto.opacity}%</span>
                        <input
                          type="range"
                          min={20}
                          max={100}
                          value={selectedPhoto.opacity}
                          onChange={(e) => updatePhoto(selectedPhoto.id, { opacity: Number(e.target.value) })}
                          className="w-full accent-purple-700"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold text-slate-500">Photo Zoom: {selectedPhoto.zoom}%</span>
                        <input
                          type="range"
                          min={100}
                          max={240}
                          value={selectedPhoto.zoom}
                          onChange={(e) => updatePhoto(selectedPhoto.id, { zoom: Number(e.target.value) })}
                          className="w-full accent-purple-700"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold text-slate-500">Border: {selectedPhoto.borderWidth}px</span>
                        <input
                          type="range"
                          min={0}
                          max={12}
                          value={selectedPhoto.borderWidth}
                          onChange={(e) => updatePhoto(selectedPhoto.id, { borderWidth: Number(e.target.value) })}
                          className="w-full accent-purple-700"
                        />
                      </label>
                    </div>

                    {/* Border color & Caption */}
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-slate-500">Border Color</span>
                      {['#fde68a', '#f5b942', '#ffffff', '#dc2626', '#16a34a', '#0f172a'].map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => updatePhoto(selectedPhoto.id, { borderColor: hex })}
                          className={`w-5 h-5 rounded-full border cursor-pointer ${selectedPhoto.borderColor === hex ? 'ring-2 ring-purple-700' : 'border-slate-300'}`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      <input
                        type="color"
                        value={selectedPhoto.borderColor}
                        onChange={(e) => updatePhoto(selectedPhoto.id, { borderColor: e.target.value })}
                        className="w-6 h-6 rounded border cursor-pointer"
                      />
                    </div>

                    <input
                      value={selectedPhoto.caption}
                      onChange={(e) => updatePhoto(selectedPhoto.id, { caption: e.target.value })}
                      placeholder="Caption / Name pill (e.g. राजेश शर्मा)"
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900"
                    />

                    {/* Fine X / Y sliders */}
                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500">
                      <label className="flex items-center gap-1">
                        <span>X%</span>
                        <input
                          type="range"
                          min={5}
                          max={95}
                          value={selectedPhoto.x}
                          onChange={(e) => updatePhoto(selectedPhoto.id, { x: Number(e.target.value) })}
                          className="w-full accent-purple-700"
                        />
                      </label>
                      <label className="flex items-center gap-1">
                        <span>Y%</span>
                        <input
                          type="range"
                          min={5}
                          max={84}
                          value={selectedPhoto.y}
                          onChange={(e) => updatePhoto(selectedPhoto.id, { y: Number(e.target.value) })}
                          className="w-full accent-purple-700"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* DESIGNS TAB */}
            {sideTab === 'designs' && (
              <>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="26 January, Holi, Eid, Christmas, Offer..."
                    className="w-full pl-8 pr-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>

                <div className="flex flex-wrap gap-1">
                  {([
                    ['all', 'All'],
                    ['festivals', 'All Festivals'],
                    ['national', 'Days'],
                    ['wishes', 'Birthday/Wishes'],
                    ['shop', 'Shop Notices'],
                  ] as const).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCategory(id)}
                      className={`px-2 py-1 text-[10px] font-semibold rounded-lg border cursor-pointer ${
                        category === id ? 'bg-purple-700 text-white border-purple-700' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {filteredTemplates.map((t) => {
                    const selectedTpl = t.id === templateId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => applyTemplate(t)}
                        className="text-left group cursor-pointer"
                      >
                        <div
                          className={`aspect-square rounded-xl p-2 flex flex-col items-center justify-between text-center overflow-hidden border-2 transition-all ${
                            selectedTpl ? 'border-purple-600 ring-2 ring-purple-200' : 'border-slate-200 dark:border-slate-700 group-hover:border-purple-400'
                          }`}
                          style={{ background: t.bgGradient }}
                        >
                          <div className="w-10 h-7 scale-50 origin-top -mb-4">
                            <PosterArtwork kind={t.artwork} accent={t.accent} />
                          </div>
                          <div className="text-[11px] font-extrabold leading-tight" style={{ color: t.headingColor }}>
                            {lang === 'hi' ? t.titleHi : t.titleEn}
                          </div>
                          <div className="w-full h-3 rounded-sm text-[6px] font-bold flex items-center justify-center text-white" style={{ backgroundColor: t.footerBg }}>
                            {t.nameEn}
                          </div>
                        </div>
                        <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mt-1 truncate">
                          {lang === 'hi' ? t.nameHi : t.nameEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* YOUR SHOP TAB */}
            {sideTab === 'shop' && (
              <div className="space-y-3">
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">Your Shop Branding Footer</div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Shop / Business Name</label>
                  <input value={shopName} onChange={(e) => setShopName(e.target.value)} className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Work / Tagline</label>
                  <input value={shopTag} onChange={(e) => setShopTag(e.target.value)} className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Phone / WhatsApp</label>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-xs font-mono border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Shop Address</label>
                  <input value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950" />
                </div>

                <label className="flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-purple-200 dark:border-purple-800 rounded-xl text-xs font-semibold text-purple-700 dark:text-purple-300 cursor-pointer hover:bg-purple-50/40">
                  <Upload className="w-4 h-4" />
                  <span>Upload Shop Logo (Resizable &amp; Shapes)</span>
                  <input type="file" accept="image/*" onChange={(e) => void handleAddPhoto(e, true)} className="hidden" />
                </label>

                <label className="flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-amber-300 dark:border-amber-800 rounded-xl text-xs font-semibold text-amber-800 dark:text-amber-300 cursor-pointer hover:bg-amber-50/40">
                  <Upload className="w-4 h-4" />
                  <span>{signatureSrc ? 'Change Signature / Stamp' : 'Upload Signature / Stamp'}</span>
                  <input type="file" accept="image/*" onChange={(e) => void handleSignatureUpload(e)} className="hidden" />
                </label>

                {signatureSrc && (
                  <div className="p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span>Signature Size: {sigSize}px</span>
                      <button type="button" onClick={() => setSignatureSrc(null)} className="text-rose-600 hover:underline cursor-pointer">
                        Remove
                      </button>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={220}
                      value={sigSize}
                      onChange={(e) => setSigSize(Number(e.target.value))}
                      className="w-full accent-amber-600"
                    />
                    <label className="flex items-center justify-between text-[11px] cursor-pointer">
                      <span>White background pill</span>
                      <input type="checkbox" checked={sigBg} onChange={(e) => setSigBg(e.target.checked)} className="accent-purple-700" />
                    </label>
                  </div>
                )}

                <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs cursor-pointer">
                  <span className="inline-flex items-center gap-1.5 font-semibold"><QrCode className="w-4 h-4 text-purple-600" /> Show Shop QR Code</span>
                  <input type="checkbox" checked={showQr} onChange={(e) => setShowQr(e.target.checked)} className="accent-purple-700" />
                </label>
              </div>
            )}

            {/* TEXT TAB */}
            {sideTab === 'text' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">Edit &amp; Add Text</div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => addExtraText(true)}
                      className="px-2 py-1 text-[10px] font-bold bg-purple-700 hover:bg-purple-800 text-white rounded-lg cursor-pointer"
                    >
                      + Heading
                    </button>
                    <button
                      type="button"
                      onClick={() => addExtraText(false)}
                      className="px-2 py-1 text-[10px] font-bold border border-purple-300 text-purple-700 rounded-lg cursor-pointer"
                    >
                      + Line
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Top Greeting</label>
                  <input value={topText} onChange={(e) => setTopText(e.target.value)} className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Main Headline</label>
                  <input value={titleText} onChange={(e) => setTitleText(e.target.value)} className="w-full px-3 py-2 text-sm font-bold border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Sub Heading</label>
                  <input value={subText} onChange={(e) => setSubText(e.target.value)} className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Message Line</label>
                  <textarea rows={2} value={msgText} onChange={(e) => setMsgText(e.target.value)} className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-950" />
                </div>

                {extraTexts.length > 0 && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div className="text-[11px] font-bold text-purple-700 dark:text-purple-400">
                      Added Text Layers ({extraTexts.length}) — drag on poster
                    </div>
                    {extraTexts.map((et) => (
                      <div
                        key={et.id}
                        onClick={() => setSelected({ kind: 'text', id: et.id })}
                        className={`p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border space-y-2 cursor-pointer ${
                          selected?.kind === 'text' && selected.id === et.id ? 'border-purple-600' : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <input
                            value={et.text}
                            onChange={(e) => updateText(et.id, { text: e.target.value })}
                            className="flex-1 px-2 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExtraTexts((prev) => prev.filter((x) => x.id !== et.id));
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2 text-[10px]">
                          <input
                            type="color"
                            value={et.color}
                            onChange={(e) => updateText(et.id, { color: e.target.value })}
                            className="w-6 h-6 rounded border cursor-pointer"
                          />
                          <button
                            type="button"
                            onClick={() => updateText(et.id, { bold: !et.bold })}
                            className={`px-2 py-1 rounded border font-bold cursor-pointer ${et.bold ? 'bg-purple-700 text-white border-purple-700' : 'border-slate-300'}`}
                          >
                            B
                          </button>
                          <button
                            type="button"
                            onClick={() => updateText(et.id, { bgPill: !et.bgPill })}
                            className={`px-2 py-1 rounded border font-semibold cursor-pointer ${et.bgPill ? 'bg-amber-500 text-white border-amber-500' : 'border-slate-300'}`}
                          >
                            Pill
                          </button>
                          <label className="flex-1 flex items-center gap-1">
                            <span>{et.size}</span>
                            <input type="range" min={11} max={56} value={et.size} onChange={(e) => updateText(et.id, { size: Number(e.target.value) })} className="w-full accent-purple-700" />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* BACKGROUND TAB */}
            {sideTab === 'background' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white">Background &amp; Theme</span>
                  {(bgOverride || headingColorOverride || bgImage) && (
                    <button
                      type="button"
                      onClick={() => {
                        setBgOverride(null);
                        setHeadingColorOverride(null);
                        setBgImage(null);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-700 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-500">Solid &amp; Rich Colors</span>
                  <div className="grid grid-cols-5 gap-2">
                    {[
                      '#083a27', '#3b0764', '#7f1d1d', '#1e3a8a', '#0f172a',
                      '#9a3412', '#064e3b', '#831843', '#4c1d95', '#0f766e',
                    ].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setBgOverride(hex)}
                        className={`h-8 rounded-lg border-2 cursor-pointer ${bgOverride === hex ? 'border-orange-500 scale-105' : 'border-white shadow-xs'}`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-500">Festival Gradients</span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      'linear-gradient(135deg, #450a0a, #991b1b, #d97706)',
                      'linear-gradient(135deg, #022c22, #065f46, #0f766e)',
                      'linear-gradient(135deg, #1e1b4b, #4c1d95, #be185d)',
                      'linear-gradient(135deg, #172554, #1d4ed8, #0284c7)',
                      'linear-gradient(135deg, #7c2d12, #ea580c, #facc15)',
                      'linear-gradient(135deg, #fef3c7, #fde68a, #f59e0b)',
                    ].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setBgOverride(g)}
                        className="h-9 rounded-lg border border-white shadow-xs cursor-pointer hover:scale-105 transition-transform"
                        style={{ background: g }}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-500">Headline Color</span>
                  <div className="flex flex-wrap gap-2">
                    {['#fde047', '#ffffff', '#fb923c', '#fda4af', '#a5f3fc', '#be185d', '#1e3a8a', '#0f172a'].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setHeadingColorOverride(hex)}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer ${headingColorOverride === hex ? 'border-orange-500 scale-110' : 'border-slate-200 shadow-xs'}`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                    <input
                      type="color"
                      value={headingColorOverride || tpl.headingColor}
                      onChange={(e) => setHeadingColorOverride(e.target.value)}
                      className="w-7 h-7 rounded-full border cursor-pointer"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-500">Font Style</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([
                      ['sans', 'Modern'],
                      ['serif', 'Royal Serif'],
                      ['mono', 'Poster Bold'],
                    ] as const).map(([f, label]) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFontStyle(f)}
                        className={`py-1.5 text-xs font-semibold rounded-xl border cursor-pointer ${
                          fontStyle === f ? 'bg-purple-700 text-white border-purple-700' : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-500">Decorative Overlays</span>
                  <div className="grid grid-cols-2 gap-1.5 text-xs">
                    {([
                      ['Sunburst Rays', showRays, setShowRays],
                      ['Mandala Glow', showMandalaBg, setShowMandalaBg],
                      ['Gold Border', showGoldBorder, setShowGoldBorder],
                      ['Snow / Dots', showDotsBg, setShowDotsBg],
                    ] as const).map(([label, val, setter]) => (
                      <label key={label} className="flex items-center justify-between px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
                        <span className="text-[11px] font-semibold">{label}</span>
                        <input type="checkbox" checked={val} onChange={(e) => setter(e.target.checked)} className="accent-purple-700" />
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-purple-200 dark:border-purple-800 rounded-xl text-xs font-semibold text-purple-700 dark:text-purple-300 cursor-pointer hover:bg-purple-50/40">
                    <Upload className="w-4 h-4" />
                    <span>{bgImage ? 'Change Background Image' : 'Upload Background Photo'}</span>
                    <input type="file" accept="image/*" onChange={(e) => void handleBgImageUpload(e)} className="hidden" />
                  </label>
                  {bgImage && (
                    <div className="flex items-center gap-2 text-[11px]">
                      <span>Opacity</span>
                      <input type="range" min={10} max={90} value={bgImageOpacity} onChange={(e) => setBgImageOpacity(Number(e.target.value))} className="flex-1 accent-purple-700" />
                      <button type="button" onClick={() => setBgImage(null)} className="text-rose-600 font-semibold cursor-pointer">
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SHAPES TAB */}
            {sideTab === 'shapes' && (
              <div className="space-y-3">
                <div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">Shapes &amp; Badges</div>
                  <div className="text-[11px] text-slate-500">Click to place ribbons, offer bursts, arches, or frames</div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {POSTER_SHAPES.map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => addSymbolLayer(sh.id, sh.label, sh.defaultColor, 120)}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-orange-500 bg-slate-50 dark:bg-slate-950 flex flex-col items-center gap-1.5 cursor-pointer"
                    >
                      <div className="w-16 h-12 flex items-center justify-center">
                        <PosterSymbolArt id={sh.id} color={sh.defaultColor} size={52} />
                      </div>
                      <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">{sh.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* LAYERS TAB */}
            {sideTab === 'layers' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white">Layers ({allLayers.length})</span>
                  {allLayers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoLayers([]);
                        setSymbolLayers([]);
                        setExtraTexts([]);
                        setSignatureSrc(null);
                        setSelected(null);
                      }}
                      className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                {allLayers.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                    Add a Photo, God Symbol, Shape, or Text line to manage layers here.
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {allLayers.map((layer) => {
                      const active = selected?.kind === layer.kind && selected?.id === layer.id;
                      return (
                        <div
                          key={`${layer.kind}-${layer.id}`}
                          onClick={() => setSelected({ kind: layer.kind, id: layer.id } as SelectedRef)}
                          className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-xs cursor-pointer ${
                            active ? 'border-purple-600 bg-purple-50 dark:bg-purple-950/40' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-semibold truncate">{layer.label}</div>
                            <div className="text-[10px] text-slate-400">{layer.sub}</div>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                            {layer.kind !== 'signature' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (layer.kind === 'photo') updatePhoto(layer.id, { visible: !layer.visible });
                                    if (layer.kind === 'symbol') updateSymbol(layer.id, { visible: !layer.visible });
                                    if (layer.kind === 'text') updateText(layer.id, { visible: !layer.visible });
                                  }}
                                  className="p-1 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 rounded cursor-pointer"
                                  title={layer.visible ? 'Hide' : 'Show'}
                                >
                                  {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (layer.kind === 'photo') updatePhoto(layer.id, { locked: !layer.locked });
                                    if (layer.kind === 'symbol') updateSymbol(layer.id, { locked: !layer.locked });
                                    if (layer.kind === 'text') updateText(layer.id, { locked: !layer.locked });
                                  }}
                                  className="p-1 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 rounded cursor-pointer"
                                  title={layer.locked ? 'Unlock' : 'Lock'}
                                >
                                  {layer.locked ? <Lock className="w-3.5 h-3.5 text-amber-600" /> : <Unlock className="w-3.5 h-3.5" />}
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (layer.kind === 'photo') setPhotoLayers((p) => p.filter((x) => x.id !== layer.id));
                                if (layer.kind === 'symbol') setSymbolLayers((s) => s.filter((x) => x.id !== layer.id));
                                if (layer.kind === 'text') setExtraTexts((t) => t.filter((x) => x.id !== layer.id));
                                if (layer.kind === 'signature') setSignatureSrc(null);
                                if (active) setSelected(null);
                              }}
                              className="p-1 text-rose-500 hover:bg-rose-100 rounded cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT CANVAS COLUMN: Top Quick-Action Strip + Live Canvas + Floating Selected Bar */}
        <div className="lg:col-span-7 flex flex-col gap-2.5">
          {/* Quick Action Strip matching image_e5dd7822.png ("Page colour | + Heading | Text | Photo | Symbol | Shape | QR") */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-3 py-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold">
                <span className="w-4 h-4 rounded-full border border-slate-300" style={{ background: bgOverride || tpl.bg }} />
                <span>Page colour</span>
                <input
                  type="color"
                  value={bgOverride?.startsWith('#') ? bgOverride : tpl.bg}
                  onChange={(e) => setBgOverride(e.target.value)}
                  className="sr-only"
                />
              </label>
              <button
                type="button"
                onClick={() => addExtraText(true)}
                className="px-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
              >
                + Heading
              </button>
              <button
                type="button"
                onClick={() => addExtraText(false)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
              >
                <Type className="w-3.5 h-3.5" /> Text
              </button>
              <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer">
                <ImageIcon className="w-3.5 h-3.5" /> Photo
                <input type="file" accept="image/*" onChange={(e) => void handleAddPhoto(e, false)} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => setSideTab('symbols')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
              >
                <Shapes className="w-3.5 h-3.5" /> Symbol
              </button>
              <button
                type="button"
                onClick={() => setSideTab('shapes')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Shape
              </button>
              <button
                type="button"
                onClick={() => setShowQr((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                  showQr ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" /> QR
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSideTab('layers')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" /> Layers ({allLayers.length})
            </button>
          </div>

          {/* Floating Selected-Item Transform Toolbar */}
          {selected && (
            <div className="no-print flex flex-wrap items-center gap-1.5 bg-purple-900 text-white rounded-xl px-3 py-1.5 text-[11px] shadow-md">
              <span className="inline-flex items-center gap-1 font-bold text-amber-300 mr-1">
                <Move className="w-3.5 h-3.5" />
                {selectedPhoto
                  ? `Photo (${selectedPhoto.shape})`
                  : selectedSymbol
                  ? selectedSymbol.label
                  : selectedText
                  ? 'Text'
                  : 'Signature'}
              </span>

              {/* Size - / + */}
              <button
                type="button"
                onClick={() => {
                  if (selectedPhoto) updatePhoto(selectedPhoto.id, { size: Math.max(40, selectedPhoto.size - 14) });
                  if (selectedSymbol) updateSymbol(selectedSymbol.id, { size: Math.max(28, selectedSymbol.size - 14) });
                  if (selectedText) updateText(selectedText.id, { size: Math.max(10, selectedText.size - 2) });
                  if (selected.kind === 'signature') setSigSize((s) => Math.max(50, s - 12));
                }}
                className="px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 font-bold cursor-pointer"
                title="Smaller"
              >
                − Size
              </button>
              <button
                type="button"
                onClick={() => {
                  if (selectedPhoto) updatePhoto(selectedPhoto.id, { size: Math.min(320, selectedPhoto.size + 14) });
                  if (selectedSymbol) updateSymbol(selectedSymbol.id, { size: Math.min(380, selectedSymbol.size + 14) });
                  if (selectedText) updateText(selectedText.id, { size: Math.min(64, selectedText.size + 2) });
                  if (selected.kind === 'signature') setSigSize((s) => Math.min(220, s + 12));
                }}
                className="px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 font-bold cursor-pointer"
                title="Larger"
              >
                + Size
              </button>

              {/* Quick Frame Shape Switcher when a Photo is selected */}
              {selectedPhoto && (
                <select
                  value={selectedPhoto.shape}
                  onChange={(e) => updatePhoto(selectedPhoto.id, { shape: e.target.value as PosterFrameShape })}
                  className="px-2 py-0.5 rounded bg-white/15 text-white border border-white/20 text-[11px] font-semibold cursor-pointer"
                >
                  {POSTER_FRAME_SHAPES.map((s) => (
                    <option key={s.id} value={s.id} className="text-slate-900">
                      {s.label} ({s.hindi})
                    </option>
                  ))}
                </select>
              )}

              {/* Quick Color Picker for Symbol / Text */}
              {(selectedSymbol || selectedText) && (
                <input
                  type="color"
                  value={selectedSymbol ? selectedSymbol.color : selectedText?.color || '#ffffff'}
                  onChange={(e) => {
                    if (selectedSymbol) updateSymbol(selectedSymbol.id, { color: e.target.value });
                    if (selectedText) updateText(selectedText.id, { color: e.target.value });
                  }}
                  className="w-6 h-5 rounded cursor-pointer border border-white/30"
                  title="Change Color"
                />
              )}

              {/* Rotate +15° */}
              {selected.kind !== 'signature' && (
                <button
                  type="button"
                  onClick={() => {
                    if (selectedPhoto) updatePhoto(selectedPhoto.id, { rotation: (selectedPhoto.rotation + 15) % 360 });
                    if (selectedSymbol) updateSymbol(selectedSymbol.id, { rotation: (selectedSymbol.rotation + 15) % 360 });
                    if (selectedText) updateText(selectedText.id, { rotation: (selectedText.rotation + 15) % 360 });
                  }}
                  className="p-1 rounded bg-white/15 hover:bg-white/25 cursor-pointer"
                  title="Rotate 15°"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              )}

              {selectedSymbol && (
                <button
                  type="button"
                  onClick={() => updateSymbol(selectedSymbol.id, { flipX: !selectedSymbol.flipX })}
                  className="p-1 rounded bg-white/15 hover:bg-white/25 cursor-pointer"
                  title="Flip Horizontal"
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                </button>
              )}

              {selected.kind !== 'signature' && (
                <>
                  <button
                    type="button"
                    onClick={() => shiftZSelected('front')}
                    className="p-1 rounded bg-white/15 hover:bg-white/25 cursor-pointer"
                    title="Bring to Front"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftZSelected('back')}
                    className="p-1 rounded bg-white/15 hover:bg-white/25 cursor-pointer"
                    title="Send to Back"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={duplicateSelected}
                    className="p-1 rounded bg-white/15 hover:bg-white/25 cursor-pointer"
                    title="Duplicate"
                  >
                    <CopyPlus className="w-3.5 h-3.5" />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={deleteSelected}
                className="p-1 rounded bg-rose-500 hover:bg-rose-600 cursor-pointer"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="ml-auto p-1 rounded hover:bg-white/20 cursor-pointer"
                title="Done"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Live Poster Canvas Stage */}
          <div
            className="print-area flex flex-col items-center justify-center bg-slate-100/90 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-7 min-h-[560px] relative"
            onClick={() => setSelected(null)}
          >
            <div className="no-print w-full flex items-center justify-between text-[11px] text-slate-400 mb-2 px-1">
              <span>
                <b className="text-slate-600 dark:text-slate-300">{currentSize.label}</b> · {currentSize.dims}
              </span>
              <span className="hidden sm:inline">Click any photo / symbol to resize, reshape, rotate &amp; drag</span>
            </div>

            <div
              style={{
                width: '100%',
                maxWidth: currentSize.maxWidth,
                transform: `scale(${canvasZoom / 100})`,
                transformOrigin: 'top center',
              }}
            >
              <div
                ref={canvasRef}
                onPointerMove={onCanvasPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                className="w-full rounded-xl shadow-2xl overflow-hidden flex flex-col justify-between relative select-none touch-none"
                style={{
                  aspectRatio: currentSize.aspectRatio,
                  background: bgOverride || tpl.bgGradient,
                }}
              >
                {/* Background Photo Upload Layer */}
                {bgImage && (
                  <img
                    src={bgImage}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    style={{ opacity: bgImageOpacity / 100 }}
                  />
                )}

                {/* Optional Sunburst Rays */}
                {showRays && !tpl.isLight && !bgOverride && (
                  <div
                    className="absolute inset-0 pointer-events-none opacity-15"
                    style={{
                      background: 'repeating-conic-gradient(from 0deg at 50% 34%, #ffffff 0deg 10deg, transparent 10deg 26deg)',
                    }}
                  />
                )}

                {/* Optional Snow / Dots Overlay */}
                {showDotsBg && (
                  <div
                    className="absolute inset-0 pointer-events-none opacity-35"
                    style={{
                      backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.85) 1.5px, transparent 1.5px)',
                      backgroundSize: '26px 26px',
                    }}
                  />
                )}

                {/* Optional Background Mandala Glow */}
                {showMandalaBg && (
                  <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-20">
                    <PosterSymbolArt id="mandala" color={tpl.accent} size={320} />
                  </div>
                )}

                {/* Optional Gold Double Frame */}
                {showGoldBorder && (
                  <div
                    className="absolute inset-2.5 rounded-lg pointer-events-none z-10"
                    style={{
                      border: `2px solid ${tpl.accent}`,
                      boxShadow: `inset 0 0 0 3px transparent, inset 0 0 0 4px ${tpl.accent}88`,
                    }}
                  />
                )}

                {/* Base Template Artwork + Text */}
                <div
                  className={`relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 pt-5 pb-3 ${
                    fontStyle === 'serif' ? 'font-serif' : fontStyle === 'mono' ? 'tracking-tight' : ''
                  }`}
                >
                  <PosterArtwork kind={tpl.artwork} accent={tpl.accent} />

                  <div className="text-xs sm:text-base font-semibold mt-2" style={{ color: tpl.textColor }}>
                    {topText}
                  </div>

                  <h1
                    className="text-3xl sm:text-5xl font-black tracking-tight leading-tight mt-1 drop-shadow-sm"
                    style={{ color: headingColorOverride || tpl.headingColor }}
                  >
                    {titleText}
                  </h1>

                  <div className="text-base sm:text-xl font-extrabold mt-1" style={{ color: tpl.subColor }}>
                    {subText}
                  </div>

                  <p className="text-[11px] sm:text-sm font-medium mt-2 max-w-md opacity-95 leading-relaxed" style={{ color: tpl.textColor }}>
                    {msgText}
                  </p>
                </div>

                {/* Draggable, Resizable, Rotatable Symbol & God Vector Layers */}
                {symbolLayers
                  .filter((s) => s.visible)
                  .map((sym) => {
                    const isSel = selected?.kind === 'symbol' && selected.id === sym.id;
                    return (
                      <div
                        key={sym.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected({ kind: 'symbol', id: sym.id });
                          setSideTab('symbols');
                        }}
                        onPointerDown={(e) => beginDrag(e, { kind: 'symbol', id: sym.id }, 'move')}
                        className={`absolute cursor-move ${isSel ? 'ring-2 ring-amber-300 ring-dashed rounded-lg' : ''}`}
                        style={{
                          left: `${sym.x}%`,
                          top: `${sym.y}%`,
                          zIndex: sym.zIndex,
                          opacity: sym.opacity / 100,
                          transform: `translate(-50%, -50%) rotate(${sym.rotation}deg) scaleX(${sym.flipX ? -1 : 1})`,
                        }}
                      >
                        <PosterSymbolArt id={sym.symbolId} color={sym.color} size={sym.size} />
                        {isSel && !sym.locked && (
                          <div
                            onPointerDown={(e) => beginDrag(e, { kind: 'symbol', id: sym.id }, 'resize')}
                            className="no-print absolute -bottom-2 -right-2 w-4 h-4 rounded-full bg-orange-500 border-2 border-white shadow cursor-nwse-resize"
                            title="Drag to resize"
                          />
                        )}
                      </div>
                    );
                  })}

                {/* Draggable, Resizable, 9-Shape Photo Layers */}
                {photoLayers
                  .filter((p) => p.visible)
                  .map((ph) => {
                    const isSel = selected?.kind === 'photo' && selected.id === ph.id;
                    const frame = getFrameWrapperStyle(ph.shape, ph.size, ph.borderWidth, ph.borderColor);
                    return (
                      <div
                        key={ph.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected({ kind: 'photo', id: ph.id });
                          setSideTab('photos');
                        }}
                        onPointerDown={(e) => beginDrag(e, { kind: 'photo', id: ph.id }, 'move')}
                        className={`absolute flex flex-col items-center gap-1 cursor-move ${isSel ? 'ring-2 ring-amber-300 ring-dashed rounded-xl p-0.5' : ''}`}
                        style={{
                          left: `${ph.x}%`,
                          top: `${ph.y}%`,
                          zIndex: ph.zIndex,
                          opacity: ph.opacity / 100,
                          transform: `translate(-50%, -50%) rotate(${ph.rotation}deg)`,
                        }}
                      >
                        <div style={frame.outer}>
                          <img
                            src={ph.src}
                            alt={ph.caption || 'Photo'}
                            draggable={false}
                            className="w-full h-full object-cover pointer-events-none"
                            style={{
                              ...frame.inner,
                              transform: `scale(${ph.zoom / 100})`,
                            }}
                          />
                        </div>
                        {ph.caption && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold shadow bg-black/70 text-white whitespace-nowrap max-w-[160px] truncate pointer-events-none">
                            {ph.caption}
                          </span>
                        )}
                        {isSel && !ph.locked && (
                          <div
                            onPointerDown={(e) => beginDrag(e, { kind: 'photo', id: ph.id }, 'resize')}
                            className="no-print absolute -bottom-2 -right-2 w-4.5 h-4.5 rounded-full bg-orange-500 border-2 border-white shadow cursor-nwse-resize"
                            title="Drag corner to resize photo"
                          />
                        )}
                      </div>
                    );
                  })}

                {/* Draggable Signature / Stamp */}
                {signatureSrc && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected({ kind: 'signature', id: 'signature' });
                    }}
                    onPointerDown={(e) => beginDrag(e, { kind: 'signature', id: 'signature' }, 'move')}
                    className={`absolute z-40 cursor-move rounded-lg px-2 py-1 ${sigBg ? 'bg-white/90 shadow-md' : ''} ${
                      selected?.kind === 'signature' ? 'ring-2 ring-amber-300 ring-dashed' : ''
                    }`}
                    style={{
                      left: `${sigPos.x}%`,
                      top: `${sigPos.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    <img
                      src={signatureSrc}
                      alt="Signature"
                      draggable={false}
                      className="object-contain pointer-events-none"
                      style={{ width: sigSize, maxHeight: Math.round(sigSize * 0.55) }}
                    />
                    {selected?.kind === 'signature' && (
                      <div
                        onPointerDown={(e) => beginDrag(e, { kind: 'signature', id: 'signature' }, 'resize')}
                        className="no-print absolute -bottom-2 -right-2 w-4 h-4 rounded-full bg-orange-500 border-2 border-white shadow cursor-nwse-resize"
                      />
                    )}
                  </div>
                )}

                {/* Draggable Custom Extra Text Overlays */}
                {extraTexts
                  .filter((t) => t.visible)
                  .map((et) => {
                    const isSel = selected?.kind === 'text' && selected.id === et.id;
                    return (
                      <div
                        key={et.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected({ kind: 'text', id: et.id });
                          setSideTab('text');
                        }}
                        onPointerDown={(e) => beginDrag(e, { kind: 'text', id: et.id }, 'move')}
                        className={`absolute cursor-move text-center whitespace-nowrap drop-shadow ${
                          et.bgPill ? 'px-3 py-1 rounded-full bg-black/55' : ''
                        } ${isSel ? 'ring-2 ring-amber-300 ring-dashed rounded-md px-1' : ''}`}
                        style={{
                          left: `${et.x}%`,
                          top: `${et.y}%`,
                          zIndex: et.zIndex,
                          transform: `translate(-50%, -50%) rotate(${et.rotation}deg)`,
                          color: et.color,
                          fontSize: `${et.size}px`,
                          fontWeight: et.bold ? 800 : 500,
                          fontFamily: et.font === 'serif' ? 'serif' : undefined,
                        }}
                      >
                        {et.text}
                      </div>
                    );
                  })}

                {/* Golden Divider + Shop Footer matching screenshot */}
                <div className="relative z-10 shrink-0" style={{ backgroundColor: tpl.footerBg, borderTop: `3px solid ${tpl.accent}` }}>
                  <div className="px-4 py-3 flex items-center justify-between gap-2.5 text-white">
                    <div className="min-w-0">
                      <div className="text-base sm:text-xl font-black leading-tight truncate">{shopName}</div>
                      <div className="text-[10px] sm:text-[11px] opacity-85 truncate mt-0.5">{shopTag}</div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right space-y-0.5">
                        <div
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] sm:text-sm font-extrabold text-slate-900 shadow-xs"
                          style={{ backgroundColor: '#fde68a' }}
                        >
                          <Phone className="w-3 h-3 text-pink-600" />
                          {phone}
                        </div>
                        <div className="text-[10px] opacity-85 text-right truncate max-w-[140px]">{address}</div>
                      </div>
                      {showQr && qrUrl && (
                        <img src={qrUrl} alt="QR" className="w-11 h-11 rounded bg-white p-0.5 shrink-0" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Zoom Strip matching screenshot ("− Fit +") */}
            <div className="no-print mt-4 flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full px-3 py-1 text-xs shadow-xs">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCanvasZoom((z) => Math.max(60, z - 10));
                }}
                className="px-1.5 font-bold hover:text-purple-700 cursor-pointer"
              >
                −
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCanvasZoom(100);
                }}
                className="font-semibold text-slate-700 dark:text-slate-200 min-w-[42px] text-center cursor-pointer"
              >
                {canvasZoom === 100 ? 'Fit' : `${canvasZoom}%`}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCanvasZoom((z) => Math.min(130, z + 10));
                }}
                className="px-1.5 font-bold hover:text-purple-700 cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
