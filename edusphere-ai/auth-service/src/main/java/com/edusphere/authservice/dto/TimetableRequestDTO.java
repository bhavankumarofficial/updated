package com.edusphere.authservice.dto;

import lombok.Data;
import java.util.Map;

@Data
public class TimetableRequestDTO {
    private String key;
    private Map<String, Object> data;
    private boolean published;
}
