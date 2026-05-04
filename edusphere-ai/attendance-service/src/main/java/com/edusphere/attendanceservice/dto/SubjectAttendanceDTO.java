package com.edusphere.attendanceservice.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SubjectAttendanceDTO {
    private String subjectCode;
    private String subjectTitle;
    private Integer totalClasses;
    private Integer present;
    private Double percentage;
    private Integer shortfallClasses75;
    private Integer shortfallClasses85;
}
