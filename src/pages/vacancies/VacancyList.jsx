import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  GraduationCap,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { apiRequest, authStorage, computeProfileCompletion } from '../../lib/apiClient';
import ApplyGatewayPanel from '../../components/ApplyGatewayPanel';

export default function VacancyList() {
  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [session, setSession] = useState(() => authStorage.get());
  const [gatewayVacancy, setGatewayVacancy] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const syncAuth = () => setSession(authStorage.get());
    window.addEventListener('engenears-auth-change', syncAuth);
    return () => window.removeEventListener('engenears-auth-change', syncAuth);
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest('/api/vacancies')
      .then((res) => {
        if (active) setVacancies(res.vacancies || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const departments = ['ALL', ...new Set(vacancies.map((v) => v.department).filter(Boolean))];
  const filtered = vacancies.filter((v) => {
    const matchesDept = deptFilter === 'ALL' || v.department === deptFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      v.title.toLowerCase().includes(q) ||
      v.department.toLowerCase().includes(q) ||
      v.location.toLowerCase().includes(q) ||
      (v.required_skills || []).some((s) => s.toLowerCase().includes(q));
    return matchesDept && matchesQuery;
  });

  const handleApplyRole = (vac) => {
    if (session?.user?.role === 'candidate') {
      const comp = computeProfileCompletion(session.profile);
      if (!comp.complete) {
        navigate(`/vacancies/profile?vacancyId=${vac.id}`);
      } else {
        navigate(`/vacancies/dashboard?vacancyId=${vac.id}`);
      }
      return;
    }
    setGatewayVacancy(vac);
  };

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] min-h-[84vh] transition-colors">
      <section className="bg-white dark:bg-[#070D19] tech-grid-bg border-b border-slate-200 dark:border-slate-800 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-700 dark:text-teal-300 text-xs font-mono font-semibold">
              <Briefcase className="w-3.5 h-3.5" />
              <span>Public Vacancy Board (/vacancies)</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white tracking-tight">
              Open Positions &amp; OTR Recruitment Portal
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Browse active openings publicly. Click <strong>Apply for Role</strong> to sign in or complete your One-Time Registration (OTR) with 6-digit email OTP verification and receive your permanent <code className="font-mono text-teal-600 dark:text-teal-400">ENG-CAND-2026-XXXXX</code> ID.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            {session?.user?.role === 'candidate' ? (
              <Link
                to="/vacancies/dashboard"
                className="px-5 py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-bold transition shadow-sm"
              >
                Candidate Dashboard →
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setGatewayVacancy({ id: '', title: 'General OTR Registration' })}
                className="px-5 py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-bold transition shadow-sm"
              >
                Login / New OTR Register →
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {/* Search & Filter */}
        <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, skill, or location..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setDeptFilter(dept)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                  deptFilter === dept
                    ? 'bg-[#0F172A] dark:bg-teal-600 text-white'
                    : 'bg-slate-100 dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        {/* Public Vacancy Cards */}
        {loading ? (
          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center text-sm text-slate-500">
            Loading active vacancies...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-2">
            <p className="text-base font-bold text-[#0F172A] dark:text-white">No matching open vacancies</p>
            <p className="text-xs text-slate-500">Try clearing your search or department filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map((vac) => (
              <div
                key={vac.id}
                className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="bg-[#0F172A] dark:bg-[#070D19] px-6 py-4 border-b border-slate-800 flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-mono text-teal-400 uppercase">
                        {vac.department}
                      </span>
                      <h2 className="text-lg font-bold text-white mt-0.5">{vac.title}</h2>
                    </div>
                    {vac.package_ctc && (
                      <span className="px-2.5 py-1 rounded-md bg-teal-500/15 border border-teal-400/30 text-[11px] font-mono text-teal-300 shrink-0">
                        {vac.package_ctc}
                      </span>
                    )}
                  </div>

                  <div className="p-6 space-y-4">
                    <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                        {vac.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                        Education: <strong>{vac.min_education_level || 'Graduate'}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                        Min Exp: <strong>{vac.min_experience} yrs</strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                        Deadline: <strong className="font-mono">{vac.deadline}</strong>
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{vac.description}</p>

                    {vac.eligibility_criteria && (
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                        <strong className="text-[#0F172A] dark:text-white">Eligibility Criteria: </strong>
                        {vac.eligibility_criteria}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                        Mandatory ({vac.skill_match_mode || 'ANY'}):
                      </span>
                      {(vac.required_skills || []).map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 text-teal-800 dark:text-teal-300 text-[11px] font-mono"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 dark:bg-[#0B1120] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    OTR &amp; 1 MB PDF Resume Required
                  </span>
                  <button
                    type="button"
                    onClick={() => handleApplyRole(vac)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition"
                  >
                    Apply for Role
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Dual-Option Apply Gateway Modal */}
      {gatewayVacancy && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0B1120] rounded-2xl border border-slate-200 dark:border-slate-700 max-w-5xl w-full shadow-2xl overflow-hidden my-8">
            <div className="bg-[#0F172A] dark:bg-[#070D19] px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono text-teal-400 uppercase">
                  Apply Gateway • Login or One-Time Registration (OTR)
                </span>
                <h2 className="text-base font-bold text-white">{gatewayVacancy.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setGatewayVacancy(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                aria-label="Close Apply Gateway"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 max-h-[82vh] overflow-y-auto">
              <ApplyGatewayPanel
                vacancyId={gatewayVacancy.id}
                onClose={() => setGatewayVacancy(null)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
