package com.edusphere.authservice.dto;
import lombok.Data;

@Data
public class UserCreateRequest {
    private String name;
    private String email;
    private String password;
    private String role;
    private String department;
}
