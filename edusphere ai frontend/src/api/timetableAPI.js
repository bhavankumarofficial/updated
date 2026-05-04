import axiosInstance from './axiosInstance';

// ── Curriculum ────────────────────────────────────────────
export const getCurriculum = async (dept, sem) => {
  const r = await axiosInstance.get(`/api/timetable/curriculum/${dept}/${sem}`);
  return r.data;
};

export const getAvailableSemesters = async (dept) => {
  const r = await axiosInstance.get(`/api/timetable/curriculum/${dept}/semesters`);
  return r.data;
};

export const saveCurriculum = async (dept, sem, subjects) => {
  const r = await axiosInstance.post(`/api/timetable/curriculum/${dept}/${sem}`, subjects);
  return r.data;
};

export const deleteCurriculum = async (dept, sem) => {
  const r = await axiosInstance.delete(`/api/timetable/curriculum/${dept}/${sem}`);
  return r.data;
};

// ── Curriculum with Workflow Status ───────────────────────
export const getCurriculumWithStatus = async (dept, sem) => {
  const r = await axiosInstance.get(`/api/timetable/curriculum/${dept}/${sem}/with-status`);
  return r.data;
};

export const getWorkflowStatus = async (dept, sem) => {
  const r = await axiosInstance.get(`/api/timetable/curriculum/workflow-status/${dept}/${sem}`);
  return r.data;
};

// ── Workflow Transitions ───────────────────────────────────
/** HOD: Submit curriculum to Principal for review */
export const submitCurriculum = async (dept, sem) => {
  const r = await axiosInstance.patch(`/api/timetable/curriculum/submit/${dept}/${sem}`);
  return r.data;
};

/** Principal: Approve a pending curriculum */
export const approveCurriculum = async (dept, sem, remarks = '') => {
  const r = await axiosInstance.patch(`/api/timetable/curriculum/approve/${dept}/${sem}`, { remarks });
  return r.data;
};

/** Principal: Reject with mandatory remarks */
export const rejectCurriculum = async (dept, sem, remarks) => {
  const r = await axiosInstance.patch(`/api/timetable/curriculum/reject/${dept}/${sem}`, { remarks });
  return r.data;
};

/** HOD: Publish an approved curriculum to department */
export const publishCurriculum = async (dept, sem) => {
  const r = await axiosInstance.patch(`/api/timetable/curriculum/publish/${dept}/${sem}`);
  return r.data;
};

/** Principal: Get all pending review curricula */
export const getPendingCurricula = async () => {
  const r = await axiosInstance.get('/api/timetable/curriculum/pending');
  return r.data;
};

/** Principal/HOD: Get curriculum history */
export const getCurriculumHistory = async () => {
  const r = await axiosInstance.get('/api/timetable/curriculum/history');
  return r.data;
};

/** Students/Faculty: Get only published curricula for a department */
export const getPublishedCurriculumByDept = async (dept) => {
  const r = await axiosInstance.get(`/api/timetable/curriculum/department/${dept}`);
  return r.data;
};

// ── Notifications ─────────────────────────────────────────
export const getCurriculumNotifications = async () => {
  const r = await axiosInstance.get('/api/timetable/curriculum/notifications');
  return r.data;
};

export const markNotificationRead = async (id) => {
  const r = await axiosInstance.patch(`/api/timetable/curriculum/notifications/${id}/read`);
  return r.data;
};

export const markAllNotificationsRead = async () => {
  const r = await axiosInstance.patch('/api/timetable/curriculum/notifications/read-all');
  return r.data;
};

// ── Timetable ─────────────────────────────────────────────
export const getTimetable = async (dept, sem, section) => {
  const r = await axiosInstance.get(`/api/timetable/${dept}/${sem}/${section}`);
  return r.data;
};

export const saveTimetable = async (payload) => {
  const r = await axiosInstance.post('/api/timetable/save', payload);
  return r.data;
};

export const publishTimetable = async (dept, sem, section) => {
  const r = await axiosInstance.put('/api/timetable/publish', { department: dept, semester: sem, section });
  return r.data;
};

// ── Faculty (from auth-service) ───────────────────────────
export const getFacultyByDept = async (dept) => {
  const r = await axiosInstance.get('/api/auth/users');
  const all = Array.isArray(r.data) ? r.data
    : Array.isArray(r.data?.content) ? r.data.content
    : Array.isArray(r.data?.users)   ? r.data.users
    : [];
  return all.filter(u =>
    ['FACULTY', 'HOD', 'CLASS_TUTOR'].includes(u.role) &&
    (!dept || !u.department || u.department?.toUpperCase() === dept?.toUpperCase())
  );
};
