export const MAX_RESUME_BYTES = Number(import.meta.env.VITE_MAX_RESUME_BYTES || 5 * 1024 * 1024);
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const SESSION_KEY = 'engenears_v2_session';

export const authStorage = {
  get() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  set(session) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event('engenears-auth-change'));
  },
  clear() {
    sessionStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event('engenears-auth-change'));
  },
};

export async function apiRequest(endpoint, options = {}) {
  const session = authStorage.get();
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (session?.token && !headers.Authorization) {
    headers.Authorization = `Bearer ${session.token}`;
  }

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || `Request failed (${res.status})`);
    error.status = res.status;
    error.reasons = data.reasons || [];
    throw error;
  }
  return data;
}

export function validateResumeFile(file) {
  if (!file) return { valid: false, error: 'Please select a PDF file.' };
  const isPdfExt = file.name.toLowerCase().endsWith('.pdf');
  const isPdfMime = file.type === 'application/pdf';
  if (!isPdfExt || !isPdfMime) {
    return {
      valid: false,
      error: 'Invalid format: only PDF documents (.pdf, application/pdf) are accepted.',
    };
  }
  if (file.size > MAX_RESUME_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(2);
    return {
      valid: false,
      error: `File too large (${mb} MB / ${file.size.toLocaleString()} bytes). Hard ceiling is 5.00 MB (${MAX_RESUME_BYTES.toLocaleString()} bytes).`,
    };
  }
  if (file.size === 0) {
    return { valid: false, error: 'Selected PDF file is empty (0 bytes).' };
  }
  return { valid: true, error: '' };
}

export function validatePhotoFile(file) {
  if (!file) return { valid: false, error: 'Please select a JPG or PNG image.' };
  const allowed = ['image/jpeg', 'image/png', 'image/jpg'];
  if (!allowed.includes(file.type)) {
    return { valid: false, error: 'Only JPG or PNG profile photos are allowed.' };
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return { valid: false, error: 'Profile photo must be <= 2.00 MB.' };
  }
  return { valid: true, error: '' };
}

export async function uploadResumePdf(file) {
  const check = validateResumeFile(file);
  if (!check.valid) throw new Error(check.error);

  const formData = new FormData();
  formData.append('resume', file);
  return apiRequest('/api/otr/resume', { method: 'POST', body: formData });
}

export async function uploadCandidatePhoto(file) {
  const check = validatePhotoFile(file);
  if (!check.valid) throw new Error(check.error);
  const formData = new FormData();
  formData.append('photo', file);
  return apiRequest('/api/otr/photo', { method: 'POST', body: formData });
}

export function computeProfileCompletion(profile) {
  if (!profile) return { complete: false, percent: 0, missing: ['OTR Profile'] };
  const missing = [];
  const pAddr = profile.present_address || {};
  const permAddr = profile.permanent_address || {};
  const edu = profile.education_json || {};

  let percent = 0;

  // 1. Candidate Information (12.5%) & Photo (12.5%) = 25%
  const hasCandidateInfo = Boolean(
    profile.full_name && profile.dob && profile.mobile_number && profile.verified_email
  );
  if (hasCandidateInfo) {
    percent += 12.5;
  } else {
    missing.push('Candidate Information');
  }
  if (profile.photo_url) {
    percent += 12.5;
  } else {
    missing.push('Profile Photo');
  }

  // 2. Communication & Residential Address (25%)
  const hasPresent = Boolean(pAddr.city && pAddr.state && (pAddr.pinCode || pAddr.pin));
  const hasPerm = Boolean(
    profile.same_as_present || (permAddr.city && permAddr.state && (permAddr.pinCode || permAddr.pin))
  );
  if (hasPresent && hasPerm) {
    percent += 25;
  } else {
    missing.push('Communication & Residential Address');
  }

  // 3. Educational Information (25%)
  const hasEdu = Boolean(
    edu.tenth?.board &&
      edu.tenth?.score &&
      edu.twelfth?.board &&
      edu.twelfth?.score &&
      edu.graduation?.degree &&
      edu.graduation?.score
  );
  if (hasEdu) {
    percent += 25;
  } else {
    missing.push('Educational Information');
  }

  // 4. Skills, Experience & Backlogs (12.5%)
  const hasSkills = Array.isArray(profile.skills) ? profile.skills.length > 0 : Boolean(profile.skills);
  if (hasSkills && profile.experience_yrs !== undefined && profile.active_backlogs !== undefined) {
    percent += 12.5;
  } else {
    missing.push('Skills, Experience & Backlogs');
  }

  // 5. Resume (12.5%)
  if (profile.resume_url) {
    percent += 12.5;
  } else {
    missing.push('Resume (<= 5 MB PDF)');
  }

  return {
    complete: missing.length === 0,
    percent,
    missing,
  };
}

export function evaluateVacancyEligibility(profile, vacancy) {
  if (!profile || !vacancy) {
    return { eligible: false, reasons: ['Complete OTR registration to check eligibility.'] };
  }
  const reasons = [];
  const edu = profile.education_json || {};
  const hasGrad = Boolean(edu.graduation?.degree && edu.graduation?.score);
  const hasPG = Boolean(edu.postGraduation?.degree && edu.postGraduation?.score);
  const hasTwelfth = Boolean(edu.twelfth?.board && edu.twelfth?.score);

  // Education Level Gate
  const minEdu = vacancy.min_education_level || 'Graduate';
  if (minEdu === 'Post-Graduate' && !hasPG) {
    reasons.push('Requires Post-Graduate degree (M.Tech / M.Sc / PhD) in My Profile.');
  } else if (minEdu === 'Graduate' && !hasGrad && !hasPG) {
    reasons.push('Requires Graduate degree (B.Tech / B.E. / MCA / B.Sc) in My Profile.');
  } else if (minEdu === '12th' && !hasTwelfth && !hasGrad && !hasPG) {
    reasons.push('Requires 12th / Higher Secondary qualification in My Profile.');
  }

  // Degree Match Gate
  const reqDegrees = (vacancy.required_degrees || []).map((d) => d.trim().toLowerCase()).filter(Boolean);
  if (reqDegrees.length > 0) {
    const candidateDegrees = [edu.graduation?.degree || '', edu.postGraduation?.degree || '']
      .join(' ')
      .toLowerCase();
    const matchedDeg = reqDegrees.some((deg) => candidateDegrees.includes(deg));
    if (!matchedDeg) {
      reasons.push(`Requires degree in: ${vacancy.required_degrees.join(', ')}.`);
    }
  }

  // Backlogs Gate
  if (vacancy.max_backlogs !== null && vacancy.max_backlogs !== undefined && vacancy.max_backlogs !== '') {
    const candBacklogs = Number(profile.active_backlogs ?? 0);
    if (candBacklogs > Number(vacancy.max_backlogs)) {
      reasons.push(`Maximum ${vacancy.max_backlogs} active backlogs allowed (Profile: ${candBacklogs}).`);
    }
  }

  // Experience Gate
  const exp = Number(profile.experience_yrs || 0);
  const minExp = Number(vacancy.min_experience || 0);
  if (exp < minExp) {
    reasons.push(`Minimum ${minExp} yrs experience required (Profile: ${exp} yrs).`);
  }

  // Skills Gate
  const required = (vacancy.required_skills || []).map((s) => s.trim().toLowerCase()).filter(Boolean);
  const candidateSkills = [...(profile.skills || []), ...(profile.secondary_skills || [])]
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (required.length > 0) {
    const matched = required.filter((r) => candidateSkills.includes(r));
    const missing = required.filter((r) => !candidateSkills.includes(r));
    if (vacancy.skill_match_mode === 'ALL') {
      if (missing.length > 0) {
        reasons.push(`Missing required skills (ALL): ${missing.join(', ')}.`);
      }
    } else if (matched.length === 0) {
      reasons.push(`Match at least one required skill: ${required.join(', ')}.`);
    }
  }

  // 1 MB PDF Resume Gate
  if (!profile.resume_url || !profile.resume_size_bytes || profile.resume_size_bytes > MAX_RESUME_BYTES) {
    reasons.push('Upload a verified PDF resume (<= 1.00 MB) in My Profile.');
  }

  return { eligible: reasons.length === 0, reasons };
}

export function subscribeApplicationSync(onUpdate) {
  const timer = setInterval(onUpdate, 4000);
  return () => clearInterval(timer);
}
