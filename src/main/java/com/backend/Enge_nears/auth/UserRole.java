package com.backend.Enge_nears.auth;

import java.util.Locale;

public enum UserRole {
	ADMIN,
	COADMIN,
	HR,
	CANDIDATE;

	public static UserRole fromStoredValue(String value) {
		if (value == null || value.isBlank()) {
			throw new IllegalArgumentException("User role must not be blank.");
		}
		return UserRole.valueOf(value.trim().replace('-', '_').toUpperCase(Locale.ROOT));
	}

	public String storedValue() {
		return name().toLowerCase(Locale.ROOT);
	}
}
