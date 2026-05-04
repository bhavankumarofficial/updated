package com.edusphere.attendance.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class AttendanceMarkResponse {
    private int totalSubmitted;
    private int inserted;
    private int updated;
    private int failed;
    private List<String> errors;
    private String message;
}
