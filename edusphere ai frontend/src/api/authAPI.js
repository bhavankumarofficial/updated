import axios from 'axios';

const BASE = 'http://localhost:8080';

export const login = async (email, password) => {
    const res = await axios.post(`${BASE}/api/auth/login`,
        { email, password },
        { headers: { 'Content-Type': 'application/json' }, timeout: 10000 }
    );
    return res.data;
};

export const changeOwnPassword = async (
        currentPassword, newPassword, confirmPassword) => {
    const token = localStorage.getItem('edusphere_token');
    const res = await axios.put(`${BASE}/api/auth/change-password`,
        { currentPassword, newPassword, confirmPassword },
        { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data;
};

export const adminChangePassword = async (
        userId, newPassword, confirmPassword) => {
    const token = localStorage.getItem('edusphere_token');
    const res = await axios.put(
        `${BASE}/api/auth/admin/change-password/${userId}`,
        { newPassword, confirmPassword },
        { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data;
};

export const getSetupStatus = async () => {
    const res = await axios.get(`${BASE}/api/auth/setup/status`);
    return res.data;
};
