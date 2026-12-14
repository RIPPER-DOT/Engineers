import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  Lock,
  RefreshCw,
  Send,
  User,
  Video,
  X,
} from 'lucide-react';
import {
  apiRequest,
  authStorage,
  computeProfileCompletion,
  evaluateVacancyEligibility,
  subscribeApplicationSync,
  uploadResumePdf,
  validateResumeFile,
} from '../../lib/apiClient';

export default function CandidateDash() {
  const [searchParams] = useSearchParams();
  const focusVacancyId = searchParams.get('vacancyId') || '';
  const navigate = useNavigate();

  const [session, setSession] = useState(() => authStorage.get());
  const [profile, setProfile] = useState(session?.profile || null);
  const [vacancies, setVacancies] = useState([]);
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('openings');

  const [confirmVacancy, setConfirmVacancy] = useState(null);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [submittingApp, setSubmittingApp] = useState(false);
  const [resumeBusy, setResumeBusy] = useState(false);

  const [viewingApp, setViewingApp] = useState(null);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const syncDashboard = useCallback(async () => {
    const current = authStorage.get();
    if (!current?.token || current?.user?.role !== 'candidate') return;
    try {
      const [profRes, vacRes, appRes] = await Promise.all([
        apiRequest('/api/otr/profile'),
        apiRequest('/api/vacancies'),
        apiRequest('/api/applications/my'),
      ]);
      setProfile(profRes.profile);
      setVacancies(vacRes.vacancies || []);
      setApplications(appRes.applications || []);
      if (JSON.stringify(current.profile) !== JSON.stringify(profRes.profile)) {
        authStorage.set({ ...current, profile: profRes.profile });
      }
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        authStorage.clear();
        return;
      }
      setError(err.message || 'Failed to sync dashboard.');
    }
  }, []);

  useEffect(() => {
    const syncAuth = () => setSession(authStorage.get());
    window.addEventListener('engenears-auth-change', syncAuth);
    return () => window.removeEventListener('engenears-auth-change', syncAuth);
  }, []);

  useEffect(() => {
    if (session?.user?.role !== 'candidate') return undefined;
    syncDashboard();
    return subscribeApplicationSync(syncDashboard);
  }, [session?.user?.role, syncDashboard]);

  if (!session?.user || session.user.role !== 'candidate') {
    return (
      <div className="min-h-[75vh] bg-[#F8FAFC] dark:bg-[#0B1120] flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4 shadow-sm">
          <Lock className="w-10 h-10 text-teal-600 dark:text-teal-400 mx-auto" />
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-white">Candidate OTR Sign-In Required</h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Sign in or complete One-Time Registration (OTR) to access Current Openings, Eligibility Gating, and My Applications.
          </p>
          <Link
            to="/vacancies/register"
            className="inline-block px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition"
          >
            Open Apply Gateway →
          </Link>
        </div>
      </div>
    );
  }

  const completion = computeProfileCompletion(profile);
  const verifiedEdu =
    profile?.education_json?.postGraduation?.degree ||
    profile?.education_json?.graduation?.degree ||
    'Pending';

  const handleModalResumeChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    const check = validateResumeFile(file);
    if (!check.valid) {
      setError(check.error);
      e.target.value = '';
      return;
    }
    setResumeBusy(true);
    try {
      const res = await uploadResumePdf(file);
      setProfile(res.profile);
      setToast('Resume PDF validated and uploaded.');
    } catch (err) {
      setError(err.message);
    } finally {
      setResumeBusy(false);
      e.target.value = '';
    }
  };

  const handleConfirmApply = async (e) => {
    e.preventDefault();
    if (!confirmVacancy) return;
    setSubmittingApp(true);
    setError('');
    setToast('');
    try {
      const res = await apiRequest('/api/applications/apply', {
        method: 'POST',
        body: JSON.stringify({
          vacancy_id: confirmVacancy.id,
          education_json: profile.education_json,
          active_backlogs: profile.active_backlogs ?? 0,
          total_experience: profile.experience_yrs ?? 0,
          declaration_accepted: declarationAccepted,
        }),
      });
      setApplications((prev) => [
        { ...res.application, vacancy_title: confirmVacancy.title, department: confirmVacancy.department },
        ...prev,
      ]);
      setConfirmVacancy(null);
      setDeclarationAccepted(false);
      setActiveTab('applications');
      setToast(`Application ${res.application.application_code} submitted successfully!`);
    } catch (err) {
      setError(err.message || 'Application submission rejected.');
    } finally {
      setSubmittingApp(false);
    }
  };

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] min-h-[85vh] py-8 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Candidate Summary Bar (Figure 8) */}
        <div className="bg-[#0F172A] dark:bg-[#070D19] text-white rounded-2xl border border-slate-800 p-6 shadow-lg space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {profile?.photo_url ? (
                <img
                  src={profile.photo_url}
                  alt={profile.full_name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-teal-400"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-teal-300">
                  <User className="w-6 h-6" />
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-300 font-mono text-xs font-bold">
                    {profile?.candidate_id}
                  </span>
                  <span className="text-[11px] font-mono text-emerald-400">● OTR Verified</span>
                </div>
                <h1 className="text-xl font-extrabold mt-0.5">{profile?.full_name}</h1>
              </div>
            </div>

            <button
              type="button"
              onClick={syncDashboard}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold self-start md:self-auto"
            >
              <RefreshCw className="w-3.5 h-3.5 text-teal-400" />
              Sync Live Status
            </button>
          </div>

          <div className="pt-2 border-t border-slate-800 text-xs">
            <div className="p-3 rounded-xl bg-[#131E33] border border-slate-800 inline-block min-w-[200px]">
              <p className="text-slate-400 text-[11px]">Profile Status</p>
              <p className={`font-bold mt-0.5 ${completion.complete ? 'text-emerald-400' : 'text-amber-400'}`}>
                {completion.complete ? 'Complete (100%)' : `Incomplete (${completion.percent}%)`}
              </p>
            </div>
          </div>
        </div>

        {/* Profile Completion Gate Warning */}
        {!completion.complete && (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong>Mandatory Profile Completion Gate:</strong> Missing {completion.missing.join(', ')}. Complete your profile before applying to openings.
              </div>
            </div>
            <Link
              to={focusVacancyId ? `/vacancies/profile?vacancyId=${focusVacancyId}` : '/vacancies/profile'}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shrink-0 text-center"
            >
              Complete Profile Now →
            </Link>
          </div>
        )}

        {toast && (
          <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/30 text-xs font-semibold text-teal-800 dark:text-teal-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Dashboard Navigation Tabs */}
        <div className="bg-white dark:bg-[#131E33] p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('openings')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'openings'
                ? 'bg-[#0F172A] dark:bg-teal-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Current Openings</span>
            <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-[10px] font-mono">
              {vacancies.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('applications')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'applications'
                ? 'bg-[#0F172A] dark:bg-teal-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>My Applications</span>
            <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-[10px] font-mono">
              {applications.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/vacancies/profile')}
            className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-teal-600 hover:text-white dark:hover:bg-teal-500 dark:hover:text-white hover:scale-105 transition-all duration-200 ml-auto"
          >
            <User className="w-4 h-4 text-teal-600 dark:text-teal-400 group-hover:text-white transition-colors" />
            <span>My Profile (OTR Verified)</span>
          </button>
        </div>

        {/* TAB 1: Current Openings (Automated Educational Eligibility Gatekeeper) */}
        {activeTab === 'openings' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {vacancies.map((vac) => {
              const check = evaluateVacancyEligibility(profile, vac);
              const alreadyApplied = applications.some((a) => a.vacancy_id === vac.id);
              const canApply = completion.complete && check.eligible && !alreadyApplied;
              const isHighlighted = focusVacancyId === vac.id;

              return (
                <div
                  key={vac.id}
                  className={`bg-white dark:bg-[#131E33] rounded-2xl border p-5 flex flex-col justify-between space-y-4 shadow-sm ${
                    isHighlighted
                      ? 'border-teal-500 ring-2 ring-teal-500/25'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          alreadyApplied
                            ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                            : check.eligible && completion.complete
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {alreadyApplied
                          ? 'APPLIED'
                          : check.eligible && completion.complete
                          ? 'ELIGIBLE'
                          : 'NOT APPLIED'}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">{vac.department}</span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{vac.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {vac.location} {vac.package_ctc ? `• ${vac.package_ctc}` : ''}
                      </p>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      <strong>Criteria:</strong> {vac.min_education_level || 'Graduate'}, Min {vac.min_experience} yrs exp, Skills: {(vac.required_skills || []).join(', ')}
                    </p>

                    {!alreadyApplied && check.eligible && completion.complete && (
                      <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Eligible (Profile matches education, experience &amp; skills)</span>
                      </div>
                    )}
                  </div>

                  {alreadyApplied ? (
                    <button
                      type="button"
                      onClick={() => setActiveTab('applications')}
                      className="w-full py-2.5 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 text-sky-800 dark:text-sky-300 text-xs font-bold"
                    >
                      View in My Applications →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmVacancy(vac)}
                      className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition inline-flex items-center justify-center gap-1.5"
                    >
                      Apply Now <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: My Applications History, Live Status & View Modal */}
        {activeTab === 'applications' && (
          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="bg-[#0F172A] dark:bg-[#070D19] px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">My Applications • Real-Time Tracking &amp; Status</h2>
                <p className="text-[11px] text-slate-400">
                  Private HR comments are hidden • Interview video link unlocks when scheduled
                </p>
              </div>
            </div>

            {applications.length === 0 ? (
              <p className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No applications submitted yet. Switch to Current Openings to apply.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-mono uppercase">
                    <tr>
                      <th className="px-4 py-3">Application ID</th>
                      <th className="px-4 py-3">Post Applied &amp; Department</th>
                      <th className="px-4 py-3">Applied Date</th>
                      <th className="px-4 py-3">Application Status</th>
                      <th className="px-4 py-3">Scheduled / Actions</th>
                      <th className="px-4 py-3">View Application</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {applications.map((app) => {
                      const isInterview = app.status === 'Interview Scheduled';
                      return (
                        <tr key={app.id} className="hover:bg-slate-50 dark:hover:bg-[#0B1120]/50">
                          <td className="px-4 py-3 font-mono font-bold text-teal-700 dark:text-teal-400">
                            {app.application_code}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-bold text-[#0F172A] dark:text-white">{app.vacancy_title}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{app.department}</p>
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-300">
                            {new Date(app.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2.5 py-1 rounded-full font-bold ${
                                app.status === 'Selected'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : app.status === 'Rejected'
                                  ? 'bg-rose-100 text-rose-800'
                                  : isInterview
                                  ? 'bg-teal-100 text-teal-800'
                                  : 'bg-sky-100 text-sky-800'
                              }`}
                            >
                              {app.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {isInterview && app.video_call_link ? (
                              <div className="space-y-1">
                                <p className="text-[11px] font-mono text-slate-600 dark:text-slate-300 flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-teal-500" />
                                  {app.interview_date} • {app.interview_time}
                                </p>
                                <a
                                  href={app.video_call_link}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold transition"
                                >
                                  <Video className="w-3.5 h-3.5" />
                                  Join Video Interview
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                            ) : (
                              <span className="text-slate-400">Evaluation Pending</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => setViewingApp(app)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-[#0F172A] dark:text-slate-200"
                            >
                              <Eye className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                              View Application
                            </button>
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

        {/* Apply Confirmation Modal */}
        {confirmVacancy && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
            <form
              onSubmit={handleConfirmApply}
              className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-700 max-w-lg w-full p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <span className="text-[11px] font-mono text-teal-600 dark:text-teal-400">Confirm Application</span>
                  <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{confirmVacancy.title}</h3>
                </div>
                <button type="button" onClick={() => setConfirmVacancy(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
                <p><strong>Candidate ID:</strong> <span className="font-mono">{profile?.candidate_id}</span></p>
                <p><strong>Verified Education:</strong> {verifiedEdu}</p>
                <p><strong>Experience:</strong> {profile?.experience_yrs} Years • <strong>Active Backlogs:</strong> {profile?.active_backlogs ?? 0}</p>
                <p><strong>Resume PDF:</strong> {profile?.resume_filename}</p>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={declarationAccepted}
                  onChange={(e) => setDeclarationAccepted(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-teal-600"
                />
                <span>
                  I declare that my locked OTR identity, saved educational qualifications, backlog count, and 1 MB PDF resume are authentic and accurate.
                </span>
              </label>

              {/* Resume Upload (<= 5 MB PDF) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0F172A] dark:text-white">Upload Resume (PDF)</span>
                  <span className="text-[10px] font-mono text-slate-500">Max 5.00 MB</span>
                </div>
                {profile?.resume_url ? (
                  <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/30 text-xs flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-teal-900 dark:text-teal-200 truncate">
                        {profile.resume_filename || 'resume.pdf'}
                      </p>
                      {profile.resume_size_bytes > 0 && (
                        <p className="font-mono text-[10px] text-teal-700 dark:text-teal-300">
                          {(profile.resume_size_bytes / 1024).toFixed(1)} KB
                        </p>
                      )}
                    </div>
                    <a
                      href={profile.resume_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold underline text-teal-700 dark:text-teal-300 shrink-0"
                    >
                      View / Download →
                    </a>
                  </div>
                ) : (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300">
                    Upload a PDF resume (&le; 5.00 MB) to attach to this application.
                  </p>
                )}
                <label className="block cursor-pointer">
                  <div className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-teal-500 bg-slate-50 dark:bg-[#0B1120] text-center text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {resumeBusy ? 'Uploading...' : profile?.resume_url ? 'Replace PDF (<= 5.00 MB)' : 'Select PDF Resume (<= 5.00 MB)'}
                  </div>
                  <input type="file" accept="application/pdf,.pdf" onChange={handleModalResumeChange} disabled={resumeBusy} className="hidden" />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setConfirmVacancy(null)} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingApp}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submittingApp ? 'Submitting...' : 'Confirm & Submit Application'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Read-Only View Application Snapshot Modal */}
        {viewingApp && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-700 max-w-xl w-full p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <span className="text-[11px] font-mono text-teal-600 dark:text-teal-400">
                    Application Snapshot • {viewingApp.application_code}
                  </span>
                  <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{viewingApp.vacancy_title}</h3>
                </div>
                <button type="button" onClick={() => setViewingApp(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                  <p className="text-slate-500">Candidate ID</p>
                  <p className="font-mono font-bold">{viewingApp.candidate_id}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                  <p className="text-slate-500">Current Status</p>
                  <p className="font-bold text-teal-700 dark:text-teal-400">{viewingApp.status}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                  <p className="text-slate-500">Active Backlogs</p>
                  <p className="font-bold">{viewingApp.active_backlogs}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                  <p className="text-slate-500">Experience</p>
                  <p className="font-bold">{viewingApp.total_experience} Years</p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
                <p className="font-bold text-[#0F172A] dark:text-white">Submitted Education Snapshot</p>
                {viewingApp.education_json?.tenth?.board && (
                  <p>10th: {viewingApp.education_json.tenth.board} ({viewingApp.education_json.tenth.score})</p>
                )}
                {viewingApp.education_json?.twelfth?.board && (
                  <p>12th: {viewingApp.education_json.twelfth.board} ({viewingApp.education_json.twelfth.score})</p>
                )}
                {viewingApp.education_json?.graduation?.degree && (
                  <p>Graduation: {viewingApp.education_json.graduation.degree} — {viewingApp.education_json.graduation.institution} ({viewingApp.education_json.graduation.score})</p>
                )}
                {viewingApp.education_json?.postGraduation?.degree && (
                  <p>Post-Graduation: {viewingApp.education_json.postGraduation.degree} ({viewingApp.education_json.postGraduation.score})</p>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setViewingApp(null)}
                  className="px-4 py-2 rounded-xl bg-[#0F172A] dark:bg-teal-600 text-white text-xs font-bold"
                >
                  Close Snapshot
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
