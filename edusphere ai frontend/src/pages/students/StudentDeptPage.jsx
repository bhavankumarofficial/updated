import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import { getDefaultDeptMetadata, getSemesters } from '../../api/constantsAPI';

const YEARS = ['1st year','2nd year','3rd year','4th year'];
const SEMESTERS = { '1st year':[1,2], '2nd year':[3,4], '3rd year':[5,6], '4th year':[7,8] };

const ROLE_PERMS = {
  SUPER_ADMIN:       { canCreate:true,  canEdit:true,  canDelete:true,  canView:true },
  PRINCIPAL:         { canCreate:false, canEdit:true,  canDelete:false, canView:true },
  PLACEMENT_OFFICER: { canCreate:false, canEdit:false, canDelete:false, canView:true },
  HOD:               { canCreate:false, canEdit:true,  canDelete:false, canView:true },
  FACULTY:           { canCreate:false, canEdit:false, canDelete:false, canView:true },
  CLASS_TUTOR:       { canCreate:false, canEdit:false, canDelete:false, canView:true },
  STUDENT:           { canCreate:false, canEdit:false, canDelete:false, canView:false },
};

const GENDER_OPTIONS = ['Male','Female','Other'];
const COURSE_MAP = {
  IT:'B.Tech IT', CSE:'B.Tech CSE', ECE:'B.E. ECE',
  EEE:'B.E. EEE', MECH:'B.E. Mechanical', CIVIL:'B.E. Civil'
};

const emptyStudent = (dept, year) => ({
  name:'', email:'', phone:'', gender:'Male',
  rollNo:'', department: dept, course: COURSE_MAP[dept] || '',
  semester: SEMESTERS[year]?.[0] || 1,
  cgpa:'', admissionYear: new Date().getFullYear(),
  address:'', guardianName:'', guardianPhone:'',
  dateOfBirth:'', status:'ACTIVE'
});

const StudentDeptPage = () => {
  const { deptName }  = useParams();
  const navigate      = useNavigate();
  const role          = localStorage.getItem('edusphere_role') || '';
  const userDept      = localStorage.getItem('edusphere_department') || 'ALL';
  const userYear      = localStorage.getItem('edusphere_year') || 'ALL';
  const perms         = ROLE_PERMS[role] || {};
  const [deptMeta, setDeptMeta] = useState(getDefaultDeptMetadata());

  // Access check — HOD/Faculty can only see own dept
  const ownDeptOnly   = ['HOD','FACULTY','CLASS_TUTOR'].includes(role);
  if (ownDeptOnly && userDept !== 'ALL' && userDept !== deptName) {
    return (
      <div style={{ textAlign:'center', padding:'80px', fontFamily:"'Segoe UI',sans-serif" }}>
        <div style={{ fontSize:'56px', marginBottom:'12px' }}>🔒</div>
        <h2 style={{ color:'#0F2744' }}>Access Denied</h2>
        <p style={{ color:'#6B7280' }}>You can only view your own department ({userDept}).</p>
        <button onClick={() => navigate('/students')}
          style={{ marginTop:'16px', padding:'10px 20px', background:'#0F2744', color:'#fff', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:600 }}>
          ← Back
        </button>
      </div>
    );
  }

  const meta = deptMeta[deptName] || { color:'#0F2744', bg:'#F9FAFB', border:'#E5E7EB', icon:'🏫', full:deptName };

  // State
  const [students,      setStudents]      = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState('');
  const [activeYear,    setActiveYear]    = useState(
    role === 'CLASS_TUTOR' && userYear !== 'ALL' ? userYear : YEARS[0]
  );
  const [search,        setSearch]        = useState('');

  // Modal state
  const [showModal,     setShowModal]     = useState(false);
  const [editStudent,   setEditStudent]   = useState(null);
  const [form,          setForm]          = useState(emptyStudent(deptName, YEARS[0]));
  const [formLoading,   setFormLoading]   = useState(false);
  const [formError,     setFormError]     = useState('');

  // Delete confirm
  const [deleteTarget,  setDeleteTarget]  = useState(null);

  // View detail
  const [viewStudent,   setViewStudent]   = useState(null);

  // Success message
  const [successMsg,    setSuccessMsg]    = useState('');

  useEffect(() => { loadStudents(); }, [deptName]);

  const loadStudents = async () => {
    try {
      setLoading(true);
      setError('');
      // Try student-service first, fallback to auth-service
      let data = [];
      try {
        const res = await axiosInstance.get(
          `http://localhost:8082/api/students?department=${deptName}`
        );
        data = Array.isArray(res.data) ? res.data : res.data.content || [];
      } catch {
        // Fallback: use auth-service users with role STUDENT
        const res = await axiosInstance.get('/api/auth/users');
        data = res.data
          .filter(u => u.role === 'STUDENT' && u.department === deptName)
          .map(u => ({
            id:            u.id,
            name:          u.name,
            email:         u.email,
            department:    u.department,
            assignedYear:  u.assignedYear,
            rollNo:        u.email?.split('@')[0] || '',
            cgpa:          null,
            gender:        null,
            phone:         null,
            semester:      null,
            course:        COURSE_MAP[u.department] || '',
            status:        u.active ? 'ACTIVE' : 'INACTIVE',
            _fromAuth:     true  // flag to know the source
          }));
      }
      setStudents(data);
    } catch (e) {
      setError('Failed to load students: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  // Filter by active year + search
  const yearStudents = students.filter(s => {
    const matchYear = s.assignedYear === activeYear
      || s.semester === SEMESTERS[activeYear]?.[0]
      || s.semester === SEMESTERS[activeYear]?.[1];
    const matchSearch = !search
      || s.name?.toLowerCase().includes(search.toLowerCase())
      || s.rollNo?.toLowerCase().includes(search.toLowerCase())
      || s.email?.toLowerCase().includes(search.toLowerCase());
    return matchYear && matchSearch;
  });

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // ── CRUD handlers ──
  const openCreate = () => {
    setEditStudent(null);
    setForm(emptyStudent(deptName, activeYear));
    setFormError('');
    setShowModal(true);
  };

  const openEdit = (s) => {
    setEditStudent(s);
    setForm({
      name:          s.name          || '',
      email:         s.email         || '',
      phone:         s.phone         || '',
      gender:        s.gender        || 'Male',
      rollNo:        s.rollNo        || '',
      department:    s.department    || deptName,
      course:        s.course        || COURSE_MAP[deptName] || '',
      semester:      s.semester      || SEMESTERS[activeYear]?.[0] || 1,
      cgpa:          s.cgpa          || '',
      admissionYear: s.admissionYear || new Date().getFullYear(),
      address:       s.address       || '',
      guardianName:  s.guardianName  || '',
      guardianPhone: s.guardianPhone || '',
      dateOfBirth:   s.dateOfBirth   || '',
      status:        s.status        || 'ACTIVE',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) { setFormError('Name and email are required.'); return; }
    try {
      setFormLoading(true);
      setFormError('');
      const payload = { ...form, assignedYear: activeYear };

      if (editStudent) {
        if (editStudent._fromAuth) {
          // Update via auth-service
          await axiosInstance.put(`/api/auth/users/${editStudent.id}`, {
            name:       form.name,
            department: form.department,
            assignedYear: activeYear,
            status:     form.status,
          });
        } else {
          await axiosInstance.put(
            `http://localhost:8082/api/students/${editStudent.id}`, payload);
        }
        showSuccess('✅ Student updated successfully');
      } else {
        // Create new student — first in auth-service then student-service
        await axiosInstance.post('/api/auth/users', {
          name:        form.name,
          email:       form.email,
          password:    'Welcome@123',
          role:        'STUDENT',
          department:  form.department,
          assignedYear: activeYear,
          status:      'ACTIVE',
        });
        // Also try student-service profile
        try {
          await axiosInstance.post(
            'http://localhost:8082/api/students', payload);
        } catch { /* ok if student-service not ready */ }
        showSuccess('✅ Student added successfully');
      }
      setShowModal(false);
      loadStudents();
    } catch (e) {
      setFormError(e.response?.data?.error || e.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget._fromAuth) {
        await axiosInstance.delete(`/api/auth/users/${deleteTarget.id}`);
      } else {
        await axiosInstance.delete(
          `http://localhost:8082/api/students/${deleteTarget.id}`);
      }
      showSuccess('✅ Student removed');
      setDeleteTarget(null);
      loadStudents();
    } catch (e) {
      setError('Delete failed: ' + e.message);
      setDeleteTarget(null);
    }
  };

  // ── Styles ──
  const inputStyle = {
    width:'100%', height:'38px', border:'1.5px solid #E5E7EB',
    borderRadius:'8px', padding:'0 12px', fontSize:'13px',
    color:'#1F2937', backgroundColor:'#F9FAFB',
    outline:'none', boxSizing:'border-box',
  };
  const overlay = {
    position:'fixed', inset:0, backgroundColor:'rgba(0,0,0,0.55)',
    display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000
  };
  const modal = {
    backgroundColor:'#fff', borderRadius:'16px', padding:'28px',
    width:'600px', maxWidth:'95vw', maxHeight:'90vh', overflowY:'auto',
    boxShadow:'0 24px 64px rgba(0,0,0,0.25)'
  };
  const btn = (bg, color='#fff', border='none') => ({
    padding:'8px 16px', borderRadius:'8px', border, cursor:'pointer',
    backgroundColor:bg, color, fontWeight:600, fontSize:'13px',
    display:'inline-flex', alignItems:'center', gap:'5px'
  });

  const getSemLabel = (s) => {
    const sem = s.semester;
    return sem ? `Sem ${sem}` : '—';
  };

  return (
    <div style={{ width:'100%', fontFamily:"'Segoe UI',sans-serif" }}>

      {/* ── Header ── */}
      <div style={{ display:'flex', alignItems:'center', gap:'16px', marginBottom:'20px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
          <button onClick={() => navigate('/students')}
            style={{ ...btn('#F3F4F6','#374151'), padding:'8px 12px', fontSize:'12px' }}>
            ← Back
          </button>
        </div>
        <span style={{ fontSize:'28px' }}>{meta.icon}</span>
        <div>
          <h1 style={{ color:'#0F2744', fontWeight:800, fontSize:'22px', margin:0 }}>
            {deptName} — {meta.full}
          </h1>
          <p style={{ color:'#6B7280', fontSize:'12px', margin:'2px 0 0' }}>
            {students.length} total students · {role}
            {perms.canCreate ? ' · Full CRUD' : perms.canEdit ? ' · Read & Edit' : ' · Read Only'}
          </p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div style={{ backgroundColor:'#FEF2F2', border:'1px solid #FECACA', borderRadius:'10px', padding:'11px 16px', marginBottom:'16px', color:'#DC2626', fontSize:'13px' }}>
          ⚠️ {error}
        </div>
      )}
      {successMsg && (
        <div style={{ backgroundColor:'#F0FDF4', border:'1px solid #BBF7D0', borderRadius:'10px', padding:'11px 16px', marginBottom:'16px', color:'#15803D', fontSize:'13px' }}>
          {successMsg}
        </div>
      )}

      {/* ── Year Summary Cards ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'12px', marginBottom:'24px' }}>
        {YEARS.map(yr => {
          const cnt = students.filter(s =>
            s.assignedYear === yr ||
            SEMESTERS[yr]?.includes(s.semester)
          ).length;
          const isActive = activeYear === yr;
          return (
            <div key={yr}
              onClick={() => setActiveYear(yr)}
              style={{
                backgroundColor: isActive ? meta.color : '#fff',
                border: `2px solid ${isActive ? meta.color : '#E5E7EB'}`,
                borderRadius:'12px', padding:'16px', cursor:'pointer',
                transition:'all 0.2s', textAlign:'center',
                boxShadow: isActive ? `0 4px 16px ${meta.color}40` : 'none'
              }}>
              <p style={{ color: isActive ? '#fff' : '#0F2744', fontWeight:900, fontSize:'28px', margin:0 }}>{cnt}</p>
              <p style={{ color: isActive ? 'rgba(255,255,255,0.8)' : '#6B7280', fontSize:'12px', margin:'4px 0 0', fontWeight:600 }}>
                {yr} · Sem {SEMESTERS[yr]?.join('/')}
              </p>
            </div>
          );
        })}
      </div>

      {/* ── Table Header (search + add) ── */}
      <div style={{ backgroundColor:'#fff', borderRadius:'12px 12px 0 0', border:'1px solid #E5E7EB', borderBottom:'none', padding:'16px 20px', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'12px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          {/* Year tabs */}
          <div style={{ display:'flex', gap:'6px' }}>
            {YEARS.map(yr => (
              <button key={yr}
                onClick={() => setActiveYear(yr)}
                style={{
                  padding:'6px 14px', border:'none', borderRadius:'20px',
                  cursor:'pointer', fontSize:'12px', fontWeight:600,
                  backgroundColor: activeYear === yr ? meta.color : '#F3F4F6',
                  color: activeYear === yr ? '#fff' : '#6B7280',
                  transition:'all 0.15s'
                }}>
                {yr.replace(' year','')} Yr
              </button>
            ))}
          </div>
          <span style={{ color:'#9CA3AF', fontSize:'13px' }}>
            ({yearStudents.length} students)
          </span>
        </div>
        <div style={{ display:'flex', gap:'10px', alignItems:'center' }}>
          <input
            style={{ ...inputStyle, width:'240px', flex:'none' }}
            placeholder="🔍 Search name, roll, email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {perms.canCreate && (
            <button onClick={openCreate} style={btn(meta.color)}>
              ➕ Add Student
            </button>
          )}
        </div>
      </div>

      {/* ── Table ── */}
      <div style={{ border:'1px solid #E5E7EB', borderRadius:'0 0 12px 12px', overflow:'hidden', backgroundColor:'#fff' }}>
        {loading ? (
          <div style={{ padding:'60px', textAlign:'center', color:'#9CA3AF' }}>
            <div style={{ fontSize:'32px', marginBottom:'8px' }}>⏳</div>
            Loading {deptName} students...
          </div>
        ) : yearStudents.length === 0 ? (
          <div style={{ padding:'60px', textAlign:'center', color:'#9CA3AF' }}>
            <div style={{ fontSize:'48px', marginBottom:'8px' }}>🎓</div>
            <p style={{ fontWeight:600, color:'#374151' }}>No students found</p>
            <p style={{ fontSize:'13px' }}>
              {search ? 'Try a different search term' : `No ${activeYear} students in ${deptName}`}
            </p>
          </div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'13px' }}>
              <thead>
                <tr style={{ backgroundColor:'#0F2744' }}>
                  {['#','Roll No','Student Name','Email','Gender','Semester','CGPA','Status','Actions'].map(h => (
                    <th key={h} style={{ padding:'12px 14px', textAlign:'left', color:'#fff', fontWeight:600, fontSize:'11px', textTransform:'uppercase', letterSpacing:'0.5px', whiteSpace:'nowrap' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {yearStudents.map((s, idx) => (
                  <tr key={s.id || idx}
                    style={{ backgroundColor: idx%2===0?'#fff':'#F9FAFB', borderBottom:'1px solid #F3F4F6', transition:'background 0.1s' }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor='#EFF6FF'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor= idx%2===0?'#fff':'#F9FAFB'}>
                    <td style={{ padding:'12px 14px', color:'#9CA3AF', fontSize:'12px' }}>{idx+1}</td>
                    <td style={{ padding:'12px 14px' }}>
                      <span style={{ fontFamily:'monospace', backgroundColor: meta.bg, color: meta.color, padding:'3px 8px', borderRadius:'6px', fontSize:'12px', fontWeight:700 }}>
                        {s.rollNo || s.email?.split('@')[0] || '—'}
                      </span>
                    </td>
                    <td style={{ padding:'12px 14px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:'9px' }}>
                        <div style={{ width:'32px', height:'32px', borderRadius:'50%', backgroundColor: meta.color, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:'12px', flexShrink:0 }}>
                          {s.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <span style={{ fontWeight:600, color:'#1F2937' }}>{s.name}</span>
                      </div>
                    </td>
                    <td style={{ padding:'12px 14px', color:'#4B5563', fontSize:'12px' }}>{s.email}</td>
                    <td style={{ padding:'12px 14px', color:'#6B7280' }}>
                      {s.gender ? (
                        <span style={{ fontSize:'13px' }}>
                          {s.gender === 'Male' ? '👦' : s.gender === 'Female' ? '👧' : '🧑'} {s.gender}
                        </span>
                      ) : '—'}
                    </td>
                    <td style={{ padding:'12px 14px' }}>
                      {getSemLabel(s) !== '—'
                        ? <span style={{ backgroundColor: meta.bg, color: meta.color, padding:'3px 9px', borderRadius:'20px', fontSize:'11px', fontWeight:700 }}>{getSemLabel(s)}</span>
                        : '—'}
                    </td>
                    <td style={{ padding:'12px 14px' }}>
                      {s.cgpa ? (
                        <span style={{ fontWeight:700, color: s.cgpa >= 8.5 ? '#10B981' : s.cgpa >= 7 ? '#F59E0B' : '#EF4444' }}>
                          {Number(s.cgpa).toFixed(2)}
                        </span>
                      ) : '—'}
                    </td>
                    <td style={{ padding:'12px 14px' }}>
                      <span style={{ backgroundColor: s.status==='ACTIVE' ? '#D1FAE5' : '#FEE2E2', color: s.status==='ACTIVE' ? '#065F46' : '#991B1B', padding:'3px 9px', borderRadius:'20px', fontSize:'11px', fontWeight:600 }}>
                        {s.status || 'ACTIVE'}
                      </span>
                    </td>
                    <td style={{ padding:'12px 14px' }}>
                      <div style={{ display:'flex', gap:'5px' }}>
                        {/* View button — always visible */}
                        <button onClick={() => setViewStudent(s)}
                          style={{ padding:'5px 9px', borderRadius:'6px', border:'1px solid #E5E7EB', backgroundColor:'#fff', cursor:'pointer', fontSize:'12px' }} title="View details">
                          👁
                        </button>
                        {perms.canEdit && (
                          <button onClick={() => openEdit(s)}
                            style={{ padding:'5px 9px', borderRadius:'6px', border:'1px solid #E5E7EB', backgroundColor:'#fff', cursor:'pointer', fontSize:'12px' }} title="Edit">
                            ✏️
                          </button>
                        )}
                        {perms.canDelete && (
                          <button onClick={() => setDeleteTarget(s)}
                            style={{ padding:'5px 9px', borderRadius:'6px', border:'1px solid #FEE2E2', backgroundColor:'#FEF2F2', cursor:'pointer', fontSize:'12px', color:'#DC2626' }} title="Delete">
                            🗑️
                          </button>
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
        {!loading && yearStudents.length > 0 && (
          <div style={{ padding:'11px 20px', borderTop:'1px solid #F3F4F6', backgroundColor:'#F9FAFB', color:'#6B7280', fontSize:'12px', display:'flex', justifyContent:'space-between' }}>
            <span>Showing {yearStudents.length} students · {activeYear} · {deptName}</span>
            <span style={{ color: meta.color, fontWeight:600 }}>
              Avg CGPA: {yearStudents.filter(s=>s.cgpa).length > 0
                ? (yearStudents.reduce((a,s) => a + (Number(s.cgpa)||0), 0) / yearStudents.filter(s=>s.cgpa).length).toFixed(2)
                : 'N/A'}
            </span>
          </div>
        )}
      </div>

      {/* ══ ADD / EDIT MODAL ══ */}
      {showModal && (
        <div style={overlay} onClick={e => e.target===e.currentTarget && setShowModal(false)}>
          <div style={modal}>
            <h2 style={{ color:'#0F2744', fontWeight:800, fontSize:'18px', margin:'0 0 4px' }}>
              {editStudent ? `Edit: ${editStudent.name}` : `Add Student — ${deptName} · ${activeYear}`}
            </h2>
            <p style={{ color:'#6B7280', fontSize:'12px', margin:'0 0 20px' }}>
              Default password: <strong>Welcome@123</strong>
            </p>

            {formError && (
              <div style={{ backgroundColor:'#FEF2F2', border:'1px solid #FECACA', borderRadius:'8px', padding:'10px 14px', marginBottom:'14px', color:'#DC2626', fontSize:'13px' }}>
                ⚠️ {formError}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Name + Roll */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'12px' }}>
                <div>
                  <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#374151', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.4px' }}>Full Name *</label>
                  <input style={inputStyle} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Student full name" required />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#374151', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.4px' }}>Roll Number</label>
                  <input style={inputStyle} value={form.rollNo} onChange={e=>setForm({...form,rollNo:e.target.value})} placeholder="e.g. IT25001" />
                </div>
              </div>

              {/* Email + Phone */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'12px' }}>
                <div>
                  <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#374151', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.4px' }}>Email *</label>
                  <input style={inputStyle} type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="student@edusphere.com" required disabled={!!editStudent} />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#374151', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.4px' }}>Phone</label>
                  <input style={inputStyle} value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="10-digit phone" maxLength={10} />
                </div>
              </div>

              {/* Gender + DOB + Sem + CGPA */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:'12px', marginBottom:'12px' }}>
                <div>
                  <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#374151', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.4px' }}>Gender</label>
                  <select style={inputStyle} value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})}>
                    {GENDER_OPTIONS.map(g => <option key={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#374151', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.4px' }}>Date of Birth</label>
                  <input style={inputStyle} type="date" value={form.dateOfBirth} onChange={e=>setForm({...form,dateOfBirth:e.target.value})} />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#374151', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.4px' }}>Semester</label>
                  <select style={inputStyle} value={form.semester} onChange={e=>setForm({...form,semester:Number(e.target.value)})}>
                    {SEMESTERS[activeYear]?.map(s => <option key={s} value={s}>Sem {s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#374151', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.4px' }}>CGPA</label>
                  <input style={inputStyle} type="number" step="0.01" min="0" max="10" value={form.cgpa} onChange={e=>setForm({...form,cgpa:e.target.value})} placeholder="e.g. 8.50" />
                </div>
              </div>

              {/* Course + Admission Year + Status */}
              <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr', gap:'12px', marginBottom:'12px' }}>
                <div>
                  <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#374151', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.4px' }}>Course</label>
                  <input style={inputStyle} value={form.course} onChange={e=>setForm({...form,course:e.target.value})} placeholder="e.g. B.Tech IT" />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#374151', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.4px' }}>Admission Year</label>
                  <input style={inputStyle} type="number" value={form.admissionYear} onChange={e=>setForm({...form,admissionYear:Number(e.target.value)})} min="2018" max="2030" />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#374151', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.4px' }}>Status</label>
                  <select style={inputStyle} value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="GRADUATED">Graduated</option>
                  </select>
                </div>
              </div>

              {/* Guardian */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'12px' }}>
                <div>
                  <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#374151', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.4px' }}>Guardian Name</label>
                  <input style={inputStyle} value={form.guardianName} onChange={e=>setForm({...form,guardianName:e.target.value})} placeholder="Parent / Guardian name" />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#374151', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.4px' }}>Guardian Phone</label>
                  <input style={inputStyle} value={form.guardianPhone} onChange={e=>setForm({...form,guardianPhone:e.target.value})} placeholder="Guardian phone" maxLength={10} />
                </div>
              </div>

              {/* Address */}
              <div style={{ marginBottom:'20px' }}>
                <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#374151', marginBottom:'5px', textTransform:'uppercase', letterSpacing:'0.4px' }}>Address</label>
                <textarea style={{ ...inputStyle, height:'64px', padding:'8px 12px', resize:'vertical' }} value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="Full address" />
              </div>

              <div style={{ display:'flex', justifyContent:'flex-end', gap:'10px' }}>
                <button type="button" style={btn('#F3F4F6','#374151')} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" disabled={formLoading}
                  style={btn(formLoading ? '#93C5FD' : meta.color)}>
                  {formLoading ? '⏳ Saving...' : editStudent ? '💾 Save Changes' : '➕ Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ VIEW DETAIL MODAL ══ */}
      {viewStudent && (
        <div style={overlay} onClick={e => e.target===e.currentTarget && setViewStudent(null)}>
          <div style={{ ...modal, width:'480px' }}>
            <div style={{ display:'flex', alignItems:'center', gap:'14px', marginBottom:'20px' }}>
              <div style={{ width:'56px', height:'56px', borderRadius:'50%', backgroundColor: meta.color, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:900, fontSize:'22px' }}>
                {viewStudent.name?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <h2 style={{ color:'#0F2744', fontWeight:800, fontSize:'18px', margin:0 }}>{viewStudent.name}</h2>
                <span style={{ backgroundColor: meta.bg, color: meta.color, padding:'3px 10px', borderRadius:'20px', fontSize:'11px', fontWeight:700 }}>
                  {viewStudent.rollNo || viewStudent.email?.split('@')[0]}
                </span>
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
              {[
                ['📧 Email', viewStudent.email],
                ['📱 Phone', viewStudent.phone || '—'],
                ['🎂 DOB', viewStudent.dateOfBirth || '—'],
                ['⚧ Gender', viewStudent.gender || '—'],
                ['🏛️ Dept', viewStudent.department],
                ['📚 Course', viewStudent.course || '—'],
                ['📖 Semester', viewStudent.semester ? `Sem ${viewStudent.semester}` : '—'],
                ['📊 CGPA', viewStudent.cgpa ? Number(viewStudent.cgpa).toFixed(2) : '—'],
                ['📅 Admission', viewStudent.admissionYear || '—'],
                ['✅ Status', viewStudent.status || 'ACTIVE'],
                ['👨👩 Guardian', viewStudent.guardianName || '—'],
                ['📞 Guardian Ph', viewStudent.guardianPhone || '—'],
              ].map(([label, value]) => (
                <div key={label} style={{ backgroundColor:'#F9FAFB', borderRadius:'8px', padding:'10px 12px' }}>
                  <p style={{ color:'#9CA3AF', fontSize:'10px', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.5px', margin:'0 0 3px' }}>{label}</p>
                  <p style={{ color:'#1F2937', fontSize:'13px', fontWeight:600, margin:0, wordBreak:'break-all' }}>{value}</p>
                </div>
              ))}
            </div>
            {viewStudent.address && (
              <div style={{ backgroundColor:'#F9FAFB', borderRadius:'8px', padding:'10px 12px', marginTop:'12px' }}>
                <p style={{ color:'#9CA3AF', fontSize:'10px', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.5px', margin:'0 0 3px' }}>🏠 Address</p>
                <p style={{ color:'#1F2937', fontSize:'13px', margin:0 }}>{viewStudent.address}</p>
              </div>
            )}
            <div style={{ display:'flex', justifyContent:'flex-end', gap:'8px', marginTop:'20px' }}>
              {perms.canEdit && (
                <button style={btn(meta.color)} onClick={() => { setViewStudent(null); openEdit(viewStudent); }}>✏️ Edit</button>
              )}
              <button style={btn('#F3F4F6','#374151')} onClick={() => setViewStudent(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ══ DELETE CONFIRM ══ */}
      {deleteTarget && (
        <div style={overlay} onClick={e => e.target===e.currentTarget && setDeleteTarget(null)}>
          <div style={{ ...modal, width:'400px', textAlign:'center' }}>
            <div style={{ fontSize:'48px', marginBottom:'12px' }}>⚠️</div>
            <h3 style={{ color:'#0F2744', fontWeight:700, margin:'0 0 8px' }}>Remove Student?</h3>
            <p style={{ color:'#6B7280', fontSize:'14px', margin:'0 0 20px' }}>
              This will deactivate <strong>{deleteTarget.name}</strong>'s account. They will lose access to the system.
            </p>
            <div style={{ display:'flex', gap:'10px', justifyContent:'center' }}>
              <button style={btn('#F3F4F6','#374151')} onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button style={btn('#EF4444')} onClick={handleDelete}>🗑️ Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDeptPage;
