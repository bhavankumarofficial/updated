import axiosInstance from './axiosInstance';

export const getAttendanceSummary = async () => {
    const res = await axiosInstance.get('/api/attendance/summary');
    return res.data;
};

export const getStudentAttendance = async (studentId) => {
    const res = await axiosInstance.get(`/api/attendance/student/${studentId}`);
    return res.data;
};

export const markAttendance = async (data) => {
    const res = await axiosInstance.post('/api/attendance/mark', data);
    return res.data;
};

export const updateAttendance = async (id, data) => {
    const res = await axiosInstance.put(`/api/attendance/${id}`, data);
    return res.data;
};

export const deleteAttendance = async (id) => {
    const res = await axiosInstance.delete(`/api/attendance/${id}`);
    return res.data;
};
