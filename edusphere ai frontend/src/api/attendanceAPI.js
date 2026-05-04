import axiosInstance from './axiosInstance';

export const getAssignedSubjects = async (dept, sem) => {
    const res = await axiosInstance.get('/api/attendance/subjects', {
        params: { department: dept, semester: sem }
    });
    return res.data;
};

export const getStudentsForMarking = async (dept, sem) => {
    const res = await axiosInstance.get('/api/attendance/students', {
        params: { department: dept, semester: sem }
    });
    return res.data;
};

export const markAttendance = async (data) => {
    const res = await axiosInstance.post('/api/attendance/mark', data);
    return res.data;
};

export const getMarkedRecords = async (subjectCode, date, period) => {
    const res = await axiosInstance.get('/api/attendance/marked', {
        params: { subjectCode, date, period }
    });
    return res.data;
};

export const correctAttendance = async (recordId, status) => {
    const res = await axiosInstance.patch(`/api/attendance/correct/${recordId}`, { status });
    return res.data;
};

export const getAttendanceHistory = async (dept) => {
    const res = await axiosInstance.get('/api/attendance/history', {
        params: { department: dept }
    });
    return res.data;
};

export const getSessionDetails = async (subjectCode, date, period) => {
    const res = await axiosInstance.get('/api/attendance/session-details', {
        params: { subjectCode, date, period }
    });
    return res.data;
};

// --- Tutor Endpoints ---
export const getClassAttendanceSummary = async (dept, sem) => {
    const res = await axiosInstance.get('/api/attendance/tutor/class-summary', {
        params: { department: dept, semester: sem }
    });
    return res.data;
};

export const getPendingLeaves = async (dept, sem) => {
    const res = await axiosInstance.get('/api/attendance/tutor/leave-requests', {
        params: { department: dept, semester: sem }
    });
    return res.data;
};

export const updateLeaveStatus = async (leaveId, status, remarks) => {
    const res = await axiosInstance.patch(`/api/attendance/tutor/leave/${leaveId}`, { status, remarks });
    return res.data;
};

// --- HOD Endpoints ---
export const getAtRiskStudents = async (dept, threshold = 75) => {
    const res = await axiosInstance.get('/api/attendance/hod/at-risk', {
        params: { department: dept, threshold }
    });
    return res.data;
};

export const getHODAttendanceSummary = async (dept) => {
    const res = await axiosInstance.get('/api/attendance/hod/summary', {
        params: { department: dept }
    });
    return res.data;
};

export const sendAttendanceWarning = async (studentIds, message) => {
    const res = await axiosInstance.post('/api/attendance/hod/notify', { studentIds, message });
    return res.data;
};

// --- Student Endpoints ---
export const getMyAttendance = async () => {
    const res = await axiosInstance.get('/api/attendance/student/me');
    return res.data;
};

export const getMyCalendar = async (month) => {
    const res = await axiosInstance.get('/api/attendance/student/me/calendar', {
        params: { month }
    });
    return res.data;
};

export const applyLeave = async (data) => {
    const res = await axiosInstance.post('/api/attendance/leave', data);
    return res.data;
};

export const getStudentSummary = async (studentId) => {
    const res = await axiosInstance.get(`/api/attendance/summary/${studentId}`);
    return res.data;
};

// --- Enhancement Endpoints ---
export const getCurrentClass = async (dept) => {
    const res = await axiosInstance.get('/api/attendance/faculty/current-class', {
        params: { department: dept }
    });
    return res.data;
};

export const getAttendanceAnalytics = async (dept, sem) => {
    const res = await axiosInstance.get('/api/attendance/analytics', {
        params: { department: dept, semester: sem }
    });
    return res.data;
};

export const getRiskData = async (dept, sem) => {
    const res = await axiosInstance.get('/api/attendance/risk', {
        params: { department: dept, semester: sem }
    });
    return res.data;
};

export const requestEdit = async (data) => {
    const res = await axiosInstance.post('/api/attendance/edit-request', data);
    return res.data;
};

export const getPendingEditRequests = async (dept) => {
    const res = await axiosInstance.get('/api/attendance/hod/edit-requests', {
        params: { department: dept }
    });
    return res.data;
};

export const processEditRequest = async (id, status, remarks) => {
    const res = await axiosInstance.patch(`/api/attendance/hod/edit-requests/${id}`, { status, remarks });
    return res.data;
};

export const updateHodLeaveStatus = async (id, status, remarks) => {
    const res = await axiosInstance.patch(`/api/attendance/hod/leave/${id}`, { status, remarks });
    return res.data;
};
