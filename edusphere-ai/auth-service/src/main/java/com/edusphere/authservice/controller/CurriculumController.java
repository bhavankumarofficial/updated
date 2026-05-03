package com.edusphere.authservice.controller;

import com.edusphere.authservice.dto.CurriculumRequestDTO;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/curriculum")
@CrossOrigin(origins = "*")
public class CurriculumController {

    // Store curricula in a simple in-memory map
    private final Map<String, CurriculumRequestDTO> store = new ConcurrentHashMap<>();

    @GetMapping
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(store.values());
    }

    @GetMapping("/{dept}/{sem}")
    public ResponseEntity<?> get(@PathVariable String dept, @PathVariable int sem) {
        CurriculumRequestDTO c = store.get(dept + "-" + sem);
        return c != null ? ResponseEntity.ok(c) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody CurriculumRequestDTO body) {
        String key = body.getDepartment() + "-" + body.getSemester();
        body.setId(key);
        body.setCreatedAt(LocalDateTime.now().toString());
        store.put(key, body);
        return ResponseEntity.ok(body);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable String id, @RequestBody CurriculumRequestDTO body) {
        body.setId(id);
        store.put(id, body);
        return ResponseEntity.ok(body);
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approve(@PathVariable String id) {
        CurriculumRequestDTO c = store.get(id);
        if (c == null) return ResponseEntity.notFound().build();
        c.setStatus("APPROVED");
        c.setApprovedAt(LocalDateTime.now().toString());
        store.put(id, c);
        System.out.println("✅ Curriculum APPROVED: " + id);
        return ResponseEntity.ok(c);
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<?> reject(@PathVariable String id, @RequestBody Map<String, String> body) {
        CurriculumRequestDTO c = store.get(id);
        if (c == null) return ResponseEntity.notFound().build();
        c.setStatus("REJECTED");
        c.setRejectionReason(body.get("reason"));
        store.put(id, c);
        return ResponseEntity.ok(c);
    }
}
