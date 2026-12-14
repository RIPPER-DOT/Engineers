import React, { useState } from 'react';
import { Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { apiRequest, authStorage } from '../lib/apiClient';

const DEMO_ACCOUNTS = [
  { role: 'hr', label: 'HR Account', email: 'hr@engenears.in', pass: 'Hr@2026' },
  { role: 'coadmin', label: 'Co-Admin Account', email: 'coadmin@engenears.in', pass: 'CoAdmin@2026' },
  { role: 'admin', label: 'Admin Account', email: 'admin@engenears.in', pass: 'Admin@2026' },
];

export default function StaffAuthGate({ allowedRoles, portalTitle, children }) {
  const [session, setSession] = useState(() => authStorage.get());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isAuthorized = session?.user && allowedRoles.includes(session.user.role);

  if (isAuthorized) {
    return typeof children === 'function' ? children(session) : children;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (!allowedRoles.includes(res.user.role)) {
        setError(
          `Access denied for role "${res.user.role}". Required role: ${allowedRoles.join(' / ').toUpperCase()}.`
        );
        return;
      }
      authStorage.set({ token: res.token, user: res.user, profile: res.profile });
      setSession({ token: res.token, user: res.user, profile: res.profile });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[78vh] bg-[#F8FAFC] dark:bg-[#0B1120] py-14 px-4 flex items-center justify-center transition-colors">
      <div className="max-w-md w-full bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden">
        <div className="bg-[#0F172A] dark:bg-[#070D19] px-6 py-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-400/40 flex items-center justify-center text-teal-400">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">{portalTitle}</h2>
            <p className="text-[11px] font-mono text-teal-400">
              RBAC Protected • Allowed: {allowedRoles.join(' / ').toUpperCase()}
            </p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {session?.user && !allowedRoles.includes(session.user.role) && (
            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <span>
                Currently signed in as <strong>{session.user.email}</strong> ({session.user.role}). Sign in with an authorized staff account below.
              </span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Staff Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@engenears.in"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-sm font-bold transition flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              {loading ? 'Verifying RBAC...' : 'Authenticate & Enter Dashboard'}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Quick-Fill Seeded Accounts (Local QA)
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              {DEMO_ACCOUNTS.filter((acc) => allowedRoles.includes(acc.role)).map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword(acc.pass);
                  }}
                  className="text-left px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1120] hover:bg-teal-50 dark:hover:bg-teal-500/10 border border-slate-200 dark:border-slate-800 hover:border-teal-300 text-xs flex items-center justify-between transition"
                >
                  <span className="font-semibold text-[#0F172A] dark:text-white">{acc.label}</span>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{acc.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
