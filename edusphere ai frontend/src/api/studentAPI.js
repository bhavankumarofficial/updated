import axiosInstance from './axiosInstance';

export const getAllStudents = async (params = {}) => {
    const res = await axiosInstance.get(
        'http://localhost:8082/api/students', { params });
    return res.data;
};
export const getStudentById = async (id) => {
    const res = await axiosInstance.get(
        `http://localhost:8082/api/students/${id}`);
    return res.data;
};
export const createStudent = async (data) => {
    const res = await axiosInstance.post(
        'http://localhost:8082/api/students', data);
    return res.data;
};
export const updateStudent = async (id, data) => {
    const res = await axiosInstance.put(
        `http://localhost:8082/api/students/${id}`, data);
    return res.data;
};
export const deleteStudent = async (id) => {
    const res = await axiosInstance.delete(
        `http://localhost:8082/api/students/${id}`);
    return res.data;
};
export const getStudentByRollNo = async (rollNo) => {
    const res = await axiosInstance.get(
        `http://localhost:8082/api/students/roll/${rollNo}`);
    return res.data;
};
