import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  Terminal,
  UserCheck,
  X,
} from 'lucide-react';
import { authStorage } from '../lib/apiClient';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);
  const [session, setSession] = useState(() => authStorage.get());
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    const syncAuth = () => setSession(authStorage.get());
    window.addEventListener('engenears-auth-change', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('engenears-auth-change', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const handleLogout = () => {
    setPortalOpen(false);
    setMobileOpen(false);
    navigate('/', { replace: true });
    authStorage.clear();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-xs xl:text-sm font-medium transition-transform duration-150 whitespace-nowrap hover:scale-105 ${
      isActive
        ? 'bg-teal-500/15 text-teal-700 dark:text-teal-400 border border-teal-500/30'
        : 'text-slate-600 dark:text-slate-300 hover:bg-teal-600 hover:text-white dark:hover:bg-teal-500 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-lg bg-teal-500/15 border border-teal-500/40 flex items-center justify-center text-teal-600 dark:text-teal-400 group-hover:bg-teal-500/25 transition">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-wider text-[#0F172A] dark:text-white block leading-none">
                ENGE-NEARS
              </span>
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-teal-600 dark:text-teal-400 block mt-0.5">
                Tech &amp; EduTech v2.0
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/tech-services" className={navLinkClass}>
              Tech Solutions
            </NavLink>
            <NavLink to="/edu-services" className={navLinkClass}>
              Educational Services
            </NavLink>
            <NavLink to="/vacancies" className={navLinkClass}>
              Vacancies
            </NavLink>
            <a
              href="https://ayu-setu.web.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-lg text-xs xl:text-sm font-medium text-teal-700 dark:text-teal-300 hover:bg-teal-500/10 transition whitespace-nowrap"
            >
              AYU-SETU Portal
            </a>
          </nav>

          {/* Theme Switcher, Portals & Connect to Us CTA */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light and Dark Theme"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-teal-600 hover:text-white dark:hover:bg-teal-500 dark:hover:text-white border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all duration-200 hover:scale-105"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-700" />
                  <span>Dark</span>
                </>
              )}
            </button>

            {session?.user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setPortalOpen((prev) => !prev)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-[#131E33] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-teal-700 dark:text-teal-300 transition"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{session.user.role === 'candidate' ? 'Profile' : session.user.role.toUpperCase()}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {portalOpen && (
                  <div
                    onMouseLeave={() => setPortalOpen(false)}
                    className="absolute right-0 mt-2 w-52 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-700 shadow-2xl py-2 z-50"
                  >
                    <Link
                      to={
                        session.user.role === 'admin'
                          ? '/admin/dashboard'
                          : session.user.role === 'coadmin'
                            ? '/coadmin/dashboard'
                            : session.user.role === 'hr'
                              ? '/hr/dashboard'
                              : '/vacancies/dashboard'
                      }
                      onClick={() => setPortalOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-teal-500/10 hover:text-teal-700 dark:hover:text-teal-300"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>{session.user.role === 'candidate' ? 'Profile Dashboard' : 'Dashboard'}</span>
                    </Link>
                    <div className="my-1 border-t border-slate-200 dark:border-slate-800" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="group flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-[#131E33] hover:bg-teal-600 hover:text-white dark:hover:bg-teal-500 dark:hover:text-white border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-all duration-200 hover:scale-105"
              >
                <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 group-hover:text-white transition-colors" />
                <span>Login</span>
              </Link>
            )}

            <Link
              to="/contact"
              className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition shadow-sm whitespace-nowrap"
            >
              Connect to Us
            </Link>
            <NavLink
              to="/about"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-[#131E33] hover:bg-teal-600 hover:text-white dark:hover:bg-teal-500 dark:hover:text-white border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-all duration-200 hover:scale-105 whitespace-nowrap"
            >
              About
            </NavLink>
          </div>

          {/* Mobile Controls */}
          <div className="lg:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light and Dark Theme"
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="p-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-white dark:bg-[#070D19] border-t border-slate-200 dark:border-slate-800 px-4 py-4 space-y-2">
          <NavLink to="/" end onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5">
            Home
          </NavLink>
          <NavLink to="/tech-services" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5">
            Tech Solutions
          </NavLink>
          <NavLink to="/edu-services" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5">
            Educational Services
          </NavLink>
          <a
            href="https://ayu-setu.web.app/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm text-teal-700 dark:text-teal-400 hover:bg-slate-100 dark:hover:bg-white/5"
          >
            AYU-SETU Portal
          </a>
          <NavLink to="/vacancies" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5">
            Vacancies
          </NavLink>
          <Link to="/contact" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-bold text-white bg-teal-600 text-center">
            Connect to Us
          </Link>
          <NavLink to="/about" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5">
            About
          </NavLink>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-2 mt-2 space-y-1">
            <Link to="/vacancies/register" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-xs font-semibold text-teal-700 dark:text-teal-400">
              OTR Registration / Sign In
            </Link>
            <Link to="/vacancies/profile" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
              Complete Candidate Profile
            </Link>
            <Link to="/vacancies/dashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
              Candidate Dashboard
            </Link>
            <Link to="/hr/dashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
              HR Dashboard
            </Link>
            <Link to="/coadmin/dashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
              Co-Admin Dashboard
            </Link>
            <Link to="/admin/dashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
              Admin Dashboard
            </Link>
            {session?.user && (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400"
              >
                Sign Out ({session.user.email})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
