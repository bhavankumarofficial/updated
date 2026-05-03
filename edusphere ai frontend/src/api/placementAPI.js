import axiosInstance from './axiosInstance';

export const getAllPlacements = async () => {
    try {
        const res = await axiosInstance.get('/api/placement');
        return res.data;
    } catch { return []; }
};
export const createPlacement = async (data) => {
    const res = await axiosInstance.post('/api/placement', data);
    return res.data;
};
export const updatePlacement = async (id, data) => {
    const res = await axiosInstance.put(`/api/placement/${id}`, data);
    return res.data;
};
export const deletePlacement = async (id) => {
    const res = await axiosInstance.delete(`/api/placement/${id}`);
    return res.data;
};
