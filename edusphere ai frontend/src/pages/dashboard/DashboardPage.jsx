import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie,
  Cell, Legend
} from 'recharts';
import {
  School, People, AccountBalance, TrendingUp,
  Refresh, EmojiEvents, Groups
} from '@mui/icons-material';
import { 
  Grid, Card, CardContent, Typography, Box, Stack, 
  LinearProgress, CircularProgress, Chip, ButtonBase, 
  Skeleton, Alert, Divider 
} from '@mui/material';
import {
  EventNote, AssignmentTurnedIn, Work, Chat, MenuBook,
  Notifications, TrendingDown, CheckCircle, Cancel,
  Info, Warning, Error as ErrorIcon, ChevronRight
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { 
  getDashboardStats, getStudentStats 
} from '../../api/dashboardAPI';
import { getAllDepartments, getSemesters } from '../../api/constantsAPI';
import axiosInstance from '../../api/axiosInstance';
import { getPublishedCurriculumByDept } from '../../api/timetableAPI';

const GENDER_COLORS = { 
  Male: '#3B82F6', Female: '#EC4899', Other: '#6B7280' 
};

const DashboardPage = () => {
  const role = localStorage.getItem('edusphere_role');
  const name = localStorage.getItem('edusphere_name');
  const dept = localStorage.getItem('edusphere_department');
  const token = localStorage.getItem('edusphere_token');
  const navigate = useNavigate();

  let userId = null;
  let userSem = 1;
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      userId = payload.id;
      userSem = payload.semester || 1;
    } catch (e) {}
  }

  const [studentDash, setStudentDash] = useState({
    stats: null, curriculum: null, marks: null, 
    attendance: null, events: null, placement: null, 
    notifications: null, loading: true, errors: {}
  });

  const [userStats, setUserStats]       = useState(null);
  const [studentStats, setStudentStats] = useState(null);
  const [deptColors, setDeptColors]     = useState({
    IT: '#3B82F6', CSE: '#10B981',
    ECE: '#F59E0B', EEE: '#EF4444',
    MECH: '#8B5CF6', CIVIL: '#06B6D4'
  });

  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [lastUpdated, setLastUpdated]   = useState(null);

  // Fetch department colors from backend
  useEffect(() => {
    const fetchDeptColors = async () => {
      try {
        const depts = await getAllDepartments();
        if (depts && depts.length > 0) {
          const colors = {};
          const colorPalette = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
          depts.forEach((d, idx) => {
            colors[d.code || d.name] = colorPalette[idx % colorPalette.length];
          });
          setDeptColors(colors);
        }
      } catch (err) {
        console.error('Error fetching department colors:', err);
      }
    };
    fetchDeptColors();
  }, []);

  useEffect(() => {
    if (role === 'STUDENT') {
      loadStudentDash();
    } else {
      loadAllStats();
    }
  }, [role]);

  const loadStudentDash = async () => {
    setStudentDash(prev => ({ ...prev, loading: true }));
    
    const fetchers = {
      stats: axiosInstance.get(`/api/students/stats/dashboard`),
      curriculum: getPublishedCurriculumByDept(dept),
      marks: userId ? axiosInstance.get(`/api/students/${userId}/marks`) : Promise.resolve({ data: [] }),
      attendance: userId ? axiosInstance.get(`/api/attendance/student/${userId}/summary`) : Promise.resolve({ data: null }),
      events: axiosInstance.get(`/api/students/events`).catch(() => ({ data: [] })),
      placement: axiosInstance.get(`/api/placement/drives`).catch(() => ({ data: [] })),
      notifications: axiosInstance.get(`/api/notifications`).catch(() => ({ data: [] }))
    };

    const results = await Promise.allSettled(Object.values(fetchers));
    const keys = Object.keys(fetchers);
    const newData = { loading: false, errors: {} };

    results.forEach((res, idx) => {
      const key = keys[idx];
      if (res.status === 'fulfilled') {
        newData[key] = res.value.data !== undefined ? res.value.data : res.value;
      } else {
        newData.errors[key] = true;
      }
    });

    setStudentDash(prev => ({ ...prev, ...newData }));
  };

  const loadAllStats = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [uStats, sStats] = await Promise.allSettled([
        getDashboardStats(),
        getStudentStats()
      ]);

      if (uStats.status === 'fulfilled') {
        setUserStats(uStats.value);
      } else {
        setError('Failed to load user stats');
      }

      if (sStats.status === 'fulfilled' && sStats.value) {
        setStudentStats(sStats.value);
      }

      setLastUpdated(new Date());
    } catch (err) {
      setError('Dashboard load failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    return h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
  };

  // 1. Loading State
  if (loading && role !== 'STUDENT') return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <Skeleton variant="rectangular" height={60} sx={{ borderRadius: '12px' }} />
      <Grid container spacing={2}>
        {[1,2,3,4].map(i => <Grid item xs={3} key={i}><Skeleton variant="rectangular" height={100} sx={{ borderRadius: '12px' }} /></Grid>)}
      </Grid>
      <Grid container spacing={2}>
        <Grid item xs={6}><Skeleton variant="rectangular" height={300} sx={{ borderRadius: '12px' }} /></Grid>
        <Grid item xs={6}><Skeleton variant="rectangular" height={300} sx={{ borderRadius: '12px' }} /></Grid>
      </Grid>
    </div>
  );

  // 2. Student Role
  if (role === 'STUDENT') {
    if (studentDash.loading) return (
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <Skeleton variant="rectangular" height={60} sx={{ borderRadius: '12px' }} />
        <Grid container spacing={3}>
          {[1,2,3,4].map(i => <Grid item xs={3} key={i}><Skeleton variant="rectangular" height={120} sx={{ borderRadius: '16px' }} /></Grid>)}
        </Grid>
        <Grid container spacing={3}>
          <Grid item xs={8}><Skeleton variant="rectangular" height={400} sx={{ borderRadius: '16px' }} /></Grid>
          <Grid item xs={4}><Skeleton variant="rectangular" height={400} sx={{ borderRadius: '16px' }} /></Grid>
        </Grid>
      </div>
    );

    return (
      <div style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
          <div>
            <h1 style={{ color: '#0F2744', fontWeight: 800, fontSize: '24px', margin: 0 }}>
              {getGreeting()}, {name?.split(' ')[0]} 👋
            </h1>
            <p style={{ color: '#6B7280', margin: '4px 0 0', fontSize: '13px' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              {dept && dept !== 'ALL' ? ` · ${dept} Department` : ''}
            </p>
          </div>
        </div>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          {[
            { label: 'CGPA', value: studentDash.stats?.cgpa?.toFixed(2) || '—', sub: '/ 10.0', icon: <EmojiEvents />, color: studentDash.stats?.cgpa < 6.0 ? '#EF4444' : studentDash.stats?.cgpa < 7.5 ? '#F59E0B' : '#10B981' },
            { label: 'Attendance', value: studentDash.stats?.attendancePercentage ? `${studentDash.stats.attendancePercentage}%` : '—', sub: studentDash.stats?.attendancePercentage < 85 ? 'Below threshold' : 'On track', icon: <AssignmentTurnedIn />, color: studentDash.stats?.attendancePercentage < 75 ? '#EF4444' : studentDash.stats?.attendancePercentage < 85 ? '#F59E0B' : '#10B981' },
            { label: 'Subjects', value: studentDash.curriculum?.find(g => g.semester === userSem)?.subjects?.length || '—', sub: `Semester ${userSem}`, icon: <MenuBook />, color: '#3B82F6' },
            { label: 'Backlogs', value: studentDash.stats?.backlogs ?? '—', sub: studentDash.stats?.backlogs === 0 ? 'Clear' : 'Pending', icon: <ErrorIcon />, color: studentDash.stats?.backlogs === 0 ? '#10B981' : '#EF4444' }
          ].map((card, i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Card sx={{ borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #E5E7EB' }}>
                <CardContent sx={{ p: 3 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="overline" sx={{ color: '#6B7280', fontWeight: 700 }}>{card.label}</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 800, color: '#0F2744' }}>{card.value}</Typography>
                      <Typography variant="caption" sx={{ color: card.color, fontWeight: 700 }}>{card.sub}</Typography>
                    </Box>
                    <Box sx={{ p: 1.5, borderRadius: '12px', bgcolor: `${card.color}15`, color: card.color }}>{card.icon}</Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} lg={8}>
            <Card sx={{ borderRadius: '16px', border: '1px solid #E5E7EB' }}>
              <Box sx={{ p: 3, borderBottom: '1px solid #F3F4F6', display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Semester Subjects</Typography>
                <Chip label={`Sem ${userSem}`} color="primary" variant="soft" />
              </Box>
              <CardContent sx={{ p: 0 }}>
                {studentDash.errors.curriculum ? <Box sx={{ p: 4, textAlign: 'center' }}>Could not load subjects</Box> : (
                  <Stack divider={<Divider />}>
                    {(studentDash.curriculum?.find(g => g.semester === userSem)?.subjects || []).map((sub, i) => {
                      const marks = studentDash.marks?.find(m => m.subjectCode === sub.subjectCode)?.internalMarks || 0;
                      return (
                        <Box key={i} sx={{ p: 3 }}>
                          <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{sub.title}</Typography>
                            <Typography variant="caption" sx={{ fontWeight: 700 }}>{marks}%</Typography>
                          </Stack>
                          <LinearProgress variant="determinate" value={marks} sx={{ height: 8, borderRadius: 4 }} />
                        </Box>
                      );
                    })}
                  </Stack>
                )}
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} lg={4}>
            <Stack spacing={3}>
              <Card sx={{ borderRadius: '16px', border: '1px solid #E5E7EB' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>Attendance Overview</Typography>
                  <Stack direction="row" spacing={3} alignItems="center">
                    <CircularProgress variant="determinate" value={studentDash.stats?.attendancePercentage || 0} size={80} thickness={5} />
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 800 }}>{studentDash.stats?.attendancePercentage || 0}%</Typography>
                      <Typography variant="caption">Overall Attendance</Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
              <Card sx={{ borderRadius: '16px', border: '1px solid #E5E7EB' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>Upcoming Events</Typography>
                  <Stack spacing={2}>
                    {(studentDash.events || []).slice(0, 3).map((ev, i) => (
                      <Box key={i} sx={{ p: 1.5, bgcolor: '#F9FAFB', borderRadius: '12px' }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{ev.title}</Typography>
                        <Typography variant="caption" sx={{ color: '#6B7280' }}>{new Date(ev.date).toLocaleDateString()}</Typography>
                      </Box>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card sx={{ borderRadius: '16px', height: '100%', border: '1px solid #E5E7EB' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>Placement Eligibility</Typography>
                <Stack spacing={2}>
                  {[
                    { label: 'CGPA ≥ 7.5', pass: (studentDash.stats?.cgpa || 0) >= 7.5 },
                    { label: 'Attendance ≥ 75%', pass: (studentDash.stats?.attendancePercentage || 0) >= 75 },
                    { label: 'No Active Backlogs', pass: (studentDash.stats?.backlogs || 0) === 0 }
                  ].map((cond, i) => (
                    <Stack key={i} direction="row" spacing={1.5} alignItems="center">
                      {cond.pass ? <CheckCircle sx={{ color: '#10B981' }} /> : <Cancel sx={{ color: '#EF4444' }} />}
                      <Typography variant="body2">{cond.label}</Typography>
                    </Stack>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ borderRadius: '16px', height: '100%', border: '1px solid #E5E7EB' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>Notifications</Typography>
                <Stack spacing={2}>
                  {(studentDash.notifications || []).slice(0, 3).map((n, i) => (
                    <Box key={i}>
                      <Typography variant="body2">{n.message}</Typography>
                      <Typography variant="caption" sx={{ color: '#9CA3AF' }}>{new Date(n.timestamp).toLocaleTimeString()}</Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ borderRadius: '16px', height: '100%', border: '1px solid #E5E7EB' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>Quick Access</Typography>
                <Grid container spacing={1.5}>
                  {[
                    { label: 'Curriculum', path: '/courses', icon: <School /> },
                    { label: 'Timetable', path: '/timetable', icon: <EventNote /> },
                    { label: 'Attendance', path: '/attendance', icon: <AssignmentTurnedIn /> },
                    { label: 'Placement', path: '/placement', icon: <Work /> },
                    { label: 'AI Chatbot', path: '/ai-chatbot', icon: <Chat /> },
                    { label: 'Library', path: '/library', icon: <MenuBook /> }
                  ].map((btn, i) => (
                    <Grid item xs={6} key={i}>
                      <ButtonBase onClick={() => navigate(btn.path)} sx={{ width: '100%', p: 2, borderRadius: '12px', bgcolor: '#F8FAFC', border: '1px solid #E2E8F0', '&:hover': { bgcolor: '#F1F5F9' } }}>
                        <Stack alignItems="center" spacing={1}>
                          <Box sx={{ color: '#3B82F6' }}>{btn.icon}</Box>
                          <Typography variant="caption" sx={{ fontWeight: 700 }}>{btn.label}</Typography>
                        </Stack>
                      </ButtonBase>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </div>
    );
  }

  // 3. Admin/Other Role Dashboard
  const deptChartData = userStats?.studentsByDepartment ? Object.entries(userStats.studentsByDepartment).map(([dept, count]) => ({ dept, Students: count, fill: deptColors[dept] || '#6B7280' })) : [];
  const yearChartData = userStats?.studentsByYear ? Object.entries(userStats.studentsByYear).filter(([, v]) => v > 0).map(([year, count]) => ({ year, Students: count })) : [];

  const statCards = [
    { label: 'Total Students', value: userStats?.totalStudents ?? '—', icon: <School />, color: '#3B82F6', bg: '#EFF6FF' },
    { label: 'Departments', value: userStats?.totalDepartments ?? '—', icon: <AccountBalance />, color: '#F59E0B', bg: '#FFFBEB' },
    { label: 'Staff Count', value: userStats ? (userStats.totalFaculty || 0) + (userStats.totalHODs || 0) : '—', icon: <People />, color: '#10B981', bg: '#ECFDF5' },
    { label: 'Top Performers', value: studentStats?.topPerformers ?? '—', icon: <EmojiEvents />, color: '#8B5CF6', bg: '#F5F3FF' }
  ];

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ color: '#0F2744', fontWeight: 800, fontSize: '24px', margin: 0 }}>{getGreeting()}, {name?.split(' ')[0]} 👋</h1>
          <p style={{ color: '#6B7280', margin: '4px 0 0', fontSize: '13px' }}>{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <button onClick={loadAllStats} style={{ padding: '8px 16px', backgroundColor: '#0F2744', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Refresh</button>
      </div>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((c, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <Card sx={{ borderRadius: '12px', border: '1px solid #E5E7EB' }}>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="overline" sx={{ fontWeight: 700 }}>{c.label}</Typography>
                    <Typography variant="h4" sx={{ fontWeight: 800 }}>{c.value}</Typography>
                  </Box>
                  <Box sx={{ p: 1.5, borderRadius: '10px', bgcolor: c.bg, color: c.color }}>{c.icon}</Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: '12px', border: '1px solid #E5E7EB' }}>
            <CardContent>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>Students by Department</Typography>
              <ResponsiveContainer width="100%" height={250}><BarChart data={deptChartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="dept" /><YAxis /><Tooltip /><Bar dataKey="Students" radius={[4,4,0,0]}>{deptChartData.map((e, i) => <Cell key={i} fill={e.fill} />)}</Bar></BarChart></ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: '12px', border: '1px solid #E5E7EB' }}>
            <CardContent>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>Enrollment by Year</Typography>
              <ResponsiveContainer width="100%" height={250}><BarChart data={yearChartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="year" /><YAxis /><Tooltip /><Bar dataKey="Students" fill="#3B82F6" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </div>
  );
};

export default DashboardPage;
