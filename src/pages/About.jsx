import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Code2, GraduationCap, ShieldCheck, ArrowRight } from 'lucide-react';

export default function About() {
  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] min-h-[82vh] transition-colors">
      <section className="bg-white dark:bg-[#070D19] tech-grid-bg border-b border-slate-200 dark:border-slate-800 py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-700 dark:text-teal-300 text-xs font-mono font-semibold">
            <Building2 className="w-3.5 h-3.5" />
            <span>About ENGE-NEARS Consultancy Services</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white tracking-tight">
            Engineering Technology &amp; Educational Infrastructure
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            ENGE-NEARS Consultancy Services empowers enterprise software clients and educational institutions through production-grade engineering with 100% IP transfer, high-concurrency CBT exam engines, and unified academic platforms.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3 shadow-sm">
            <Code2 className="w-6 h-6 text-teal-600 dark:text-teal-400" />
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">100% IP Ownership</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Full source code, database schemas, and deployment ownership transferred directly to clients with zero vendor lock-in.
            </p>
          </div>

          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3 shadow-sm">
            <GraduationCap className="w-6 h-6 text-teal-600 dark:text-teal-400" />
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">EdTech &amp; CBT Engines</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              White-label test platforms, board paper sets, coaching suites, and high-concurrency examination infrastructure.
            </p>
          </div>

          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3 shadow-sm">
            <ShieldCheck className="w-6 h-6 text-teal-600 dark:text-teal-400" />
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">Registered MSME</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              MSME Udyam: <span className="font-mono font-semibold">UDYAM-MH-03-0123456</span>
              <br />
              Shivni Rasulapur, Amravati, Maharashtra, India
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <p className="text-xs font-mono text-teal-600 dark:text-teal-400 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Ready to collaborate?
            </p>
            <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">
              Reach out for custom software or institutional solutions
            </h3>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs sm:text-sm font-bold transition shrink-0"
          >
            Connect to Us
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
