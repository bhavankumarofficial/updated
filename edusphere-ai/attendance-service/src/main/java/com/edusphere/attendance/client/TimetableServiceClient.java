package com.edusphere.attendance.client;

import com.edusphere.attendance.dto.TimetableGridResponse;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class TimetableServiceClient {

    private final RestTemplate restTemplate; // must be @LoadBalanced bean

    private static final String BASE_URL = "http://timetable-service"; // Changed from lb:// to http:// as lb:// is handled by @LoadBalanced

    @CircuitBreaker(name = "timetableService", fallbackMethod = "getActiveGridsFallback")
    @Retry(name = "timetableService")
    public List<TimetableGridResponse> getActiveGridsForDept(String dept, String jwtToken) {
        // Corrected URL to match existing timetable-service endpoints
        String url = BASE_URL + "/api/timetable/" + dept + "/all";

        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.AUTHORIZATION, jwtToken); // forward JWT
        headers.setAccept(List.of(MediaType.APPLICATION_JSON));

        HttpEntity<Void> entity = new HttpEntity<>(headers);

        try {
            ResponseEntity<List<TimetableGridResponse>> response = restTemplate.exchange(
                url,
                HttpMethod.GET,
                entity,
                new ParameterizedTypeReference<List<TimetableGridResponse>>() {}
            );

            return response.getBody() != null ? response.getBody() : Collections.emptyList();
        } catch (Exception e) {
            log.error("Error calling timetable-service: {}", e.getMessage());
            throw e; // Let Resilience4j handle it
        }
    }

    // Fallback: timetable-service is down — return empty list gracefully
    public List<TimetableGridResponse> getActiveGridsFallback(String dept, String jwtToken, Throwable ex) {
        log.error("[CircuitBreaker] timetable-service unavailable for dept={} | reason={}", dept, ex.getMessage());
        return Collections.emptyList(); 
    }
}
