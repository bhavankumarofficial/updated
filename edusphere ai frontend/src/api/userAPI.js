import axiosInstance from './axiosInstance';

export const getAllUsers = async () => {
    const res = await axiosInstance.get('/api/auth/users');
    return res.data;
};
export const getUserById = async (id) => {
    const res = await axiosInstance.get(`/api/auth/users/${id}`);
    return res.data;
};
export const createUser = async (data) => {
    const res = await axiosInstance.post('/api/auth/users', data);
    return res.data;
};
export const updateUser = async (id, data) => {
    const res = await axiosInstance.put(`/api/auth/users/${id}`, data);
    return res.data;
};
export const deleteUser = async (id) => {
    const res = await axiosInstance.delete(`/api/auth/users/${id}`);
    return res.data;
};
export const getDepartmentStats = async () => {
    try {
        const res = await axiosInstance.get(
            '/api/auth/users/stats/departments');
        return res.data;
    } catch { return {}; }
};
export const updateUserPermissions = async (userId, permissions) => {
    const res = await axiosInstance.put(
        `/api/auth/users/${userId}/permissions`, permissions);
    return res.data;
};
export const adminResetPassword = async (
        userId, newPassword, confirmPassword) => {
    const res = await axiosInstance.put(
        `/api/auth/admin/change-password/${userId}`,
        { newPassword, confirmPassword });
    return res.data;
};
