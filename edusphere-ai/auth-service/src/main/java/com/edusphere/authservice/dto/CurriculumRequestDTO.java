package com.edusphere.authservice.dto;

import lombok.Data;
import java.util.List;

@Data
public class CurriculumRequestDTO {
    private String id;
    private String department;
    private int semester;
    private String year;
    private List<CurriculumSubjectDTO> subjects;
    private String status;
    private String submittedBy;
    private String department_full;
    private double totalCredits;
    private String createdAt;
    private String approvedAt;
    private String approvedBy;
    private String rejectionReason;

    @Data
    public static class CurriculumSubjectDTO {
        private String code;
        private String title;
        private String type;
        private int lectureHours;
        private int tutorialHours;
        private int practicalHours;
        private double credits;
        private boolean isLab;
    }
}
