package com.edusphere.attendance.dto;

import lombok.Data;
import java.util.LinkedHashMap;
import java.util.Map;

@Data
public class TimetableGridResponse {
    private Long id;
    private String department;
    private Integer semester;
    private String section;
    private String gridJson;
    private Map<String, String> facultyMap = new LinkedHashMap<>();
    private boolean published;
}
