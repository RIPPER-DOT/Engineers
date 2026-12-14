package com.backend.Enge_nears.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Service
public class JwtService {
	private final JwtEncoder encoder;
	private final Duration expiration;

	public JwtService(
			JwtEncoder encoder,
			@Value("${security.jwt.expiration}") Duration expiration) {
		if (expiration.isNegative() || expiration.isZero()) {
			throw new IllegalArgumentException("JWT expiration must be a positive duration.");
		}
		this.encoder = encoder;
		this.expiration = expiration;
	}

	public String issue(UserAccount account) {
		Instant now = Instant.now();
		JwtClaimsSet claims = JwtClaimsSet.builder()
				.issuer("enge-nears-api")
				.issuedAt(now)
				.expiresAt(now.plus(expiration))
				.subject(account.id())
				.claim("email", account.email())
				.claim("roles", List.of("ROLE_" + account.role().name()))
				.build();
		return encoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
	}

    public String generateToken(UserAccount user) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'generateToken'");
    }
}
