package com.edusphere.attendanceservice.service;

import com.edusphere.attendanceservice.dto.StudentDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.List;

@Service
public class StudentServiceClient {
    @Autowired private RestTemplate restTemplate;

    public List<StudentDto> getStudentsByDepartmentAndSemester(String dept, Integer sem) {
        String url = "http://lb://student-service/api/students?department=" + dept + "&semester=" + sem;
        try {
            org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(StudentServiceClient.class);
            log.info("Fetching students from student-service: dept={}, sem={}", dept, sem);
            
            ResponseEntity<List<StudentDto>> resp = restTemplate.exchange(
                url, HttpMethod.GET, null,
                new ParameterizedTypeReference<List<StudentDto>>() {});
            
            return resp.getBody() != null ? resp.getBody() : Collections.emptyList();
        } catch (Exception e) {
            org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(StudentServiceClient.class);
            log.error("StudentServiceClient failed for dept={} sem={}: {}", dept, sem, e.getMessage());
            return Collections.emptyList();
        }
    }
}
