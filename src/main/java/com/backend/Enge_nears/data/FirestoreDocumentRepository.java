package com.backend.Enge_nears.data;

import com.google.api.core.ApiFuture;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.QuerySnapshot;
import org.springframework.stereotype.Repository;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ExecutionException;

@Repository
public class FirestoreDocumentRepository {
	private final Firestore firestore;

	public FirestoreDocumentRepository(Firestore firestore) {
		this.firestore = firestore;
	}

	public void save(FirestoreCollection collection, String id, Map<String, Object> fields) {
		if (id == null || id.isBlank()) {
			throw new IllegalArgumentException("Document ID must not be blank.");
		}
		validateFields(collection, fields);
		Map<String, Object> document = new HashMap<>(fields);
		document.put("id", id);
		await(firestore.collection(collection.collectionName()).document(id).set(document));
	}

	public Optional<Map<String, Object>> findById(FirestoreCollection collection, String id) {
		DocumentSnapshot snapshot = await(
				firestore.collection(collection.collectionName()).document(id).get());
		return snapshot.exists() ? Optional.of(snapshot.getData()) : Optional.empty();
	}

	public void delete(FirestoreCollection collection, String id) {
		await(firestore.collection(collection.collectionName()).document(id).delete());
	}

	public List<Map<String, Object>> findByField(
			FirestoreCollection collection, String field, Object value, int limit) {
		if (!collection.allowedFields().contains(field)) {
			throw new IllegalArgumentException("Field is not part of collection schema: " + field);
		}
		if (limit < 1 || limit > 100) {
			throw new IllegalArgumentException("Query limit must be between 1 and 100.");
		}
		QuerySnapshot results = await(firestore.collection(collection.collectionName())
				.whereEqualTo(field, value)
				.limit(limit)
				.get());
		return results.getDocuments().stream().map(DocumentSnapshot::getData).toList();
	}

	public List<Map<String, Object>> findAll(FirestoreCollection collection, int limit) {
		QuerySnapshot results = await(firestore.collection(collection.collectionName())
				.limit(limit)
				.get());
		return results.getDocuments().stream().map(DocumentSnapshot::getData).toList();
	}

	private static void validateFields(FirestoreCollection collection, Map<String, Object> fields) {
		if (fields == null) {
			throw new IllegalArgumentException("Document fields must not be null.");
		}
		for (String field : fields.keySet()) {
			if (!collection.allowedFields().contains(field) || "id".equals(field)) {
				throw new IllegalArgumentException("Field is not writable for collection "
						+ collection.collectionName() + ": " + field);
			}
		}
	}

	private static <T> T await(ApiFuture<T> future) {
		try {
			return future.get();
		} catch (InterruptedException exception) {
			Thread.currentThread().interrupt();
			throw new IllegalStateException("Interrupted while accessing Firestore.", exception);
		} catch (ExecutionException exception) {
			throw new IllegalStateException("Firestore operation failed.", exception.getCause());
		}
	}
}
