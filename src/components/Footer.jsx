import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Phone, ShieldCheck, Sparkles, Terminal } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-[#070D19] text-slate-600 dark:text-slate-300 border-t border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Structured 4-Column Architectural Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Column 1: Brand & Dual-Mission Summary */}
          <div className="lg:col-span-4 space-y-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-500/15 border border-teal-500/40 flex items-center justify-center text-teal-600 dark:text-teal-400">
                <Terminal className="w-4 h-4" />
              </div>
              <span className="text-sm font-extrabold tracking-wider text-[#0F172A] dark:text-white">
                ENGE-NEARS
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Dual-mission software engineering and educational technology enterprise delivering 100% IP-transferred solutions, CBT exam engines, and transparent OTR recruitment.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-teal-700 dark:text-teal-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>MSME: UDYAM-MH-03-0123456</span>
            </div>
          </div>

          {/* Column 2: Platform Navigation Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
              Platform Navigation
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li><Link to="/" className="hover:text-teal-600 dark:hover:text-teal-400 transition">Home</Link></li>
              <li><Link to="/tech-services" className="hover:text-teal-600 dark:hover:text-teal-400 transition">Tech Solutions</Link></li>
              <li><Link to="/edu-services" className="hover:text-teal-600 dark:hover:text-teal-400 transition">Educational Services</Link></li>
              <li><Link to="/vacancies" className="hover:text-teal-600 dark:hover:text-teal-400 transition">Vacancies &amp; OTR Portal</Link></li>
              <li><Link to="/about" className="hover:text-teal-600 dark:hover:text-teal-400 transition">About</Link></li>
              <li><Link to="/contact" className="hover:text-teal-600 dark:hover:text-teal-400 transition font-semibold">Connect to Us</Link></li>
            </ul>
          </div>

          {/* Column 3: Featured Social Initiative — AYU-SETU Portal */}
          <div className="lg:col-span-3 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
                AYU-SETU Portal
              </h4>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/30 text-[10px] font-mono font-semibold text-teal-700 dark:text-teal-300">
                <Sparkles className="w-2.5 h-2.5" />
                Active Initiative
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Academic-faculty bridge for digital module tracking, institutional onboarding, and certification assessments.
            </p>
            <a
              href="https://ayu-setu.web.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline"
            >
              Open AYU-SETU Portal <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Column 4: Secure Messaging */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
              Secure Messaging
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                <span className="break-all">engenearscouncellingservices@gmail.com</span>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                <a href="tel:8379047317" className="hover:text-teal-600 dark:hover:text-teal-400 transition">
                  8379047317
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                <span>Shivni Rasulapur, Amravati, Maharashtra, India</span>
              </li>
              <li className="pt-1">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition shadow-sm"
                >
                  Connect to Us →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} ENGE-NEARS Consultancy Services. All rights reserved.</p>
          <p className="font-mono">
            Privacy Policy: Zero Public Telephone Exposure • Centralized /contact Messaging Only
          </p>
        </div>
      </div>
    </footer>
  );
}
