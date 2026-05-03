package com.edusphere.authservice.controller;

import com.edusphere.authservice.dto.AuthResponse;
import com.edusphere.authservice.dto.ChangePasswordRequest;
import com.edusphere.authservice.dto.LoginRequest;
import com.edusphere.authservice.dto.RegisterRequest;
import com.edusphere.authservice.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final com.edusphere.authservice.util.JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request) {
        try {
            AuthResponse response = authService.login(
                request.getEmail(), request.getPassword());
            System.out.println("✅ LOGIN: " 
                + request.getEmail() 
                + " → " + response.getRole()
                + " | " + response.getDepartment());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            System.err.println("❌ LOGIN FAILED: " 
                + request.getEmail() 
                + " → " + e.getMessage());
            return ResponseEntity.status(401).body(
                Map.of("error", 
                    "Invalid email or password",
                    "detail", e.getMessage()));
        } catch (Exception e) {
            System.err.println("💥 LOGIN ERROR: " 
                + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(
                Map.of("error", 
                    e.getMessage() != null 
                        ? e.getMessage() 
                        : "Internal Server Error"));
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            AuthResponse response = authService.register(request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(400).body(
                Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        return ResponseEntity.ok(
            Map.of("status", "UP", 
                   "service", "auth-service"));
    }

    private String getEmailFromToken(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            return jwtUtil.extractUsername(token);
        }
        throw new RuntimeException("No token provided");
    }

    @PutMapping("/change-password")
    public ResponseEntity<?> changeOwnPassword(
            @RequestBody ChangePasswordRequest request,
            HttpServletRequest httpRequest) {
        try {
            String email = getEmailFromToken(httpRequest);
            return ResponseEntity.ok(authService.changeOwnPassword(email, request));
        } catch (RuntimeException e) {
            return ResponseEntity.status(400).body(
                Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/admin/change-password/{userId}")
    public ResponseEntity<?> adminChangePassword(
            @PathVariable Long userId,
            @RequestBody ChangePasswordRequest request,
            HttpServletRequest httpRequest) {
        try {
            // Verify requester is SUPER_ADMIN
            String token = httpRequest.getHeader("Authorization").substring(7);
            String role = jwtUtil.extractRole(token);
            if (!"SUPER_ADMIN".equals(role)) {
                return ResponseEntity.status(403).body(
                    Map.of("error", "Only Super Admin can reset passwords"));
            }
            return ResponseEntity.ok(authService.adminChangePassword(userId, request));
        } catch (RuntimeException e) {
            return ResponseEntity.status(400).body(
                Map.of("error", e.getMessage()));
        }
    }
}
