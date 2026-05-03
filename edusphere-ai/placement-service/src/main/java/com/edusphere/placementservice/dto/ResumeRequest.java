package com.edusphere.placementservice.dto;

import lombok.Data;

@Data
public class ResumeRequest {
    private Long studentId;
    private String studentName;
    private String rollNo;
    private String department;
    private Double cgpa;
    private String skills;
    private String certifications;
    private String experience;
    private String filePath;
    private Integer backlogs;
}
