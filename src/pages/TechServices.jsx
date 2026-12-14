import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Cpu,
  Dumbbell,
  FileCode2,
  Lock,
  MonitorCheck,
  ShoppingBag,
  Stethoscope,
} from 'lucide-react';
import ServiceRequestForm from '../components/ServiceRequestForm';

const TECH_MODULES = [
  {
    id: 'gym',
    icon: Dumbbell,
    tags: ['MULTI-TENANT ARCHITECTURE', 'REAL-TIME IOT SYNC'],
    title: 'Gym Management Web & App',
    summary:
      'Biometric/QR access, real-time member lifecycle, automated recurring billing & POS, trainer portals, and cross-platform React Native + Web apps.',
    stack: 'React • Node.js • WebSockets • PostgreSQL',
  },
  {
    id: 'cbt',
    icon: MonitorCheck,
    tags: ['HIGH-CONCURRENCY (100K+)', 'PROCTORING & ANTI-CHEAT'],
    title: 'Multi-Vendor Exam & Test Platforms',
    summary:
      'Scalable CBT engines modeled after TCS, Eduquity, EdCIL, and IBPS patterns with multi-vendor dashboards, automated scoring, and resilient state sync.',
    stack: 'React • PostgreSQL • Redis • WebRTC',
  },
  {
    id: 'clinicscribe',
    icon: Stethoscope,
    tags: ['HEALTHCARE AI', 'OPD MANAGEMENT'],
    title: 'ClinicScribe AI — OPD Management for Indian Clinics',
    summary:
      'AI-powered OPD workflow, digital prescriptions, patient queue management, and clinical record automation tailored for Indian clinics.',
    stack: 'React • Firebase • AI Scribe • Cloud Sync',
    url: 'https://clinic-management-b9a0f.web.app/',
  },
  {
    id: 'ecom',
    icon: ShoppingBag,
    tags: ['EVENT-DRIVEN HEADLESS', 'SERVERLESS CHECKOUT'],
    title: 'E-Commerce Web & Mobile Apps',
    summary:
      'Multi-vendor inventory, sub-second edge checkout, catalog filters, order tracking, and synchronized iOS & Android mobile storefronts.',
    stack: 'Next.js / React • Node.js • Microservices • Stripe',
  },
  {
    id: 'custom-ip',
    icon: FileCode2,
    tags: ['BESPOKE ENTERPRISE ARCHITECTURE'],
    badge: '100% IP TRANSFER',
    title: 'Custom Client Solutions',
    summary:
      'Tailored core platforms and legacy modernization with full license, copyright, source code, and intellectual property (IP) ownership transferred upon delivery.',
    stack: 'Cloud Native • Python • React • Complete Handover',
    highlight: true,
  },
];

export default function TechServices() {
  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] transition-colors">
      {/* Header */}
      <section className="bg-white dark:bg-[#070D19] tech-grid-bg border-b border-slate-200 dark:border-slate-800 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-700 dark:text-teal-300 text-xs font-mono font-semibold">
            <Cpu className="w-3.5 h-3.5" />
            ENGINEERING &amp; ARCHITECTURE (/tech-services)
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white tracking-tight">
            Technical Services &amp; Enterprise Architecture
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Production-grade software engineering, scalable cloud infrastructure, and dedicated full-cycle delivery with 100% IP transfer.
          </p>
        </div>
      </section>

      {/* Services Grid + Integrated ServiceRequestForm Below */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {/* Row 1: First 3 Services, Row 2: Next 2 Services */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
            {TECH_MODULES.map((mod, idx) => (
              <div
                key={mod.id}
                className={`${idx < 3 ? 'md:col-span-2' : 'md:col-span-3'} rounded-2xl border p-6 flex flex-col justify-between space-y-4 transition ${
                  mod.highlight
                    ? 'bg-white dark:bg-[#131E33] text-[#0F172A] dark:text-white border-teal-500/60 shadow-lg'
                    : 'bg-white dark:bg-[#131E33] text-[#0F172A] dark:text-white border-slate-200 dark:border-slate-800 shadow-sm'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-500 dark:text-teal-400 shrink-0">
                      <mod.icon className="w-5 h-5" />
                    </div>
                    {mod.badge && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-500/20 border border-teal-400/40 text-[10px] font-mono font-bold text-teal-300">
                        <CheckCircle2 className="w-3 h-3" />
                        {mod.badge}
                      </span>
                    )}
                  </div>

                  <h2 className="text-base font-bold">{mod.title}</h2>

                  <div className="flex flex-wrap gap-1.5">
                    {mod.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                          mod.highlight
                            ? 'bg-slate-800 text-teal-300 border border-slate-700'
                            : 'bg-slate-100 dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {mod.summary}
                  </p>
                </div>

                <div className="pt-3 border-t text-[11px] font-mono flex items-center justify-between gap-2 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <span>{mod.stack}</span>
                  {mod.url && (
                    <a
                      href={mod.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-teal-600 dark:text-teal-400 underline hover:text-teal-500 shrink-0"
                    >
                      Open Live App →
                    </a>
                  )}
                </div>
              </div>
            ))}

            <div className="md:col-span-6 bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0" />
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Need a formal NDA or custom architecture review before scoping?
                </p>
              </div>
              <Link
                to="/contact"
                className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-[#0B1120] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-white shrink-0 text-center"
              >
                Connect to Us →
              </Link>
            </div>
          </div>

        {/* Bottom Panel: Integrated ServiceRequestForm */}
        <div className="max-w-4xl mx-auto" id="tech-inquiry">
          <ServiceRequestForm
            sourcePage="tech"
            defaultCategory="Custom IP Software"
            showTechOptions={true}
            title="Start Your Technical Project"
            subtitle="Request Technical Consultation • 100% IP Transfer Ready"
          />
        </div>
      </section>
    </div>
  );
}
