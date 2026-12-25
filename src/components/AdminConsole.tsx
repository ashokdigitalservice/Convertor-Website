import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Search, RefreshCw, Check, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  adminListActivity,
  adminListInquiries,
  adminListPlanRequests,
  adminListUsers,
  adminResolvePlanRequest,
  adminUpdateInquiryStatus,
  adminUpdateUser,
} from '../lib/firestoreService';
import type {
  AccountStatus,
  InquiryStatus,
  PlanRequest,
  PlanTier,
  ToolActivity,
  UserProfile,
  UserRole,
  WebsiteInquiry,
} from '../types';

interface AdminConsoleProps {
  onBack: () => void;
}

export function AdminConsole({ onBack }: AdminConsoleProps) {
  const { isAdmin } = useAuth();
  const [tab, setTab] = useState<'users' | 'requests' | 'inquiries' | 'activity'>('users');
  const [users, setUsers] = useState<Array<UserProfile & { email?: string; phone?: string }>>([]);
  const [requests, setRequests] = useState<PlanRequest[]>([]);
  const [inquiries, setInquiries] = useState<WebsiteInquiry[]>([]);
  const [activity, setActivity] = useState<ToolActivity[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [u, r, inq, act] = await Promise.all([
        adminListUsers(),
        adminListPlanRequests(),
        adminListInquiries(),
        adminListActivity(),
      ]);
      setUsers(u);
      setRequests(r);
      setInquiries(inq);
      setActivity(act);
    } catch (err) {
      console.error('Admin load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) void loadAll();
  }, [isAdmin, loadAll]);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2200);
  };

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Admin Access Required</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Only verified administrators can access the user management console.
        </p>
        <button type="button" onClick={onBack} className="px-4 py-2 text-sm font-medium bg-blue-700 text-white rounded-lg cursor-pointer">
          Return to Dashboard
        </button>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      u.displayName.toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.shopName || '').toLowerCase().includes(q);
    return matchesRole && matchesQuery;
  });

  const pendingReqCount = requests.filter((r) => r.status === 'pending').length;
  const newInqCount = inquiries.filter((i) => i.status === 'new').length;
  const formatDate = (ts: { toDate?: () => Date } | null) =>
    ts?.toDate ? ts.toDate().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Account
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            User Management Console
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Manage registered users, roles, subscription plans, credit balances, and website leads.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadAll()}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
        >
          <RefreshCw className="w-4 h-4" /> Refresh Data
        </button>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: users.length },
          { label: 'Pending Upgrades', value: pendingReqCount },
          { label: 'New Web Leads', value: newInqCount },
          { label: 'Tool Exports Logged', value: activity.length },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <div className="text-xs text-slate-500">{kpi.label}</div>
            <div className="text-2xl font-bold font-mono tabular-nums mt-1">{kpi.value}</div>
          </div>
        ))}
      </div>

      {notice && (
        <div className="px-4 py-2.5 text-sm font-medium rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900">
          {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg max-w-2xl">
        {([
          ['users', `Users (${users.length})`],
          ['requests', `Upgrade Requests (${pendingReqCount})`],
          ['inquiries', `Web Inquiries (${newInqCount})`],
          ['activity', 'Activity Log'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex-1 px-3 py-2 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
              tab === id ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Users Table */}
      {tab === 'users' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, or shop..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
              className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
            >
              <option value="all">All Roles</option>
              <option value="user">User</option>
              <option value="operator">Operator</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500">
                <tr>
                  <th className="py-3 px-4">User / Shop</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Plan</th>
                  <th className="py-3 px-4 text-right">Credits</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {loading ? (
                  <tr><td colSpan={5} className="p-6 text-slate-500">Loading users...</td></tr>
                ) : filteredUsers.length === 0 ? (
                  <tr><td colSpan={5} className="p-6 text-slate-500">No matching users found.</td></tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.uid} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900 dark:text-white">{u.displayName}</div>
                        <div className="text-xs text-slate-500">{u.email || u.uid.slice(0, 12)} {u.shopName ? `· ${u.shopName}` : ''}</div>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={u.role}
                          onChange={async (e) => {
                            const role = e.target.value as UserRole;
                            await adminUpdateUser(u.uid, { role });
                            setUsers((p) => p.map((x) => (x.uid === u.uid ? { ...x, role } : x)));
                            flash(`Updated role for ${u.displayName}`);
                          }}
                          className="text-xs px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                        >
                          <option value="user">user</option>
                          <option value="operator">operator</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={u.plan}
                          onChange={async (e) => {
                            const plan = e.target.value as PlanTier;
                            await adminUpdateUser(u.uid, { plan });
                            setUsers((p) => p.map((x) => (x.uid === u.uid ? { ...x, plan } : x)));
                            flash(`Updated plan for ${u.displayName}`);
                          }}
                          className="text-xs px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                        >
                          <option value="free">free</option>
                          <option value="basic">basic</option>
                          <option value="pro">pro</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            const nextCredits = u.credits + 100;
                            await adminUpdateUser(u.uid, { credits: nextCredits });
                            setUsers((p) => p.map((x) => (x.uid === u.uid ? { ...x, credits: nextCredits } : x)));
                            flash(`Added +100 credits to ${u.displayName}`);
                          }}
                          className="font-mono tabular-nums text-xs hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                          title="Click to add +100 credits"
                        >
                          {u.credits} (+100)
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={async () => {
                            const status: AccountStatus = u.status === 'active' ? 'suspended' : 'active';
                            await adminUpdateUser(u.uid, { status });
                            setUsers((p) => p.map((x) => (x.uid === u.uid ? { ...x, status } : x)));
                            flash(`${u.displayName} marked ${status}`);
                          }}
                          className={`text-xs font-medium cursor-pointer ${
                            u.status === 'active' ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {u.status === 'active' ? 'Active · Suspend' : 'Suspended · Restore'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Plan Upgrade Requests */}
      {tab === 'requests' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {requests.length === 0 ? (
            <div className="p-8 text-sm text-slate-500">No upgrade requests yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500">
                  <tr>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Change</th>
                    <th className="py-3 px-4">Note</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {requests.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 px-4 font-medium">{r.userName}</td>
                      <td className="py-3 px-4 capitalize font-mono text-xs">{r.currentPlan} → {r.requestedPlan}</td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400">{r.note}</td>
                      <td className="py-3 px-4 capitalize text-xs font-medium">{r.status}</td>
                      <td className="py-3 px-4 text-right">
                        {r.status === 'pending' && (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await adminResolvePlanRequest(r, 'approved');
                                await loadAll();
                                flash(`Approved ${r.requestedPlan} for ${r.userName}`);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded cursor-pointer"
                            >
                              <Check className="w-3 h-3" /> Approve
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await adminResolvePlanRequest(r, 'rejected');
                                await loadAll();
                                flash(`Rejected request for ${r.userName}`);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded cursor-pointer"
                            >
                              <X className="w-3 h-3" /> Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Website Inquiries */}
      {tab === 'inquiries' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {inquiries.length === 0 ? (
            <div className="p-8 text-sm text-slate-500">No website design inquiries submitted yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500">
                  <tr>
                    <th className="py-3 px-4">Business / Contact</th>
                    <th className="py-3 px-4">Package</th>
                    <th className="py-3 px-4">City / Phone</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {inquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td className="py-3 px-4">
                        <div className="font-medium">{inq.shopName}</div>
                        <div className="text-xs text-slate-500">{inq.name} · {inq.message.slice(0, 60)}</div>
                      </td>
                      <td className="py-3 px-4 capitalize text-xs">{inq.packageType}</td>
                      <td className="py-3 px-4 font-mono text-xs">{inq.city} · {inq.phone}</td>
                      <td className="py-3 px-4">
                        <select
                          value={inq.status}
                          onChange={async (e) => {
                            const status = e.target.value as InquiryStatus;
                            await adminUpdateInquiryStatus(inq.id, status);
                            setInquiries((p) => p.map((x) => (x.id === inq.id ? { ...x, status } : x)));
                            flash(`Marked inquiry as ${status}`);
                          }}
                          className="text-xs px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                        >
                          <option value="new">new</option>
                          <option value="contacted">contacted</option>
                          <option value="completed">completed</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Activity Audit */}
      {tab === 'activity' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {activity.length === 0 ? (
            <div className="p-8 text-sm text-slate-500">No tool exports recorded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500">
                  <tr>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Tool</th>
                    <th className="py-3 px-4">Summary</th>
                    <th className="py-3 px-4 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {activity.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3 px-4 font-medium">{a.userName}</td>
                      <td className="py-3 px-4">{a.toolName}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{a.summary}</td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-slate-500 tabular-nums">{formatDate(a.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
