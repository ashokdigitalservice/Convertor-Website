import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Printer,
  Plus,
  Trash2,
  Phone,
  MapPin,
  Clock,
  QrCode,
  Upload,
  Image as ImageIcon,
  PenTool,
  Palette,
  LayoutTemplate,
  ListOrdered,
  Share2,
} from 'lucide-react';
import { readFileAsDataUrl } from './ToolShell';
import { SITE_CONFIG } from '../../config/siteConfig';
import type { SaveableToolProps } from './CardResumeTools';

interface RateItem {
  name: string;
  price: string;
  unit?: string;
}

interface RateTemplate {
  id: string;
  name: string;
  heading: string;
  tagline: string;
  primary: string;
  accent: string;
  bg: string;
  cardBg: string;
  items: RateItem[];
  note: string;
}

const RATE_TEMPLATES: RateTemplate[] = [
  {
    id: 'cyber-cafe',
    name: 'Cyber Cafe / CSC',
    heading: 'डिजिटल सेवा रेट लिस्ट',
    tagline: 'Online Forms · PVC Card · Print · Lamination',
    primary: '#5b21b6',
    accent: '#fbbf24',
    bg: '#f5f3ff',
    cardBg: '#ffffff',
    items: [
      { name: 'Black & White Print / Xerox (A4)', price: '₹5', unit: '/page' },
      { name: 'Color Printout (A4)', price: '₹15', unit: '/page' },
      { name: 'Passport Size Photo (8 Copies)', price: '₹50', unit: '/sheet' },
      { name: 'Aadhaar / PAN Color Print', price: '₹30', unit: '/card' },
      { name: 'PVC Smart Card Print', price: '₹70', unit: '/card' },
      { name: 'Online Exam Form Filling', price: '₹60', unit: '+ fee' },
      { name: 'Lamination (A4)', price: '₹25', unit: '/sheet' },
      { name: 'Resume / Biodata Typing', price: '₹40', unit: '/page' },
    ],
    note: 'नकद व UPI भुगतान स्वीकार है • कृपया काम से पहले रसीद लें।',
  },
  {
    id: 'print-xerox',
    name: 'Xerox & Printing',
    heading: 'PRINT & XEROX RATE LIST',
    tagline: 'High Speed Laser Print · Spiral Binding · Scan',
    primary: '#1e3a8a',
    accent: '#38bdf8',
    bg: '#eff6ff',
    cardBg: '#ffffff',
    items: [
      { name: 'A4 Single Side Xerox', price: '₹2', unit: '/page' },
      { name: 'A4 Double Side Xerox', price: '₹3', unit: '/page' },
      { name: 'Color Laser Print', price: '₹10', unit: '/page' },
      { name: 'ID Card Xerox (Both Side)', price: '₹5', unit: '/card' },
      { name: 'Spiral Binding (up to 100 pgs)', price: '₹40', unit: '/book' },
      { name: 'Document Scan & Email/WhatsApp', price: '₹10', unit: '/page' },
    ],
    note: 'Bulk printing discounts available for schools & offices.',
  },
  {
    id: 'salon-parlour',
    name: 'Beauty Parlour / Salon',
    heading: 'BEAUTY PARLOUR RATE LIST',
    tagline: 'Bridal · Facial · Hair Care · Makeup',
    primary: '#9d174d',
    accent: '#f9a8d4',
    bg: '#fdf2f8',
    cardBg: '#ffffff',
    items: [
      { name: 'Eyebrow Threading', price: '₹40', unit: '' },
      { name: 'Upper Lip / Forehead', price: '₹30', unit: '' },
      { name: 'Fruit Facial', price: '₹500', unit: '' },
      { name: 'Gold Glow Facial', price: '₹850', unit: '' },
      { name: 'Hair Cut & Styling', price: '₹250', unit: '' },
      { name: 'Full Arms Waxing', price: '₹300', unit: '' },
      { name: 'Party Makeup', price: '₹1500', unit: '' },
      { name: 'Bridal Makeup Package', price: '₹8500', unit: '' },
    ],
    note: 'Prior appointment recommended for Bridal & Party Makeup.',
  },
  {
    id: 'kirana-grocery',
    name: 'Kirana & Grocery',
    heading: 'दैनिक किराना रेट लिस्ट',
    tagline: 'ताज़ा राशन · सही तौल · उचित दाम',
    primary: '#065f46',
    accent: '#fde047',
    bg: '#ecfdf5',
    cardBg: '#ffffff',
    items: [
      { name: 'आटा (Chakki Fresh)', price: '₹38', unit: '/kg' },
      { name: 'बासमती चावल (Best)', price: '₹95', unit: '/kg' },
      { name: 'अरहर दाल (Toor)', price: '₹145', unit: '/kg' },
      { name: 'सरसों का तेल', price: '₹165', unit: '/litre' },
      { name: 'चीनी (Sugar)', price: '₹44', unit: '/kg' },
      { name: 'रिफाइंड ऑयल', price: '₹138', unit: '/litre' },
    ],
    note: '₹500 से अधिक की खरीदारी पर नजदीक फ्री होम डिलीवरी।',
  },
  {
    id: 'mobile-repair',
    name: 'Mobile Repair Shop',
    heading: 'MOBILE SERVICE RATES',
    tagline: 'Display · Battery · Charging · Software',
    primary: '#0f172a',
    accent: '#06b6d4',
    bg: '#f1f5f9',
    cardBg: '#ffffff',
    items: [
      { name: 'Tempered Glass (11D)', price: '₹100', unit: '' },
      { name: 'Back Cover / Case', price: '₹150', unit: 'onwards' },
      { name: 'Charging Jack Repair', price: '₹250', unit: '' },
      { name: 'Software / Pattern Unlock', price: '₹200', unit: '' },
      { name: 'Battery Replacement', price: '₹550', unit: 'onwards' },
      { name: 'Folder / Display Change', price: '₹999', unit: 'onwards' },
    ],
    note: 'Testing warranty provided on original display & battery.',
  },
  {
    id: 'tailor-boutique',
    name: 'Tailor & Boutique',
    heading: 'सिलाई एवं बुटीक रेट लिस्ट',
    tagline: 'Ladies & Gents Perfect Fitting',
    primary: '#7f1d1d',
    accent: '#eab308',
    bg: '#fef2f2',
    cardBg: '#ffffff',
    items: [
      { name: 'Simple Suit Stitching', price: '₹350', unit: '' },
      { name: 'Lining Suit Stitching', price: '₹550', unit: '' },
      { name: 'Simple Blouse', price: '₹300', unit: '' },
      { name: 'Designer / Padded Blouse', price: '₹650', unit: '' },
      { name: 'Pant / Shirt Fitting', price: '₹100', unit: '' },
      { name: 'Pico & Fall', price: '₹120', unit: '' },
    ],
    note: 'अर्जेंट सिलाई पर अलग से चार्ज लागू होगा।',
  },
  {
    id: 'fast-food',
    name: 'Tea, Cafe & Fast Food',
    heading: 'MENU & PRICE LIST',
    tagline: 'Fresh · Hygienic · Delicious',
    primary: '#c2410c',
    accent: '#fde047',
    bg: '#fff7ed',
    cardBg: '#ffffff',
    items: [
      { name: 'Masala Chai / Tea', price: '₹15', unit: '/cup' },
      { name: 'Hot Coffee', price: '₹30', unit: '/cup' },
      { name: 'Veg Maggi / Noodles', price: '₹50', unit: '/plate' },
      { name: 'Aloo Tikki Burger', price: '₹45', unit: '' },
      { name: 'Cheese Sandwich', price: '₹60', unit: '' },
      { name: 'Cold Coffee', price: '₹70', unit: '/glass' },
      { name: 'Veg Momos (8 pcs)', price: '₹50', unit: '/plate' },
    ],
    note: 'Freshly prepared on order. Thank you for visiting!',
  },
  {
    id: 'gym-fitness',
    name: 'Gym & Fitness',
    heading: 'MEMBERSHIP PLANS',
    tagline: 'Cardio · Weight Training · Personal Coach',
    primary: '#18181b',
    accent: '#f59e0b',
    bg: '#f4f4f5',
    cardBg: '#ffffff',
    items: [
      { name: '1 Month Basic Plan', price: '₹800', unit: '/mo' },
      { name: '3 Months Quarterly', price: '₹2100', unit: 'save ₹300' },
      { name: '6 Months Half-Yearly', price: '₹3900', unit: 'save ₹900' },
      { name: '12 Months Annual Plan', price: '₹7000', unit: 'best value' },
      { name: 'Personal Training Add-on', price: '₹2500', unit: '/mo' },
      { name: 'Registration Fee (One-time)', price: '₹300', unit: '' },
    ],
    note: 'Morning: 5:30 AM – 10:30 AM • Evening: 4:30 PM – 9:30 PM',
  },
  {
    id: 'medical-lab',
    name: 'Pathology / Lab Test',
    heading: 'LAB TEST RATE LIST',
    tagline: 'Accurate Reports · Same Day Delivery',
    primary: '#0f766e',
    accent: '#99f6e4',
    bg: '#f0fdfa',
    cardBg: '#ffffff',
    items: [
      { name: 'CBC (Complete Blood Count)', price: '₹250', unit: '' },
      { name: 'Blood Sugar (Fasting/PP)', price: '₹80', unit: '' },
      { name: 'Lipid Profile', price: '₹450', unit: '' },
      { name: 'Thyroid Profile (T3, T4, TSH)', price: '₹400', unit: '' },
      { name: 'Liver Function Test (LFT)', price: '₹500', unit: '' },
      { name: 'Full Body Health Package', price: '₹1200', unit: 'offer' },
    ],
    note: 'Home sample collection available. Call for appointment.',
  },
  {
    id: 'photography',
    name: 'Photo Studio',
    heading: 'STUDIO RATE LIST',
    tagline: 'Wedding · Passport · Framing · Lamination',
    primary: '#312e81',
    accent: '#fbbf24',
    bg: '#eef2ff',
    cardBg: '#ffffff',
    items: [
      { name: 'Passport Photo (8 pcs)', price: '₹50', unit: '' },
      { name: 'Passport Photo (16 pcs)', price: '₹80', unit: '' },
      { name: '4×6 Glossy Print', price: '₹15', unit: '/copy' },
      { name: '8×12 Frame with Photo', price: '₹350', unit: '' },
      { name: '12×18 Wedding Frame', price: '₹750', unit: '' },
      { name: 'Urgent Photo (5 Min)', price: '₹70', unit: '/sheet' },
    ],
    note: 'Old photo restoration & background change also done here.',
  },
];

const FONT_OPTIONS = [
  { id: 'sans', label: 'Modern Sans', family: "'Plus Jakarta Sans', 'DM Sans', sans-serif" },
  { id: 'hindi', label: 'Hindi Clean', family: "'Noto Sans Devanagari', sans-serif" },
  { id: 'serif', label: 'Classic Serif', family: "Georgia, 'Times New Roman', serif" },
];

type RateTab = 'templates' | 'items' | 'brand' | 'style';

export function RateListStudio({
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
  const [tab, setTab] = useState<RateTab>('templates');
  const [templateId, setTemplateId] = useState(String(initialData?.templateId || 'cyber-cafe'));
  const tpl = RATE_TEMPLATES.find((t) => t.id === templateId) || RATE_TEMPLATES[0];

  const [shopName, setShopName] = useState(String(initialData?.shopName || defaultShop || 'Ashok Digital Service'));
  const [heading, setHeading] = useState(String(initialData?.heading || tpl.heading));
  const [tagline, setTagline] = useState(String(initialData?.tagline || tpl.tagline));
  const [phone, setPhone] = useState(String(initialData?.phone || defaultPhone || SITE_CONFIG.supportPhone));
  const [address, setAddress] = useState(String(initialData?.address || defaultAddress || 'Main Market, Near Bus Stand'));
  const [timing, setTiming] = useState('9:00 AM – 8:00 PM');
  const [note, setNote] = useState(tpl.note);

  // Advanced Styling & Branding
  const [primary, setPrimary] = useState(tpl.primary);
  const [accent, setAccent] = useState(tpl.accent);
  const [bgColor, setBgColor] = useState(tpl.bg);
  const [priceColor, setPriceColor] = useState(tpl.primary);
  const [fontId, setFontId] = useState('hindi');
  const [borderStyle, setBorderStyle] = useState<'solid' | 'double' | 'dashed'>('solid');
  const [rowStyle, setRowStyle] = useState<'striped' | 'clean' | 'boxed'>('striped');
  const [twoCol, setTwoCol] = useState(false);
  const [showQr, setShowQr] = useState(false);

  // Logo & Signature Uploads
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [logoSize, setLogoSize] = useState(54);
  const [signatureSrc, setSignatureSrc] = useState<string | null>(null);
  const [signatureLabel, setSignatureLabel] = useState('Authorized Signatory');

  const [items, setItems] = useState<RateItem[]>(tpl.items);
  const [qrUrl, setQrUrl] = useState('');

  const activeFont = FONT_OPTIONS.find((f) => f.id === fontId)?.family || FONT_OPTIONS[0].family;

  useEffect(() => {
    if (!showQr) return;
    let active = true;
    void QRCode.toDataURL(`${shopName} | ${heading} | Call: ${phone}`, { width: 112, margin: 1 }).then((u) => {
      if (active) setQrUrl(u);
    });
    return () => {
      active = false;
    };
  }, [showQr, shopName, heading, phone]);

  useEffect(() => {
    onChangeData?.({ templateId, shopName, heading, tagline, phone, address, items }, `Rate List — ${shopName}`);
  }, [templateId, shopName, heading, tagline, phone, address, items, onChangeData]);

  const applyTemplate = (t: RateTemplate) => {
    setTemplateId(t.id);
    setHeading(t.heading);
    setTagline(t.tagline);
    setNote(t.note);
    setPrimary(t.primary);
    setAccent(t.accent);
    setBgColor(t.bg);
    setPriceColor(t.primary);
    setItems(t.items.map((x) => ({ ...x })));
  };

  const handleUpload = async (kind: 'logo' | 'signature', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    if (kind === 'logo') setLogoSrc(url);
    else setSignatureSrc(url);
  };

  const updateItem = (idx: number, patch: Partial<RateItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const whatsappText = `*${shopName}*\n${heading}\n\n${items
    .map((it, i) => `${i + 1}. ${it.name} — *${it.price}* ${it.unit || ''}`)
    .join('\n')}\n\n📞 ${phone}\n📍 ${address}`;

  return (
    <div className="space-y-4">
      {/* Top Advanced Quick Action Toolbar */}
      <div className="no-print bg-white dark:bg-slate-900 border border-violet-100 dark:border-slate-800 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800 text-[11px] font-bold text-violet-700 dark:text-violet-300 cursor-pointer hover:bg-violet-100">
            <ImageIcon className="w-3.5 h-3.5" /> {logoSrc ? 'Logo ✓' : 'Add Logo'}
            <input type="file" accept="image/*" onChange={(e) => void handleUpload('logo', e)} className="hidden" />
          </label>
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] font-bold text-amber-800 dark:text-amber-300 cursor-pointer hover:bg-amber-100">
            <PenTool className="w-3.5 h-3.5" /> {signatureSrc ? 'Sign ✓' : 'Add Signature'}
            <input type="file" accept="image/*" onChange={(e) => void handleUpload('signature', e)} className="hidden" />
          </label>
          <input type="color" value={primary} onChange={(e) => { setPrimary(e.target.value); setPriceColor(e.target.value); }} className="w-6 h-6 rounded cursor-pointer border-0" title="Primary Color" />
          <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-6 h-6 rounded cursor-pointer border-0" title="Accent Color" />
        </div>
        <div className="flex items-center gap-2">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs"
          >
            <Share2 className="w-3.5 h-3.5" /> WhatsApp Share
          </a>
          <button
            type="button"
            onClick={() => {
              window.print();
              onExport?.(`Printed Rate List poster (${tpl.name})`);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] rounded-lg cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" /> Print A4 Poster
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Tabbed Advanced Studio */}
        <div className="lg:col-span-5 no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
          <div className="grid grid-cols-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
            {([
              ['templates', 'Designs', LayoutTemplate],
              ['items', 'Rates', ListOrdered],
              ['brand', 'Logo/Sign', Upload],
              ['style', 'Style', Palette],
            ] as const).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`py-2.5 flex flex-col items-center gap-0.5 text-[10px] font-bold transition-colors cursor-pointer ${
                  tab === id
                    ? 'bg-white dark:bg-slate-900 text-violet-700 dark:text-violet-400 border-b-2 border-violet-600'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="p-4 space-y-3.5 max-h-[680px] overflow-y-auto">
            {tab === 'templates' && (
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Choose Template ({RATE_TEMPLATES.length} Ready Designs)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {RATE_TEMPLATES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => applyTemplate(t)}
                      className={`p-2 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        templateId === t.id
                          ? 'border-violet-600 bg-violet-50/40 dark:bg-violet-950/30'
                          : 'border-slate-200 dark:border-slate-700 hover:border-violet-300'
                      }`}
                    >
                      <div className="h-4 rounded-sm mb-1.5" style={{ background: `linear-gradient(90deg, ${t.primary} 75%, ${t.accent} 100%)` }} />
                      <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">{t.name}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tab === 'items' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Shop Name</label>
                    <input value={shopName} onChange={(e) => setShopName(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Poster Title</label>
                    <input value={heading} onChange={(e) => setHeading(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Tagline</label>
                    <input value={tagline} onChange={(e) => setTagline(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Phone</label>
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Timing</label>
                    <input value={timing} onChange={(e) => setTiming(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Address</label>
                    <input value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Services &amp; Prices ({items.length})</span>
                    <button
                      type="button"
                      onClick={() => setItems((p) => [...p, { name: 'New Service Item', price: '₹50', unit: '' }])}
                      className="inline-flex items-center gap-1 text-xs font-bold text-violet-700 dark:text-violet-400 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Item
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {items.map((it, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                        <input value={it.name} onChange={(e) => updateItem(idx, { name: e.target.value })} className="col-span-6 px-2 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                        <input value={it.price} onChange={(e) => updateItem(idx, { price: e.target.value })} className="col-span-3 px-2 py-1.5 text-xs font-mono font-bold border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                        <input value={it.unit || ''} placeholder="unit" onChange={(e) => updateItem(idx, { unit: e.target.value })} className="col-span-2 px-1.5 py-1.5 text-[11px] border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                        <button type="button" onClick={() => setItems((p) => p.filter((_, i) => i !== idx))} className="col-span-1 flex justify-center text-rose-500 cursor-pointer" aria-label="Remove item">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Footer Note</label>
                  <input value={note} onChange={(e) => setNote(e.target.value)} className="w-full px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                </div>
              </div>
            )}

            {tab === 'brand' && (
              <div className="space-y-4">
                <div className="p-3 rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/40 dark:bg-violet-950/20 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-white inline-flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-violet-600" /> Shop Logo
                    </span>
                    {logoSrc && (
                      <button type="button" onClick={() => setLogoSrc(null)} className="text-rose-500 cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <label className="flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-violet-300 rounded-xl text-xs font-semibold text-violet-700 cursor-pointer hover:bg-violet-100/50">
                    <Upload className="w-4 h-4" />
                    <span>{logoSrc ? 'Change Shop Logo' : 'Upload Logo (PNG / JPG)'}</span>
                    <input type="file" accept="image/*" onChange={(e) => void handleUpload('logo', e)} className="hidden" />
                  </label>
                  {logoSrc && (
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                        <span>Logo Size</span>
                        <span className="font-mono">{logoSize}px</span>
                      </div>
                      <input type="range" min={36} max={88} value={logoSize} onChange={(e) => setLogoSize(Number(e.target.value))} className="w-full accent-violet-600" />
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/20 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-white inline-flex items-center gap-1.5">
                      <PenTool className="w-3.5 h-3.5 text-amber-700" /> Owner Signature / Stamp
                    </span>
                    {signatureSrc && (
                      <button type="button" onClick={() => setSignatureSrc(null)} className="text-rose-500 cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <label className="flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-amber-300 rounded-xl text-xs font-semibold text-amber-800 cursor-pointer hover:bg-amber-100/50">
                    <Upload className="w-4 h-4" />
                    <span>{signatureSrc ? 'Change Signature' : 'Upload Signature / Stamp'}</span>
                    <input type="file" accept="image/*" onChange={(e) => void handleUpload('signature', e)} className="hidden" />
                  </label>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Label Under Signature</label>
                    <input value={signatureLabel} onChange={(e) => setSignatureLabel(e.target.value)} className="w-full px-2.5 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                  </div>
                </div>
              </div>
            )}

            {tab === 'style' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500">Header / Primary</span>
                    <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5">
                      <input type="color" value={primary} onChange={(e) => setPrimary(e.target.value)} className="w-6 h-6 rounded cursor-pointer" />
                      <span className="font-mono text-[10px]">{primary}</span>
                    </div>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500">Accent Highlight</span>
                    <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5">
                      <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-6 h-6 rounded cursor-pointer" />
                      <span className="font-mono text-[10px]">{accent}</span>
                    </div>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500">Poster Background</span>
                    <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5">
                      <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-6 h-6 rounded cursor-pointer" />
                      <span className="font-mono text-[10px]">{bgColor}</span>
                    </div>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500">Price Text Color</span>
                    <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5">
                      <input type="color" value={priceColor} onChange={(e) => setPriceColor(e.target.value)} className="w-6 h-6 rounded cursor-pointer" />
                      <span className="font-mono text-[10px]">{priceColor}</span>
                    </div>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Font Style</label>
                    <select value={fontId} onChange={(e) => setFontId(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950">
                      {FONT_OPTIONS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Border Style</label>
                    <select value={borderStyle} onChange={(e) => setBorderStyle(e.target.value as typeof borderStyle)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950">
                      <option value="solid">Solid Bold</option>
                      <option value="double">Double Royal</option>
                      <option value="dashed">Dashed Frame</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Row Style</label>
                  <div className="grid grid-cols-3 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    {(['striped', 'clean', 'boxed'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setRowStyle(st)}
                        className={`py-1.5 text-[11px] font-bold rounded-md capitalize cursor-pointer ${rowStyle === st ? 'bg-white dark:bg-slate-900 shadow-xs text-violet-700' : 'text-slate-500'}`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-xs pt-1">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={twoCol} onChange={(e) => setTwoCol(e.target.checked)} className="accent-violet-700" />
                    2 Columns Layout
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={showQr} onChange={(e) => setShowQr(e.target.checked)} className="accent-violet-700" />
                    <QrCode className="w-3.5 h-3.5" /> Show QR Code
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live A4 Rate List Poster Preview */}
        <div className="lg:col-span-7 print-area flex justify-center">
          <div
            className="w-full max-w-[590px] rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between min-h-[760px]"
            style={{
              border: borderStyle === 'double' ? `6px double ${primary}` : borderStyle === 'dashed' ? `4px dashed ${primary}` : `4px solid ${primary}`,
              backgroundColor: bgColor,
              fontFamily: activeFont,
            }}
          >
            {/* Header Banner with Optional Logo */}
            <div className="relative px-7 pt-7 pb-6 text-white" style={{ backgroundColor: primary, borderBottom: `6px solid ${accent}` }}>
              <div className={`flex items-center gap-4 ${logoSrc ? 'justify-between text-left' : 'justify-center text-center'}`}>
                {logoSrc && (
                  <img
                    src={logoSrc}
                    alt="Shop Logo"
                    style={{ width: logoSize, height: logoSize }}
                    className="rounded-xl bg-white p-1 object-contain shadow-sm shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>
                    {shopName}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1 leading-tight">
                    {heading}
                  </h2>
                  <p className="text-xs opacity-90 mt-1">{tagline}</p>
                </div>
              </div>
            </div>

            {/* Price Table Area */}
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="rounded-2xl shadow-sm border border-slate-200 overflow-hidden bg-white">
                  <div
                    className="px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider flex justify-between text-white"
                    style={{ backgroundColor: primary }}
                  >
                    <span>Service / Item Name</span>
                    <span>Rate / Price</span>
                  </div>

                  <div className={`${twoCol ? 'grid grid-cols-2 gap-0' : ''} ${rowStyle === 'boxed' ? 'p-2.5 gap-2 grid' : 'divide-y divide-slate-100'}`}>
                    {items.map((it, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center justify-between gap-3 px-4 py-2.5 ${
                          rowStyle === 'boxed'
                            ? 'rounded-xl border border-slate-200 bg-slate-50/40'
                            : idx % 2 === 1 && rowStyle === 'striped' && !twoCol
                            ? 'bg-slate-50/80'
                            : 'bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-6 h-6 rounded-full text-[11px] font-extrabold text-white flex items-center justify-center shrink-0"
                            style={{ backgroundColor: primary }}
                          >
                            {idx + 1}
                          </span>
                          <span className="text-sm font-bold text-slate-900 truncate">{it.name}</span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-base font-black font-mono tabular-nums" style={{ color: priceColor }}>
                            {it.price}
                          </span>
                          {it.unit && <span className="text-[10px] text-slate-500 ml-1">{it.unit}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {note && (
                  <div className="mt-4 px-4 py-2.5 rounded-xl text-center text-xs font-semibold text-slate-700 bg-white/90 border border-dashed" style={{ borderColor: primary }}>
                    {note}
                  </div>
                )}
              </div>

              {signatureSrc && (
                <div className="flex justify-end pr-2">
                  <div className="text-center">
                    <img src={signatureSrc} alt="Signature" className="h-10 mx-auto object-contain mix-blend-multiply" />
                    <div className="border-t border-slate-400 pt-1 text-[10px] font-bold" style={{ color: primary }}>
                      {signatureLabel}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Poster Footer */}
            <div className="px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3" style={{ backgroundColor: primary }}>
              <div className="space-y-1 text-xs">
                <div className="inline-flex items-center gap-1.5 font-semibold"><MapPin className="w-3.5 h-3.5" style={{ color: accent }} /> {address}</div>
                <div className="flex items-center gap-4 opacity-90">
                  <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" style={{ color: accent }} /> {timing}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-black text-slate-900 shadow-xs"
                  style={{ backgroundColor: accent }}
                >
                  <Phone className="w-3.5 h-3.5" /> {phone}
                </div>
                {showQr && qrUrl && (
                  <img src={qrUrl} alt="QR" className="w-11 h-11 rounded bg-white p-0.5" />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
