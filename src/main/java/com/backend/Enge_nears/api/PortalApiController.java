package com.backend.Enge_nears.api;

import com.backend.Enge_nears.auth.EmailOtpService;
import com.backend.Enge_nears.auth.JwtService;
import com.backend.Enge_nears.auth.UserAccount;
import com.backend.Enge_nears.auth.UserAccountRepository;
import com.backend.Enge_nears.auth.UserRole;
import com.backend.Enge_nears.data.FirestoreCollection;
import com.backend.Enge_nears.data.FirestoreDocumentRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/api")
public class PortalApiController {

	private final FirestoreDocumentRepository repository;
	private final UserAccountRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;
	private final EmailOtpService emailOtpService;
	private final JavaMailSender mailSender;

	public PortalApiController(
			FirestoreDocumentRepository repository,
			UserAccountRepository userRepository,
			PasswordEncoder passwordEncoder,
			JwtService jwtService,
			EmailOtpService emailOtpService,
			JavaMailSender mailSender) {
		this.repository = repository;
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtService = jwtService;
		this.emailOtpService = emailOtpService;
		this.mailSender = mailSender;
	}

	@PostConstruct
	public void seedDefaultVacancies() {
		try {
			if (repository.findAll(FirestoreCollection.VACANCIES, 1).isEmpty()) {
				List<Map<String, Object>> defaults = List.of(
						Map.of(
								"title", "Full Stack Developer",
								"department", "Engineering",
								"location", "Amravati / Remote",
								"type", "Full-Time",
								"min_education_level", "Graduate",
								"min_experience", 0,
								"max_backlogs", 0,
								"required_skills", List.of("React", "Node.js", "Java", "Spring Boot"),
								"is_open", true,
								"created_at", Instant.now().toString()
						),
						Map.of(
								"title", "Mobile and E-Commerce Developer",
								"department", "Product & Mobile",
								"location", "Amravati / Hybrid",
								"type", "Full-Time",
								"min_education_level", "Graduate",
								"min_experience", 0,
								"max_backlogs", 0,
								"required_skills", List.of("React Native", "Flutter", "E-Commerce", "REST APIs"),
								"is_open", true,
								"created_at", Instant.now().toString()
						),
						Map.of(
								"title", "CBT Assessment and EdTech QA Analyst",
								"department", "EdTech & QA",
								"location", "Amravati / Remote",
								"type", "Full-Time",
								"min_education_level", "Graduate",
								"min_experience", 0,
								"max_backlogs", 0,
								"required_skills", List.of("QA Testing", "CBT", "Automation", "EdTech"),
								"is_open", true,
								"created_at", Instant.now().toString()
						)
				);
				for (Map<String, Object> v : defaults) {
					repository.save(FirestoreCollection.VACANCIES, UUID.randomUUID().toString(), v);
				}
			}
		} catch (Exception ignored) {
		}
	}

	// =========================================================================
	// OTR & Password Recovery
	// =========================================================================

	@PostMapping("/otr/send-otp")
	public Map<String, Object> sendOtrOtp(@RequestBody Map<String, String> body) {
		String email = normalizeEmail(body.get("email"));
		if (email.isBlank() || !email.contains("@")) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Valid email is required.");
		}
		String otp = String.valueOf(100000 + new Random().nextInt(900000));
		Map<String, Object> doc = new HashMap<>();
		doc.put("email", email);
		doc.put("otp_hash", passwordEncoder.encode(otp));
		doc.put("expires_at", Instant.now().plus(10, ChronoUnit.MINUTES).toString());
		doc.put("created_at", Instant.now().toString());
		repository.save(FirestoreCollection.OTP_VERIFICATIONS, email, doc);
		try {
			SimpleMailMessage msg = new SimpleMailMessage();
			msg.setTo(email);
			msg.setSubject("ENGE-NEARS Verification OTP");
			msg.setText("Your 6-digit verification OTP is: " + otp + "\n\nThis OTP expires in 10 minutes.");
			mailSender.send(msg);
		} catch (Exception e) {
			throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to send OTP email: " + e.getMessage());
		}
		return Map.of("success", true, "message", "OTP sent to " + email);
	}

	@PostMapping("/otr/verify-register")
	public Map<String, Object> verifyOtrRegister(@RequestBody Map<String, String> body) {
		String email = normalizeEmail(body.get("email"));
		String otp = Objects.toString(body.get("otp"), "").trim();
		String password = Objects.toString(body.get("password"), "");
		if (email.isBlank() || otp.length() != 6 || password.length() < 6) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Valid email, 6-digit OTP, and password (min 6 chars) required.");
		}

		Map<String, Object> otpDoc = repository.findById(FirestoreCollection.OTP_VERIFICATIONS, email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP not found or expired."));
		if (Instant.parse(otpDoc.get("expires_at").toString()).isBefore(Instant.now())
				|| !passwordEncoder.matches(otp, otpDoc.get("otp_hash").toString())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired OTP.");
		}

		if (userRepository.findByEmail(email).isPresent()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered.");
		}

		String userId = UUID.randomUUID().toString();
		String candidateId = "ENG-CAND-2026-" + (10000 + new Random().nextInt(90000));
		UserAccount user = new UserAccount(userId, email, passwordEncoder.encode(password), UserRole.CANDIDATE, true, Instant.now());
		repository.save(FirestoreCollection.USERS_ROLES, userId, userAccountDocument(user));

		String firstName = Objects.toString(body.get("first_name"), "").trim();
		String middleName = Objects.toString(body.get("middle_name"), "").trim();
		String lastName = Objects.toString(body.get("last_name"), "").trim();
		String fullName = String.join(" ", List.of(firstName, middleName, lastName)).replaceAll("\\s+", " ").trim();

		Map<String, Object> profile = new HashMap<>();
				profile.put("candidate_id", candidateId);
		profile.put("verified_email", email);
		profile.put("first_name", firstName);
		profile.put("middle_name", middleName);
		profile.put("last_name", lastName);
		profile.put("full_name", fullName);
		profile.put("dob", Objects.toString(body.get("dob"), ""));
		profile.put("mobile_number", Objects.toString(body.get("mobile_number"), ""));
		profile.put("education_json", Map.of());
		profile.put("skills", List.of());
		profile.put("experience_yrs", 0);
		profile.put("active_backlogs", 0);
		profile.put("resume_url", "");
		profile.put("created_at", Instant.now().toString());
		repository.save(FirestoreCollection.CANDIDATE_OTR_PROFILES, userId, profile);
		repository.delete(FirestoreCollection.OTP_VERIFICATIONS, email);

		String token = jwtService.issue(user);
		return Map.of("success", true, "token", token, "user", safeUser(user), "profile", profile);
	}

	@PostMapping("/auth/forgot-password")
	public Map<String, Object> forgotPassword(@RequestBody Map<String, String> body) {
		String email = normalizeEmail(body.get("email"));
		userRepository.findByEmail(email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No account found with this Email ID."));
		return sendOtrOtp(Map.of("email", email));
	}

	@PostMapping("/auth/reset-password")
	public Map<String, Object> resetPassword(@RequestBody Map<String, String> body) {
		String email = normalizeEmail(body.get("email"));
		String otp = Objects.toString(body.get("otp"), "").trim();
		String newPassword = Objects.toString(body.get("new_password"), "");
		if (email.isBlank() || otp.length() != 6 || newPassword.length() < 6) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Valid email, 6-digit OTP, and new password required.");
		}
		Map<String, Object> otpDoc = repository.findById(FirestoreCollection.OTP_VERIFICATIONS, email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired OTP."));
		if (Instant.parse(otpDoc.get("expires_at").toString()).isBefore(Instant.now())
				|| !passwordEncoder.matches(otp, otpDoc.get("otp_hash").toString())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired OTP.");
		}
		UserAccount existing = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found."));
		userRepository.save(new UserAccount(
				existing.id(), existing.email(), passwordEncoder.encode(newPassword),
				existing.role(), existing.active(), existing.createdAt()));
		repository.delete(FirestoreCollection.OTP_VERIFICATIONS, email);
		return Map.of("success", true, "message", "Password updated successfully.");
	}

	// =========================================================================
	// Vacancies
	// =========================================================================

	@GetMapping("/vacancies")
	public Map<String, Object> listVacancies(@RequestParam(defaultValue = "false") boolean includeClosed) {
		List<Map<String, Object>> all = repository.findAll(FirestoreCollection.VACANCIES, 100);
		if (!includeClosed) {
			all = all.stream().filter(v -> Boolean.TRUE.equals(v.get("is_open"))).toList();
		}
		return Map.of("success", true, "vacancies", all);
	}

	@PostMapping("/vacancies")
	@PreAuthorize("hasAnyRole('ADMIN', 'COADMIN', 'HR')")
	public Map<String, Object> createVacancy(@RequestBody Map<String, Object> body) {
		String id = UUID.randomUUID().toString();
		Map<String, Object> doc = new HashMap<>(body);
				doc.putIfAbsent("is_open", true);
		doc.put("created_at", Instant.now().toString());
		repository.save(FirestoreCollection.VACANCIES, id, doc);
		return Map.of("success", true, "vacancy", doc);
	}

	@PatchMapping("/vacancies/{id}")
	@PreAuthorize("hasAnyRole('ADMIN', 'COADMIN', 'HR')")
	public Map<String, Object> updateVacancy(@PathVariable String id, @RequestBody Map<String, Object> body) {
		Map<String, Object> existing = repository.findById(FirestoreCollection.VACANCIES, id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vacancy not found."));
		Map<String, Object> updated = new HashMap<>(existing);
		updated.putAll(body);
		repository.save(FirestoreCollection.VACANCIES, id, updated);
		return Map.of("success", true, "vacancy", updated);
	}

	// =========================================================================
	// Candidate Profile & Applications
	// =========================================================================

	@GetMapping({"/candidate/profile", "/otr/profile"})
	@PreAuthorize("hasRole('CANDIDATE')")
	public Map<String, Object> getCandidateProfile(Authentication auth) {
		Map<String, Object> profile = repository.findById(FirestoreCollection.CANDIDATE_OTR_PROFILES, auth.getName())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found."));
		return Map.of("success", true, "profile", profile);
	}

	@RequestMapping(value = {"/candidate/profile", "/otr/profile"}, method = {RequestMethod.PUT, RequestMethod.POST, RequestMethod.PATCH})
	@PreAuthorize("hasRole('CANDIDATE')")
	public Map<String, Object> updateCandidateProfile(Authentication auth, @RequestBody Map<String, Object> body) {
		Map<String, Object> existing = repository.findById(FirestoreCollection.CANDIDATE_OTR_PROFILES, auth.getName())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found."));
		Map<String, Object> updated = new HashMap<>(existing);
		updated.remove("id");
		for (String k : List.of(
				"present_address", "permanent_address", "same_as_present",
				"education_json", "skills", "secondary_skills", "experience_yrs",
				"experience_summary", "portfolio_links", "active_backlogs", "resume_url")) {
			if (body.containsKey(k)) updated.put(k, body.get(k));
		}
		repository.save(FirestoreCollection.CANDIDATE_OTR_PROFILES, auth.getName(), updated);
		return Map.of("success", true, "profile", updated);
	}

	@PostMapping("/otr/photo")
	@PreAuthorize("hasRole('CANDIDATE')")
	public Map<String, Object> uploadCandidatePhoto(
			Authentication auth,
			@RequestParam("photo") MultipartFile file) {
		try {
			Path dir = Path.of("uploads", "photos");
			Files.createDirectories(dir);
			String filename = auth.getName() + "-" + System.currentTimeMillis() + ".jpg";
			Files.write(dir.resolve(filename), file.getBytes());
			String url = "/uploads/photos/" + filename;
			Map<String, Object> existing = repository.findById(FirestoreCollection.CANDIDATE_OTR_PROFILES, auth.getName())
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found."));
			Map<String, Object> updated = new HashMap<>(existing);
			updated.remove("id");
			updated.put("photo_url", url);
			repository.save(FirestoreCollection.CANDIDATE_OTR_PROFILES, auth.getName(), updated);
			return Map.of("success", true, "photo_url", url, "url", url, "profile", updated);
		} catch (Exception e) {
			throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Photo upload failed: " + e.getMessage());
		}
	}

	@PostMapping("/otr/resume")
	@PreAuthorize("hasRole('CANDIDATE')")
	public Map<String, Object> uploadCandidateResume(
			Authentication auth,
			@RequestParam("resume") MultipartFile file) {
		try {
			Path dir = Path.of("uploads", "resumes");
			Files.createDirectories(dir);
			String filename = auth.getName() + "-" + System.currentTimeMillis() + ".pdf";
			Files.write(dir.resolve(filename), file.getBytes());
			String url = "/uploads/resumes/" + filename;

			Map<String, Object> existing = repository.findById(FirestoreCollection.CANDIDATE_OTR_PROFILES, auth.getName())
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found."));
			Map<String, Object> updated = new HashMap<>(existing);
			updated.remove("id");
			updated.put("resume_url", url);
			updated.put("resume_size_bytes", file.getSize());
			updated.put("resume_filename", file.getOriginalFilename() != null ? file.getOriginalFilename() : "resume.pdf");
			repository.save(FirestoreCollection.CANDIDATE_OTR_PROFILES, auth.getName(), updated);
			return Map.of("success", true, "resume_url", url, "profile", updated);
		} catch (ResponseStatusException rse) {
			throw rse;
		} catch (Exception e) {
			throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Resume upload failed: " + e.getMessage());
		}
	}

	@GetMapping({"/candidate/applications", "/applications/my"})
	@PreAuthorize("hasRole('CANDIDATE')")
	public Map<String, Object> getCandidateApplications(Authentication auth) {
		String email = repository.findById(FirestoreCollection.CANDIDATE_OTR_PROFILES, auth.getName())
				.map(p -> Objects.toString(p.get("verified_email"), ""))
				.orElse(auth.getName());
		List<Map<String, Object>> apps = repository.findByField(FirestoreCollection.APPLICATIONS, "candidate_email", email, 100);
		return Map.of("success", true, "applications", apps);
	}

	@PostMapping({"/candidate/apply", "/applications/apply"})
	@PreAuthorize("hasRole('CANDIDATE')")
	public Map<String, Object> applyVacancy(Authentication auth, @RequestBody Map<String, Object> body) {
		String id = UUID.randomUUID().toString();
		Map<String, Object> profile = repository.findById(FirestoreCollection.CANDIDATE_OTR_PROFILES, auth.getName()).orElse(Map.of());
		String email = Objects.toString(profile.get("verified_email"), auth.getName());
		Map<String, Object> doc = new HashMap<>();
		for (String k : List.of("vacancy_id", "vacancy_title", "candidate_id", "total_experience", "education_json", "resume_url")) {
			if (body.containsKey(k)) doc.put(k, body.get(k));
		}
		if (!doc.containsKey("resume_url") && profile.containsKey("resume_url")) {
			doc.put("resume_url", profile.get("resume_url"));
		}
		doc.put("application_code", "APP-" + (10000 + new Random().nextInt(90000)));
		doc.put("candidate_email", email);
		doc.put("status", "Submitted");
		doc.put("created_at", Instant.now().toString());
		repository.save(FirestoreCollection.APPLICATIONS, id, doc);
		return Map.of("success", true, "application", doc);
	}

	// =========================================================================
	// Inquiries (Connect to Us -> HR Only, Tech/Edu -> Co-Admin/Admin)
	// =========================================================================

	@PostMapping("/inquiries")
	public Map<String, Object> createInquiry(@RequestBody Map<String, Object> body) {
		String id = UUID.randomUUID().toString();
		Map<String, Object> doc = new HashMap<>();
		doc.put("inquiry_code", "INQ-" + (10000 + new Random().nextInt(90000)));
		doc.put("source_page", Objects.toString(body.get("source_page"), "contact"));
		doc.put("category", Objects.toString(body.get("category"), "General"));
		String name = Objects.toString(body.get("sender_name"),
				Objects.toString(body.get("name"), Objects.toString(body.get("full_name"), ""))).trim();
		String email = Objects.toString(body.get("sender_email"),
				Objects.toString(body.get("email"), "")).trim();
		doc.put("name", name);
		doc.put("email", email);
		doc.put("message", Objects.toString(body.get("message"), "").trim());
		doc.put("status", "New");
		doc.put("response_notes", "");
		doc.put("created_at", Instant.now().toString());
		repository.save(FirestoreCollection.SERVICE_INQUIRIES, id, doc);
		return Map.of("success", true, "message", "Submitted", "inquiry", doc);
	}

	@GetMapping("/hr/inquiries")
	@PreAuthorize("hasRole('HR')")
	public Map<String, Object> getHrInquiries() {
		return Map.of("success", true, "inquiries", repository.findAll(FirestoreCollection.SERVICE_INQUIRIES, 100));
	}

	@PatchMapping("/hr/inquiries/{id}")
	@PreAuthorize("hasRole('HR')")
	public Map<String, Object> updateHrInquiry(@PathVariable String id, @RequestBody Map<String, Object> body) {
		return updateInquiryInternal(id, body);
	}

	@GetMapping("/coadmin/inquiries")
	@PreAuthorize("hasAnyRole('COADMIN', 'ADMIN')")
	public Map<String, Object> getCoAdminInquiries() {
		List<Map<String, Object>> filtered = repository.findAll(FirestoreCollection.SERVICE_INQUIRIES, 100)
				.stream().filter(i -> !"contact".equals(i.get("source_page"))).toList();
		return Map.of("success", true, "inquiries", filtered);
	}

	@PatchMapping("/coadmin/inquiries/{id}")
	@PreAuthorize("hasAnyRole('COADMIN', 'ADMIN')")
	public Map<String, Object> updateCoAdminInquiry(@PathVariable String id, @RequestBody Map<String, Object> body) {
		return updateInquiryInternal(id, body);
	}

	private Map<String, Object> updateInquiryInternal(String id, Map<String, Object> body) {
		Map<String, Object> existing = repository.findById(FirestoreCollection.SERVICE_INQUIRIES, id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Inquiry not found."));
		Map<String, Object> updated = new HashMap<>(existing);
		if (body.containsKey("status")) updated.put("status", body.get("status"));
		if (body.containsKey("response_notes")) updated.put("response_notes", body.get("response_notes"));
		repository.save(FirestoreCollection.SERVICE_INQUIRIES, id, updated);
		return Map.of("success", true, "inquiry", updated);
	}

	// =========================================================================
	// HR Applications & Co-Admin Candidates & Admin Staff/Audit
	// =========================================================================

	@GetMapping("/hr/applications")
	@PreAuthorize("hasAnyRole('HR', 'ADMIN')")
	public Map<String, Object> getHrApplications() {
		return Map.of("success", true, "applications", repository.findAll(FirestoreCollection.APPLICATIONS, 100));
	}

	@PatchMapping("/hr/applications/{id}")
	@PreAuthorize("hasAnyRole('HR', 'ADMIN')")
	public Map<String, Object> updateHrApplication(@PathVariable String id, @RequestBody Map<String, Object> body) {
		Map<String, Object> existing = repository.findById(FirestoreCollection.APPLICATIONS, id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found."));
		Map<String, Object> updated = new HashMap<>(existing);
		for (String k : List.of("status", "interview_date", "interview_time", "video_call_link", "hr_comments")) {
			if (body.containsKey(k)) updated.put(k, body.get(k));
		}
		repository.save(FirestoreCollection.APPLICATIONS, id, updated);
		return Map.of("success", true, "application", updated);
	}

	@GetMapping("/coadmin/candidates")
	@PreAuthorize("hasAnyRole('COADMIN', 'ADMIN')")
	public Map<String, Object> getCoAdminCandidates() {
		return Map.of("success", true, "candidates", repository.findAll(FirestoreCollection.CANDIDATE_OTR_PROFILES, 100));
	}

	@GetMapping("/admin/staff")
	@PreAuthorize("hasRole('ADMIN')")
	public Map<String, Object> getAdminStaff() {
		List<Map<String, Object>> staff = repository.findAll(FirestoreCollection.USERS_ROLES, 100).stream()
				.filter(u -> List.of("admin", "coadmin", "hr").contains(Objects.toString(u.get("role"), "").toLowerCase()))
				.map(u -> {
					Map<String, Object> copy = new HashMap<>(u);
					copy.remove("password_hash");
					return copy;
				}).toList();
		return Map.of("success", true, "staff", staff);
	}

	@GetMapping("/admin/audit-logs")
	@PreAuthorize("hasRole('ADMIN')")
	public Map<String, Object> getAuditLogs() {
		return Map.of("success", true, "logs", repository.findAll(FirestoreCollection.AUDIT_LOGS, 100));
	}

	private static String normalizeEmail(String email) {
		return Objects.toString(email, "").trim().toLowerCase(Locale.ROOT);
	}

	private static Map<String, Object> safeUser(UserAccount u) {
		return Map.of("id", u.id(), "email", u.email(), "role", u.role().name().toLowerCase(Locale.ROOT), "is_active", u.active());
	}

	private static Map<String, Object> userAccountDocument(UserAccount u) {
		Map<String, Object> doc = new HashMap<>();
		doc.put("email", u.email());
		doc.put("password_hash", u.passwordHash());
		doc.put("role", u.role().name().toLowerCase(Locale.ROOT));
		doc.put("is_active", u.active());
		doc.put("created_at", u.createdAt().toString());
		return doc;
	}
}
