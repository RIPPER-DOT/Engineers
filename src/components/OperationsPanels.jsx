import React, { useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  FileText,
  Lock,
  MessageSquare,
  Plus,
  Trash2,
  Video,
} from 'lucide-react';
import { apiRequest, authStorage } from '../lib/apiClient';

export async function downloadResumeSecure(resumeUrl, filename = 'resume.pdf') {
  const session = authStorage.get();
  const res = await fetch(resumeUrl, {
    headers: { Authorization: `Bearer ${session?.token || ''}` },
  });
  if (!res.ok) throw new Error('Unable to download resume PDF.');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const emptyVacancy = {
  title: '',
  department: 'Tech Solutions',
  location: 'Amravati / Hybrid',
  package_ctc: '',
  description: '',
  min_experience: 0,
  min_education_level: 'Graduate',
  required_degrees: '',
  max_backlogs: '',
  required_skills: '',
  preferred_skills: '',
  skill_match_mode: 'ANY',
  eligibility_criteria: '',
  deadline: '2027-06-30',
  is_open: true,
};

export function VacancyManagerPanel({ vacancies, onRefresh, allowDelete = false }) {
  const [form, setForm] = useState(emptyVacancy);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      if (editingId) {
        await apiRequest(`/api/coadmin/vacancies/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(form),
        });
        setMsg('Vacancy & eligibility gatekeeper rules updated.');
      } else {
        await apiRequest('/api/coadmin/vacancies', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setMsg('New vacancy published live.');
      }
      setForm(emptyVacancy);
      setEditingId(null);
      onRefresh();
    } catch (error) {
      setErr(error.message || 'Failed to save vacancy.');
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (vac) => {
    setEditingId(vac.id);
    setForm({
      title: vac.title,
      department: vac.department,
      location: vac.location,
      package_ctc: vac.package_ctc || '',
      description: vac.description || '',
      min_experience: vac.min_experience || 0,
      min_education_level: vac.min_education_level || 'Graduate',
      required_degrees: (vac.required_degrees || []).join(', '),
      max_backlogs: vac.max_backlogs ?? '',
      required_skills: (vac.required_skills || []).join(', '),
      preferred_skills: (vac.preferred_skills || []).join(', '),
      skill_match_mode: vac.skill_match_mode || 'ANY',
      eligibility_criteria: vac.eligibility_criteria || '',
      deadline: vac.deadline,
      is_open: vac.is_open,
    });
  };

  const toggleOpen = async (vac) => {
    await apiRequest(`/api/coadmin/vacancies/${vac.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_open: !vac.is_open }),
    });
    onRefresh();
  };

  const handleDelete = async (vac) => {
    await apiRequest(`/api/coadmin/vacancies/${vac.id}`, { method: 'DELETE' });
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <h3 className="text-base font-bold text-[#0F172A] dark:text-white mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          {editingId ? 'Edit Vacancy & Eligibility Gatekeeper Rules' : 'Create & Publish Job Vacancy'}
        </h3>
        {msg && <p className="mb-3 text-xs font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-500/10 p-2.5 rounded-lg">{msg}</p>}
        {err && <p className="mb-3 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 p-2.5 rounded-lg">{err}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Role Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Backend Postgres Engineer"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Department *</label>
              <input
                type="text"
                required
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Location *</label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Min Education Level</label>
              <select
                value={form.min_education_level}
                onChange={(e) => setForm({ ...form, min_education_level: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
              >
                <option value="Any">Any</option>
                <option value="12th">12th / Higher Secondary</option>
                <option value="Graduate">Graduate</option>
                <option value="Post-Graduate">Post-Graduate</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Required Degrees</label>
              <input
                type="text"
                value={form.required_degrees}
                onChange={(e) => setForm({ ...form, required_degrees: e.target.value })}
                placeholder="B.Tech, B.E., MCA"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Min Exp (Yrs)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={form.min_experience}
                onChange={(e) => setForm({ ...form, min_experience: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Max Backlogs</label>
              <input
                type="number"
                min="0"
                placeholder="Any"
                value={form.max_backlogs}
                onChange={(e) => setForm({ ...form, max_backlogs: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Package / CTC</label>
              <input
                type="text"
                value={form.package_ctc}
                onChange={(e) => setForm({ ...form, package_ctc: e.target.value })}
                placeholder="₹8–12 LPA"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Skill Match Mode</label>
              <select
                value={form.skill_match_mode}
                onChange={(e) => setForm({ ...form, skill_match_mode: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
              >
                <option value="ANY">ANY (Match &ge; 1 Mandatory)</option>
                <option value="ALL">ALL (Match All Mandatory)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Required Skills (comma-separated)
              </label>
              <input
                type="text"
                value={form.required_skills}
                onChange={(e) => setForm({ ...form, required_skills: e.target.value })}
                placeholder="React, Node.js, PostgreSQL"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Deadline *</label>
              <input
                type="date"
                required
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_open}
                  onChange={(e) => setForm({ ...form, is_open: e.target.checked })}
                  className="rounded border-slate-300 text-teal-600"
                />
                Publish Open Immediately
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Role Description</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Eligibility Summary</label>
              <textarea
                rows={2}
                value={form.eligibility_criteria}
                onChange={(e) => setForm({ ...form, eligibility_criteria: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyVacancy);
                }}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel Edit
              </button>
            )}
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition"
            >
              {busy ? 'Saving...' : editingId ? 'Update Vacancy' : 'Publish Vacancy'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="px-6 py-3.5 bg-[#0F172A] dark:bg-[#070D19] text-white text-sm font-bold">
          All Configured Vacancies ({vacancies.length})
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {vacancies.map((v) => (
            <div key={v.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[#0F172A] dark:text-white">{v.title}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      v.is_open ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {v.is_open ? 'OPEN' : 'CLOSED'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {v.department} • {v.min_education_level || 'Graduate'} • Min Exp: {v.min_experience}y • Mode: {v.skill_match_mode} • Deadline: {v.deadline}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(v)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => toggleOpen(v)}
                  className="px-3 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 text-teal-800 dark:text-teal-300 text-xs font-semibold"
                >
                  {v.is_open ? 'Close' : 'Reopen'}
                </button>
                {allowDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(v)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                    title="Delete Vacancy"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function InquiriesPanel({ inquiries, onRefresh }) {
  const [editing, setEditing] = useState(null);
  const [status, setStatus] = useState('In Progress');
  const [notes, setNotes] = useState('');

  const saveResponse = async (e) => {
    e.preventDefault();
    if (!editing) return;
    await apiRequest(`/api/coadmin/inquiries/${editing.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, response_notes: notes }),
    });
    setEditing(null);
    onRefresh();
  };

  return (
    <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="px-6 py-4 bg-[#0F172A] dark:bg-[#070D19] text-white flex items-center justify-between">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-teal-400" />
          Connect to Us &amp; Service Request Inquiries ({inquiries.length})
        </h3>
      </div>

      {inquiries.length === 0 ? (
        <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">No service inquiries submitted yet.</p>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {inquiries.map((inq) => (
            <div key={inq.id} className="p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 px-2 py-0.5 rounded">
                    {inq.inquiry_code}
                  </span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-[#0B1120] text-slate-700 dark:text-slate-300">
                    source: {inq.source_page}
                  </span>
                  <span className="text-xs font-semibold text-[#0F172A] dark:text-white">{inq.category}</span>
                  {inq.estimated_budget && (
                    <span className="text-[11px] font-mono text-slate-500">Budget: {inq.estimated_budget}</span>
                  )}
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    inq.status === 'Resolved'
                      ? 'bg-emerald-100 text-emerald-800'
                      : inq.status === 'In Progress'
                      ? 'bg-sky-100 text-sky-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {inq.status}
                </span>
              </div>
              <p className="text-sm font-bold text-[#0F172A] dark:text-white">{inq.subject}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300">{inq.message}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                From: <strong>{inq.sender_name}</strong> ({inq.sender_email})
                {inq.organization ? ` • ${inq.organization}` : ''}
              </p>
              {inq.response_notes && (
                <p className="text-xs bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 p-2.5 rounded-lg text-slate-700 dark:text-slate-300">
                  <strong>Staff Note:</strong> {inq.response_notes}
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditing(inq);
                  setStatus(inq.status);
                  setNotes(inq.response_notes || '');
                }}
                className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
              >
                Update Status / Add Response Note
              </button>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <form onSubmit={saveResponse} className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-700 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h4 className="text-sm font-bold text-[#0F172A] dark:text-white">Respond to {editing.inquiry_code}</h4>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
            >
              <option value="New">New</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Internal response notes or email dispatch summary..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 text-xs font-bold bg-teal-600 text-white rounded-lg">
                Save Update
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function OTRCandidatesTable({ candidates }) {
  return (
    <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="px-6 py-4 bg-[#0F172A] dark:bg-[#070D19] text-white flex items-center justify-between">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <Lock className="w-4 h-4 text-teal-400" />
          Registered OTR Candidate Profiles ({candidates.length})
        </h3>
      </div>
      {candidates.length === 0 ? (
        <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">No OTR candidates registered yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-mono">
              <tr>
                <th className="px-4 py-3">Candidate ID</th>
                <th className="px-4 py-3">Full Name</th>
                <th className="px-4 py-3">Verified Email</th>
                <th className="px-4 py-3">Education / Skills</th>
                <th className="px-4 py-3">OTR Lock</th>
                <th className="px-4 py-3">1 MB Resume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {candidates.map((c) => (
                <tr key={c.candidate_id} className="hover:bg-slate-50 dark:hover:bg-[#0B1120]/50">
                  <td className="px-4 py-3 font-mono font-bold text-teal-700 dark:text-teal-400">{c.candidate_id}</td>
                  <td className="px-4 py-3 font-semibold text-[#0F172A] dark:text-white">{c.full_name}</td>
                  <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-300">{c.verified_email}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {c.education_json?.graduation?.degree || 'Pending'} • {c.experience_yrs} yrs • {(Array.isArray(c.skills) ? c.skills.join(', ') : c.skills) || 'No skills'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 font-mono">
                      <CheckCircle2 className="w-3 h-3" /> Locked
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {c.resume_url ? (
                      <button
                        type="button"
                        onClick={() => downloadResumeSecure(c.resume_url, `${c.candidate_id}.pdf`)}
                        className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400 font-semibold hover:underline"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        PDF ({((c.resume_size_bytes || 0) / 1024).toFixed(0)} KB)
                      </button>
                    ) : (
                      <span className="text-slate-400">Pending</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function HRAuditTable({ applications }) {
  return (
    <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="px-6 py-4 bg-[#0F172A] dark:bg-[#070D19] text-white">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <Video className="w-4 h-4 text-teal-400" />
          Audit HR Interview Schedules &amp; Private Comments ({applications.length})
        </h3>
      </div>
      {applications.length === 0 ? (
        <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">No applications recorded yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-mono">
              <tr>
                <th className="px-4 py-3">App / Candidate</th>
                <th className="px-4 py-3">Vacancy</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Interview Schedule</th>
                <th className="px-4 py-3">Private HR Comments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {applications.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-[#0B1120]/50">
                  <td className="px-4 py-3">
                    <p className="font-mono font-bold text-teal-700 dark:text-teal-400">{a.application_code}</p>
                    <p className="font-semibold text-[#0F172A] dark:text-white">{a.candidate?.full_name}</p>
                    <p className="font-mono text-[11px] text-slate-500">{a.candidate_id}</p>
                  </td>
                  <td className="px-4 py-3 font-medium">{a.vacancy?.title}</td>
                  <td className="px-4 py-3 font-semibold">{a.status}</td>
                  <td className="px-4 py-3">
                    {a.interview_date ? (
                      <div className="space-y-0.5">
                        <p className="font-mono">{a.interview_date} • {a.interview_time}</p>
                        {a.video_call_link && (
                          <a href={a.video_call_link} target="_blank" rel="noreferrer" className="text-teal-600 dark:text-teal-400 underline">
                            Meeting URL
                          </a>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400">Not scheduled</span>
                    )}
                  </td>
                  <td className="px-4 py-3 max-w-xs text-slate-600 dark:text-slate-300">
                    {a.hr_comments || <span className="text-slate-400">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
