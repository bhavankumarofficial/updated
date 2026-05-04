package com.edusphere.attendanceservice.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class AttendanceRequest {
    private Long studentId;
    private String subjectCode;
    private LocalDate date;
    private Integer period;
    private String status;
    private String remarks;
}
