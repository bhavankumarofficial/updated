package com.edusphere.attendanceservice.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FacultyCurrentClassDTO {
    private boolean autoDetected;
    private String department;
    private Integer year;
    private Integer semester;
    private String subjectCode;
    private String subjectTitle;
    private Integer period;
    private String date;
}
