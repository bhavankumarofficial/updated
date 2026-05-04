package com.edusphere.attendanceservice.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SubjectDto {
    private Long id;
    private String subjectCode;
    private String title;
    private String department;
    private Integer semester;
    private String acronym;
    private Boolean isLab;
    private String status;
}
