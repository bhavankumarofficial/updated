package com.edusphere.attendance.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class SubstitutionRequest {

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

    @NotBlank(message = "Original faculty email is required")
    @Email(message = "Must be a valid email")
    private String originalFacultyEmail;

    @Size(max = 500)
    private String reason;
}
