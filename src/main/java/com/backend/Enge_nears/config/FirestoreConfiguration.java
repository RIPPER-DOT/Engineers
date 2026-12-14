package com.backend.Enge_nears.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.auth.oauth2.AccessToken;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.FirestoreOptions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;

import java.io.IOException;
import java.io.InputStream;
import java.util.Date;

@Configuration
public class FirestoreConfiguration {

	@Bean(destroyMethod = "close")
	Firestore firestore(
			@Value("${firebase.project-id}") String projectId,
			@Value("${firebase.emulator-host:}") String emulatorHost) throws IOException {
		if (projectId.isBlank()) {
			throw new IllegalStateException("FIREBASE_PROJECT_ID must be configured.");
		}

		FirestoreOptions.Builder options = FirestoreOptions.newBuilder().setProjectId(projectId);
		if (emulatorHost.isBlank()) {
			ClassPathResource keyResource = new ClassPathResource("firebase-service-account.json");
			if (keyResource.exists()) {
				try (InputStream is = keyResource.getInputStream()) {
					options.setCredentials(GoogleCredentials.fromStream(is));
				}
			} else {
				options.setCredentials(GoogleCredentials.getApplicationDefault());
			}
		} else {
			options.setHost(emulatorHost);
			options.setCredentials(GoogleCredentials.create(
					new AccessToken("emulator", new Date(Long.MAX_VALUE))));
		}
		return options.build().getService();
	}
}
