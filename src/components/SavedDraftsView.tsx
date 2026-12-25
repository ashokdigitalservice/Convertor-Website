import React, { useMemo, useState } from 'react';
import {
  Home,
  UserCheck,
  History,
  FolderOpen,
  ShieldCheck,
  Trash2,
  Save,
  Check,
  Search,
  Sparkles,
  LayoutGrid,
  FileText,
  Printer,
  QrCode,
  ScanLine,
  UserSquare2,
  FileStack,
  ArrowRight,
  Database,
} from 'lucide-react';
import {
  clearLocalWorkspace,
  deleteLocalDraft,
  getLocalActivity,
  getLocalDrafts,
  getLocalShopProfile,
  saveLocalShopProfile,
  type LocalDraft,
} from '../lib/localStore';
import { CATEGORY_LABELS, TOOLS_CATALOG } from '../data/catalog';
import { SITE_CONFIG } from '../config/siteConfig';

interface SavedDraftsViewProps {
  onOpenDraft: (draft: LocalDraft) => void;
  onBrowseTools: () => void;
  onOpenTool: (toolId: string) => void;
}

type WorkspaceTab = 'home' | 'details' | 'drafts' | 'prints' | 'data';

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-600';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';

const QUICK_LAUNCHERS = [
  { id: 'id-crop-print', name: 'ID Crop & Print', desc: 'ID cards & documents', icon: ScanLine, tint: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300' },
  { id: 'passport-photo', name: 'Passport Photo', desc: 'Exact size, sheet print', icon: UserSquare2, tint: 'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300' },
  { id: 'pdf-toolkit', name: 'PDF Toolkit', desc: 'Merge, sign, split', icon: FileStack, tint: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' },
  { id: 'upi-qr', name: 'UPI Payment QR', desc: 'QR with fixed amount', icon: QrCode, tint: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300' },
];

export function SavedDraftsView({ onOpenDraft, onBrowseTools, onOpenTool }: SavedDraftsViewProps) {
  const [tab, setTab] = useState<WorkspaceTab>('home');
  const [drafts, setDrafts] = useState<LocalDraft[]>(() => getLocalDrafts());
  const [activity, setActivity] = useState(() => getLocalActivity());
  const [shop, setShop] = useState(() => getLocalShopProfile());
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);
  const [toolQuery, setToolQuery] = useState('');

  const handleSaveShop = (e: React.FormEvent) => {
    e.preventDefault();
    saveLocalShopProfile(shop);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleClearAll = () => {
    clearLocalWorkspace();
    setDrafts([]);
    setActivity([]);
    setShop({ shopName: '', phone: '', address: '', gstin: '' });
    setConfirmClear(false);
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 2500);
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return '—';
    }
  };

  const stats = useMemo(() => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const printsThisMonth = activity.filter((a) => new Date(a.createdAt).getTime() >= monthStart).length;
    const uniqueTools = new Set(activity.map((a) => a.toolId)).size;

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (6 - i));
      const next = d.getTime() + 86400000;
      const count = activity.filter((a) => {
        const t = new Date(a.createdAt).getTime();
        return t >= d.getTime() && t < next;
      }).length;
      return {
        label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        count,
      };
    });
    const maxCount = Math.max(1, ...last7Days.map((x) => x.count));
    const total7 = last7Days.reduce((sum, x) => sum + x.count, 0);
    return { printsThisMonth, uniqueTools, last7Days, maxCount, total7 };
  }, [activity]);

  const matchingTools = useMemo(() => {
    const q = toolQuery.trim().toLowerCase();
    if (!q) return [];
    return TOOLS_CATALOG.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.shortDesc.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        CATEGORY_LABELS[t.category].toLowerCase().includes(q)
    ).slice(0, 5);
  }, [toolQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (matchingTools.length > 0) {
      onOpenTool(matchingTools[0].id);
    } else if (toolQuery.trim()) {
      onBrowseTools();
    }
  };

  const displayName = shop.shopName.trim() || 'Shop Owner';
  const initials = displayName.slice(0, 1).toUpperCase();

  const navItems: { id: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'details', label: 'My details', icon: UserCheck },
    { id: 'drafts', label: 'Saved drafts', icon: FolderOpen, badge: drafts.length || undefined },
    { id: 'prints', label: 'Recent prints', icon: History, badge: activity.length || undefined },
    { id: 'data', label: 'My data', icon: ShieldCheck },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left Sidebar */}
        <aside className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between lg:sticky lg:top-20 lg:min-h-[540px] shadow-xs">
          <div className="space-y-5">
            <div className="px-2 pt-1">
              <div className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {SITE_CONFIG.brandName.slice(0, 4)}
                <span className="text-purple-700 dark:text-purple-400">{SITE_CONFIG.brandName.slice(4)}</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Local workspace · No login</div>
            </div>

            <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              {navItems.map(({ id, label, icon: Icon, badge }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-purple-50 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      {label}
                    </span>
                    {badge ? (
                      <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-200 tabular-nums">
                        {badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden lg:block pt-5 mt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <button
              type="button"
              onClick={onBrowseTools}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4" />
              All tools
            </button>

            <div className="flex items-center gap-2.5 px-2 pt-1">
              <div className="w-9 h-9 rounded-full bg-slate-800 dark:bg-purple-700 text-white text-sm font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">{displayName}</div>
                <div className="text-[11px] text-slate-500 truncate">Saved in this browser</div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Panel */}
        <div className="lg:col-span-9 space-y-5">
          {tab === 'home' && (
            <>
              {/* Purple Welcome Banner */}
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-slate-950 via-purple-950 to-purple-800 text-white p-6 sm:p-7 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center relative z-10">
                  <div className="md:col-span-8 space-y-3">
                    <div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                        Hello, {displayName}
                      </h1>
                      <p className="text-sm text-purple-100/90 mt-1">
                        What do you want to make today?
                      </p>
                    </div>

                    <form onSubmit={handleSearchSubmit} className="relative max-w-xl">
                      <div className="flex items-center bg-white rounded-xl p-1.5 shadow-lg">
                        <Sparkles className="w-4 h-4 text-purple-600 ml-2.5 mr-2 shrink-0" />
                        <input
                          type="text"
                          value={toolQuery}
                          onChange={(e) => setToolQuery(e.target.value)}
                          placeholder="Print an ID card on A4, passport photo, wedding card..."
                          className="w-full text-sm text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none py-1.5"
                        />
                        <button
                          type="submit"
                          className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-purple-700 hover:bg-purple-800 rounded-lg cursor-pointer"
                        >
                          <Search className="w-3.5 h-3.5" />
                          Search tool
                        </button>
                      </div>

                      {matchingTools.length > 0 && (
                        <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden z-20 text-slate-900 dark:text-slate-100">
                          {matchingTools.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => onOpenTool(t.id)}
                              className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-purple-50 dark:hover:bg-purple-950/40 cursor-pointer"
                            >
                              <div>
                                <div className="text-sm font-semibold">{t.name}</div>
                                <div className="text-xs text-slate-500">{t.shortDesc}</div>
                              </div>
                              <ArrowRight className="w-4 h-4 text-purple-700 shrink-0" />
                            </button>
                          ))}
                        </div>
                      )}
                    </form>
                  </div>

                  <div className="hidden md:flex md:col-span-4 justify-end">
                    <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15">
                      <div className="w-16 h-14 rounded-xl bg-white/15 flex flex-col items-center justify-center">
                        <Printer className="w-6 h-6 text-purple-100" />
                        <span className="text-[10px] mt-1 font-medium">A4 Print</span>
                      </div>
                      <div className="w-16 h-14 rounded-xl bg-white/15 flex flex-col items-center justify-center">
                        <FileText className="w-6 h-6 text-amber-200" />
                        <span className="text-[10px] mt-1 font-medium">PDF Tools</span>
                      </div>
                      <div className="w-16 h-14 rounded-xl bg-white/15 flex flex-col items-center justify-center">
                        <ScanLine className="w-6 h-6 text-sky-200" />
                        <span className="text-[10px] mt-1 font-medium">ID Crop</span>
                      </div>
                      <div className="w-16 h-14 rounded-xl bg-white/15 flex flex-col items-center justify-center">
                        <QrCode className="w-6 h-6 text-emerald-200" />
                        <span className="text-[10px] mt-1 font-medium">UPI QR</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4 Quick Launcher Tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {QUICK_LAUNCHERS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenTool(item.id)}
                      className="flex items-center gap-3 p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-700 rounded-2xl text-left transition-all hover:shadow-sm cursor-pointer"
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.tint}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">{item.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{item.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Plan + Prints This Month Row */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">My plan</div>
                    <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1.5">Free</div>
                    <p className="text-xs text-slate-500 mt-1">
                      All tools are open. You do not need a plan or login.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onBrowseTools}
                    className="w-fit px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 hover:border-purple-400 rounded-lg cursor-pointer"
                  >
                    All tools
                  </button>
                </div>

                <div className="md:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
                  <div className="text-xs font-semibold text-slate-500">Prints this month</div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {stats.printsThisMonth}
                    </span>
                    <span className="text-xs text-slate-500">
                      {drafts.length} files saved, {stats.uniqueTools} tools used
                    </span>
                  </div>

                  {stats.total7 === 0 ? (
                    <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-500 text-center">
                      Nothing in the last 7 days. Your next print starts the graph.
                    </div>
                  ) : (
                    <div className="flex items-end gap-2 h-14 pt-2 px-1 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                      {stats.last7Days.map((day) => (
                        <div key={day.label} className="flex-1 flex flex-col items-center gap-1">
                          <div
                            className="w-full max-w-[26px] rounded-t-md bg-purple-600/85 dark:bg-purple-500 transition-all"
                            style={{ height: `${Math.max(4, Math.round((day.count / stats.maxCount) * 32))}px` }}
                            title={`${day.label}: ${day.count}`}
                          />
                          <span className="text-[10px] text-slate-500 pb-1">{day.label.slice(0, 2)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Prints Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">Recent prints</h2>
                  {activity.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setTab('prints')}
                      className="text-xs font-semibold text-purple-700 dark:text-purple-400 hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  )}
                </div>

                {activity.length === 0 ? (
                  <div className="py-10 text-center space-y-2">
                    <div className="w-12 h-14 mx-auto rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-slate-400" />
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">No prints yet</div>
                    <p className="text-xs text-slate-500">Your prints, downloads and PDFs will show up here.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {activity.slice(0, 6).map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">{item.toolName}</td>
                            <td className="py-2.5 px-2 text-xs text-slate-600 dark:text-slate-400">{item.summary}</td>
                            <td className="py-2.5 pl-3 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                              {formatDate(item.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {tab === 'details' && (
            <form onSubmit={handleSaveShop} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">My details (Shop Profile)</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Auto-fills your GST bills, receipts, and UPI QR standees. Stored only in this browser.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLASS}>Shop / Center Name</label>
                  <input
                    value={shop.shopName}
                    onChange={(e) => setShop({ ...shop, shopName: e.target.value })}
                    placeholder="e.g. Sharma Cyber Cafe"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Phone / WhatsApp</label>
                  <input
                    value={shop.phone}
                    onChange={(e) => setShop({ ...shop, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div>
                <label className={LABEL_CLASS}>Business GSTIN (Optional)</label>
                <input
                  value={shop.gstin}
                  onChange={(e) => setShop({ ...shop, gstin: e.target.value })}
                  placeholder="08ABCDE1234F1Z5"
                  className={`${INPUT_CLASS} font-mono`}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Shop Address</label>
                <textarea
                  rows={2}
                  value={shop.address}
                  onChange={(e) => setShop({ ...shop, address: e.target.value })}
                  placeholder="Main Market, Near Bus Stand"
                  className={INPUT_CLASS}
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-purple-700 hover:bg-purple-800 rounded-xl cursor-pointer"
              >
                {savedNotice ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                {savedNotice ? 'Saved Locally' : 'Save details'}
              </button>
            </form>
          )}

          {tab === 'drafts' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">Saved drafts ({drafts.length})</h2>
                  <p className="text-xs text-slate-500">Resumes, biodatas, cards, and bills saved locally.</p>
                </div>
              </div>
              {drafts.length === 0 ? (
                <div className="p-10 text-center space-y-3">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    No saved drafts yet. Open Resume Maker, Marriage Biodata, Event Card, or GST Bill Maker and click Save Draft.
                  </p>
                  <button
                    type="button"
                    onClick={onBrowseTools}
                    className="px-4 py-2 text-sm font-semibold text-white bg-purple-700 hover:bg-purple-800 rounded-xl cursor-pointer"
                  >
                    Browse Free Tools
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500">
                      <tr>
                        <th className="py-3 px-4">Title</th>
                        <th className="py-3 px-4">Tool</th>
                        <th className="py-3 px-4">Updated</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {drafts.map((d) => {
                        const tool = TOOLS_CATALOG.find((t) => t.id === d.toolId);
                        return (
                          <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="py-3 px-4 font-medium">{d.title}</td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                              {tool?.name || d.toolId} · {CATEGORY_LABELS[d.category]}
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums">{formatDate(d.updatedAt)}</td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => onOpenDraft(d)}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-purple-700 dark:text-purple-400 hover:underline cursor-pointer"
                                >
                                  <FolderOpen className="w-3.5 h-3.5" /> Open
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteLocalDraft(d.id);
                                    setDrafts(getLocalDrafts());
                                  }}
                                  className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-950 rounded cursor-pointer"
                                  aria-label="Delete draft"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'prints' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent prints ({activity.length})</h2>
                <p className="text-xs text-slate-500">Exports, PDFs, and print actions completed in this browser.</p>
              </div>
              {activity.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  Your recent exports and prints will appear here automatically.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500">
                      <tr>
                        <th className="py-3 px-4">Tool</th>
                        <th className="py-3 px-4">Action</th>
                        <th className="py-3 px-4 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {activity.map((item) => (
                        <tr key={item.id}>
                          <td className="py-3 px-4 font-medium">{item.toolName}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{item.summary}</td>
                          <td className="py-3 px-4 text-right font-mono text-xs text-slate-500 tabular-nums">{formatDate(item.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'data' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Private by design</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    No login, no cloud uploads. Your files, drafts, and shop profile stay strictly inside this browser on your device.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <div className="text-xs text-slate-500">Saved drafts</div>
                  <div className="text-xl font-extrabold tabular-nums mt-0.5">{drafts.length}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <div className="text-xs text-slate-500">Print records</div>
                  <div className="text-xl font-extrabold tabular-nums mt-0.5">{activity.length}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <div className="text-xs text-slate-500">Account status</div>
                  <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-1.5">Zero Login</div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                {clearedNotice && (
                  <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    All local drafts, shop details, and history have been cleared.
                  </div>
                )}

                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear all local browser data
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs text-slate-600 dark:text-slate-300">Are you sure? This removes saved drafts and shop profile.</span>
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="px-3.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                    >
                      Yes, clear now
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="px-3.5 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
