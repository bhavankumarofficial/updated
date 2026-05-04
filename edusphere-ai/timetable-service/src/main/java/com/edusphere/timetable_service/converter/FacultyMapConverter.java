package com.edusphere.timetable_service.converter;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import lombok.extern.slf4j.Slf4j;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

@Slf4j
@Converter
public class FacultyMapConverter implements AttributeConverter<Map<String, String>, String> {

    private static final ObjectMapper mapper = new ObjectMapper();

    // Java Map -> DB VARCHAR (serialize + normalize emails to lowercase before saving)
    @Override
    public String convertToDatabaseColumn(Map<String, String> facultyMap) {
        if (facultyMap == null || facultyMap.isEmpty()) return "{}";
        try {
            Map<String, String> normalized = new LinkedHashMap<>();
            facultyMap.forEach((subjectCode, email) ->
                normalized.put(
                    subjectCode != null ? subjectCode.trim().toUpperCase() : "",
                    email != null ? email.trim().toLowerCase() : ""
                )
            );
            return mapper.writeValueAsString(normalized);
        } catch (Exception e) {
            log.error("[FacultyMapConverter] Serialization failed: {}", e.getMessage());
            return "{}";
        }
    }

    // DB VARCHAR -> Java Map (deserialize + normalize on read)
    @Override
    public Map<String, String> convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isBlank() || dbData.equals("{}")) return Collections.emptyMap();
        try {
            Map<String, String> raw = mapper.readValue(
                dbData,
                new TypeReference<Map<String, String>>() {}
            );
            Map<String, String> normalized = new LinkedHashMap<>();
            raw.forEach((subjectCode, email) ->
                normalized.put(
                    subjectCode != null ? subjectCode.trim().toUpperCase() : "",
                    email != null ? email.trim().toLowerCase() : ""
                )
            );
            return normalized;
        } catch (Exception e) {
            log.error("[FacultyMapConverter] Deserialization failed for data='{}': {}", dbData, e.getMessage());
            return Collections.emptyMap(); // never throw — return safe empty map
        }
    }
}
