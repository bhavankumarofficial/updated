import axiosInstance from './axiosInstance';

// ════════════════════════════════════════════════════════════════════════════
// SYSTEM ENUMS AND REFERENCE DATA
// ════════════════════════════════════════════════════════════════════════════

// Get all valid gender options
export const getGenderOptions = async () => {
    try {
        const res = await axiosInstance.get('/api/enums/genders');
        return res.data || ['Male', 'Female', 'Other'];
    } catch (error) {
        console.error('Failed to fetch genders:', error);
        return ['Male', 'Female', 'Other'];
    }
};

// Get all valid statuses for students/users
export const getStatusOptions = async () => {
    try {
        const res = await axiosInstance.get('/api/enums/statuses');
        return res.data || ['ACTIVE', 'INACTIVE'];
    } catch (error) {
        console.error('Failed to fetch statuses:', error);
        return ['ACTIVE', 'INACTIVE'];
    }
};

// Get subject types
export const getSubjectTypes = async () => {
    try {
        const res = await axiosInstance.get('/api/enums/subject-types');
        return res.data || ['HS', 'BS', 'ES', 'PC', 'PE', 'OE', 'EEC'];
    } catch (error) {
        console.error('Failed to fetch subject types:', error);
        return ['HS', 'BS', 'ES', 'PC', 'PE', 'OE', 'EEC'];
    }
};

// Get timetable configuration
export const getTimetableConfig = async () => {
    try {
        const res = await axiosInstance.get('/api/enums/timetable-config');
        return res.data || {
            periods: [1, 2, 3, 4, 5, 6, 7, 8],
            days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            sections: ['A', 'B', 'C']
        };
    } catch (error) {
        console.error('Failed to fetch timetable config:', error);
        return {
            periods: [1, 2, 3, 4, 5, 6, 7, 8],
            days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            sections: ['A', 'B', 'C']
        };
    }
};

// Get academic years
export const getAcademicYears = async () => {
    try {
        const res = await axiosInstance.get('/api/enums/academic-years');
        if (res.data && res.data.length > 0) {
            return res.data;
        }
    } catch (error) {
        console.error('Failed to fetch academic years:', error);
    }
    // Fallback to derived years
    return Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i);
};

// Get year levels for students (1st year, 2nd year, etc.)
export const getYearLevels = async () => {
    try {
        const res = await axiosInstance.get('/api/enums/year-levels');
        return res.data || ['1st year', '2nd year', '3rd year', '4th year'];
    } catch (error) {
        console.error('Failed to fetch year levels:', error);
        return ['1st year', '2nd year', '3rd year', '4th year'];
    }
};

// Get system modules (for access control)
export const getSystemModules = async () => {
    try {
        const res = await axiosInstance.get('/api/enums/modules');
        return res.data || [];
    } catch (error) {
        console.error('Failed to fetch modules:', error);
        return [];
    }
};

// Get standard intake values for departments
export const getStandardIntakes = async () => {
    try {
        const res = await axiosInstance.get('/api/enums/intakes');
        return res.data || [30, 60, 120, 180];
    } catch (error) {
        console.error('Failed to fetch intake values:', error);
        return [30, 60, 120, 180];
    }
};
