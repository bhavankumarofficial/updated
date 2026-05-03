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
        SUPER_ADMIN: { create:true, read:true, update:true, delete:true },
        PRINCIPAL:   { create:false,read:true, update:true, delete:false },
        HOD:         { create:false,read:true, update:true, delete:false },
        FACULTY:     { create:false,read:true, update:false,delete:false },
        CLASS_TUTOR: { create:false,read:true, update:false,delete:false },
        STUDENT:     { create:false,read:true, update:false,delete:false },
        PLACEMENT_OFFICER: { create:true,read:true,update:true,delete:true },
    };
    return PERMS[role]?.[action] || false;
};
