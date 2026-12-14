package com.backend.Enge_nears.data;

import java.util.Set;

public enum FirestoreCollection {
	USERS_ROLES("users_roles", Set.of("id", "email", "password_hash", "role", "is_active", "created_at")),
	OTP_VERIFICATIONS("otp_verifications", Set.of("email", "otp_hash", "expires_at", "created_at")),
	CANDIDATE_OTR_PROFILES("candidate_otr_profiles", Set.of(
			"id", "candidate_id", "verified_email", "first_name", "middle_name", "last_name", "full_name",
			"dob", "mobile_number", "present_address", "permanent_address", "same_as_present",
			"education_json", "skills", "secondary_skills", "experience_yrs", "experience_summary",
			"portfolio_links", "active_backlogs", "photo_url", "resume_url", "resume_size_bytes", "resume_filename", "created_at")),
	VACANCIES("vacancies", Set.of(
			"id", "title", "department", "location", "type", "min_education_level", "min_experience",
			"max_backlogs", "required_skills", "is_open", "created_at")),
	APPLICATIONS("applications", Set.of(
			"id", "application_code", "vacancy_id", "vacancy_title", "candidate_id", "candidate_email", "status",
			"interview_date", "interview_time", "video_call_link", "hr_comments", "total_experience",
			"education_json", "resume_url", "created_at")),
	SERVICE_INQUIRIES("service_inquiries", Set.of(
			"id", "inquiry_code", "source_page", "category", "name", "email", "message", "status",
			"response_notes", "created_at")),
	AUDIT_LOGS("audit_logs", Set.of(
			"id", "actor_email", "actor_role", "action", "target", "details", "created_at"));

	private final String name;
	private final Set<String> allowedFields;

	FirestoreCollection(String name, Set<String> allowedFields) {
		this.name = name;
		this.allowedFields = allowedFields;
	}

	public String collectionName() {
		return name;
	}

	public Set<String> allowedFields() {
		return allowedFields;
	}
}
