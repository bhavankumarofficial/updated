package com.edusphere.authservice.dto;
 
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.Map;
 
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private String role;
    private String department;
    private String assignedYear;
    private String status;
    private Boolean active;
    private Map<String, Object> modulePermissions;
    private LocalDateTime createdAt;
}
