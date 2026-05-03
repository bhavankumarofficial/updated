package com.edusphere.authservice.service;

import com.edusphere.authservice.dto.UserCreateRequest;
import com.edusphere.authservice.dto.UserResponse;
import com.edusphere.authservice.dto.UserUpdateRequest;
import com.edusphere.authservice.model.User;
import com.edusphere.authservice.repository.UserRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserManagementService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return mapToResponse(user);
    }

    public List<UserResponse> getUsersByRole(String role) {
        return userRepository.findByRole(role).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public UserResponse createUser(UserCreateRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email is already taken!");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setDepartment(request.getDepartment());
        user.setStatus("ACTIVE");
        user.setActive(true);
        user.setCreatedAt(java.time.LocalDateTime.now());

        return mapToResponse(userRepository.save(user));
    }

    public UserResponse updateUser(Long id, UserUpdateRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setName(request.getName());
        user.setRole(request.getRole());
        user.setDepartment(request.getDepartment());
        user.setStatus(request.getStatus());

        return mapToResponse(userRepository.save(user));
    }

    public void updatePermissions(Long id, Map<String, String> permissions) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        try {
            String jsonPermissions = objectMapper.writeValueAsString(permissions);
            user.setModulePermissions(jsonPermissions);
            userRepository.save(user);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to update permissions: " + e.getMessage());
        }
    }

    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setStatus("INACTIVE"); // Soft delete
        userRepository.save(user);
    }

    private UserResponse mapToResponse(User user) {
        Map<String, Object> permissions = null;
        if (user.getModulePermissions() != null) {
            try {
                permissions = objectMapper.readValue(user.getModulePermissions(), 
                                                   new TypeReference<Map<String, Object>>() {});
            } catch (JsonProcessingException e) {
                // Return empty map or null if parsing fails
            }
        }

        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .department(user.getDepartment())
                .assignedYear(user.getAssignedYear())
                .status(user.getStatus())
                .active(user.getActive())
                .modulePermissions(permissions)
                .createdAt(user.getCreatedAt())
                .build();
    }
}
