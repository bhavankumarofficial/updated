package com.edusphere.attendance.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CurrentClassResponse {
    private String dept;
    private Integer sem;
    private String section;
    private String subjectCode;
    private Integer period;
    private String facultyEmail;
    @Builder.Default
    private boolean isSubstitution = false;
    private String originalFacultyEmail;   // null for regular detection, set for substitution
}
