package com.edusphere.authservice.controller;
 
import com.edusphere.authservice.dto.CreateUserRequest;
import com.edusphere.authservice.dto.UserResponse;
import com.edusphere.authservice.model.User;
import com.edusphere.authservice.repository.UserRepository;
import com.edusphere.authservice.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
 
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
 
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class UserManagementController {
 
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
 
    // Helper: extract role from token
    private String getRoleFromRequest(HttpServletRequest request) {
        try {
            String auth = request.getHeader("Authorization");
            if (auth != null && auth.startsWith("Bearer ")) {
                return jwtUtil.extractRole(auth.substring(7));
            }
        } catch (Exception e) {}
        return null;
    }
 
    // GET all users
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(HttpServletRequest request) {
        try {
            String role = getRoleFromRequest(request);
            System.out.println("GET /users - Role: " + role);
             
            List<User> users = userRepository.findAll();
            List<UserResponse> response = users.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
             
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }
 
    // GET user by ID
    @GetMapping("/users/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        return userRepository.findById(id)
            .map(u -> ResponseEntity.ok(toResponse(u)))
            .orElse(ResponseEntity.notFound().build());
    }
 
    // POST create user
    @PostMapping("/users")
    public ResponseEntity<?> createUser(@RequestBody CreateUserRequest req, HttpServletRequest request) {
        try {
            String role = getRoleFromRequest(request);
            if (!"SUPER_ADMIN".equals(role)) {
                return ResponseEntity.status(403).body(Map.of("error", "Only Super Admin can create users"));
            }
 
            if (userRepository.existsByEmail(req.getEmail())) {
                return ResponseEntity.status(400).body(Map.of("error", "Email already exists"));
            }
 
            User user = User.builder()
                .name(req.getName())
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .role(req.getRole())
                .department(req.getDepartment() != null ? req.getDepartment() : "ALL")
                .assignedYear(req.getAssignedYear() != null ? req.getAssignedYear() : "ALL")
                .status("ACTIVE")
                .active(true)
                .createdAt(java.time.LocalDateTime.now())
                .build();
 
            User saved = userRepository.save(user);
            return ResponseEntity.ok(toResponse(saved));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }
 
    // PUT update user
    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody CreateUserRequest req, HttpServletRequest request) {
        try {
            String role = getRoleFromRequest(request);
            if (!"SUPER_ADMIN".equals(role) && !"PRINCIPAL".equals(role)) {
                return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
            }
 
            User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
 
            if (req.getName() != null) user.setName(req.getName());
            if (req.getRole() != null) user.setRole(req.getRole());
            if (req.getDepartment() != null) user.setDepartment(req.getDepartment());
            if (req.getAssignedYear() != null) user.setAssignedYear(req.getAssignedYear());
            if (req.getStatus() != null) {
                user.setStatus(req.getStatus());
                user.setActive("ACTIVE".equals(req.getStatus()));
            }
 
            User saved = userRepository.save(user);
            return ResponseEntity.ok(toResponse(saved));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }
 
    // DELETE (deactivate) user
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id, HttpServletRequest request) {
        try {
            String role = getRoleFromRequest(request);
            if (!"SUPER_ADMIN".equals(role)) {
                return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
            }
 
            User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
            user.setActive(false);
            user.setStatus("INACTIVE");
            userRepository.save(user);
 
            return ResponseEntity.ok(Map.of("message", "User deactivated successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }
 
    // GET users by role
    @GetMapping("/users/role/{role}")
    public ResponseEntity<?> getUsersByRole(@PathVariable String role) {
        List<UserResponse> users = userRepository.findAll().stream()
            .filter(u -> role.equals(u.getRole()))
            .map(this::toResponse)
            .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }
 
    // GET user counts per department
    @GetMapping("/users/stats/departments")
    public ResponseEntity<?> getDepartmentStats() {
        List<User> all = userRepository.findAll();
        Map<String, Map<String, Long>> stats = new HashMap<>();
 
        for (String dept : List.of("IT","CSE","MECH","EEE","ECE","CIVIL")) {
            Map<String, Long> deptStats = new HashMap<>();
            deptStats.put("hod", all.stream()
                .filter(u -> "HOD".equals(u.getRole()) && dept.equals(u.getDepartment()))
                .count());
            deptStats.put("faculty", all.stream()
                .filter(u -> "FACULTY".equals(u.getRole()) && dept.equals(u.getDepartment()))
                .count());
            deptStats.put("students", all.stream()
                .filter(u -> "STUDENT".equals(u.getRole()) && dept.equals(u.getDepartment()))
                .count());
            deptStats.put("tutors", all.stream()
                .filter(u -> "CLASS_TUTOR".equals(u.getRole()) && dept.equals(u.getDepartment()))
                .count());
            stats.put(dept, deptStats);
        }
        return ResponseEntity.ok(stats);
    }
 
    @GetMapping("/dashboard/stats")
    public ResponseEntity<?> getDashboardStats() {
        try {
            List<User> all = userRepository.findAll();

            // Count by role
            long totalStudents = all.stream()
                .filter(u -> "STUDENT".equals(u.getRole()))
                .count();
            long totalFaculty = all.stream()
                .filter(u -> "FACULTY".equals(u.getRole()))
                .count();
            long totalHODs = all.stream()
                .filter(u -> "HOD".equals(u.getRole()))
                .count();
            long totalTutors = all.stream()
                .filter(u -> "CLASS_TUTOR".equals(u.getRole()))
                .count();
            long totalAdmins = all.stream()
                .filter(u -> "SUPER_ADMIN".equals(u.getRole())
                    || "PRINCIPAL".equals(u.getRole())
                    || "PLACEMENT_OFFICER".equals(u.getRole()))
                .count();

            // Students per department
            Map<String, Long> studentsByDept = 
                new LinkedHashMap<>();
            for (String dept : List.of(
                    "IT","CSE","ECE","EEE","MECH","CIVIL")) {
                long count = all.stream()
                    .filter(u -> "STUDENT".equals(u.getRole())
                        && dept.equals(u.getDepartment()))
                    .count();
                if (count > 0) 
                    studentsByDept.put(dept, count);
            }

            // Students per year
            Map<String, Long> studentsByYear = 
                new LinkedHashMap<>();
            for (String yr : List.of(
                    "1st year","2nd year",
                    "3rd year","4th year")) {
                long count = all.stream()
                    .filter(u -> "STUDENT".equals(u.getRole())
                        && yr.equals(u.getAssignedYear()))
                    .count();
                studentsByYear.put(yr, count);
            }

            // Faculty per department
            Map<String, Long> facultyByDept = 
                new LinkedHashMap<>();
            for (String dept : List.of(
                    "IT","CSE","ECE","EEE","MECH","CIVIL")) {
                long count = all.stream()
                    .filter(u -> 
                        ("FACULTY".equals(u.getRole())
                        || "CLASS_TUTOR".equals(u.getRole())
                        || "HOD".equals(u.getRole()))
                        && dept.equals(u.getDepartment()))
                    .count();
                if (count > 0) 
                    facultyByDept.put(dept, count);
            }

            Map<String, Object> stats = new HashMap<>();
            stats.put("totalStudents",    totalStudents);
            stats.put("totalFaculty",     totalFaculty);
            stats.put("totalHODs",        totalHODs);
            stats.put("totalTutors",      totalTutors);
            stats.put("totalAdmins",      totalAdmins);
            stats.put("totalUsers",       (long) all.size());
            stats.put("totalDepartments", (long) studentsByDept.size());
            stats.put("studentsByDepartment", studentsByDept);
            stats.put("studentsByYear",       studentsByYear);
            stats.put("facultyByDepartment",  facultyByDept);

            System.out.println("Dashboard stats served: "
                + totalStudents + " students, "
                + totalFaculty + " faculty");

            return ResponseEntity.ok(stats);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                .body(Map.of("error", e.getMessage()));
        }
    }
 
    @PutMapping("/users/{id}/permissions")
    public ResponseEntity<?> updateUserPermissions(
            @PathVariable Long id,
            @RequestBody Map<String, Object> permissions,
            HttpServletRequest request) {
        try {
            // Only SUPER_ADMIN and PRINCIPAL can edit
            String role = getRoleFromRequest(request);
            if (!"SUPER_ADMIN".equals(role) 
                    && !"PRINCIPAL".equals(role)) {
                return ResponseEntity.status(403).body(
                    Map.of("error", 
                        "Only Super Admin or Principal can edit permissions"));
            }

            User user = userRepository.findById(id)
                .orElseThrow(() -> 
                    new RuntimeException("User not found: " + id));

            // Convert permissions map to JSON string
            com.fasterxml.jackson.databind.ObjectMapper mapper = 
                new com.fasterxml.jackson.databind.ObjectMapper();
            String permsJson = mapper.writeValueAsString(permissions);

            user.setModulePermissions(permsJson);
            userRepository.save(user);

            System.out.println("✅ Permissions updated for: "
                + user.getName() + " by " + role);

            return ResponseEntity.ok(Map.of(
                "message", "Permissions updated for " + user.getName(),
                "userId", id,
                "permissions", permissions
            ));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(
                Map.of("error", e.getMessage()));
        }
    }

    // Helper: convert User to UserResponse
    private UserResponse toResponse(User u) {
        Map<String, Object> permissions = null;
        if (u.getModulePermissions() != null) {
            try {
                permissions = objectMapper.readValue(u.getModulePermissions(), 
                    new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {});
            } catch (Exception e) {}
        }

        return UserResponse.builder()
            .id(u.getId())
            .name(u.getName())
            .email(u.getEmail())
            .role(u.getRole())
            .department(u.getDepartment())
            .assignedYear(u.getAssignedYear())
            .status(u.getStatus())
            .active(u.getActive())
            .modulePermissions(permissions)
            .createdAt(u.getCreatedAt())
            .build();
    }
}
