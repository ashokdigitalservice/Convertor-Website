import React from 'react';

export type PosterFrameShape =
  | 'circle'
  | 'square'
  | 'rounded'
  | 'oval'
  | 'arch'
  | 'hexagon'
  | 'diamond'
  | 'heart'
  | 'star';

export interface FrameShapeMeta {
  id: PosterFrameShape;
  label: string;
  hindi: string;
  previewStyle: React.CSSProperties;
}

export const POSTER_FRAME_SHAPES: FrameShapeMeta[] = [
  { id: 'circle', label: 'Circle', hindi: 'गोल', previewStyle: { borderRadius: '9999px' } },
  { id: 'square', label: 'Square', hindi: 'चौकोर', previewStyle: { borderRadius: '2px' } },
  { id: 'rounded', label: 'Rounded', hindi: 'गोल कोना', previewStyle: { borderRadius: '14px' } },
  { id: 'oval', label: 'Oval', hindi: 'अंडाकार', previewStyle: { borderRadius: '50% / 50%', aspectRatio: '4 / 5' } },
  { id: 'arch', label: 'Arch', hindi: 'झरोखा', previewStyle: { borderRadius: '999px 999px 8px 8px' } },
  {
    id: 'hexagon',
    label: 'Hexagon',
    hindi: 'षट्भुज',
    previewStyle: { clipPath: 'polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)' },
  },
  {
    id: 'diamond',
    label: 'Diamond',
    hindi: 'हीरा',
    previewStyle: { clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' },
  },
  {
    id: 'heart',
    label: 'Heart',
    hindi: 'दिल',
    previewStyle: {
      clipPath:
        'path("M50 88 C25 70 6 50 6 29 C6 15 17 5 30 5 C39 5 46 10 50 18 C54 10 61 5 70 5 C83 5 94 15 94 29 C94 50 75 70 50 88 Z")',
    },
  },
  {
    id: 'star',
    label: 'Star',
    hindi: 'तारा',
    previewStyle: {
      clipPath:
        'polygon(50% 2%, 61% 35%, 98% 35%, 68% 57%, 79% 92%, 50% 70%, 21% 92%, 32% 57%, 2% 35%, 39% 35%)',
    },
  },
];

export function getFrameWrapperStyle(
  shape: PosterFrameShape,
  width: number,
  borderWidth: number,
  borderColor: string,
): { outer: React.CSSProperties; inner: React.CSSProperties; isClipped: boolean } {
  const height = shape === 'oval' ? Math.round(width * 1.22) : shape === 'arch' ? Math.round(width * 1.18) : width;

  if (shape === 'circle') {
    return {
      isClipped: false,
      outer: {
        width,
        height,
        borderRadius: '9999px',
        border: borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : 'none',
        boxShadow: '0 8px 24px rgba(0,0,0,0.32)',
        overflow: 'hidden',
      },
      inner: { borderRadius: '9999px' },
    };
  }
  if (shape === 'square') {
    return {
      isClipped: false,
      outer: {
        width,
        height,
        borderRadius: '3px',
        border: borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : 'none',
        boxShadow: '0 8px 24px rgba(0,0,0,0.32)',
        overflow: 'hidden',
      },
      inner: { borderRadius: '2px' },
    };
  }
  if (shape === 'rounded') {
    const r = Math.max(10, Math.round(width * 0.16));
    return {
      isClipped: false,
      outer: {
        width,
        height,
        borderRadius: `${r}px`,
        border: borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : 'none',
        boxShadow: '0 8px 24px rgba(0,0,0,0.32)',
        overflow: 'hidden',
      },
      inner: { borderRadius: `${Math.max(6, r - borderWidth)}px` },
    };
  }
  if (shape === 'oval') {
    return {
      isClipped: false,
      outer: {
        width,
        height,
        borderRadius: '50% / 50%',
        border: borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : 'none',
        boxShadow: '0 8px 24px rgba(0,0,0,0.32)',
        overflow: 'hidden',
      },
      inner: { borderRadius: '50% / 50%' },
    };
  }
  if (shape === 'arch') {
    return {
      isClipped: false,
      outer: {
        width,
        height,
        borderRadius: '999px 999px 10px 10px',
        border: borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : 'none',
        boxShadow: '0 8px 24px rgba(0,0,0,0.32)',
        overflow: 'hidden',
      },
      inner: { borderRadius: '999px 999px 8px 8px' },
    };
  }

  // Polygon shapes — simulate crisp border via background padding wrapper
  const polygonMap: Record<'hexagon' | 'diamond' | 'heart' | 'star', string> = {
    hexagon: 'polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)',
    diamond: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
    heart:
      'polygon(50% 92%, 14% 58%, 4% 40%, 6% 22%, 18% 10%, 34% 10%, 50% 24%, 66% 10%, 82% 10%, 94% 22%, 96% 40%, 86% 58%)',
    star: 'polygon(50% 2%, 61% 35%, 98% 35%, 68% 57%, 79% 92%, 50% 70%, 21% 92%, 32% 57%, 2% 35%, 39% 35%)',
  };

  const clip = polygonMap[shape];
  return {
    isClipped: true,
    outer: {
      width,
      height,
      padding: borderWidth > 0 ? borderWidth : 0,
      backgroundColor: borderWidth > 0 ? borderColor : 'transparent',
      clipPath: clip,
      filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.36))',
    },
    inner: {
      width: '100%',
      height: '100%',
      clipPath: clip,
    },
  };
}

export type PosterSizeId =
  | 'square'
  | 'status'
  | 'portrait'
  | 'landscape'
  | 'a4'
  | 'a4-land'
  | 'a3'
  | 'card-5x7'
  | 'photo-4x6'
  | 'flyer-3x2';

export interface PosterSizeOption {
  id: PosterSizeId;
  label: string;
  shortLabel: string;
  dims: string;
  category: 'Social' | 'Print' | 'Card';
  aspectRatio: string;
  maxWidth: number;
  printSize: string;
}

export const POSTER_SIZES: PosterSizeOption[] = [
  { id: 'square', label: 'Square post', shortLabel: 'Square post', dims: '1080 × 1080 px (1:1)', category: 'Social', aspectRatio: '1 / 1', maxWidth: 540, printSize: '210mm 210mm' },
  { id: 'status', label: 'WhatsApp Status / Story', shortLabel: 'Status 9:16', dims: '1080 × 1920 px (9:16)', category: 'Social', aspectRatio: '9 / 16', maxWidth: 360, printSize: '148mm 263mm' },
  { id: 'portrait', label: 'Portrait post (Insta/FB)', shortLabel: 'Portrait 4:5', dims: '1080 × 1350 px (4:5)', category: 'Social', aspectRatio: '4 / 5', maxWidth: 460, printSize: '200mm 250mm' },
  { id: 'landscape', label: 'Landscape banner / YouTube', shortLabel: 'Banner 16:9', dims: '1280 × 720 px (16:9)', category: 'Social', aspectRatio: '16 / 9', maxWidth: 640, printSize: '297mm 167mm' },
  { id: 'a4', label: 'A4 Portrait Print', shortLabel: 'A4 Portrait', dims: '210 × 297 mm', category: 'Print', aspectRatio: '210 / 297', maxWidth: 460, printSize: 'A4 portrait' },
  { id: 'a4-land', label: 'A4 Landscape Print', shortLabel: 'A4 Landscape', dims: '297 × 210 mm', category: 'Print', aspectRatio: '297 / 210', maxWidth: 620, printSize: 'A4 landscape' },
  { id: 'a3', label: 'A3 Wall Poster', shortLabel: 'A3 Poster', dims: '297 × 420 mm', category: 'Print', aspectRatio: '297 / 420', maxWidth: 460, printSize: 'A3 portrait' },
  { id: 'card-5x7', label: '5 × 7 inch Greeting Card', shortLabel: '5 × 7 inch', dims: '127 × 178 mm', category: 'Card', aspectRatio: '5 / 7', maxWidth: 440, printSize: '5in 7in' },
  { id: 'photo-4x6', label: '4 × 6 inch Photo Print', shortLabel: '4 × 6 inch', dims: '102 × 152 mm', category: 'Card', aspectRatio: '4 / 6', maxWidth: 420, printSize: '4in 6in' },
  { id: 'flyer-3x2', label: 'Visiting / Mini Flyer', shortLabel: 'Flyer 3:2', dims: '150 × 100 mm (3:2)', category: 'Card', aspectRatio: '3 / 2', maxWidth: 600, printSize: '150mm 100mm' },
];

export type SymbolCategory = 'all' | 'gods' | 'borders' | 'flowers' | 'festival' | 'birthday' | 'icons';

export interface PosterSymbolDef {
  id: string;
  name: string;
  hindi: string;
  category: Exclude<SymbolCategory, 'all'>;
  defaultColor: string;
  defaultSize: number;
  tags: string;
}

export const SYMBOL_CATEGORIES: { id: SymbolCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'gods', label: 'Gods & Shubh' },
  { id: 'borders', label: 'Borders & corners' },
  { id: 'flowers', label: 'Flowers' },
  { id: 'festival', label: 'Festival' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'icons', label: 'Small icons' },
];

export const POSTER_SYMBOLS: PosterSymbolDef[] = [
  // GODS & SHUBH
  { id: 'ganesh', name: 'Shri Ganesh', hindi: 'गणेश जी', category: 'gods', defaultColor: '#f5b942', defaultSize: 110, tags: 'ganesh ganpati god bhagwan shubh diwali' },
  { id: 'om', name: 'Om (ॐ)', hindi: 'ॐ', category: 'gods', defaultColor: '#f5b942', defaultSize: 90, tags: 'om aum shiv hindu mantra god' },
  { id: 'swastika', name: 'Swastika', hindi: 'स्वास्तिक', category: 'gods', defaultColor: '#f59e0b', defaultSize: 80, tags: 'swastika shubh labh diwali puja' },
  { id: 'kalash', name: 'Mangal Kalash', hindi: 'कलश', category: 'gods', defaultColor: '#f5b942', defaultSize: 96, tags: 'kalash coconut puja navratri diwali griha pravesh' },
  { id: 'trishul', name: 'Trishul & Damru', hindi: 'त्रिशूल', category: 'gods', defaultColor: '#fbbf24', defaultSize: 96, tags: 'trishul shiv mahadev damru mahashivratri' },
  { id: 'shivling', name: 'Shivling', hindi: 'शिवलिंग', category: 'gods', defaultColor: '#e2e8f0', defaultSize: 96, tags: 'shivling shiv bholenath sawan mahashivratri' },
  { id: 'bansuri', name: 'Flute & Morpankh', hindi: 'बांसुरी मोरपंख', category: 'gods', defaultColor: '#22d3ee', defaultSize: 120, tags: 'krishna flute bansuri morpankh janmashtami' },
  { id: 'paduka', name: 'Laxmi Paduka', hindi: 'लक्ष्मी चरण', category: 'gods', defaultColor: '#facc15', defaultSize: 88, tags: 'laxmi paduka charan diwali dhanteras' },
  { id: 'shankh', name: 'Shankh', hindi: 'शंख', category: 'gods', defaultColor: '#fef3c7', defaultSize: 92, tags: 'shankh conch vishnu puja aarti' },
  { id: 'lotus', name: 'Sacred Lotus', hindi: 'कमल फूल', category: 'gods', defaultColor: '#f472b6', defaultSize: 96, tags: 'lotus kamal laxmi saraswati buddha' },
  { id: 'gada', name: 'Hanuman Gada', hindi: 'हनुमान गदा', category: 'gods', defaultColor: '#f97316', defaultSize: 96, tags: 'hanuman gada ram navami bajrangbali' },
  { id: 'ram-bow', name: 'Shri Ram Dhanush', hindi: 'धनुष बाण', category: 'gods', defaultColor: '#f59e0b', defaultSize: 112, tags: 'ram dhanush bow dussehra diwali ayodhya' },
  { id: 'sun-god', name: 'Surya Dev', hindi: 'सूर्य देव', category: 'gods', defaultColor: '#fbbf24', defaultSize: 100, tags: 'sun surya chhath makar sankranti' },
  { id: 'eid-moon', name: 'Eid Crescent', hindi: 'चाँद तारा', category: 'gods', defaultColor: '#fde047', defaultSize: 96, tags: 'eid ramzan moon crescent islam star' },
  { id: 'ik-onkar', name: 'Ik Onkar (ੴ)', hindi: 'ੴ', category: 'gods', defaultColor: '#f5b942', defaultSize: 88, tags: 'ik onkar sikh guru nanak gurpurab' },
  { id: 'cross', name: 'Holy Cross', hindi: 'क्रॉस', category: 'gods', defaultColor: '#fde68a', defaultSize: 88, tags: 'cross jesus christmas christian easter' },
  { id: 'ahimsa', name: 'Jain Ahimsa', hindi: 'अहिंसा हाथ', category: 'gods', defaultColor: '#f5b942', defaultSize: 88, tags: 'jain mahavir ahimsa hand' },
  { id: 'shubh-labh', name: 'Shubh-Labh Badge', hindi: 'शुभ लाभ', category: 'gods', defaultColor: '#f5b942', defaultSize: 115, tags: 'shubh labh diwali badge' },
  { id: 'diya', name: 'Golden Diya', hindi: 'दीपक', category: 'gods', defaultColor: '#fbbf24', defaultSize: 86, tags: 'diya deepak lamp diwali light' },

  // BORDERS & CORNERS
  { id: 'paisley', name: 'Paisley', hindi: 'कैरी', category: 'borders', defaultColor: '#f5b942', defaultSize: 90, tags: 'paisley kairi border corner wedding' },
  { id: 'corner-floral', name: 'Floral Corner', hindi: 'कोना', category: 'borders', defaultColor: '#f5b942', defaultSize: 96, tags: 'corner kona floral border' },
  { id: 'corner-royal', name: 'Royal Corner', hindi: 'शाही कोना', category: 'borders', defaultColor: '#fbbf24', defaultSize: 96, tags: 'corner royal border gold' },
  { id: 'frame-corner', name: 'Ornate Frame', hindi: 'फ्रेम', category: 'borders', defaultColor: '#f5b942', defaultSize: 220, tags: 'frame border square gold' },
  { id: 'circle-frame', name: 'Gold Circle Frame', hindi: 'गोल फ्रेम', category: 'borders', defaultColor: '#d4af37', defaultSize: 165, tags: 'circle gol frame gold ring' },
  { id: 'mandala', name: 'Royal Mandala', hindi: 'मंडल', category: 'borders', defaultColor: '#f5b942', defaultSize: 150, tags: 'mandala chakra round art background' },
  { id: 'divider-royal', name: 'Royal Divider', hindi: 'डिवाइडर', category: 'borders', defaultColor: '#f5b942', defaultSize: 180, tags: 'divider line ornament border' },
  { id: 'toran', name: 'Mango Toran', hindi: 'तोरण', category: 'borders', defaultColor: '#f97316', defaultSize: 240, tags: 'toran bandhanwar garland door diwali' },
  { id: 'garland', name: 'Marigold Garland', hindi: 'गेंदे की लड़ी', category: 'borders', defaultColor: '#fb923c', defaultSize: 150, tags: 'marigold ladi garland genda flower' },
  { id: 'jharokha', name: 'Jharokha Arch', hindi: 'झरोखा फ्रेम', category: 'borders', defaultColor: '#f5b942', defaultSize: 195, tags: 'jharokha arch frame temple wedding' },
  { id: 'vine', name: 'Floral Vine', hindi: 'बेल', category: 'borders', defaultColor: '#86efac', defaultSize: 140, tags: 'vine bel leaf border' },

  // FLOWERS
  { id: 'marigold', name: 'Marigold', hindi: 'गेंदा फूल', category: 'flowers', defaultColor: '#f97316', defaultSize: 78, tags: 'marigold genda flower' },
  { id: 'rose', name: 'Red Rose', hindi: 'गुलाब', category: 'flowers', defaultColor: '#f43f5e', defaultSize: 82, tags: 'rose gulab flower love' },
  { id: 'hibiscus', name: 'Hibiscus', hindi: 'गुड़हल', category: 'flowers', defaultColor: '#ef4444', defaultSize: 80, tags: 'hibiscus gudhal durga kali puja flower' },
  { id: 'garland-bouquet', name: 'Flower Bouquet', hindi: 'गुलदस्ता', category: 'flowers', defaultColor: '#ec4899', defaultSize: 100, tags: 'bouquet guldasta flowers gift' },

  // FESTIVAL
  { id: 'xmas-tree', name: 'Christmas Tree', hindi: 'क्रिसमस ट्री', category: 'festival', defaultColor: '#22c55e', defaultSize: 115, tags: 'christmas tree xmas santa' },
  { id: 'kite', name: 'Patang (Kite)', hindi: 'पतंग', category: 'festival', defaultColor: '#38bdf8', defaultSize: 90, tags: 'kite patang makar sankranti lohri' },
  { id: 'rakhi', name: 'Rakhi', hindi: 'राखी', category: 'festival', defaultColor: '#f43f5e', defaultSize: 105, tags: 'rakhi rakshabandhan brother sister' },
  { id: 'rangoli', name: 'Rangoli', hindi: 'रंगोली', category: 'festival', defaultColor: '#f59e0b', defaultSize: 120, tags: 'rangoli kolam diwali festival' },
  { id: 'lantern', name: 'Festival Lantern', hindi: 'कंदील / लालटेन', category: 'festival', defaultColor: '#f59e0b', defaultSize: 92, tags: 'lantern kandil eid diwali' },
  { id: 'tricolor-ribbon', name: 'Tricolor Ribbon', hindi: 'तिरंगा रिबन', category: 'festival', defaultColor: '#f97316', defaultSize: 120, tags: 'india flag tiranga 15 august 26 january' },
  { id: 'holi-splash', name: 'Holi Gulal', hindi: 'गुलाल', category: 'festival', defaultColor: '#ec4899', defaultSize: 108, tags: 'holi gulal color splash' },

  // BIRTHDAY
  { id: 'cake', name: 'Birthday Cake', hindi: 'केक', category: 'birthday', defaultColor: '#f472b6', defaultSize: 105, tags: 'cake birthday janamdin party' },
  { id: 'balloons', name: 'Party Balloons', hindi: 'गुब्बारे', category: 'birthday', defaultColor: '#38bdf8', defaultSize: 100, tags: 'balloons gubbare birthday party' },
  { id: 'gift', name: 'Gift Box', hindi: 'उपहार', category: 'birthday', defaultColor: '#ef4444', defaultSize: 88, tags: 'gift box christmas birthday' },
  { id: 'crown', name: 'Royal Crown', hindi: 'ताज', category: 'birthday', defaultColor: '#fbbf24', defaultSize: 88, tags: 'crown taj king queen birthday' },

  // SMALL ICONS
  { id: 'heart', name: 'Heart', hindi: 'दिल', category: 'icons', defaultColor: '#f43f5e', defaultSize: 66, tags: 'heart dil love' },
  { id: 'sparkle', name: 'Gold Star', hindi: 'सितारा', category: 'icons', defaultColor: '#fde047', defaultSize: 64, tags: 'star sparkle sitara' },
  { id: 'dove', name: 'Peace Dove', hindi: 'कबूतर', category: 'icons', defaultColor: '#ffffff', defaultSize: 84, tags: 'dove peace pigeon' },
  { id: 'bell', name: 'Temple Bell', hindi: 'घंटी', category: 'icons', defaultColor: '#f5b942', defaultSize: 78, tags: 'bell ghanti temple christmas' },
  { id: 'flag-india', name: 'Ashoka Chakra', hindi: 'अशोक चक्र', category: 'icons', defaultColor: '#3b82f6', defaultSize: 84, tags: 'ashoka chakra india republic independence' },
];

export const POSTER_SHAPES: { id: string; label: string; defaultColor: string }[] = [
  { id: 'shape-circle', label: 'Circle', defaultColor: '#f5b942' },
  { id: 'shape-ring', label: 'Ring', defaultColor: '#f5b942' },
  { id: 'shape-rect', label: 'Rectangle', defaultColor: '#0f172a' },
  { id: 'shape-pill', label: 'Pill Badge', defaultColor: '#f5b942' },
  { id: 'shape-ribbon', label: 'Ribbon Banner', defaultColor: '#dc2626' },
  { id: 'shape-burst', label: 'Offer Burst', defaultColor: '#facc15' },
  { id: 'shape-arch', label: 'Arch Card', defaultColor: '#ffffff' },
  { id: 'shape-diamond', label: 'Diamond', defaultColor: '#fbbf24' },
];

export const PosterSymbolArt: React.FC<{ id: string; color?: string; size?: number }> = ({
  id,
  color = '#f5b942',
  size = 90,
}) => {
  const s = { width: size, height: size, display: 'block' };

  switch (id) {
    case 'ganesh':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <circle cx="60" cy="60" r="52" fill={color} opacity="0.16" />
          {/* Ears */}
          <path d="M35 45 C14 38 10 66 28 74 C36 77 42 68 42 58 Z" fill={color} />
          <path d="M85 45 C106 38 110 66 92 74 C84 77 78 68 78 58 Z" fill={color} />
          {/* Crown */}
          <path d="M40 38 L46 18 L60 8 L74 18 L80 38 Z" fill={color} stroke="#7c2d12" strokeWidth="1.8" />
          <circle cx="60" cy="24" r="4" fill="#dc2626" />
          <path d="M38 39 H82" stroke="#fef3c7" strokeWidth="3" strokeLinecap="round" />
          {/* Head & Trunk */}
          <path d="M38 42 C38 28 82 28 82 42 C84 58 76 68 67 73 C66 86 73 98 84 96 C91 95 94 86 88 83 C84 81 80 86 82 90" fill={color} stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" />
          <path d="M38 42 C36 58 44 68 53 73 C53 90 60 108 78 106 C92 104 98 90 91 81" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" />
          {/* Tilak */}
          <path d="M60 40 V52 M54 44 Q60 50 66 44" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <circle cx="60" cy="49" r="2.2" fill="#dc2626" />
          {/* Eyes */}
          <ellipse cx="49" cy="52" rx="4" ry="2.2" fill="#451a03" />
          <ellipse cx="71" cy="52" rx="4" ry="2.2" fill="#451a03" />
          {/* Tusks */}
          <path d="M51 67 Q44 74 47 78" stroke="#fffbeb" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M69 67 Q75 72 72 75" stroke="#fffbeb" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          {/* Garland/base */}
          <path d="M36 94 Q60 112 84 94" stroke="#f97316" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'om':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <circle cx="60" cy="60" r="52" fill={color} opacity="0.14" stroke={color} strokeWidth="2.5" />
          <text x="60" y="84" textAnchor="middle" fill={color} fontSize="76" fontWeight="900" fontFamily="'Noto Sans Devanagari', serif">
            ॐ
          </text>
        </svg>
      );

    case 'swastika':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path
            d="M60 18 V102 M18 60 H102 M60 18 H94 M102 60 V94 M60 102 H26 M18 60 V26"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="40" cy="40" r="6" fill={color} />
          <circle cx="80" cy="40" r="6" fill={color} />
          <circle cx="40" cy="80" r="6" fill={color} />
          <circle cx="80" cy="80" r="6" fill={color} />
        </svg>
      );

    case 'kalash':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          {/* Mango leaves */}
          <path d="M60 44 C42 26 24 22 18 34 C30 38 42 44 52 50 Z" fill="#16a34a" />
          <path d="M60 44 C78 26 96 22 102 34 C90 38 78 44 68 50 Z" fill="#15803d" />
          <path d="M60 44 C46 18 38 14 34 22 C44 28 50 38 56 48 Z" fill="#22c55e" />
          <path d="M60 44 C74 18 82 14 86 22 C76 28 70 38 64 48 Z" fill="#16a34a" />
          {/* Coconut */}
          <ellipse cx="60" cy="34" rx="18" ry="20" fill="#92400e" stroke="#451a03" strokeWidth="1.5" />
          <path d="M46 28 Q60 18 74 28" stroke="#b45309" strokeWidth="2" fill="none" />
          {/* Pot rim */}
          <path d="M38 50 H82 L76 60 H44 Z" fill={color} stroke="#7c2d12" strokeWidth="1.5" />
          {/* Pot body */}
          <path d="M44 60 C24 68 24 102 60 108 C96 102 96 68 76 60 Z" fill={color} stroke="#7c2d12" strokeWidth="2" />
          {/* Sacred Swastika / band */}
          <path d="M31 79 Q60 88 89 79" stroke="#dc2626" strokeWidth="3.5" fill="none" />
          <path d="M60 66 V98 M47 82 H73" stroke="#dc2626" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="52" cy="74" r="2.2" fill="#dc2626" />
          <circle cx="68" cy="74" r="2.2" fill="#dc2626" />
          <circle cx="52" cy="90" r="2.2" fill="#dc2626" />
          <circle cx="68" cy="90" r="2.2" fill="#dc2626" />
          {/* Base */}
          <ellipse cx="60" cy="108" rx="22" ry="5" fill="#92400e" opacity="0.5" />
        </svg>
      );

    case 'trishul':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M60 10 V110" stroke={color} strokeWidth="6" strokeLinecap="round" />
          <path d="M60 8 L53 26 H67 Z" fill={color} />
          <path d="M60 60 C34 60 28 38 34 22 C36 16 42 20 40 28 C37 40 44 50 60 50 C76 50 83 40 80 28 C78 20 84 16 86 22 C92 38 86 60 60 60 Z" fill={color} />
          {/* Damru */}
          <path d="M40 70 L60 80 L40 90 Z" fill="#92400e" stroke={color} strokeWidth="2" />
          <path d="M80 70 L60 80 L80 90 Z" fill="#92400e" stroke={color} strokeWidth="2" />
          <circle cx="60" cy="80" r="4" fill="#ef4444" />
          {/* Tripund */}
          <path d="M48 64 H72" stroke="#f8fafc" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'shivling':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          {/* Linga */}
          <rect x="44" y="20" width="32" height="58" rx="16" fill="#334155" stroke={color} strokeWidth="2.5" />
          {/* Tripund */}
          <path d="M49 38 H71 M49 44 H71 M49 50 H71" stroke="#f8fafc" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="60" cy="44" r="3" fill="#ef4444" />
          {/* Yoni base */}
          <path d="M18 76 H104 L92 92 H28 Z" fill="#475569" stroke={color} strokeWidth="2" />
          <path d="M22 92 H98 V104 H22 Z" fill="#1e293b" stroke={color} strokeWidth="2" />
          {/* Flower on top */}
          <circle cx="60" cy="18" r="6" fill="#f43f5e" />
          <circle cx="60" cy="18" r="2.2" fill="#fde047" />
        </svg>
      );

    case 'bansuri':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          {/* Morpankh */}
          <path d="M84 44 C78 16 102 6 108 26 C112 40 94 52 84 44 Z" fill="#0d9488" />
          <ellipse cx="95" cy="26" rx="10" ry="13" fill="#0284c7" />
          <ellipse cx="95" cy="25" rx="6" ry="8" fill="#1e3a8a" />
          <circle cx="95" cy="24" r="3.5" fill="#facc15" />
          {/* Flute */}
          <g transform="rotate(-24 60 65)">
            <rect x="10" y="57" width="100" height="14" rx="7" fill={color} stroke="#78350f" strokeWidth="2" />
            {[32, 46, 60, 74, 88].map((x) => (
              <circle key={x} cx={x} cy="64" r="3" fill="#451a03" />
            ))}
            <path d="M22 57 V71 M26 57 V71" stroke="#dc2626" strokeWidth="2.5" />
          </g>
        </svg>
      );

    case 'paduka':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <g transform="rotate(-10 40 60)">
            <ellipse cx="38" cy="68" rx="16" ry="26" fill={color} />
            {[24, 31, 38, 45, 51].map((x, i) => (
              <circle key={x} cx={x} cy={i === 0 ? 33 : 30 + i * 2.5} r={i === 0 ? 5.5 : 3.6} fill={color} />
            ))}
            <circle cx="38" cy="62" r="4" fill="#dc2626" />
          </g>
          <g transform="rotate(10 80 60)">
            <ellipse cx="82" cy="68" rx="16" ry="26" fill={color} />
            {[96, 89, 82, 75, 69].map((x, i) => (
              <circle key={x} cx={x} cy={i === 0 ? 33 : 30 + i * 2.5} r={i === 0 ? 5.5 : 3.6} fill={color} />
            ))}
            <circle cx="82" cy="62" r="4" fill="#dc2626" />
          </g>
        </svg>
      );

    case 'shankh':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M18 62 C26 24 72 16 96 44 C106 56 108 72 94 82 C74 96 34 94 18 62 Z" fill={color} stroke="#92400e" strokeWidth="2" />
          <path d="M32 60 Q60 36 86 60 Q62 80 32 60 Z" fill="#f9a8d4" opacity="0.55" />
          <path d="M40 34 Q46 60 40 86 M58 28 Q64 58 58 88 M76 34 Q82 58 76 80" stroke="#b45309" strokeWidth="1.8" fill="none" opacity="0.45" />
        </svg>
      );

    case 'lotus':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M60 88 C36 88 12 72 8 54 C28 52 46 66 60 88 Z" fill={color} opacity="0.82" />
          <path d="M60 88 C84 88 108 72 112 54 C92 52 74 66 60 88 Z" fill={color} opacity="0.82" />
          <path d="M60 88 C32 76 22 44 26 30 C44 38 56 58 60 88 Z" fill={color} opacity="0.92" />
          <path d="M60 88 C88 76 98 44 94 30 C76 38 64 58 60 88 Z" fill={color} opacity="0.92" />
          <path d="M60 88 C42 62 44 32 60 16 C76 32 78 62 60 88 Z" fill={color} stroke="#fef3c7" strokeWidth="1.2" />
          <ellipse cx="60" cy="92" rx="34" ry="7" fill="#15803d" opacity="0.7" />
        </svg>
      );

    case 'gada':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M60 14 L56 26 H64 Z" fill={color} />
          <circle cx="60" cy="48" r="26" fill={color} stroke="#7c2d12" strokeWidth="2.5" />
          <path d="M60 22 V74 M34 48 H86 M42 30 Q60 48 42 66 M78 30 Q60 48 78 66" stroke="#7c2d12" strokeWidth="2" fill="none" opacity="0.6" />
          <rect x="55" y="72" width="10" height="34" rx="4" fill={color} stroke="#7c2d12" strokeWidth="2" />
          <ellipse cx="60" cy="108" rx="12" ry="5" fill={color} stroke="#7c2d12" strokeWidth="1.5" />
        </svg>
      );

    case 'ram-bow':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M36 16 C92 22 92 98 36 104" stroke={color} strokeWidth="7" fill="none" strokeLinecap="round" />
          <line x1="36" y1="16" x2="36" y2="104" stroke="#fef3c7" strokeWidth="2" />
          <line x1="16" y1="60" x2="104" y2="60" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M108 60 L92 50 V70 Z" fill={color} />
          <path d="M18 60 L8 50 M18 60 L8 70" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'sun-god':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          {Array.from({ length: 16 }).map((_, i) => (
            <polygon
              key={i}
              points="60,4 54,28 66,28"
              fill={color}
              transform={`rotate(${i * 22.5} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="30" fill={color} stroke="#92400e" strokeWidth="2" />
          <circle cx="50" cy="56" r="3" fill="#7c2d12" />
          <circle cx="70" cy="56" r="3" fill="#7c2d12" />
          <path d="M48 68 Q60 78 72 68" stroke="#7c2d12" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'eid-moon':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M74 20 A40 40 0 1 0 74 100 A32 32 0 1 1 74 20 Z" fill={color} />
          <polygon points="82,42 86,52 97,52 88,58 91,68 82,62 73,68 76,58 67,52 78,52" fill={color} />
        </svg>
      );

    case 'ik-onkar':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <circle cx="60" cy="60" r="52" fill={color} opacity="0.14" stroke={color} strokeWidth="2.5" />
          <text x="60" y="84" textAnchor="middle" fill={color} fontSize="72" fontWeight="900" fontFamily="'Noto Sans Gurmukhi', sans-serif">
            ੴ
          </text>
        </svg>
      );

    case 'cross':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <rect x="49" y="14" width="22" height="92" rx="4" fill={color} />
          <rect x="22" y="34" width="76" height="20" rx="4" fill={color} />
          <circle cx="60" cy="44" r="6" fill="#fef9c3" />
        </svg>
      );

    case 'ahimsa':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M40 94 V48 C40 40 48 40 48 48 V60 M48 56 V26 C48 18 56 18 56 26 V56 M56 54 V20 C56 12 65 12 65 20 V54 M65 56 V28 C65 20 73 20 73 28 V60 M73 64 V44 C73 36 82 38 82 46 V80 C82 98 68 106 54 106 C44 106 40 100 40 94 Z" fill={color} opacity="0.2" stroke={color} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="60" cy="76" r="14" fill="none" stroke={color} strokeWidth="3.5" />
          <text x="60" y="81" textAnchor="middle" fontSize="11" fontWeight="800" fill={color}>अहिंसा</text>
        </svg>
      );

    case 'shubh-labh':
      return (
        <svg viewBox="0 0 180 70" style={{ width: size, height: Math.round(size * 0.4), display: 'block' }}>
          <rect x="3" y="4" width="174" height="62" rx="14" fill="#7f1d1d" stroke={color} strokeWidth="3.5" />
          <text x="48" y="45" textAnchor="middle" fill={color} fontSize="26" fontWeight="900" fontFamily="'Noto Sans Devanagari', sans-serif">
            शुभ
          </text>
          <text x="90" y="46" textAnchor="middle" fill="#fde047" fontSize="24">
            卐
          </text>
          <text x="132" y="45" textAnchor="middle" fill={color} fontSize="26" fontWeight="900" fontFamily="'Noto Sans Devanagari', sans-serif">
            लाभ
          </text>
        </svg>
      );

    case 'diya':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M60 12 C46 36 46 54 60 60 C74 54 74 36 60 12 Z" fill="#fb923c" />
          <path d="M60 24 C52 40 52 50 60 56 C68 50 68 40 60 24 Z" fill="#fef08a" />
          <path d="M18 66 Q60 90 102 66 L90 96 Q60 110 30 96 Z" fill={color} stroke="#7c2d12" strokeWidth="2" />
          <path d="M26 76 Q60 94 94 76" stroke="#dc2626" strokeWidth="3" fill="none" />
        </svg>
      );

    // BORDERS & CORNERS
    case 'paisley':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M66 12 C28 14 14 54 26 86 C36 108 72 114 92 92 C110 72 100 44 78 46 C62 48 56 64 66 74 C74 80 86 72 82 62" fill="none" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M56 32 C34 40 28 68 44 86 C58 100 80 94 84 80" fill={color} opacity="0.22" />
          <circle cx="54" cy="58" r="7" fill={color} />
          <circle cx="42" cy="76" r="4.5" fill={color} />
          <circle cx="68" cy="28" r="4" fill={color} />
        </svg>
      );

    case 'corner-floral':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M8 104 V8 H104" stroke={color} strokeWidth="3.5" fill="none" />
          <path d="M16 88 V16 H88" stroke={color} strokeWidth="1.8" fill="none" strokeDasharray="4 4" />
          <path d="M12 12 C34 10 46 24 44 44 C24 46 10 34 12 12 Z" fill={color} />
          <path d="M44 12 C62 8 76 16 82 26 C66 28 52 24 44 12 Z" fill={color} opacity="0.85" />
          <path d="M12 44 C8 62 16 76 26 82 C28 66 24 52 12 44 Z" fill={color} opacity="0.85" />
          <circle cx="28" cy="28" r="6" fill="#fef3c7" opacity="0.7" />
        </svg>
      );

    case 'corner-royal':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M10 10 L58 10 Q42 28 28 28 Q28 42 10 58 Z" fill={color} />
          <path d="M10 10 Q80 10 100 18 M10 10 Q10 80 18 100" stroke={color} strokeWidth="3" fill="none" />
          <circle cx="68" cy="18" r="4" fill={color} />
          <circle cx="18" cy="68" r="4" fill={color} />
          <circle cx="42" cy="42" r="5" fill={color} />
        </svg>
      );

    case 'frame-corner':
      return (
        <svg viewBox="0 0 200 200" style={s}>
          <rect x="8" y="8" width="184" height="184" fill="none" stroke={color} strokeWidth="3" />
          <rect x="16" y="16" width="168" height="168" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="6 4" />
          {[[8, 8], [192, 8], [8, 192], [192, 192]].map(([cx, cy]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r="7" fill={color} />
            </g>
          ))}
        </svg>
      );

    case 'circle-frame':
      return (
        <svg viewBox="0 0 160 160" style={s}>
          <circle cx="80" cy="80" r="70" fill="none" stroke={color} strokeWidth="6" />
          <circle cx="80" cy="80" r="61" fill="none" stroke={color} strokeWidth="2" strokeDasharray="5 5" />
          {Array.from({ length: 16 }).map((_, i) => (
            <circle key={i} cx="80" cy="10" r="3" fill={color} transform={`rotate(${i * 22.5} 80 80)`} />
          ))}
        </svg>
      );

    case 'mandala':
      return (
        <svg viewBox="0 0 160 160" style={s}>
          <circle cx="80" cy="80" r="72" fill="none" stroke={color} strokeWidth="1.8" strokeDasharray="4 4" />
          {Array.from({ length: 12 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * 30} 80 80)`}>
              <path d="M80 12 Q96 36 80 58 Q64 36 80 12 Z" fill={color} opacity="0.28" stroke={color} strokeWidth="1.5" />
              <circle cx="80" cy="24" r="2.5" fill={color} />
            </g>
          ))}
          <circle cx="80" cy="80" r="26" fill="none" stroke={color} strokeWidth="2" />
          <circle cx="80" cy="80" r="14" fill={color} opacity="0.4" />
        </svg>
      );

    case 'divider-royal':
      return (
        <svg viewBox="0 0 220 40" style={{ width: size, height: Math.round(size * 0.2), display: 'block' }}>
          <line x1="8" y1="20" x2="88" y2="20" stroke={color} strokeWidth="2.5" />
          <line x1="132" y1="20" x2="212" y2="20" stroke={color} strokeWidth="2.5" />
          <polygon points="110,5 124,20 110,35 96,20" fill={color} />
          <circle cx="84" cy="20" r="4" fill={color} />
          <circle cx="136" cy="20" r="4" fill={color} />
          <circle cx="110" cy="20" r="4" fill="#fef3c7" opacity="0.7" />
        </svg>
      );

    case 'toran':
      return (
        <svg viewBox="0 0 260 60" style={{ width: size, height: Math.round(size * 0.24), display: 'block' }}>
          <path d="M0 10 Q130 22 260 10" stroke="#92400e" strokeWidth="4" fill="none" />
          {Array.from({ length: 11 }).map((_, i) => {
            const x = 18 + i * 22;
            return (
              <g key={i}>
                <path d={`M${x} 13 Q${x - 8} 34 ${x} 48 Q${x + 8} 34 ${x} 13 Z`} fill={i % 2 === 0 ? '#16a34a' : '#15803d'} />
                <circle cx={x} cy="16" r="6" fill={i % 2 === 0 ? '#f97316' : '#facc15'} />
              </g>
            );
          })}
        </svg>
      );

    case 'garland':
      return (
        <svg viewBox="0 0 40 160" style={{ width: Math.round(size * 0.26), height: size, display: 'block' }}>
          <line x1="20" y1="0" x2="20" y2="144" stroke="#92400e" strokeWidth="2" />
          {[14, 30, 46, 62, 78, 94, 110, 126].map((y, i) => (
            <circle key={y} cx="20" cy={y} r={i % 2 === 0 ? 10 : 8} fill={i % 3 === 0 ? '#facc15' : '#f97316'} stroke="#c2410c" strokeWidth="1" />
          ))}
          <polygon points="20,136 12,154 28,154" fill="#dc2626" />
        </svg>
      );

    case 'jharokha':
      return (
        <svg viewBox="0 0 180 220" style={{ width: size, height: Math.round(size * 1.18), display: 'block' }}>
          <path d="M22 204 V88 Q22 46 66 36 Q84 22 90 12 Q96 22 114 36 Q158 46 158 88 V204" fill="none" stroke={color} strokeWidth="4.5" />
          <path d="M32 204 V92 Q32 56 70 46 Q86 34 90 24 Q94 34 110 46 Q148 56 148 92 V204" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="4 4" />
          <rect x="14" y="200" width="152" height="10" rx="3" fill={color} />
          <circle cx="90" cy="12" r="5" fill={color} />
        </svg>
      );

    case 'vine':
      return (
        <svg viewBox="0 0 160 40" style={{ width: size, height: Math.round(size * 0.28), display: 'block' }}>
          <path d="M8 22 Q40 4 80 22 T152 22" stroke={color} strokeWidth="3" fill="none" />
          {[28, 56, 84, 112, 138].map((x, i) => (
            <ellipse key={x} cx={x} cy={i % 2 === 0 ? 12 : 30} rx="9" ry="4.5" fill={color} transform={`rotate(${i % 2 === 0 ? -25 : 25} ${x} ${i % 2 === 0 ? 12 : 30})`} />
          ))}
        </svg>
      );

    // FLOWERS
    case 'marigold':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          {Array.from({ length: 12 }).map((_, i) => (
            <ellipse key={i} cx="60" cy="24" rx="14" ry="20" fill={color} transform={`rotate(${i * 30} 60 60)`} opacity="0.9" />
          ))}
          {Array.from({ length: 10 }).map((_, i) => (
            <ellipse key={i} cx="60" cy="36" rx="10" ry="14" fill="#fbbf24" transform={`rotate(${i * 36} 60 60)`} />
          ))}
          <circle cx="60" cy="60" r="14" fill="#b45309" />
        </svg>
      );

    case 'rose':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M60 64 Q44 96 60 112" stroke="#15803d" strokeWidth="4" fill="none" />
          <ellipse cx="42" cy="88" rx="16" ry="8" fill="#16a34a" transform="rotate(-25 42 88)" />
          <ellipse cx="76" cy="92" rx="14" ry="7" fill="#16a34a" transform="rotate(25 76 92)" />
          <circle cx="60" cy="46" r="28" fill={color} />
          <path d="M44 46 C44 30 76 30 76 46 C76 62 48 64 46 48 C46 38 64 36 66 46" fill="none" stroke="#881337" strokeWidth="3" />
        </svg>
      );

    case 'hibiscus':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="60" cy="30" rx="22" ry="28" fill={color} transform={`rotate(${a} 60 60)`} opacity="0.92" />
          ))}
          <circle cx="60" cy="60" r="12" fill="#7f1d1d" />
          <line x1="60" y1="60" x2="60" y2="28" stroke="#fde047" strokeWidth="3.5" />
          <circle cx="60" cy="26" r="4.5" fill="#facc15" />
        </svg>
      );

    case 'garland-bouquet':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M36 58 L60 110 L84 58 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <circle cx="42" cy="46" r="16" fill="#f43f5e" />
          <circle cx="78" cy="46" r="16" fill="#fbbf24" />
          <circle cx="60" cy="32" r="18" fill={color} />
          <circle cx="60" cy="54" r="14" fill="#fb923c" />
          <circle cx="60" cy="32" r="5" fill="#fef08a" />
        </svg>
      );

    // FESTIVAL
    case 'xmas-tree':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <rect x="52" y="92" width="16" height="18" fill="#78350f" />
          <polygon points="60,12 30,52 90,52" fill={color} />
          <polygon points="60,34 22,74 98,74" fill={color} opacity="0.92" />
          <polygon points="60,54 16,94 104,94" fill="#15803d" />
          <polygon points="60,4 64,14 74,14 66,20 69,30 60,24 51,30 54,20 46,14 56,14" fill="#facc15" />
          <circle cx="48" cy="46" r="4" fill="#ef4444" />
          <circle cx="72" cy="64" r="4" fill="#facc15" />
          <circle cx="42" cy="82" r="4" fill="#38bdf8" />
          <circle cx="78" cy="84" r="4" fill="#f43f5e" />
        </svg>
      );

    case 'kite':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <polygon points="60,12 100,52 60,92 20,52" fill={color} stroke="#ffffff" strokeWidth="2" />
          <line x1="60" y1="12" x2="60" y2="92" stroke="#ffffff" strokeWidth="2" />
          <path d="M20 52 Q60 36 100 52" stroke="#ffffff" strokeWidth="2" fill="none" />
          <polygon points="60,92 48,108 72,108" fill="#facc15" />
        </svg>
      );

    case 'rakhi':
      return (
        <svg viewBox="0 0 140 80" style={{ width: size, height: Math.round(size * 0.56), display: 'block' }}>
          <line x1="4" y1="40" x2="136" y2="40" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />
          <circle cx="70" cy="40" r="28" fill="#facc15" stroke={color} strokeWidth="4" />
          <circle cx="70" cy="40" r="18" fill={color} />
          <circle cx="70" cy="40" r="8" fill="#fef3c7" />
          <circle cx="30" cy="40" r="6" fill="#fbbf24" />
          <circle cx="110" cy="40" r="6" fill="#fbbf24" />
        </svg>
      );

    case 'rangoli':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
            <polygon key={a} points="60,8 46,38 74,38" fill={i % 2 === 0 ? color : '#ec4899'} transform={`rotate(${a} 60 60)`} />
          ))}
          <circle cx="60" cy="60" r="28" fill="#fef08a" />
          <circle cx="60" cy="60" r="16" fill="#ef4444" />
          <circle cx="60" cy="60" r="7" fill="#ffffff" />
        </svg>
      );

    case 'lantern':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <line x1="60" y1="4" x2="60" y2="24" stroke={color} strokeWidth="3" />
          <rect x="40" y="22" width="40" height="8" rx="3" fill={color} />
          <polygon points="34,30 86,30 96,60 80,92 40,92 24,60" fill="#fef08a" stroke={color} strokeWidth="4" />
          <rect x="44" y="92" width="32" height="8" rx="3" fill={color} />
          <line x1="50" y1="100" x2="46" y2="114" stroke="#ef4444" strokeWidth="3" />
          <line x1="60" y1="100" x2="60" y2="116" stroke="#facc15" strokeWidth="3" />
          <line x1="70" y1="100" x2="74" y2="114" stroke="#ef4444" strokeWidth="3" />
        </svg>
      );

    case 'tricolor-ribbon':
      return (
        <svg viewBox="0 0 160 60" style={{ width: size, height: Math.round(size * 0.38), display: 'block' }}>
          <path d="M8 18 Q80 4 152 18 V30 Q80 16 8 30 Z" fill="#f97316" />
          <path d="M8 28 Q80 14 152 28 V40 Q80 26 8 40 Z" fill="#ffffff" />
          <path d="M8 38 Q80 24 152 38 V50 Q80 36 8 50 Z" fill="#16a34a" />
          <circle cx="80" cy="30" r="6" fill="none" stroke="#1d4ed8" strokeWidth="2" />
        </svg>
      );

    case 'holi-splash':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <circle cx="52" cy="54" r="28" fill={color} opacity="0.85" />
          <circle cx="76" cy="46" r="22" fill="#facc15" opacity="0.8" />
          <circle cx="64" cy="76" r="24" fill="#06b6d4" opacity="0.8" />
          <circle cx="24" cy="32" r="8" fill="#8b5cf6" />
          <circle cx="98" cy="78" r="7" fill="#f97316" />
          <circle cx="32" cy="88" r="6" fill="#22c55e" />
        </svg>
      );

    // BIRTHDAY
    case 'cake':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <rect x="22" y="64" width="76" height="38" rx="6" fill={color} />
          <path d="M22 72 Q35 84 48 72 T72 72 T98 72" fill="#fff1f2" />
          <rect x="34" y="44" width="52" height="22" rx="5" fill="#fde68a" />
          {[46, 60, 74].map((x) => (
            <g key={x}>
              <rect x={x - 3} y="24" width="6" height="20" fill="#38bdf8" />
              <ellipse cx={x} cy="18" rx="4" ry="7" fill="#fb923c" />
            </g>
          ))}
          <rect x="14" y="102" width="92" height="8" rx="4" fill="#e2e8f0" />
        </svg>
      );

    case 'balloons':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M36 66 Q44 92 60 112 M60 54 Q60 88 60 112 M84 66 Q76 92 60 112" stroke="#cbd5e1" strokeWidth="1.8" fill="none" />
          <ellipse cx="36" cy="48" rx="18" ry="22" fill="#f43f5e" />
          <ellipse cx="84" cy="48" rx="18" ry="22" fill="#facc15" />
          <ellipse cx="60" cy="36" rx="20" ry="24" fill={color} />
        </svg>
      );

    case 'gift':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <rect x="24" y="46" width="72" height="58" rx="6" fill={color} />
          <rect x="18" y="34" width="84" height="16" rx="4" fill={color} stroke="#fef3c7" strokeWidth="1.5" />
          <rect x="53" y="34" width="14" height="70" fill="#facc15" />
          <path d="M60 34 C40 12 24 22 40 34 Z" fill="#facc15" />
          <path d="M60 34 C80 12 96 22 80 34 Z" fill="#facc15" />
        </svg>
      );

    case 'crown':
      return (
        <svg viewBox="0 0 120 100" style={{ width: size, height: Math.round(size * 0.8), display: 'block' }}>
          <polygon points="14,76 8,28 38,52 60,16 82,52 112,28 106,76" fill={color} stroke="#92400e" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="14" y="76" width="92" height="12" rx="4" fill={color} stroke="#92400e" strokeWidth="2" />
          <circle cx="60" cy="60" r="6" fill="#dc2626" />
          <circle cx="34" cy="64" r="4" fill="#0284c7" />
          <circle cx="86" cy="64" r="4" fill="#0284c7" />
        </svg>
      );

    // SMALL ICONS
    case 'heart':
      return (
        <svg viewBox="0 0 120 110" style={s}>
          <path d="M60 98 C28 74 10 54 10 34 C10 18 22 8 36 8 C46 8 55 14 60 24 C65 14 74 8 84 8 C98 8 110 18 110 34 C110 54 92 74 60 98 Z" fill={color} />
        </svg>
      );

    case 'sparkle':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <polygon points="60,6 74,44 114,44 82,68 94,108 60,84 26,108 38,68 6,44 46,44" fill={color} />
        </svg>
      );

    case 'dove':
      return (
        <svg viewBox="0 0 120 100" style={s}>
          <path d="M22 66 C40 60 44 40 62 34 C76 28 96 36 106 24 C98 44 84 62 66 72 C52 80 34 80 22 66 Z" fill={color} />
          <path d="M44 44 C26 24 22 8 44 12 C56 14 66 26 62 36 Z" fill={color} opacity="0.92" />
          <circle cx="96" cy="28" r="2.2" fill="#0f172a" />
        </svg>
      );

    case 'bell':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <path d="M60 12 C34 12 26 38 24 68 L14 86 H106 L96 68 C94 38 86 12 60 12 Z" fill={color} stroke="#92400e" strokeWidth="2" />
          <circle cx="60" cy="96" r="10" fill="#92400e" />
        </svg>
      );

    case 'flag-india':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <circle cx="60" cy="60" r="46" fill="none" stroke={color} strokeWidth="6" />
          <circle cx="60" cy="60" r="9" fill={color} />
          {Array.from({ length: 24 }).map((_, i) => (
            <line key={i} x1="60" y1="60" x2="60" y2="16" stroke={color} strokeWidth="2.5" transform={`rotate(${i * 15} 60 60)`} />
          ))}
        </svg>
      );

    // SHAPES
    case 'shape-circle':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <circle cx="60" cy="60" r="54" fill={color} />
        </svg>
      );
    case 'shape-ring':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <circle cx="60" cy="60" r="50" fill="none" stroke={color} strokeWidth="8" />
        </svg>
      );
    case 'shape-rect':
      return (
        <svg viewBox="0 0 160 100" style={{ width: size, height: Math.round(size * 0.62), display: 'block' }}>
          <rect x="4" y="4" width="152" height="92" rx="12" fill={color} opacity="0.88" />
        </svg>
      );
    case 'shape-pill':
      return (
        <svg viewBox="0 0 180 60" style={{ width: size, height: Math.round(size * 0.34), display: 'block' }}>
          <rect x="4" y="6" width="172" height="48" rx="24" fill={color} />
        </svg>
      );
    case 'shape-ribbon':
      return (
        <svg viewBox="0 0 200 60" style={{ width: size, height: Math.round(size * 0.3), display: 'block' }}>
          <polygon points="0,12 24,12 24,52 0,52 14,32" fill={color} opacity="0.78" />
          <polygon points="200,12 176,12 176,52 200,52 186,32" fill={color} opacity="0.78" />
          <rect x="18" y="6" width="164" height="44" rx="4" fill={color} />
        </svg>
      );
    case 'shape-burst':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <polygon
            points={Array.from({ length: 24 })
              .map((_, i) => {
                const a = (i * Math.PI) / 12;
                const r = i % 2 === 0 ? 56 : 40;
                return `${60 + r * Math.cos(a)},${60 + r * Math.sin(a)}`;
              })
              .join(' ')}
            fill={color}
          />
        </svg>
      );
    case 'shape-arch':
      return (
        <svg viewBox="0 0 120 140" style={{ width: size, height: Math.round(size * 1.16), display: 'block' }}>
          <path d="M10 134 V62 A50 50 0 0 1 110 62 V134 Z" fill={color} opacity="0.88" />
        </svg>
      );
    case 'shape-diamond':
      return (
        <svg viewBox="0 0 120 120" style={s}>
          <polygon points="60,6 114,60 60,114 6,60" fill={color} />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <circle cx="50" cy="50" r="40" fill={color} opacity="0.3" stroke={color} strokeWidth="4" />
        </svg>
      );
  }
};
