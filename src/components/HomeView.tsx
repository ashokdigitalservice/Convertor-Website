import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Search,
  ExternalLink,
  X,
  Fingerprint,
  CreditCard,
  Vote,
  Globe,
  Car,
  FileText,
  HeartPulse,
  Baby,
  Landmark,
  FolderLock,
  GraduationCap,
  HardHat,
  Sprout,
  Wallet,
  ShieldCheck,
  Hammer,
  Building2,
  Receipt,
  Calculator,
  Accessibility,
  TrainFront,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  Smartphone,
  Calendar,
  ChevronRight,
  Camera,
  IdCard,
  Heart,
  FileEdit,
} from 'lucide-react';
import { ASSETS, CATEGORY_LABELS, GOV_SERVICES, TOOLS_CATALOG } from '../data/catalog';
import { ToolThumbnail } from './ToolThumbnail';
import { SafeImage } from './SafeImage';
import type { GovServiceGuide, ToolCategory, ToolDefinition } from '../types';

interface HomeViewProps {
  onOpenTool: (tool: ToolDefinition) => void;
  onNavigate: (view: 'services' | 'web-design' | 'drafts' | 'contact') => void;
}

const SERVICE_ICON_MAP: Record<string, { Icon: React.ElementType; bg: string; color: string }> = {
  'cm-kamal-yojana': { Icon: Sparkles, bg: 'bg-pink-50', color: 'text-pink-600' },
  'aadhaar-update': { Icon: Fingerprint, bg: 'bg-orange-50', color: 'text-orange-600' },
  'pan-card': { Icon: CreditCard, bg: 'bg-blue-50', color: 'text-blue-600' },
  'voter-id': { Icon: Vote, bg: 'bg-emerald-50', color: 'text-emerald-600' },
  passport: { Icon: Globe, bg: 'bg-indigo-50', color: 'text-indigo-600' },
  'parivahan-dl': { Icon: Car, bg: 'bg-amber-50', color: 'text-amber-700' },
  'rc-challan': { Icon: Car, bg: 'bg-cyan-50', color: 'text-cyan-700' },
  'ration-card': { Icon: FileText, bg: 'bg-yellow-50', color: 'text-yellow-700' },
  ayushman: { Icon: HeartPulse, bg: 'bg-rose-50', color: 'text-rose-600' },
  'abha-health-id': { Icon: HeartPulse, bg: 'bg-teal-50', color: 'text-teal-700' },
  'birth-certificate': { Icon: Baby, bg: 'bg-fuchsia-50', color: 'text-fuchsia-600' },
  'income-caste': { Icon: Landmark, bg: 'bg-indigo-50', color: 'text-indigo-700' },
  digilocker: { Icon: FolderLock, bg: 'bg-violet-50', color: 'text-violet-700' },
  'scholarship-nsp': { Icon: GraduationCap, bg: 'bg-rose-50', color: 'text-rose-700' },
  'e-shram': { Icon: HardHat, bg: 'bg-amber-50', color: 'text-amber-600' },
  'pm-kisan': { Icon: Sprout, bg: 'bg-green-50', color: 'text-green-700' },
  'epfo-pf': { Icon: Wallet, bg: 'bg-sky-50', color: 'text-sky-700' },
  'life-certificate': { Icon: ShieldCheck, bg: 'bg-amber-50', color: 'text-amber-800' },
  'pm-vishwakarma': { Icon: Hammer, bg: 'bg-orange-50', color: 'text-orange-700' },
  'udyam-msme': { Icon: Building2, bg: 'bg-blue-50', color: 'text-blue-700' },
  'gst-registration': { Icon: Receipt, bg: 'bg-sky-50', color: 'text-sky-600' },
  'income-tax-return': { Icon: Calculator, bg: 'bg-purple-50', color: 'text-purple-700' },
  'disability-card': { Icon: Accessibility, bg: 'bg-cyan-50', color: 'text-cyan-700' },
  'irctc-train': { Icon: TrainFront, bg: 'bg-red-50', color: 'text-red-600' },
  'cyber-fraud': { Icon: ShieldAlert, bg: 'bg-rose-50', color: 'text-rose-700' },
};

export function HomeView({ onOpenTool, onNavigate }: HomeViewProps) {
  const [selectedCat, setSelectedCat] = useState<'all' | ToolCategory>('all');
  const [queryText, setQueryText] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeService, setActiveService] = useState<GovServiceGuide | null>(null);

  const openById = (id: string) => {
    const found = TOOLS_CATALOG.find((t) => t.id === id);
    if (found) onOpenTool(found);
  };

  const filteredTools = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return TOOLS_CATALOG.filter((tool) => {
      const matchesCat = selectedCat === 'all' || tool.category === selectedCat;
      const matchesQ =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.shortDesc.toLowerCase().includes(q) ||
        tool.id.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [selectedCat, queryText]);

  const searchSuggestions = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return [];
    return TOOLS_CATALOG.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.shortDesc.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [queryText]);

  const categories: Array<'all' | ToolCategory> = [
    'all',
    'print-photos',
    'pdf-docs',
    'cards-resumes',
    'shop-coaching',
  ];

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchSuggestions.length > 0) {
      onOpenTool(searchSuggestions[0]);
    } else {
      const el = document.getElementById('all-tools-grid');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-11">
      {/* VIBRANT LAVENDER -> ROYAL INDIGO-VIOLET HERO CARD (Inspired by Screenshot with Custom Palette) */}
      <section className="relative">
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-b from-[#f3ecff] via-[#ede4ff] to-[#e2d3fc] dark:from-[#1f1338] dark:via-[#1a1030] dark:to-[#130b26] border border-violet-200/70 dark:border-violet-900/60 shadow-[0_18px_50px_-20px_rgba(91,33,182,0.28)] pt-8 sm:pt-11 pb-24 sm:pb-28 px-4 sm:px-8">
          {/* Soft Decorative Glows */}
          <div className="absolute -top-24 -left-16 w-72 h-72 rounded-full bg-fuchsia-300/25 blur-3xl pointer-events-none" />
          <div className="absolute -top-16 -right-12 w-72 h-72 rounded-full bg-indigo-300/30 blur-3xl pointer-events-none" />

          {/* Headline */}
          <div className="relative z-10 text-center max-w-2xl mx-auto space-y-2.5">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#1a1030] dark:text-white leading-tight">
              What are you{' '}
              <span className="bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#4f46e5] bg-clip-text text-transparent">
                printing
              </span>{' '}
              today?
            </h1>
            <p className="text-sm sm:text-base font-medium text-slate-600 dark:text-violet-200/80">
              Pick a tool. Your print is ready in minutes — 100% free forever.
            </p>
          </div>

          {/* Floating Visual Tool Collage sitting on top of the curved purple wave */}
          <div className="relative z-10 mt-8 sm:mt-10 flex items-end justify-center gap-3 sm:gap-5 px-2 overflow-visible">
            {/* Resume Card Preview */}
            <button
              type="button"
              onClick={() => openById('resume-maker')}
              className="hidden md:flex w-28 h-36 bg-white rounded-xl shadow-xl border border-violet-100 p-2.5 flex-col justify-between -rotate-6 hover:-translate-y-2 transition-transform cursor-pointer shrink-0"
            >
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-6 rounded-full bg-violet-100 border border-violet-300 shrink-0" />
                <div className="space-y-1 flex-1">
                  <div className="h-1.5 bg-slate-800 rounded w-full" />
                  <div className="h-1 bg-violet-500 rounded w-2/3" />
                </div>
              </div>
              <div className="space-y-1">
                <div className="h-1 bg-slate-200 rounded w-full" />
                <div className="h-1 bg-slate-200 rounded w-5/6" />
                <div className="h-1 bg-slate-200 rounded w-4/5" />
                <div className="h-1 bg-slate-200 rounded w-full" />
              </div>
              <div className="text-[9px] font-extrabold text-violet-700 text-center">Resume CV</div>
            </button>

            {/* Passport Grid Card */}
            <button
              type="button"
              onClick={() => openById('passport-photo')}
              className="hidden sm:flex w-36 h-28 bg-white rounded-xl shadow-xl border border-violet-100 overflow-hidden flex-col -rotate-3 hover:-translate-y-2 transition-transform cursor-pointer shrink-0 relative"
            >
              <SafeImage src={ASSETS.thumbPassportGrid} alt="Passport Photo Sheet" className="w-full h-full object-cover" />
              <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 text-[8px] font-bold bg-indigo-700/90 text-white rounded">
                Passport
              </span>
            </button>

            {/* Royal Wedding Card */}
            <button
              type="button"
              onClick={() => openById('wedding-card')}
              className="w-28 sm:w-32 h-32 sm:h-36 rounded-xl shadow-2xl border-2 border-[#e2bc6b] bg-gradient-to-br from-[#7f1229] via-[#5c0b1c] to-[#3a0510] p-2.5 flex flex-col items-center justify-between -rotate-2 hover:-translate-y-2 transition-transform cursor-pointer shrink-0"
            >
              <div className="text-[9px] font-bold text-[#fde68a]">शुभ विवाह</div>
              <div className="w-10 h-10 rounded-full border border-[#e2bc6b]/70 flex items-center justify-center text-[#fde68a] text-lg font-serif">
                ॐ
              </div>
              <div className="text-center">
                <div className="text-[8px] font-semibold text-amber-100">5-Page Card</div>
                <div className="text-[7px] text-[#fde68a]/80">Hindi &amp; English</div>
              </div>
            </button>

            {/* Centerpiece Red PDF Toolkit Box */}
            <button
              type="button"
              onClick={() => openById('pdf-toolkit')}
              className="w-32 sm:w-40 h-36 sm:h-40 rounded-2xl shadow-2xl bg-gradient-to-b from-[#dc2626] via-[#b91c1c] to-[#7f1d1d] p-2.5 flex flex-col items-center justify-center relative hover:-translate-y-2 transition-transform cursor-pointer shrink-0 border-2 border-red-300/60"
            >
              <div className="absolute -top-2.5 w-16 h-4 rounded-t-lg border-4 border-b-0 border-slate-900" />
              <div className="w-20 h-22 sm:w-24 sm:h-24 bg-white rounded-xl shadow-md flex flex-col items-center justify-center gap-1 -rotate-3">
                <span className="text-xl sm:text-2xl font-black text-red-600 tracking-tight">PDF</span>
                <span className="px-2 py-0.5 text-[8px] font-bold bg-red-600 text-white rounded-full">Merge · Split</span>
              </div>
            </button>

            {/* ID Card Crop Visual */}
            <button
              type="button"
              onClick={() => openById('id-card-crop')}
              className="w-28 sm:w-36 h-28 sm:h-32 rounded-xl shadow-2xl bg-white p-2.5 flex flex-col justify-between rotate-2 hover:-translate-y-2 transition-transform cursor-pointer shrink-0 relative border-2 border-violet-400"
            >
              <SafeImage src={ASSETS.featureIdDocs} alt="ID Card Crop" className="w-full h-full object-cover rounded-lg opacity-90" />
              <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 text-[8px] font-bold bg-violet-700 text-white rounded">
                3×9 Sheet
              </span>
            </button>

            {/* Birthday Poster */}
            <button
              type="button"
              onClick={() => openById('poster-maker')}
              className="hidden sm:flex w-28 h-32 rounded-xl shadow-xl bg-gradient-to-br from-amber-50 via-pink-50 to-violet-100 border border-pink-200 p-2 flex-col items-center justify-between rotate-3 hover:-translate-y-2 transition-transform cursor-pointer shrink-0"
            >
              <div className="text-2xl leading-none">🎂🎉</div>
              <div className="text-[10px] font-black text-pink-700 text-center leading-tight">Festival &amp; Wish Posters</div>
              <div className="text-[8px] font-bold px-2 py-0.5 bg-violet-700 text-white rounded-full">26 Designs</div>
            </button>

            {/* UPI QR Phone Mock */}
            <button
              type="button"
              onClick={() => openById('upi-qr')}
              className="hidden md:flex w-24 h-36 rounded-2xl shadow-xl bg-slate-900 p-1.5 rotate-6 hover:-translate-y-2 transition-transform cursor-pointer shrink-0 overflow-hidden"
            >
              <SafeImage src={ASSETS.thumbUpiInvoice} alt="UPI QR" className="w-full h-full object-cover rounded-xl" />
            </button>
          </div>

          {/* Curved Royal Purple/Indigo Wave Bottom */}
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 w-full h-24 sm:h-28 pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M0,78 C360,6 1080,6 1440,78 L1440,160 L0,160 Z"
              fill="url(#heroWaveGrad)"
            />
            <defs>
              <linearGradient id="heroWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#5b21b6" />
                <stop offset="50%" stopColor="#6d28d9" />
                <stop offset="100%" stopColor="#4338ca" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Centered White Floating Search Bar overlapping the wave bottom */}
        <form
          onSubmit={handleHeroSearchSubmit}
          className="relative z-20 max-w-xl mx-auto -mt-7 px-3"
        >
          <div className="flex items-center bg-white dark:bg-slate-900 border border-violet-200/80 dark:border-violet-800 rounded-2xl shadow-[0_12px_35px_-10px_rgba(76,29,149,0.35)] p-1.5 pl-4 gap-2">
            <Search className="w-4 h-4 text-violet-600 shrink-0" />
            <input
              type="text"
              value={queryText}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search passport photo, wedding card, poster, PDF..."
              className="flex-1 bg-transparent text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none py-2"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#6d28d9] to-[#4f46e5] hover:from-[#5b21b6] hover:to-[#4338ca] rounded-xl cursor-pointer whitespace-nowrap shrink-0"
            >
              Search <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {searchFocused && searchSuggestions.length > 0 && (
            <div className="absolute left-3 right-3 top-full mt-2 bg-white dark:bg-slate-900 border border-violet-100 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-30">
              {searchSuggestions.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onMouseDown={() => onOpenTool(t)}
                  className="w-full px-4 py-2.5 text-left hover:bg-violet-50 dark:hover:bg-slate-800 flex items-center justify-between gap-3 border-b last:border-b-0 border-slate-100 dark:border-slate-800 cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{t.name}</div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">{t.shortDesc}</div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </form>
      </section>

      {/* FEATURED 4 VIBRANT PROMO BANNERS (Matching Screenshot) */}
      <section className="space-y-3.5">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">Featured</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* ID Card Print */}
          <button
            type="button"
            onClick={() => openById('id-card-crop')}
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#4c1d95] via-[#6d28d9] to-[#7c3aed] p-5 text-left text-white shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-between gap-3 min-h-[118px]"
          >
            <div className="space-y-1.5 relative z-10">
              <div className="text-lg font-black leading-tight">ID Card Print</div>
              <div className="text-[11px] text-violet-100">Photo se seedha print · 3×9</div>
              <span className="inline-block mt-1 px-3 py-1 text-[11px] font-bold bg-white text-violet-900 rounded-full">
                Try Now
              </span>
            </div>
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <IdCard className="w-8 h-8 text-amber-300" />
            </div>
          </button>

          {/* Passport Photo */}
          <button
            type="button"
            onClick={() => openById('passport-photo')}
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1d4ed8] via-[#2563eb] to-[#0ea5e9] p-5 text-left text-white shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-between gap-3 min-h-[118px]"
          >
            <div className="space-y-1.5 relative z-10">
              <div className="text-lg font-black leading-tight">Passport Photo</div>
              <div className="text-[11px] text-blue-100">1 photo se poori sheet</div>
              <span className="inline-block mt-1 px-3 py-1 text-[11px] font-bold bg-white text-blue-900 rounded-full">
                Try Now
              </span>
            </div>
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <Camera className="w-8 h-8 text-white" />
            </div>
          </button>

          {/* Wedding Card */}
          <button
            type="button"
            onClick={() => openById('wedding-card')}
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#881337] via-[#be123c] to-[#d97706] p-5 text-left text-white shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-between gap-3 min-h-[118px]"
          >
            <div className="space-y-1.5 relative z-10">
              <div className="text-lg font-black leading-tight">Wedding Card</div>
              <div className="text-[11px] text-amber-100">5-Page Hindi &amp; English</div>
              <span className="inline-block mt-1 px-3 py-1 text-[11px] font-bold bg-white text-rose-900 rounded-full">
                Make Card
              </span>
            </div>
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <Heart className="w-8 h-8 text-amber-200" />
            </div>
          </button>

          {/* Photo Editor / PDF Toolkit */}
          <button
            type="button"
            onClick={() => openById('photo-editor')}
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f766e] via-[#0d9488] to-[#10b981] p-5 text-left text-white shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-between gap-3 min-h-[118px]"
          >
            <div className="space-y-1.5 relative z-10">
              <div className="text-lg font-black leading-tight">Photo Editor</div>
              <div className="text-[11px] text-emerald-100">Auto fix, filters &amp; crop</div>
              <span className="inline-block mt-1 px-3 py-1 text-[11px] font-bold bg-white text-teal-900 rounded-full">
                Edit Now
              </span>
            </div>
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <FileEdit className="w-8 h-8 text-amber-200" />
            </div>
          </button>
        </div>
      </section>

      {/* CATEGORY TABS + COMPACT 6-COLUMN VISUAL TOOL GRID */}
      <section id="all-tools-grid" className="space-y-6">
        <div className="flex flex-wrap items-center justify-center gap-1.5 p-1.5 bg-white dark:bg-slate-900 border border-violet-100 dark:border-slate-800 rounded-full max-w-fit mx-auto shadow-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-4 py-1.5 text-xs font-bold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                selectedCat === cat
                  ? 'bg-[#1a1030] dark:bg-violet-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-violet-800 dark:hover:text-white'
              }`}
            >
              {cat === 'all' ? 'All tools' : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filteredTools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => onOpenTool(tool)}
              className="group relative text-center bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-violet-400 dark:hover:border-violet-500 hover:-translate-y-1 hover:shadow-[0_14px_30px_-12px_rgba(91,33,182,0.22)] rounded-2xl overflow-hidden flex flex-col transition-all duration-300 cursor-pointer"
            >
              {tool.id === 'photo-editor' && (
                <span className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-full shadow-sm tm-hover-pop">
                  New
                </span>
              )}
              {tool.id === 'id-card-crop' && (
                <span className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 text-[9px] font-extrabold tracking-wide bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-full shadow-sm">
                  ✦ 3×9
                </span>
              )}
              <div className="w-full">
                <ToolThumbnail toolId={tool.id} toolName={tool.name} />
              </div>

              <div className="px-3 pt-1 pb-3.5 flex-1 flex flex-col items-center justify-start gap-0.5">
                <h2 className="text-[13px] font-bold text-slate-900 dark:text-white group-hover:text-violet-700 dark:group-hover:text-violet-300 transition-colors leading-snug">
                  {tool.name}
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-tight">
                  {tool.shortDesc}
                </p>
              </div>
            </button>
          ))}
        </div>

        {filteredTools.length === 0 && (
          <div className="p-10 text-center text-sm text-slate-500 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900">
            No tools match &quot;{queryText}&quot;. Try clearing your search.
          </div>
        )}
      </section>

      {/* ALL 25 ONLINE SERVICES GRID */}
      <section id="online-services" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Online services
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Official links, papers to bring, fees and steps. Pick one to see how it is done.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-violet-700 dark:text-violet-400 hover:underline whitespace-nowrap cursor-pointer"
          >
            View full guide <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {GOV_SERVICES.map((svc) => {
            const ic = SERVICE_ICON_MAP[svc.id] || { Icon: FileText, bg: 'bg-slate-100', color: 'text-slate-700' };
            const Icon = ic.Icon;
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => setActiveService(svc)}
                className="relative group text-left bg-white dark:bg-slate-900 border border-violet-100/80 dark:border-slate-800 hover:border-violet-500 dark:hover:border-violet-400 hover:shadow-md rounded-xl p-3 flex items-center gap-3 transition-all cursor-pointer"
              >
                {svc.isNew && (
                  <span className="absolute -top-2 right-2 px-1.5 py-0.5 text-[9px] font-bold text-white bg-violet-700 rounded-full">
                    New
                  </span>
                )}
                <div className={`w-9 h-9 rounded-lg shrink-0 flex items-center justify-center ${ic.bg} dark:bg-slate-800 ${ic.color} dark:text-violet-300`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-violet-700 dark:group-hover:text-violet-400 truncate">
                    {svc.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {svc.shortDesc || svc.portalName}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bold Royal Indigo-Purple Website Design Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1e0a42] via-[#4c1d95] to-[#3730a3] text-white p-7 sm:p-10 shadow-xl">
        <div className="relative z-10 max-w-xl space-y-5">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Professional website design for your business
            </h2>
            <p className="text-xs sm:text-sm text-violet-100/90">
              Design, development and launch, all done by our team.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-xs">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-violet-300" />
              <div>
                <div className="text-violet-200/80 text-[10px]">Works on</div>
                <div className="font-bold">Phone and PC</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-violet-300" />
              <div>
                <div className="text-violet-200/80 text-[10px]">Ready in</div>
                <div className="font-bold">7 to 15 days</div>
              </div>
            </div>
          </div>

          <div className="pt-1 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('web-design')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-900 bg-white hover:bg-violet-50 rounded-xl shadow cursor-pointer"
            >
              Start my website <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-xl cursor-pointer"
            >
              Contact us
            </button>
          </div>
        </div>
      </section>

      {/* Service Detail Modal */}
      {activeService && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-violet-700 dark:text-violet-400">
                  {activeService.category} · {activeService.portalName}
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {activeService.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveService(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close service guide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeService.summary}
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                <div className="text-slate-500">Official Fee</div>
                <div className="font-bold text-slate-900 dark:text-white mt-0.5">{activeService.typicalFee}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                <div className="text-slate-500">Time Taken</div>
                <div className="font-bold text-slate-900 dark:text-white mt-0.5">{activeService.turnaround}</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Papers to bring:</div>
              <ul className="space-y-1">
                {activeService.documents.map((doc) => (
                  <li key={doc} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActiveService(null)}
                className="px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
              >
                Close
              </button>
              <a
                href={activeService.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg"
              >
                Open Official Portal <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
