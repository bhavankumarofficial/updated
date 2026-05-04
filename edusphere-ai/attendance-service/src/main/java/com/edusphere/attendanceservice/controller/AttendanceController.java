package com.edusphere.attendanceservice.controller;

import com.edusphere.attendanceservice.dto.BulkAttendanceRequest;
import com.edusphere.attendanceservice.dto.SubjectAttendanceDTO;
import com.edusphere.attendanceservice.model.AttendanceRecord;
import com.edusphere.attendanceservice.model.AttendanceSummary;
import com.edusphere.attendanceservice.model.LeaveRecord;
import com.edusphere.attendanceservice.service.AttendanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.edusphere.attendance.dto.AttendanceMarkRequest;
import com.edusphere.attendance.dto.AttendanceMarkResponse;
import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;
    private final com.edusphere.attendanceservice.security.JwtUtil jwtUtil;
    private final com.edusphere.attendanceservice.repository.AttendanceNotificationRepository attendanceNotificationRepository;
    private final com.edusphere.attendanceservice.service.TimetableServiceClient timetableClient;
    private final com.edusphere.attendanceservice.service.StudentServiceClient studentServiceClient;
    private final com.edusphere.attendance.service.CurrentClassDetectionService currentClassDetectionService;
    private final com.edusphere.attendance.service.SubstitutionDetectionService substitutionDetectionService;

    private String extractEmailFromJwt(jakarta.servlet.http.HttpServletRequest request) {
        try {
            String authHeader = request.getHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer ")) return null;
            String token = authHeader.substring(7);
            return jwtUtil.extractUsername(token);
        } catch (Exception e) {
            return null;
        }
    }

    private String extractNameFromJwt(jakarta.servlet.http.HttpServletRequest request) {
        try {
            String authHeader = request.getHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer ")) return null;
            String token = authHeader.substring(7);
            // Assuming name is stored in "name" claim
            return jwtUtil.extractClaim(token, claims -> (String) claims.get("name"));
        } catch (Exception e) {
            return null;
        }
    }

    private String extractDeptFromJwt(jakarta.servlet.http.HttpServletRequest request) {
        try {
            String authHeader = request.getHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer ")) return null;
            String token = authHeader.substring(7);
            return jwtUtil.extractClaim(token, claims -> (String) claims.get("department"));
        } catch (Exception e) {
            return "IT"; // Default fallback
        }
    }

    // --- Enhancement: Auto-detection with Resilience4j ---
    @GetMapping("/faculty/current-class")
    public org.springframework.http.ResponseEntity<?> getCurrentClass(jakarta.servlet.http.HttpServletRequest request) {
        String jwt = request.getHeader(org.springframework.http.HttpHeaders.AUTHORIZATION);
        if (jwt == null || !jwt.startsWith("Bearer ")) return org.springframework.http.ResponseEntity.status(401).build();

        String email = extractEmailFromJwt(request);
        String dept = extractDeptFromJwt(request);

        // Step 1: Regular auto-detect via facultyMapJson (existing logic)
        java.util.Optional<com.edusphere.attendance.dto.CurrentClassResponse> result = 
            currentClassDetectionService.detectCurrentClass(email, dept, jwt);

        // Step 2: If regular detect finds nothing, try substitution lookup
        if (result.isEmpty()) {
            result = substitutionDetectionService.detectSubstitution(email);
        }

        // Step 3: Still nothing — return 204
        if (result.isEmpty()) {
            return org.springframework.http.ResponseEntity.status(org.springframework.http.HttpStatus.NO_CONTENT).build();
        }

        return org.springframework.http.ResponseEntity.ok(result.get());
    }

    private String extractRoleFromJwt(jakarta.servlet.http.HttpServletRequest request) {
        try {
            String authHeader = request.getHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer ")) return null;
            String token = authHeader.substring(7);
            List<String> roles = jwtUtil.extractRoles(token);
            return roles.isEmpty() ? null : roles.get(0).replace("ROLE_", "");
        } catch (Exception e) {
            return null;
        }
    }

    @GetMapping("/subjects")
    @PreAuthorize("hasAnyRole('FACULTY', 'CLASS_TUTOR', 'HOD')")
    public ResponseEntity<?> getAssignedSubjects(
            @RequestParam String department,
            @RequestParam(required = false) String semester,
            jakarta.servlet.http.HttpServletRequest request) {
        try {
            String email = extractEmailFromJwt(request);
            if (email == null) return ResponseEntity.status(401).body("Unauthorized");
            
            String authHeader = request.getHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401).body("Missing token");
            }
            String jwtToken = authHeader.substring(7);
            
            Integer semInt = (semester != null && !semester.isEmpty()) ? Integer.parseInt(semester) : 1;
            return ResponseEntity.ok(timetableClient.getSubjects(department, semInt, jwtToken));
        } catch (Exception e) {
            return ResponseEntity.ok(java.util.Collections.emptyList());
        }
    }

    @GetMapping("/students")
    @PreAuthorize("hasAnyRole('FACULTY', 'CLASS_TUTOR', 'HOD')")
    public ResponseEntity<?> getStudentsForMarking(
            @RequestParam String department,
            @RequestParam Integer semester,
            jakarta.servlet.http.HttpServletRequest request) {
        String email = extractEmailFromJwt(request);
        if (email == null) return ResponseEntity.status(401).body("Unauthorized");
        try {
            List<com.edusphere.attendanceservice.dto.StudentDto> students = studentServiceClient
                    .getStudentsByDepartmentAndSemester(department, semester);
            List<Map<String, Object>> result = students.stream().map(s -> {
                Map<String, Object> m = new HashMap<>();
                m.put("studentId", s.getId());
                m.put("name", s.getName());
                m.put("rollNo", s.getRollNo());
                return m;
            }).collect(Collectors.toList());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.ok(java.util.Collections.emptyList());
        }
    }

    @PostMapping("/mark")
    @PreAuthorize("hasAnyRole('FACULTY', 'CLASS_TUTOR', 'HOD')")
    public ResponseEntity<AttendanceMarkResponse> markAttendance(
            @Valid @RequestBody AttendanceMarkRequest request,
            HttpServletRequest httpRequest) {

        String markedBy = jwtUtil.extractUsername(
            httpRequest.getHeader(HttpHeaders.AUTHORIZATION).substring(7)
        );

        AttendanceMarkResponse response = attendanceService.markAttendance(request, markedBy);

        HttpStatus status = response.getFailed() > 0
            ? HttpStatus.MULTI_STATUS
            : HttpStatus.OK;

        return ResponseEntity.status(status).body(response);
    }

    @PostMapping("/submit")
    @PreAuthorize("hasAnyRole('FACULTY', 'CLASS_TUTOR', 'HOD')")
    public ResponseEntity<AttendanceMarkResponse> submitAttendance(
            @Valid @RequestBody AttendanceMarkRequest request,
            HttpServletRequest httpRequest) {
        return markAttendance(request, httpRequest);
    }

    @GetMapping("/history")
    @PreAuthorize("hasAnyRole('FACULTY', 'CLASS_TUTOR', 'HOD')")
    public ResponseEntity<List<Map<String, Object>>> getAttendanceHistory(
            @RequestParam String department,
            jakarta.servlet.http.HttpServletRequest request) {
        String facultyName = extractNameFromJwt(request);
        String facultyEmail = extractEmailFromJwt(request);
        String identifier = facultyName != null ? facultyName : facultyEmail;
        return ResponseEntity.ok(attendanceService.getAttendanceHistory(identifier, department));
    }

    @GetMapping("/session-details")
    @PreAuthorize("hasAnyRole('FACULTY', 'CLASS_TUTOR', 'HOD')")
    public ResponseEntity<List<AttendanceRecord>> getSessionDetails(
            @RequestParam String subjectCode,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam Integer period) {
        return ResponseEntity.ok(attendanceService.getMarkedRecords(subjectCode, date, period));
    }

    @GetMapping("/marked")
    @PreAuthorize("hasAnyRole('FACULTY', 'CLASS_TUTOR', 'HOD')")
    public ResponseEntity<List<AttendanceRecord>> getMarkedRecords(
            @RequestParam String subjectCode,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam Integer period) {
        return ResponseEntity.ok(attendanceService.getMarkedRecords(subjectCode, date, period));
    }

    @PatchMapping("/correct/{recordId}")
    @PreAuthorize("hasAnyRole('FACULTY', 'CLASS_TUTOR', 'HOD')")
    public ResponseEntity<?> correctRecord(
            @PathVariable Long recordId,
            @RequestBody Map<String, String> body,
            jakarta.servlet.http.HttpServletRequest request) {
        String facultyEmail = extractEmailFromJwt(request);
        if (facultyEmail == null) return ResponseEntity.status(401).body("Unauthorized");
        return ResponseEntity.ok(attendanceService.correctRecord(recordId, body.get("status"), facultyEmail));
    }

    // --- Tutor Endpoints ---
    @GetMapping("/tutor/class-summary")
    @PreAuthorize("hasRole('CLASS_TUTOR')")
    public ResponseEntity<List<Map<String, Object>>> getClassSummary(
            @RequestParam String department,
            @RequestParam String semester) {
        return ResponseEntity.ok(attendanceService.getClassSummary(department, semester));
    }

    @GetMapping("/tutor/leave-requests")
    @PreAuthorize("hasRole('CLASS_TUTOR')")
    public ResponseEntity<List<Map<String, Object>>> getPendingLeaveRequests(
            @RequestParam String department,
            @RequestParam String semester) {
        return ResponseEntity.ok(attendanceService.getPendingLeaveRequests(department, semester));
    }

    @PatchMapping("/tutor/leave/{leaveId}")
    @PreAuthorize("hasRole('CLASS_TUTOR')")
    public ResponseEntity<Map<String, String>> updateLeaveStatus(
            @PathVariable Long leaveId,
            @RequestBody Map<String, String> body) {
        attendanceService.updateLeaveStatus(leaveId, body.get("status"), body.get("remarks"));
        return ResponseEntity.ok(Map.of("message", "Leave status updated"));
    }

    // --- HOD Endpoints ---
    @GetMapping("/hod/at-risk")
    @PreAuthorize("hasRole('HOD')")
    public ResponseEntity<List<Map<String, Object>>> getAtRiskStudents(
            @RequestParam String department,
            @RequestParam(defaultValue = "75.0") Double threshold) {
        return ResponseEntity.ok(attendanceService.getAtRiskStudents(department, threshold));
    }

    @GetMapping("/hod/summary")
    @PreAuthorize("hasRole('HOD')")
    public ResponseEntity<Map<String, Object>> getHODSummary(@RequestParam String department) {
        return ResponseEntity.ok(attendanceService.getHODSummary(department));
    }

    @PostMapping("/hod/notify")
    @PreAuthorize("hasRole('HOD')")
    public ResponseEntity<Map<String, String>> notifyStudents(@RequestBody Map<String, Object> body) {
        List<Long> studentIds = ((List<Number>) body.get("studentIds")).stream().map(Number::longValue).collect(Collectors.toList());
        String message = (String) body.get("message");
        attendanceService.notifyStudents(studentIds, message);
        return ResponseEntity.ok(Map.of("message", "Notifications sent"));
    }

    // --- Student Endpoints ---
    @GetMapping("/student/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<?> getMyAttendance(jakarta.servlet.http.HttpServletRequest request) {
        String email = extractEmailFromJwt(request);
        if (email == null) return ResponseEntity.status(401).body("Unauthorized");
        return ResponseEntity.ok(attendanceService.getMyAttendance(email));
    }

    @GetMapping("/student/me/calendar")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<Map<String, Object>>> getMyCalendar(
            jakarta.servlet.http.HttpServletRequest request,
            @RequestParam String month) {
        String email = extractEmailFromJwt(request);
        if (email == null) return ResponseEntity.ok(java.util.Collections.emptyList());
        try {
            YearMonth ym = YearMonth.parse(month);
            return ResponseEntity.ok(attendanceService.getMyCalendar(email, ym));
        } catch (Exception e) {
            return ResponseEntity.ok(java.util.Collections.emptyList());
        }
    }

    // --- Enhancement 1: Auto-load Current Class ---
    @GetMapping("/faculty/current-class")
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<?> getCurrentClass(jakarta.servlet.http.HttpServletRequest request, @RequestParam(required = false) String department) {
        String email = extractEmailFromJwt(request);
        if (email == null) return ResponseEntity.status(401).body("Unauthorized");
        // If department is null, we assume faculty department from role? For now use a default or pass it.
        return ResponseEntity.ok(attendanceService.getCurrentClassForFaculty(email, department != null ? department : "IT"));
    }

    // --- Enhancement 3: Analytics ---
    @GetMapping("/analytics")
    @PreAuthorize("hasAnyRole('FACULTY', 'HOD', 'CLASS_TUTOR')")
    public ResponseEntity<?> getAnalytics(@RequestParam String department, @RequestParam(required = false) String semester) {
        try {
            Integer semInt = (semester != null && !semester.isEmpty()) ? Integer.parseInt(semester) : null;
            return ResponseEntity.ok(attendanceService.getAnalytics(department, semInt));
        } catch (Exception e) {
            return ResponseEntity.ok(new com.edusphere.attendanceservice.dto.AttendanceAnalyticsDTO());
        }
    }

    // --- Enhancement 4: Risk Detection ---
    @GetMapping("/risk")
    @PreAuthorize("hasAnyRole('FACULTY', 'HOD', 'CLASS_TUTOR')")
    public ResponseEntity<?> getRiskData(@RequestParam String department, @RequestParam(required = false) String semester) {
        try {
            Integer semInt = (semester != null && !semester.isEmpty()) ? Integer.parseInt(semester) : null;
            return ResponseEntity.ok(attendanceService.getRiskData(department, semInt));
        } catch (Exception e) {
            return ResponseEntity.ok(new com.edusphere.attendanceservice.dto.AtRiskStudentDTO());
        }
    }

    // --- Enhancement 6: Edit Flow ---
    @PostMapping("/edit-request")
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<?> requestEdit(@RequestBody Map<String, Object> body, jakarta.servlet.http.HttpServletRequest request) {
        String email = extractEmailFromJwt(request);
        Long recordId = ((Number) body.get("recordId")).longValue();
        String newStatus = (String) body.get("newStatus");
        String reason = (String) body.get("reason");
        attendanceService.requestAttendanceEdit(recordId, newStatus, reason, email);
        return ResponseEntity.ok(Map.of("message", "Edit request submitted to HOD"));
    }

    @GetMapping("/hod/edit-requests")
    @PreAuthorize("hasRole('HOD')")
    public ResponseEntity<?> getPendingEdits(@RequestParam String department) {
        return ResponseEntity.ok(attendanceService.getPendingEditRequests(department));
    }

    @PatchMapping("/hod/edit-requests/{id}")
    @PreAuthorize("hasRole('HOD')")
    public ResponseEntity<?> processEdit(@PathVariable Long id, @RequestBody Map<String, String> body, jakarta.servlet.http.HttpServletRequest request) {
        String approvedBy = extractEmailFromJwt(request);
        attendanceService.processEditRequest(id, body.get("status"), body.get("remarks"), approvedBy);
        return ResponseEntity.ok(Map.of("message", "Edit request processed"));
    }

    @PatchMapping("/hod/leave/{leaveId}")
    @PreAuthorize("hasRole('HOD')")
    public ResponseEntity<?> hodUpdateLeaveStatus(@PathVariable Long leaveId, @RequestBody Map<String, String> body) {
        attendanceService.updateLeaveStatus(leaveId, body.get("status"), body.get("remarks"));
        return ResponseEntity.ok(Map.of("message", "Leave status updated by HOD"));
    }

    @PostMapping("/leave")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<?> applyLeave(
            jakarta.servlet.http.HttpServletRequest request,
            @RequestBody Map<String, Object> body) {
        String email = extractEmailFromJwt(request);
        if (email == null) return ResponseEntity.status(401).body("Unauthorized");
        LocalDate start = LocalDate.parse(body.get("startDate").toString());
        LocalDate end = LocalDate.parse(body.get("endDate").toString());
        String reason = body.get("reason").toString();
        String type = body.getOrDefault("leaveType", "LEAVE").toString();
        return ResponseEntity.ok(attendanceService.applyLeave(email, start, end, reason, type));
    }

    @GetMapping("/notifications")
    public ResponseEntity<?> getNotifications(jakarta.servlet.http.HttpServletRequest request) {
        String email = extractEmailFromJwt(request);
        if (email == null) return ResponseEntity.status(401).body("Unauthorized");
        return ResponseEntity.ok(attendanceNotificationRepository.findByRecipientEmailOrderByCreatedAtDesc(email));
    }

    @GetMapping("/hod/notifications")
    public ResponseEntity<?> getHodNotifications(
            @RequestParam String department,
            jakarta.servlet.http.HttpServletRequest request) {
        String email = extractEmailFromJwt(request);
        if (email == null) return ResponseEntity.status(401).body("Unauthorized");
        return ResponseEntity.ok(attendanceNotificationRepository.findByRecipientEmailOrderByCreatedAtDesc(email));
    }

    @GetMapping("/summary/{studentId}")
    public ResponseEntity<com.edusphere.attendanceservice.model.AttendanceSummary> getStudentSummary(@PathVariable Long studentId) {
        com.edusphere.attendanceservice.model.AttendanceSummary summary = attendanceService.getStudentSummary(studentId);
        if (summary == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(summary);
    }
}
