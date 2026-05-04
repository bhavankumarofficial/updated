import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import CurriculumNotificationBell from '../CurriculumNotificationBell';

const Navbar = () => {
  const location = useLocation();
  const [timeState, setTimeState] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTimeState(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const role = localStorage.getItem('edusphere_role');
  const name = localStorage.getItem('edusphere_name');

  const getRoleLabel = () => {
    const labels = {
      SUPER_ADMIN: 'Super Admin',
      PRINCIPAL: 'Principal',
      PLACEMENT_OFFICER: 'Placement Officer',
      HOD: 'Head of Dept',
      FACULTY: 'Faculty',
      CLASS_TUTOR: 'Class Tutor',
      STUDENT: 'Student'
    };
    return labels[role] || role;
  };

  const getPageTitle = () => {
    const titles = {
      '/dashboard':     'Dashboard',
      '/users':         'User Management',
      '/departments':   'Departments',
      '/courses':       'Course & Curriculum',
      '/students':      'Students',
      '/attendance':    'Attendance',
      '/timetable':     'Timetable (AI)',
      '/examinations':  'Examinations',
      '/analytics':     'AI Analytics',
      '/placement':     'Placement',
      '/library':       'Library',
      '/hostel':        'Hostel',
      '/finance':       'Fee & Finance',
      '/notifications': 'Notifications',
      '/ai-chatbot':    'AI Chatbot',
      '/reports':       'Reports',
      '/certificates':  'Certificates',
      '/lms':           'Learning Materials',
      '/alumni':        'Alumni',
      '/settings':      'Settings',
      '/change-password':'Change Password',
    };
    return titles[location.pathname] || 'EduSphere AI';
  };

  const currentTime = timeState.toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: true
  });
  
  const currentDate = timeState.toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });

  return (
    <div style={{
      width: '100%',
      height: '60px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      backgroundColor: '#FFFFFF',
      boxSizing: 'border-box'
    }}>

      {/* Left: Page Title */}
      <div>
        <h2 style={{
          color: '#0F2744',
          fontWeight: 700,
          fontSize: '18px',
          margin: 0
        }}>
          {getPageTitle()}
        </h2>
      </div>

      {/* Right: Date + User */}
      <div style={{ display:'flex', alignItems:'center', gap:'20px' }}>
        
        {/* Date Time */}
        <div style={{ textAlign:'right' }}>
          <div style={{ color:'#374151', fontSize:'13px', fontWeight:600 }}>
            {currentTime}
          </div>
          <div style={{ color:'#9CA3AF', fontSize:'11px' }}>
            {currentDate}
          </div>
        </div>

        {/* Notification Bell — System */}
        <div style={{
          width:'36px', height:'36px', borderRadius:'50%',
          backgroundColor:'#F3F4F6',
          display:'flex', alignItems:'center',
          justifyContent:'center', cursor:'pointer'
        }}>
          <NotificationsNoneIcon style={{fontSize:'20px', color:'#6B7280'}}/>
        </div>

        {/* Curriculum Workflow Notification Bell */}
        <CurriculumNotificationBell />

        {/* User Avatar */}
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <div style={{ textAlign:'right' }}>
            <div style={{ color:'#0F2744', fontSize:'13px', fontWeight:600 }}>
              {name}
            </div>
            <div style={{ color:'#3B82F6', fontSize:'11px', fontWeight:500 }}>
              {getRoleLabel()}
            </div>
          </div>
          <div style={{
            width:'36px', height:'36px', borderRadius:'50%',
            backgroundColor:'#0F2744',
            display:'flex', alignItems:'center',
            justifyContent:'center'
          }}>
            <span style={{ color:'#fff', fontWeight:700, fontSize:'14px' }}>
              {name?.charAt(0)?.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
