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

// Aliases and additional methods for Resume Screening
export const getAllCriteria = async () => {
    const res = await axiosInstance.get('/api/placement');
    return { data: res.data };
};

export const createCriteria = async (data) => {
    const res = await axiosInstance.post('/api/placement', data);
    return res.data;
};

export const getRankedList = async (criteriaId) => {
    const res = await axiosInstance.get(`/api/placement/ranked/${criteriaId}`);
    return { data: res.data };
};

export const uploadResume = async (data) => {
    const res = await axiosInstance.post('/api/placement/upload', data);
    return res.data;
};

export const runShortlisting = async (criteriaId) => {
    const res = await axiosInstance.post(`/api/placement/shortlist/${criteriaId}`);
    return res.data;
};
