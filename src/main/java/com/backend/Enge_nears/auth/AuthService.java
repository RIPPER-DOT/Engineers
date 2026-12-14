package com.backend.Enge_nears.auth;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
	private final UserAccountRepository users;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;

	public AuthService(
			UserAccountRepository users,
			PasswordEncoder passwordEncoder,
			JwtService jwtService) {
		this.users = users;
		this.passwordEncoder = passwordEncoder;
		this.jwtService = jwtService;
	}

	public LoginResponse login(String email, String password) {
		UserAccount account = users.findByEmail(email)
				.filter(UserAccount::active)
				.filter(user -> user.passwordHash() != null
						&& passwordEncoder.matches(password, user.passwordHash()))
				.orElseThrow(() -> new BadCredentialsException("Invalid email or password."));
		return new LoginResponse(jwtService.issue(account), "Bearer");
	}

	public record LoginResponse(String accessToken, String tokenType) {
	}
}
