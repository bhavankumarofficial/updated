package com.edusphere.studentservice.controller;

import com.edusphere.studentservice.dto.StudentRequest;
import com.edusphere.studentservice.dto.StudentResponse;
import com.edusphere.studentservice.model.Student;
import com.edusphere.studentservice.repository.StudentRepository;
import com.edusphere.studentservice.service.StudentService;
import com.edusphere.studentservice.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;
    private final StudentRepository studentRepository;
    private final JwtUtil jwtUtil;

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<?> getMyProfile(@RequestHeader("Authorization") String token) {
        String email = jwtUtil.extractEmail(token.substring(7));
        StudentResponse profile = studentService.getStudentByEmail(email);

        if (profile != null) {
            return ResponseEntity.ok(profile);
        } else {
            Map<String, Object> response = new HashMap<>();
            response.put("found", false);
            response.put("message", "Profile not set up yet");
            response.put("email", email);
            return ResponseEntity.ok(response);
        }
    }

    // ALL roles can read students
    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','FACULTY','CLASS_TUTOR','STUDENT')")
    public ResponseEntity<List<StudentResponse>> getAllStudents(
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer semester) {
        if (department != null && semester != null) {
            return ResponseEntity.ok(studentService.getStudentsByDeptAndSem(department, semester));
        }
        return ResponseEntity.ok(studentService.getAllStudents());
    }

    // Student can only read their own data (simplified for now, usually checks ID)
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','FACULTY','CLASS_TUTOR','STUDENT')")
    public ResponseEntity<StudentResponse> getStudentById(@PathVariable Long id) {
        return ResponseEntity.ok(studentService.getStudentById(id));
    }

    // Only SUPER_ADMIN and CLASS_TUTOR can create
    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','CLASS_TUTOR')")
    public ResponseEntity<StudentResponse> createStudent(@RequestBody StudentRequest request) {
        return ResponseEntity.ok(studentService.createStudent(request));
    }

    // SUPER_ADMIN, HOD, CLASS_TUTOR can update
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','HOD','CLASS_TUTOR')")
    public ResponseEntity<StudentResponse> updateStudent(@PathVariable Long id, @RequestBody StudentRequest request) {
        return ResponseEntity.ok(studentService.updateStudent(id, request));
    }

    // Only SUPER_ADMIN and CLASS_TUTOR can delete
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','CLASS_TUTOR')")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats/dashboard")
    public ResponseEntity<?> getDashboardStats() {
        try {
            List<Student> all = studentRepository.findAll();

            if (all.isEmpty()) {
                return ResponseEntity.ok(Map.of(
                    "totalStudents", 0,
                    "genderDistribution", Map.of(),
                    "departmentDistribution", Map.of(),
                    "cgpaDistribution", Map.of(),
                    "averageCgpaByDepartment", Map.of(),
                    "topPerformers", 0
                ));
            }

            // Gender
            Map<String, Long> gender = all.stream()
                .filter(s -> s.getGender() != null)
                .collect(Collectors.groupingBy(
                    Student::getGender, Collectors.counting()));

            // Department
            Map<String, Long> dept = all.stream()
                .filter(s -> s.getDepartment() != null)
                .collect(Collectors.groupingBy(
                    Student::getDepartment, 
                    Collectors.counting()));

            // CGPA buckets
            Map<String, Long> cgpa = new LinkedHashMap<>();
            double[][] ranges = {
                {6.0,6.5},{6.5,7.0},{7.0,7.5},
                {7.5,8.0},{8.0,8.5},{8.5,9.0}
            };
            String[] labels = {
                "6.0-6.5","6.5-7.0","7.0-7.5",
                "7.5-8.0","8.0-8.5","8.5-9.0"
            };
            for (int i = 0; i < ranges.length; i++) {
                final double lo = ranges[i][0];
                final double hi = ranges[i][1];
                cgpa.put(labels[i], all.stream()
                    .filter(s -> s.getCgpa() != null
                        && s.getCgpa() >= lo 
                        && s.getCgpa() < hi)
                    .count());
            }
            cgpa.put("9.0+", all.stream()
                .filter(s -> s.getCgpa() != null 
                    && s.getCgpa() >= 9.0)
                .count());

            // Avg CGPA per dept
            Map<String, Double> avgCgpa = all.stream()
                .filter(s -> s.getDepartment() != null 
                    && s.getCgpa() != null)
                .collect(Collectors.groupingBy(
                    Student::getDepartment,
                    Collectors.averagingDouble(
                        Student::getCgpa)));
            avgCgpa.replaceAll((k, v) -> 
                Math.round(v * 100.0) / 100.0);

            long topPerformers = all.stream()
                .filter(s -> s.getCgpa() != null 
                    && s.getCgpa() >= 8.5)
                .count();

            return ResponseEntity.ok(Map.of(
                "totalStudents",           all.size(),
                "genderDistribution",      gender,
                "departmentDistribution",  dept,
                "cgpaDistribution",        cgpa,
                "averageCgpaByDepartment", avgCgpa,
                "topPerformers",           topPerformers
            ));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                .body(Map.of("error", e.getMessage()));
        }
    }
}
