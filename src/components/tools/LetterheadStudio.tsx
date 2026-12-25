import React, { useEffect, useState } from 'react';
import {
  Printer,
  Upload,
  RotateCcw,
  Trash2,
  Palette,
  Type,
  LayoutTemplate,
  Image as ImageIcon,
  PenTool,
  SlidersHorizontal,
} from 'lucide-react';
import { readFileAsDataUrl } from './ToolShell';
import { SITE_CONFIG } from '../../config/siteConfig';
import type { SaveableToolProps } from './CardResumeTools';

interface LetterheadTemplate {
  id: string;
  name: string;
  category: string;
  primary: string;
  accent: string;
  headerStyle: 'wave' | 'bar' | 'frame' | 'classic' | 'diagonal' | 'split' | 'minimal' | 'band';
  sampleName: string;
  sampleTag: string;
}

const LETTERHEAD_TEMPLATES: LetterheadTemplate[] = [
  { id: 'cyber-purple', name: 'Digital Seva / CSC', category: 'Cyber Cafe', primary: '#6d28d9', accent: '#fb923c', headerStyle: 'diagonal', sampleName: 'Ashok Digital Service', sampleTag: 'Online Forms · PAN · Aadhaar · Printing · PVC Card' },
  { id: 'corp-navy', name: 'Corporate Navy Wave', category: 'Business', primary: '#1e3a8a', accent: '#f59e0b', headerStyle: 'wave', sampleName: 'Vikas Enterprises Pvt. Ltd.', sampleTag: 'Quality Solutions · Sales & Services' },
  { id: 'legal-gold', name: 'Advocate Classic Gold', category: 'Legal', primary: '#1c1917', accent: '#ca8a04', headerStyle: 'classic', sampleName: 'Adv. Rajesh Kumar Sharma', sampleTag: 'High Court & District Court · B.A., LL.B.' },
  { id: 'medical-teal', name: 'Hospital / Clinic', category: 'Medical', primary: '#0f766e', accent: '#2dd4bf', headerStyle: 'bar', sampleName: 'Aarogya Care Clinic & Diagnostics', sampleTag: 'Dr. Anil Verma (M.B.B.S., M.D.) · Reg. No: 45812' },
  { id: 'school-blue', name: 'School / Trust', category: 'Education', primary: '#1d4ed8', accent: '#fbbf24', headerStyle: 'frame', sampleName: 'Sunrise Public Senior Secondary School', sampleTag: 'Recognized by State Board · Est. 2012' },
  { id: 'builder-amber', name: 'Construction & Hardware', category: 'Trade', primary: '#b45309', accent: '#1e293b', headerStyle: 'split', sampleName: 'Shree Balaji Builders & Suppliers', sampleTag: 'Cement, Steel, Sand & Civil Contracting' },
  { id: 'royal-frame', name: 'Royal Gold Executive', category: 'Executive', primary: '#312e81', accent: '#d97706', headerStyle: 'frame', sampleName: 'Apex Consulting Group', sampleTag: 'Strategic Advisory · Tax & Accounting' },
  { id: 'minimal-slate', name: 'Modern Minimal', category: 'Clean', primary: '#0f172a', accent: '#3b82f6', headerStyle: 'minimal', sampleName: 'Studio Nova Design & Print', sampleTag: 'Branding · Graphics · Offset Printing' },
  { id: 'saffron-heritage', name: 'Saffron Heritage', category: 'Tradition', primary: '#9a3412', accent: '#fde047', headerStyle: 'band', sampleName: 'Shree Ganesh Traders', sampleTag: 'Wholesale & Retail Merchant' },
  { id: 'emerald-agro', name: 'Emerald Agro / Eco', category: 'Agro', primary: '#065f46', accent: '#34d399', headerStyle: 'wave', sampleName: 'Kisan Samriddhi Agro Pvt. Ltd.', sampleTag: 'Seeds · Fertilizers · Agri Equipment' },
  { id: 'crimson-agency', name: 'Bold Crimson Agency', category: 'Agency', primary: '#991b1b', accent: '#fbbf24', headerStyle: 'diagonal', sampleName: 'Metro Media & Advertising', sampleTag: 'Flex · Hoarding · Digital Marketing' },
  { id: 'charcoal-pro', name: 'Executive Charcoal', category: 'Office', primary: '#27272a', accent: '#a855f7', headerStyle: 'split', sampleName: 'Prime Logistics & Transport', sampleTag: 'All India Parcel & Fleet Services' },
  { id: 'ngo-teal', name: 'NGO / Social Welfare', category: 'Trust', primary: '#0e7490', accent: '#fbbf24', headerStyle: 'wave', sampleName: 'Jan Kalyan Sewa Samiti', sampleTag: 'Reg. NGO · Education, Health & Welfare' },
  { id: 'realestate-gold', name: 'Real Estate & Property', category: 'Property', primary: '#1e293b', accent: '#eab308', headerStyle: 'band', sampleName: 'Royal Estate & Developers', sampleTag: 'Plots · Flats · Commercial Spaces' },
];

const COLOR_SWATCHES = ['#6d28d9', '#1e3a8a', '#0f766e', '#991b1b', '#065f46', '#9a3412', '#1c1917', '#be185d'];

const FONT_OPTIONS = [
  { id: 'sans', label: 'Modern Sans', family: "'Plus Jakarta Sans', 'DM Sans', sans-serif" },
  { id: 'hindi', label: 'Hindi Clean', family: "'Noto Sans Devanagari', sans-serif" },
  { id: 'serif', label: 'Classic Serif', family: "Georgia, 'Times New Roman', serif" },
  { id: 'mono', label: 'Formal Mono', family: "'JetBrains Mono', monospace" },
];

type StudioTab = 'templates' | 'details' | 'brand' | 'style';

export function LetterheadStudio({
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
  const [tab, setTab] = useState<StudioTab>('templates');
  const [templateId, setTemplateId] = useState(String(initialData?.templateId || 'cyber-purple'));
  const tpl = LETTERHEAD_TEMPLATES.find((t) => t.id === templateId) || LETTERHEAD_TEMPLATES[0];

  const [orgName, setOrgName] = useState(String(initialData?.orgName || defaultShop || tpl.sampleName));
  const [tagline, setTagline] = useState(String(initialData?.tagline || tpl.sampleTag));
  const [regNo, setRegNo] = useState(String(initialData?.regNo || 'GSTIN / Reg: Optional'));
  const [address, setAddress] = useState(String(initialData?.address || defaultAddress || 'Main Market, Near Bus Stand, Your City - 000000'));
  const [phone, setPhone] = useState(String(initialData?.phone || defaultPhone || SITE_CONFIG.supportPhone));
  const [email, setEmail] = useState(String(initialData?.email || SITE_CONFIG.supportEmail));
  const [website, setWebsite] = useState(String(initialData?.website || ''));
  const [bodyText, setBodyText] = useState(String(initialData?.bodyText || ''));
  const [signatory, setSignatory] = useState(String(initialData?.signatory || 'Authorized Signatory'));
  const [signatorySub, setSignatorySub] = useState(String(initialData?.signatorySub || 'Proprietor / Director'));

  // Brand assets: Logo + Signature
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [logoSize, setLogoSize] = useState(56);
  const [logoRounded, setLogoRounded] = useState(true);
  const [signatureSrc, setSignatureSrc] = useState<string | null>(null);
  const [signatureSize, setSignatureSize] = useState(48);

  // Advanced Styling Menu Controls
  const [showRefDate, setShowRefDate] = useState(true);
  const [showWatermark, setShowWatermark] = useState(true);
  const [watermarkOpacity, setWatermarkOpacity] = useState(5);
  const [customPrimary, setCustomPrimary] = useState<string | null>(null);
  const [customAccent, setCustomAccent] = useState<string | null>(null);
  const [pageBg, setPageBg] = useState('#ffffff');
  const [bodyTextColor, setBodyTextColor] = useState('#1e293b');
  const [fontId, setFontId] = useState('sans');
  const [fontSize, setFontSize] = useState(14);
  const [borderStyle, setBorderStyle] = useState<'none' | 'thin' | 'double' | 'frame'>('none');
  const [footerStyle, setFooterStyle] = useState<'solid' | 'light' | 'accent'>('solid');
  const [alignHeader, setAlignHeader] = useState<'left' | 'center'>('left');

  const primary = customPrimary || tpl.primary;
  const accent = customAccent || tpl.accent;
  const activeFont = FONT_OPTIONS.find((f) => f.id === fontId)?.family || FONT_OPTIONS[0].family;

  useEffect(() => {
    onChangeData?.(
      { templateId, orgName, tagline, regNo, address, phone, email, website, bodyText, signatory, signatorySub },
      `Letterhead — ${orgName}`
    );
  }, [templateId, orgName, tagline, regNo, address, phone, email, website, bodyText, signatory, signatorySub, onChangeData]);

  const applyTemplate = (t: LetterheadTemplate) => {
    setTemplateId(t.id);
    setCustomPrimary(null);
    setCustomAccent(null);
    if (!defaultShop) setOrgName(t.sampleName);
    setTagline(t.sampleTag);
  };

  const resetStyles = () => {
    setCustomPrimary(null);
    setCustomAccent(null);
    setPageBg('#ffffff');
    setBodyTextColor('#1e293b');
    setFontId('sans');
    setFontSize(14);
    setBorderStyle('none');
    setFooterStyle('solid');
    setAlignHeader('left');
    setWatermarkOpacity(5);
  };

  const handleUpload = async (kind: 'logo' | 'signature', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    if (kind === 'logo') setLogoSrc(url);
    else setSignatureSrc(url);
  };

  return (
    <div className="space-y-4">
      {/* Top Advanced Quick Action Toolbar */}
      <div className="no-print bg-white dark:bg-slate-900 border border-violet-100 dark:border-slate-800 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-violet-700 dark:text-violet-400">Quick Color:</span>
          {COLOR_SWATCHES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCustomPrimary(c)}
              className={`w-5 h-5 rounded-full border-2 cursor-pointer ${primary === c ? 'border-slate-900 scale-110' : 'border-white shadow-xs'}`}
              style={{ backgroundColor: c }}
              title={c}
            />
          ))}
          <input type="color" value={primary} onChange={(e) => setCustomPrimary(e.target.value)} className="w-6 h-6 rounded cursor-pointer border-0" title="Custom Primary Color" />
          <span className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1" />
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800 text-[11px] font-bold text-violet-700 dark:text-violet-300 cursor-pointer hover:bg-violet-100">
            <ImageIcon className="w-3.5 h-3.5" /> {logoSrc ? 'Logo ✓' : 'Upload Logo'}
            <input type="file" accept="image/*" onChange={(e) => void handleUpload('logo', e)} className="hidden" />
          </label>
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] font-bold text-amber-800 dark:text-amber-300 cursor-pointer hover:bg-amber-100">
            <PenTool className="w-3.5 h-3.5" /> {signatureSrc ? 'Sign ✓' : 'Upload Signature'}
            <input type="file" accept="image/*" onChange={(e) => void handleUpload('signature', e)} className="hidden" />
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetStyles}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Reset Style
          </button>
          <button
            type="button"
            onClick={() => {
              window.print();
              onExport?.(`Printed A4 Letterhead (${tpl.name})`);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] hover:opacity-95 rounded-lg cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" /> Print / Save PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Tabbed Advanced Studio Rail */}
        <div className="lg:col-span-4 no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
          <div className="grid grid-cols-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
            {([
              ['templates', 'Designs', LayoutTemplate],
              ['details', 'Text', Type],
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

          <div className="p-4 space-y-3.5 max-h-[700px] overflow-y-auto">
            {tab === 'templates' && (
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-slate-800 dark:text-white">
                  {LETTERHEAD_TEMPLATES.length} Professional Letterhead Templates
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {LETTERHEAD_TEMPLATES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => applyTemplate(t)}
                      className={`p-2 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        templateId === t.id
                          ? 'border-violet-600 bg-violet-50/50 dark:bg-violet-950/30'
                          : 'border-slate-200 dark:border-slate-700 hover:border-violet-300'
                      }`}
                    >
                      <div className="h-5 rounded-sm mb-1.5 relative overflow-hidden" style={{ background: `linear-gradient(120deg, ${t.primary} 70%, ${t.accent} 100%)` }}>
                        <span className="absolute bottom-0.5 left-1 text-[7px] font-bold text-white/90 uppercase">{t.headerStyle}</span>
                      </div>
                      <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">{t.name}</div>
                      <div className="text-[9px] text-slate-500">{t.category}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tab === 'details' && (
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Business / Organization Name</label>
                  <input value={orgName} onChange={(e) => setOrgName(e.target.value)} className="w-full px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Tagline / Services</label>
                  <input value={tagline} onChange={(e) => setTagline(e.target.value)} className="w-full px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Phone</label>
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Email</label>
                    <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Reg / GSTIN</label>
                    <input value={regNo} onChange={(e) => setRegNo(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Website</label>
                    <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="www.yourshop.in" className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Address</label>
                  <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Letter Body (Blank = print empty pad)</label>
                  <textarea rows={4} value={bodyText} onChange={(e) => setBodyText(e.target.value)} placeholder="Type your letter here or leave blank..." className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                </div>
              </div>
            )}

            {tab === 'brand' && (
              <div className="space-y-4">
                {/* Logo Upload Card */}
                <div className="p-3 rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/40 dark:bg-violet-950/20 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-white inline-flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-violet-600" /> Company / Shop Logo
                    </span>
                    {logoSrc && (
                      <button type="button" onClick={() => setLogoSrc(null)} className="text-rose-500 hover:text-rose-600 cursor-pointer" title="Remove logo">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <label className="flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-violet-300 dark:border-violet-700 rounded-xl text-xs font-semibold text-violet-700 dark:text-violet-300 cursor-pointer hover:bg-violet-100/50">
                    <Upload className="w-4 h-4" />
                    <span>{logoSrc ? 'Change Logo Image' : 'Upload Logo (PNG / JPG)'}</span>
                    <input type="file" accept="image/*" onChange={(e) => void handleUpload('logo', e)} className="hidden" />
                  </label>
                  {logoSrc && (
                    <>
                      <div>
                        <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                          <span>Logo Size</span>
                          <span className="font-mono">{logoSize}px</span>
                        </div>
                        <input type="range" min={36} max={92} value={logoSize} onChange={(e) => setLogoSize(Number(e.target.value))} className="w-full accent-violet-600" />
                      </div>
                      <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                        <input type="checkbox" checked={logoRounded} onChange={(e) => setLogoRounded(e.target.checked)} className="accent-violet-600" />
                        Rounded white logo frame
                      </label>
                    </>
                  )}
                </div>

                {/* Signature Upload Card */}
                <div className="p-3 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/20 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-white inline-flex items-center gap-1.5">
                      <PenTool className="w-3.5 h-3.5 text-amber-700" /> Authorized Signature
                    </span>
                    {signatureSrc && (
                      <button type="button" onClick={() => setSignatureSrc(null)} className="text-rose-500 hover:text-rose-600 cursor-pointer" title="Remove signature">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <label className="flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-amber-300 dark:border-amber-700 rounded-xl text-xs font-semibold text-amber-800 dark:text-amber-300 cursor-pointer hover:bg-amber-100/50">
                    <Upload className="w-4 h-4" />
                    <span>{signatureSrc ? 'Change Signature Image' : 'Upload Signature / Stamp'}</span>
                    <input type="file" accept="image/*" onChange={(e) => void handleUpload('signature', e)} className="hidden" />
                  </label>
                  {signatureSrc && (
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                        <span>Signature Height</span>
                        <span className="font-mono">{signatureSize}px</span>
                      </div>
                      <input type="range" min={28} max={90} value={signatureSize} onChange={(e) => setSignatureSize(Number(e.target.value))} className="w-full accent-amber-600" />
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">Signatory Label</label>
                      <input value={signatory} onChange={(e) => setSignatory(e.target.value)} className="w-full px-2 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">Designation</label>
                      <input value={signatorySub} onChange={(e) => setSignatorySub(e.target.value)} className="w-full px-2 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'style' && (
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-white">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-violet-600" />
                  Advanced Color &amp; Layout Controls
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500">Primary Color</span>
                    <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5">
                      <input type="color" value={primary} onChange={(e) => setCustomPrimary(e.target.value)} className="w-6 h-6 rounded cursor-pointer" />
                      <span className="font-mono text-[10px]">{primary}</span>
                    </div>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500">Accent Color</span>
                    <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5">
                      <input type="color" value={accent} onChange={(e) => setCustomAccent(e.target.value)} className="w-6 h-6 rounded cursor-pointer" />
                      <span className="font-mono text-[10px]">{accent}</span>
                    </div>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500">Page Background</span>
                    <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5">
                      <input type="color" value={pageBg} onChange={(e) => setPageBg(e.target.value)} className="w-6 h-6 rounded cursor-pointer" />
                      <span className="font-mono text-[10px]">{pageBg}</span>
                    </div>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500">Body Text Color</span>
                    <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5">
                      <input type="color" value={bodyTextColor} onChange={(e) => setBodyTextColor(e.target.value)} className="w-6 h-6 rounded cursor-pointer" />
                      <span className="font-mono text-[10px]">{bodyTextColor}</span>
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
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Page Border</label>
                    <select value={borderStyle} onChange={(e) => setBorderStyle(e.target.value as typeof borderStyle)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950">
                      <option value="none">None</option>
                      <option value="thin">Thin Solid</option>
                      <option value="double">Double Classic</option>
                      <option value="frame">Bold Frame</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Footer Bar</label>
                    <select value={footerStyle} onChange={(e) => setFooterStyle(e.target.value as typeof footerStyle)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950">
                      <option value="solid">Solid Primary</option>
                      <option value="light">Clean Light</option>
                      <option value="accent">Accent Highlight</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Header Align</label>
                    <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                      {(['left', 'center'] as const).map((al) => (
                        <button
                          key={al}
                          type="button"
                          onClick={() => setAlignHeader(al)}
                          className={`py-1 text-[11px] font-bold rounded-md capitalize cursor-pointer ${alignHeader === al ? 'bg-white dark:bg-slate-900 shadow-xs text-violet-700' : 'text-slate-500'}`}
                        >
                          {al}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                    <span>Body Font Size</span>
                    <span className="font-mono">{fontSize}px</span>
                  </div>
                  <input type="range" min={11} max={19} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full accent-violet-600" />
                </div>

                <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap gap-4 text-xs">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={showRefDate} onChange={(e) => setShowRefDate(e.target.checked)} className="accent-violet-700" />
                      Ref / Date line
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={showWatermark} onChange={(e) => setShowWatermark(e.target.checked)} className="accent-violet-700" />
                      Watermark
                    </label>
                  </div>
                  {showWatermark && (
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                        <span>Watermark Opacity</span>
                        <span className="font-mono">{watermarkOpacity}%</span>
                      </div>
                      <input type="range" min={2} max={18} value={watermarkOpacity} onChange={(e) => setWatermarkOpacity(Number(e.target.value))} className="w-full accent-violet-600" />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live A4 Letterhead Sheet Preview */}
        <div className="lg:col-span-8 print-area flex justify-center">
          <div
            className="w-full max-w-[650px] aspect-[210/297] shadow-2xl overflow-hidden flex flex-col justify-between relative"
            style={{
              backgroundColor: pageBg,
              color: bodyTextColor,
              fontFamily: activeFont,
              border:
                borderStyle === 'thin'
                  ? `2px solid ${primary}`
                  : borderStyle === 'double'
                  ? `6px double ${primary}`
                  : borderStyle === 'frame' || tpl.headerStyle === 'frame'
                  ? `6px solid ${primary}`
                  : '1px solid #e2e8f0',
            }}
          >
            {/* Decorative Header */}
            <div className="relative shrink-0">
              {tpl.headerStyle === 'wave' && (
                <svg viewBox="0 0 600 120" className="w-full block h-28" preserveAspectRatio="none">
                  <path d="M0,0 H600 V88 Q430,122 250,86 T0,98 Z" fill={primary} />
                  <path d="M0,98 Q140,70 250,86 T600,88 V96 Q430,130 250,94 T0,106 Z" fill={accent} />
                </svg>
              )}
              {tpl.headerStyle === 'diagonal' && (
                <svg viewBox="0 0 600 116" className="w-full block h-28" preserveAspectRatio="none">
                  <polygon points="0,0 600,0 600,82 0,108" fill={primary} />
                  <polygon points="0,106 600,80 600,88 0,114" fill={accent} />
                </svg>
              )}
              {(tpl.headerStyle === 'bar' || tpl.headerStyle === 'band' || tpl.headerStyle === 'split') && (
                <div
                  className="h-28 w-full"
                  style={{
                    background:
                      tpl.headerStyle === 'split'
                        ? `linear-gradient(90deg, ${primary} 0%, ${primary} 72%, ${accent} 72%, ${accent} 100%)`
                        : primary,
                    borderBottom: `5px solid ${accent}`,
                  }}
                />
              )}
              {tpl.headerStyle === 'classic' && (
                <div className="h-28 w-full border-b-4 flex items-end" style={{ borderColor: primary, backgroundColor: pageBg }}>
                  <div className="w-full h-1" style={{ backgroundColor: accent }} />
                </div>
              )}
              {(tpl.headerStyle === 'frame' || tpl.headerStyle === 'minimal') && (
                <div
                  className="h-24 w-full"
                  style={{
                    backgroundColor: tpl.headerStyle === 'minimal' ? '#f8fafc' : pageBg,
                    borderBottom: `3px solid ${primary}`,
                  }}
                />
              )}

              {/* Header Content */}
              <div
                className={`absolute inset-0 px-8 flex items-center gap-4 ${
                  alignHeader === 'center' ? 'justify-center text-center' : 'justify-between'
                }`}
                style={{
                  color: ['classic', 'frame', 'minimal'].includes(tpl.headerStyle) ? primary : '#ffffff',
                }}
              >
                <div className={`flex items-center gap-3.5 min-w-0 ${alignHeader === 'center' ? 'flex-col sm:flex-row' : ''}`}>
                  {logoSrc && (
                    <img
                      src={logoSrc}
                      alt="Logo"
                      style={{ width: logoSize, height: logoSize }}
                      className={`object-contain shrink-0 ${logoRounded ? 'rounded-xl bg-white/95 p-1 shadow-xs' : ''}`}
                    />
                  )}
                  <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-black tracking-tight leading-tight truncate">{orgName}</h1>
                    <p className="text-xs opacity-90 mt-0.5 truncate">{tagline}</p>
                  </div>
                </div>
                {regNo && alignHeader !== 'center' && (
                  <div className="text-right text-[10px] font-mono opacity-85 shrink-0 hidden sm:block max-w-[145px]">
                    {regNo}
                  </div>
                )}
              </div>
            </div>

            {/* Center Watermark */}
            {showWatermark && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
                {logoSrc ? (
                  <img
                    src={logoSrc}
                    alt=""
                    className="w-60 h-60 object-contain"
                    style={{ opacity: watermarkOpacity / 100 }}
                  />
                ) : (
                  <div
                    className="text-5xl font-black uppercase tracking-widest -rotate-30 text-center px-8"
                    style={{ color: primary, opacity: watermarkOpacity / 100 }}
                  >
                    {orgName}
                  </div>
                )}
              </div>
            )}

            {/* Body Area */}
            <div className="relative z-10 flex-1 px-10 py-6 flex flex-col justify-between">
              <div>
                {showRefDate && (
                  <div className="flex justify-between text-xs font-semibold pb-4 mb-6 border-b border-slate-300/70" style={{ color: bodyTextColor }}>
                    <span>Ref. No.: ________________</span>
                    <span>Date: ____ / ____ / 202_</span>
                  </div>
                )}

                <div
                  className="leading-7 whitespace-pre-wrap min-h-[260px]"
                  style={{ fontSize, color: bodyTextColor }}
                >
                  {bodyText}
                </div>
              </div>

              {/* Signature Block with Uploaded Signature */}
              <div className="pt-6 flex justify-end">
                <div className="text-center w-52">
                  {signatureSrc ? (
                    <img
                      src={signatureSrc}
                      alt="Authorized Signature"
                      style={{ height: signatureSize }}
                      className="mx-auto object-contain mb-1 mix-blend-multiply"
                    />
                  ) : (
                    <div className="h-10" />
                  )}
                  <div className="border-t border-slate-400 pt-1.5 text-xs font-bold" style={{ color: primary }}>
                    For {orgName}
                  </div>
                  <div className="text-[10px] opacity-75 mt-0.5">
                    {signatory}{signatorySub ? ` · ${signatorySub}` : ''}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Bar */}
            <div
              className="relative z-10 px-8 py-3.5 text-[10.5px] flex flex-wrap items-center justify-between gap-2 shrink-0"
              style={
                footerStyle === 'light'
                  ? { backgroundColor: '#f8fafc', color: primary, borderTop: `3px solid ${primary}` }
                  : footerStyle === 'accent'
                  ? { backgroundColor: accent, color: '#0f172a', borderTop: `3px solid ${primary}` }
                  : { backgroundColor: primary, color: '#ffffff', borderTop: `3px solid ${accent}` }
              }
            >
              <span className="truncate max-w-[52%] font-medium">{address}</span>
              <span className="font-mono whitespace-nowrap">
                {phone}{email ? ` · ${email}` : ''}{website ? ` · ${website}` : ''}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
