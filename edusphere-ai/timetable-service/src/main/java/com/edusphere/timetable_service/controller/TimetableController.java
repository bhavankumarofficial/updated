package com.edusphere.timetable_service.controller;

import com.edusphere.timetable_service.entity.CurriculumSubject;
import lombok.extern.slf4j.Slf4j;
import com.edusphere.timetable_service.entity.TimetableEntry;
import com.edusphere.timetable_service.repository.CurriculumSubjectRepository;
import com.edusphere.timetable_service.repository.TimetableEntryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/timetable")
@Slf4j
@CrossOrigin(origins = "*", allowedHeaders = "*",
    methods = {RequestMethod.GET, RequestMethod.POST,
               RequestMethod.PUT, RequestMethod.DELETE,
               RequestMethod.OPTIONS})
public class TimetableController {

    @Autowired
    private CurriculumSubjectRepository curriculumRepo;

    @Autowired
    private TimetableEntryRepository timetableRepo;

    @Autowired
    private com.edusphere.timetable_service.security.JwtUtil jwtUtil;

    @Autowired
    private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    @Autowired
    private jakarta.servlet.http.HttpServletRequest request;

    // ── OPTIONS preflight ──────────────────────────────────────
    @RequestMapping(method = RequestMethod.OPTIONS, value = "/**")
    public ResponseEntity<?> handleOptions() {
        return ResponseEntity.ok().build();
    }

    // ══════════════════════════════════════════════════════════
    // CURRICULUM ENDPOINTS
    // ══════════════════════════════════════════════════════════

    // GET all subjects for a dept + semester
    @GetMapping("/curriculum/{dept}/{sem}")
    public ResponseEntity<?> getCurriculum(
            @PathVariable("dept") String dept,
            @PathVariable("sem") Integer sem) {
        List<CurriculumSubject> list =
            curriculumRepo.findByDepartmentAndSemester(
                dept.toUpperCase(), sem);
        return ResponseEntity.ok(list);
    }

    // GET all semesters that have curriculum for a dept
    @GetMapping("/curriculum/{dept}/semesters")
    public ResponseEntity<?> getAvailableSemesters(
            @PathVariable("dept") String dept) {
        List<CurriculumSubject> all =
            curriculumRepo.findByDepartment(dept.toUpperCase());
        List<Integer> sems = all.stream()
            .map(CurriculumSubject::getSemester)
            .distinct().sorted().toList();
        return ResponseEntity.ok(sems);
    }

    @PostMapping("/curriculum/{dept}/{sem}")
    @Transactional
    public ResponseEntity<?> saveCurriculum(
            @PathVariable("dept") String dept,
            @PathVariable("sem") Integer sem,
            @RequestBody List<Map<String, Object>> subjects) {
        
        String token = com.edusphere.timetable_service.security.JwtUtil.extractTokenFromRequest(request);
        String role = jwtUtil.extractRole(token);
        String userDept = jwtUtil.extractDepartment(token);
        String deptUpper = dept.toUpperCase();

        // Security Guard: Only HOD/Principal/Admin can save
        if (!"HOD".equals(role) && !"PRINCIPAL".equals(role) && !"SUPER_ADMIN".equals(role)) {
            log.warn("⛔ Save Access Denied: Role '{}' is not authorized.", role);
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied. Only HOD or Principal can save curriculum.");
        }
        
        // Department Consistency Guard: HOD can only save their own department
        // We use a lenient check: either they match exactly, or one contains the other (e.g. IT vs Information Technology)
        boolean deptMatch = deptUpper.equalsIgnoreCase(userDept) || 
                          (userDept.length() > 1 && deptUpper.contains(userDept.toUpperCase())) ||
                          (deptUpper.length() > 1 && userDept.toUpperCase().contains(deptUpper));

        if ("HOD".equals(role) && !deptMatch) {
            log.warn("⛔ Dept Mismatch for HOD: Token Dept '{}' vs Request Dept '{}'", userDept, deptUpper);
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are only authorized to manage curriculum for the " + userDept + " department.");
        }

        String hodName = jwtUtil.extractName(token);

        try {
            // Delete existing entries for this specific (dept, sem) to ensure consistency
            curriculumRepo.deleteByDepartmentAndSemester(deptUpper, sem);
            curriculumRepo.flush();

            for (Map<String, Object> s : subjects) {
                CurriculumSubject cs = new CurriculumSubject();
                cs.setDepartment(deptUpper);
                cs.setSemester(sem);
                cs.setSubjectCode(s.getOrDefault("subjectCode", s.getOrDefault("code", "")).toString().trim().toUpperCase());
                cs.setAcronym(s.getOrDefault("acronym", s.getOrDefault("ac", "")).toString().trim().toUpperCase());
                cs.setTitle(s.getOrDefault("title", s.getOrDefault("name", "")).toString().trim());
                cs.setSubjectType(s.getOrDefault("subjectType", s.getOrDefault("type", "PC")).toString().trim().toUpperCase());
                
                try {
                    cs.setLectureHours(Integer.parseInt(s.getOrDefault("lectureHours", s.getOrDefault("L", "0")).toString()));
                    cs.setTutorialHours(Integer.parseInt(s.getOrDefault("tutorialHours", s.getOrDefault("T", "0")).toString()));
                    cs.setPracticalHours(Integer.parseInt(s.getOrDefault("practicalHours", s.getOrDefault("P", "0")).toString()));
                    cs.setCredits(Double.parseDouble(s.getOrDefault("credits", s.getOrDefault("cr", "0")).toString()));
                } catch (Exception ex) {
                    cs.setLectureHours(0); cs.setTutorialHours(0); cs.setPracticalHours(0); cs.setCredits(3.0);
                }

                cs.setIsLab(cs.getPracticalHours() > 0 && (cs.getLectureHours() == null || cs.getLectureHours() == 0));
                cs.setStatus(com.edusphere.timetable_service.entity.CurriculumStatus.DRAFT);
                cs.setSubmittedBy(hodName); // Set creator even for draft
                
                curriculumRepo.save(cs);
            }
            curriculumRepo.flush();
            return ResponseEntity.ok(Map.of("message", "Successfully saved curriculum for " + deptUpper + " Semester " + sem));
        } catch (Exception e) {
            log.error("❌ Save failed for {}: {}", deptUpper, e.getMessage(), e);
            return ResponseEntity.status(500).body("Save failed: " + e.getMessage());
        }
    }

    // DELETE curriculum for a dept + semester
    @DeleteMapping("/curriculum/{dept}/{sem}")
    @Transactional
    public ResponseEntity<?> deleteCurriculum(
            @PathVariable("dept") String dept,
            @PathVariable("sem") Integer sem) {
        
        String token = com.edusphere.timetable_service.security.JwtUtil.extractTokenFromRequest(request);
        String role = jwtUtil.extractRole(token);
        String userDept = jwtUtil.extractDepartment(token);
        String deptUpper = dept.toUpperCase();

        if (!"HOD".equals(role) && !"SUPER_ADMIN".equals(role) && !"ROLE_HOD".equals(role) && !"ROLE_SUPER_ADMIN".equals(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only HOD can delete curriculum.");
        }
        if (("HOD".equals(role) || "ROLE_HOD".equals(role)) && !deptUpper.equalsIgnoreCase(userDept)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only delete curriculum for your own department (" + userDept + ").");
        }

        curriculumRepo.deleteByDepartmentAndSemester(deptUpper, sem);
        curriculumRepo.flush();
        return ResponseEntity.ok(Map.of("message", "Curriculum deleted for " + deptUpper + " Semester " + sem));
    }

    // ══════════════════════════════════════════════════════════
    // TIMETABLE ENDPOINTS

    @GetMapping("/debug/db-raw")
    public ResponseEntity<?> getRawDb() {
        try {
            return ResponseEntity.ok(jdbcTemplate.queryForList("SELECT * FROM curriculum_subjects LIMIT 5"));
        } catch (Exception e) {
            return ResponseEntity.status(500).body("DB RAW ERROR: " + e.getMessage());
        }
    }

    // ══════════════════════════════════════════════════════════

    // GET timetable for dept+sem+section
    @GetMapping("/{dept}/{sem}/{section}")
    public ResponseEntity<?> getTimetable(
            @PathVariable("dept") String dept,
            @PathVariable("sem") Integer sem,
            @PathVariable("section") String section) {
        Optional<TimetableEntry> opt =
            timetableRepo.findByDepartmentAndSemesterAndSection(
                dept.toUpperCase(), sem, section.toUpperCase());
        if (opt.isEmpty()) {
            return ResponseEntity.ok(
                Map.of("exists", false, "published", false));
        }
        TimetableEntry e = opt.get();
        Map<String, Object> resp = new HashMap<>();
        resp.put("exists",      true);
        resp.put("id",          e.getId());
        resp.put("department",  e.getDepartment());
        resp.put("semester",    e.getSemester());
        resp.put("section",     e.getSection());
        resp.put("gridJson",    e.getGridJson());
        resp.put("facultyMapJson", e.getFacultyMapJson());
        resp.put("published",   e.getPublished());
        resp.put("generatedAt", e.getGeneratedAt());
        resp.put("publishedAt", e.getPublishedAt());
        resp.put("generatedBy", e.getGeneratedBy());
        return ResponseEntity.ok(resp);
    }

    // GET all timetables for a dept (all sems + sections)
    @GetMapping("/{dept}/all")
    public ResponseEntity<?> getAllForDept(
            @PathVariable("dept") String dept) {
        List<TimetableEntry> list =
            timetableRepo.findByDepartment(dept.toUpperCase());
        return ResponseEntity.ok(list);
    }

    // POST save generated timetable
    @PostMapping("/save")
    public ResponseEntity<?> saveTimetable(
            @RequestBody Map<String, Object> body) {
        String dept    = str(body, "department", "dept").toUpperCase();
        int    sem     = intVal(body, "semester", "sem", 1);
        String section = str(body, "section", "sec").toUpperCase();
        String gridJson    = str(body, "gridJson", "grid");
        String generatedBy = str(body, "generatedBy", "hodName");

        // Parse facultyMap as Map
        Object facultyObj = body.getOrDefault("facultyMapJson", body.get("facultyMap"));
        Map<String, String> facultyMap = new java.util.LinkedHashMap<>();
        if (facultyObj instanceof Map) {
            ((Map<?, ?>) facultyObj).forEach((k, v) -> facultyMap.put(k.toString(), v != null ? v.toString() : ""));
        } else if (facultyObj instanceof String && !((String) facultyObj).isEmpty()) {
            try {
                facultyMap = new com.fasterxml.jackson.databind.ObjectMapper().readValue((String) facultyObj, new com.fasterxml.jackson.core.type.TypeReference<Map<String, String>>() {});
            } catch (Exception e) { /* ignore */ }
        }

        // Validate
        List<String> errors = com.edusphere.timetable_service.util.FacultyMapValidator.validate(facultyMap);
        if (!errors.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid faculty map: " + String.join(", ", errors)));
        }

        Optional<TimetableEntry> existing =
            timetableRepo.findByDepartmentAndSemesterAndSection(
                dept, sem, section);

        TimetableEntry entry = existing.orElse(new TimetableEntry());
        entry.setDepartment(dept);
        entry.setSemester(sem);
        entry.setSection(section);
        entry.setGridJson(gridJson);
        entry.setFacultyMap(facultyMap);
        entry.setPublished(false);
        entry.setGeneratedAt(LocalDateTime.now());
        entry.setGeneratedBy(generatedBy);

        timetableRepo.save(entry);
        return ResponseEntity.ok(Map.of(
            "message", "Timetable saved",
            "key", dept + "-" + sem + "-" + section
        ));
    }

    // PUT publish timetable
    @PutMapping("/publish")
    public ResponseEntity<?> publishTimetable(
            @RequestBody Map<String, Object> body) {
        String dept    = str(body, "department", "dept").toUpperCase();
        int    sem     = intVal(body, "semester", "sem", 1);
        String section = str(body, "section", "sec").toUpperCase();

        Optional<TimetableEntry> opt =
            timetableRepo.findByDepartmentAndSemesterAndSection(
                dept, sem, section);
        if (opt.isEmpty()) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Timetable not found"));
        }
        TimetableEntry entry = opt.get();
        entry.setPublished(true);
        entry.setPublishedAt(LocalDateTime.now());
        timetableRepo.save(entry);
        return ResponseEntity.ok(Map.of(
            "message", "Published successfully",
            "key", dept + "-" + sem + "-" + section
        ));
    }

    // ── Helper methods ─────────────────────────────────────────
    private String str(Map<String, Object> m,
                       String key1, String key2) {
        Object v = m.getOrDefault(key1,
                   m.getOrDefault(key2, ""));
        return v == null ? "" : v.toString().trim();
    }

    private int intVal(Map<String, Object> m,
                       String k1, String k2, int def) {
        Object v = m.get(k1);
        if (v == null) v = m.get(k2);
        if (v == null) return def;
        try {
            if (v instanceof Number) return ((Number) v).intValue();
            return Integer.parseInt(v.toString().trim());
        } catch (Exception e) { return def; }
    }

    private double doubleVal(Map<String, Object> m,
                             String k1, String k2, double def) {
        Object v = m.get(k1);
        if (v == null) v = m.get(k2);
        if (v == null) return def;
        try {
            if (v instanceof Number) return ((Number) v).doubleValue();
            return Double.parseDouble(v.toString().trim());
        } catch (Exception e) { return def; }
    }
}
