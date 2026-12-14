import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BookCheck,
  Calendar,
  CheckCircle2,
  FileText,
  Globe,
  GraduationCap,
  Sparkles,
  Users,
} from 'lucide-react';
import ServiceRequestForm from '../components/ServiceRequestForm';

const TABS = [
  { id: 'whitelabel', label: 'White-Label Test Platform', icon: Globe },
  { id: 'boards', label: 'Board Paper Sets', icon: FileText },
  { id: 'coaching', label: 'Coaching EdTech Suite', icon: Users },
];

function normalizeTab(param) {
  if (TABS.some((t) => t.id === param)) return param;
  return 'whitelabel';
}

export default function EduServices() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => normalizeTab(searchParams.get('tab')));
  const [inquiryCategory, setInquiryCategory] = useState('Educational Services');

  useEffect(() => {
    const normalized = normalizeTab(searchParams.get('tab'));
    if (searchParams.get('tab')) {
      setActiveTab(normalized);
    }
  }, [searchParams]);

  const handleTabSelect = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
    setInquiryCategory('Educational Services');
  };

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] transition-colors">
      {/* Header */}
      <section className="bg-white dark:bg-[#070D19] tech-grid-bg border-b border-slate-200 dark:border-slate-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-700 dark:text-teal-300 text-xs font-mono font-semibold">
              <GraduationCap className="w-3.5 h-3.5" />
              ENGE-NEARS Educational Services • B2B / Institutional Platform (/edu-services)
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white tracking-tight">
              Academic Infrastructure
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
              Unified infrastructure for technical, vocational, and institutional education frameworks. Switch between our three core academic platforms below.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {[
              { label: 'Total Connected Institutions', val: '142' },
              { label: 'Active Enrolled Students', val: '84,200+' },
              { label: 'Completed Assessments', val: '1.2M' },
              { label: 'Overall Progress', val: '78.4%' },
            ].map((stat) => (
              <div key={stat.label} className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#131E33] border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{stat.label}</p>
                <p className="text-xl font-extrabold text-[#0F172A] dark:text-white mt-0.5">{stat.val}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Four-Tab Interactive Switcher */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="bg-white dark:bg-[#131E33] p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabSelect(tab.id)}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-left text-xs sm:text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#0F172A] dark:bg-teal-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <tab.icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-300 dark:text-white' : 'text-teal-600 dark:text-teal-400'}`} />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1 */}
        {activeTab === 'whitelabel' && (
          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="bg-[#0F172A] dark:bg-[#070D19] px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">White-Label Online Test Platform</h2>
              <span className="px-3 py-1 rounded-full bg-teal-500/15 border border-teal-400/30 text-xs font-mono text-teal-300">
                Custom Domain &amp; Branding
              </span>
            </div>
            <div className="p-6 lg:p-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Custom Domain (exams.yourinstitute.com) & Institute Logo',
                'Automated Instant Scoring & Percentile Rank Analytics',
                'Anti-Cheating Controls (tab-switch lock, fullscreen enforcement)',
                'Detailed Subject-Wise & Question-Level Time Analysis',
              ].map((item) => (
                <div key={item} className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2 */}
        {activeTab === 'boards' && (
          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 lg:p-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { title: 'Curated Full-Length Paper Sets', desc: 'Exam-calibrated Class 10 & Class 12 mock paper bundles for CBSE and Maharashtra State Board.', tag: 'Blueprint Aligned' },
              { title: 'Step-by-Step Model Solutions', desc: 'Examiner-style marking rubrics, diagram checklists, and high-scoring answer presentation guides.', tag: 'Marking Rubrics' },
              { title: 'Chapter-Wise Expected Question Banks', desc: 'High-weightage topic banks, case-study questions, and assertion-reasoning drills.', tag: 'Chapter Banks' },
            ].map((card) => (
              <div key={card.title} className="p-5 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-2.5">
                <span className="inline-block px-2.5 py-0.5 rounded bg-teal-500/15 text-teal-700 dark:text-teal-300 text-[10px] font-mono font-semibold">
                  {card.tag}
                </span>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{card.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3 */}
        {activeTab === 'coaching' && (
          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 lg:p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: Users, title: 'Batch Management', desc: 'Organize cohorts, faculty assignments, and timetable publishing.' },
              { icon: BookCheck, title: 'Study Material Vault', desc: 'Structured PDF notes, DPP sheets, and chapter-wise resources.' },
              { icon: Calendar, title: 'Attendance Logs', desc: 'Daily digital attendance tracking with instant status visibility.' },
              { icon: Sparkles, title: 'Progress Tracking', desc: 'Longitudinal score trends, weak-topic alerts, and mentor notes.' },
            ].map((item) => (
              <div key={item.title} className="p-5 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="w-9 h-9 rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                  <item.icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">{item.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        )}

        {/* Shared ServiceRequestForm */}
        <div id="edu-inquiry-section">
          <ServiceRequestForm
            sourcePage="edu"
            defaultCategory={inquiryCategory}
            title="Connect to Us for Educational Services"
            subtitle="Direct institutional onboarding, white-label test portal setup, and board paper inquiries."
          />
        </div>
      </section>
    </div>
  );
}
