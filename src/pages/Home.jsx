import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Cpu,
  Lock,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';

export default function Home() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] transition-colors">
      {/* Step 2.1 — Animated Technical Hero Section */}
      <section className="relative overflow-hidden bg-white dark:bg-[#0B1120] tech-grid-bg border-b border-slate-200 dark:border-slate-800">
        {/* Interactive SVG Circuit-Pulse Background */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none opacity-35 dark:opacity-25"
          viewBox="0 0 1200 500"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <motion.path
            d="M0 140 H260 L320 200 H680 L740 120 H1200"
            stroke="#14B8A6"
            strokeWidth="1.5"
            strokeDasharray="8 8"
            initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.3 }}
            animate={prefersReducedMotion ? false : { pathLength: 1, opacity: [0.3, 0.85, 0.3] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M0 360 H340 L400 300 H840 L900 380 H1200"
            stroke="#0D9488"
            strokeWidth="1.5"
            initial={prefersReducedMotion ? false : { pathLength: 0.2, opacity: 0.2 }}
            animate={prefersReducedMotion ? false : { pathLength: 1, opacity: [0.2, 0.7, 0.2] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          />
          {[
            { cx: 260, cy: 140 },
            { cx: 680, cy: 200 },
            { cx: 400, cy: 300 },
            { cx: 900, cy: 380 },
          ].map((node, i) => (
            <motion.circle
              key={i}
              cx={node.cx}
              cy={node.cy}
              r="5"
              fill="#14B8A6"
              animate={prefersReducedMotion ? false : { scale: [1, 1.6, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2.5 + i * 0.4, repeat: Infinity }}
            />
          ))}
        </svg>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 relative z-10 text-center space-y-6">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-700 dark:text-teal-300 text-xs font-mono font-semibold"
          >
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
            <span>ENGE-NEARS v2.0 • Production Software &amp; EdTech Frameworks</span>
          </motion.div>

          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0F172A] dark:text-white leading-[1.1]"
          >
            ENGINEERING THE FUTURE OF <br className="hidden sm:block" />
            <span className="text-teal-600 dark:text-teal-400">TECHNOLOGY &amp; EDUCATION</span>
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed"
          >
            <strong>About ENGE-NEARS:</strong> We empower enterprise software clients and educational institutions through state-of-the-art technical engineering with 100% IP transfer, high-concurrency CBT exam engines, and the AYU-SETU academic bridge.
          </motion.p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-bold transition shadow-lg shadow-teal-600/20"
            >
              <MessageSquare className="w-4 h-4" />
              Connect to Us
            </Link>
            <a
              href="#gateways"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-100 dark:bg-[#131E33] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[#0F172A] dark:text-white text-sm font-semibold transition"
            >
              Explore Services
              <ArrowRight className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            </a>
          </div>
        </div>
      </section>

      {/* Step 2.2 — Dual-Audience Gateway Cards */}
      <section id="gateways" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* (A) Tech Solutions Gateway */}
          <motion.div
            whileHover={prefersReducedMotion ? undefined : { y: -3 }}
            className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-teal-500/60 shadow-sm hover:shadow-xl transition-all p-8 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-600 dark:text-teal-400">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#0F172A] dark:text-white">Tech Solutions</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Enterprise Software &amp; Core Architecture</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-[11px] font-mono font-semibold text-teal-700 dark:text-teal-300">
                  100% IP Ownership Guaranteed
                </span>
              </div>

              <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-200 pt-2">
                {[
                  'Gym Management Web & App (IoT/Barcode Sync, Billing, Trainer Portal)',
                  'Multi-Vendor CBT Exam Engine (TCS, Eduquity, EdCIL, IBPS patterns)',
                  'ClinicScribe AI — OPD Management for Indian Clinics',
                  'E-Commerce Platforms (Headless Storefront, Checkout, Mobile Sync)',
                  'Custom Software Development with Full Source Code & License Transfer',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <Link
                to="/tech-services"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F172A] dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-500 text-white text-sm font-bold transition"
              >
                Start Your Project →
              </Link>
              <Link to="/contact" className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline">
                Connect to Us
              </Link>
            </div>
          </motion.div>

          {/* (B) Educational Services Gateway */}
          <motion.div
            whileHover={prefersReducedMotion ? undefined : { y: -3 }}
            className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-teal-500/60 shadow-sm hover:shadow-xl transition-all p-8 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-600 dark:text-teal-400">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#0F172A] dark:text-white">Educational Services</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Institutional Learning &amp; Assessment</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-[11px] font-mono font-semibold text-teal-700 dark:text-teal-300">
                  AYU-SETU Framework
                </span>
              </div>

              <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-200 pt-2">
                {[
                  'White-Label Test Platform (Custom Domain, Automated Scoring, Anti-Cheat)',
                  'Board Paper Sets & Expected Papers (CBSE & State Board Rubrics)',
                  'Coaching EdTech Suite (Batches, Attendance, Study Vault, Analytics)',
                  'AYU-SETU Portal Integration (Student-Faculty Bridge & Certifications)',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <Link
                to="/edu-services"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-bold transition"
              >
                Explore EduTech →
              </Link>
              <a
                href="https://ayu-setu.web.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
              >
                Open AYU-SETU Portal
              </a>
            </div>
          </motion.div>
        </div>

        {/* Step 2.3 — Technical Assurance Strip */}
        <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 px-6 py-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Lock, text: '100% IP Ownership Transfer' },
            { icon: ShieldCheck, text: 'Zero Vendor Lock-In' },
            { icon: Zap, text: 'High-Concurrency Architecture' },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <item.icon className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
              <span>{item.text}</span>
            </div>
          ))}
          <Link
            to="/contact"
            className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline"
          >
            <MessageSquare className="w-4 h-4 shrink-0" />
            <span>Connect to Us via Secure Inquiry →</span>
          </Link>
        </div>

        {/* Recruitment & OTR Strip */}
        <div className="bg-[#0F172A] dark:bg-[#070D19] text-white rounded-2xl border border-slate-800 p-7 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-teal-400">
              <Award className="w-3.5 h-3.5" />
              Vacancy &amp; One-Time Registration (OTR) Portal
            </span>
            <h3 className="text-xl font-bold">Join ENGE-NEARS Engineering &amp; EdTech Teams</h3>
            <p className="text-xs text-slate-300 max-w-2xl">
              Register once with 6-digit email OTP verification, complete your locked OTR profile &amp; 1 MB PDF resume, and track interviews in real time.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 shrink-0">
            <Link
              to="/vacancies"
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition"
            >
              Browse Vacancies →
            </Link>
            <Link
              to="/contact"
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-semibold transition"
            >
              Connect to Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
