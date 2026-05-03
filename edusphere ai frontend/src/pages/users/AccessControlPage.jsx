import React, { useState, useEffect } from 'react';
import { getAllUsers, updateUserPermissions } from '../../api/userAPI';

// ── 19 Modules from RBAC table ─────────────────────────────────
const MODULES = [
  { key: 'user_management',        label: 'User Management',               icon: '👤', category: 'Administration' },
  { key: 'department_management',  label: 'Department Management',          icon: '🏛️', category: 'Administration' },
  { key: 'system_config',          label: 'System Config & AI Training',    icon: '⚙️', category: 'Administration' },
  { key: 'course_curriculum',      label: 'Course & Curriculum',            icon: '📚', category: 'Academic' },
  { key: 'student_information',    label: 'Student Information System',     icon: '🎓', category: 'Academic' },
  { key: 'attendance',             label: 'Attendance Management',          icon: '📋', category: 'Academic' },
  { key: 'timetable',              label: 'Timetable Management (AI)',      icon: '📅', category: 'Academic' },
  { key: 'examination',            label: 'Examination & Grading',          icon: '📝', category: 'Academic' },
  { key: 'ai_analytics',           label: 'AI Performance Analytics',       icon: '📊', category: 'Analytics' },
  { key: 'reports',                label: 'Report & Analytics Dashboard',   icon: '📈', category: 'Analytics' },
  { key: 'placement',              label: 'Placement Management',           icon: '💼', category: 'Career' },
  { key: 'library',                label: 'Library Management',             icon: '📖', category: 'Facilities' },
  { key: 'hostel',                 label: 'Hostel Management',              icon: '🏠', category: 'Facilities' },
  { key: 'fee_finance',            label: 'Fee & Finance Management',       icon: '💰', category: 'Facilities' },
  { key: 'notifications',          label: 'Notification & Communication',   icon: '🔔', category: 'Communication' },
  { key: 'ai_chatbot',             label: 'AI Chatbot Interaction',         icon: '🤖', category: 'Communication' },
  { key: 'certificates',           label: 'Certificate & Document Mgmt',    icon: '🏆', category: 'Documents' },
  { key: 'lms',                    label: 'Learning Material Upload (LMS)', icon: '🎬', category: 'Documents' },
  { key: 'alumni',                 label: 'Alumni Management',              icon: '👥', category: 'Documents' },
];

const CATEGORIES = ['Administration', 'Academic', 'Analytics', 'Career', 'Facilities', 'Communication', 'Documents'];

// Default permissions per role (from your RBAC table)
const DEFAULT_ROLE_PERMS = {
  SUPER_ADMIN: Object.fromEntries(MODULES.map(m => [m.key, { C:true, R:true, U:true, D:true }])),
  PRINCIPAL: {
    user_management:       { C:false, R:true,  U:false, D:false },
    department_management: { C:false, R:true,  U:true,  D:false },
    system_config:         { C:false, R:false, U:false, D:false },
    course_curriculum:     { C:false, R:true,  U:true,  D:false },
    student_information:   { C:false, R:true,  U:false, D:false },
    attendance:            { C:false, R:true,  U:false, D:false },
    timetable:             { C:false, R:true,  U:true,  D:false },
    examination:           { C:false, R:true,  U:false, D:false },
    ai_analytics:          { C:false, R:true,  U:false, D:false },
    reports:               { C:false, R:true,  U:false, D:false },
    placement:             { C:false, R:true,  U:false, D:false },
    library:               { C:false, R:true,  U:false, D:false },
    hostel:                { C:false, R:true,  U:false, D:false },
    fee_finance:           { C:false, R:true,  U:true,  D:false },
    notifications:         { C:true,  R:true,  U:true,  D:false },
    ai_chatbot:            { C:false, R:true,  U:false, D:false },
    certificates:          { C:false, R:true,  U:true,  D:false },
    lms:                   { C:false, R:true,  U:false, D:false },
    alumni:                { C:false, R:true,  U:false, D:false },
  },
  PLACEMENT_OFFICER: {
    user_management:       { C:false, R:true,  U:false, D:false },
    department_management: { C:false, R:true,  U:false, D:false },
    system_config:         { C:false, R:false, U:false, D:false },
    course_curriculum:     { C:false, R:true,  U:false, D:false },
    student_information:   { C:false, R:true,  U:false, D:false },
    attendance:            { C:true,  R:true,  U:true,  D:true  },
    timetable:             { C:true,  R:true,  U:true,  D:false },
    examination:           { C:false, R:true,  U:false, D:false },
    ai_analytics:          { C:false, R:true,  U:false, D:false },
    reports:               { C:false, R:true,  U:false, D:false },
    placement:             { C:true,  R:true,  U:true,  D:true  },
    library:               { C:false, R:false, U:false, D:false },
    hostel:                { C:false, R:false, U:false, D:false },
    fee_finance:           { C:false, R:false, U:false, D:false },
    notifications:         { C:true,  R:true,  U:true,  D:false },
    ai_chatbot:            { C:false, R:true,  U:false, D:false },
    certificates:          { C:false, R:true,  U:false, D:false },
    lms:                   { C:false, R:true,  U:false, D:false },
    alumni:                { C:false, R:true,  U:false, D:false },
  },
  HOD: {
    user_management:       { C:false, R:true,  U:false, D:false },
    department_management: { C:false, R:true,  U:false, D:false },
    system_config:         { C:false, R:false, U:false, D:false },
    course_curriculum:     { C:true,  R:true,  U:true,  D:false },
    student_information:   { C:false, R:true,  U:true,  D:false },
    attendance:            { C:false, R:true,  U:false, D:false },
    timetable:             { C:true,  R:true,  U:true,  D:false },
    examination:           { C:false, R:true,  U:true,  D:false },
    ai_analytics:          { C:false, R:true,  U:false, D:false },
    reports:               { C:false, R:true,  U:false, D:false },
    placement:             { C:false, R:true,  U:false, D:false },
    library:               { C:false, R:true,  U:false, D:false },
    hostel:                { C:false, R:true,  U:false, D:false },
    fee_finance:           { C:false, R:true,  U:false, D:false },
    notifications:         { C:true,  R:true,  U:true,  D:false },
    ai_chatbot:            { C:false, R:true,  U:false, D:false },
    certificates:          { C:false, R:true,  U:true,  D:false },
    lms:                   { C:false, R:false, U:false, D:false },
    alumni:                { C:true,  R:true,  U:true,  D:true  },
  },
  FACULTY: {
    user_management:       { C:false, R:false, U:false, D:false },
    department_management: { C:false, R:false, U:false, D:false },
    system_config:         { C:false, R:false, U:false, D:false },
    course_curriculum:     { C:false, R:true,  U:false, D:false },
    student_information:   { C:false, R:true,  U:false, D:false },
    attendance:            { C:true,  R:true,  U:true,  D:false },
    timetable:             { C:false, R:true,  U:false, D:false },
    examination:           { C:true,  R:true,  U:true,  D:false },
    ai_analytics:          { C:false, R:true,  U:false, D:false },
    reports:               { C:false, R:true,  U:false, D:false },
    placement:             { C:false, R:false, U:false, D:false },
    library:               { C:false, R:true,  U:false, D:false },
    hostel:                { C:false, R:false, U:false, D:false },
    fee_finance:           { C:false, R:false, U:false, D:false },
    notifications:         { C:true,  R:true,  U:false, D:false },
    ai_chatbot:            { C:false, R:true,  U:false, D:false },
    certificates:          { C:false, R:true,  U:false, D:false },
    lms:                   { C:true,  R:true,  U:true,  D:true  },
    alumni:                { C:false, R:true,  U:false, D:false },
  },
  CLASS_TUTOR: {
    user_management:       { C:false, R:false, U:false, D:false },
    department_management: { C:false, R:false, U:false, D:false },
    system_config:         { C:false, R:false, U:false, D:false },
    course_curriculum:     { C:false, R:true,  U:false, D:false },
    student_information:   { C:true,  R:true,  U:true,  D:true  },
    attendance:            { C:true,  R:true,  U:true,  D:false },
    timetable:             { C:false, R:true,  U:false, D:false },
    examination:           { C:false, R:true,  U:true,  D:false },
    ai_analytics:          { C:false, R:true,  U:false, D:false },
    reports:               { C:false, R:true,  U:false, D:false },
    placement:             { C:false, R:false, U:false, D:false },
    library:               { C:false, R:true,  U:false, D:false },
    hostel:                { C:false, R:false, U:false, D:false },
    fee_finance:           { C:false, R:false, U:false, D:false },
    notifications:         { C:true,  R:true,  U:false, D:false },
    ai_chatbot:            { C:false, R:true,  U:false, D:false },
    certificates:          { C:false, R:true,  U:false, D:false },
    lms:                   { C:false, R:true,  U:true,  D:false },
    alumni:                { C:false, R:false, U:false, D:false },
  },
  STUDENT: {
    user_management:       { C:false, R:false, U:false, D:false },
    department_management: { C:false, R:false, U:false, D:false },
    system_config:         { C:false, R:false, U:false, D:false },
    course_curriculum:     { C:false, R:true,  U:false, D:false },
    student_information:   { C:false, R:true,  U:false, D:false },
    attendance:            { C:false, R:true,  U:false, D:false },
    timetable:             { C:false, R:true,  U:false, D:false },
    examination:           { C:false, R:true,  U:false, D:false },
    ai_analytics:          { C:false, R:false, U:false, D:false },
    reports:               { C:false, R:false, U:false, D:false },
    placement:             { C:false, R:true,  U:false, D:false },
    library:               { C:false, R:true,  U:false, D:false },
    hostel:                { C:false, R:true,  U:false, D:false },
    fee_finance:           { C:false, R:true,  U:false, D:false },
    notifications:         { C:false, R:true,  U:false, D:false },
    ai_chatbot:            { C:false, R:true,  U:false, D:false },
    certificates:          { C:false, R:true,  U:false, D:false },
    lms:                   { C:false, R:true,  U:false, D:false },
    alumni:                { C:false, R:true,  U:false, D:false },
  },
};

const ROLE_COLORS = {
  SUPER_ADMIN:'#EF4444', PRINCIPAL:'#8B5CF6',
  PLACEMENT_OFFICER:'#3B82F6', HOD:'#F97316',
  FACULTY:'#10B981', CLASS_TUTOR:'#06B6D4', STUDENT:'#6B7280'
};
const ROLE_LABELS = {
  SUPER_ADMIN:'Super Admin', PRINCIPAL:'Principal',
  PLACEMENT_OFFICER:'Placement Officer', HOD:'Head of Dept',
  FACULTY:'Faculty', CLASS_TUTOR:'Class Tutor', STUDENT:'Student'
};

// Parse module_permissions from user object
const parsePerms = (user) => {
  if (user.modulePermissions) {
    try {
      return typeof user.modulePermissions === 'string'
        ? JSON.parse(user.modulePermissions)
        : user.modulePermissions;
    } catch { /* fall through */ }
  }
  // fallback to role defaults
  return DEFAULT_ROLE_PERMS[user.role]
    || Object.fromEntries(MODULES.map(m => [m.key, { C:false, R:false, U:false, D:false }]));
};

// ── Main Component ─────────────────────────────────────────────
const AccessControlPage = () => {
  const currentRole = localStorage.getItem('edusphere_role');
  const canEdit = currentRole === 'SUPER_ADMIN' || currentRole === 'PRINCIPAL';

  const [users,         setUsers]         = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [search,        setSearch]        = useState('');
  const [filterRole,    setFilterRole]    = useState('ALL');
  const [selectedUser,  setSelectedUser]  = useState(null);
  const [perms,         setPerms]         = useState({});
  const [saving,        setSaving]        = useState(false);
  const [saveMsg,       setSaveMsg]       = useState('');
  const [saveError,     setSaveError]     = useState('');
  const [unsaved,       setUnsaved]       = useState(false);
  const [activeCategory,setActiveCategory]= useState('All');

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await getAllUsers();
      // Filter out SUPER_ADMIN from list (can't edit their perms)
      setUsers(data.filter(u => u.role !== 'SUPER_ADMIN'));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const selectUser = (user) => {
    if (unsaved && selectedUser) {
      if (!window.confirm('You have unsaved changes. Discard?')) return;
    }
    setSelectedUser(user);
    setPerms(parsePerms(user));
    setUnsaved(false);
    setSaveMsg('');
    setSaveError('');
    setActiveCategory('All');
  };

  const togglePerm = (moduleKey, bit) => {
    if (!canEdit) return;
    setPerms(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        [bit]: !prev[moduleKey]?.[bit]
      }
    }));
    setUnsaved(true);
    setSaveMsg('');
  };

  const toggleAllForModule = (moduleKey) => {
    if (!canEdit) return;
    const cur = perms[moduleKey] || {};
    const allOn = cur.C && cur.R && cur.U && cur.D;
    setPerms(prev => ({
      ...prev,
      [moduleKey]: { C: !allOn, R: !allOn, U: !allOn, D: !allOn }
    }));
    setUnsaved(true);
  };

  const resetToRoleDefault = () => {
    if (!selectedUser) return;
    setPerms(DEFAULT_ROLE_PERMS[selectedUser.role]
      || Object.fromEntries(MODULES.map(m =>
        [m.key, { C:false, R:false, U:false, D:false }])));
    setUnsaved(true);
    setSaveMsg('');
  };

  const revokeAll = () => {
    setPerms(Object.fromEntries(
      MODULES.map(m => [m.key, { C:false, R:false, U:false, D:false }])
    ));
    setUnsaved(true);
  };

  const grantAll = () => {
    setPerms(Object.fromEntries(
      MODULES.map(m => [m.key, { C:true, R:true, U:true, D:true }])
    ));
    setUnsaved(true);
  };

  const savePermissions = async () => {
    if (!selectedUser) return;
    try {
      setSaving(true);
      setSaveError('');
      await updateUserPermissions(selectedUser.id, perms);
      setSaveMsg('✅ Permissions saved successfully!');
      setUnsaved(false);
      // Update local user list
      setUsers(prev => prev.map(u =>
        u.id === selectedUser.id
          ? { ...u, modulePermissions: perms }
          : u
      ));
      setSelectedUser(prev => ({ ...prev, modulePermissions: perms }));
      setTimeout(() => setSaveMsg(''), 3000);
    } catch (e) {
      setSaveError('❌ Save failed: ' + (e.response?.data?.error || e.message));
    } finally {
      setSaving(false);
    }
  };

  // Filter users for left panel
  const filteredUsers = users.filter(u => {
    const matchSearch = !search
      || u.name?.toLowerCase().includes(search.toLowerCase())
      || u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === 'ALL' || u.role === filterRole;
    return matchSearch && matchRole;
  });

  // Modules to show based on category filter
  const visibleModules = activeCategory === 'All'
    ? MODULES
    : MODULES.filter(m => m.category === activeCategory);

  // Count active permissions for a user
  const countActivePerms = (user) => {
    const p = parsePerms(user);
    return Object.values(p).reduce((sum, bits) =>
      sum + Object.values(bits).filter(Boolean).length, 0);
  };

  const inputStyle = {
    width:'100%', height:'36px', border:'1.5px solid #E5E7EB',
    borderRadius:'8px', padding:'0 12px', fontSize:'13px',
    color:'#1F2937', backgroundColor:'#F9FAFB',
    outline:'none', boxSizing:'border-box'
  };

  const CRUDbit = ({ label, active, onClick, color, disabled }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      style={{
        width:'30px', height:'30px',
        borderRadius:'6px', border:'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        backgroundColor: active ? color : '#F3F4F6',
        color: active ? '#fff' : '#9CA3AF',
        fontWeight: 700, fontSize:'11px',
        transition:'all 0.15s',
        opacity: disabled ? 0.5 : 1
      }}
    >
      {label}
    </button>
  );

  const CRUD_COLORS = { C:'#10B981', R:'#3B82F6', U:'#F97316', D:'#EF4444' };

  return (
    <div style={{
      display:'flex', gap:'0', height:'calc(100vh - 108px)',
      fontFamily:"'Segoe UI',sans-serif", overflow:'hidden'
    }}>

      {/* ── LEFT: User List ─────────────────────────────── */}
      <div style={{
        width:'300px', minWidth:'300px',
        backgroundColor:'#fff',
        borderRight:'1px solid #E5E7EB',
        display:'flex', flexDirection:'column',
        overflow:'hidden', borderRadius:'12px 0 0 12px'
      }}>

        {/* Header */}
        <div style={{
          padding:'16px', borderBottom:'1px solid #F3F4F6',
          backgroundColor:'#0F2744'
        }}>
          <h3 style={{
            color:'#fff', fontWeight:700,
            fontSize:'14px', margin:'0 0 12px'
          }}>
            👥 Select User
          </h3>
          <input style={{
            ...inputStyle,
            backgroundColor:'rgba(255,255,255,0.1)',
            border:'1px solid rgba(255,255,255,0.2)',
            color:'#fff'
          }}
            placeholder="Search users..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select style={{
            ...inputStyle, marginTop:'8px',
            backgroundColor:'rgba(255,255,255,0.1)',
            border:'1px solid rgba(255,255,255,0.2)',
            color:'#fff'
          }}
            value={filterRole}
            onChange={e => setFilterRole(e.target.value)}
          >
            <option value="ALL" style={{color:'#1F2937'}}>All Roles</option>
            {Object.keys(ROLE_LABELS)
              .filter(r => r !== 'SUPER_ADMIN')
              .map(r => (
                <option key={r} value={r} style={{color:'#1F2937'}}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
          </select>
        </div>

        {/* User list */}
        <div style={{ flex:1, overflowY:'auto' }}>
          {loading ? (
            <div style={{padding:'24px',textAlign:'center',color:'#9CA3AF',fontSize:'13px'}}>
              Loading...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div style={{padding:'24px',textAlign:'center',color:'#9CA3AF',fontSize:'13px'}}>
              No users found
            </div>
          ) : filteredUsers.map(user => {
            const isSelected = selectedUser?.id === user.id;
            const permCount = countActivePerms(user);
            return (
              <div key={user.id}
                onClick={() => selectUser(user)}
                style={{
                  padding:'12px 16px',
                  borderBottom:'1px solid #F9FAFB',
                  cursor:'pointer',
                  backgroundColor: isSelected ? '#EFF6FF' : 'transparent',
                  borderLeft: isSelected
                    ? '3px solid #3B82F6'
                    : '3px solid transparent',
                  transition:'all 0.1s'
                }}
                onMouseEnter={e => {
                  if (!isSelected)
                    e.currentTarget.style.backgroundColor='#F9FAFB';
                }}
                onMouseLeave={e => {
                  if (!isSelected)
                    e.currentTarget.style.backgroundColor='transparent';
                }}
              >
                <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
                  <div style={{
                    width:'34px', height:'34px', borderRadius:'50%',
                    backgroundColor: ROLE_COLORS[user.role] || '#6B7280',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    color:'#fff', fontWeight:700, fontSize:'13px', flexShrink:0
                  }}>
                    {user.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div style={{flex:1, minWidth:0}}>
                    <div style={{
                      color:'#0F2744', fontWeight:600,
                      fontSize:'13px', whiteSpace:'nowrap',
                      overflow:'hidden', textOverflow:'ellipsis'
                    }}>
                      {user.name}
                    </div>
                    <div style={{
                      color:'#9CA3AF', fontSize:'11px',
                      whiteSpace:'nowrap', overflow:'hidden',
                      textOverflow:'ellipsis'
                    }}>
                      {ROLE_LABELS[user.role]}
                      {user.department && user.department !== 'ALL'
                        ? ` · ${user.department}` : ''}
                    </div>
                  </div>
                  <div style={{
                    backgroundColor: permCount > 0 ? '#DBEAFE' : '#F3F4F6',
                    color: permCount > 0 ? '#1D4ED8' : '#9CA3AF',
                    borderRadius:'10px', padding:'2px 7px',
                    fontSize:'10px', fontWeight:600, flexShrink:0
                  }}>
                    {permCount}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── RIGHT: Permission Editor ────────────────────── */}
      <div style={{
        flex:1, display:'flex', flexDirection:'column',
        overflow:'hidden', backgroundColor:'#F8F9FA',
        borderRadius:'0 12px 12px 0'
      }}>
        {!selectedUser ? (
          // Empty state
          <div style={{
            flex:1, display:'flex', alignItems:'center',
            justifyContent:'center', flexDirection:'column',
            gap:'12px'
          }}>
            <div style={{fontSize:'56px'}}>🔐</div>
            <h3 style={{color:'#0F2744',fontWeight:700,margin:0}}>
              Select a User
            </h3>
            <p style={{color:'#9CA3AF',fontSize:'14px',margin:0}}>
              Choose a user from the left panel to manage their module permissions
            </p>
          </div>
        ) : (
          <>
            {/* User info bar */}
            <div style={{
              padding:'14px 20px',
              backgroundColor:'#fff',
              borderBottom:'1px solid #E5E7EB',
              display:'flex', alignItems:'center',
              justifyContent:'space-between', flexWrap:'wrap', gap:'12px'
            }}>
              <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
                <div style={{
                  width:'42px', height:'42px', borderRadius:'50%',
                  backgroundColor: ROLE_COLORS[selectedUser.role],
                  display:'flex', alignItems:'center', justifyContent:'center',
                  color:'#fff', fontWeight:800, fontSize:'16px'
                }}>
                  {selectedUser.name?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <div style={{color:'#0F2744',fontWeight:700,fontSize:'15px'}}>
                    {selectedUser.name}
                  </div>
                  <div style={{display:'flex',gap:'8px',alignItems:'center',marginTop:'2px'}}>
                    <span style={{
                      backgroundColor: ROLE_COLORS[selectedUser.role]+'20',
                      color: ROLE_COLORS[selectedUser.role],
                      padding:'2px 8px', borderRadius:'20px',
                      fontSize:'11px', fontWeight:600
                    }}>
                      {ROLE_LABELS[selectedUser.role]}
                    </span>
                    {selectedUser.department && selectedUser.department !== 'ALL' && (
                      <span style={{color:'#6B7280',fontSize:'12px'}}>
                        {selectedUser.department} Dept
                      </span>
                    )}
                    {unsaved && (
                      <span style={{
                        backgroundColor:'#FEF3C7', color:'#92400E',
                        padding:'2px 8px', borderRadius:'20px',
                        fontSize:'11px', fontWeight:600
                      }}>
                        ● Unsaved changes
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div style={{display:'flex',gap:'8px',alignItems:'center',flexWrap:'wrap'}}>
                {canEdit && (
                  <>
                    <button
                      onClick={resetToRoleDefault}
                      style={{
                        padding:'7px 14px', borderRadius:'8px',
                        border:'1px solid #E5E7EB',
                        backgroundColor:'#fff', cursor:'pointer',
                        fontSize:'12px', color:'#374151', fontWeight:500
                      }}
                      title="Reset to role defaults from RBAC table"
                    >
                      🔄 Role Defaults
                    </button>
                    <button
                      onClick={revokeAll}
                      style={{
                        padding:'7px 14px', borderRadius:'8px',
                        border:'1px solid #FEE2E2',
                        backgroundColor:'#FEF2F2', cursor:'pointer',
                        fontSize:'12px', color:'#DC2626', fontWeight:500
                      }}
                    >
                      🚫 Revoke All
                    </button>
                    <button
                      onClick={grantAll}
                      style={{
                        padding:'7px 14px', borderRadius:'8px',
                        border:'1px solid #D1FAE5',
                        backgroundColor:'#ECFDF5', cursor:'pointer',
                        fontSize:'12px', color:'#065F46', fontWeight:500
                      }}
                    >
                      ✅ Grant All
                    </button>
                    <button
                      onClick={savePermissions}
                      disabled={saving || !unsaved}
                      style={{
                        padding:'7px 18px', borderRadius:'8px',
                        border:'none',
                        backgroundColor: saving || !unsaved ? '#93C5FD' : '#0F2744',
                        cursor: saving || !unsaved ? 'not-allowed' : 'pointer',
                        fontSize:'13px', color:'#fff', fontWeight:600
                      }}
                    >
                      {saving ? '⏳ Saving...' : '💾 Save Permissions'}
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Alerts */}
            {saveMsg && (
              <div style={{
                backgroundColor:'#F0FDF4',border:'1px solid #BBF7D0',
                padding:'10px 20px',color:'#15803D',fontSize:'13px'
              }}>
                {saveMsg}
              </div>
            )}
            {saveError && (
              <div style={{
                backgroundColor:'#FEF2F2',border:'1px solid #FECACA',
                padding:'10px 20px',color:'#DC2626',fontSize:'13px'
              }}>
                {saveError}
              </div>
            )}

            {/* Legend */}
            <div style={{
              padding:'10px 20px',
              backgroundColor:'#fff',
              borderBottom:'1px solid #F3F4F6',
              display:'flex', gap:'16px', alignItems:'center',
              flexWrap:'wrap'
            }}>
              <span style={{color:'#6B7280',fontSize:'12px',fontWeight:600}}>
                LEGEND:
              </span>
              {Object.entries(CRUD_COLORS).map(([bit, color]) => (
                <div key={bit} style={{
                  display:'flex',alignItems:'center',gap:'5px'
                }}>
                  <div style={{
                    width:'20px',height:'20px',borderRadius:'4px',
                    backgroundColor:color,
                    display:'flex',alignItems:'center',justifyContent:'center',
                    color:'#fff',fontSize:'10px',fontWeight:700
                  }}>{bit}</div>
                  <span style={{color:'#374151',fontSize:'12px'}}>
                    {bit === 'C' ? 'Create'
                      : bit === 'R' ? 'Read'
                      : bit === 'U' ? 'Update' : 'Delete'}
                  </span>
                </div>
              ))}
              <span style={{color:'#9CA3AF',fontSize:'11px',marginLeft:'8px'}}>
                · Click any button to toggle · Click module name to toggle all
              </span>
            </div>

            {/* Category tabs */}
            <div style={{
              padding:'8px 20px',
              backgroundColor:'#fff',
              borderBottom:'1px solid #E5E7EB',
              display:'flex', gap:'6px', flexWrap:'wrap'
            }}>
              {['All', ...CATEGORIES].map(cat => (
                <button key={cat}
                  onClick={() => setActiveCategory(cat)}
                  style={{
                    padding:'5px 12px', borderRadius:'20px',
                    border: activeCategory === cat
                      ? 'none' : '1px solid #E5E7EB',
                    backgroundColor: activeCategory === cat
                      ? '#0F2744' : '#fff',
                    color: activeCategory === cat ? '#fff' : '#6B7280',
                    cursor:'pointer', fontSize:'12px', fontWeight:500,
                    transition:'all 0.15s'
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Permission Grid */}
            <div style={{flex:1,overflowY:'auto',padding:'16px 20px'}}>

              {/* Column headers */}
              <div style={{
                display:'grid',
                gridTemplateColumns:'1fr 30px 30px 30px 30px 50px',
                gap:'8px', padding:'0 12px 8px',
                position:'sticky', top:0,
                backgroundColor:'#F8F9FA', zIndex:2
              }}>
                <div style={{color:'#6B7280',fontSize:'11px',fontWeight:700,
                  textTransform:'uppercase',letterSpacing:'0.5px'}}>
                  Module
                </div>
                {['C','R','U','D'].map(b => (
                  <div key={b} style={{
                    color: CRUD_COLORS[b], fontSize:'11px',
                    fontWeight:800, textAlign:'center',
                    textTransform:'uppercase'
                  }}>{b}</div>
                ))}
                <div style={{color:'#9CA3AF',fontSize:'10px',textAlign:'center'}}>
                  ALL
                </div>
              </div>

              {/* Group by category */}
              {(activeCategory === 'All' ? CATEGORIES : [activeCategory]).map(cat => {
                const catModules = visibleModules.filter(m => m.category === cat);
                if (catModules.length === 0) return null;
                return (
                  <div key={cat} style={{marginBottom:'16px'}}>
                    <div style={{
                      color:'#6B7280', fontSize:'10px', fontWeight:700,
                      textTransform:'uppercase', letterSpacing:'1px',
                      padding:'6px 12px',
                      backgroundColor:'#F0F4FF',
                      borderRadius:'6px', marginBottom:'4px'
                    }}>
                      {cat}
                    </div>

                    {catModules.map((mod, idx) => {
                      const mp = perms[mod.key] || { C:false,R:false,U:false,D:false };
                      const allOn = mp.C && mp.R && mp.U && mp.D;
                      const anyOn = mp.C || mp.R || mp.U || mp.D;

                      return (
                        <div key={mod.key}
                          style={{
                            display:'grid',
                            gridTemplateColumns:'1fr 30px 30px 30px 30px 50px',
                            gap:'8px', padding:'10px 12px',
                            backgroundColor: idx%2===0 ? '#fff' : '#FAFAFA',
                            borderRadius:'8px', marginBottom:'2px',
                            alignItems:'center',
                            border: anyOn
                              ? '1px solid #E0F2FE'
                              : '1px solid transparent',
                            transition:'all 0.1s'
                          }}
                        >
                          {/* Module name */}
                          <div style={{
                            display:'flex', alignItems:'center', gap:'8px'
                          }}>
                            <span style={{fontSize:'16px'}}>{mod.icon}</span>
                            <span style={{
                              color:'#1F2937', fontSize:'13px',
                              fontWeight: anyOn ? 600 : 400
                            }}>
                              {mod.label}
                            </span>
                          </div>

                          {/* C R U D toggles */}
                          {['C','R','U','D'].map(bit => (
                            <CRUDbit
                              key={bit}
                              label={bit}
                              active={!!mp[bit]}
                              color={CRUD_COLORS[bit]}
                              disabled={!canEdit}
                              onClick={() => togglePerm(mod.key, bit)}
                            />
                          ))}

                          {/* Toggle All button */}
                          <button
                            onClick={() => toggleAllForModule(mod.key)}
                            disabled={!canEdit}
                            style={{
                              height:'30px', borderRadius:'6px',
                              border:'1px solid #E5E7EB',
                              cursor: !canEdit ? 'not-allowed' : 'pointer',
                              backgroundColor: allOn ? '#0F2744' : '#F9FAFB',
                              color: allOn ? '#fff' : '#6B7280',
                              fontSize:'10px', fontWeight:600,
                              opacity: !canEdit ? 0.5 : 1
                            }}
                          >
                            {allOn ? 'All ✓' : 'All'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                );
              })}

              {/* Summary footer */}
              <div style={{
                marginTop:'16px', padding:'14px 16px',
                backgroundColor:'#F0F9FF',
                borderRadius:'10px',
                border:'1px solid #BAE6FD'
              }}>
                <div style={{
                  display:'flex', gap:'20px', flexWrap:'wrap',
                  alignItems:'center'
                }}>
                  <span style={{color:'#0369A1',fontSize:'13px',fontWeight:600}}>
                    Permission Summary for {selectedUser.name}:
                  </span>
                  {['C','R','U','D'].map(bit => {
                    const count = MODULES.filter(m => perms[m.key]?.[bit]).length;
                    return (
                      <span key={bit} style={{
                        display:'flex', alignItems:'center', gap:'5px'
                      }}>
                        <div style={{
                          width:'20px',height:'20px',borderRadius:'4px',
                          backgroundColor: CRUD_COLORS[bit],
                          display:'flex',alignItems:'center',justifyContent:'center',
                          color:'#fff',fontSize:'10px',fontWeight:700
                        }}>{bit}</div>
                        <span style={{color:'#374151',fontSize:'13px',fontWeight:600}}>
                          {count}/{MODULES.length} modules
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AccessControlPage;
