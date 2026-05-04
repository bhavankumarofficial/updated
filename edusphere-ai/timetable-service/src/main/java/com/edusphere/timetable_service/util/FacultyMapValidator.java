package com.edusphere.timetable_service.util;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class FacultyMapValidator {

    private static final String EMAIL_REGEX = "^[a-zA-Z0-9._%+\\-]+@[a-zA-Z0-9.\\-]+\\.[a-zA-Z]{2,}$";

    public static List<String> validate(Map<String, String> facultyMap) {
        List<String> errors = new ArrayList<>();
        if (facultyMap == null || facultyMap.isEmpty()) {
            errors.add("Faculty map must not be empty");
            return errors;
        }
        facultyMap.forEach((subjectCode, email) -> {
            if (subjectCode == null || subjectCode.isBlank()) {
                errors.add("Subject code must not be blank");
            }
            if (email == null || email.isBlank()) {
                errors.add("Email for subject " + (subjectCode != null ? subjectCode : "unknown") + " must not be blank");
            } else if (!email.trim().matches(EMAIL_REGEX)) {
                errors.add("Invalid email format for subject " + subjectCode + ": " + email);
            }
        });
        return errors;
    }
}
