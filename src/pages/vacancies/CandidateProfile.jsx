import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  FileText,
  GraduationCap,
  Lock,
  MapPin,
  Save,
  Upload,
  User,
} from 'lucide-react';
import {
  apiRequest,
  authStorage,
  computeProfileCompletion,
  MAX_RESUME_BYTES,
  uploadCandidatePhoto,
  uploadResumePdf,
  validatePhotoFile,
  validateResumeFile,
} from '../../lib/apiClient';

const emptyAddr = { houseNo: '', street: '', city: '', state: '', pinCode: '' };
const emptyEdu = {
  tenth: { board: '', institution: '', passingYear: '', score: '', backlogs: 0 },
  twelfth: { board: '', institution: '', passingYear: '', score: '', backlogs: 0 },
  graduation: { degree: '', institution: '', passingYear: '', score: '', backlogs: 0 },
  postGraduation: { degree: '', institution: '', passingYear: '', score: '', backlogs: 0 },
};

export default function CandidateProfile() {
  const [searchParams] = useSearchParams();
  const vacancyId = searchParams.get('vacancyId') || '';
  const navigate = useNavigate();

  const [session, setSession] = useState(() => authStorage.get());
  const [profile, setProfile] = useState(session?.profile || null);
  const [vacancies, setVacancies] = useState([]);

  const [presentAddress, setPresentAddress] = useState(emptyAddr);
  const [permanentAddress, setPermanentAddress] = useState(emptyAddr);
  const [sameAsPresent, setSameAsPresent] = useState(false);
  const [educationJson, setEducationJson] = useState(emptyEdu);
  const [activeBacklogs, setActiveBacklogs] = useState(0);
  const [skills, setSkills] = useState('');
  const [secondarySkills, setSecondarySkills] = useState('');
  const [experienceYrs, setExperienceYrs] = useState(0);
  const [experienceSummary, setExperienceSummary] = useState('');
  const [portfolioLinks, setPortfolioLinks] = useState('');

  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [resumeBusy, setResumeBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const hydratedRef = useRef(false);

  const hydrateFromProfile = useCallback((p) => {
    if (!p) return;
    setPresentAddress({ ...emptyAddr, ...(p.present_address || {}) });
    setPermanentAddress({ ...emptyAddr, ...(p.permanent_address || {}) });
    setSameAsPresent(Boolean(p.same_as_present));
    setEducationJson({
      tenth: { ...emptyEdu.tenth, ...(p.education_json?.tenth || {}) },
      twelfth: { ...emptyEdu.twelfth, ...(p.education_json?.twelfth || {}) },
      graduation: { ...emptyEdu.graduation, ...(p.education_json?.graduation || {}) },
      postGraduation: { ...emptyEdu.postGraduation, ...(p.education_json?.postGraduation || {}) },
    });
    setActiveBacklogs(p.active_backlogs ?? 0);
    setSkills(Array.isArray(p.skills) ? p.skills.join(', ') : (p.skills || ''));
    setSecondarySkills(Array.isArray(p.secondary_skills) ? p.secondary_skills.join(', ') : (p.secondary_skills || ''));
    setExperienceYrs(p.experience_yrs ?? 0);
    setExperienceSummary(p.experience_summary || '');
    setPortfolioLinks(p.portfolio_links || '');
  }, []);

  useEffect(() => {
    const syncAuth = () => setSession(authStorage.get());
    window.addEventListener('engenears-auth-change', syncAuth);
    return () => window.removeEventListener('engenears-auth-change', syncAuth);
  }, []);

  useEffect(() => {
    if (session?.user?.role !== 'candidate') return;
    Promise.all([apiRequest('/api/otr/profile'), apiRequest('/api/vacancies')])
      .then(([profRes, vacRes]) => {
        setProfile(profRes.profile);
        setVacancies(vacRes.vacancies || []);
        if (!hydratedRef.current) {
          hydrateFromProfile(profRes.profile);
          hydratedRef.current = true;
        }
      })
      .catch((err) => {
        if (err.status === 401 || err.status === 403) authStorage.clear();
        else setError(err.message);
      });
  }, [session?.user?.role, hydrateFromProfile]);

  if (!session?.user || session.user.role !== 'candidate') {
    return (
      <div className="min-h-[75vh] bg-[#F8FAFC] dark:bg-[#0B1120] flex items-center justify-center px-4 py-14">
        <div className="max-w-md w-full bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4">
          <Lock className="w-10 h-10 text-teal-600 dark:text-teal-400 mx-auto" />
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-white">Candidate Sign-In Required</h1>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Complete One-Time Registration (OTR) or sign in to access your Profile Completion workspace.
          </p>
          <Link
            to="/vacancies/register"
            className="inline-block px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold"
          >
            Go to OTR / Sign In →
          </Link>
        </div>
      </div>
    );
  }

  const handleSameAsPresentToggle = (checked) => {
    setSameAsPresent(checked);
    if (checked) {
      setPermanentAddress({ ...presentAddress });
    }
  };

  const updatePresent = (field, val) => {
    const next = { ...presentAddress, [field]: val };
    setPresentAddress(next);
    if (sameAsPresent) setPermanentAddress(next);
  };

  const updateEduRow = (level, field, val) => {
    setEducationJson((prev) => ({
      ...prev,
      [level]: { ...prev[level], [field]: val },
    }));
  };

  const addSuggestedSkill = (skill) => {
    const existing = skills.split(',').map((s) => s.trim()).filter(Boolean);
    if (!existing.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      setSkills([...existing, skill].join(', '));
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setToast('');
    const check = validatePhotoFile(file);
    if (!check.valid) {
      setError(check.error);
      e.target.value = '';
      return;
    }
    setPhotoBusy(true);
    try {
      const res = await uploadCandidatePhoto(file);
      setProfile(res.profile);
      const curr = authStorage.get();
      if (curr) authStorage.set({ ...curr, profile: res.profile });
      setToast('Profile photo updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setPhotoBusy(false);
      e.target.value = '';
    }
  };

  const handleResumeChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setToast('');
    const check = validateResumeFile(file);
    if (!check.valid) {
      setError(check.error);
      e.target.value = '';
      return;
    }
    setResumeBusy(true);
    try {
      const res = await uploadResumePdf(file);
      setProfile(res.profile);
      const curr = authStorage.get();
      if (curr) authStorage.set({ ...curr, profile: res.profile });
      setToast(`1 MB PDF Resume verified (${(file.size / 1024).toFixed(1)} KB).`);
    } catch (err) {
      setError(err.message);
    } finally {
      setResumeBusy(false);
      e.target.value = '';
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setToast('');
    try {
      const res = await apiRequest('/api/otr/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          present_address: presentAddress,
          permanent_address: sameAsPresent ? presentAddress : permanentAddress,
          same_as_present: sameAsPresent,
          education_json: educationJson,
          active_backlogs: Number(activeBacklogs || 0),
          skills,
          secondary_skills: secondarySkills,
          experience_yrs: Number(experienceYrs || 0),
          experience_summary: experienceSummary,
          portfolio_links: portfolioLinks,
        }),
      });
      setProfile(res.profile);
      const curr = authStorage.get();
      if (curr) authStorage.set({ ...curr, profile: res.profile });
      setToast('Profile saved & candidate eligibility dynamically recalculated.');
    } catch (err) {
      setError(err.message || 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  const comp = computeProfileCompletion(profile);

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] min-h-[85vh] py-8 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="bg-[#0F172A] dark:bg-[#070D19] text-white rounded-2xl border border-slate-800 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-300 font-mono text-xs font-bold">
                PERMANENT ID: {profile?.candidate_id}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-800 text-xs font-mono text-slate-300">
                Profile: {comp.percent}% Complete
              </span>
            </div>
            <h1 className="text-2xl font-extrabold">Mandatory Candidate Profile Completion</h1>
            <p className="text-xs text-slate-300">
              Complete Address, Educational Qualifications, Skills, and 1.00 MB PDF Resume to unlock eligible openings.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate(vacancyId ? `/vacancies/dashboard?vacancyId=${vacancyId}` : '/vacancies/dashboard')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition shrink-0"
          >
            View Eligible Vacancies
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {toast && (
          <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/30 text-xs font-semibold text-teal-800 dark:text-teal-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-6">
          {/* 1. Candidate Information (Locked OTR) & Photo */}
          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
                <User className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                1. Candidate Information &amp; Photo (OTR Core Locked)
              </h2>
              <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <Lock className="w-3 h-3" /> Immutable Core
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Photo Upload */}
              <div className="lg:col-span-3 flex flex-col items-center gap-2.5 p-4 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-800 border-2 border-teal-500/40 flex items-center justify-center">
                  {profile?.photo_url ? (
                    <img src={profile.photo_url} alt={profile.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-slate-400" />
                  )}
                </div>
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#131E33] border border-slate-300 dark:border-slate-700 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:border-teal-500">
                  <Camera className="w-3.5 h-3.5" />
                  <span>{photoBusy ? 'Uploading...' : 'Change Photo'}</span>
                  <input type="file" accept="image/jpeg,image/png" onChange={handlePhotoChange} className="hidden" />
                </label>
                <span className="text-[10px] text-slate-500 font-mono">Max 2 MB, JPG/PNG</span>
              </div>

              {/* 4 Locked OTR Core Fields */}
              <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: 'Full Name (OTR Locked)', val: profile?.full_name || '' },
                  { label: 'Date of Birth (OTR Locked)', val: profile?.dob || '' },
                  { label: 'Mobile Number (OTR Locked)', val: profile?.mobile_number || '—' },
                  { label: 'Verified Email Address (OTR Locked)', val: profile?.verified_email || '' },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1 flex items-center justify-between">
                      <span>{f.label}</span>
                      <Lock className="w-3 h-3 text-amber-500" />
                    </label>
                    <input
                      type="text"
                      disabled
                      readOnly
                      value={f.val}
                      className="w-full px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-not-allowed"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 2. Communication & Residential Address */}
          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              2. Communication &amp; Residential Address
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Present Address */}
              <div className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-bold text-[#0F172A] dark:text-white">Present Address *</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    placeholder="House No / Apt"
                    value={presentAddress.houseNo}
                    onChange={(e) => updatePresent('houseNo', e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Street / Area"
                    value={presentAddress.street}
                    onChange={(e) => updatePresent('street', e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="City *"
                    value={presentAddress.city}
                    onChange={(e) => updatePresent('city', e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="State *"
                    value={presentAddress.state}
                    onChange={(e) => updatePresent('state', e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="PIN Code *"
                    value={presentAddress.pinCode}
                    onChange={(e) => updatePresent('pinCode', e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs sm:col-span-2"
                  />
                </div>
              </div>

              {/* Permanent Address */}
              <div className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#0F172A] dark:text-white">Permanent Address *</p>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-teal-700 dark:text-teal-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sameAsPresent}
                      onChange={(e) => handleSameAsPresentToggle(e.target.checked)}
                      className="rounded border-slate-300 text-teal-600"
                    />
                    Same as Present Address
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    disabled={sameAsPresent}
                    placeholder="House No / At Post"
                    value={permanentAddress.houseNo}
                    onChange={(e) => setPermanentAddress({ ...permanentAddress, houseNo: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs disabled:opacity-60"
                  />
                  <input
                    type="text"
                    required
                    disabled={sameAsPresent}
                    placeholder="Street / Taluka"
                    value={permanentAddress.street}
                    onChange={(e) => setPermanentAddress({ ...permanentAddress, street: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs disabled:opacity-60"
                  />
                  <input
                    type="text"
                    required
                    disabled={sameAsPresent}
                    placeholder="City / District *"
                    value={permanentAddress.city}
                    onChange={(e) => setPermanentAddress({ ...permanentAddress, city: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs disabled:opacity-60"
                  />
                  <input
                    type="text"
                    required
                    disabled={sameAsPresent}
                    placeholder="State *"
                    value={permanentAddress.state}
                    onChange={(e) => setPermanentAddress({ ...permanentAddress, state: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs disabled:opacity-60"
                  />
                  <input
                    type="text"
                    required
                    disabled={sameAsPresent}
                    placeholder="PIN Code *"
                    value={permanentAddress.pinCode}
                    onChange={(e) => setPermanentAddress({ ...permanentAddress, pinCode: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs sm:col-span-2 disabled:opacity-60"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3. Educational Qualifications */}
          <div className="bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-white flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <GraduationCap className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              3. Educational Qualifications (Used by Automated Eligibility Gatekeeper)
            </h2>

            <div className="space-y-3">
              {[
                { key: 'tenth', label: '10th / Secondary *', req: true, isDegree: false },
                { key: 'twelfth', label: '12th / Higher Secondary *', req: true, isDegree: false },
                { key: 'graduation', label: 'Graduation Degree *', req: true, isDegree: true },
                { key: 'postGraduation', label: 'Post-Graduation (Optional / Required for PG Roles)', req: false, isDegree: true },
              ].map((row) => (
                <div key={row.key} className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-center">
                  <span className="text-xs font-bold text-[#0F172A] dark:text-white">{row.label}</span>
                  <input
                    type="text"
                    required={row.req}
                    placeholder={row.isDegree ? 'Degree (e.g. B.Tech CSE)' : 'Board (e.g. CBSE / State)'}
                    value={row.isDegree ? educationJson[row.key].degree : educationJson[row.key].board}
                    onChange={(e) => updateEduRow(row.key, row.isDegree ? 'degree' : 'board', e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs"
                  />
                  <input
                    type="text"
                    required={row.req}
                    placeholder="Institution / University"
                    value={educationJson[row.key].institution}
                    onChange={(e) => updateEduRow(row.key, 'institution', e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs"
                  />
                  <input
                    type="text"
                    required={row.req}
                    placeholder="Passing Year"
                    value={educationJson[row.key].passingYear}
                    onChange={(e) => updateEduRow(row.key, 'passingYear', e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs"
                  />
                  <input
                    type="text"
                    required={row.req}
                    placeholder="% / CGPA"
                    value={educationJson[row.key].score}
                    onChange={(e) => updateEduRow(row.key, 'score', e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131E33] text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 4. Skills, Experience, Backlogs & 1 MB PDF Resume */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white dark:bg-[#131E33] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-white border-b border-slate-200 dark:border-slate-800 pb-3">
                4. Skills, Experience &amp; Backlogs
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Primary Skills (comma-separated) *
                  </label>
                  <input
                    type="text"
                    required
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="React, JavaScript, PostgreSQL"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Secondary Skills
                  </label>
                  <input
                    type="text"
                    value={secondarySkills}
                    onChange={(e) => setSecondarySkills(e.target.value)}
                    placeholder="Tailwind CSS, Node.js"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
                  />
                </div>
              </div>

              {vacancies.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 mr-1">Quick-add skills:</span>
                  {[...new Set(vacancies.flatMap((v) => v.required_skills || []))].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => addSuggestedSkill(s)}
                      className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#0B1120] hover:bg-teal-500/15 border border-slate-200 dark:border-slate-700 text-[11px] font-mono text-slate-700 dark:text-teal-300"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Experience (Years) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    required
                    value={experienceYrs}
                    onChange={(e) => setExperienceYrs(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Active Backlogs *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={activeBacklogs}
                    onChange={(e) => setActiveBacklogs(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Portfolio / GitHub URL
                  </label>
                  <input
                    type="text"
                    value={portfolioLinks}
                    onChange={(e) => setPortfolioLinks(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Experience Summary
                </label>
                <textarea
                  rows={2}
                  value={experienceSummary}
                  onChange={(e) => setExperienceSummary(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] text-sm"
                />
              </div>
            </div>

            {/* Save & Update Profile */}
            <div className="lg:col-span-4 flex flex-col justify-end">

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-bold transition flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving Profile...' : 'Save & Update Profile'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
