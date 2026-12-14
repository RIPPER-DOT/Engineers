package com.backend.Enge_nears.auth;

import com.backend.Enge_nears.data.FirestoreCollection;
import com.backend.Enge_nears.data.FirestoreDocumentRepository;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Date;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import com.google.cloud.Timestamp;

@Service
public class EmailOtpService {
	private static final int OTP_TTL_SECONDS = 300;
	private static final SecureRandom RANDOM = new SecureRandom();

	private final FirestoreDocumentRepository documents;
	private final PasswordEncoder passwordEncoder;
	private final JavaMailSender mailSender;

	public EmailOtpService(
			FirestoreDocumentRepository documents,
			PasswordEncoder passwordEncoder,
			JavaMailSender mailSender) {
		this.documents = documents;
		this.passwordEncoder = passwordEncoder;
		this.mailSender = mailSender;
	}

	public void send(String email) {
		String normalizedEmail = normalizeEmail(email);
		String otp = "%08d".formatted(RANDOM.nextInt(100_000_000));
		Instant now = Instant.now();
		String documentId = documentId(normalizedEmail);
		documents.save(FirestoreCollection.OTP_VERIFICATIONS, documentId, Map.of(
				"email", normalizedEmail,
				"otp_hash", passwordEncoder.encode(otp),
				"expires_at", Date.from(now.plusSeconds(OTP_TTL_SECONDS)),
				"created_at", Date.from(now)));

		SimpleMailMessage message = new SimpleMailMessage();
		message.setTo(normalizedEmail);
		message.setSubject("Your Enge-nears verification code");
		message.setText("Your verification code is " + otp + ". It expires in 5 minutes.");
		mailSender.send(message);
	}

	public boolean verify(String email, String otp) {
		if (otp == null || otp.isBlank()) {
			return false;
		}
		String normalizedEmail = normalizeEmail(email);
		String documentId = documentId(normalizedEmail);
		Optional<Map<String, Object>> stored =
				documents.findById(FirestoreCollection.OTP_VERIFICATIONS, documentId);
		if (stored.isEmpty()) {
			return false;
		}

		Map<String, Object> values = stored.get();
		Object expiryValue = values.get("expires_at");
		Object hashValue = values.get("otp_hash");
		Instant expiresAt = expiryValue instanceof Date expiry
				? expiry.toInstant()
				: expiryValue instanceof Timestamp timestamp
						? timestamp.toDate().toInstant()
						: null;
		if (expiresAt == null
				|| !(hashValue instanceof String hash)
				|| !expiresAt.isAfter(Instant.now())
				|| !passwordEncoder.matches(otp, hash)) {
			return false;
		}
		documents.delete(FirestoreCollection.OTP_VERIFICATIONS, documentId);
		return true;
	}

	private static String normalizeEmail(String email) {
		if (email == null || email.isBlank()) {
			throw new IllegalArgumentException("Email must not be blank.");
		}
		return email.trim().toLowerCase(Locale.ROOT);
	}

	private static String documentId(String email) {
		try {
			byte[] digest = java.security.MessageDigest.getInstance("SHA-256")
					.digest(email.getBytes(java.nio.charset.StandardCharsets.UTF_8));
			return java.util.HexFormat.of().formatHex(digest);
		} catch (java.security.NoSuchAlgorithmException exception) {
			throw new IllegalStateException("SHA-256 is unavailable.", exception);
		}
	}

    public void sendOtp(String email, String otp) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'sendOtp'");
    }
}
