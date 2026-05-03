import axiosInstance from './axiosInstance';
import axios from 'axios';

export const getDashboardStats = async () => {
    const res = await axiosInstance.get(
        '/api/auth/dashboard/stats');
    return res.data;
};

export const getStudentStats = async () => {
    try {
        const token = localStorage.getItem('edusphere_token');
        const res = await axios.get(
            'http://localhost:8082/api/students/stats/dashboard',
            {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 5000
            }
        );
        return res.data;
    } catch (e) {
        console.warn('Student stats unavailable:', e.message);
        return null;
    }
};
