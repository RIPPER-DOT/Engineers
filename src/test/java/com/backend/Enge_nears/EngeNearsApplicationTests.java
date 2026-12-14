package com.backend.Enge_nears;

import com.backend.Enge_nears.auth.JwtService;
import com.backend.Enge_nears.auth.UserAccount;
import com.backend.Enge_nears.auth.UserRole;
import com.backend.Enge_nears.security.JwtRoleAuthoritiesConverter;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;

import java.time.Instant;
import java.util.List;

@SpringBootTest(properties = {
		"firebase.project-id=test-project",
		"firebase.emulator-host=localhost:8080",
		"security.jwt.secret-base64=VGhpc0lzQU5vdFJlYWxTZWNyZXRLZXlGb3JUZXN0c09ubHkh",
		"app.cors.allowed-origins=http://localhost:5173"
})
class EngeNearsApplicationTests {

	@Autowired
	private JwtService jwtService;

	@Autowired
	private JwtDecoder jwtDecoder;

	@Autowired
	private JwtRoleAuthoritiesConverter authoritiesConverter;

	@Test
	void contextLoads() {
	}

	@Test
	void issuedJwtContainsUserIdentityAndRole() {
		UserAccount account = new UserAccount(
				"user-123", "candidate@example.com", "not-used", UserRole.CANDIDATE, true, Instant.now());

		var decoded = jwtDecoder.decode(jwtService.issue(account));

		Assertions.assertEquals("user-123", decoded.getSubject());
		Assertions.assertEquals(
				"candidate@example.com", decoded.getClaimAsString("email"));
		Assertions.assertEquals(List.of("ROLE_CANDIDATE"), decoded.getClaimAsStringList("roles"));
	}

	@Test
	void roleNamesAreNormalizedForSecurityAuthorities() {
		Assertions.assertEquals(UserRole.COADMIN, UserRole.fromStoredValue("coadmin"));
		Assertions.assertEquals(UserRole.HR, UserRole.fromStoredValue("hr"));
		Jwt jwt = Jwt.withTokenValue("test")
				.header("alg", "HS256")
				.claim("roles", List.of("ROLE_HR"))
				.build();
		List<GrantedAuthority> authorities = authoritiesConverter.convert(jwt).stream().toList();
		Assertions.assertEquals(List.of("ROLE_HR"), authorities.stream()
				.map(GrantedAuthority::getAuthority)
				.toList());
	}
}
