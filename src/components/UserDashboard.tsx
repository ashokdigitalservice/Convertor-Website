import React, { useCallback, useEffect, useState } from 'react';
import { Trash2, FolderOpen, LogOut, ShieldCheck, Save, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  deleteSavedDocument,
  listOwnActivity,
  listOwnDocuments,
  listOwnInquiries,
  listOwnPlanRequests,
  submitPlanRequest,
  updateOwnProfile,
} from '../lib/firestoreService';
import { TOOLS_CATALOG, CATEGORY_LABELS } from '../data/catalog';
import type { PlanRequest, SavedDocument, ToolActivity, WebsiteInquiry } from '../types';

interface UserDashboardProps {
  onOpenDraft: (doc: SavedDocument) => void;
  onOpenAdmin: () => void;
  onBrowseTools: () => void;
}

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600';
const LABEL_CLASS = 'block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1';

export function UserDashboard({ onOpenDraft, onOpenAdmin, onBrowseTools }: UserDashboardProps) {
  const { firebaseUser, profile, privateInfo, isAdmin, logOut, refreshProfile, signIn } = useAuth();
  const [tab, setTab] = useState<'drafts' | 'activity' | 'profile' | 'plan'>('drafts');
  const [drafts, setDrafts] = useState<SavedDocument[]>([]);
  const [activity, setActivity] = useState<ToolActivity[]>([]);
  const [planRequests, setPlanRequests] = useState<PlanRequest[]>([]);
  const [inquiries, setInquiries] = useState<WebsiteInquiry[]>([]);
  const [loading, setLoading] = useState(false);

  // Profile form state
  const [displayName, setDisplayName] = useState('');
  const [shopName, setShopName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  // Plan request state
  const [reqPlan, setReqPlan] = useState<'basic' | 'pro'>('basic');
  const [reqNote, setReqNote] = useState('');
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqSent, setReqSent] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setShopName(profile.shopName || '');
    }
    if (privateInfo) {
      setPhone(privateInfo.phone || '');
      setAddress(privateInfo.address || '');
      setGstin(privateInfo.gstin || '');
    }
  }, [profile, privateInfo]);

  const loadData = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const [d, a, pr, inq] = await Promise.all([
        listOwnDocuments(firebaseUser.uid),
        listOwnActivity(firebaseUser.uid),
        listOwnPlanRequests(firebaseUser.uid),
        listOwnInquiries(firebaseUser.uid),
      ]);
      setDrafts(d);
      setActivity(a);
      setPlanRequests(pr);
      setInquiries(inq);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (!firebaseUser || !profile) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Sign in to Your Account</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Save resumes, marriage biodatas, GST invoices, track tool history, and manage your shop profile.
        </p>
        <button
          type="button"
          onClick={() => void signIn()}
          className="px-6 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
        >
          Continue with Google
        </button>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateOwnProfile(firebaseUser.uid, {
        displayName,
        shopName,
        phone,
        address,
        gstin,
        email: privateInfo?.email || firebaseUser.email || '',
      });
      await refreshProfile();
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2000);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePlanRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setReqSubmitting(true);
    try {
      await submitPlanRequest({
        currentPlan: profile.plan,
        requestedPlan: reqPlan,
        note: reqNote || `Upgrade request to ${reqPlan.toUpperCase()}`,
      });
      setReqNote('');
      setReqSent(true);
      await loadData();
      setTimeout(() => setReqSent(false), 2500);
    } finally {
      setReqSubmitting(false);
    }
  };

  const formatDate = (ts: { toDate?: () => Date } | null) =>
    ts?.toDate ? ts.toDate().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Just now';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Account <span aria-hidden="true">·</span> <span className="capitalize">{profile.role}</span> <span aria-hidden="true">·</span> <span className="capitalize">{profile.plan} Plan</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {profile.displayName}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {profile.shopName || privateInfo?.email || firebaseUser.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 dark:bg-blue-700 hover:bg-slate-800 dark:hover:bg-blue-800 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Console
            </button>
          )}
          <button
            type="button"
            onClick={() => void logOut()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Flat KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Saved Drafts', value: drafts.length },
          { label: 'Recent Exports', value: activity.length },
          { label: 'Credits Balance', value: profile.plan === 'pro' ? 'Unlimited' : profile.credits },
          { label: 'Account Status', value: profile.status === 'active' ? 'Active' : 'Suspended' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Segmented Navigation Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg max-w-xl">
        {([
          ['drafts', 'Saved Drafts'],
          ['activity', 'Tool History'],
          ['profile', 'Shop Profile'],
          ['plan', 'Plan & Inquiries'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === id ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'drafts' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-8 text-sm text-slate-500">Loading saved drafts...</div>
          ) : drafts.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No saved drafts yet. Open Resume Maker, Marriage Biodata, Card Maker, or GST Invoice Maker and click Save Draft.
              </p>
              <button type="button" onClick={onBrowseTools} className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer">
                Browse Tools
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
                        <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">{d.title}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                          {tool?.name || d.toolId} · {CATEGORY_LABELS[d.category]}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums">{formatDate(d.updatedAt)}</td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenDraft(d)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                            >
                              <FolderOpen className="w-3.5 h-3.5" /> Open
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteSavedDocument(d.id);
                                setDrafts((p) => p.filter((x) => x.id !== d.id));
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

      {tab === 'activity' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {activity.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Your recent PDF, print sheet, QR, and invoice exports will appear here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500">
                  <tr>
                    <th className="py-3 px-4">Tool</th>
                    <th className="py-3 px-4">Action Summary</th>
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

      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className={LABEL_CLASS}>Full Name</label><input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required className={INPUT_CLASS} /></div>
            <div><label className={LABEL_CLASS}>Shop / Center Name (auto-fills Invoices & QR)</label><input value={shopName} onChange={(e) => setShopName(e.target.value)} className={INPUT_CLASS} /></div>
            <div><label className={LABEL_CLASS}>Private Email</label><input value={privateInfo?.email || firebaseUser.email || ''} disabled className={`${INPUT_CLASS} opacity-60`} /></div>
            <div><label className={LABEL_CLASS}>Phone / WhatsApp</label><input value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT_CLASS} placeholder="+91 98765 43210" /></div>
          </div>
          <div><label className={LABEL_CLASS}>Business GSTIN (Optional)</label><input value={gstin} onChange={(e) => setGstin(e.target.value)} className={`${INPUT_CLASS} font-mono`} /></div>
          <div><label className={LABEL_CLASS}>Shop Address</label><textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} className={INPUT_CLASS} /></div>
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg cursor-pointer"
          >
            {profileSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {savingProfile ? 'Saving...' : profileSaved ? 'Profile Updated' : 'Save Shop Profile'}
          </button>
        </form>
      )}

      {tab === 'plan' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handlePlanRequest} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold">Request Plan Upgrade</h2>
            <p className="text-xs text-slate-500">Current plan: <strong className="uppercase">{profile.plan}</strong>. Submit a request and an admin will activate it for your shop account.</p>
            <div>
              <label className={LABEL_CLASS}>Select Desired Plan</label>
              <select value={reqPlan} onChange={(e) => setReqPlan(e.target.value as 'basic' | 'pro')} className={INPUT_CLASS}>
                <option value="basic">Shop Basic (₹149/mo · 500 credits)</option>
                <option value="pro">Pro Cafe (₹299/mo · Unlimited credits)</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Note (Optional)</label>
              <textarea rows={2} value={reqNote} onChange={(e) => setReqNote(e.target.value)} className={INPUT_CLASS} placeholder="Shop name or city..." />
            </div>
            <button type="submit" disabled={reqSubmitting} className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer">
              {reqSent ? 'Request Submitted' : reqSubmitting ? 'Sending...' : 'Submit Upgrade Request'}
            </button>
          </form>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div>
              <h3 className="text-sm font-semibold mb-2">Upgrade Requests</h3>
              {planRequests.length === 0 ? (
                <p className="text-xs text-slate-500">No upgrade requests submitted.</p>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  {planRequests.map((r) => (
                    <li key={r.id} className="py-2 flex items-center justify-between">
                      <span className="capitalize">{r.currentPlan} → {r.requestedPlan}</span>
                      <span className="text-xs font-medium capitalize text-slate-600 dark:text-slate-400">{r.status} · {formatDate(r.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
              <h3 className="text-sm font-semibold mb-2">Website Design Inquiries</h3>
              {inquiries.length === 0 ? (
                <p className="text-xs text-slate-500">No website inquiries submitted yet.</p>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  {inquiries.map((inq) => (
                    <li key={inq.id} className="py-2 flex items-center justify-between">
                      <span>{inq.shopName} ({inq.packageType})</span>
                      <span className="text-xs font-medium capitalize text-slate-600 dark:text-slate-400">{inq.status} · {formatDate(inq.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
