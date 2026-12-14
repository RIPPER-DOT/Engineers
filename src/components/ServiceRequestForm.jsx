import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, Send, Shield } from 'lucide-react';
import { apiRequest } from '../lib/apiClient';

const CATEGORIES = [
  'Tech Solutions',
  'Educational Services',
  'AYU-SETU Portal',
  'Custom IP Software',
  'General',
];

const BUDGET_OPTIONS = [
  'Under ₹1 Lakh',
  '₹1 Lakh – ₹5 Lakhs',
  '₹5 Lakhs – ₹15 Lakhs',
  '₹15 Lakhs+ (Enterprise)',
  'Institutional / Custom',
];

export default function ServiceRequestForm({
  sourcePage = 'contact',
  defaultCategory = 'Tech Solutions',
  showTechOptions = false,
  title = 'Request Architecture Consultation or Service Demo',
  subtitle = 'Submit your project scope or institutional inquiry directly to our engineering & operations desk.',
}) {
  const [form, setForm] = useState({
    sender_name: '',
    sender_email: '',
    organization: '',
    category: defaultCategory,
    estimated_budget: '',
    nda_required: showTechOptions,
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    setForm((prev) => ({ ...prev, category: defaultCategory }));
  }, [defaultCategory]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          subject: form.subject || `${form.category} Project Scoping`,
          source_page: sourcePage,
        }),
      });
      setConfirmation(res.inquiry);
      setForm({
        sender_name: '',
        sender_email: '',
        organization: '',
        category: defaultCategory,
        estimated_budget: '',
        nda_required: showTechOptions,
        subject: '',
        message: '',
      });
    } catch (err) {
      setError(err.message || 'Unable to submit inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
      <div className="bg-[#0F172A] dark:bg-[#070D19] px-6 py-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-white">{title}</h3>
          <p className="text-xs text-slate-300 mt-0.5">{subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-[11px] font-mono text-teal-300 shrink-0">
          <Shield className="w-3.5 h-3.5" />
          Direct Ticket
        </span>
      </div>

      <div className="p-6">
        {confirmation && (
          <div className="mb-5 p-4 rounded-xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/30 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-teal-900 dark:text-teal-200">
                Instant Confirmation: {confirmation.inquiry_code}
              </p>
              <p className="text-xs text-teal-700 dark:text-teal-300 mt-0.5">
                Routed to our Solutions Desk under <strong>{confirmation.category}</strong> for{' '}
                <span className="font-mono">{confirmation.sender_email}</span>.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.sender_name}
                onChange={(e) => setForm({ ...form, sender_name: e.target.value })}
                placeholder="e.g. Rohan Sharma"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Work Email *
              </label>
              <input
                type="email"
                required
                value={form.sender_email}
                onChange={(e) => setForm({ ...form, sender_email: e.target.value })}
                placeholder="name@organization.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Service Type *
              </label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {showTechOptions ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Estimated Budget
                </label>
                <select
                  value={form.estimated_budget}
                  onChange={(e) => setForm({ ...form, estimated_budget: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Select budget range</option>
                  {BUDGET_OPTIONS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Organization / Institute
                </label>
                <input
                  type="text"
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  placeholder="Company, College, or Coaching Center"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Subject *
            </label>
            <input
              type="text"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Brief summary of your project or inquiry"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Project Scope &amp; Requirements *
            </label>
            <textarea
              required
              rows={3}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Share target timeline, feature requirements, or student/exam concurrency scale..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {showTechOptions && (
            <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.nda_required}
                onChange={(e) => setForm({ ...form, nda_required: e.target.checked })}
                className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Lock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                Require NDA &amp; 100% IP Transfer Agreement
              </span>
            </label>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-bold transition disabled:opacity-60 shadow-sm"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Submitting...' : 'Submit Service Request →'}
          </button>

          <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
            Instant submission confirmation • Zero phone exposure • 100% IP Transfer ready
          </p>
        </form>
      </div>
    </div>
  );
}
