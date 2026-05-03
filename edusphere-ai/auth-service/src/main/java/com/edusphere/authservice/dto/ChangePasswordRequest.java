package com.edusphere.authservice.dto;

import lombok.Data;

@Data
public class ChangePasswordRequest {
    private String currentPassword; // null for admin reset
    private String newPassword;
    private String confirmPassword;
}
