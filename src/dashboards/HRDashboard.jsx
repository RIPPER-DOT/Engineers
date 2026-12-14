import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  Lock,
  RefreshCw,
  Search,
  Video,
} from 'lucide-react';
import StaffAuthGate from '../components/StaffAuthGate';
import { downloadResumeSecure } from '../components/OperationsPanels';
import { apiRequest, subscribeApplicationSync } from '../lib/apiClient';

const STATUS_OPTIONS = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'On Hold',
  'Selected',
  'Rejected',
];

function HRWorkspace({ session }) {
  const [applications, setApplications] = useState([]);
  const [vacancies, setVacancies] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [selectedVacancy, setSelectedVacancy] = useState('ALL');
  const [eduFilter, setEduFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [maxBacklogs, setMaxBacklogs] = useState('');
  const [candidateSearch, setCandidateSearch] = useState('');

  const [editingApp, setEditingApp] = useState(null);
  const [editForm, setEditForm] = useState({
    status: 'Under Review',
    interview_date: '',
    interview_time: '',
    video_call_link: '',
    hr_comments: '',
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [appRes, vacRes, inqRes] = await Promise.all([
        apiRequest('/api/hr/applications'),
        apiRequest('/api/vacancies?includeClosed=true'),
        apiRequest('/api/hr/inquiries'),
      ]);
      setApplications(appRes.applications || []);
      setVacancies(vacRes.vacancies || []);
      setInquiries((inqRes.inquiries || []).filter((i) => i.source_page === 'contact'));
    } catch (err) {
      setError(err.message || 'Unable to fetch HR pipeline.');
    }
  }, []);

  useEffect(() => {
    loadData();
    return subscribeApplicationSync(loadData);
  }, [loadData]);

  const filtered = applications.filter((app) => {
    if (selectedVacancy !== 'ALL' && app.vacancy_id !== selectedVacancy) return false;
    if (eduFilter.trim()) {
      const q = eduFilter.trim().toLowerCase();
      const deg = [
        app.education_json?.graduation?.degree || '',
        app.education_json?.postGraduation?.degree || '',
      ]
        .join(' ')
        .toLowerCase();
      if (!deg.includes(q)) return false;
    }
    if (maxBacklogs !== '' && Number(app.active_backlogs) > Number(maxBacklogs)) return false;
    if (skillFilter.trim()) {
      const q = skillFilter.trim().toLowerCase();
      const skills = [...(app.candidate?.skills || []), ...(app.candidate?.secondary_skills || [])]
        .join(',')
        .toLowerCase();
      if (!skills.includes(q)) return false;
    }
    if (candidateSearch.trim()) {
      const q = candidateSearch.trim().toLowerCase();
      const matchId = (app.candidate_id || '').toLowerCase().includes(q);
      const matchName = (app.candidate?.full_name || '').toLowerCase().includes(q);
      const matchCode = (app.application_code || '').toLowerCase().includes(q);
      if (!matchId && !matchName && !matchCode) return false;
    }
    return true;
  });

  const grouped = filtered.reduce((acc, app) => {
    const key = app.vacancy?.title || 'Unassigned Vacancy';
    if (!acc[key]) acc[key] = [];
    acc[key].push(app);
    return acc;
  }, {});

  const openEditor = (app) => {
    setEditingApp(app);
    setEditForm({
      status: app.status,
      interview_date: app.interview_date || '',
      interview_time: app.interview_time || '',
      video_call_link: app.video_call_link || '',
      hr_comments: app.hr_comments || '',
    });
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editingApp) return;
    setSaving(true);
    setError('');
    setToast('');
    try {
      await apiRequest(`/api/hr/applications/${editingApp.id}`, {
        method: 'PATCH',
        body: JSON.stringify(editForm),
      });
      setEditingApp(null);
      setToast(`Synced update for ${editingApp.application_code} (${editForm.status}).`);
      loadData();
    } catch (err) {
      setError(err.message || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const counts = {
    total: applications.length,
    shortlisted: applications.filter((a) => a.status === 'Shortlisted').length,
    interviews: applications.filter((a) => a.status === 'Interview Scheduled').length,
    selected: applications.filter((a) => a.status === 'Selected').length,
  };

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] min-h-[84vh] py-8 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="bg-[#0F172A] dark:bg-[#070D19] text-white rounded-2xl border border-slate-800 p-6 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase text-teal-400">
              HR Operations &amp; Interview Scheduler (/hr/dashboard)
            </span>
            <h1 className="text-2xl font-extrabold mt-0.5">Applicant Pipeline &amp; Live Sync</h1>
            <p className="text-xs text-slate-300 mt-1">
              Signed in as <strong>{session.user.email}</strong> ({session.user.role.toUpperCase()})
            </p>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold self-start md:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5 text-teal-400" />
            Refresh Pipeline
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Applicants', value: counts.total },
            { label: 'Shortlisted', value: counts.shortlisted },
            { label: 'Interviews Scheduled', value: counts.interviews },
            { label: 'Selected Candidates', value: counts.selected },
          ].map((m) => (
            <div key={m.label} className="bg-white dark:bg-[#131E33] rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
              <p className="text-xs text-slate-500 dark:text-slate-400">{m.label}</p>
              <p className="text-2xl font-extrabold text-[#0F172A] dark:text-white mt-1">{m.value}</p>
            </div>
          ))}
        </div>

        {toast && (
          <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/30 text-xs font-semibold text-teal-800 dark:text-teal-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>{toast}</span>
          </div>
        )}

        {/* Filter Bar */}
        <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={candidateSearch}
              onChange={(e) => setCandidateSearch(e.target.value)}
              placeholder="Candidate ID / Name..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-xs"
            />
          </div>
          <select
            value={selectedVacancy}
            onChange={(e) => setSelectedVacancy(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-xs"
          >
            <option value="ALL">All Vacancies</option>
            {vacancies.map((v) => (
              <option key={v.id} value={v.id}>{v.title}</option>
            ))}
          </select>
          <input
            type="text"
            value={eduFilter}
            onChange={(e) => setEduFilter(e.target.value)}
            placeholder="Qualification (e.g. B.Tech)"
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-xs"
          />
          <input
            type="text"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            placeholder="Filter by skill (e.g. React)"
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-xs"
          />
          <input
            type="number"
            min="0"
            value={maxBacklogs}
            onChange={(e) => setMaxBacklogs(e.target.value)}
            placeholder="Max backlogs (e.g. 0)"
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-xs"
          />
        </div>

        {/* Grouped Applicants */}
        {Object.keys(grouped).length === 0 ? (
          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center text-sm text-slate-500 dark:text-slate-400">
            No candidate applications match the current filters.
          </div>
        ) : (
          Object.entries(grouped).map(([vacTitle, list]) => (
            <div key={vacTitle} className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="bg-[#0F172A] dark:bg-[#070D19] px-6 py-3.5 text-white flex items-center justify-between">
                <h2 className="text-sm font-bold">{vacTitle}</h2>
                <span className="text-xs font-mono text-teal-300">{list.length} Applicant(s)</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-mono">
                    <tr>
                      <th className="px-4 py-3">Candidate &amp; ID</th>
                      <th className="px-4 py-3">Education / Skills / Backlogs</th>
                      <th className="px-4 py-3">Resume</th>
                      <th className="px-4 py-3">Stage &amp; Interview</th>
                      <th className="px-4 py-3">Private HR Notes</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {list.map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50 dark:hover:bg-[#0B1120]/50">
                        <td className="px-4 py-3">
                          <p className="font-mono font-bold text-teal-700 dark:text-teal-400">{app.candidate_id}</p>
                          <p className="font-semibold text-[#0F172A] dark:text-white">{app.candidate?.full_name}</p>
                          <p className="text-[11px] font-mono text-slate-500">{app.application_code}</p>
                        </td>
                        <td className="px-4 py-3 space-y-1 text-slate-600 dark:text-slate-300">
                          <p className="font-semibold">{app.education_json?.graduation?.degree || 'Graduate'}</p>
                          <p>{(Array.isArray(app.candidate?.skills) ? app.candidate.skills.join(', ') : app.candidate?.skills) || '—'}</p>
                          <p className="text-[11px] text-slate-500">
                            Exp: <strong>{app.total_experience}y</strong> • Backlogs: <strong>{app.active_backlogs}</strong>
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          {app.candidate?.resume_url ? (
                            <button
                              type="button"
                              onClick={() =>
                                downloadResumeSecure(app.candidate.resume_url, `${app.candidate_id}-resume.pdf`)
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 text-teal-800 dark:text-teal-300 font-semibold"
                            >
                              <Download className="w-3.5 h-3.5" />
                              1MB PDF
                            </button>
                          ) : (
                            <span className="text-slate-400">No PDF</span>
                          )}
                        </td>
                        <td className="px-4 py-3 space-y-1">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-900 font-bold">
                            {app.status}
                          </span>
                          {app.interview_date && (
                            <p className="text-[11px] font-mono text-slate-600 dark:text-slate-300 flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-teal-500" />
                              {app.interview_date} {app.interview_time}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 max-w-xs text-slate-600 dark:text-slate-300">
                          <div className="flex items-start gap-1">
                            <Lock className="w-3 h-3 text-amber-500 shrink-0 mt-0.5" />
                            <span>{app.hr_comments || <em className="text-slate-400">No internal notes</em>}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => openEditor(app)}
                            className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold transition"
                          >
                            Review / Schedule
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}

        {/* Connect to Us Inquiries (HR Only) */}
        <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
                Connect to Us Inquiries (HR Only)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direct inquiries submitted via the /contact page.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-700 dark:text-teal-300 text-xs font-mono font-bold">
              {inquiries.length} Inquiries
            </span>
          </div>

          {inquiries.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">No Connect to Us inquiries yet.</p>
          ) : (
            <div className="space-y-3">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-teal-700 dark:text-teal-400">{inq.inquiry_code}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-[11px] font-semibold">
                      {inq.status || 'New'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#0F172A] dark:text-white">
                    {inq.name} • <span className="font-normal text-slate-500 dark:text-slate-400">{inq.email}</span>
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{inq.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* HR Review & Interview Scheduler Modal */}
        {editingApp && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-700 max-w-lg w-full shadow-2xl overflow-hidden">
              <div className="bg-[#0F172A] dark:bg-[#070D19] px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono text-teal-400">{editingApp.application_code}</span>
                  <h3 className="text-base font-bold text-white">
                    {editingApp.candidate?.full_name} ({editingApp.candidate_id})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingApp(null)}
                  className="text-xs text-slate-300 hover:text-white px-2.5 py-1 rounded bg-white/10"
                >
                  Close
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4">
                {error && (
                  <p className="p-3 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300 font-medium">
                    {error}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Live Application Status (Syncs Immediately to Candidate)
                  </label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A] dark:text-white">
                    <Video className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    <span>Video Interview Scheduler</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Interview Date</label>
                      <input
                        type="date"
                        value={editForm.interview_date}
                        onChange={(e) => setEditForm({ ...editForm, interview_date: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Time Slot</label>
                      <input
                        type="text"
                        placeholder="e.g. 11:00 AM IST"
                        value={editForm.interview_time}
                        onChange={(e) => setEditForm({ ...editForm, interview_time: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Video Call Meeting URL</label>
                    <input
                      type="url"
                      placeholder="https://meet.google.com/xxx-xxxx-xxx"
                      value={editForm.video_call_link}
                      onChange={(e) => setEditForm({ ...editForm, video_call_link: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Internal Evaluation Comments (Private: HR, Co-Admin &amp; Admin Only)
                  </label>
                  <textarea
                    rows={3}
                    value={editForm.hr_comments}
                    onChange={(e) => setEditForm({ ...editForm, hr_comments: e.target.value })}
                    placeholder="Private interview scorecard or technical review notes..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingApp(null)}
                    className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition"
                  >
                    {saving ? 'Syncing...' : 'Save & Sync Live'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function HRDashboard() {
  return (
    <StaffAuthGate allowedRoles={['hr', 'coadmin', 'admin']} portalTitle="HR Operations Dashboard">
      {(session) => <HRWorkspace session={session} />}
    </StaffAuthGate>
  );
}
