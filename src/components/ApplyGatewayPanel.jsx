import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  KeyRound,
  Lock,
  MailCheck,
  ShieldAlert,
  UserPlus,
} from 'lucide-react';
import { apiRequest, authStorage, computeProfileCompletion } from '../lib/apiClient';

export default function ApplyGatewayPanel({ vacancyId = '', onClose = null }) {
  const navigate = useNavigate();

  // Active section: 'otr_login' | 'email_login' | 'forgot_password' | 'register'
  const [section, setSection] = useState('otr_login');

  // Forgot password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetDevOtp, setResetDevOtp] = useState('');
  const [resetBusy, setResetBusy] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetInfo, setResetInfo] = useState('');

  // Login forms
  const [otrLoginForm, setOtrLoginForm] = useState({ otr_id: '', password: '' });
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [sectionNotice, setSectionNotice] = useState('');

  // Option B: OTR Registration
  const [otrForm, setOtrForm] = useState({
    first_name: '',
    middle_name: '',
    last_name: '',
    dob: '',
    mobile_number: '',
    email: '',
    password: '',
  });
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpPreview, setDevOtpPreview] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [otrBusy, setOtrBusy] = useState(false);
  const [otrError, setOtrError] = useState('');
  const [otrInfo, setOtrInfo] = useState('');

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const t = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const handleOtrIdLogin = async (e) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError('');
    setSectionNotice('');
    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          otr_id: otrLoginForm.otr_id,
          password: otrLoginForm.password,
        }),
      });
      if (res.user.role !== 'candidate') {
        setLoginError('Please use a Candidate account here.');
        return;
      }
      authStorage.set({ token: res.token, user: res.user, profile: res.profile });
      if (onClose) onClose();
      const comp = computeProfileCompletion(res.profile);
      if (vacancyId && !comp.complete) {
        navigate(`/vacancies/profile?vacancyId=${vacancyId}`);
      } else {
        navigate(vacancyId ? `/vacancies/dashboard?vacancyId=${vacancyId}` : '/vacancies/dashboard');
      }
    } catch (err) {
      const msg = err.message || 'Sign in failed.';
      const lower = msg.toLowerCase();
      if (lower.includes('not registered')) {
        setLoginError('OTR ID is incorrect or not registered.');
      } else if (lower.includes('incorrect password') || lower.includes('401') || lower.includes('invalid') || lower.includes('unauthorized')) {
        setLoginError('Password incorrect. Please sign in using your registered Email ID or reset your password below.');
      } else {
        setLoginError(msg);
      }
    } finally {
      setLoginBusy(false);
    }
  };

  const handleCandidateLogin = async (e) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError('');
    setSectionNotice('');
    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginForm),
      });
      if (res.user.role !== 'candidate') {
        setLoginError('Please use a Candidate account here, or open Staff Portals from the top menu.');
        return;
      }
      authStorage.set({ token: res.token, user: res.user, profile: res.profile });
      if (onClose) onClose();
      const comp = computeProfileCompletion(res.profile);
      if (vacancyId && !comp.complete) {
        navigate(`/vacancies/profile?vacancyId=${vacancyId}`);
      } else {
        navigate(vacancyId ? `/vacancies/dashboard?vacancyId=${vacancyId}` : '/vacancies/dashboard');
      }
    } catch (err) {
      const msg = err.message || 'Sign in failed.';
      const lower = msg.toLowerCase();
      if (lower.includes('not registered')) {
        setSection('register');
        setOtrForm((prev) => ({ ...prev, email: loginForm.email }));
        setSectionNotice('Email ID is not registered. Please fill in all details below to create your OTR ID.');
      } else if (lower.includes('incorrect password') || lower.includes('401') || lower.includes('invalid') || lower.includes('unauthorized')) {
        setResetEmail(loginForm.email);
        setLoginError('Password incorrect. Please sign in using your registered OTR ID or reset your password below.');
      } else {
        setLoginError(msg);
      }
    } finally {
      setLoginBusy(false);
    }
  };

  const handleSendResetOtp = async () => {
    if (!resetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) {
      setResetError('Email is invalid.');
      return;
    }
    setResetBusy(true);
    setResetError('');
    setResetInfo('');
    try {
      const res = await apiRequest('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: resetEmail }),
      });
      setResetOtpSent(true);
      setResetInfo(res.message);
      if (res.devOtpPreview) setResetDevOtp(res.devOtpPreview);
    } catch (err) {
      const msg = err.message || '';
      if (msg.toLowerCase().includes('404') || msg.toLowerCase().includes('not found') || msg.toLowerCase().includes('no account')) {
        setResetError('Email is invalid or not registered.');
      } else {
        setResetError(msg || 'Could not send reset OTP.');
      }
    } finally {
      setResetBusy(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetBusy(true);
    setResetError('');
    try {
      const res = await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          email: resetEmail,
          otp: resetOtp,
          new_password: newPassword,
        }),
      });
      setSection('otr_login');
      setSectionNotice(res.message || 'Password updated. Please sign in.');
      setResetOtp('');
      setNewPassword('');
      setResetOtpSent(false);
      setResetDevOtp('');
    } catch (err) {
      setResetError(err.message || 'Password reset failed.');
    } finally {
      setResetBusy(false);
    }
  };

  const handleSendOtp = async () => {
    if (!otrForm.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(otrForm.email)) {
      setOtrError('Enter a valid Email ID before requesting OTP.');
      return;
    }
    setOtrBusy(true);
    setOtrError('');
    setOtrInfo('');
    try {
      const res = await apiRequest('/api/otr/send-otp', {
        method: 'POST',
        body: JSON.stringify({ email: otrForm.email }),
      });
      setOtpSent(true);
      setCountdown(600);
      setOtrInfo(res.message);
      if (res.devOtpPreview) setDevOtpPreview(res.devOtpPreview);
    } catch (err) {
      setOtrError(err.message || 'Could not send OTP.');
    } finally {
      setOtrBusy(false);
    }
  };

  const handleVerifyOtr = async (e) => {
    e.preventDefault();
    setOtrBusy(true);
    setOtrError('');
    try {
      const res = await apiRequest('/api/otr/verify-register', {
        method: 'POST',
        body: JSON.stringify({
          ...otrForm,
          otp,
        }),
      });
      authStorage.set({ token: res.token, user: res.user, profile: res.profile });
      if (onClose) onClose();
      navigate(vacancyId ? `/vacancies/profile?vacancyId=${vacancyId}` : '/vacancies/profile');
    } catch (err) {
      setOtrError(err.message || 'OTR verification failed.');
    } finally {
      setOtrBusy(false);
    }
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {sectionNotice && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs font-medium text-amber-800 dark:text-amber-200 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{sectionNotice}</span>
        </div>
      )}

      {/* Section 1: OTR ID + Password Login */}
      {section === 'otr_login' && (
        <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 space-y-5 shadow-sm">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-teal-600 dark:text-teal-400 font-bold">
              Candidate Login
            </span>
            <h3 className="text-xl font-bold text-[#0F172A] dark:text-white mt-0.5">
              Sign In with OTR ID &amp; Password
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Enter your permanent OTR ID (e.g. ENG-CAND-2026-XXXXX) and password.
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
              <p>{loginError}</p>
            </div>
          )}

          <form onSubmit={handleOtrIdLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                OTR ID *
              </label>
              <input
                type="text"
                required
                value={otrLoginForm.otr_id}
                onChange={(e) => setOtrLoginForm({ ...otrLoginForm, otr_id: e.target.value })}
                placeholder="ENG-CAND-2026-XXXXX"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] text-sm font-mono focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                value={otrLoginForm.password}
                onChange={(e) => setOtrLoginForm({ ...otrLoginForm, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loginBusy}
              className="w-full py-2.5 rounded-xl bg-[#0F172A] dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-500 text-white text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4" />
              {loginBusy ? 'Signing In...' : 'Login with OTR ID →'}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setSection('email_login');
                setLoginError('');
                setSectionNotice('');
              }}
              className="font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              Use Email ID instead
            </button>
            <button
              type="button"
              onClick={() => {
                setSection('forgot_password');
                setResetOtpSent(false);
                setResetInfo('');
                setResetError('');
                setLoginError('');
                setSectionNotice('');
              }}
              className="font-semibold text-amber-600 dark:text-amber-400 hover:underline"
            >
              Forgot Password?
            </button>
            <button
              type="button"
              onClick={() => {
                setSection('register');
                setLoginError('');
                setSectionNotice('');
              }}
              className="font-semibold text-slate-600 dark:text-slate-300 hover:underline"
            >
              Not registered? Create OTR ID →
            </button>
          </div>
        </div>
      )}

      {/* Section 2: Email ID Login (fallback when password is incorrect or user chooses email) */}
      {section === 'email_login' && (
        <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 space-y-5 shadow-sm">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-teal-600 dark:text-teal-400 font-bold">
              Email ID Sign In
            </span>
            <h3 className="text-xl font-bold text-[#0F172A] dark:text-white mt-0.5">
              Sign In with Registered Email ID
            </h3>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300 flex flex-wrap items-center justify-between gap-2">
              <span>{loginError}</span>
              {loginError.toLowerCase().includes('incorrect password') && (
                <button
                  type="button"
                  onClick={() => {
                    setSection('forgot_password');
                    setResetEmail(loginForm.email);
                    setLoginError('');
                    setSectionNotice('');
                  }}
                  className="font-bold underline text-teal-700 dark:text-teal-400"
                >
                  Forgot Password?
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleCandidateLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                placeholder="candidate@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loginBusy}
              className="w-full py-2.5 rounded-xl bg-[#0F172A] dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-500 text-white text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4" />
              {loginBusy ? 'Signing In...' : 'Login with Email ID →'}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setSection('otr_login');
                setLoginError('');
                setSectionNotice('');
              }}
              className="font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              ← Back to OTR ID Login
            </button>
            <button
              type="button"
              onClick={() => {
                setSection('forgot_password');
                setResetEmail(loginForm.email);
                setResetOtpSent(false);
                setResetInfo('');
                setResetError('');
                setLoginError('');
                setSectionNotice('');
              }}
              className="font-semibold text-amber-600 dark:text-amber-400 hover:underline"
            >
              Forgot Password?
            </button>
            <button
              type="button"
              onClick={() => {
                setSection('register');
                setLoginError('');
                setSectionNotice('');
              }}
              className="font-semibold text-slate-600 dark:text-slate-300 hover:underline"
            >
              Not registered? Create OTR ID →
            </button>
          </div>
        </div>
      )}

      {/* Section 2B: Forgot Password (Email OTP Reset) */}
      {section === 'forgot_password' && (
        <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 space-y-5 shadow-sm">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-teal-600 dark:text-teal-400 font-bold">
              Password Recovery
            </span>
            <h3 className="text-xl font-bold text-[#0F172A] dark:text-white mt-0.5">
              Reset Password via Email OTP
            </h3>
          </div>

          {resetError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
              {resetError}
            </div>
          )}

          {resetInfo && (
            <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/30 text-xs text-teal-800 dark:text-teal-200 space-y-1">
              <p className="font-semibold">{resetInfo}</p>
            </div>
          )}

          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Registered Email Address *
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  readOnly={resetOtpSent}
                  value={resetEmail}
                  onChange={(e) => {
                    if (!resetOtpSent) setResetEmail(e.target.value);
                  }}
                  placeholder="candidate@example.com"
                  className={`flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none ${
                    resetOtpSent
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                      : 'bg-slate-50 dark:bg-[#0B1120]'
                  }`}
                />
                <button
                  type="button"
                  disabled={resetBusy}
                  onClick={handleSendResetOtp}
                  className="px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition shrink-0"
                >
                  {resetOtpSent ? 'Resend OTP' : 'Send OTP'}
                </button>
              </div>
            </div>

            {resetOtpSent && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    6-Digit OTP *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value)}
                    placeholder="123456"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] text-sm font-mono focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    New Password (min 6 characters) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={resetBusy}
                  className="w-full py-2.5 rounded-xl bg-[#0F172A] dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-500 text-white text-xs sm:text-sm font-bold transition"
                >
                  {resetBusy ? 'Updating Password...' : 'Reset Password & Sign In →'}
                </button>
              </>
            )}
          </form>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setSection('otr_login');
                setResetError('');
                setSectionNotice('');
              }}
              className="font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              ← Back to OTR ID Login
            </button>
          </div>
        </div>
      )}

      {/* Section 3: Create OTR ID (All Information) */}
      {section === 'register' && (
      <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-teal-600 dark:text-teal-400 font-bold">
              New Candidate • One-Time Registration (OTR)
            </span>
            <h3 className="text-xl font-bold text-[#0F172A] dark:text-white mt-0.5">
              Create Permanent OTR Candidate Record
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setSection('otr_login');
              setOtrError('');
              setSectionNotice('');
            }}
            className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
          >
            ← Already have OTR ID? Login
          </button>
        </div>

        {otrError && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
            {otrError}
          </div>
        )}

        {otrInfo && (
          <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/30 text-xs text-teal-800 dark:text-teal-200 space-y-1">
            <div className="flex items-center justify-between gap-2 font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <MailCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                {otrInfo}
              </span>
              {countdown > 0 && <span className="font-mono">{formatTimer(countdown)}</span>}
            </div>
            {false && devOtpPreview && (
              <p className="font-mono text-xs bg-white dark:bg-[#0B1120] px-2.5 py-1 rounded border border-teal-300 dark:border-teal-700 inline-block">
                QA OTP Preview: <strong>{devOtpPreview}</strong>
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleVerifyOtr} className="space-y-3.5">
          {/* Split Full Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Full Name (First / Middle / Last) *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                placeholder="First Name *"
                value={otrForm.first_name}
                onChange={(e) => setOtrForm({ ...otrForm, first_name: e.target.value })}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Middle Name"
                value={otrForm.middle_name}
                onChange={(e) => setOtrForm({ ...otrForm, middle_name: e.target.value })}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Last Name *"
                value={otrForm.last_name}
                onChange={(e) => setOtrForm({ ...otrForm, last_name: e.target.value })}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Date of Birth *
              </label>
              <input
                type="date"
                required
                value={otrForm.dob}
                onChange={(e) => setOtrForm({ ...otrForm, dob: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Candidate Mobile Number *
              </label>
              <input
                type="text"
                required
                value={otrForm.mobile_number}
                onChange={(e) => setOtrForm({ ...otrForm, mobile_number: e.target.value })}
                placeholder="10-digit mobile number"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Email ID *
              </label>
              <input
                type="email"
                required
                value={otrForm.email}
                onChange={(e) => setOtrForm({ ...otrForm, email: e.target.value })}
                placeholder="candidate@example.com"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Create Password (min 6 chars) *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={otrForm.password}
                onChange={(e) => setOtrForm({ ...otrForm, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Email 6-Digit OTP Verification Row */}
          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-end">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Email 6-Digit OTP *
              </label>
              <input
                type="text"
                required
                maxLength={6}
                pattern="\d{6}"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit OTP"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] font-mono text-sm tracking-widest focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={otrBusy}
              className="px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-[#0B1120] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-teal-300 shrink-0 transition"
            >
              {otpSent ? 'Resend OTP' : 'Send 6-Digit OTP'}
            </button>
          </div>

          {/* Mandatory Permanent Lock Warning Banner */}
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/40 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>IMPORTANT:</strong> Core OTR information submitted above is <strong>PERMANENTLY LOCKED</strong> and cannot be edited after submission.
            </span>
          </div>

          <button
            type="submit"
            disabled={otrBusy || otp.length !== 6}
            className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {otp.length === 6 ? <CheckCircle2 className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            {otrBusy ? 'Verifying & Locking OTR...' : 'Submit One-Time Registration & Proceed →'}
          </button>
        </form>
      </div>
      )}
    </div>
  );
}
