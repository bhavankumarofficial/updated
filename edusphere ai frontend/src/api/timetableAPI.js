import axiosInstance from './axiosInstance';

// ── Curriculum ────────────────────────────────────────────
export const getCurriculum = async (dept, sem) => {
  const r = await axiosInstance.get(
    `/api/timetable/curriculum/${dept}/${sem}`
  );
  return r.data;
};

export const getAvailableSemesters = async (dept) => {
  const r = await axiosInstance.get(
    `/api/timetable/curriculum/${dept}/semesters`
  );
  return r.data;
};

export const saveCurriculum = async (dept, sem, subjects) => {
  const r = await axiosInstance.post(
    `/api/timetable/curriculum/${dept}/${sem}`,
    subjects
  );
  return r.data;
};

// ── Timetable ─────────────────────────────────────────────
export const getTimetable = async (dept, sem, section) => {
  const r = await axiosInstance.get(
    `/api/timetable/${dept}/${sem}/${section}`
  );
  return r.data;
};

export const saveTimetable = async (payload) => {
  const r = await axiosInstance.post(
    '/api/timetable/save',
    payload
  );
  return r.data;
};

export const publishTimetable = async (dept, sem, section) => {
  const r = await axiosInstance.put(
    '/api/timetable/publish',
    { department: dept, semester: sem, section }
  );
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
    (!dept ||
     !u.department ||
     u.department?.toUpperCase() === dept?.toUpperCase())
  );
};
