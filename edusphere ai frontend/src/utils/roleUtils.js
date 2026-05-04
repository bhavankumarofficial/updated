export const ROLE_LABELS = {
    SUPER_ADMIN: 'Super Admin',
    PRINCIPAL: 'Principal',
    PLACEMENT_OFFICER: 'Placement Officer',
    HOD: 'Head of Department',
    FACULTY: 'Faculty',
    CLASS_TUTOR: 'Class Tutor',
    STUDENT: 'Student',
};

export const ROLE_COLORS = {
    SUPER_ADMIN: '#EF4444',
    PRINCIPAL: '#8B5CF6',
    PLACEMENT_OFFICER: '#3B82F6',
    HOD: '#F97316',
    FACULTY: '#10B981',
    CLASS_TUTOR: '#06B6D4',
    STUDENT: '#6B7280',
};

export const getCurrentRole = () =>
    localStorage.getItem('edusphere_role') || '';

export const getCurrentName = () =>
    localStorage.getItem('edusphere_name') || '';

export const getCurrentDept = () =>
    localStorage.getItem('edusphere_department') || 'ALL';

export const hasRole = (...roles) =>
    roles.includes(getCurrentRole());

export const canAccess = (module, action) => {
    const role = getCurrentRole();
    const PERMS = {
        SUPER_ADMIN: { create: true, read: true, update: true, delete: true },
        PRINCIPAL: { create: false, read: true, update: true, delete: false },
        HOD: { create: false, read: true, update: true, delete: false },
        FACULTY: { create: false, read: true, update: false, delete: false },
        CLASS_TUTOR: { create: false, read: true, update: false, delete: false },
        STUDENT: { create: false, read: true, update: false, delete: false },
        PLACEMENT_OFFICER: { create: true, read: true, update: true, delete: true },
    };
    return PERMS[role]?.[action] || false;
};

// ── Existing helpers (unchanged) ─────────────────────────────────────────────
export const canWrite = (module) => {
    const role = getCurrentRole();
    const WRITE_ROLES = {
        PLACEMENT_MANAGEMENT: ['SUPER_ADMIN', 'PLACEMENT_OFFICER'],
        STUDENT_INFORMATION:  ['SUPER_ADMIN', 'CLASS_TUTOR'],
        USER_MANAGEMENT:      ['SUPER_ADMIN'],
        ATTENDANCE:           ['SUPER_ADMIN', 'FACULTY', 'CLASS_TUTOR'],
    };
    return (WRITE_ROLES[module] || []).includes(role);
};

export const canRead = (module) => {
    const role = getCurrentRole();
    const READ_ROLES = {
        PLACEMENT_MANAGEMENT: ['SUPER_ADMIN', 'PRINCIPAL', 'PLACEMENT_OFFICER', 'HOD', 'STUDENT'],
        STUDENT_INFORMATION:  ['SUPER_ADMIN', 'PRINCIPAL', 'PLACEMENT_OFFICER', 'HOD', 'FACULTY', 'CLASS_TUTOR', 'STUDENT'],
        USER_MANAGEMENT:      ['SUPER_ADMIN', 'PRINCIPAL', 'PLACEMENT_OFFICER', 'HOD'],
        ATTENDANCE:           ['SUPER_ADMIN', 'PRINCIPAL', 'PLACEMENT_OFFICER', 'HOD', 'FACULTY', 'CLASS_TUTOR', 'STUDENT'],
    };
    return (READ_ROLES[module] || []).includes(role);
};

// ── Curriculum Workflow RBAC ─────────────────────────────────────────────────

/** HOD can create, upload, edit, and delete curriculum for their own department */
export const canWriteCurriculum = () =>
    hasRole('HOD', 'SUPER_ADMIN');

/** HOD can submit their department's curriculum for Principal review */
export const canSubmitCurriculum = () =>
    hasRole('HOD', 'SUPER_ADMIN');

/** Principal can approve or reject a PENDING_REVIEW curriculum */
export const canReviewCurriculum = () =>
    hasRole('PRINCIPAL', 'SUPER_ADMIN');

/** HOD can publish an APPROVED curriculum to students/faculty */
export const canPublishCurriculum = () =>
    hasRole('HOD', 'SUPER_ADMIN');

/** Principal/HOD/Admin can view all curriculum regardless of status */
export const canViewAllCurriculum = () =>
    hasRole('PRINCIPAL', 'HOD', 'SUPER_ADMIN');

/** Faculty and Students only see PUBLISHED curriculum */
export const isReadOnlyCurriculumRole = () =>
    hasRole('FACULTY', 'CLASS_TUTOR', 'STUDENT', 'PLACEMENT_OFFICER');
