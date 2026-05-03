package com.edusphere.timetable_service.controller;

import com.edusphere.timetable_service.entity.CurriculumSubject;
import com.edusphere.timetable_service.entity.TimetableEntry;
import com.edusphere.timetable_service.repository.CurriculumSubjectRepository;
import com.edusphere.timetable_service.repository.TimetableEntryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/timetable")
@CrossOrigin(origins = "*", allowedHeaders = "*",
    methods = {RequestMethod.GET, RequestMethod.POST,
               RequestMethod.PUT, RequestMethod.DELETE,
               RequestMethod.OPTIONS})
public class TimetableController {

    @Autowired
    private CurriculumSubjectRepository curriculumRepo;

    @Autowired
    private TimetableEntryRepository timetableRepo;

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
            @PathVariable String dept,
            @PathVariable Integer sem) {
        List<CurriculumSubject> list =
            curriculumRepo.findByDepartmentAndSemester(
                dept.toUpperCase(), sem);
        return ResponseEntity.ok(list);
    }

    // GET all semesters that have curriculum for a dept
    @GetMapping("/curriculum/{dept}/semesters")
    public ResponseEntity<?> getAvailableSemesters(
            @PathVariable String dept) {
        List<CurriculumSubject> all =
            curriculumRepo.findByDepartment(dept.toUpperCase());
        List<Integer> sems = all.stream()
            .map(CurriculumSubject::getSemester)
            .distinct().sorted().toList();
        return ResponseEntity.ok(sems);
    }

    // POST save/replace curriculum for a dept + semester
    // Called from CoursePage when HOD submits approved curriculum
    @PostMapping("/curriculum/{dept}/{sem}")
    @Transactional
    public ResponseEntity<?> saveCurriculum(
            @PathVariable String dept,
            @PathVariable Integer sem,
            @RequestBody List<Map<String, Object>> subjects) {
        String deptUpper = dept.toUpperCase();
        // Delete old entries for this dept+sem
        curriculumRepo.deleteByDepartmentAndSemester(deptUpper, sem);
        // Save new entries
        List<CurriculumSubject> saved = new ArrayList<>();
        for (Map<String, Object> s : subjects) {
            CurriculumSubject cs = new CurriculumSubject();
            cs.setDepartment(deptUpper);
            cs.setSemester(sem);
            cs.setSubjectCode(str(s, "code", "subjectCode"));
            cs.setAcronym(str(s, "acronym", "ac"));
            cs.setTitle(str(s, "title", "name"));
            cs.setSubjectType(str(s, "type", "subjectType"));
            cs.setLectureHours(intVal(s, "L", "lectureHours", 0));
            cs.setTutorialHours(intVal(s, "T", "tutorialHours", 0));
            cs.setPracticalHours(intVal(s, "P", "practicalHours", 0));
            cs.setCredits(doubleVal(s, "cr", "credits", 3.0));
            int p = cs.getPracticalHours();
            int l = cs.getLectureHours();
            boolean labVal = (s.get("lab") != null
                ? Boolean.parseBoolean(s.get("lab").toString())
                : Boolean.parseBoolean(
                    s.getOrDefault("isLab","false").toString()));
            cs.setIsLab(labVal || (p > 0 && l == 0));
            saved.add(curriculumRepo.save(cs));
        }
        return ResponseEntity.ok(Map.of(
            "message", "Curriculum saved",
            "dept", deptUpper,
            "semester", sem,
            "count", saved.size()
        ));
    }

    // DELETE curriculum for a dept + semester
    @DeleteMapping("/curriculum/{dept}/{sem}")
    @Transactional
    public ResponseEntity<?> deleteCurriculum(
            @PathVariable String dept,
            @PathVariable Integer sem) {
        curriculumRepo.deleteByDepartmentAndSemester(
            dept.toUpperCase(), sem);
        return ResponseEntity.ok(
            Map.of("message", "Curriculum deleted"));
    }

    // ══════════════════════════════════════════════════════════
    // TIMETABLE ENDPOINTS
    // ══════════════════════════════════════════════════════════

    // GET timetable for dept+sem+section
    @GetMapping("/{dept}/{sem}/{section}")
    public ResponseEntity<?> getTimetable(
            @PathVariable String dept,
            @PathVariable Integer sem,
            @PathVariable String section) {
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
            @PathVariable String dept) {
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
        String facultyJson = str(body, "facultyMapJson", "facultyMap");
        String generatedBy = str(body, "generatedBy", "hodName");

        Optional<TimetableEntry> existing =
            timetableRepo.findByDepartmentAndSemesterAndSection(
                dept, sem, section);

        TimetableEntry entry = existing.orElse(new TimetableEntry());
        entry.setDepartment(dept);
        entry.setSemester(sem);
        entry.setSection(section);
        entry.setGridJson(gridJson);
        entry.setFacultyMapJson(facultyJson);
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
        Object v = m.getOrDefault(k1, m.getOrDefault(k2, def));
        try { return Integer.parseInt(v.toString()); }
        catch (Exception e) { return def; }
    }

    private double doubleVal(Map<String, Object> m,
                             String k1, String k2, double def) {
        Object v = m.getOrDefault(k1, m.getOrDefault(k2, def));
        try { return Double.parseDouble(v.toString()); }
        catch (Exception e) { return def; }
    }
}
