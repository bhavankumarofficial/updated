package com.edusphere.attendanceservice.service;

import com.edusphere.attendanceservice.dto.SubjectDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.List;

@Service
public class TimetableServiceClient {
    @Autowired private RestTemplate restTemplate;

    public List<SubjectDto> getSubjects(String department, Integer semester, String jwtToken) {
        String url = "http://timetable-service/api/timetable/curriculum/" + department + "/" + semester;
        org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(TimetableServiceClient.class);
        
        try {
            log.info(">>> Calling timetable-service URL: {}", url);
            
            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.set("Authorization", "Bearer " + jwtToken);
            org.springframework.http.HttpEntity<Void> entity = new org.springframework.http.HttpEntity<>(headers);

            ResponseEntity<List<SubjectDto>> resp = restTemplate.exchange(
                url,
                org.springframework.http.HttpMethod.GET,
                entity,
                new ParameterizedTypeReference<List<SubjectDto>>() {});
            
            log.info(">>> Response status: {}", resp.getStatusCode());
            List<SubjectDto> result = resp.getBody();
            log.info(">>> Response body size: {}", result != null ? result.size() : "null");

            if (result == null) return Collections.emptyList();

            // Filter only PUBLISHED subjects
            List<SubjectDto> published = result.stream()
                .filter(s -> "PUBLISHED".equalsIgnoreCase(s.getStatus()))
                .collect(java.util.stream.Collectors.toList());
            
            log.info(">>> Filtered published subjects: {}", published.size());
            return published;

        } catch (Exception e) {
            log.error("TimetableServiceClient.getSubjects failed — dept={} sem={} error={}", department, semester, e.getMessage(), e);
            return Collections.emptyList();
        }
    }
}
