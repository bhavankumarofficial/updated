package com.edusphere.attendanceservice.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceAnalyticsDTO {
    private List<SubjectWiseAvg> subjectWise;
    private Map<String, Long> presentVsAbsent;
    private Long lowAttendanceCount;
    private Long totalStudents;

    @Data
    @AllArgsConstructor
    public static class SubjectWiseAvg {
        private String subjectCode;
        private String subjectTitle;
        private Double avgPercentage;
    }
}
