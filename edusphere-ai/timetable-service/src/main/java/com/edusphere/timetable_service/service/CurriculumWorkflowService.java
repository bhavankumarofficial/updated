package com.edusphere.timetable_service.service;

import com.edusphere.timetable_service.entity.CurriculumNotification;
import com.edusphere.timetable_service.entity.CurriculumStatus;
import com.edusphere.timetable_service.entity.CurriculumSubject;
import com.edusphere.timetable_service.repository.CurriculumNotificationRepository;
import com.edusphere.timetable_service.repository.CurriculumSubjectRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.*;

import org.springframework.jdbc.core.JdbcTemplate;
import jakarta.annotation.PostConstruct;

@Service
@RequiredArgsConstructor
@Slf4j
public class CurriculumWorkflowService {

    private final CurriculumSubjectRepository curriculumRepo;
    private final CurriculumNotificationRepository notificationRepo;

    // ── Helpers ────────────────────────────────────────────────────────────────

    /**
     * Returns the first CurriculumSubject for a dept+sem (used to read status).
     * Returns null safely if no curriculum exists for that slot.
     */
    private CurriculumSubject getRepresentative(String dept, Integer sem) {
        List<CurriculumSubject> list = curriculumRepo.findByDeptAndSemOrderById(dept, sem);
        if (list == null || list.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                "No curriculum found for " + dept + " Semester " + sem
                + ". Please upload or create a curriculum first.");
        }
        return list.get(0);
    }

    /**
     * Safely fetch status without throwing — returns NONE sentinel when empty.
     */
    private CurriculumSubject getRepresentativeSafe(String dept, Integer sem) {
        List<CurriculumSubject> list = curriculumRepo.findByDeptAndSemOrderById(dept, sem);
        return (list == null || list.isEmpty()) ? null : list.get(0);
    }

    private void assertStatus(CurriculumSubject rep, CurriculumStatus required, String action) {
        if (rep.getStatus() != required) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Curriculum for " + rep.getDepartment() + " Sem " + rep.getSemester()
                + " must be in " + required.name() + " state to " + action
                + ". Current state: " + rep.getStatus().name());
        }
    }

    private void notify(String recipientRole, String recipientDept,
                        String message, String dept, Integer sem, String eventType) {
        try {
            CurriculumNotification n = CurriculumNotification.builder()
                .recipientRole(recipientRole)
                .recipientDept(recipientDept)
                .message(message)
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .department(dept)
                .semester(sem)
                .eventType(eventType)
                .build();
            notificationRepo.save(n);
            log.info("📢 Notification → [{}] {}: {}", recipientRole, recipientDept, message);
        } catch (Exception e) {
            // Never let a notification failure break the main workflow operation
            log.warn("⚠️ Notification save failed (non-fatal): {}", e.getMessage());
        }
    }

    // ── Workflow Operations ────────────────────────────────────────────────────

    @Transactional
    public Map<String, Object> submit(String dept, Integer sem, String hodName) {
        String deptUpper = dept.toUpperCase();
        List<CurriculumSubject> subjects = curriculumRepo.findByDepartmentAndSemester(deptUpper, sem);
        
        if (subjects == null || subjects.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                "No curriculum found for " + deptUpper + " Semester " + sem);
        }

        CurriculumSubject rep = subjects.get(0);
        // Allow re-submission from DRAFT or REJECTED
        if (rep.getStatus() != CurriculumStatus.DRAFT
                && rep.getStatus() != CurriculumStatus.REJECTED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Curriculum must be in DRAFT or REJECTED state to submit. Current: "
                + rep.getStatus().name());
        }

        LocalDateTime now = LocalDateTime.now();
        for (CurriculumSubject s : subjects) {
            s.setStatus(CurriculumStatus.PENDING_REVIEW);
            s.setSubmittedAt(now);
            s.setSubmittedBy(hodName);
        }
        curriculumRepo.saveAll(subjects);

        notify("PRINCIPAL", null,
            hodName + " submitted curriculum for " + deptUpper
            + " Semester " + sem + " for your review.",
            deptUpper, sem, "SUBMITTED");

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Curriculum submitted for review");
        response.put("dept", deptUpper);
        response.put("semester", sem);
        response.put("status", "PENDING_REVIEW");
        return response;
    }

    @Transactional
    public Map<String, Object> approve(String dept, Integer sem,
                                       String principalName, String remarks) {
        String deptUpper = dept.toUpperCase();
        List<CurriculumSubject> subjects = curriculumRepo.findByDepartmentAndSemester(deptUpper, sem);
        if (subjects == null || subjects.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Curriculum not found");
        }

        CurriculumSubject rep = subjects.get(0);
        assertStatus(rep, CurriculumStatus.PENDING_REVIEW, "approve");

        LocalDateTime now = LocalDateTime.now();
        for (CurriculumSubject s : subjects) {
            s.setStatus(CurriculumStatus.APPROVED);
            s.setReviewedAt(now);
            s.setReviewedBy(principalName);
            s.setPrincipalRemarks(remarks != null ? remarks : "");
        }
        curriculumRepo.saveAll(subjects);

        notify("HOD", deptUpper,
            "✅ Your curriculum for " + deptUpper + " Semester " + sem
            + " has been approved by " + principalName + ".",
            deptUpper, sem, "APPROVED");

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Curriculum approved");
        response.put("dept", deptUpper);
        response.put("semester", sem);
        response.put("status", "APPROVED");
        return response;
    }

    @Transactional
    public Map<String, Object> reject(String dept, Integer sem,
                                      String principalName, String remarks) {
        String deptUpper = dept.toUpperCase();
        if (remarks == null || remarks.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rejection remarks are required.");
        }
        
        List<CurriculumSubject> subjects = curriculumRepo.findByDepartmentAndSemester(deptUpper, sem);
        if (subjects == null || subjects.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Curriculum not found");
        }

        CurriculumSubject rep = subjects.get(0);
        assertStatus(rep, CurriculumStatus.PENDING_REVIEW, "reject");

        LocalDateTime now = LocalDateTime.now();
        for (CurriculumSubject s : subjects) {
            s.setStatus(CurriculumStatus.REJECTED);
            s.setReviewedAt(now);
            s.setReviewedBy(principalName);
            s.setPrincipalRemarks(remarks);
        }
        curriculumRepo.saveAll(subjects);

        notify("HOD", deptUpper,
            "❌ Your curriculum for " + deptUpper + " Semester " + sem
            + " was rejected by " + principalName + ". Remarks: " + remarks,
            deptUpper, sem, "REJECTED");

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Curriculum rejected");
        response.put("dept", deptUpper);
        response.put("semester", sem);
        response.put("status", "REJECTED");
        response.put("remarks", remarks);
        return response;
    }

    @Transactional
    public Map<String, Object> publish(String dept, Integer sem, String hodName) {
        String deptUpper = dept.toUpperCase();
        List<CurriculumSubject> subjects = curriculumRepo.findByDepartmentAndSemester(deptUpper, sem);
        if (subjects == null || subjects.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Curriculum not found");
        }

        CurriculumSubject rep = subjects.get(0);
        assertStatus(rep, CurriculumStatus.APPROVED, "publish");

        LocalDateTime now = LocalDateTime.now();
        for (CurriculumSubject s : subjects) {
            s.setStatus(CurriculumStatus.PUBLISHED);
            s.setPublishedAt(now);
        }
        curriculumRepo.saveAll(subjects);

        notify("PRINCIPAL", null,
            hodName + " published the approved curriculum for "
            + deptUpper + " Semester " + sem + ".",
            deptUpper, sem, "PUBLISHED");

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Curriculum published successfully");
        response.put("dept", deptUpper);
        response.put("semester", sem);
        response.put("status", "PUBLISHED");
        return response;
    }

    /** Returns one representative row per pending dept+sem group */
    public List<Map<String, Object>> getPendingCurricula() {
        List<CurriculumSubject> pending =
            curriculumRepo.findDistinctDeptSemPending(CurriculumStatus.PENDING_REVIEW);
        List<Map<String, Object>> result = new ArrayList<>();
        for (CurriculumSubject c : pending) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("department", c.getDepartment());
            entry.put("semester", c.getSemester());
            entry.put("status", c.getStatus().name());
            entry.put("submittedBy",
                c.getSubmittedBy() != null ? c.getSubmittedBy() : "");
            entry.put("submittedAt", c.getSubmittedAt());
            entry.put("principalRemarks",
                c.getPrincipalRemarks() != null ? c.getPrincipalRemarks() : "");
            List<CurriculumSubject> subjects = curriculumRepo
                .findByDepartmentAndSemester(c.getDepartment(), c.getSemester());
            entry.put("subjects", subjects);
            result.add(entry);
        }
        return result;
    }

    /** Returns a history of all curricula that are NOT in DRAFT or PENDING_REVIEW state */
    public List<Map<String, Object>> getHistory() {
        log.info("📜 Fetching curriculum workflow history...");
        List<CurriculumSubject> all = curriculumRepo.findAll();
        log.info("📊 Total Curriculum Subjects in DB: {}", all.size());
        
        // Debug: Count by status
        Map<CurriculumStatus, Integer> statusCounts = new HashMap<>();
        for (CurriculumSubject c : all) {
            statusCounts.put(c.getStatus(), statusCounts.getOrDefault(c.getStatus(), 0) + 1);
        }
        log.info("📈 Status Breakdown: {}", statusCounts);

        // Group by Dept + Sem
        Map<String, List<CurriculumSubject>> groups = new LinkedHashMap<>();
        for (CurriculumSubject c : all) {
            String key = c.getDepartment() + "|" + c.getSemester();
            groups.computeIfAbsent(key, k -> new ArrayList<>()).add(c);
        }
        log.info("📁 Grouped into {} dept/sem sessions", groups.size());

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map.Entry<String, List<CurriculumSubject>> entry : groups.entrySet()) {
            List<CurriculumSubject> subjects = entry.getValue();
            if (subjects == null || subjects.isEmpty()) continue;

            CurriculumSubject rep = subjects.get(0);
            CurriculumStatus status = rep.getStatus();
            
            log.info("🔍 Processing history for session {} | Status: {} | Subjects: {}", entry.getKey(), status, subjects.size());

            // History includes: APPROVED, REJECTED, PUBLISHED
            // We explicitly check for these to avoid any confusion
            boolean isHistory = (status == CurriculumStatus.APPROVED || 
                                status == CurriculumStatus.REJECTED || 
                                status == CurriculumStatus.PUBLISHED);

            if (!isHistory) {
                log.info("⏭️ Skipping non-history session {} (Status: {})", entry.getKey(), status);
                continue;
            }

            Map<String, Object> session = new LinkedHashMap<>();
            session.put("department", rep.getDepartment());
            session.put("semester", rep.getSemester());
            session.put("status", status.name());
            session.put("submittedBy", rep.getSubmittedBy() != null ? rep.getSubmittedBy() : "");
            session.put("submittedAt", rep.getSubmittedAt());
            session.put("reviewedBy", rep.getReviewedBy() != null ? rep.getReviewedBy() : "");
            session.put("reviewedAt", rep.getReviewedAt());
            session.put("publishedAt", rep.getPublishedAt());
            session.put("principalRemarks", rep.getPrincipalRemarks() != null ? rep.getPrincipalRemarks() : "");
            session.put("subjects", subjects);
            result.add(session);
            log.info("✅ Added session {} to history", entry.getKey());
        }

        // Sort by reviewedAt/publishedAt descending
        result.sort((a, b) -> {
            LocalDateTime ta = (LocalDateTime) (a.get("publishedAt") != null ? a.get("publishedAt") : a.get("reviewedAt"));
            LocalDateTime tb = (LocalDateTime) (b.get("publishedAt") != null ? b.get("publishedAt") : b.get("reviewedAt"));
            if (ta == null && tb == null) return 0;
            if (ta == null) return 1;
            if (tb == null) return -1;
            return tb.compareTo(ta);
        });

        return result;
    }

    /** Returns only groups where every subject is PUBLISHED */
    public List<Map<String, Object>> getPublishedByDept(String dept) {
        String deptUpper = dept.toUpperCase();
        List<CurriculumSubject> all =
            curriculumRepo.findByDepartment(deptUpper);
        Map<Integer, List<CurriculumSubject>> bySem = new LinkedHashMap<>();
        for (CurriculumSubject c : all) {
            bySem.computeIfAbsent(c.getSemester(), k -> new ArrayList<>()).add(c);
        }
        List<Map<String, Object>> result = new ArrayList<>();
        for (Map.Entry<Integer, List<CurriculumSubject>> entry : bySem.entrySet()) {
            boolean allPublished = entry.getValue().stream()
                .allMatch(s -> s.getStatus() == CurriculumStatus.PUBLISHED);
            if (allPublished) {
                Map<String, Object> group = new LinkedHashMap<>();
                group.put("department", deptUpper);
                group.put("semester", entry.getKey());
                group.put("status", "PUBLISHED");
                group.put("subjects", entry.getValue());
                result.add(group);
            }
        }
        return result;
    }

    /**
     * Returns the current workflow metadata for a dept+sem.
     * Never throws — returns status=NONE when no curriculum exists.
     */
    public Map<String, Object> getWorkflowStatus(String dept, Integer sem) {
        String deptUpper = dept.toUpperCase();
        CurriculumSubject rep = getRepresentativeSafe(deptUpper, sem);
        if (rep == null) {
            return Map.of(
                "status", "NONE",
                "department", deptUpper,
                "semester", sem
            );
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("department", deptUpper);
        result.put("semester", sem);
        result.put("status", rep.getStatus().name());
        result.put("submittedBy",
            rep.getSubmittedBy() != null ? rep.getSubmittedBy() : "");
        result.put("submittedAt",
            rep.getSubmittedAt() != null ? rep.getSubmittedAt().toString() : "");
        result.put("reviewedBy",
            rep.getReviewedBy() != null ? rep.getReviewedBy() : "");
        result.put("reviewedAt",
            rep.getReviewedAt() != null ? rep.getReviewedAt().toString() : "");
        result.put("principalRemarks",
            rep.getPrincipalRemarks() != null ? rep.getPrincipalRemarks() : "");
        result.put("publishedAt",
            rep.getPublishedAt() != null ? rep.getPublishedAt().toString() : "");
        return result;
    }
}
