package com.edusphere.attendanceservice.dto;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class BulkAttendanceRequest {
    private String subjectCode;
    private LocalDate date;
    private Integer period;
    private String department;
    private String semester;
    private Integer year;
    private String markedBy;
    private List<StudentAttendance> records;

    @Data
    public static class StudentAttendance {
        private Long studentId;
        private String studentName;
        private String rollNo;
        private String status;
        private String remarks;
    }
}
