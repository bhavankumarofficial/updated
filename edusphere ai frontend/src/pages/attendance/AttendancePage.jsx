import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
    Box, Typography, Grid, Card, CardContent, 
    Table, TableBody, TableCell, TableContainer, TableHead, 
    TableRow, Paper, Button, FormControl, 
    InputLabel, Select, MenuItem, Stack, Chip, CircularProgress,
    Alert, Snackbar, ToggleButton, ToggleButtonGroup, LinearProgress,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField,
    Avatar, Collapse, IconButton, Tooltip, Tab, Tabs
} from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { DataGrid } from '@mui/x-data-grid';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { 
    CheckCircle, Cancel, Save, History, 
    EventNote, School, DoneAll, CalendarMonth,
    PostAdd, Warning, Info, Send, TrendingDown,
    PersonSearch, KeyboardArrowDown, KeyboardArrowUp,
    ThumbUp, ThumbDown, Assignment, Circle, People, Refresh,
    SwapHoriz, AdminPanelSettings, WarningAmber
} from '@mui/icons-material';
import SubstitutionRequestDialog from '../../components/attendance/SubstitutionRequestDialog';
import axiosInstance from '../../api/axiosInstance';
import PageWrapper from '../../components/common/PageWrapper';
import { 
    getAssignedSubjects, getStudentsForMarking, markAttendance,
    getCurrentClass, getAttendanceAnalytics, getRiskData, 
    requestEdit, getPendingEditRequests, processEditRequest,
    updateHodLeaveStatus, getAttendanceHistory
} from '../../api/attendanceAPI';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { hasRole, getCurrentDept, getCurrentRole } from '../../utils/roleUtils';

const StatCard = ({ title, value, icon: Icon, backgroundColor }) => (
    <Card sx={{ borderRadius: '1rem', boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)', height: '100%' }}>
        <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ backgroundColor, width: 48, height: 48, boxShadow: `0 4px 10px ${backgroundColor}40` }}>
                    <Icon sx={{ color: '#FFFFFF' }} />
                </Avatar>
                <Box>
                    <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>{title}</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E3A5F' }}>{value}</Typography>
                </Box>
            </Box>
        </CardContent>
    </Card>
);

const TutorRow = ({ student }) => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
                <TableCell>
                    <IconButton size="small" onClick={() => setOpen(!open)}>
                        {open ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                    </IconButton>
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{student.name}</TableCell>
                <TableCell>{student.rollNo}</TableCell>
                <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LinearProgress 
                            variant="determinate" 
                            value={student.overallPercentage} 
                            sx={{ width: 100, height: 8, borderRadius: 4, bgcolor: '#E2E8F0', '& .MuiLinearProgress-bar': { bgcolor: student.overallPercentage < 75 ? '#E74C3C' : '#27AE60' }}} 
                        />
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{student.overallPercentage.toFixed(1)}%</Typography>
                    </Box>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <Box sx={{ margin: 2 }}>
                            <Typography variant="subtitle2" gutterBottom component="div" sx={{ fontWeight: 700, color: '#64748B' }}>
                                Subject-wise Breakdown
                            </Typography>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Subject Code</TableCell>
                                        <TableCell align="right">Attendance %</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {student.subjectBreakdown.map((sub) => (
                                        <TableRow key={sub.subjectCode}>
                                            <TableCell>{sub.subjectCode}</TableCell>
                                            <TableCell align="right">
                                                <Chip label={`${sub.percentage.toFixed(1)}%`} size="small" color={sub.percentage < 75 ? 'error' : 'success'} variant="soft" />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>
        </>
    );
};

const AttendancePage = () => {
    const userRole = getCurrentRole();
    const userDept = getCurrentDept();
    
    const isFaculty = hasRole('FACULTY', 'CLASS_TUTOR');
    const isHOD = hasRole('HOD');
    const isStudent = hasRole('STUDENT');
    const isTutorOnly = getCurrentRole() === 'CLASS_TUTOR';
    const isPrincipal = hasRole('PRINCIPAL');

    const navigate = useNavigate();
    const location = useLocation();

    // Faculty State
    const [selectedYear, setSelectedYear] = useState('');
    const [selectedSemester, setSelectedSemester] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedPeriod, setSelectedPeriod] = useState('');
    const [subjects, setSubjects] = useState([]);
    const [students, setStudents] = useState([]);
    const [history, setHistory] = useState([]);
    const [loadingSubjects, setLoadingSubjects] = useState(false);
    const [loadingStudents, setLoadingStudents] = useState(false);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [historyModal, setHistoryModal] = useState({ open: false, data: [] });

    const yearOptions = [
        { label: 'Year 1', semesters: [1, 2], value: 1 },
        { label: 'Year 2', semesters: [3, 4], value: 2 },
        { label: 'Year 3', semesters: [5, 6], value: 3 },
        { label: 'Year 4', semesters: [7, 8], value: 4 },
    ];

    const departmentOptions = ['CSE', 'IT', 'MECH', 'ECE', 'EEE', 'CIVIL'];

    const [loading, setLoading] = useState(false);
    const [myAttendance, setMyAttendance] = useState({ overallPercentage: 0, totalClasses: 0, totalPresent: 0, subjects: [] });
    const [calendarData, setCalendarData] = useState([]);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [atRiskStudents, setAtRiskStudents] = useState([]);
    const [hodSummary, setHodSummary] = useState(null);
    const [tutorSummary, setTutorSummary] = useState([]);
    const [pendingLeaves, setPendingLeaves] = useState([]);
    const [hodNotifications, setHodNotifications] = useState([]);
    const [tutorSemester, setTutorSemester] = useState('1');

    // New Enhancement State
    const [analytics, setAnalytics] = useState(null);
    const [riskData, setRiskData] = useState(null);
    const [showRiskPanel, setShowRiskPanel] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [selectedRecordForEdit, setSelectedRecordForEdit] = useState(null);
    const [editStatus, setEditStatus] = useState('');
    const [editReason, setEditReason] = useState('');
    const [autoDetected, setAutoDetected] = useState(false);
    const [pendingEdits, setPendingEdits] = useState([]);
    
    // Substitution & Manual Mode State
    const [manualMode, setManualMode] = useState(false);
    const [isSubstitution, setIsSubstitution] = useState(false);
    const [originalFaculty, setOriginalFaculty] = useState('');
    const [autoDetectStatus, setAutoDetectStatus] = useState('idle');
    const [subDialogOpen, setSubDialogOpen] = useState(false);

    const [selectedRows, setSelectedRows] = useState([]);
    const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
    const [leaveFormData, setLeaveFormData] = useState({ startDate: new Date(), endDate: new Date(), reason: '' });
    const [deptSummary, setDeptSummary] = useState({});
    const [message, setMessage] = useState({ text: '', type: 'info' });

    // Initial Load
    useEffect(() => {
        if (isHOD) {
            loadHODData();
            axiosInstance.get(`/api/attendance/hod/notifications?department=${userDept}`)
                .then(res => setHodNotifications(res.data))
                .catch(() => setHodNotifications([]));
            fetchPendingEdits();
        }
        if (isStudent) loadStudentData();
        if (isTutorOnly) loadTutorData();
        if (isPrincipal) loadPrincipalData();
        if (isFaculty) {
            loadHistory();
            autoDetectClass();
        }
    }, [isHOD, isStudent, isTutorOnly, isPrincipal, isFaculty, userDept]);

    const autoDetectClass = async () => {
        setAutoDetectStatus('loading');
        try {
            const data = await getCurrentClass(userDept);
            if (data) {
                // Pre-fill existing filter state
                // Note: The backend returns 'sem' but existing frontend uses 'selectedSemester'
                // and 'year' (derived from sem usually, but let's see)
                const sem = data.sem || data.semester;
                const year = Math.ceil(sem / 2);
                
                setSelectedYear(year);
                setSelectedSemester(sem);
                setSelectedSubject(data.subjectCode);
                setSelectedPeriod(data.period);
                
                if (data.isSubstitution) {
                    setIsSubstitution(true);
                    setOriginalFaculty(data.originalFacultyEmail || '');
                    setAutoDetectStatus('substitution');
                } else {
                    setAutoDetected(true);
                    setAutoDetectStatus('detected');
                }

                handleLoadSubjects(sem);
                fetchAnalytics(sem);
                fetchRiskData(sem);
                
                // Load students for the auto-detected class
                setLoadingStudents(true);
                const studentsData = await getStudentsForMarking(userDept, sem);
                setStudents((studentsData || []).map(s => ({ ...s, status: 'PRESENT' })));
                setLoadingStudents(false);
            } else {
                setAutoDetectStatus('none');
            }
        } catch (err) { 
            console.error('[AutoDetect] Error:', err.message);
            setAutoDetectStatus('none');
        }
    };

    const fetchAnalytics = async (sem) => {
        try {
            const data = await getAttendanceAnalytics(userDept, sem);
            setAnalytics(data);
        } catch (err) { console.error(err); }
    };

    const fetchRiskData = async (sem) => {
        try {
            const data = await getRiskData(userDept, sem);
            setRiskData(data);
        } catch (err) { console.error(err); }
    };

    const fetchPendingEdits = async () => {
        try {
            const data = await getPendingEditRequests(userDept);
            setPendingEdits(data || []);
        } catch (err) { console.error(err); }
    };

    useEffect(() => {
        if (isTutorOnly) loadTutorData();
    }, [tutorSemester, isTutorOnly]);

    // --- Faculty Logic ---
    const loadHistory = async () => {
        setLoadingHistory(true);
        try {
            const data = await getAttendanceHistory(userDept);
            setHistory(data || []);
        } catch (err) { console.error(err); }
        finally { setLoadingHistory(false); }
    };

    const handleLoadSubjects = async (sem) => {
        setLoadingSubjects(true);
        setSubjects([]);
        try {
            const data = await getAssignedSubjects(userDept, sem);
            setSubjects(data || []);
        } catch (err) { 
            console.error(err);
            setSubjects([]); 
        } finally { 
            setLoadingSubjects(false); 
        }
    };

    const handleSubjectChange = async (subjectCode) => {
        setSelectedSubject(subjectCode);
        if (!subjectCode) {
            setStudents([]);
            return;
        }
        setLoadingStudents(true);
        try {
            fetchAnalytics(selectedSemester);
            fetchRiskData(selectedSemester);
            // Fetch students using the renamed API method
            const data = await getStudentsForMarking(userDept, selectedSemester);
            // Map students to local state with default PRESENT status
            const withStatus = (data || []).map(s => ({ ...s, status: 'PRESENT' }));
            setStudents(withStatus);
        } catch (err) { 
            console.error('Student load failed:', err);
            setStudents([]);
            setMessage({ text: 'Could not load students. Please try again.', type: 'error' });
        } finally { 
            setLoadingStudents(false); 
        }
    };

    const handleMarkAllPresent = () =>
        setStudents(prev => prev.map(s => ({ ...s, status: 'PRESENT' })));

    const handleStatusChange = (studentId, val) => {
        setStudents(prev => prev.map(s => s.studentId === studentId ? { ...s, status: val } : s));
    };

    const handleSubmitAttendance = async () => {
        if (!selectedSubject || students.length === 0) return;
        setSubmitting(true);
        try {
            const payload = {
                subjectCode: selectedSubject,
                department: userDept,
                semester: selectedSemester,
                year: selectedYear,
                date: format(selectedDate, 'yyyy-MM-dd'),
                period: selectedPeriod,
                records: students.map(s => ({ 
                    studentId: s.studentId, 
                    status: s.status 
                }))
            };
            await markAttendance(payload);
            setMessage({ 
                text: `Attendance submitted for ${selectedSubject} — Period ${selectedPeriod}, ${format(selectedDate, 'yyyy-MM-dd')}`, 
                type: 'success' 
            });
            // Reset student status back to all PRESENT
            setStudents(prev => prev.map(s => ({ ...s, status: 'PRESENT' })));
            loadHistory();
        } catch (err) {
            setMessage({ text: 'Submission failed. Please try again.', type: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    const handleViewSession = async (session) => {
        try {
            const data = await getSessionDetails(session.subjectCode, session.date, session.period);
            setHistoryModal({ open: true, data: data || [] });
        } catch (err) { setMessage({ text: 'Failed to load details', type: 'error' }); }
    };

    const handleEditRequest = async () => {
        try {
            await requestEdit({
                recordId: selectedRecordForEdit.id,
                newStatus: editStatus,
                reason: editReason
            });
            setMessage({ text: 'Edit request submitted successfully', type: 'success' });
            setEditDialogOpen(false);
        } catch (err) { setMessage({ text: 'Failed to submit edit request', type: 'error' }); }
    };

    const handleProcessEdit = async (id, status) => {
        try {
            await processEditRequest(id, status, 'Approved by HOD');
            setMessage({ text: `Request ${status} successfully`, type: 'success' });
            fetchPendingEdits();
        } catch (err) { setMessage({ text: 'Failed to process request', type: 'error' }); }
    };
    const loadHODData = async () => {
        try {
            setLoading(true);
            const summary = await getHODAttendanceSummary(userDept);
            setHodSummary(summary);
            const risk = await getAtRiskStudents(userDept);
            setAtRiskStudents(risk || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const loadStudentData = async () => {
        try {
            setLoading(true);
            const [attendance, calendar] = await Promise.all([
                getMyAttendance(),
                getMyCalendar(format(currentMonth, 'yyyy-MM'))
            ]);
            setMyAttendance(attendance);
            setCalendarData(calendar || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const loadTutorData = async () => {
        try {
            setLoading(true);
            const [summary, leaves] = await Promise.all([
                getClassAttendanceSummary(userDept, tutorSemester),
                getPendingLeaves(userDept, tutorSemester)
            ]);
            setTutorSummary(summary || []);
            setPendingLeaves(leaves || []);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const handleLeaveAction = async (leaveId, status) => {
        try {
            const remarks = prompt(`Enter remarks for ${status}:`) || "Processed by tutor";
            setSubmitting(true);
            await updateLeaveStatus(leaveId, status, remarks);
            setMessage({ text: `Leave ${status.toLowerCase()}!`, type: 'success' });
            loadTutorData();
        } catch (err) { setMessage({ text: 'Action failed', type: 'error' }); } finally { setSubmitting(false); }
    };

    // --- Principal Logic ---
    const loadPrincipalData = async () => {
        try {
            setLoading(true);
            const depts = ['CSE', 'IT', 'MECH', 'ECE', 'EEE', 'CIVIL'];
            const results = await Promise.all(depts.map(d => getHODAttendanceSummary(d)));
            const data = {};
            depts.forEach((d, i) => {
                const s = results[i];
                if (s) {
                    const avg = (s.year1Avg + s.year2Avg + s.year3Avg + s.year4Avg) / 4;
                    data[d] = avg;
                } else {
                    data[d] = 0;
                }
            });
            setDeptSummary(data);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };


    useEffect(() => { if (isStudent) loadStudentData(); }, [currentMonth, isStudent]);

    const handleLeaveSubmit = async () => {
        try {
            setSubmitting(true);
            await applyLeave({
                startDate: format(leaveFormData.startDate, 'yyyy-MM-dd'),
                endDate: format(leaveFormData.endDate, 'yyyy-MM-dd'),
                reason: leaveFormData.reason
            });
            setMessage({ text: 'Leave application submitted!', type: 'success' });
            setLeaveDialogOpen(false);
            loadStudentData();
        } catch (err) { setMessage({ text: 'Failed to submit leave', type: 'error' }); } finally { setSubmitting(false); }
    };

    const overallStats = useMemo(() => {
        return {
            percentage: myAttendance?.overallPercentage ?? 0,
            total: myAttendance?.totalClasses ?? 0,
            present: myAttendance?.totalPresent ?? 0
        };
    }, [myAttendance]);

    const riskColumns = [
        { field: 'name', headerName: 'Student Name', flex: 1, renderCell: (p) => <Typography sx={{ fontWeight: 600 }}>{p.value}</Typography> },
        { field: 'rollNo', headerName: 'Roll No', width: 120 },
        { field: 'semester', headerName: 'Sem', width: 80 },
        { field: 'percentage', headerName: 'Attendance %', width: 150, renderCell: (p) => (
            <Chip label={`${p.value.toFixed(1)}%`} color={p.value < 75 ? 'error' : 'warning'} variant="soft" size="small" sx={{ fontWeight: 800 }} />
        )},
        { field: 'shortfall', headerName: 'Shortfall', width: 100, renderCell: (p) => <Typography sx={{ color: '#E74C3C', fontWeight: 700 }}>+{p.value}</Typography> }
    ];

    if (loading && !isFaculty && !isTutorOnly && !isHOD && !isStudent) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 10 }}><CircularProgress /></Box>;

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <PageWrapper 
                title="Attendance Management" 
                subtitle={
                    userRole === 'PRINCIPAL' ? 'Institution-wide attendance overview' :
                    userRole === 'HOD' ? 'Departmental monitoring' :
                    (userRole === 'FACULTY' || userRole === 'CLASS_TUTOR') ? 'Daily roll call' :
                    userRole === 'STUDENT' ? 'Personal history' : ''
                }
            >
                
                {isTutorOnly && (
                    <Stack spacing={4} sx={{ mb: 6 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E3A5F' }}><Assignment sx={{mr:1, verticalAlign:'middle'}}/> Class Tutor Console</Typography>
                        <Card sx={{ borderRadius: '1rem', p: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                            <FormControl size="small" sx={{ width: 200 }}>
                                <InputLabel>Semester</InputLabel>
                                <Select value={tutorSemester} label="Semester" onChange={(e) => setTutorSemester(e.target.value)}>
                                    {[1,2,3,4,5,6,7,8].map(s => <MenuItem key={s} value={String(s)}>Semester {s}</MenuItem>)}
                                </Select>
                            </FormControl>
                        </Card>
                        {pendingLeaves.length > 0 && (
                            <Box>
                                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}><PostAdd color="primary" sx={{mr:1}} /> Pending Leaves</Typography>
                                <Grid container spacing={2}>
                                    {pendingLeaves.map((l) => (
                                        <Grid item xs={12} md={4} key={l.id}>
                                            <Card sx={{ borderRadius: '1rem', borderLeft: '5px solid #1E3A5F' }}>
                                                <CardContent>
                                                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{l.studentName}</Typography>
                                                    <Typography variant="caption">{l.startDate} to {l.endDate}</Typography>
                                                    <Typography variant="body2" sx={{ my: 1, fontStyle: 'italic' }}>"{l.reason}"</Typography>
                                                    <Stack direction="row" spacing={1}>
                                                        <Button size="small" variant="contained" color="success" startIcon={<ThumbUp/>} onClick={() => handleLeaveAction(l.id, 'APPROVED')}>Approve</Button>
                                                        <Button size="small" variant="outlined" color="error" startIcon={<ThumbDown/>} onClick={() => handleLeaveAction(l.id, 'REJECTED')}>Reject</Button>
                                                    </Stack>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    ))}
                                </Grid>
                            </Box>
                        )}
                        <Box>
                            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}><School color="primary" sx={{mr:1}}/> Class Summary</Typography>
                            <TableContainer component={Paper} sx={{ borderRadius: '1rem' }}>
                                <Table><TableHead sx={{bgcolor:'#F8FAFC'}}><TableRow><TableCell width={50} /><TableCell sx={{fontWeight:700}}>Name</TableCell><TableCell sx={{fontWeight:700}}>Roll No</TableCell><TableCell sx={{fontWeight:700}}>Overall %</TableCell></TableRow></TableHead>
                                <TableBody>{tutorSummary.map((s) => <TutorRow key={s.studentId} student={s} />)}</TableBody></Table>
                            </TableContainer>
                        </Box>
                    </Stack>
                )}

                {isPrincipal && (
                    <Box sx={{ mb: 6 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E3A5F', mb: 3 }}><TrendingDown sx={{mr:1, verticalAlign:'middle'}}/> Institution Overview</Typography>
                        <Grid container spacing={3}>
                            {['CSE', 'IT', 'MECH', 'ECE', 'EEE', 'CIVIL'].map(dept => (
                                <Grid item xs={12} sm={6} md={4} key={dept}>
                                    <Card variant="outlined" sx={{ 
                                        p: 3, 
                                        borderRadius: '1rem', 
                                        bgcolor: '#F8FAFC',
                                        border: '1px solid #E2E8F0',
                                        transition: 'transform 0.2s',
                                        '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }
                                    }}>
                                        <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 800 }}>{dept}</Typography>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mt: 1 }}>
                                            <Typography variant="h4" sx={{ fontWeight: 800, color: '#1E3A5F' }}>
                                                {deptSummary[dept] != null ? `${deptSummary[dept].toFixed(1)}%` : '0.0%'}
                                            </Typography>
                                            <Chip 
                                                label={deptSummary[dept] < 75 ? 'Low' : 'Healthy'} 
                                                size="small" 
                                                color={deptSummary[dept] < 75 ? 'error' : 'success'} 
                                                sx={{ fontWeight: 700 }}
                                            />
                                        </Box>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    </Box>
                )}                {isFaculty && (
                    <Stack spacing={4} sx={{ mb: 6 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E3A5F' }}>
                                <CheckCircle sx={{ mr: 1, verticalAlign: 'middle' }} /> Daily Attendance Marking
                            </Typography>
                            {autoDetected && !isSubstitution && (
                                <Chip 
                                    icon={<DoneAll />} 
                                    label="Current Class Auto-Detected" 
                                    color="success" 
                                    variant="soft" 
                                    sx={{ fontWeight: 700, px: 1 }} 
                                />
                            )}
                        </Box>

                        {/* Auto-detect status banners */}
                        {autoDetectStatus === 'loading' && (
                            <Alert severity="info" sx={{ mb: 2, borderRadius: '1rem' }} icon={<CircularProgress size={20} />}>
                                Detecting your current class...
                            </Alert>
                        )}

                        {autoDetectStatus === 'detected' && (
                            <Alert severity="success" sx={{ mb: 2, borderRadius: '1rem' }}
                                action={
                                    <Button size="small" color="inherit" onClick={() => setManualMode(true)}>
                                        Override
                                    </Button>
                                }>
                                Class auto-detected. You can override using the filter below.
                            </Alert>
                        )}

                        {autoDetectStatus === 'substitution' && (
                            <Alert severity="warning" sx={{ mb: 2, borderRadius: '1rem' }} icon={<SwapHoriz />}
                                action={
                                    <Button size="small" color="inherit" onClick={() => setManualMode(true)}>
                                        Override
                                    </Button>
                                }>
                                Substitution detected — you are marking for <b>{originalFaculty}</b>'s class.
                                You can override using the filter below.
                            </Alert>
                        )}

                        {autoDetectStatus === 'none' && (
                            <Alert severity="info" sx={{ mb: 2, borderRadius: '1rem' }} icon={<Info />}
                                action={
                                    <Button size="small" variant="contained" color="info" onClick={() => setSubDialogOpen(true)}>
                                        Request Substitution
                                    </Button>
                                }>
                                No class detected for current period. Select manually or request substitution if you are covering another faculty's class.
                            </Alert>
                        )}

                        {/* --- Enhancement 3 & 4: Analytics & Risk --- */}
                        {analytics && (
                            <Grid container spacing={3}>
                                <Grid item xs={12} md={8}>
                                    <Card sx={{ borderRadius: '1rem', p: 2, height: '100%' }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, color: '#64748B' }}>
                                            Subject-wise Attendance Distribution
                                        </Typography>
                                        <Box sx={{ height: 300 }}>
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={analytics.subjectWise}>
                                                    <XAxis dataKey="subjectCode" />
                                                    <YAxis domain={[0, 100]} />
                                                    <RechartsTooltip />
                                                    <Bar dataKey="average" radius={[4, 4, 0, 0]}>
                                                        {analytics.subjectWise.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.average < 75 ? '#E74C3C' : '#3498DB'} />
                                                        ))}
                                                    </Bar>
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </Box>
                                    </Card>
                                </Grid>
                                <Grid item xs={12} md={4}>
                                    <Card sx={{ borderRadius: '1rem', p: 2, height: '100%' }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, color: '#64748B' }}>
                                            Status Overview
                                        </Typography>
                                        <Box sx={{ height: 250 }}>
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={[
                                                            { name: 'Present', value: analytics.presentVsAbsent.present, fill: '#27AE60' },
                                                            { name: 'Absent', value: analytics.presentVsAbsent.absent, fill: '#E74C3C' }
                                                        ]}
                                                        innerRadius={60}
                                                        outerRadius={80}
                                                        paddingAngle={5}
                                                        dataKey="value"
                                                    >
                                                        <Cell key="present" fill="#27AE60" />
                                                        <Cell key="absent" fill="#E74C3C" />
                                                    </Pie>
                                                    <Legend verticalAlign="bottom" height={36}/>
                                                    <RechartsTooltip />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </Box>
                                        <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 1 }}>
                                            <Box sx={{ textAlign: 'center' }}>
                                                <Typography variant="h6" color="error" sx={{ fontWeight: 800 }}>{analytics.lowAttendanceCount}</Typography>
                                                <Typography variant="caption">At Risk Students</Typography>
                                            </Box>
                                            <Box sx={{ textAlign: 'center' }}>
                                                <Typography variant="h6" color="primary" sx={{ fontWeight: 800 }}>{analytics.totalStudents}</Typography>
                                                <Typography variant="caption">Total Strength</Typography>
                                            </Box>
                                        </Stack>
                                    </Card>
                                </Grid>
                            </Grid>
                        )}

                        {riskData && riskData.atRiskCount > 0 && (
                            <Alert 
                                severity="warning" 
                                icon={<Warning />}
                                sx={{ 
                                    borderRadius: '1rem', 
                                    border: '1px solid #FFCC00',
                                    '& .MuiAlert-message': { width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }
                                }}
                            >
                                <Box>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                                        Attendance Shortage Detected!
                                    </Typography>
                                    <Typography variant="body2">
                                        {riskData.atRiskCount} students in this semester are currently below 75% attendance.
                                    </Typography>
                                </Box>
                                <Button 
                                    size="small" 
                                    variant="contained" 
                                    color="warning" 
                                    onClick={() => setShowRiskPanel(!showRiskPanel)}
                                    startIcon={showRiskPanel ? <KeyboardArrowUp /> : <PersonSearch />}
                                >
                                    {showRiskPanel ? 'Hide List' : 'View Students'}
                                </Button>
                            </Alert>
                        )}

                        <Collapse in={showRiskPanel}>
                            <Card sx={{ borderRadius: '1rem', p: 2, border: '1px solid #E2E8F0' }}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 700 }}>Roll No</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Attendance %</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Trend</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Classes Needed</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {riskData?.students.map((s) => (
                                            <TableRow key={s.studentId}>
                                                <TableCell>{s.rollNo}</TableCell>
                                                <TableCell sx={{ fontWeight: 600 }}>{s.name}</TableCell>
                                                <TableCell>
                                                    <Chip label={`${s.percentage}%`} color="error" variant="soft" size="small" />
                                                </TableCell>
                                                <TableCell>
                                                    {s.trend === 'DECLINING' ? <TrendingDown color="error" /> : <TrendingDown color="success" sx={{ transform: 'rotate(180deg)' }} />}
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 700, color: '#E74C3C' }}>+{s.classesNeeded}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </Card>
                        </Collapse>
                        
                        <Card sx={{ borderRadius: '1rem', p: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                            <Grid container spacing={2} alignItems="center">
                                {/* Step 1: Department */}
                                <Grid item xs={12} sm={6} md={2}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel>Department</InputLabel>
                                        <Select value={userDept} label="Department" disabled={false}>
                                            {departmentOptions.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </Grid>

                                {/* Step 2: Year */}
                                <Grid item xs={12} sm={6} md={2}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel>Year</InputLabel>
                                        <Select 
                                            value={selectedYear} 
                                            label="Year" 
                                            onChange={e => { 
                                                setSelectedYear(e.target.value); 
                                                setSelectedSemester(''); 
                                                setSelectedSubject(''); 
                                                setStudents([]); 
                                            }}
                                        >
                                            {yearOptions.map(y => <MenuItem key={y.value} value={y.value}>{y.label}</MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </Grid>

                                {/* Step 3: Semester */}
                                <Grid item xs={12} sm={6} md={2}>
                                    <FormControl fullWidth size="small" disabled={!selectedYear}>
                                        <InputLabel>Semester</InputLabel>
                                        <Select 
                                            value={selectedSemester} 
                                            label="Semester" 
                                            onChange={e => { 
                                                setSelectedSemester(e.target.value); 
                                                setSelectedSubject(''); 
                                                setStudents([]); 
                                                handleLoadSubjects(e.target.value); 
                                            }}
                                        >
                                            {selectedYear && yearOptions.find(y => y.value === selectedYear).semesters.map(s => (
                                                <MenuItem key={s} value={s}>Semester {s}</MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>

                                {/* Step 4: Subject */}
                                <Grid item xs={12} sm={6} md={2}>
                                    <FormControl fullWidth size="small" disabled={!selectedSemester || loadingSubjects}>
                                        <InputLabel>Subject</InputLabel>
                                        <Select 
                                            value={selectedSubject || ''} 
                                            label="Subject" 
                                            onChange={e => handleSubjectChange(e.target.value)}
                                            displayEmpty
                                            disabled={!selectedSemester}
                                            sx={{ minWidth: 200 }}
                                        >
                                            <MenuItem value="">
                                                <em>{loadingSubjects ? 'Loading...' : 'Select Subject'}</em>
                                            </MenuItem>
                                            {subjects.map(sub => (
                                                <MenuItem key={sub.subjectCode} value={sub.subjectCode}>
                                                    {sub.subjectCode} — {sub.title}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>

                                {/* Step 5: Period */}
                                <Grid item xs={12} sm={6} md={2}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel>Period</InputLabel>
                                        <Select 
                                            value={selectedPeriod} 
                                            label="Period" 
                                            onChange={e => setSelectedPeriod(e.target.value)}
                                        >
                                            {[1, 2, 3, 4, 5, 6, 7, 8].map(p => <MenuItem key={p} value={p}>Period {p}</MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </Grid>

                                {/* Step 6: Date */}
                                <Grid item xs={12} sm={6} md={2}>
                                    <DatePicker
                                        label="Date"
                                        value={selectedDate}
                                        onChange={(newValue) => setSelectedDate(newValue)}
                                        renderInput={(params) => <TextField {...params} size="small" fullWidth />}
                                    />
                                </Grid>
                            </Grid>
                        </Card>

                         {selectedSubject && (
                             <Box sx={{ mt: 2 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E3A5F' }}>
                                        Roll Call: {subjects.find(s => s.subjectCode === selectedSubject)?.title || selectedSubject}
                                    </Typography>
                                    <Button 
                                        variant="outlined" 
                                        size="small" 
                                        startIcon={<DoneAll />} 
                                        onClick={handleMarkAllPresent}
                                        disabled={loadingStudents || students.length === 0}
                                    >
                                        Mark All Present
                                    </Button>
                                </Box>

                                <TableContainer component={Paper} sx={{ borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                                    <Table size="small">
                                        <TableHead sx={{ bgcolor: '#F8FAFC' }}>
                                            <TableRow>
                                                <TableCell width="15%" sx={{ fontWeight: 700 }}>Roll No</TableCell>
                                                <TableCell width="55%" sx={{ fontWeight: 700 }}>Student Name</TableCell>
                                                <TableCell width="30%" sx={{ fontWeight: 700 }} align="center">Attendance Status</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {loadingStudents ? (
                                                <TableRow>
                                                    <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                                                        <CircularProgress size={40} />
                                                        <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>Loading students...</Typography>
                                                    </TableCell>
                                                </TableRow>
                                            ) : students.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                                                        <Typography fontSize={13} color="text.secondary">
                                                            {selectedSubject ? 'No students found for this class.' : 'Select a subject to load students'}
                                                        </Typography>
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                students.map((student) => (
                                                    <TableRow key={student.studentId} hover sx={{ '&:hover': { bgcolor: '#F8FAFC' } }}>
                                                        <TableCell>{student.rollNo}</TableCell>
                                                        <TableCell>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                                <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem', bgcolor: 'primary.main' }}>
                                                                    {student.name.split(' ').map(n => n[0]).join('')}
                                                                </Avatar>
                                                                <Typography sx={{ fontWeight: 600 }}>{student.name}</Typography>
                                                            </Box>
                                                        </TableCell>
                                                        <TableCell align="center">
                                                            <ToggleButtonGroup 
                                                                value={student.status} 
                                                                exclusive 
                                                                size="small"
                                                                onChange={(e, val) => val && handleStatusChange(student.studentId, val)}
                                                                sx={{ 
                                                                    '& .MuiToggleButton-root': { border: '1px solid #E2E8F0', px: 2 },
                                                                    '& .Mui-selected': { fontWeight: 800 }
                                                                }}
                                                            >
                                                                <ToggleButton value="PRESENT" sx={{ '&.Mui-selected': { bgcolor: '#EAF3DE', color: '#27500A' } }}>P</ToggleButton>
                                                                <ToggleButton value="ABSENT" sx={{ '&.Mui-selected': { bgcolor: '#FCEBEB', color: '#791F1F' } }}>A</ToggleButton>
                                                                <ToggleButton value="LATE" sx={{ '&.Mui-selected': { bgcolor: '#FFF8E1', color: '#FF8F00' } }}>L</ToggleButton>
                                                                <ToggleButton value="OD" sx={{ '&.Mui-selected': { bgcolor: '#E3F2FD', color: '#1976D2' } }}>OD</ToggleButton>
                                                            </ToggleButtonGroup>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>

                                <Box sx={{ mt: 3, textAlign: 'right' }}>
                                    <Button 
                                        variant="contained" 
                                        size="large" 
                                        onClick={handleSubmitAttendance} 
                                        disabled={submitting || !selectedSubject || students.length === 0}
                                        startIcon={submitting ? <CircularProgress size={20} color="inherit" /> : <Send />}
                                        sx={{ bgcolor: '#1E3A5F', px: 6, py: 1.5, borderRadius: '12px' }}
                                    >
                                        Submit Attendance
                                    </Button>
                                </Box>
                            </Box>
                        )}

                        <Box sx={{ mt: 6 }}>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E3A5F', mb: 2 }}>
                                <History sx={{ mr: 1, verticalAlign: 'middle' }} /> Attendance History
                            </Typography>
                            <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                                <Table size="small">
                                    <TableHead sx={{ bgcolor: '#F8FAFC' }}>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Subject</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Period</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }} align="center">Students</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }} align="center">Present</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }} align="center">Absent</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {loadingHistory ? (
                                            <TableRow><TableCell colSpan={7} align="center"><CircularProgress size={20} sx={{ my: 2 }} /></TableCell></TableRow>
                                        ) : history.length === 0 ? (
                                            <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>No history found</TableCell></TableRow>
                                        ) : (
                                            history.map((h, i) => (
                                                <TableRow key={i} hover>
                                                    <TableCell>{h.date}</TableCell>
                                                    <TableCell sx={{ fontWeight: 600 }}>{h.subjectCode}</TableCell>
                                                    <TableCell>Period {h.period}</TableCell>
                                                    <TableCell align="center">{h.totalStudents}</TableCell>
                                                    <TableCell align="center" sx={{ color: '#27AE60', fontWeight: 600 }}>{h.present}</TableCell>
                                                    <TableCell align="center" sx={{ color: '#E74C3C', fontWeight: 600 }}>{h.absent}</TableCell>
                                                    <TableCell align="right">
                                                        <Button size="small" variant="outlined" onClick={() => handleViewSession(h)}>View List</Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    </Stack>
                )}

                {isHOD && (
                    <Stack spacing={4} sx={{ mb: 6 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E3A5F' }}><TrendingDown sx={{mr:1, verticalAlign:'middle'}}/> HOD Dashboard</Typography>
                        <Grid container spacing={3}>
                            {[1, 2, 3, 4].map(y => (
                                <Grid item xs={12} sm={6} md={3} key={y}>
                                    <StatCard 
                                        title={`Year ${y} Avg`} 
                                        value={hodSummary?.[`year${y}Avg`] != null ? `${hodSummary[`year${y}Avg`].toFixed(1)}%` : '0%'} 
                                        icon={TrendingDown} 
                                        backgroundColor={hodSummary?.[`year${y}Avg`] < 75 ? '#E74C3C' : '#1E3A5F'} 
                                    />
                                </Grid>
                            ))}
                        </Grid>
                        <Card sx={{ borderRadius: '1rem', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                            <Box sx={{ p: 3, borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="h6" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}><Warning color="error" /> Risk Monitor</Typography>
                                <Button variant="contained" color="error" startIcon={<Send />} disabled={selectedRows.length === 0 || submitting} onClick={async () => { try { setSubmitting(true); const msg = prompt("Enter warning:"); await sendAttendanceWarning(selectedRows, msg); setMessage({ text: "Warnings sent!", type: 'success' }); setSelectedRows([]); } catch (e) { setMessage({ text: "Failed", type: 'error' }); } finally { setSubmitting(false); } }}>Notify ({selectedRows.length})</Button>
                            </Box>
                            <Box sx={{ height: 400 }}><DataGrid rows={atRiskStudents} columns={riskColumns} getRowId={(r)=>r.studentId} checkboxSelection onRowSelectionModelChange={(newSelection) => setSelectedRows(newSelection)} sx={{ border: 'none' }} /></Box>
                            <Typography fontSize={11} color="text.secondary" sx={{ mt: 1, pb: 2, textAlign: 'center' }}>
                                Students will appear here once attendance is marked and falls below threshold.
                            </Typography>
                        </Card>

                        {pendingEdits.length > 0 && (
                            <Box sx={{ mt: 4 }}>
                                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                                    <PostAdd color="primary" sx={{ mr: 1, verticalAlign: 'middle' }} /> Pending Attendance Edits
                                </Typography>
                                <Grid container spacing={2}>
                                    {pendingEdits.map((req) => (
                                        <Grid item xs={12} md={6} key={req.id}>
                                            <Card sx={{ borderRadius: '1rem', p: 2, borderLeft: '5px solid #F39C12' }}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>Record #{req.recordId}</Typography>
                                                    <Chip label="PENDING" size="small" color="warning" variant="soft" />
                                                </Box>
                                                <Typography variant="body2" color="text.secondary">
                                                    Requested by: <b>{req.requestedBy}</b>
                                                </Typography>
                                                <Stack direction="row" spacing={1} sx={{ my: 1 }}>
                                                    <Chip label={req.oldStatus} size="small" variant="outlined" />
                                                    <Typography variant="body2">→</Typography>
                                                    <Chip label={req.newStatus} size="small" color="primary" />
                                                </Stack>
                                                <Typography variant="body2" sx={{ fontStyle: 'italic', mb: 2 }}>
                                                    "Reason: {req.reason}"
                                                </Typography>
                                                <Stack direction="row" spacing={1}>
                                                    <Button size="small" variant="contained" color="success" onClick={() => handleProcessEdit(req.id, 'APPROVED')}>Approve</Button>
                                                    <Button size="small" variant="outlined" color="error" onClick={() => handleProcessEdit(req.id, 'REJECTED')}>Reject</Button>
                                                </Stack>
                                            </Card>
                                        </Grid>
                                    ))}
                                </Grid>
                            </Box>
                        )}

                        <Box sx={{ mt: 4 }}>
                            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                                <Info color="primary" sx={{ mr: 1, verticalAlign: 'middle' }} /> Recent Attendance Activity
                            </Typography>
                            <Stack spacing={1}>
                                {hodNotifications.length === 0 ? (
                                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                        No attendance activity recorded for your department yet.
                                    </Typography>
                                ) : (
                                    hodNotifications.map(notif => (
                                        <Alert key={notif.id} severity="info" variant="outlined" sx={{ borderRadius: '0.8rem', border: '1px solid #E2E8F0', bgcolor: '#F8FAFC' }} icon={false}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                                                <Typography variant="body2" sx={{ fontWeight: 500, color: '#1E3A5F' }}>{notif.message}</Typography>
                                                <Typography variant="caption" color="text.secondary" sx={{ ml: 2, whiteSpace: 'nowrap' }}>{new Date(notif.createdAt).toLocaleString()}</Typography>
                                            </Box>
                                        </Alert>
                                    ))
                                )}
                            </Stack>
                        </Box>
                    </Stack>
                )}

                {isStudent && (
                    <Grid container spacing={4}>
                        <Grid item xs={12} md={8}>
                            <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}><School color="primary" sx={{ mr: 1 }} /> Subject Performance</Typography>
                            <Grid container spacing={2} sx={{ mb: 4 }}>
                                {(!myAttendance.subjects || myAttendance.subjects.length === 0) ? (
                                    <Grid item xs={12}>
                                        <Box sx={{ py: 3, textAlign: 'center' }}>
                                            <Typography color="text.secondary" fontSize={13}>
                                                No attendance data yet for this semester.
                                            </Typography>
                                        </Box>
                                    </Grid>
                                ) : (
                                    myAttendance.subjects.map((sub, i) => (
                                        <Grid item xs={12} key={i}>
                                            <Card sx={{ borderRadius: '1rem', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                                                <CardContent>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{sub.subjectTitle}</Typography>
                                                        <Typography variant="subtitle2" color="primary">{sub.present} / {sub.totalClasses}</Typography>
                                                    </Box>
                                                    <LinearProgress variant="determinate" value={sub.percentage} sx={{ height: 10, borderRadius: 5, mb: 2, bgcolor: '#E2E8F0', '& .MuiLinearProgress-bar': { bgcolor: sub.percentage < 75 ? '#E74C3C' : sub.percentage < 85 ? '#F39C12' : '#27AE60' } }} />
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        {sub.percentage < 85 && <Chip icon={<Warning sx={{ fontSize: '1rem !important' }} />} label={sub.percentage < 75 ? `Need ${sub.shortfallClasses75} classes for 75%` : `Need ${sub.shortfallClasses85} classes for 85%`} size="small" color={sub.percentage < 75 ? 'error' : 'warning'} variant="soft" sx={{ fontWeight: 700 }} />}
                                                        <Typography variant="h6" sx={{ ml: 'auto', fontWeight: 800 }}>{sub.percentage.toFixed(1)}%</Typography>
                                                    </Box>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    ))
                                )}
                            </Grid>

                            <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}><CalendarMonth color="primary" sx={{ mr: 1 }} /> Attendance Calendar</Typography>
                            <Paper sx={{ p: 3, borderRadius: '1rem' }}>
                                <Grid container spacing={1}>
                                    {eachDayOfInterval({
                                        start: startOfMonth(currentMonth),
                                        end: endOfMonth(currentMonth)
                                    }).map((day, idx) => {
                                        const record = calendarData.find(d => isSameDay(new Date(d.date), day));
                                        const status = record?.status;
                                        
                                        const getDayColor = () => {
                                            if (!status) return '#F1F5F9'; // Gray for no data
                                            if (status === 'PRESENT') return '#E8F5E9';
                                            if (status === 'ABSENT') return '#FFEBEE';
                                            if (status === 'LEAVE') return '#FFF3E0';
                                            return '#F1F5F9';
                                        };

                                        const getTextColor = () => {
                                            if (!status) return '#94A3B8';
                                            if (status === 'PRESENT') return '#2E7D32';
                                            if (status === 'ABSENT') return '#C62828';
                                            if (status === 'LEAVE') return '#EF6C00';
                                            return '#94A3B8';
                                        };

                                        return (
                                            <Grid item xs={1.7} key={idx}>
                                                <Tooltip title={`${format(day, 'MMM dd')}: ${status || 'No Data'}`}>
                                                    <Box sx={{ 
                                                        height: 40, 
                                                        display: 'flex', 
                                                        alignItems: 'center', 
                                                        justifyContent: 'center', 
                                                        borderRadius: '50%',
                                                        bgcolor: getDayColor(),
                                                        color: getTextColor(),
                                                        border: isSameDay(new Date(), day) ? '2px solid #1E3A5F' : 'none',
                                                        transition: 'transform 0.2s',
                                                        '&:hover': { transform: 'scale(1.1)' }
                                                    }}>
                                                        <Typography variant="caption" sx={{ fontWeight: 700 }}>{format(day, 'd')}</Typography>
                                                    </Box>
                                                </Tooltip>
                                            </Grid>
                                        );
                                    })}
                                </Grid>
                                <Stack direction="row" spacing={2} sx={{ mt: 3, justifyContent: 'center' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><Circle sx={{ color: '#2E7D32', fontSize: 12 }} /><Typography variant="caption">Present</Typography></Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><Circle sx={{ color: '#C62828', fontSize: 12 }} /><Typography variant="caption">Absent</Typography></Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><Circle sx={{ color: '#EF6C00', fontSize: 12 }} /><Typography variant="caption">Leave</Typography></Box>
                                </Stack>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Stack spacing={4}>
                                <Card sx={{ borderRadius: '1rem', textAlign: 'center', p: 3, bgcolor: '#1E3A5F', color: '#FFF' }}>
                                    <Typography variant="subtitle2" sx={{ opacity: 0.8, mb: 2 }}>Overall Presence</Typography>
                                    <Box sx={{ position: 'relative', display: 'inline-flex', mb: 2 }}>
                                        <CircularProgress variant="determinate" value={overallStats.percentage} size={120} thickness={6} sx={{ color: '#27AE60' }} />
                                        <Box sx={{ top: 0, left: 0, bottom: 0, right: 0, position: 'absolute', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Typography variant="h4" sx={{ fontWeight: 800 }}>{overallStats.percentage.toFixed(0)}%</Typography>
                                        </Box>
                                    </Box>
                                    <Button fullWidth variant="contained" startIcon={<PostAdd />} onClick={() => setLeaveDialogOpen(true)} sx={{ bgcolor: '#FFF', color: '#1E3A5F', fontWeight: 700 }}>Apply Leave</Button>
                                </Card>
                            </Stack>
                        </Grid>
                    </Grid>
                )}

                <Dialog open={leaveDialogOpen} onClose={() => setLeaveDialogOpen(false)}>
                    <DialogTitle sx={{ fontWeight: 700 }}>Apply for Leave</DialogTitle>
                    <DialogContent>
                        <Stack spacing={3} sx={{ mt: 2, minWidth: 300 }}>
                            <DatePicker label="Start" value={leaveFormData.startDate} onChange={(d)=>setLeaveFormData(p=>({...p,startDate:d}))} />
                            <DatePicker label="End" value={leaveFormData.endDate} onChange={(d)=>setLeaveFormData(p=>({...p,endDate:d}))} />
                            <TextField label="Reason" multiline rows={3} value={leaveFormData.reason} onChange={(e)=>setLeaveFormData(p=>({...p,reason:e.target.value}))} />
                        </Stack>
                    </DialogContent>
                    <DialogActions sx={{ p: 3 }}>
                        <Button onClick={() => setLeaveDialogOpen(false)}>Cancel</Button>
                        <Button variant="contained" onClick={handleLeaveSubmit} disabled={submitting} sx={{ bgcolor: '#1E3A5F' }}>Submit</Button>
                    </DialogActions>
                </Dialog>

                {/* Session Details Modal */}
                <Dialog open={historyModal.open} onClose={() => setHistoryModal({ open: false, data: [] })} maxWidth="sm" fullWidth>
                    <DialogTitle sx={{ fontWeight: 700, bgcolor: '#0F2744', color: '#fff' }}>Session Breakdown</DialogTitle>
                    <DialogContent sx={{ mt: 2 }}>
                        <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 700 }}>Roll No</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }} align="center">Status</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }} align="right">Action</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {historyModal.data.map((r, i) => (
                                            <TableRow key={i}>
                                                <TableCell>{r.rollNo || 'N/A'}</TableCell>
                                                <TableCell>{r.studentName || r.studentId}</TableCell>
                                                <TableCell align="center">
                                                    <Chip 
                                                        label={r.status} 
                                                        color={r.status === 'PRESENT' ? 'success' : r.status === 'ABSENT' ? 'error' : 'warning'} 
                                                        size="small" 
                                                        variant="soft" 
                                                    />
                                                </TableCell>
                                                <TableCell align="right">
                                                    <IconButton 
                                                        size="small" 
                                                        color="primary"
                                                        onClick={() => {
                                                            setSelectedRecordForEdit(r);
                                                            setEditStatus(r.status);
                                                            setEditDialogOpen(true);
                                                        }}
                                                    >
                                                        <Save fontSize="small" />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </DialogContent>
                            <DialogActions><Button onClick={() => setHistoryModal({ open: false, data: [] })}>Close</Button></DialogActions>
                        </Dialog>

                        {/* Edit Request Dialog */}
                        <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)}>
                            <DialogTitle sx={{ fontWeight: 700 }}>Request Attendance Edit</DialogTitle>
                            <DialogContent>
                                <Stack spacing={3} sx={{ mt: 2, minWidth: 350 }}>
                                    <Alert severity="info">All manual changes require HOD approval for audit purposes.</Alert>
                                    <Typography variant="body2">Editing record for: <b>{selectedRecordForEdit?.studentId}</b></Typography>
                                    <FormControl fullWidth>
                                        <InputLabel>New Status</InputLabel>
                                        <Select value={editStatus} label="New Status" onChange={(e) => setEditStatus(e.target.value)}>
                                            <MenuItem value="PRESENT">PRESENT</MenuItem>
                                            <MenuItem value="ABSENT">ABSENT</MenuItem>
                                            <MenuItem value="LATE">LATE</MenuItem>
                                            <MenuItem value="OD">OD (On Duty)</MenuItem>
                                        </Select>
                                    </FormControl>
                                    <TextField 
                                        label="Reason for Change" 
                                        multiline 
                                        rows={3} 
                                        value={editReason} 
                                        onChange={(e) => setEditReason(e.target.value)} 
                                        placeholder="e.g. Student was at a workshop, mistakenly marked absent"
                                    />
                                </Stack>
                            </DialogContent>
                            <DialogActions sx={{ p: 3 }}>
                                <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
                                <Button 
                                    variant="contained" 
                                    onClick={handleEditRequest} 
                                    disabled={!editReason}
                                    sx={{ bgcolor: '#1E3A5F' }}
                                >
                                    Submit Request
                                </Button>
                            </DialogActions>
                        </Dialog>

                <SubstitutionRequestDialog
                    open={subDialogOpen}
                    onClose={() => setSubDialogOpen(false)}
                    onSuccess={() => {
                        setSubDialogOpen(false);
                        setMessage({ text: 'Substitution request submitted successfully!', type: 'success' });
                    }}
                />

                <Snackbar open={!!message.text} autoHideDuration={4000} onClose={() => setMessage({ text: '', type: 'info' })}>
                    <Alert severity={message.type} variant="filled">{message.text}</Alert>
                </Snackbar>
            </PageWrapper>
        </LocalizationProvider>
    );
};

export default AttendancePage;
