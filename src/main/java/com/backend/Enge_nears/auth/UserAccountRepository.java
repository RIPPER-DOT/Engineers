package com.backend.Enge_nears.auth;

import com.backend.Enge_nears.data.FirestoreCollection;
import com.backend.Enge_nears.data.FirestoreDocumentRepository;
import com.google.cloud.Timestamp;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public class UserAccountRepository {
	private final FirestoreDocumentRepository documents;

	public UserAccountRepository(FirestoreDocumentRepository documents) {
		this.documents = documents;
	}

	public Optional<UserAccount> findByEmail(String email) {
		List<Map<String, Object>> users =
				documents.findByField(FirestoreCollection.USERS_ROLES, "email", email, 1);
		return users.stream().findFirst().map(UserAccountRepository::toAccount);
	}

	private static UserAccount toAccount(Map<String, Object> data) {
		Object createdAt = data.get("created_at");
		Instant timestamp = createdAt instanceof Date date
				? date.toInstant()
				: createdAt instanceof Timestamp firestoreTimestamp
						? firestoreTimestamp.toDate().toInstant()
						: Instant.EPOCH;
		return new UserAccount(
				(String) data.get("id"),
				(String) data.get("email"),
				(String) data.get("password_hash"),
				UserRole.fromStoredValue((String) data.get("role")),
				Boolean.TRUE.equals(data.get("is_active")),
				timestamp);
	}

    public void save(UserAccount userAccount) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'save'");
    }
}
