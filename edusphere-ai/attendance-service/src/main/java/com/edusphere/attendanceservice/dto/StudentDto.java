package com.edusphere.attendanceservice.dto;

import lombok.Data;

@Data
public class StudentDto {
    private Long id;
    private String name;
    private String rollNo;
    private String department;
    private Integer semester;
}
