import axiosInstance from './axiosInstance';

// ════════════════════════════════════════════════════════════════════════════
// DEPARTMENTS
// ════════════════════════════════════════════════════════════════════════════
export const getAllDepartments = async () => {
    try {
        const res = await axiosInstance.get('/api/departments');
        return res.data || [];
    } catch (error) {
        console.error('Failed to fetch departments:', error);
        return [];
    }
};

export const getDepartmentById = async (id) => {
    try {
        const res = await axiosInstance.get(`/api/departments/${id}`);
        return res.data;
    } catch (error) {
        console.error('Failed to fetch department:', error);
        return null;
    }
};

// ════════════════════════════════════════════════════════════════════════════
// ROLES
// ════════════════════════════════════════════════════════════════════════════
export const getAllRoles = async () => {
    try {
        const res = await axiosInstance.get('/api/auth/roles');
        return res.data || [];
    } catch (error) {
        console.error('Failed to fetch roles:', error);
        return [];
    }
};

export const getRoleById = async (id) => {
    try {
        const res = await axiosInstance.get(`/api/auth/roles/${id}`);
        return res.data;
    } catch (error) {
        console.error('Failed to fetch role:', error);
        return null;
    }
};

// ════════════════════════════════════════════════════════════════════════════
// PERMISSIONS
// ════════════════════════════════════════════════════════════════════════════
export const getRolePermissions = async (roleId) => {
    try {
        const res = await axiosInstance.get(`/api/auth/roles/${roleId}/permissions`);
        return res.data || {};
    } catch (error) {
        console.error('Failed to fetch permissions:', error);
        return {};
    }
};

export const getAllPermissions = async () => {
    try {
        const res = await axiosInstance.get('/api/auth/permissions');
        return res.data || [];
    } catch (error) {
        console.error('Failed to fetch permissions:', error);
        return [];
    }
};

// ════════════════════════════════════════════════════════════════════════════
// COURSES
// ════════════════════════════════════════════════════════════════════════════
export const getCoursesByDepartment = async (deptId) => {
    try {
        const res = await axiosInstance.get(`/api/courses/department/${deptId}`);
        return res.data || [];
    } catch (error) {
        console.error('Failed to fetch courses:', error);
        return [];
    }
};

export const getAllCourses = async () => {
    try {
        const res = await axiosInstance.get('/api/courses');
        return res.data || [];
    } catch (error) {
        console.error('Failed to fetch courses:', error);
        return [];
    }
};

// ════════════════════════════════════════════════════════════════════════════
// ACADEMIC METADATA
// ════════════════════════════════════════════════════════════════════════════
export const getAcademicYears = async () => {
    try {
        const res = await axiosInstance.get('/api/academic/years');
        return res.data || [];
    } catch (error) {
        console.error('Failed to fetch academic years:', error);
        return [];
    }
};

export const getSemesters = async () => {
    try {
        const res = await axiosInstance.get('/api/academic/semesters');
        return res.data || [1, 2, 3, 4, 5, 6, 7, 8];
    } catch (error) {
        console.error('Failed to fetch semesters:', error);
        return [1, 2, 3, 4, 5, 6, 7, 8];
    }
};

// ════════════════════════════════════════════════════════════════════════════
// COMMON METADATA (fallback values included)
// ════════════════════════════════════════════════════════════════════════════
export const getDepartmentColors = async () => {
    try {
        const res = await axiosInstance.get('/api/metadata/department-colors');
        return res.data || getDefaultDeptMetadata();
    } catch (error) {
        console.error('Failed to fetch department colors:', error);
        return getDefaultDeptMetadata();
    }
};

export const getDefaultDeptMetadata = () => {
    return {
        IT:    { color:'#3B82F6', bg:'#EFF6FF', border:'#BFDBFE', icon:'💻', full:'Information Technology' },
        CSE:   { color:'#10B981', bg:'#ECFDF5', border:'#A7F3D0', icon:'🖥️', full:'Computer Science & Engineering' },
        ECE:   { color:'#F59E0B', bg:'#FFFBEB', border:'#FDE68A', icon:'📡', full:'Electronics & Communication' },
        EEE:   { color:'#EF4444', bg:'#FEF2F2', border:'#FECACA', icon:'⚡', full:'Electrical & Electronics' },
        MECH:  { color:'#8B5CF6', bg:'#F5F3FF', border:'#DDD6FE', icon:'⚙️', full:'Mechanical Engineering' },
        CIVIL: { color:'#06B6D4', bg:'#ECFEFF', border:'#A5F3FC', icon:'🏗️', full:'Civil Engineering' },
    };
};

export const getDefaultRoleLabels = () => {
    return {
        SUPER_ADMIN: 'Super Admin',
        PRINCIPAL: 'Principal',
        PLACEMENT_OFFICER: 'Placement Officer',
        HOD: 'Head of Department',
        FACULTY: 'Faculty',
        CLASS_TUTOR: 'Class Tutor',
        STUDENT: 'Student'
    };
};

export const getDefaultRoleColors = () => {
    return {
        SUPER_ADMIN: '#EF4444',
        PRINCIPAL: '#8B5CF6',
        PLACEMENT_OFFICER: '#3B82F6',
        HOD: '#F97316',
        FACULTY: '#10B981',
        CLASS_TUTOR: '#06B6D4',
        STUDENT: '#6B7280'
    };
};
