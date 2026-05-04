package com.edusphere.timetable_service.controller;

import com.edusphere.timetable_service.entity.CurriculumNotification;
import com.edusphere.timetable_service.entity.CurriculumStatus;
import com.edusphere.timetable_service.entity.CurriculumSubject;
import com.edusphere.timetable_service.repository.CurriculumNotificationRepository;
import com.edusphere.timetable_service.repository.CurriculumSubjectRepository;
import com.edusphere.timetable_service.security.JwtUtil;
import com.edusphere.timetable_service.service.CurriculumWorkflowService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@RestController
@RequestMapping("/api/timetable/curriculum")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*", allowedHeaders = "*",
    methods = {RequestMethod.GET, RequestMethod.POST,
               RequestMethod.PUT, RequestMethod.DELETE,
               RequestMethod.PATCH, RequestMethod.OPTIONS})
public class CurriculumWorkflowController {

    private final CurriculumWorkflowService workflowService;
    private final CurriculumSubjectRepository curriculumRepo;
    private final CurriculumNotificationRepository notificationRepo;
    private final JwtUtil jwtUtil;

    // ── OPTIONS preflight ──────────────────────────────────────────────────────
    @RequestMapping(method = RequestMethod.OPTIONS, value = "/**")
    public ResponseEntity<?> handleOptions() {
        return ResponseEntity.ok().build();
    }

    // ── GET /api/timetable/curriculum/workflow-status/{dept}/{sem} ─────────────
    /** Returns the current workflow state for a dept+sem (HOD/Principal view) */
    @GetMapping("/workflow-status/{dept}/{sem}")
    public ResponseEntity<?> getWorkflowStatus(@PathVariable("dept") String dept,
                                                @PathVariable("sem") Integer sem) {
        return ResponseEntity.ok(workflowService.getWorkflowStatus(dept, sem));
    }

    // ── PATCH /api/timetable/curriculum/submit/{dept}/{sem} ───────────────────
    /** HOD: Submit a DRAFT or REJECTED curriculum for Principal review */
    @PatchMapping("/submit/{dept}/{sem}")
    public ResponseEntity<?> submitForReview(@PathVariable("dept") String dept,
                                              @PathVariable("sem") Integer sem,
                                              HttpServletRequest request) {
        String token = JwtUtil.extractTokenFromRequest(request);
        String role = jwtUtil.extractRole(token);
        String userDept = jwtUtil.extractDepartment(token);
        String hodName = jwtUtil.extractName(token);

        log.info("🚀 Curriculum Submit Request | User: {} | Role: {} | Dept: {} | Target Dept: {} | Sem: {}", 
            hodName, role, userDept, dept, sem);

        if (!"HOD".equals(role) && !"SUPER_ADMIN".equals(role)) {
            log.warn("⛔ Submit Access Denied: User role {} is not HOD or SUPER_ADMIN", role);
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only HOD can submit curriculum for review.");
        }

        // HOD can only submit their own department's curriculum
        // We use a lenient check: either they match exactly, or one contains the other
        boolean deptMatch = dept.equalsIgnoreCase(userDept) || 
                          (userDept.length() > 1 && dept.toUpperCase().contains(userDept.toUpperCase())) ||
                          (dept.length() > 1 && userDept.toUpperCase().contains(dept.toUpperCase()));

        if ("HOD".equals(role) && !deptMatch) {
            log.warn("⛔ Dept Mismatch for HOD Submit: Token Dept '{}' vs Request Dept '{}'", userDept, dept);
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "You can only submit curriculum for your own department (" + userDept + ").");
        }
        return ResponseEntity.ok(workflowService.submit(dept, sem, hodName));
    }

    // ── PATCH /api/timetable/curriculum/approve/{dept}/{sem} ──────────────────
    /** Principal: Approve a PENDING_REVIEW curriculum */
    @PatchMapping("/approve/{dept}/{sem}")
    public ResponseEntity<?> approve(@PathVariable("dept") String dept,
                                      @PathVariable("sem") Integer sem,
                                      @RequestBody(required = false) Map<String, Object> body,
                                      HttpServletRequest request) {
        String token = JwtUtil.extractTokenFromRequest(request);
        String role = jwtUtil.extractRole(token);
        String principalName = jwtUtil.extractName(token);

        log.info("📢 Curriculum Approval Request | Principal: {} | Role: {} | Dept: {} | Sem: {}", 
            principalName, role, dept, sem);

        if (!"PRINCIPAL".equals(role) && !"SUPER_ADMIN".equals(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only Principal can approve curriculum.");
        }
        String remarks = body != null ? (String) body.getOrDefault("remarks", "") : "";
        return ResponseEntity.ok(workflowService.approve(dept, sem, principalName, remarks));
    }

    // ── PATCH /api/timetable/curriculum/reject/{dept}/{sem} ───────────────────
    /** Principal: Reject a PENDING_REVIEW curriculum with mandatory remarks */
    @PatchMapping("/reject/{dept}/{sem}")
    public ResponseEntity<?> reject(@PathVariable("dept") String dept,
                                     @PathVariable("sem") Integer sem,
                                     @RequestBody Map<String, Object> body,
                                     HttpServletRequest request) {
        String token = JwtUtil.extractTokenFromRequest(request);
        String role = jwtUtil.extractRole(token);
        String principalName = jwtUtil.extractName(token);

        log.info("📢 Curriculum Rejection Request | Principal: {} | Role: {} | Dept: {} | Sem: {}", 
            principalName, role, dept, sem);

        if (!"PRINCIPAL".equals(role) && !"SUPER_ADMIN".equals(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only Principal can reject curriculum.");
        }
        String remarks = (String) body.getOrDefault("remarks", "");
        if (remarks.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Rejection remarks are required."));
        }
        return ResponseEntity.ok(workflowService.reject(dept, sem, principalName, remarks));
    }

    // ── PATCH /api/timetable/curriculum/publish/{dept}/{sem} ──────────────────
    /** HOD: Publish an APPROVED curriculum to students/faculty */
    @PatchMapping("/publish/{dept}/{sem}")
    public ResponseEntity<?> publish(@PathVariable("dept") String dept,
                                      @PathVariable("sem") Integer sem,
                                      HttpServletRequest request) {
        String token = JwtUtil.extractTokenFromRequest(request);
        String role = jwtUtil.extractRole(token);
        String userDept = jwtUtil.extractDepartment(token);
        String hodName = jwtUtil.extractName(token);

        if (!"HOD".equals(role) && !"SUPER_ADMIN".equals(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only HOD can publish curriculum.");
        }
        if ("HOD".equals(role) && !dept.toUpperCase().equals(userDept.toUpperCase())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "You can only publish curriculum for your own department (" + userDept + ").");
        }
        return ResponseEntity.ok(workflowService.publish(dept, sem, hodName));
    }

    // ── GET /api/timetable/curriculum/pending ─────────────────────────────────
    /** Principal only: Returns all curricula in PENDING_REVIEW state */
    @GetMapping
    public List<CurriculumSubject> getAllCurricula() {
        // Returns all curriculum records (simplified for DepartmentPage visibility)
        return curriculumRepo.findAll();
    }

    @GetMapping("/pending")
    public ResponseEntity<?> getPending(HttpServletRequest request) {
        String token = JwtUtil.extractTokenFromRequest(request);
        String role = jwtUtil.extractRole(token);
        if (!"PRINCIPAL".equals(role) && !"SUPER_ADMIN".equals(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "Only Principal can view pending curriculum reviews.");
        }
        return ResponseEntity.ok(workflowService.getPendingCurricula());
    }

    @GetMapping("/history")
    public ResponseEntity<?> getHistory(HttpServletRequest request) {
        String token = JwtUtil.extractTokenFromRequest(request);
        String role = jwtUtil.extractRole(token);
        String userDept = jwtUtil.extractDepartment(token);

        List<Map<String, Object>> history = workflowService.getHistory();
        log.info("📜 History retrieved from service: {} items", history.size());

        // If HOD, filter by department (lenient match)
        if ("HOD".equals(role)) {
            String finalUserDept = userDept != null ? userDept.toUpperCase() : "";
            history = history.stream()
                .filter(h -> {
                    String hDept = h.get("department").toString().toUpperCase();
                    return hDept.equals(finalUserDept) || hDept.contains(finalUserDept) || finalUserDept.contains(hDept);
                })
                .toList();
            log.info("📂 Filtered history for HOD (Dept: {}): {} items", userDept, history.size());
        }

        return ResponseEntity.ok(history);
    }

    // ── GET /api/timetable/curriculum/department/{dept} ───────────────────────
    /** Students/Faculty: Returns only PUBLISHED curricula for a department */
    @GetMapping("/department/{dept}")
    public ResponseEntity<?> getPublishedForDept(@PathVariable("dept") String dept) {
        return ResponseEntity.ok(workflowService.getPublishedByDept(dept));
    }

    // ── GET /api/timetable/curriculum/notifications ───────────────────────────
    /** Returns unread notifications for the current user's role */
    @GetMapping("/notifications")
    public ResponseEntity<?> getNotifications(HttpServletRequest request) {
        String token = JwtUtil.extractTokenFromRequest(request);
        if (token == null) return ResponseEntity.ok(List.of());
        String role = jwtUtil.extractRole(token);
        String dept = jwtUtil.extractDepartment(token);

        List<CurriculumNotification> notifications;
        if ("PRINCIPAL".equals(role) || "SUPER_ADMIN".equals(role)) {
            notifications = notificationRepo
                .findByRecipientRoleOrderByCreatedAtDesc("PRINCIPAL");
        } else if ("HOD".equals(role) && dept != null && !dept.isBlank()) {
            notifications = notificationRepo
                .findByRecipientRoleAndRecipientDeptOrderByCreatedAtDesc("HOD", dept.toUpperCase());
        } else {
            notifications = List.of();
        }
        return ResponseEntity.ok(notifications);
    }

    // ── PATCH /api/timetable/curriculum/notifications/{id}/read ──────────────
    /** Mark a notification as read */
    @PatchMapping("/notifications/{id}/read")
    public ResponseEntity<?> markRead(@PathVariable("id") Long id) {
        notificationRepo.findById(id).ifPresent(n -> {
            n.setIsRead(true);
            notificationRepo.save(n);
        });
        return ResponseEntity.ok(Map.of("marked", id));
    }

    // ── PATCH /api/timetable/curriculum/notifications/read-all ───────────────
    /** Mark all notifications as read for current user */
    @PatchMapping("/notifications/read-all")
    public ResponseEntity<?> markAllRead(HttpServletRequest request) {
        String token = JwtUtil.extractTokenFromRequest(request);
        if (token == null) return ResponseEntity.ok(Map.of("marked", 0));
        String role = jwtUtil.extractRole(token);
        String dept = jwtUtil.extractDepartment(token);

        List<CurriculumNotification> unread;
        if ("PRINCIPAL".equals(role) || "SUPER_ADMIN".equals(role)) {
            unread = notificationRepo
                .findByRecipientRoleAndIsReadFalseOrderByCreatedAtDesc("PRINCIPAL");
        } else if ("HOD".equals(role) && dept != null && !dept.isBlank()) {
            unread = notificationRepo
                .findByRecipientRoleAndRecipientDeptAndIsReadFalseOrderByCreatedAtDesc(
                    "HOD", dept.toUpperCase());
        } else {
            return ResponseEntity.ok(Map.of("marked", 0));
        }
        unread.forEach(n -> n.setIsRead(true));
        notificationRepo.saveAll(unread);
        return ResponseEntity.ok(Map.of("marked", unread.size()));
    }

    // ── GET /api/timetable/curriculum/{dept}/{sem}/with-status ───────────────
    /** HOD view: curriculum with workflow metadata (status, remarks, timestamps) */
    @GetMapping("/{dept}/{sem}/with-status")
    public ResponseEntity<?> getCurriculumWithStatus(@PathVariable("dept") String dept,
                                                       @PathVariable("sem") Integer sem) {
        String deptUpper = dept.toUpperCase();
        List<CurriculumSubject> subjects = curriculumRepo
            .findByDepartmentAndSemester(deptUpper, sem);
        Map<String, Object> workflowStatus = workflowService.getWorkflowStatus(deptUpper, sem);
        return ResponseEntity.ok(Map.of(
            "subjects", subjects,
            "workflow", workflowStatus
        ));
    }
}
