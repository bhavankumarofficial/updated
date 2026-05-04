package com.edusphere.timetable_service.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class ConstantsController {

    @GetMapping("/departments")
    public ResponseEntity<?> getDepartments() {
        // Return matching structure for frontend
        List<Map<String, String>> depts = new ArrayList<>();
        depts.add(Map.of("id", "IT", "name", "Information Technology", "code", "IT"));
        depts.add(Map.of("id", "CSE", "name", "Computer Science & Engineering", "code", "CSE"));
        depts.add(Map.of("id", "ECE", "name", "Electronics & Communication", "code", "ECE"));
        depts.add(Map.of("id", "EEE", "name", "Electrical & Electronics", "code", "EEE"));
        depts.add(Map.of("id", "MECH", "name", "Mechanical Engineering", "code", "MECH"));
        depts.add(Map.of("id", "CIVIL", "name", "Civil Engineering", "code", "CIVIL"));
        return ResponseEntity.ok(depts);
    }

    @GetMapping("/academic/semesters")
    public ResponseEntity<?> getSemesters() {
        return ResponseEntity.ok(Arrays.asList(1, 2, 3, 4, 5, 6, 7, 8));
    }

    @GetMapping("/academic/years")
    public ResponseEntity<?> getYears() {
        return ResponseEntity.ok(Arrays.asList("2021-2025", "2022-2026", "2023-2027", "2024-2028"));
    }

    @GetMapping("/metadata/department-colors")
    public ResponseEntity<?> getDeptMetadata() {
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("IT",    Map.of("color","#3B82F6", "bg","#EFF6FF", "border","#BFDBFE", "icon","💻", "full","Information Technology"));
        metadata.put("CSE",   Map.of("color","#10B981", "bg","#ECFDF5", "border","#A7F3D0", "icon","🖥️", "full","Computer Science & Engineering"));
        metadata.put("ECE",   Map.of("color","#F59E0B", "bg","#FFFBEB", "border","#FDE68A", "icon","📡", "full","Electronics & Communication"));
        metadata.put("EEE",   Map.of("color","#EF4444", "bg","#FEF2F2", "border","#FECACA", "icon","⚡", "full","Electrical & Electronics"));
        metadata.put("MECH",  Map.of("color","#8B5CF6", "bg","#F5F3FF", "border","#DDD6FE", "icon","⚙️", "full","Mechanical Engineering"));
        metadata.put("CIVIL", Map.of("color","#06B6D4", "bg","#ECFEFF", "border","#A5F3FC", "icon","🏗️", "full","Civil Engineering"));
        return ResponseEntity.ok(metadata);
    }
}
