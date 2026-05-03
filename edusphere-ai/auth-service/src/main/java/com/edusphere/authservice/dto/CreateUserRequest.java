package com.edusphere.authservice.dto;
 
import lombok.Data;
 
@Data
public class CreateUserRequest {
    private String name;
    private String email;
    private String password;
    private String role;
    private String department;
    private String assignedYear;
    private String status;
}
