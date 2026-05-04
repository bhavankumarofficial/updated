import axiosInstance from './axiosInstance';

export const getAllStudents = async (params = {}) => {
    const res = await axiosInstance.get('/api/students', { params });
    return res.data;
};
export const getStudentById = async (id) => {
    const res = await axiosInstance.get(`/api/students/${id}`);
    return res.data;
};
export const getStudentByEmail = async (email) => {
    const res = await axiosInstance.get(`/api/students/email/${email}`);
    return res.data;
};
export const createStudent = async (data) => {
    const res = await axiosInstance.post('/api/students', data);
    return res.data;
};
export const updateStudent = async (id, data) => {
    const res = await axiosInstance.put(`/api/students/${id}`, data);
    return res.data;
};
export const deleteStudent = async (id) => {
    const res = await axiosInstance.delete(`/api/students/${id}`);
    return res.data;
};
export const getStudentByRollNo = async (rollNo) => {
    const res = await axiosInstance.get(`/api/students/roll/${rollNo}`);
    return res.data;
};
