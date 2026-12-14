import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import TechServices from './pages/TechServices';
import EduServices from './pages/EduServices';
import ContactUs from './pages/ContactUs';
import About from './pages/About';
import VacancyList from './pages/vacancies/VacancyList';
import OTRRegister from './pages/vacancies/OTRRegister';
import CandidateProfile from './pages/vacancies/CandidateProfile';
import CandidateDash from './pages/vacancies/CandidateDash';
import HRDashboard from './dashboards/HRDashboard';
import CoAdminDashboard from './dashboards/CoAdminDashboard';
import AdminDashboard from './dashboards/AdminDashboard';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/tech-services" element={<TechServices />} />
        <Route path="/edu-services" element={<EduServices />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<OTRRegister />} />

        <Route path="/vacancies" element={<VacancyList />} />
        <Route path="/vacancies/register" element={<OTRRegister />} />
        <Route path="/vacancies/profile" element={<CandidateProfile />} />
        <Route path="/vacancies/dashboard" element={<CandidateDash />} />

        <Route path="/hr/dashboard" element={<HRDashboard />} />
        <Route path="/coadmin/dashboard" element={<CoAdminDashboard />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </motion.div>
  );
}

function AppShell() {
  const location = useLocation();
  const hideFooter = location.pathname === '/vacancies/profile';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] transition-colors">
      <Navbar />
      <main className="flex-1">
        <AnimatedRoutes />
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
