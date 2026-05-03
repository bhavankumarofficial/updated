import React, { useState, useEffect } from 'react';
import {
  getAllUsers, createUser, updateUser, deleteUser,
  getDepartmentStats, adminResetPassword
} from '../../api/userAPI';
import { getAllRoles, getAllDepartments, getDefaultRoleLabels, getDefaultRoleColors } from '../../api/constantsAPI';
import AccessControlPage from './AccessControlPage';

// ── Default Permission helper (will be replaced with backend) ──
const getDefaultRolePermissions = () => ({
  SUPER_ADMIN:       { create:true,  read:true, update:true,  delete:true,  resetPwd:true  },
  PRINCIPAL:         { create:false, read:true, update:false, delete:false, resetPwd:false },
  PLACEMENT_OFFICER: { create:false, read:true, update:false, delete:false, resetPwd:false },
  HOD:               { create:false, read:true, update:false, delete:false, resetPwd:false },
  FACULTY:           { create:false, read:false,update:false, delete:false, resetPwd:false },
  CLASS_TUTOR:       { create:false, read:false,update:false, delete:false, resetPwd:false },
  STUDENT:           { create:false, read:false,update:false, delete:false, resetPwd:false },
});

const YEAR_OPTIONS = ['ALL','1st year','2nd year','3rd year','4th year'];

// ── Empty form ─────────────────────────────────────────────────
const emptyForm = {
  name:'', email:'', password:'', role:'FACULTY',
  department:'IT', assignedYear:'ALL', status:'ACTIVE'
};

// ── Main Component ─────────────────────────────────────────────
const UserManagementPage = () => {
  const currentRole = localStorage.getItem('edusphere_role') || '';
  const ROLE_PERMISSIONS = getDefaultRolePermissions();
  const perms = ROLE_PERMISSIONS[currentRole] || {};
  const [activeTab, setActiveTab] = useState('users');
  
  // Backend data
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roleLabels, setRoleLabels] = useState(getDefaultRoleLabels());
  const [roleColors, setRoleColors] = useState(getDefaultRoleColors());
  const [deptColors, setDeptColors] = useState({});

  // Redirect if no read access
  if (!perms.read) {
    return (
      <div style={{
        display:'flex', alignItems:'center',
        justifyContent:'center', height:'60vh',
        flexDirection:'column', gap:'12px'
      }}>
        <div style={{ fontSize:'48px' }}>🔒</div>
        <h2 style={{ color:'#1E3A5F' }}>Access Denied</h2>
        <p style={{ color:'#6B7280' }}>
          You don't have permission to view this page.
        </p>
      </div>
    );
  }

  const [users,        setUsers]        = useState([]);
  const [filtered,     setFiltered]     = useState([]);
  const [deptStats,    setDeptStats]    = useState({});
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [success,      setSuccess]      = useState('');

  // Filters
  const [search,       setSearch]       = useState('');
  const [filterRole,   setFilterRole]   = useState('ALL');
  const [filterDept,   setFilterDept]   = useState('ALL');

  // Dialogs
  const [showForm,     setShowForm]     = useState(false);
  const [editUser,     setEditUser]     = useState(null); // null=create, obj=edit
  const [form,         setForm]         = useState(emptyForm);
  const [formLoading,  setFormLoading]  = useState(false);
  const [formError,    setFormError]    = useState('');

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Password reset
  const [pwdUser,      setPwdUser]      = useState(null);
  const [newPwd,       setNewPwd]       = useState('');
  const [confirmPwd,   setConfirmPwd]   = useState('');
  const [pwdLoading,   setPwdLoading]   = useState(false);
  const [pwdError,     setPwdError]     = useState('');

  // ── Load metadata (roles, departments) from backend ────────
  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [rolesRes, deptsRes] = await Promise.all([
          getAllRoles(),
          getAllDepartments()
        ]);
        
        if (Array.isArray(rolesRes) && rolesRes.length > 0) {
          setRoles(rolesRes);
          // Extract role codes for filter dropdown
        }
        
        if (Array.isArray(deptsRes) && deptsRes.length > 0) {
          setDepartments(deptsRes);
          // Build dept colors map
          const colors = {};
          const colorPalette = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
          deptsRes.forEach((d, idx) => {
            colors[d.code || d.name] = colorPalette[idx % colorPalette.length];
          });
          setDeptColors(colors);
        }
      } catch (err) {
        console.error('Error loading metadata:', err);
        // Use defaults
        setRoleLabels(getDefaultRoleLabels());
        setRoleColors(getDefaultRoleColors());
      }
    };
    loadMetadata();
  }, []);

  // ── Load data ──────────────────────────────────────────────
  useEffect(() => { loadData(); }, []);

  useEffect(() => {
    let result = [...users];
    if (search)
      result = result.filter(u =>
        u.name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
      );
    if (filterRole !== 'ALL')
      result = result.filter(u => u.role === filterRole);
    if (filterDept !== 'ALL')
      result = result.filter(u => u.department === filterDept);
    setFiltered(result);
  }, [users, search, filterRole, filterDept]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [uList, dStats] = await Promise.allSettled([
        getAllUsers(),
        getDepartmentStats()
      ]);
      if (uList.status === 'fulfilled') {
        setUsers(uList.value);
      } else {
        setError('Failed to load users: ' + uList.reason?.message);
      }
      if (dStats.status === 'fulfilled') {
        setDeptStats(dStats.value);
      }
    } catch (e) {
      setError('Load failed: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const showSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3000);
  };

  // ── CRUD handlers ──────────────────────────────────────────
  const openCreate = () => {
    setEditUser(null);
    setForm(emptyForm);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (user) => {
    setEditUser(user);
    setForm({
      name:        user.name        || '',
      email:       user.email       || '',
      password:    '',
      role:        user.role        || 'FACULTY',
      department:  user.department  || 'IT',
      assignedYear:user.assignedYear|| 'ALL',
      status:      user.status      || 'ACTIVE'
    });
    setFormError('');
    setShowForm(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || (!editUser && !form.password)) {
      setFormError('Name, email and password are required.');
      return;
    }
    try {
      setFormLoading(true);
      setFormError('');
      if (editUser) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await updateUser(editUser.id, payload);
        showSuccess(`✅ ${form.name} updated successfully`);
      } else {
        await createUser(form);
        showSuccess(`✅ ${form.name} created successfully`);
      }
      setShowForm(false);
      loadData();
    } catch (e) {
      setFormError(e.response?.data?.error || e.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteUser(deleteTarget.id);
      showSuccess(`✅ ${deleteTarget.name} deactivated`);
      setDeleteTarget(null);
      loadData();
    } catch (e) {
      setError('Delete failed: ' + e.message);
      setDeleteTarget(null);
    }
  };

  const handleResetPwd = async () => {
    if (!newPwd || newPwd !== confirmPwd) {
      setPwdError('Passwords must match and not be empty.');
      return;
    }
    if (newPwd.length < 8) {
      setPwdError('Password must be at least 8 characters.');
      return;
    }
    try {
      setPwdLoading(true);
      setPwdError('');
      await adminResetPassword(pwdUser.id, newPwd, confirmPwd);
      showSuccess(`✅ Password reset for ${pwdUser.name}`);
      setPwdUser(null);
      setNewPwd('');
      setConfirmPwd('');
    } catch (e) {
      setPwdError(e.response?.data?.error || e.message);
    } finally {
      setPwdLoading(false);
    }
  };

  // ── Styles ─────────────────────────────────────────────────
  const card = {
    backgroundColor:'#fff', borderRadius:'12px',
    border:'1px solid #E5E7EB',
    boxShadow:'0 1px 4px rgba(0,0,0,0.05)', padding:'20px'
  };
  const btn = (bg, color='#fff') => ({
    padding:'8px 16px', borderRadius:'8px', border:'none',
    backgroundColor:bg, color, cursor:'pointer',
    fontWeight:600, fontSize:'13px',
    display:'inline-flex', alignItems:'center', gap:'6px'
  });
  const inputStyle = {
    width:'100%', height:'40px', border:'1.5px solid #E5E7EB',
    borderRadius:'8px', padding:'0 12px', fontSize:'14px',
    color:'#1F2937', backgroundColor:'#F9FAFB',
    outline:'none', boxSizing:'border-box'
  };
  const overlay = {
    position:'fixed', inset:0,
    backgroundColor:'rgba(0,0,0,0.5)',
    display:'flex', alignItems:'center',
    justifyContent:'center', zIndex:1000
  };
  const modal = {
    backgroundColor:'#fff', borderRadius:'16px',
    padding:'28px', width:'500px', maxWidth:'95vw',
    maxHeight:'90vh', overflowY:'auto',
    boxShadow:'0 20px 60px rgba(0,0,0,0.3)'
  };

  // ── Department overview cards ──────────────────────────────
  // Get dept list from loaded departments
  const deptList = departments.length > 0 
    ? departments.map(d => d.code || d.name)
    : ['IT','CSE','ECE','EEE','MECH','CIVIL'];

  // Count users per dept from live data
  const deptCounts = deptList.reduce((acc, d) => {
    acc[d] = {
      hod:     users.filter(u=>u.role==='HOD'&&u.department===d).length,
      faculty: users.filter(u=>u.role==='FACULTY'&&u.department===d).length,
      tutors:  users.filter(u=>u.role==='CLASS_TUTOR'&&u.department===d).length,
      students:users.filter(u=>u.role==='STUDENT'&&u.department===d).length,
    };
    return acc;
  }, {});

  return (
    <div style={{ width:'100%', fontFamily:"'Segoe UI',sans-serif" }}>

      {/* ── Tab Bar ── */}
      <div style={{
        display:'flex', gap:'0',
        borderBottom:'2px solid #E5E7EB',
        marginBottom:'24px'
      }}>
        <button
          onClick={() => setActiveTab('users')}
          style={{
            padding:'12px 24px',
            border:'none', cursor:'pointer',
            fontSize:'14px', fontWeight:600,
            backgroundColor:'transparent',
            color: activeTab==='users' ? '#0F2744' : '#6B7280',
            borderBottom: activeTab==='users'
              ? '2px solid #0F2744' : '2px solid transparent',
            marginBottom:'-2px'
          }}
        >
          👥 All Users
        </button>

        {(currentRole==='SUPER_ADMIN' || currentRole==='PRINCIPAL') && (
          <button
            onClick={() => setActiveTab('access')}
            style={{
              padding:'12px 24px',
              border:'none', cursor:'pointer',
              fontSize:'14px', fontWeight:600,
              backgroundColor:'transparent',
              color: activeTab==='access' ? '#0F2744' : '#6B7280',
              borderBottom: activeTab==='access'
                ? '2px solid #0F2744' : '2px solid transparent',
              marginBottom:'-2px'
            }}
          >
            🔐 Access Control
          </button>
        )}
      </div>

      {activeTab === 'users' && (
      <>
      {/* ── Page Header ── */}
      <div style={{
        display:'flex', justifyContent:'space-between',
        alignItems:'flex-start', marginBottom:'24px',
        flexWrap:'wrap', gap:'12px'
      }}>
        <div>
          <h1 style={{
            color:'#0F2744', fontWeight:800,
            fontSize:'24px', margin:0
          }}>User Management</h1>
          <p style={{ color:'#6B7280', margin:'4px 0 0', fontSize:'13px' }}>
            {filtered.length} of {users.length} users shown
            {currentRole === 'SUPER_ADMIN'
              ? ' · Full CRUD access'
              : ' · Read-only access'}
          </p>
        </div>
        <div style={{ display:'flex', gap:'10px' }}>
          <button style={btn('#F3F4F6','#374151')} onClick={loadData}>
            🔄 Refresh
          </button>
          {perms.create && (
            <button style={btn('#0F2744')} onClick={openCreate}>
              ➕ Add User
            </button>
          )}
        </div>
      </div>

      {/* ── Alerts ── */}
      {error && (
        <div style={{
          backgroundColor:'#FEF2F2', border:'1px solid #FECACA',
          borderRadius:'10px', padding:'12px 16px',
          marginBottom:'16px', color:'#DC2626', fontSize:'13px',
          display:'flex', justifyContent:'space-between'
        }}>
          <span>⚠️ {error}</span>
          <button onClick={loadData}
            style={{ background:'none', border:'1px solid #DC2626',
              color:'#DC2626', borderRadius:'6px',
              padding:'2px 10px', cursor:'pointer', fontSize:'12px' }}>
            Retry
          </button>
        </div>
      )}
      {success && (
        <div style={{
          backgroundColor:'#F0FDF4', border:'1px solid #BBF7D0',
          borderRadius:'10px', padding:'12px 16px',
          marginBottom:'16px', color:'#15803D', fontSize:'13px'
        }}>
          {success}
        </div>
      )}

      {/* ── Department Overview ── */}
      <div style={{
        display:'grid',
        gridTemplateColumns:'repeat(6,1fr)',
        gap:'12px', marginBottom:'24px'
      }}>
        {deptList.map(d => (
          <div key={d} style={{
            ...card, padding:'14px',
            borderTop:`3px solid ${deptColors[d]}`
          }}>
            <div style={{
              color:deptColors[d], fontWeight:700,
              fontSize:'14px', marginBottom:'8px'
            }}>{d}</div>
            <div style={{ fontSize:'11px', color:'#6B7280', lineHeight:1.8 }}>
              <div>HOD: <strong>{deptCounts[d].hod}</strong></div>
              <div>Faculty: <strong>{deptCounts[d].faculty}</strong></div>
              <div>Tutors: <strong>{deptCounts[d].tutors}</strong></div>
              <div>Students: <strong>{deptCounts[d].students}</strong></div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Filters ── */}
      <div style={{
        ...card, marginBottom:'16px',
        display:'flex', gap:'12px', flexWrap:'wrap',
        alignItems:'center'
      }}>
        <input
          style={{ ...inputStyle, width:'260px', flex:'none' }}
          placeholder="🔍 Search by name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select style={{ ...inputStyle, width:'150px', flex:'none' }}
          value={filterRole}
          onChange={e => setFilterRole(e.target.value)}>
          <option value="ALL">All Roles</option>
          {roles.map(r => {
            const roleCode = r.code || r.name || r;
            return <option key={roleCode} value={roleCode}>{roleLabels[roleCode] || roleCode}</option>
          })}
        </select>
        <select style={{ ...inputStyle, width:'140px', flex:'none' }}
          value={filterDept}
          onChange={e => setFilterDept(e.target.value)}>
          <option value="ALL">All Depts</option>
          {departments.map(d => {
            const deptCode = d.code || d.name || d;
            return <option key={deptCode} value={deptCode}>{deptCode}</option>
          })}
        </select>
        {(search || filterRole !== 'ALL' || filterDept !== 'ALL') && (
          <button style={btn('#F3F4F6','#374151')}
            onClick={() => { setSearch(''); setFilterRole('ALL'); setFilterDept('ALL'); }}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* ── Table ── */}
      <div style={{ ...card, padding:0, overflow:'hidden' }}>
        {loading ? (
          <div style={{ padding:'60px', textAlign:'center', color:'#9CA3AF' }}>
            <div style={{ fontSize:'32px', marginBottom:'12px' }}>⏳</div>
            Loading users...
          </div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table style={{
              width:'100%', borderCollapse:'collapse',
              fontSize:'13px'
            }}>
              <thead>
                <tr style={{ backgroundColor:'#0F2744' }}>
                  {['#','Name','Email','Role','Department','Year','Status','Actions']
                    .map(h => (
                    <th key={h} style={{
                      padding:'12px 16px', textAlign:'left',
                      color:'#fff', fontWeight:600,
                      fontSize:'12px', whiteSpace:'nowrap',
                      letterSpacing:'0.5px', textTransform:'uppercase'
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{
                      padding:'48px', textAlign:'center',
                      color:'#9CA3AF'
                    }}>
                      <div style={{ fontSize:'32px', marginBottom:'8px' }}>
                        👤
                      </div>
                      No users found
                    </td>
                  </tr>
                ) : filtered.map((u, idx) => (
                  <tr key={u.id}
                    style={{
                      backgroundColor: idx%2===0 ? '#fff' : '#F9FAFB',
                      borderBottom:'1px solid #F3F4F6'
                    }}
                    onMouseEnter={e =>
                      e.currentTarget.style.backgroundColor='#EFF6FF'}
                    onMouseLeave={e =>
                      e.currentTarget.style.backgroundColor=
                        idx%2===0?'#fff':'#F9FAFB'}
                  >
                    <td style={{ padding:'12px 16px', color:'#9CA3AF' }}>
                      {idx+1}
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                        <div style={{
                          width:'32px', height:'32px', borderRadius:'50%',
                          backgroundColor: roleColors[u.role] || '#6B7280',
                          display:'flex', alignItems:'center',
                          justifyContent:'center', color:'#fff',
                          fontWeight:700, fontSize:'13px', flexShrink:0
                        }}>
                          {u.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <span style={{ color:'#1F2937', fontWeight:500 }}>
                          {u.name}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding:'12px 16px', color:'#4B5563' }}>
                      {u.email}
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <span style={{
                        backgroundColor: (roleColors[u.role]||'#6B7280')+'20',
                        color: roleColors[u.role]||'#6B7280',
                        padding:'3px 10px', borderRadius:'20px',
                        fontWeight:600, fontSize:'11px', whiteSpace:'nowrap'
                      }}>
                        {roleLabels[u.role] || u.role}
                      </span>
                    </td>
                    <td style={{ padding:'12px 16px', color:'#4B5563' }}>
                      {u.department || '—'}
                    </td>
                    <td style={{ padding:'12px 16px', color:'#4B5563' }}>
                      {u.assignedYear || '—'}
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <span style={{
                        backgroundColor: u.active
                          ? '#D1FAE5' : '#FEE2E2',
                        color: u.active ? '#065F46' : '#991B1B',
                        padding:'3px 10px', borderRadius:'20px',
                        fontWeight:600, fontSize:'11px'
                      }}>
                        {u.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ display:'flex', gap:'6px' }}>
                        {perms.update && (
                          <button
                            onClick={() => openEdit(u)}
                            style={{
                              padding:'5px 10px', borderRadius:'6px',
                              border:'1px solid #E5E7EB',
                              backgroundColor:'#fff', cursor:'pointer',
                              fontSize:'12px', color:'#374151', fontWeight:500
                            }}
                            title="Edit user"
                          >
                            ✏️
                          </button>
                        )}
                        {perms.resetPwd && (
                          <button
                            onClick={() => {
                              setPwdUser(u);
                              setNewPwd('');
                              setConfirmPwd('');
                              setPwdError('');
                            }}
                            style={{
                              padding:'5px 10px', borderRadius:'6px',
                              border:'1px solid #E5E7EB',
                              backgroundColor:'#fff', cursor:'pointer',
                              fontSize:'12px', color:'#374151', fontWeight:500
                            }}
                            title="Reset password"
                          >
                            🔑
                          </button>
                        )}
                        {perms.delete && (
                          <button
                            onClick={() => setDeleteTarget(u)}
                            style={{
                              padding:'5px 10px', borderRadius:'6px',
                              border:'1px solid #FEE2E2',
                              backgroundColor:'#FEF2F2', cursor:'pointer',
                              fontSize:'12px', color:'#DC2626', fontWeight:500
                            }}
                            title="Deactivate user"
                          >
                            🗑️
                          </button>
                        )}
                        {!perms.update && !perms.delete && (
                          <span style={{ color:'#9CA3AF', fontSize:'12px' }}>
                            View only
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Table footer */}
        {!loading && filtered.length > 0 && (
          <div style={{
            padding:'12px 20px',
            borderTop:'1px solid #F3F4F6',
            backgroundColor:'#F9FAFB',
            color:'#6B7280', fontSize:'12px'
          }}>
            Showing {filtered.length} of {users.length} users
          </div>
        )}
      </div>

      {/* ══ CREATE / EDIT MODAL ══ */}
      {showForm && (
        <div style={overlay}
          onClick={e => e.target===e.currentTarget && setShowForm(false)}>
          <div style={modal}>
            <h2 style={{
              color:'#0F2744', fontWeight:700,
              fontSize:'18px', margin:'0 0 20px'
            }}>
              {editUser ? `Edit: ${editUser.name}` : 'Add New User'}
            </h2>

            {formError && (
              <div style={{
                backgroundColor:'#FEF2F2', border:'1px solid #FECACA',
                borderRadius:'8px', padding:'10px 14px',
                marginBottom:'16px', color:'#DC2626', fontSize:'13px'
              }}>
                ⚠️ {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit}>
              {/* Name */}
              <div style={{ marginBottom:'14px' }}>
                <label style={{ display:'block', fontSize:'12px',
                  fontWeight:600, color:'#374151', marginBottom:'6px' }}>
                  Full Name *
                </label>
                <input style={inputStyle}
                  value={form.name}
                  onChange={e => setForm({...form, name:e.target.value})}
                  placeholder="Enter full name" required
                />
              </div>

              {/* Email */}
              <div style={{ marginBottom:'14px' }}>
                <label style={{ display:'block', fontSize:'12px',
                  fontWeight:600, color:'#374151', marginBottom:'6px' }}>
                  Email Address *
                </label>
                <input style={inputStyle} type="email"
                  value={form.email}
                  onChange={e => setForm({...form, email:e.target.value})}
                  placeholder="user@edusphere.com" required
                  disabled={!!editUser}
                />
                {editUser && (
                  <p style={{ color:'#9CA3AF', fontSize:'11px', margin:'4px 0 0' }}>
                    Email cannot be changed
                  </p>
                )}
              </div>

              {/* Password */}
              <div style={{ marginBottom:'14px' }}>
                <label style={{ display:'block', fontSize:'12px',
                  fontWeight:600, color:'#374151', marginBottom:'6px' }}>
                  Password {editUser ? '(leave blank to keep)' : '*'}
                </label>
                <input style={inputStyle} type="password"
                  value={form.password}
                  onChange={e => setForm({...form, password:e.target.value})}
                  placeholder={editUser ? 'Leave blank to keep current' : 'Min 8 characters'}
                  required={!editUser}
                />
              </div>

              {/* Role + Dept row */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'14px' }}>
                <div>
                  <label style={{ display:'block', fontSize:'12px',
                    fontWeight:600, color:'#374151', marginBottom:'6px' }}>
                    Role *
                  </label>
                  <select style={inputStyle}
                    value={form.role}
                    onChange={e => setForm({...form, role:e.target.value})}>
                    {roles.map(r => {
                      const roleCode = r.code || r.name || r;
                      return <option key={roleCode} value={roleCode}>{roleLabels[roleCode] || roleCode}</option>
                    })}
                  </select>
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'12px',
                    fontWeight:600, color:'#374151', marginBottom:'6px' }}>
                    Department
                  </label>
                  <select style={inputStyle}
                    value={form.department}
                    onChange={e => setForm({...form, department:e.target.value})}>
                    <option value="">--- Select Dept ---</option>
                    {['ALL'].concat(departments.map(d => d.code || d.name || d)).map(d =>
                      <option key={d} value={d}>{d === 'ALL' ? 'All Depts' : d}</option>
                    )}
                  </select>
                </div>
              </div>

              {/* Year + Status row */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'20px' }}>
                <div>
                  <label style={{ display:'block', fontSize:'12px',
                    fontWeight:600, color:'#374151', marginBottom:'6px' }}>
                    Assigned Year
                  </label>
                  <select style={inputStyle}
                    value={form.assignedYear}
                    onChange={e => setForm({...form, assignedYear:e.target.value})}>
                    {YEAR_OPTIONS.map(y =>
                      <option key={y} value={y}>{y}</option>
                    )}
                  </select>
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'12px',
                    fontWeight:600, color:'#374151', marginBottom:'6px' }}>
                    Status
                  </label>
                  <select style={inputStyle}
                    value={form.status}
                    onChange={e => setForm({...form, status:e.target.value})}>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Quick password fill */}
              {!editUser && (
                <div style={{
                  backgroundColor:'#F0F9FF', borderRadius:'8px',
                  padding:'10px 14px', marginBottom:'16px',
                  fontSize:'12px', color:'#0369A1'
                }}>
                  Quick fill: &nbsp;
                  <button type="button"
                    style={{ border:'none', background:'none',
                      color:'#0369A1', cursor:'pointer',
                      fontWeight:600, textDecoration:'underline' }}
                    onClick={() => setForm({...form, password:'Admin@123'})}>
                    Admin@123
                  </button>
                  &nbsp;|&nbsp;
                  <button type="button"
                    style={{ border:'none', background:'none',
                      color:'#0369A1', cursor:'pointer',
                      fontWeight:600, textDecoration:'underline' }}
                    onClick={() => setForm({...form, password:'Welcome@123'})}>
                    Welcome@123
                  </button>
                </div>
              )}

              <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end' }}>
                <button type="button"
                  style={btn('#F3F4F6','#374151')}
                  onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit"
                  disabled={formLoading}
                  style={btn(formLoading ? '#93C5FD' : '#0F2744')}>
                  {formLoading
                    ? '⏳ Saving...'
                    : editUser ? '💾 Save Changes' : '➕ Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ DELETE CONFIRM MODAL ══ */}
      {deleteTarget && (
        <div style={overlay}
          onClick={e => e.target===e.currentTarget && setDeleteTarget(null)}>
          <div style={{ ...modal, width:'400px' }}>
            <div style={{ textAlign:'center', marginBottom:'20px' }}>
              <div style={{ fontSize:'48px', marginBottom:'12px' }}>⚠️</div>
              <h3 style={{ color:'#0F2744', fontWeight:700, margin:'0 0 8px' }}>
                Deactivate User?
              </h3>
              <p style={{ color:'#6B7280', fontSize:'14px', margin:0 }}>
                This will deactivate <strong>{deleteTarget.name}</strong>'s account.
                They will not be able to login.
              </p>
            </div>
            <div style={{ display:'flex', gap:'10px', justifyContent:'center' }}>
              <button style={btn('#F3F4F6','#374151')}
                onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button style={btn('#EF4444')} onClick={handleDelete}>
                🗑️ Deactivate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══ PASSWORD RESET MODAL ══ */}
      {pwdUser && (
        <div style={overlay}
          onClick={e => e.target===e.currentTarget && setPwdUser(null)}>
          <div style={{ ...modal, width:'420px' }}>
            <h2 style={{
              color:'#0F2744', fontWeight:700,
              fontSize:'18px', margin:'0 0 6px'
            }}>
              Reset Password
            </h2>
            <p style={{ color:'#6B7280', fontSize:'13px', margin:'0 0 20px' }}>
              Setting new password for <strong>{pwdUser.name}</strong>
              &nbsp;({pwdUser.role})
            </p>

            {pwdError && (
              <div style={{
                backgroundColor:'#FEF2F2', border:'1px solid #FECACA',
                borderRadius:'8px', padding:'10px 14px',
                marginBottom:'16px', color:'#DC2626', fontSize:'13px'
              }}>
                ⚠️ {pwdError}
              </div>
            )}

            <div style={{ marginBottom:'14px' }}>
              <label style={{ display:'block', fontSize:'12px',
                fontWeight:600, color:'#374151', marginBottom:'6px' }}>
                New Password
              </label>
              <input style={inputStyle} type="password"
                value={newPwd}
                onChange={e => setNewPwd(e.target.value)}
                placeholder="Min 8 characters"
              />
            </div>
            <div style={{ marginBottom:'12px' }}>
              <label style={{ display:'block', fontSize:'12px',
                fontWeight:600, color:'#374151', marginBottom:'6px' }}>
                Confirm Password
              </label>
              <input style={inputStyle} type="password"
                value={confirmPwd}
                onChange={e => setConfirmPwd(e.target.value)}
                placeholder="Repeat password"
              />
            </div>

            {/* Quick set */}
            <div style={{
              backgroundColor:'#F0F9FF', borderRadius:'8px',
              padding:'10px 14px', marginBottom:'16px',
              fontSize:'12px', color:'#0369A1'
            }}>
              Quick set: &nbsp;
              <button type="button"
                style={{ border:'none', background:'none',
                  color:'#0369A1', cursor:'pointer',
                  fontWeight:600, textDecoration:'underline' }}
                onClick={() => { setNewPwd('Admin@123'); setConfirmPwd('Admin@123'); }}>
                Admin@123
              </button>
              &nbsp;|&nbsp;
              <button type="button"
                style={{ border:'none', background:'none',
                  color:'#0369A1', cursor:'pointer',
                  fontWeight:600, textDecoration:'underline' }}
                onClick={() => { setNewPwd('Welcome@123'); setConfirmPwd('Welcome@123'); }}>
                Welcome@123
              </button>
            </div>

            <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end' }}>
              <button style={btn('#F3F4F6','#374151')}
                onClick={() => setPwdUser(null)}>
                Cancel
              </button>
              <button
                disabled={pwdLoading}
                style={btn(pwdLoading ? '#93C5FD' : '#0F2744')}
                onClick={handleResetPwd}>
                {pwdLoading ? '⏳ Resetting...' : '🔑 Reset Password'}
              </button>
            </div>
          </div>
        </div>
      )}

      </>
      )}

      {activeTab === 'access' && (
        <AccessControlPage />
      )}

    </div>
  );
};

export default UserManagementPage;
