import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LoginPage from './pages/auth/LoginPage';
import MainLayout from './components/layout/MainLayout';

// Pages that EXIST and work
import DashboardPage      from './pages/dashboard/DashboardPage';
import UserManagementPage from './pages/users/UserManagementPage';
import ChangePasswordPage from './pages/profile/ChangePasswordPage';

// Pages that may exist - wrap each in try/catch via lazy
const StudentListPage   = lazy(() => import('./pages/students/StudentListPage').catch(err => { console.error("StudentList load error:", err); return { default: () => <Fallback title="Students"/> }; }));
const StudentDeptPage   = lazy(() => import('./pages/students/StudentDeptPage').catch(err => { console.error("StudentDept load error:", err); return { default: () => <Fallback title="Student Department"/> }; }));
const AttendancePage    = lazy(() => import('./pages/attendance/AttendancePage').catch(err => { console.error("Attendance load error:", err); return { default: () => <Fallback title="Attendance"/> }; }));
const TimetablePage     = lazy(() => import('./pages/timetable/TimetablePage').catch(err => { console.error("Timetable load error:", err); return { default: () => <Fallback title="Timetable"/> }; }));
const ExamsPage         = lazy(() => import('./pages/exams/ExamsPage').catch(err => { console.error("Exams load error:", err); return { default: () => <Fallback title="Examinations"/> }; }));
const PlacementPage     = lazy(() => import('./pages/placement/PlacementPage').catch(err => { console.error("Placement load error:", err); return { default: () => <Fallback title="Placement"/> }; }));
const AnalyticsPage     = lazy(() => import('./pages/analytics/AnalyticsPage').catch(err => { console.error("Analytics load error:", err); return { default: () => <Fallback title="Analytics"/> }; }));
const LibraryPage       = lazy(() => import('./pages/library/LibraryPage').catch(err => { console.error("Library load error:", err); return { default: () => <Fallback title="Library"/> }; }));
const DepartmentPage    = lazy(() => import('./pages/departments/DepartmentPage').catch(err => { console.error("Departments load error:", err); return { default: () => <Fallback title="Departments"/> }; }));
const CoursePage        = lazy(() => import('./pages/courses/CoursePage').catch(err => { console.error("Courses load error:", err); return { default: () => <Fallback title="Courses"/> }; }));
const HostelPage        = lazy(() => import('./pages/hostel/HostelPage').catch(err => { console.error("Hostel load error:", err); return { default: () => <Fallback title="Hostel"/> }; }));
const FinancePage       = lazy(() => import('./pages/finance/FinancePage').catch(err => { console.error("Finance load error:", err); return { default: () => <Fallback title="Finance"/> }; }));
const AIChatbotPage     = lazy(() => import('./pages/chatbot/AIChatbotPage').catch(err => { console.error("Chatbot load error:", err); return { default: () => <Fallback title="AI Chatbot"/> }; }));
const ReportsPage       = lazy(() => import('./pages/reports/ReportsPage').catch(err => { console.error("Reports load error:", err); return { default: () => <Fallback title="Reports"/> }; }));
const CertificatesPage  = lazy(() => import('./pages/certificates/CertificatesPage').catch(err => { console.error("Certificates load error:", err); return { default: () => <Fallback title="Certificates"/> }; }));
const LMSPage           = lazy(() => import('./pages/lms/LMSPage').catch(err => { console.error("LMS load error:", err); return { default: () => <Fallback title="LMS"/> }; }));
const AlumniPage        = lazy(() => import('./pages/alumni/AlumniPage').catch(err => { console.error("Alumni load error:", err); return { default: () => <Fallback title="Alumni"/> }; }));
const SettingsPage      = lazy(() => import('./pages/settings/SettingsPage').catch(err => { console.error("Settings load error:", err); return { default: () => <Fallback title="Settings"/> }; }));
const NotificationsPage = lazy(() => import('./pages/notifications/NotificationsPage').catch(err => { console.error("Notifications load error:", err); return { default: () => <Fallback title="Notifications"/> }; }));

// Safe fallback for any page that fails to load
const Fallback = ({ title = 'Page' }) => (
    <div style={{ width: '100%' }}>
        <h1 style={{ color:'#0F2744', fontWeight:800, fontSize:'24px', margin:'0 0 8px' }}>
            {title}
        </h1>
        <div style={{
            backgroundColor:'#fff', borderRadius:'16px',
            border:'2px dashed #E5E7EB', padding:'80px 40px',
            textAlign:'center'
        }}>
            <div style={{ fontSize:'56px', marginBottom:'16px' }}>🚧</div>
            <h2 style={{ color:'#374151', fontWeight:700, margin:'0 0 8px' }}>
                {title} — Coming Soon
            </h2>
            <p style={{ color:'#9CA3AF', fontSize:'14px', margin:0 }}>
                This module is under development.
            </p>
        </div>
    </div>
);

// Loading spinner for lazy pages
const PageLoader = () => (
    <div style={{
        display:'flex', alignItems:'center',
        justifyContent:'center', height:'60vh',
        flexDirection:'column', gap:'12px'
    }}>
        <div style={{
            width:'40px', height:'40px', borderRadius:'50%',
            border:'3px solid #E5E7EB',
            borderTop:'3px solid #0F2744',
            animation:'spin 0.8s linear infinite'
        }}/>
        <p style={{ color:'#9CA3AF', fontSize:'13px' }}>Loading...</p>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
);

// Error boundary
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }
    static getDerivedStateFromError(e) {
        return { hasError: true, error: e };
    }
    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    padding:'40px', textAlign:'center',
                    fontFamily:'sans-serif'
                }}>
                    <div style={{ fontSize:'48px', marginBottom:'12px' }}>💥</div>
                    <h2 style={{ color:'#EF4444' }}>
                        {this.state.error?.message}
                    </h2>
                    <button onClick={() => this.setState({ hasError:false })}
                        style={{
                            padding:'10px 24px', background:'#0F2744',
                            color:'#fff', border:'none', borderRadius:'8px',
                            cursor:'pointer', fontWeight:600, marginTop:'16px'
                        }}>
                        Try Again
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

// Protected route
const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('edusphere_token');
    if (!token) {
        return <Navigate to="/login" replace />;
    }
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.exp * 1000 < Date.now()) {
            localStorage.clear();
            return <Navigate to="/login" replace />;
        }
    } catch {
        localStorage.clear();
        return <Navigate to="/login" replace />;
    }
    return children;
};

const App = () => {
    return (
        <ErrorBoundary>
            <BrowserRouter>
                <AuthProvider>
                    <Suspense fallback={<PageLoader />}>
                    <Routes>
                        {/* Public */}
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />

                        {/* Protected — all inside MainLayout */}
                        <Route element={
                            <ProtectedRoute>
                                <MainLayout />
                            </ProtectedRoute>
                        }>
                            <Route path="/dashboard"       element={<DashboardPage />} />
                            <Route path="/users"           element={<UserManagementPage />} />
                            <Route path="/departments"     element={<DepartmentPage />} />
                            <Route path="/courses"         element={<CoursePage />} />
                            <Route path="/students"           element={<StudentListPage />} />
                            <Route path="/students/dept/:deptName" element={<StudentDeptPage />} />
                            <Route path="/attendance"      element={<AttendancePage />} />
                            <Route path="/timetable"       element={<TimetablePage />} />
                            <Route path="/examinations"    element={<ExamsPage />} />
                            <Route path="/analytics"       element={<AnalyticsPage />} />
                            <Route path="/placement"       element={<PlacementPage />} />
                            <Route path="/library"         element={<LibraryPage />} />
                            <Route path="/hostel"          element={<HostelPage />} />
                            <Route path="/finance"         element={<FinancePage />} />
                            <Route path="/notifications"   element={<NotificationsPage />} />
                            <Route path="/ai-chatbot"      element={<AIChatbotPage />} />
                            <Route path="/reports"         element={<ReportsPage />} />
                            <Route path="/certificates"    element={<CertificatesPage />} />
                            <Route path="/lms"             element={<LMSPage />} />
                            <Route path="/alumni"          element={<AlumniPage />} />
                            <Route path="/settings"        element={<SettingsPage />} />
                            <Route path="/change-password" element={<ChangePasswordPage />} />
                        </Route>

                        {/* Catch all */}
                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                    </Suspense>
                </AuthProvider>
            </BrowserRouter>
        </ErrorBoundary>
    );
};

export default App;
