package com.edusphere.authservice.controller;
import com.edusphere.authservice.model.User;
import com.edusphere.authservice.repository.UserRepository;
import com.edusphere.authservice.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth/setup")
@RequiredArgsConstructor
public class SetupController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getStatus() {
        long count = userRepository.count();
        Map<String, Object> response = new HashMap<>();
        response.put("initialized", count > 0);
        response.put("userCount", count);
        response.put("message", count == 0 ? "System ready for setup" : "System already configured");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/init")
    public ResponseEntity<?> initializeAdmin(@RequestBody Map<String, String> request) {
        if (userRepository.count() > 0) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "System already initialized. Use login instead."));
        }

        String name = request.get("name");
        String email = request.get("email");
        String password = request.get("password");

        if (name == null || email == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Name, email, and password are required"));
        }

        User admin = new User();
        admin.setName(name);
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(password));
        admin.setRole("SUPER_ADMIN");
        admin.setDepartment("ADMINISTRATION");

        userRepository.save(admin);

        Map<String, Object> claims = new java.util.HashMap<>();
        claims.put("role", admin.getRole());
        claims.put("name", admin.getName());
        claims.put("department", admin.getDepartment());

        String token = jwtUtil.generateToken(admin.getEmail(), claims);
        
        Map<String, Object> response = new HashMap<>();
        response.put("message", "System initialized successfully. Super Admin created.");
        response.put("token", token);
        response.put("role", admin.getRole());

        return ResponseEntity.ok(response);
    }
}
