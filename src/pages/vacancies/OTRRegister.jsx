import React from 'react';
import { useSearchParams } from 'react-router-dom';
import ApplyGatewayPanel from '../../components/ApplyGatewayPanel';

export default function OTRRegister() {
  const [searchParams] = useSearchParams();
  const vacancyId = searchParams.get('vacancyId') || '';

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] min-h-[84vh] py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="bg-[#0F172A] dark:bg-[#070D19] text-white rounded-2xl border border-slate-800 p-6 shadow-lg">
          <span className="text-[11px] font-mono uppercase tracking-wider text-teal-400">
            Apply Gateway (/vacancies/register)
          </span>
          <h1 className="text-2xl font-extrabold mt-1">
            Candidate Sign In or One-Time Registration (OTR)
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Verify your email with a free 6-digit OTP to receive your permanent Candidate ID (ENG-CAND-2026-XXXXX) and proceed to Profile Completion.
          </p>
        </div>

        <ApplyGatewayPanel vacancyId={vacancyId} />
      </div>
    </div>
  );
}
