import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, BookOpen, CheckCircle2, Lock, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import ServiceRequestForm from '../components/ServiceRequestForm';

export default function ContactUs() {
  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] min-h-[82vh] transition-colors">
      <section className="bg-white dark:bg-[#070D19] tech-grid-bg border-b border-slate-200 dark:border-slate-800 py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-700 dark:text-teal-300 text-xs font-mono font-semibold">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Centralized Messaging Portal (/contact)</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white tracking-tight">
            Connect to Us
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            Have a technical inquiry, custom IP software proposal, or institutional AYU-SETU request? Send us a direct message below—zero phone numbers, instant ticket confirmation.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <ServiceRequestForm
            sourcePage="contact"
            defaultCategory="Tech Solutions"
            title="Send a Message"
            subtitle="Expected response via verified email • Instant submission receipt"
          />
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
              Engineering &amp; Support Routing
            </h2>

            <div className="space-y-1">
              <p className="text-xs font-bold text-teal-700 dark:text-teal-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Direct Ticket Routing
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                All submissions automatically route to <code className="font-mono">service_inquiries</code> for Co-Admin &amp; Solutions review.
              </p>
            </div>

            <div className="flex items-start gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <BookOpen className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#0F172A] dark:text-white">Architecture &amp; Docs</p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">SRS-ENGENEARS-2026-V2</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Activity className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#0F172A] dark:text-white">System Status</p>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-mono">All Portals Operational</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#0F172A] dark:text-white">Official Email</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 break-all">
                  engenearscouncellingservices@gmail.com
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#0F172A] dark:text-white">Phone</p>
                <a
                  href="tel:8379047317"
                  className="text-xs text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 transition"
                >
                  8379047317
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#0F172A] dark:text-white">Operations Base</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Shivni Rasulapur, Amravati, Maharashtra, India
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Staff & Operations Portals at Bottom */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#0F172A] dark:text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                Staff &amp; Operations Portals
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Authorized access for HR, Co-Admin, and Admin operations.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              to="/hr/dashboard"
              className="group p-4 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 hover:border-teal-500/50 transition flex items-center justify-between"
            >
              <div>
                <p className="text-sm font-bold text-[#0F172A] dark:text-white">HR Portal</p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Recruitment &amp; OTR</p>
              </div>
              <ArrowRight className="w-4 h-4 text-teal-600 dark:text-teal-400 group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              to="/coadmin/dashboard"
              className="group p-4 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 hover:border-teal-500/50 transition flex items-center justify-between"
            >
              <div>
                <p className="text-sm font-bold text-[#0F172A] dark:text-white">Co-Admin Portal</p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Inquiries &amp; Operations</p>
              </div>
              <ArrowRight className="w-4 h-4 text-teal-600 dark:text-teal-400 group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              to="/admin/dashboard"
              className="group p-4 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 hover:border-teal-500/50 transition flex items-center justify-between"
            >
              <div>
                <p className="text-sm font-bold text-[#0F172A] dark:text-white">Admin Portal</p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Full System Control</p>
              </div>
              <ArrowRight className="w-4 h-4 text-teal-600 dark:text-teal-400 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
