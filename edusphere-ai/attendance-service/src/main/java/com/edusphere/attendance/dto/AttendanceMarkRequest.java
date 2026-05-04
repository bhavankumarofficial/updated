package com.edusphere.attendance.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class AttendanceMarkRequest {

    @NotBlank(message = "Department is required")
    private String department;

    @NotNull(message = "Semester is required")
    @Min(1) @Max(8)
    private Integer semester;

    @NotBlank(message = "Section is required")
    private String section;

    @NotBlank(message = "Subject code is required")
    private String subjectCode;

    @NotNull(message = "Date is required")
    private LocalDate date;

    @NotNull(message = "Period is required")
    @Min(1) @Max(8)
    private Integer period;

    @NotEmpty(message = "Student records must not be empty")
    @Valid
    private List<StudentAttendanceEntry> records;

    @Data
    public static class StudentAttendanceEntry {
        @NotNull(message = "Student ID is required")
        private Long studentId;

        @NotNull(message = "Status is required")
        private AttendanceStatus status;
    }
}
