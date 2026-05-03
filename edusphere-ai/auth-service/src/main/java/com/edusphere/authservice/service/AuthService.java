package com.edusphere.authservice.service;

import com.edusphere.authservice.dto.AuthResponse;
import com.edusphere.authservice.dto.RegisterRequest;
import com.edusphere.authservice.model.User;
import com.edusphere.authservice.repository.UserRepository;
import com.edusphere.authservice.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthResponse login(String email, String password) {
        System.out.println("=== LOGIN ATTEMPT ===");
        System.out.println("Email: " + email);
        
        // Step 1: Find user
        System.out.println("Step 1: Finding user...");
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> {
                System.err.println("User NOT FOUND: " + email);
                return new RuntimeException(
                    "User not found: " + email);
            });
        System.out.println("Found: " + user.getName() 
            + " | Role: " + user.getRole()
            + " | Active: " + user.getActive()
            + " | Status: " + user.getStatus());

        // Step 2: Check active - handle null safely
        System.out.println("Step 2: Checking active...");
        if (user.getActive() != null && 
                !user.getActive()) {
            throw new RuntimeException(
                "Account is inactive");
        }

        // Step 3: Verify password
        System.out.println("Step 3: Verifying password...");
        System.out.println("Password provided: " 
            + (password != null ? "[provided]" : "[NULL]"));
        System.out.println("Hash in DB starts with: " 
            + (user.getPassword() != null 
                ? user.getPassword().substring(0, 10) 
                : "NULL"));
        
        if (user.getPassword() == null) {
            throw new RuntimeException(
                "No password set for this account");
        }
        
        boolean matches = passwordEncoder.matches(
            password, user.getPassword());
        System.out.println("Password matches: " + matches);
        
        if (!matches) {
            throw new RuntimeException(
                "Invalid password for: " + email);
        }

        // Step 4: Build claims
        System.out.println("Step 4: Building JWT claims...");
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", 
            user.getRole() != null ? user.getRole() : "");
        claims.put("name", 
            user.getName() != null ? user.getName() : "");
        claims.put("department", 
            user.getDepartment() != null 
                ? user.getDepartment() : "ALL");
        claims.put("assignedYear", 
            user.getAssignedYear() != null 
                ? user.getAssignedYear() : "ALL");
        claims.put("userId", 
            user.getId() != null 
                ? user.getId().toString() : "0");
        System.out.println("Claims built: " + claims);

        // Step 5: Generate token
        System.out.println("Step 5: Generating token...");
        String token;
        try {
            token = jwtUtil.generateToken(
                user.getEmail(), claims);
            System.out.println("Token generated: " 
                + token.substring(0, 20) + "...");
        } catch (Exception e) {
            System.err.println("TOKEN ERROR: " 
                + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException(
                "Token generation failed: " + e.getMessage());
        }

        // Step 6: Build response
        System.out.println("Step 6: Building response...");
        AuthResponse response = AuthResponse.builder()
            .token(token)
            .role(user.getRole())
            .name(user.getName())
            .email(user.getEmail())
            .department(user.getDepartment() != null 
                ? user.getDepartment() : "ALL")
            .assignedYear(user.getAssignedYear() != null 
                ? user.getAssignedYear() : "ALL")
            .build();

        System.out.println("=== LOGIN SUCCESS: " 
            + email + " | " + user.getRole() + " ===");
        return response;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = User.builder()
            .name(request.getName())
            .email(request.getEmail())
            .password(passwordEncoder.encode(request.getPassword()))
            .role(request.getRole() != null ? request.getRole() : "STUDENT")
            .department(request.getDepartment() != null ? request.getDepartment() : "ALL")
            .assignedYear(request.getAssignedYear() != null ? request.getAssignedYear() : "ALL")
            .status("ACTIVE")
            .active(true)
            .createdAt(LocalDateTime.now())
            .build();

        userRepository.save(user);

        Map<String, Object> claims = new HashMap<>();
        claims.put("role", user.getRole());
        claims.put("name", user.getName());
        claims.put("department", user.getDepartment());
        claims.put("assignedYear", user.getAssignedYear());

        String token = jwtUtil.generateToken(user.getEmail(), claims);

        return new AuthResponse(
            token,
            user.getRole(),
            user.getName(),
            user.getEmail(),
            user.getDepartment(),
            user.getAssignedYear()
        );
    }

    public Map<String, String> changeOwnPassword(String email, com.edusphere.authservice.dto.ChangePasswordRequest request) {
        
        // Validate new passwords match
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("New passwords do not match");
        }
        
        // Validate length
        if (request.getNewPassword().length() < 8) {
            throw new RuntimeException("Password must be at least 8 characters");
        }

        // Find user
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

        // Verify current password
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        // Update password
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        return Map.of("message", "Password changed successfully");
    }

    public Map<String, String> adminChangePassword(Long userId, com.edusphere.authservice.dto.ChangePasswordRequest request) {
        
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Passwords do not match");
        }
        
        if (request.getNewPassword().length() < 8) {
            throw new RuntimeException("Password must be at least 8 characters");
        }

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        return Map.of(
            "message", "Password updated for " + user.getName(),
            "userId", userId.toString(),
            "userName", user.getName()
        );
    }
}
