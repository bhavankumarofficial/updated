package com.edusphere.attendanceservice.dto;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AtRiskStudentDTO {
    private long atRiskCount;
    private List<AtRiskStudentInfo> students;

    @Data
    @Builder
    public static class AtRiskStudentInfo {
        private Long studentId;
        private String name;
        private String rollNo;
        private String subjectCode;
        private String subjectTitle;
        private Double percentage;
        private Integer classesNeeded;
        private String trend; // DECLINING, STABLE
    }
}
