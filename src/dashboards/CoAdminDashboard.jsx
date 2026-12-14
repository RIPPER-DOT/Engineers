import React, { useCallback, useEffect, useState } from 'react';
import { Briefcase, Eye, MessageSquare, RefreshCw, Users } from 'lucide-react';
import StaffAuthGate from '../components/StaffAuthGate';
import {
  HRAuditTable,
  InquiriesPanel,
  OTRCandidatesTable,
  VacancyManagerPanel,
} from '../components/OperationsPanels';
import { apiRequest, subscribeApplicationSync } from '../lib/apiClient';

const TABS = [
  { id: 'vacancies', label: 'Vacancies & Rules', icon: Briefcase },
  { id: 'candidates', label: 'OTR Registrations', icon: Users },
  { id: 'audit', label: 'HR Audit & Comments', icon: Eye },
  { id: 'inquiries', label: 'Service Inquiries', icon: MessageSquare },
];

function CoAdminWorkspace({ session }) {
  const [activeTab, setActiveTab] = useState('vacancies');
  const [vacancies, setVacancies] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [applications, setApplications] = useState([]);
  const [inquiries, setInquiries] = useState([]);

  const loadAll = useCallback(async () => {
    try {
      const [v, c, a, i] = await Promise.all([
        apiRequest('/api/vacancies?includeClosed=true'),
        apiRequest('/api/coadmin/candidates'),
        apiRequest('/api/hr/applications'),
        apiRequest('/api/coadmin/inquiries'),
      ]);
      setVacancies(v.vacancies || []);
      setCandidates(c.candidates || []);
      setApplications(a.applications || []);
      setInquiries(i.inquiries || []);
    } catch {
      // handled gracefully
    }
  }, []);

  useEffect(() => {
    loadAll();
    return subscribeApplicationSync(loadAll);
  }, [loadAll]);

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] min-h-[84vh] py-8 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-[#0F172A] dark:bg-[#070D19] text-white rounded-2xl border border-slate-800 p-6 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase text-teal-400">
              Co-Admin Operational Oversight (/coadmin/dashboard)
            </span>
            <h1 className="text-2xl font-extrabold mt-0.5">
              Vacancy Rules, OTR Audit &amp; Inquiry Desk
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              Signed in as <strong>{session.user.email}</strong> ({session.user.role.toUpperCase()})
            </p>
          </div>
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold self-start md:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5 text-teal-400" />
            Sync Workspace
          </button>
        </div>

        <div className="bg-white dark:bg-[#131E33] p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-2 lg:grid-cols-4 gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition ${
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

        {activeTab === 'vacancies' && (
          <VacancyManagerPanel vacancies={vacancies} onRefresh={loadAll} allowDelete={false} />
        )}
        {activeTab === 'candidates' && <OTRCandidatesTable candidates={candidates} />}
        {activeTab === 'audit' && <HRAuditTable applications={applications} />}
        {activeTab === 'inquiries' && <InquiriesPanel inquiries={inquiries} onRefresh={loadAll} />}
      </div>
    </div>
  );
}

export default function CoAdminDashboard() {
  return (
    <StaffAuthGate allowedRoles={['coadmin', 'admin']} portalTitle="Co-Admin Operations Dashboard">
      {(session) => <CoAdminWorkspace session={session} />}
    </StaffAuthGate>
  );
}
