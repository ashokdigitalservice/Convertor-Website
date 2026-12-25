import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Menu,
  X,
  Sun,
  Moon,
  ShieldCheck,
  ArrowUp,
  LogOut,
  Phone,
  Mail,
  User as UserIcon,
  FolderOpen,
  ChevronDown,
  Search,
  IdCard,
  Users,
  Camera,
  SlidersHorizontal,
  ImagePlus,
  Minimize2,
  FileImage,
  Files,
  PenTool,
  QrCode,
  Receipt,
  Sparkles,
  ListOrdered,
  FileBadge2,
  FileText,
  FileEdit,
  Keyboard,
  Grid3X3,
  ClipboardCheck,
  Clock,
  Heart,
  HeartHandshake,
  Flame,
  Cake,
  Instagram,
  Youtube,
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider, useAuth } from './context/AuthContext';
import { HomeView } from './components/HomeView';
import { ServicesView, WebDesignView } from './components/ServicesPricingWeb';
import { SavedDraftsView } from './components/SavedDraftsView';
import { ContactView } from './components/ContactView';
import { ToolWorkspace } from './components/tools/ToolWorkspace';
import { TOOLS_CATALOG } from './data/catalog';
import { SITE_CONFIG } from './config/siteConfig';
import type { LocalDraft } from './lib/localStore';
import type { AppView, ToolDefinition } from './types';

type MegaKey = 'photos' | 'pdf' | 'cards';

interface MegaMenuItem {
  id: string;
  label: string;
  sub: string;
  Icon: React.ElementType;
  bg: string;
  color: string;
}

const MEGA_MENUS: Record<MegaKey, { label: string; items: MegaMenuItem[] }> = {
  photos: {
    label: 'Photos and ID',
    items: [
      { id: 'id-card-crop', label: 'ID Card Crop & Print', sub: '4-corner align & 3×9 sheet', Icon: IdCard, bg: 'bg-blue-50', color: 'text-blue-600' },
      { id: 'bulk-id', label: 'Bulk ID Cards', sub: '12 templates · CSV & PVC', Icon: Users, bg: 'bg-indigo-50', color: 'text-indigo-600' },
      { id: 'passport-photo', label: 'Passport Photo', sub: 'A4, 4×6 & stamp sheets', Icon: Camera, bg: 'bg-rose-50', color: 'text-rose-600' },
      { id: 'photo-editor', label: 'Photo Editor', sub: 'Auto fix, filters & crop', Icon: SlidersHorizontal, bg: 'bg-purple-50', color: 'text-purple-600' },
      { id: 'joint-photo', label: 'Joint Photo', sub: 'Merge two portraits cleanly', Icon: ImagePlus, bg: 'bg-emerald-50', color: 'text-emerald-600' },
      { id: 'photo-resizer', label: 'Photo & Signature Resize', sub: 'Exact px, DPI & exam KB', Icon: Minimize2, bg: 'bg-amber-50', color: 'text-amber-600' },
    ],
  },
  pdf: {
    label: 'PDF and shop',
    items: [
      { id: 'image-to-pdf', label: 'Image to PDF', sub: 'JPG & PNG to A4 PDF', Icon: FileImage, bg: 'bg-sky-50', color: 'text-sky-600' },
      { id: 'pdf-toolkit', label: 'PDF Toolkit', sub: 'Merge, split & rotate pages', Icon: Files, bg: 'bg-indigo-50', color: 'text-indigo-600' },
      { id: 'pdf-sign', label: 'PDF Sign & Watermark', sub: 'Draw/upload sign & logo', Icon: PenTool, bg: 'bg-violet-50', color: 'text-violet-600' },
      { id: 'upi-qr', label: 'UPI Payment QR', sub: 'Standee card with shop name', Icon: QrCode, bg: 'bg-teal-50', color: 'text-teal-600' },
      { id: 'bill-maker', label: 'Bill & Invoice Maker', sub: 'GST bill, logo & signature', Icon: Receipt, bg: 'bg-emerald-50', color: 'text-emerald-600' },
      { id: 'poster-maker', label: 'Poster Maker', sub: '26 festival & offer posters', Icon: Sparkles, bg: 'bg-pink-50', color: 'text-pink-600' },
      { id: 'rate-list-maker', label: 'Rate List Poster', sub: '8 shop templates + QR', Icon: ListOrdered, bg: 'bg-orange-50', color: 'text-orange-600' },
      { id: 'letterhead-maker', label: 'Letterhead Maker', sub: '12 pads · logo & signature', Icon: FileBadge2, bg: 'bg-amber-50', color: 'text-amber-700' },
    ],
  },
  cards: {
    label: 'Cards and resume',
    items: [
      { id: 'resume-maker', label: 'Resume Maker', sub: 'PDF, Word, JPG', Icon: FileText, bg: 'bg-orange-50', color: 'text-orange-600' },
      { id: 'application-maker', label: 'Application Maker', sub: 'Bank, school, police letters', Icon: FileEdit, bg: 'bg-rose-50', color: 'text-rose-600' },
      { id: 'hindi-typing', label: 'Hindi Typing & Kruti Dev', sub: 'Hinglish to Hindi · Voice', Icon: Keyboard, bg: 'bg-slate-100', color: 'text-slate-700' },
      { id: 'omr-maker', label: 'OMR Sheet Maker', sub: '20 to 200 questions', Icon: Grid3X3, bg: 'bg-violet-50', color: 'text-violet-600' },
      { id: 'age-calculator', label: 'Age Calculator', sub: 'Age for form cut-off date', Icon: Clock, bg: 'bg-purple-50', color: 'text-purple-600' },
      { id: 'wedding-card', label: 'Wedding Card', sub: 'Shaadi card · Hindi & English', Icon: Heart, bg: 'bg-pink-50', color: 'text-pink-600' },
      { id: 'biodata-maker', label: 'Marriage Biodata', sub: 'Shaadi biodata · Hindi & English', Icon: HeartHandshake, bg: 'bg-rose-50', color: 'text-rose-600' },
      { id: 'shok-sandesh', label: 'Shok Sandesh', sub: 'Shraddhanjali · Uthavna', Icon: Flame, bg: 'bg-amber-50', color: 'text-amber-600' },
      { id: 'birthday-card', label: 'Birthday Card', sub: 'Invite & wishes', Icon: Cake, bg: 'bg-fuchsia-50', color: 'text-fuchsia-600' },
      { id: 'letterhead-maker', label: 'Letterhead Maker', sub: 'Logo, sign & custom colors', Icon: ClipboardCheck, bg: 'bg-indigo-50', color: 'text-indigo-600' },
    ],
  },
};

function BrandWordmark({ size = 'md' }: { size?: 'md' | 'sm' }) {
  return (
    <span className={`inline-flex items-center font-black tracking-tight font-display ${size === 'sm' ? 'text-lg' : 'text-xl sm:text-2xl'}`}>
      <span className="text-[#1e1b4b] dark:text-white">Tool</span>
      <span className="relative bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#4f46e5] bg-clip-text text-transparent">
        Mitra
        <span
          className="absolute -top-0.5 right-[18%] w-1.5 h-1.5 rounded-full bg-orange-500"
          aria-hidden="true"
        />
      </span>
    </span>
  );
}

function AppShell() {
  const { firebaseUser, profile, signingIn, error: authError, signIn, logOut, clearError } = useAuth();
  const [view, setView] = useState<AppView>('home');
  const [activeTool, setActiveTool] = useState<ToolDefinition | null>(null);
  const [activeDraft, setActiveDraft] = useState<LocalDraft | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [openMega, setOpenMega] = useState<MegaKey | null>(null);
  const [headerQuery, setHeaderQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const navContainerRef = useRef<HTMLDivElement | null>(null);
  const closeMegaTimerRef = useRef<number | null>(null);

  const handleMegaEnter = (key: MegaKey) => {
    if (closeMegaTimerRef.current !== null) {
      window.clearTimeout(closeMegaTimerRef.current);
      closeMegaTimerRef.current = null;
    }
    setOpenMega(key);
    setSearchOpen(false);
  };

  const handleMegaLeave = () => {
    if (closeMegaTimerRef.current !== null) {
      window.clearTimeout(closeMegaTimerRef.current);
    }
    closeMegaTimerRef.current = window.setTimeout(() => {
      setOpenMega(null);
      closeMegaTimerRef.current = null;
    }, 140);
  };

  useEffect(() => {
    return () => {
      if (closeMegaTimerRef.current !== null) {
        window.clearTimeout(closeMegaTimerRef.current);
      }
    };
  }, []);
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem('justmitra-theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('justmitra-theme', dark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [dark]);

  useEffect(() => {
    if (firebaseUser && loginModalOpen) {
      setLoginModalOpen(false);
    }
  }, [firebaseUser, loginModalOpen]);

  // Ctrl+K / Cmd+K quick search & Escape close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        setOpenMega(null);
        setTimeout(() => searchInputRef.current?.focus(), 0);
      } else if (e.key === 'Escape') {
        setOpenMega(null);
        setSearchOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Click outside closes mega-menu / search dropdown
  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (navContainerRef.current && !navContainerRef.current.contains(e.target as Node)) {
        setOpenMega(null);
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const searchMatches = useMemo(() => {
    const q = headerQuery.trim().toLowerCase();
    const list = q
      ? TOOLS_CATALOG.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.shortDesc.toLowerCase().includes(q) ||
            t.id.toLowerCase().includes(q)
        )
      : TOOLS_CATALOG.filter((t) => t.popular);
    return list.slice(0, 8);
  }, [headerQuery]);

  const navigate = (next: AppView) => {
    setActiveTool(null);
    setActiveDraft(null);
    setView(next);
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
    setOpenMega(null);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTool = (tool: ToolDefinition, draft?: LocalDraft | null) => {
    setActiveTool(tool);
    setActiveDraft(draft || null);
    setView('tools');
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
    setOpenMega(null);
    setSearchOpen(false);
    setHeaderQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openToolById = (toolId: string) => {
    const found = TOOLS_CATALOG.find((t) => t.id === toolId);
    if (found) openTool(found);
  };

  const handleOpenDraft = (draft: LocalDraft) => {
    const found = TOOLS_CATALOG.find((t) => t.id === draft.toolId);
    if (found) openTool(found, draft);
  };

  const handleGoogleLogin = async () => {
    await signIn();
  };

  const displayName = profile?.displayName || firebaseUser?.displayName || 'Account';

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4FC] dark:bg-[#0B1020] text-[#141024] dark:text-[#F1F5F9]">
      {/* Slim Top Royal Purple Bar matching reference screenshot */}
      <div className="no-print bg-gradient-to-r from-[#5b21b6] via-[#7c3aed] to-[#6d28d9] text-white text-[11px] sm:text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-3">
          <div className="hidden md:flex items-center gap-4 text-purple-100">
            <a href={SITE_CONFIG.supportPhoneHref} className="inline-flex items-center gap-1.5 hover:text-white font-medium whitespace-nowrap">
              <Phone className="w-3 h-3" />
              <span>{SITE_CONFIG.supportPhone}</span>
            </a>
            <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="inline-flex items-center gap-1.5 hover:text-white font-medium whitespace-nowrap">
              <Mail className="w-3 h-3" />
              <span>{SITE_CONFIG.supportEmail}</span>
            </a>
          </div>

          <div className="flex items-center gap-2.5 mx-auto md:mx-0 font-semibold min-w-0">
            <span className="truncate">Free tools for cyber cafes and print shops</span>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-2.5 py-0.5 text-[10px] font-bold bg-[#140928] hover:bg-black text-white rounded-full whitespace-nowrap shrink-0 cursor-pointer"
            >
              See all tools
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 hover:bg-white/25 text-[10px] font-semibold text-white cursor-pointer"
            >
              <Instagram className="w-3 h-3" />
              <span>Instagram</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-600 hover:bg-rose-700 text-[10px] font-semibold text-white cursor-pointer"
            >
              <Youtube className="w-3 h-3" />
              <span>YouTube</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main White Header with Mega-Menu Dropdowns + Inline Ctrl+K Search + Login */}
      <header
        ref={navContainerRef}
        className="no-print sticky top-0 z-40 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur border-b border-violet-100 dark:border-slate-800 shadow-[0_2px_14px_rgba(91,33,182,0.06)]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-5">
          {/* Left: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white flex items-center justify-center text-xs font-black shadow-sm">
              TM
            </span>
            <BrandWordmark />
          </button>

          {/* Center: Mega-Menu Nav (Exact screenshot style) */}
          <nav className="hidden lg:flex items-center gap-1 text-[13px] font-semibold text-slate-700 dark:text-slate-200 relative">
            {(['photos', 'pdf', 'cards'] as MegaKey[]).map((key) => {
              const menu = MEGA_MENUS[key];
              const isOpen = openMega === key;
              return (
                <div
                  key={key}
                  className="relative"
                  onMouseEnter={() => handleMegaEnter(key)}
                  onMouseLeave={handleMegaLeave}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      setOpenMega((prev) => (prev === key ? null : key));
                      setSearchOpen(false);
                    }}
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                      isOpen
                        ? 'bg-violet-100 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300'
                        : 'hover:bg-violet-50 hover:text-violet-700 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{menu.label}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full pt-2 w-[500px] z-50">
                      <div className="tm-dropdown-in bg-white dark:bg-slate-900 border border-violet-100 dark:border-slate-700 rounded-2xl shadow-[0_18px_48px_rgba(30,27,75,0.16)] p-3">
                        <div className="grid grid-cols-2 gap-1.5">
                          {menu.items.map((item) => {
                            const Icon = item.Icon;
                            return (
                              <button
                                key={`${key}-${item.id}-${item.label}`}
                                type="button"
                                onClick={() => openToolById(item.id)}
                                className="flex items-center gap-3 p-2.5 rounded-xl text-left hover:bg-violet-50/80 dark:hover:bg-slate-800 transition-colors cursor-pointer group"
                              >
                                <span className={`w-9 h-9 rounded-xl ${item.bg} dark:bg-slate-800 ${item.color} flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6 group-hover:shadow-sm`}>
                                  <Icon className="w-4 h-4" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-[13px] font-bold text-slate-900 dark:text-white truncate group-hover:text-violet-700 dark:group-hover:text-violet-300 transition-colors">
                                    {item.label}
                                  </span>
                                  <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                    {item.sub}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => navigate('home')}
              className={`px-3 py-2 rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                view === 'home' && !openMega
                  ? 'text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40'
                  : 'hover:bg-violet-50 hover:text-violet-700 dark:hover:bg-slate-800'
              }`}
            >
              All tools
            </button>
            <button
              type="button"
              onClick={() => navigate('services')}
              className={`px-3 py-2 rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                view === 'services'
                  ? 'text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40'
                  : 'hover:bg-violet-50 hover:text-violet-700 dark:hover:bg-slate-800'
              }`}
            >
              Online services
            </button>
            <button
              type="button"
              onClick={() => navigate('drafts')}
              className={`px-3 py-2 rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                view === 'drafts'
                  ? 'text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40'
                  : 'hover:bg-violet-50 hover:text-violet-700 dark:hover:bg-slate-800'
              }`}
            >
              Saved
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className={`px-3 py-2 rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                view === 'contact'
                  ? 'text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40'
                  : 'hover:bg-violet-50 hover:text-violet-700 dark:hover:bg-slate-800'
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Right: Ctrl+K Search + Theme Toggle + Log in */}
          <div className="flex items-center gap-2 shrink-0 relative">
            <div className="hidden xl:block relative">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 focus-within:border-violet-500 focus-within:bg-white dark:focus-within:bg-slate-900 w-44 transition-all">
                <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={headerQuery}
                  onFocus={() => {
                    setSearchOpen(true);
                    setOpenMega(null);
                  }}
                  onChange={(e) => {
                    setHeaderQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search"
                  className="w-full bg-transparent text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                />
                <kbd className="px-1.5 py-0.5 text-[9px] font-bold text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded shrink-0">
                  Ctrl K
                </kbd>
              </div>

              {searchOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-white dark:bg-slate-900 border border-violet-100 dark:border-slate-700 rounded-2xl shadow-2xl p-2 z-50">
                  <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {headerQuery.trim() ? 'Matching tools' : 'Popular tools'}
                  </div>
                  {searchMatches.length === 0 ? (
                    <div className="px-2.5 py-3 text-xs text-slate-500">No tool found for “{headerQuery}”.</div>
                  ) : (
                    searchMatches.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => openTool(t)}
                        className="w-full px-2.5 py-2 rounded-xl text-left hover:bg-violet-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <div className="text-xs font-bold text-slate-900 dark:text-white">{t.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{t.shortDesc}</div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Toggle color theme"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {firebaseUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/70 dark:bg-violet-950/40 hover:bg-violet-100 text-sm font-semibold text-violet-900 dark:text-violet-200 cursor-pointer"
                >
                  {firebaseUser.photoURL ? (
                    <img
                      src={firebaseUser.photoURL}
                      alt={displayName}
                      className="w-7 h-7 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="w-7 h-7 rounded-lg bg-violet-700 text-white flex items-center justify-center text-xs font-bold">
                      {displayName.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="hidden sm:inline max-w-[100px] truncate">{displayName}</span>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-1.5 z-50">
                    <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{displayName}</div>
                      <div className="text-[11px] text-slate-500 truncate">{firebaseUser.email}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('drafts')}
                      className="w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-violet-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                    >
                      <FolderOpen className="w-3.5 h-3.5 text-violet-600" />
                      My workspace
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setUserMenuOpen(false);
                        await logOut();
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  clearError();
                  setLoginModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] hover:from-[#6d28d9] hover:to-[#5b21b6] rounded-xl shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserIcon className="w-4 h-4" />
                <span>Log in</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer with Grouped Tool Links */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-4 py-4 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex flex-wrap gap-2">
              {(['home', 'services', 'drafts', 'web-design', 'contact'] as AppView[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(id)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-violet-50 dark:bg-slate-800 text-violet-800 dark:text-violet-200 cursor-pointer"
                >
                  {id === 'home' ? 'All tools' : id === 'services' ? 'Online services' : id === 'drafts' ? 'Saved' : id === 'web-design' ? 'Web design' : 'Contact'}
                </button>
              ))}
            </div>
            {(['photos', 'pdf', 'cards'] as MegaKey[]).map((key) => (
              <div key={key} className="space-y-1.5">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-violet-700 dark:text-violet-400">
                  {MEGA_MENUS[key].label}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {MEGA_MENUS[key].items.map((item) => {
                    const Icon = item.Icon;
                    return (
                      <button
                        key={`mob-${key}-${item.id}-${item.label}`}
                        type="button"
                        onClick={() => openToolById(item.id)}
                        className="flex items-center gap-2.5 p-2 rounded-xl text-left hover:bg-violet-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <span className={`w-8 h-8 rounded-lg ${item.bg} ${item.color} flex items-center justify-center shrink-0`}>
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900 dark:text-white truncate">{item.label}</span>
                          <span className="block text-[10px] text-slate-500 truncate">{item.sub}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">
        {view === 'tools' && activeTool ? (
          <ToolWorkspace
            tool={activeTool}
            initialDraft={activeDraft}
            onBack={() => navigate('home')}
            onSelectTool={(nextTool) => openTool(nextTool)}
          />
        ) : view === 'services' ? (
          <ServicesView />
        ) : view === 'drafts' ? (
          <SavedDraftsView
            onOpenDraft={handleOpenDraft}
            onOpenTool={openToolById}
            onBrowseTools={() => navigate('home')}
          />
        ) : view === 'contact' ? (
          <ContactView />
        ) : view === 'web-design' ? (
          <WebDesignView />
        ) : (
          <HomeView
            onOpenTool={(tool) => openTool(tool)}
            onNavigate={(next) => navigate(next)}
          />
        )}
      </main>

      {/* Rich Multi-Column Footer */}
      <footer className="no-print border-t border-violet-100 dark:border-slate-800 bg-white dark:bg-[#0F172A] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white flex items-center justify-center text-xs font-black">
                  TM
                </span>
                <BrandWordmark size="sm" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                {SITE_CONFIG.tagline}
              </p>
              <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-violet-600" /> {SITE_CONFIG.supportPhone}</div>
                <div className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-violet-600" /> {SITE_CONFIG.supportEmail}</div>
              </div>
              <div className="rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900 p-3.5 max-w-xs space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-violet-800 dark:text-violet-300">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Private by design</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  All tools work directly in your browser. Your photos and documents stay on your device.
                </p>
              </div>
            </div>

            <div className="md:col-span-2 space-y-2.5">
              <div className="text-xs font-bold text-slate-900 dark:text-white">Photos and ID</div>
              <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <li><button type="button" onClick={() => openToolById('id-card-crop')} className="hover:text-violet-700 cursor-pointer">ID Card Crop &amp; Print</button></li>
                <li><button type="button" onClick={() => openToolById('bulk-id')} className="hover:text-violet-700 cursor-pointer">Bulk ID Cards</button></li>
                <li><button type="button" onClick={() => openToolById('passport-photo')} className="hover:text-violet-700 cursor-pointer">Passport Photo</button></li>
                <li><button type="button" onClick={() => openToolById('photo-editor')} className="hover:text-violet-700 cursor-pointer">Photo Editor</button></li>
                <li><button type="button" onClick={() => openToolById('joint-photo')} className="hover:text-violet-700 cursor-pointer">Joint Photo</button></li>
                <li><button type="button" onClick={() => openToolById('photo-resizer')} className="hover:text-violet-700 cursor-pointer">Photo &amp; Signature Resize</button></li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-2.5">
              <div className="text-xs font-bold text-slate-900 dark:text-white">PDF and shop</div>
              <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <li><button type="button" onClick={() => openToolById('image-to-pdf')} className="hover:text-violet-700 cursor-pointer">Image to PDF</button></li>
                <li><button type="button" onClick={() => openToolById('pdf-toolkit')} className="hover:text-violet-700 cursor-pointer">PDF Toolkit</button></li>
                <li><button type="button" onClick={() => openToolById('pdf-sign')} className="hover:text-violet-700 cursor-pointer">PDF Sign &amp; Watermark</button></li>
                <li><button type="button" onClick={() => openToolById('upi-qr')} className="hover:text-violet-700 cursor-pointer">UPI Payment QR</button></li>
                <li><button type="button" onClick={() => openToolById('poster-maker')} className="hover:text-violet-700 cursor-pointer">Poster Maker</button></li>
                <li><button type="button" onClick={() => openToolById('rate-list-maker')} className="hover:text-violet-700 cursor-pointer">Rate List Poster</button></li>
                <li><button type="button" onClick={() => openToolById('letterhead-maker')} className="hover:text-violet-700 cursor-pointer">Letterhead Maker</button></li>
                <li><button type="button" onClick={() => openToolById('bill-maker')} className="hover:text-violet-700 cursor-pointer">Bill Maker</button></li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-2.5">
              <div className="text-xs font-bold text-slate-900 dark:text-white">Cards and resume</div>
              <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <li><button type="button" onClick={() => openToolById('resume-maker')} className="hover:text-violet-700 cursor-pointer">Resume Maker</button></li>
                <li><button type="button" onClick={() => openToolById('application-maker')} className="hover:text-violet-700 cursor-pointer">Application Maker</button></li>
                <li><button type="button" onClick={() => openToolById('hindi-typing')} className="hover:text-violet-700 cursor-pointer">Hindi Typing &amp; Kruti Dev</button></li>
                <li><button type="button" onClick={() => openToolById('omr-maker')} className="hover:text-violet-700 cursor-pointer">OMR Sheet Maker</button></li>
                <li><button type="button" onClick={() => openToolById('age-calculator')} className="hover:text-violet-700 cursor-pointer">Age Calculator</button></li>
                <li><button type="button" onClick={() => openToolById('wedding-card')} className="hover:text-violet-700 cursor-pointer">Wedding Card</button></li>
                <li><button type="button" onClick={() => openToolById('biodata-maker')} className="hover:text-violet-700 cursor-pointer">Marriage Biodata</button></li>
                <li><button type="button" onClick={() => openToolById('shok-sandesh')} className="hover:text-violet-700 cursor-pointer">Shok Sandesh</button></li>
                <li><button type="button" onClick={() => openToolById('birthday-card')} className="hover:text-violet-700 cursor-pointer">Birthday Card</button></li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-2.5">
              <div className="text-xs font-bold text-slate-900 dark:text-white">Help</div>
              <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <li><button type="button" onClick={() => navigate('drafts')} className="hover:text-violet-700 cursor-pointer">My workspace</button></li>
                <li><button type="button" onClick={() => navigate('services')} className="hover:text-violet-700 cursor-pointer">Online services</button></li>
                <li><button type="button" onClick={() => navigate('web-design')} className="hover:text-violet-700 cursor-pointer">Website design</button></li>
                <li><button type="button" onClick={() => navigate('contact')} className="hover:text-violet-700 cursor-pointer">Contact</button></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
            <span>© {SITE_CONFIG.copyrightYear} {SITE_CONFIG.brandName}. All rights reserved.</span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-violet-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Back to top <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>

      {/* Google Login Modal (Optional — All tools remain 100% free without login) */}
      {loginModalOpen && (
        <div className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-violet-100 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-5 relative">
            <button
              type="button"
              onClick={() => setLoginModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Close login dialog"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-2 pt-2">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white flex items-center justify-center shadow-md">
                <UserIcon className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">Welcome to {SITE_CONFIG.brandName}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Sign in with Google to sync your saved drafts and shop profile. All tools are 100% free even without logging in.
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                {authError}
              </div>
            )}

            <button
              type="button"
              disabled={signingIn}
              onClick={() => void handleGoogleLogin()}
              className="w-full py-3 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-3 text-sm font-bold text-slate-800 dark:text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
            </button>

            <button
              type="button"
              onClick={() => setLoginModalOpen(false)}
              className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-violet-700 cursor-pointer"
            >
              Continue as guest (no login needed)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
