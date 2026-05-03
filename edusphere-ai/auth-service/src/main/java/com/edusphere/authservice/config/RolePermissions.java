package com.edusphere.authservice.config;

import java.util.Arrays;
import java.util.List;

/**
 * Role-Based Access Control (RBAC) Permission Matrix
 * This class documents the permissions for each role across different modules.
 */
public class RolePermissions {

    // Roles
    public static final String SUPER_ADMIN = "SUPER_ADMIN";
    public static final String PRINCIPAL = "PRINCIPAL";
    public static final String PLACEMENT_OFFICER = "PLACEMENT_OFFICER";
    public static final String HOD = "HOD";
    public static final String FACULTY = "FACULTY";
    public static final String CLASS_TUTOR = "CLASS_TUTOR";
    public static final String STUDENT = "STUDENT";

    // Module: USER_MANAGEMENT
    // SUPER_ADMIN: CRUD, PRINCIPAL: R, PLACEMENT_OFFICER: R, HOD: R
    public static final List<String> USER_READ = Arrays.asList(SUPER_ADMIN, PRINCIPAL, PLACEMENT_OFFICER, HOD);
    public static final List<String> USER_WRITE = Arrays.asList(SUPER_ADMIN);

    // Module: STUDENT_INFORMATION
    // SUPER_ADMIN: CRUD, PRINCIPAL: R, PLACEMENT_OFFICER: R, HOD: RU, FACULTY: R,
    // CLASS_TUTOR: CRUD, STUDENT: R
    public static final List<String> STUDENT_READ = Arrays.asList(SUPER_ADMIN, PRINCIPAL, PLACEMENT_OFFICER, HOD,
            FACULTY, CLASS_TUTOR, STUDENT);
    public static final List<String> STUDENT_CREATE = Arrays.asList(SUPER_ADMIN, CLASS_TUTOR);
    public static final List<String> STUDENT_UPDATE = Arrays.asList(SUPER_ADMIN, HOD, CLASS_TUTOR);
    public static final List<String> STUDENT_DELETE = Arrays.asList(SUPER_ADMIN, CLASS_TUTOR);

    // Module: PLACEMENT_MANAGEMENT
    // SUPER_ADMIN: CRUD, PRINCIPAL: R, PLACEMENT_OFFICER: CRUD, HOD: R, STUDENT: R
    public static final List<String> PLACEMENT_READ = Arrays.asList(SUPER_ADMIN, PRINCIPAL, PLACEMENT_OFFICER, HOD,
            STUDENT);
    public static final List<String> PLACEMENT_WRITE = Arrays.asList(SUPER_ADMIN, PLACEMENT_OFFICER);

    // Module: ATTENDANCE_MANAGEMENT
    // SUPER_ADMIN: CRUD, PRINCIPAL: R, PLACEMENT_OFFICER: CRUD, HOD: R, FACULTY:
    // CRU, CLASS_TUTOR: CRU, STUDENT: R
    public static final List<String> ATTENDANCE_READ = Arrays.asList(SUPER_ADMIN, PRINCIPAL, PLACEMENT_OFFICER, HOD,
            FACULTY, CLASS_TUTOR, STUDENT);
    public static final List<String> ATTENDANCE_WRITE = Arrays.asList(SUPER_ADMIN, PLACEMENT_OFFICER, FACULTY,
            CLASS_TUTOR);

    // Module: AI_PERFORMANCE_ANALYTICS
    public static final List<String> ANALYTICS_ADMIN = Arrays.asList(SUPER_ADMIN, PRINCIPAL, PLACEMENT_OFFICER, HOD,
            FACULTY, CLASS_TUTOR);
    public static final List<String> ANALYTICS_STUDENT = Arrays.asList(SUPER_ADMIN, PRINCIPAL, PLACEMENT_OFFICER, HOD,
            FACULTY, CLASS_TUTOR, STUDENT);
}
