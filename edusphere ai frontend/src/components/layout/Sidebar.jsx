import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Dashboard, People, AccountBalance, MenuBook,
  School, EventNote, CalendarMonth, Assignment,
  BarChart, Work, LocalLibrary, Home,
  AccountBalanceWallet, Notifications, SmartToy,
  Summarize, CardMembership, OndemandVideo,
  Groups, Settings, Lock, Logout as LogoutIcon
} from '@mui/icons-material';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const role = localStorage.getItem('edusphere_role');
  const name = localStorage.getItem('edusphere_name');
  const dept = localStorage.getItem('edusphere_department');

  const allMenuItems = [
    { path:'/dashboard',      icon:<Dashboard/>,             label:'Dashboard',            roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','FACULTY','CLASS_TUTOR','STUDENT'] },
    { path:'/users',          icon:<People/>,                label:'User Management',       roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD'] },
    { path:'/departments',    icon:<AccountBalance/>,        label:'Departments',           roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD'] },
    { path:'/courses',        icon:<MenuBook/>,              label:'Course & Curriculum',   roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','FACULTY','CLASS_TUTOR','STUDENT'] },
    { path:'/students',       icon:<School/>,                label:'Students',              roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','FACULTY','CLASS_TUTOR','STUDENT'] },
    { path:'/attendance',     icon:<EventNote/>,             label:'Attendance',            roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','FACULTY','CLASS_TUTOR','STUDENT'] },
    { path:'/timetable',      icon:<CalendarMonth/>,         label:'Timetable (AI)',        roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','FACULTY','CLASS_TUTOR','STUDENT'] },
    { path:'/examinations',   icon:<Assignment/>,            label:'Examinations',          roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','FACULTY','CLASS_TUTOR','STUDENT'] },
    { path:'/analytics',      icon:<BarChart/>,              label:'AI Analytics',          roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','FACULTY','CLASS_TUTOR'] },
    { path:'/placement',      icon:<Work/>,                  label:'Placement',             roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','STUDENT'] },
    { path:'/library',        icon:<LocalLibrary/>,          label:'Library',               roles:['SUPER_ADMIN','PRINCIPAL','HOD','FACULTY','CLASS_TUTOR','STUDENT'] },
    { path:'/hostel',         icon:<Home/>,                  label:'Hostel',                roles:['SUPER_ADMIN','PRINCIPAL','HOD','STUDENT'] },
    { path:'/finance',        icon:<AccountBalanceWallet/>,  label:'Fee & Finance',         roles:['SUPER_ADMIN','PRINCIPAL','HOD','STUDENT'] },
    { path:'/notifications',  icon:<Notifications/>,         label:'Notifications',         roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','FACULTY','CLASS_TUTOR','STUDENT'] },
    { path:'/ai-chatbot',     icon:<SmartToy/>,              label:'AI Chatbot',            roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','FACULTY','CLASS_TUTOR','STUDENT'] },
    { path:'/reports',        icon:<Summarize/>,             label:'Reports',               roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','FACULTY','CLASS_TUTOR'] },
    { path:'/certificates',   icon:<CardMembership/>,        label:'Certificates',          roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','FACULTY','CLASS_TUTOR','STUDENT'] },
    { path:'/lms',            icon:<OndemandVideo/>,         label:'Learning Materials',    roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','FACULTY','CLASS_TUTOR','STUDENT'] },
    { path:'/alumni',         icon:<Groups/>,                label:'Alumni',                roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','STUDENT'] },
    { path:'/settings',       icon:<Settings/>,              label:'Settings',              roles:['SUPER_ADMIN'] },
    { path:'/change-password',icon:<Lock/>,                  label:'Change Password',       roles:['SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','FACULTY','CLASS_TUTOR','STUDENT'] },
  ];

  const visibleItems = allMenuItems.filter(
    item => item.roles.includes(role)
  );

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const getRoleColor = () => {
    const colors = {
      SUPER_ADMIN: '#EF4444',
      PRINCIPAL: '#8B5CF6',
      PLACEMENT_OFFICER: '#3B82F6',
      HOD: '#F97316',
      FACULTY: '#10B981',
      CLASS_TUTOR: '#06B6D4',
      STUDENT: '#6B7280'
    };
    return colors[role] || '#6B7280';
  };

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

  return (
    <div style={{
      width: '240px',
      minWidth: '240px',
      height: '100vh',
      backgroundColor: '#0F2744',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      fontFamily: "'Segoe UI', sans-serif"
    }}>

      {/* Logo Section */}
      <div style={{
        padding: '20px 16px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        flexShrink: 0
      }}>
        <div style={{ 
          display: 'flex', alignItems: 'center', gap: '10px' 
        }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '8px',
            background: 'linear-gradient(135deg,#3B82F6,#60A5FA)',
            display: 'flex', alignItems: 'center',
            justifyContent: 'center', flexShrink: 0
          }}>
            <span style={{ 
              color: '#fff', fontWeight: 800, fontSize: '16px' 
            }}>E</span>
          </div>
          <div>
            <div style={{ 
              color: '#FFFFFF', fontWeight: 700, 
              fontSize: '15px', lineHeight: 1.2 
            }}>
              EduSphere AI
            </div>
            <div style={{ 
              color: 'rgba(255,255,255,0.4)', 
              fontSize: '9px', letterSpacing: '1.5px',
              textTransform: 'uppercase'
            }}>
              University Management
            </div>
          </div>
        </div>
      </div>

      {/* Menu Items - scrollable */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        padding: '8px 8px',
        scrollbarWidth: 'none',   /* Firefox */
        msOverflowStyle: 'none',  /* IE */
      }}>
        <style>{`
          div::-webkit-scrollbar { display: none; }
        `}</style>

        {visibleItems.map((item) => {
          const isActive = location.pathname.startsWith(item.path);
          return (
            <div
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 10px',
                borderRadius: '8px',
                cursor: 'pointer',
                marginBottom: '2px',
                backgroundColor: isActive 
                  ? 'rgba(59,130,246,0.2)' 
                  : 'transparent',
                borderLeft: isActive 
                  ? '3px solid #3B82F6' 
                  : '3px solid transparent',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={e => {
                if (!isActive)
                  e.currentTarget.style.backgroundColor 
                    = 'rgba(255,255,255,0.06)';
              }}
              onMouseLeave={e => {
                if (!isActive)
                  e.currentTarget.style.backgroundColor 
                    = 'transparent';
              }}
            >
              {/* Icon */}
              <div style={{
                color: isActive ? '#60A5FA' : 'rgba(255,255,255,0.5)',
                display: 'flex', alignItems: 'center',
                flexShrink: 0,
                '& svg': { fontSize: '18px' }
              }}>
                {React.cloneElement(item.icon, { 
                  style: { fontSize: '18px' } 
                })}
              </div>
              {/* Label - never truncates */}
              <span style={{
                color: isActive 
                  ? '#FFFFFF' 
                  : 'rgba(255,255,255,0.65)',
                fontSize: '13px',
                fontWeight: isActive ? 600 : 400,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                flex: 1
              }}>
                {item.label}
              </span>
              {/* Active dot */}
              {isActive && (
                <div style={{
                  width: '6px', height: '6px',
                  borderRadius: '50%',
                  backgroundColor: '#3B82F6',
                  flexShrink: 0
                }}/>
              )}
            </div>
          );
        })}
      </div>

      {/* User Info + Logout */}
      <div style={{
        borderTop: '1px solid rgba(255,255,255,0.08)',
        padding: '12px 10px',
        flexShrink: 0
      }}>
        {/* User card */}
        <div style={{
          display: 'flex', alignItems: 'center',
          gap: '10px', padding: '8px 10px',
          borderRadius: '8px',
          backgroundColor: 'rgba(255,255,255,0.05)',
          marginBottom: '6px'
        }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '50%',
            backgroundColor: getRoleColor(),
            display: 'flex', alignItems: 'center',
            justifyContent: 'center', flexShrink: 0
          }}>
            <span style={{ 
              color: '#fff', fontWeight: 700, fontSize: '13px' 
            }}>
              {name ? name.charAt(0).toUpperCase() : 'U'}
            </span>
          </div>
          <div style={{ overflow: 'hidden', flex: 1 }}>
            <div style={{
              color: '#FFFFFF', fontSize: '12px',
              fontWeight: 600,
              overflow: 'hidden', textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {name || 'User'}
            </div>
            <div style={{
              color: getRoleColor(), fontSize: '10px',
              fontWeight: 500
            }}>
              {getRoleLabel()}
              {dept && dept !== 'ALL' ? ` · ${dept}` : ''}
            </div>
          </div>
        </div>

        {/* Logout button */}
        <div
          onClick={handleLogout}
          style={{
            display: 'flex', alignItems: 'center',
            gap: '8px', padding: '8px 10px',
            borderRadius: '8px', cursor: 'pointer',
            color: 'rgba(255,255,255,0.5)',
            transition: 'all 0.15s'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.backgroundColor 
              = 'rgba(239,68,68,0.15)';
            e.currentTarget.style.color = '#EF4444';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.backgroundColor 
              = 'transparent';
            e.currentTarget.style.color 
              = 'rgba(255,255,255,0.5)';
          }}
        >
          <LogoutIcon style={{ fontSize: '16px' }}/>
          <span style={{ fontSize: '13px', fontWeight: 500 }}>
            Logout
          </span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
