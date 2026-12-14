import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Briefcase,
  Eye,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import StaffAuthGate from '../components/StaffAuthGate';
import {
  HRAuditTable,
  InquiriesPanel,
  OTRCandidatesTable,
  VacancyManagerPanel,
} from '../components/OperationsPanels';
import { apiRequest, subscribeApplicationSync } from '../lib/apiClient';

const TABS = [
  { id: 'staff', label: 'Staff Provisioning', icon: ShieldCheck },
  { id: 'vacancies', label: 'Vacancies Control', icon: Briefcase },
  { id: 'candidates', label: 'OTR Records', icon: Users },
  { id: 'audit', label: 'HR Pipeline Audit', icon: Eye },
  { id: 'inquiries', label: 'Service Inquiries', icon: MessageSquare },
  { id: 'logs', label: 'Audit Logs', icon: Activity },
];

function AdminWorkspace({ session }) {
  const [activeTab, setActiveTab] = useState('staff');
  const [staff, setStaff] = useState([]);
  const [vacancies, setVacancies] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [applications, setApplications] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  const [newStaff, setNewStaff] = useState({
    full_name: '',
    email: '',
    role: 'hr',
    password: '',
  });
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    try {
      const [s, v, c, a, i, l] = await Promise.all([
        apiRequest('/api/admin/staff'),
        apiRequest('/api/vacancies?includeClosed=true'),
        apiRequest('/api/coadmin/candidates'),
        apiRequest('/api/hr/applications'),
        apiRequest('/api/coadmin/inquiries'),
        apiRequest('/api/admin/audit-logs'),
      ]);
      setStaff(s.staff || []);
      setVacancies(v.vacancies || []);
      setCandidates(c.candidates || []);
      setApplications(a.applications || []);
      setInquiries(i.inquiries || []);
      setAuditLogs(l.logs || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin console.');
    }
  }, []);

  useEffect(() => {
    loadAll();
    return subscribeApplicationSync(loadAll);
  }, [loadAll]);

  const handleProvision = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setToast('');
    try {
      const res = await apiRequest('/api/admin/provision-staff', {
        method: 'POST',
        body: JSON.stringify(newStaff),
      });
      setToast(res.message);
      setNewStaff({ full_name: '', email: '', role: 'hr', password: '' });
      loadAll();
    } catch (err) {
      setError(err.message || 'Provisioning failed.');
    } finally {
      setBusy(false);
    }
  };

  const toggleStaffStatus = async (user) => {
    setError('');
    setToast('');
    try {
      await apiRequest(`/api/admin/staff/${user.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ is_active: !user.is_active }),
      });
      setToast(`${user.email} is now ${!user.is_active ? 'Active' : 'Suspended'}.`);
      loadAll();
    } catch (err) {
      setError(err.message || 'Unable to update account.');
    }
  };

  const changeStaffRole = async (user, role) => {
    setError('');
    setToast('');
    try {
      await apiRequest(`/api/admin/staff/${user.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      setToast(`Updated ${user.email} role to ${role.toUpperCase()}.`);
      loadAll();
    } catch (err) {
      setError(err.message || 'Unable to update role.');
    }
  };

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] min-h-[84vh] py-8 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-[#0F172A] dark:bg-[#070D19] text-white rounded-2xl border border-slate-800 p-6 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase text-teal-400">
              Super-User Control Plane (/admin/dashboard)
            </span>
            <h1 className="text-2xl font-extrabold mt-0.5">
              Admin Console &amp; RBAC Staff Provisioning
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              Signed in as <strong>{session.user.email}</strong> (ADMIN)
            </p>
          </div>
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold self-start md:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5 text-teal-400" />
            Sync All Tables
          </button>
        </div>

        {toast && (
          <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/30 text-xs font-semibold text-teal-800 dark:text-teal-200">
            {toast}
          </div>
        )}
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="bg-white dark:bg-[#131E33] p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                activeTab === t.id
                  ? 'bg-[#0F172A] dark:bg-teal-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <t.icon className={`w-4 h-4 ${activeTab === t.id ? 'text-teal-300 dark:text-white' : 'text-teal-600 dark:text-teal-400'}`} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {activeTab === 'staff' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white mb-4 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                Provision New Admin, Co-Admin, or HR Account
              </h2>
              <form onSubmit={handleProvision} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newStaff.full_name}
                    onChange={(e) => setNewStaff({ ...newStaff, full_name: e.target.value })}
                    placeholder="e.g. Priya Kulkarni"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Staff Email *</label>
                  <input
                    type="email"
                    required
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                    placeholder="staff@engenears.in"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Role *</label>
                  <select
                    value={newStaff.role}
                    onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
                  >
                    <option value="hr">HR</option>
                    <option value="coadmin">Co-Admin</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Initial Password *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newStaff.password}
                    onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                    placeholder="Min 6 chars"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="py-2.5 px-4 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition"
                >
                  {busy ? 'Creating...' : 'Create Staff Account'}
                </button>
              </form>
            </div>

            <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-[#0F172A] dark:bg-[#070D19] text-white text-sm font-bold">
                Provisioned Staff Accounts ({staff.length})
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-mono">
                    <tr>
                      <th className="px-4 py-3">Full Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Assigned Role</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {staff.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-[#0B1120]/50">
                        <td className="px-4 py-3 font-semibold text-[#0F172A] dark:text-white">{u.full_name}</td>
                        <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-300">{u.email}</td>
                        <td className="px-4 py-3">
                          <select
                            value={u.role}
                            onChange={(e) => changeStaffRole(u, e.target.value)}
                            className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] font-mono text-xs"
                          >
                            <option value="hr">hr</option>
                            <option value="coadmin">coadmin</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded font-mono font-bold ${
                              u.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {u.is_active ? 'ACTIVE' : 'SUSPENDED'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => toggleStaffStatus(u)}
                            className={`px-3 py-1 rounded-lg font-semibold border ${
                              u.is_active
                                ? 'border-rose-200 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10'
                                : 'border-emerald-200 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10'
                            }`}
                          >
                            {u.is_active ? 'Suspend' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'vacancies' && (
          <VacancyManagerPanel vacancies={vacancies} onRefresh={loadAll} allowDelete={true} />
        )}
        {activeTab === 'candidates' && <OTRCandidatesTable candidates={candidates} />}
        {activeTab === 'audit' && <HRAuditTable applications={applications} />}
        {activeTab === 'inquiries' && <InquiriesPanel inquiries={inquiries} onRefresh={loadAll} />}

        {activeTab === 'logs' && (
          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-[#0F172A] dark:bg-[#070D19] text-white text-sm font-bold">
              Immutable Audit Trail ({auditLogs.length} Entries)
            </div>
            {auditLogs.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">No audit events logged yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-mono">
                    <tr>
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3">Actor</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Target</th>
                      <th className="px-4 py-3">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-[#0B1120]/50">
                        <td className="px-4 py-3 font-mono text-slate-500">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 font-mono">
                          {log.actor_email} ({log.actor_role})
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-teal-700 dark:text-teal-400">{log.action}</td>
                        <td className="px-4 py-3 font-semibold">{log.target}</td>
                        <td className="px-4 py-3 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                          {JSON.stringify(log.details)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <StaffAuthGate allowedRoles={['admin']} portalTitle="Admin Super-User Dashboard">
      {(session) => <AdminWorkspace session={session} />}
    </StaffAuthGate>
  );
}
