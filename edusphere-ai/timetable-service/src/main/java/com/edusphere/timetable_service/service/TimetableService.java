package com.edusphere.timetable_service.service;

import com.edusphere.timetable_service.entity.Timetable;
import com.edusphere.timetable_service.repository.TimetableRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class TimetableService {

    private final TimetableRepository timetableRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${ai.engine.url:http://localhost:8088/generate}")
    private String engineUrl;

    public Timetable generateTimetable(String dept, String sem, String section, String user, Map<String, Object> inputData) {
        log.info("🚀 AI Timetable Generation started for {} - Sem {} - Section {}", dept, sem, section);
        
        try {
            // Call Python AI Engine (simulated if down, but configured for localhost:8088)
            log.info("Calling AI Engine at {}", engineUrl);
            Map<String, Object> response = restTemplate.postForObject(engineUrl, inputData, Map.class);
            
            String gridJson = new com.fasterxml.jackson.databind.ObjectMapper()
                    .writeValueAsString(response.get("grid"));
            
            String facultyJson = new com.fasterxml.jackson.databind.ObjectMapper()
                    .writeValueAsString(inputData.get("facultyAssignments"));

            Timetable timetable = Timetable.builder()
                    .department(dept.toUpperCase())
                    .semester(sem)
                    .section(section.toUpperCase())
                    .status(Timetable.TimetableStatus.DRAFT)
                    .scheduleData(gridJson)
                    .facultyAssignments(facultyJson)
                    .generatedBy(user)
                    .createdAt(LocalDateTime.now())
                    .build();

            return timetableRepository.save(timetable);
        } catch (Exception e) {
            log.warn("❌ AI Engine unreachable or failed: {}. Creating manual draft.", e.getMessage());
            // Create a blank/manual draft if AI fails
            Timetable timetable = Timetable.builder()
                    .department(dept.toUpperCase())
                    .semester(sem)
                    .section(section.toUpperCase())
                    .status(Timetable.TimetableStatus.DRAFT)
                    .scheduleData("{}")
                    .generatedBy(user)
                    .createdAt(LocalDateTime.now())
                    .build();
            return timetableRepository.save(timetable);
        }
    }

    public Timetable updateStatus(Long id, Timetable.TimetableStatus nextStatus) {
        Timetable t = timetableRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Timetable not found"));
        
        log.info("Changing status of Timetable {} from {} to {}", id, t.getStatus(), nextStatus);
        t.setStatus(nextStatus);
        t.setUpdatedAt(LocalDateTime.now());
        
        return timetableRepository.save(t);
    }

    public List<Timetable> getByDept(String dept) {
        return timetableRepository.findByDepartment(dept.toUpperCase());
    }

    public List<Timetable> getPublished(String dept) {
        return timetableRepository.findByDepartmentAndStatus(dept.toUpperCase(), Timetable.TimetableStatus.PUBLISHED);
    }

    public Timetable getById(Long id) {
        return timetableRepository.findById(id).orElse(null);
    }
}
