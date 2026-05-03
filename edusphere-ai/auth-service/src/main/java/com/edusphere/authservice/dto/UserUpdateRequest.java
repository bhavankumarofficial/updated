package com.edusphere.authservice.dto;
import lombok.Data;

@Data
public class UserUpdateRequest {
    private String name;
    private String role;
    private String department;
    private String status;
}
