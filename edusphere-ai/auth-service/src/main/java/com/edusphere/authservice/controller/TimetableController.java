package com.edusphere.authservice.controller;

import com.edusphere.authservice.dto.TimetableRequestDTO;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/timetable")
@CrossOrigin(origins = "*")
public class TimetableController {

    private final Map<String, TimetableRequestDTO> store = new ConcurrentHashMap<>();

    @PostMapping("/generate")
    public ResponseEntity<?> save(@RequestBody TimetableRequestDTO body) {
        if (body.getKey() == null) return ResponseEntity.badRequest().body("Key is required");
        String key = body.getKey();
        store.put(key, body);
        return ResponseEntity.ok(Map.of("status", "saved", "key", key));
    }

    @PutMapping("/publish")
    public ResponseEntity<?> publish(@RequestBody Map<String, String> body) {
        String key = body.get("key");
        if (key == null) return ResponseEntity.badRequest().body("Key is required");
        
        TimetableRequestDTO entry = store.get(key);
        if (entry != null) {
            entry.setPublished(true);
            store.put(key, entry);
        }
        return ResponseEntity.ok(Map.of("status", "published", "key", key));
    }

    @GetMapping("/{key}")
    public ResponseEntity<?> get(@PathVariable String key) {
        TimetableRequestDTO data = store.get(key);
        return data != null
            ? ResponseEntity.ok(data)
            : ResponseEntity.notFound().build();
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(store);
    }
}
