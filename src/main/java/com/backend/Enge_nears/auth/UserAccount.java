package com.backend.Enge_nears.auth;

import java.time.Instant;

public record UserAccount(
		String id,
		String email,
		String passwordHash,
		UserRole role,
		boolean active,
		Instant createdAt) {
}
