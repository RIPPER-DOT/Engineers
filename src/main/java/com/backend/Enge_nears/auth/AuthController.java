package com.backend.Enge_nears.auth;

import com.backend.Enge_nears.data.FirestoreCollection;
import com.backend.Enge_nears.data.FirestoreDocumentRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
	private final AuthService authService;
	private final FirestoreDocumentRepository repository;
	private final UserAccountRepository userRepository;

	public AuthController(
			AuthService authService,
			FirestoreDocumentRepository repository,
			UserAccountRepository userRepository) {
		this.authService = authService;
		this.repository = repository;
		this.userRepository = userRepository;
	}

	@PostMapping("/login")
	public Map<String, Object> login(@Valid @RequestBody LoginRequest request) {
		String email = Objects.toString(request.email(), "").trim().toLowerCase(Locale.ROOT);
		String otrId = Objects.toString(request.otr_id(), "").trim().toUpperCase(Locale.ROOT);
		if (email.isBlank() && !otrId.isBlank()) {
			List<Map<String, Object>> profiles = repository.findByField(
					FirestoreCollection.CANDIDATE_OTR_PROFILES, "candidate_id", otrId, 1);
			if (profiles.isEmpty()) {
				throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not registered. Please create an OTR ID.");
			}
			email = Objects.toString(profiles.get(0).get("verified_email"), "").trim().toLowerCase(Locale.ROOT);
		}
		if (email.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email or OTR ID is required.");
		}
		AuthService.LoginResponse res = authService.login(email, request.password());
		UserAccount account = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not found."));
		List<Map<String, Object>> profiles = repository.findByField(
				FirestoreCollection.CANDIDATE_OTR_PROFILES, "verified_email", email, 1);
		Map<String, Object> profile = profiles.isEmpty() ? null : profiles.get(0);
		Map<String, Object> user = new java.util.HashMap<>();
		user.put("id", account.id());
		user.put("email", account.email());
		user.put("role", account.role().name().toLowerCase(Locale.ROOT));
		Map<String, Object> out = new java.util.HashMap<>();
		out.put("success", true);
		out.put("token", res.accessToken());
		out.put("user", user);
		out.put("profile", profile);
		return out;
	}

	public record LoginRequest(
			String email,
			String otr_id,
			@NotBlank String password) {
	}
}
