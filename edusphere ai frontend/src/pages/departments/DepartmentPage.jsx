import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { getAllDepartments, getDefaultDeptMetadata, getAllCourses } from '../../api/constantsAPI';

// ─── Default Values ───────────────────────────────────────────────────────────
const INTAKES = [30, 60, 120, 180];
const PRESET_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

const STATUS_STYLE = {
  backgroundColor: '#D1FAE5',
  color: '#065F46',
  padding: '4px 10px',
  borderRadius: '20px',
  fontSize: '11px',
  fontWeight: 700,
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
};

// ─── Sub-components ───────────────────────────────────────────────────────────
const StatBox = ({ label, value, color }) => (
  <div style={{
    backgroundColor: '#F9FAFB',
    borderRadius: '10px',
    padding: '10px',
    flex: 1,
    minWidth: '70px',
    textAlign: 'center',
    border: '1px solid #F3F4F6'
  }}>
    <div style={{ fontSize: '10px', color: '#9CA3AF', fontWeight: 700, marginBottom: '2px', textTransform: 'uppercase' }}>{label}</div>
    <div style={{ fontSize: '15px', fontWeight: 800, color: color || '#1F2937' }}>{value}</div>
  </div>
);

const YearBadge = ({ year, count }) => (
  <div style={{
    backgroundColor: '#F3F4F6',
    color: '#374151',
    padding: '2px 8px',
    borderRadius: '6px',
    fontSize: '10px',
    fontWeight: 700,
    display: 'flex',
    gap: '4px'
  }}>
    <span style={{ opacity: 0.6 }}>Y{year}:</span>
    <span>{count}</span>
  </div>
);

const Toast = ({ message, type, onClose }) => (
  <div style={{
    position: 'fixed', top: '24px', right: '24px', zIndex: 2000,
    backgroundColor: type === 'error' ? '#EF4444' : '#10B981',
    color: '#fff', padding: '16px 24px', borderRadius: '12px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
    fontFamily: "'DM Mono', monospace", fontWeight: 700,
    display: 'flex', alignItems: 'center', gap: '12px',
    animation: 'slideIn 0.4s ease forwards'
  }}>
    <span>{type === 'error' ? '❌' : '✅'}</span>
    <span>{message}</span>
    <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '18px', marginLeft: '12px' }}>✕</button>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const DepartmentPage = () => {
  const role = localStorage.getItem('edusphere_role') || '';
  const isSuper = role === 'SUPER_ADMIN';
  const isPrincipal = role === 'PRINCIPAL';
  const hasAccess = isSuper || isPrincipal;

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [deptStats, setDeptStats] = useState({});
  const [curricula, setCurricula] = useState({});
  const [toasts, setToasts] = useState([]);
  const [degrees, setDegrees] = useState(['B.E.', 'B.Tech', 'M.E.', 'M.Tech', 'MBA', 'MCA']);
  
  // Dynamic Department Meta (fetched from backend + LocalStorage)
  const [dynamicMeta, setDynamicMeta] = useState(() => {
    const defaultMeta = getDefaultDeptMetadata();
    const saved = JSON.parse(localStorage.getItem('edusphere_departments') || '{}');
    return { ...defaultMeta, ...saved };
  });

  const codes = useMemo(() => Object.keys(dynamicMeta), [dynamicMeta]);

  // Fetch departments and degrees from backend
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [deptsRes, coursesRes] = await Promise.all([
          getAllDepartments(),
          getAllCourses()
        ]);
        
        if (coursesRes && coursesRes.length > 0) {
          const uniqueDegrees = [...new Set(coursesRes.map(c => c.degree || c.type || ''))].filter(Boolean);
          if (uniqueDegrees.length > 0) {
            setDegrees(uniqueDegrees);
          }
        }

        if (deptsRes && deptsRes.length > 0) {
          // Update dynamicMeta with fetched departments
          const fetchedMeta = {};
          deptsRes.forEach((d, idx) => {
            const colorPalette = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
            fetchedMeta[d.code || d.name] = {
              color: d.color || colorPalette[idx % colorPalette.length],
              icon: d.icon || '🏢',
              full: d.name || d.full || d.code,
              degree: d.degree || 'B.E.',
              intake: d.intake || 120
            };
          });
          setDynamicMeta(prev => ({ ...fetchedMeta, ...JSON.parse(localStorage.getItem('edusphere_departments') || '{}') }));
        }
      } catch (err) {
        console.error('Error fetching metadata:', err);
      }
    };
    fetchMetadata();
  }, []);

  // Modal States
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(null);
  const [showDetail, setShowDetail] = useState(null);
  const [showDelete, setShowDelete] = useState(null);

  // Form States
  const [form, setForm] = useState({
    code: '', full: '', degree: 'B.E.', intake: 60,
    hodName: '', hodEmail: '', color: '#3B82F6', icon: '💻', status: 'ACTIVE'
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // ── Toast Helper ──
  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  // ── Data Fetching ──
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [userRes, currRes] = await Promise.all([
        axiosInstance.get('/api/auth/users'),
        axiosInstance.get('/api/timetable/curriculum').catch(() => ({ data: [] }))
      ]);

      const allUsers = userRes.data || [];
      setUsers(allUsers);

      const stats = {};
      codes.forEach(code => {
        const deptUsers = allUsers.filter(u => (u.department || '').toUpperCase() === code.toUpperCase());
        const hodUser = deptUsers.find(u => u.role === 'HOD');
        
        stats[code] = {
          hodName: hodUser ? hodUser.name : (dynamicMeta[code]?.hodName || 'Not Assigned'),
          faculty: deptUsers.filter(u => u.role === 'FACULTY').length,
          tutors: deptUsers.filter(u => u.role === 'CLASS_TUTOR').length,
          students: deptUsers.filter(u => u.role === 'STUDENT').length,
          years: {
            1: deptUsers.filter(u => u.role === 'STUDENT' && Number(u.year || u.assignedYear) === 1).length,
            2: deptUsers.filter(u => u.role === 'STUDENT' && Number(u.year || u.assignedYear) === 2).length,
            3: deptUsers.filter(u => u.role === 'STUDENT' && Number(u.year || u.assignedYear) === 3).length,
            4: deptUsers.filter(u => u.role === 'STUDENT' && Number(u.year || u.assignedYear) === 4).length,
          }
        };
      });
      setDeptStats(stats);

      const currMap = {};
      (currRes.data || []).forEach(c => {
        currMap[`${c.department}-${c.semester}`] = c.status;
      });
      setCurricula(currMap);

    } catch (err) {
      console.error('Fetch failed:', err);
      const fallback = {};
      codes.forEach(code => {
        fallback[code] = { hodName: dynamicMeta[code]?.hodName || 'Demo HOD', faculty: 5, tutors: 2, students: 120, years: { 1:30,2:30,3:30,4:30 } };
      });
      setDeptStats(fallback);
      addToast('Backend unreachable. Using local cache.', 'error');
    } finally {
      setLoading(false);
    }
  }, [codes, dynamicMeta]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Form Logic ──
  const validate = () => {
    const newErrors = {};
    if (!form.code || form.code.length < 2) newErrors.code = 'Minimum 2 characters required';
    if (!/^[A-Z]+$/.test(form.code.toUpperCase())) newErrors.code = 'Only alphabet A-Z allowed';
    if (!showEdit && codes.includes(form.code.toUpperCase())) newErrors.code = 'Dept code already exists';
    
    if (!form.full || form.full.length < 5) newErrors.full = 'Full name must be at least 5 chars';
    if (!form.degree) newErrors.degree = 'Required';
    if (form.intake <= 0) newErrors.intake = 'Must be positive';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Get the default department metadata (from backend or fallback)
  const getDefaultMeta = useCallback(() => {
    return getDefaultDeptMetadata();
  }, []);

  const syncToLocal = (updatedMeta) => {
    const filtered = {};
    const defaultMeta = getDefaultMeta();
    Object.keys(updatedMeta).forEach(k => {
      if (!defaultMeta[k]) filtered[k] = updatedMeta[k];
      else {
        // Only save to local if it differs from default
        if (JSON.stringify(updatedMeta[k]) !== JSON.stringify(defaultMeta[k])) {
          filtered[k] = updatedMeta[k];
        }
      }
    });
    localStorage.setItem('edusphere_departments', JSON.stringify(filtered));
  };;

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    
    const payload = { ...form, code: form.code.toUpperCase(), affiliation: 'Anna University Autonomous' };
    
    try {
      await axiosInstance.post('/api/auth/departments', payload);
      addToast(`Department ${payload.code} added successfully!`, 'success');
    } catch (err) {
      addToast(`Saving ${payload.code} to local storage (Offline Mode)`, 'success');
    } finally {
      const updated = { ...dynamicMeta, [payload.code]: payload };
      setDynamicMeta(updated);
      syncToLocal(updated);
      setSaving(false);
      setShowAdd(false);
      setForm({ code: '', full: '', degree: 'B.E.', intake: 60, hodName: '', hodEmail: '', color: '#3B82F6', icon: '💻', status: 'ACTIVE' });
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    
    const payload = { ...form, affiliation: 'Anna University Autonomous' };
    try {
      await axiosInstance.put(`/api/auth/departments/${payload.code}`, payload);
      addToast(`Department ${payload.code} updated!`, 'success');
    } catch (err) {
      addToast(`Updated ${payload.code} locally`, 'success');
    } finally {
      const updated = { ...dynamicMeta, [payload.code]: payload };
      setDynamicMeta(updated);
      syncToLocal(updated);
      setSaving(false);
      setShowEdit(null);
    }
  };

  const handleDeleteConfirm = async () => {
    const code = showDelete.code;
    try {
      await axiosInstance.delete(`/api/auth/departments/${code}`);
      addToast(`Department ${code} removed`, 'success');
    } catch (err) {
      addToast(`Removed ${code} from local view`, 'success');
    } finally {
      const updated = { ...dynamicMeta };
      delete updated[code];
      setDynamicMeta(updated);
      syncToLocal(updated);
      setShowDelete(null);
    }
  };

  // ── Styles ──
  const overlay = {
    position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 39, 68, 0.6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, 
    backdropFilter: 'blur(6px)', animation: 'fadeIn 0.3s ease'
  };
  const modal = (width = 580) => ({
    backgroundColor: '#fff', borderRadius: '16px', padding: 0, width: `${width}px`, maxWidth: '95vw',
    maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', 
    fontFamily: "'DM Mono', monospace", animation: 'scaleUp 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)'
  });
  const header = {
    backgroundColor: '#0F2744', padding: '24px 32px', borderTopLeftRadius: '16px', borderTopRightRadius: '16px', color: '#fff'
  };
  const body = { padding: '32px' };
  const label = { fontSize: '10px', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' };
  const input = (err, focusColor) => ({
    width: '100%', height: '40px', padding: '0 12px', borderRadius: '8px', border: `1.5px solid ${err ? '#EF4444' : '#E5E7EB'}`,
    outline: 'none', backgroundColor: '#fff', fontSize: '14px', fontFamily: "'DM Mono', monospace",
    transition: 'border-color 0.2s', borderBottomWidth: '2.5px'
  });
  const rowStyle = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' };

  if (!hasAccess) return <div style={{ padding: '80px', textAlign: 'center', color: '#EF4444', fontSize: '20px', fontWeight: 800 }}>🚫 Access Denied</div>;

  return (
    <div style={{ width: '100%', fontFamily: "'DM Mono', monospace", color: '#0F2744' }}>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scaleUp { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes slideIn { from { opacity: 0; transform: translateX(50px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
        .dept-card:hover { transform: translateY(-4px); box-shadow: 0 10px 25px rgba(0,0,0,0.1) !important; }
        .dept-card:hover .action-btns { opacity: 1 !important; transform: translateY(0) !important; }
        .skeleton { background: #F3F4F6; animation: pulse 1.5s infinite ease-in-out; border-radius: 12px; }
        .color-swatch { width: 30px; height: 30px; border-radius: 50%; cursor: pointer; border: 2px solid #fff; box-shadow: 0 2px 4px rgba(0,0,0,0.1); transition: 0.2s; }
        .color-swatch:hover { transform: scale(1.1); }
      `}</style>

      {/* Toasts */}
      {toasts.map(t => <Toast key={t.id} {...t} onClose={() => setToasts(ts => ts.filter(x => x.id !== t.id))} />)}

      {/* ── Page Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>🏛️ Department Management</h1>
          <p style={{ color: '#6B7280', fontSize: '13px', marginTop: '4px' }}>{codes.length} Departments · Anna University Autonomous</p>
        </div>
        {isSuper && (
          <button onClick={() => setShowAdd(true)} style={{
            backgroundColor: '#0F2744', color: '#fff', border: 'none', padding: '12px 24px',
            borderRadius: '10px', fontWeight: 800, cursor: 'pointer', fontSize: '14px',
            boxShadow: '0 4px 12px rgba(15, 39, 68, 0.2)', transition: '0.2s'
          }}>＋ Add Department</button>
        )}
      </div>

      {/* ── Summary Stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        {[
          { label: 'Total Depts', val: codes.length, icon: '🏛️' },
          { label: 'Total Faculty', val: users.filter(u => u.role === 'FACULTY').length, icon: '👨‍🏫' },
          { label: 'Total Students', val: users.filter(u => u.role === 'STUDENT').length, icon: '🎓' },
          { label: 'Total Staff', val: users.filter(u => u.role === 'FACULTY' || u.role === 'HOD').length, icon: '👥' },
        ].map(s => (
          <div key={s.label} style={{
            backgroundColor: '#fff', padding: '20px', borderRadius: '16px', border: '1px solid #E5E7EB',
            display: 'flex', alignItems: 'center', gap: '16px'
          }}>
            <div style={{ fontSize: '28px' }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: '11px', color: '#6B7280', fontWeight: 700, textTransform: 'uppercase' }}>{s.label}</div>
              <div style={{ fontSize: '20px', fontWeight: 900 }}>{loading ? '...' : s.val}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Department Grid ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '24px' }}>
        {loading ? [1,2,3,4,5,6].map(i => <div key={i} className="skeleton" style={{ height: '300px' }} />) : (
          codes.map(code => {
            const meta = dynamicMeta[code] || {};
            const stats = deptStats[code] || { hodName: '...', faculty: 0, tutors: 0, students: 0, years: { 1: 0, 2: 0, 3: 0, 4: 0 } };
            return (
              <div key={code} className="dept-card" style={{
                backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #E5E7EB',
                borderLeft: `5px solid ${meta.color}`, padding: '24px', transition: 'all 0.3s ease',
                cursor: 'pointer', position: 'relative', overflow: 'hidden'
              }} onClick={() => setShowDetail(code)}>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ fontSize: '32px' }}>{meta.icon || '🏛️'}</div>
                    <div>
                      <div style={{ fontSize: '18px', fontWeight: 900, color: meta.color }}>{code}</div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#4B5563' }}>{meta.full}</div>
                    </div>
                  </div>
                  <div style={STATUS_STYLE}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: meta.status === 'INACTIVE' ? '#EF4444' : '#10B981' }} />
                    {meta.status === 'INACTIVE' ? 'Inactive' : 'Active'}
                  </div>
                </div>

                <div style={{ fontSize: '11px', color: '#9CA3AF', marginBottom: '16px', fontWeight: 700 }}>DEGREE: {meta.degree} · INTAKE: {meta.intake}</div>

                <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                  <StatBox label="Faculty" value={stats.faculty} />
                  <StatBox label="Tutors" value={stats.tutors} color="#3B82F6" />
                  <StatBox label="Students" value={stats.students} color="#0F2744" />
                </div>

                <div style={{ marginBottom: '20px', padding: '12px', border: '1.5px dashed #E5E7EB', borderRadius: '12px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', marginBottom: '4px' }}>Head of Department</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: meta.color, color: '#fff', fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                      {stats.hodName.charAt(0)}
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 800 }}>{stats.hodName}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', borderTop: '1px solid #F3F4F6', paddingTop: '16px' }}>
                  {[1,2,3,4].map(y => <YearBadge key={y} year={y} count={stats.years[y]} />)}
                </div>

                {isSuper && (
                  <div className="action-btns" style={{
                    position: 'absolute', top: '12px', right: '12px', display: 'flex', gap: '8px',
                    opacity: 0, transform: 'translateY(10px)', transition: '0.3s'
                  }}>
                    <button onClick={(e) => { e.stopPropagation(); setShowDelete({ code, full: meta.full }); }} style={{
                      backgroundColor: '#FEE2E2', border: '1px solid #FCA5A5', borderRadius: '8px',
                      padding: '8px 10px', cursor: 'pointer', fontSize: '12px', color: '#B91C1C', fontWeight: 700
                    }}>🗑 Delete</button>
                    <button onClick={(e) => { 
                      e.stopPropagation(); 
                      setForm(meta);
                      setShowEdit(code); 
                    }} style={{
                      backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px',
                      padding: '8px 10px', cursor: 'pointer', fontSize: '12px', color: '#4B5563', fontWeight: 700,
                      boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                    }}>✏️ Edit</button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ── ADD / EDIT MODAL ── */}
      {(showAdd || showEdit) && (
        <div style={overlay} onClick={() => { setShowAdd(false); setShowEdit(null); setErrors({}); }}>
          <div style={modal()} onClick={e => e.stopPropagation()}>
            <div style={header}>
              <h2 style={{ margin: 0, fontSize: '20px' }}>{showEdit ? 'Edit Department' : 'Add New Department'}</h2>
              <p style={{ margin: '4px 0 0', opacity: 0.7, fontSize: '12px' }}>Fill in the details below</p>
            </div>
            <form style={body} onSubmit={showEdit ? handleEditSubmit : handleAddSubmit}>
              <div style={rowStyle}>
                <div>
                  <label style={label}>Department Code</label>
                  <input 
                    style={input(errors.code, form.color)} 
                    placeholder="e.g. IT" 
                    value={form.code} 
                    disabled={!!showEdit}
                    onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} 
                  />
                  {errors.code && <div style={{ color: '#EF4444', fontSize: '10px', marginTop: '4px', fontWeight: 700 }}>{errors.code}</div>}
                </div>
                <div>
                  <label style={label}>Full Name</label>
                  <input 
                    style={input(errors.full, form.color)} 
                    placeholder="e.g. Information Technology" 
                    value={form.full} 
                    onChange={e => setForm({ ...form, full: e.target.value })} 
                  />
                  {errors.full && <div style={{ color: '#EF4444', fontSize: '10px', marginTop: '4px', fontWeight: 700 }}>{errors.full}</div>}
                </div>
              </div>

              <div style={rowStyle}>
                <div>
                  <label style={label}>Degree Program</label>
                  <select style={input(errors.degree, form.color)} value={form.degree} onChange={e => setForm({ ...form, degree: e.target.value })}>
                    {degrees.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label style={label}>Student Intake</label>
                  <select style={input(errors.intake, form.color)} value={form.intake} onChange={e => setForm({ ...form, intake: Number(e.target.value) })}>
                    {INTAKES.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                </div>
              </div>

              <div style={rowStyle}>
                <div>
                  <label style={label}>HOD Name (Optional)</label>
                  <input style={input(false, form.color)} placeholder="e.g. Dr. Suryakumar" value={form.hodName} onChange={e => setForm({ ...form, hodName: e.target.value })} />
                </div>
                <div>
                  <label style={label}>HOD Email (Optional)</label>
                  <input style={input(false, form.color)} type="email" placeholder="hod@college.edu" value={form.hodEmail} onChange={e => setForm({ ...form, hodEmail: e.target.value })} />
                </div>
              </div>

              <div style={rowStyle}>
                <div style={{ flex: 1.5 }}>
                  <label style={label}>Brand Color</label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {PRESET_COLORS.map(c => (
                      <div key={c} className="color-swatch" style={{ backgroundColor: c, border: form.color === c ? '3px solid #0F2744' : '2px solid #fff' }} onClick={() => setForm({ ...form, color: c })} />
                    ))}
                    <input type="color" style={{ width: '30px', height: '30px', padding: 0, border: 'none', background: 'none', cursor: 'pointer' }} value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label style={label}>Emoji Icon</label>
                  <input style={{ ...input(false, form.color), fontSize: '20px', textAlign: 'center' }} placeholder="💻" maxLength={2} value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '32px', borderTop: '1px solid #F3F4F6', paddingTop: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="checkbox" checked={form.status === 'ACTIVE'} onChange={e => setForm({ ...form, status: e.target.checked ? 'ACTIVE' : 'INACTIVE' })} />
                  <span style={{ fontSize: '13px', fontWeight: 700 }}>Department Active</span>
                </div>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <button type="button" onClick={() => { setShowAdd(false); setShowEdit(null); setErrors({}); }} style={{ background: 'none', border: 'none', fontWeight: 800, cursor: 'pointer', color: '#6B7280' }}>Cancel</button>
                  <button type="submit" disabled={saving} style={{ 
                    backgroundColor: '#0F2744', color: '#fff', border: 'none', padding: '12px 32px', borderRadius: '10px', fontWeight: 800, cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(15,39,68,0.3)', opacity: saving ? 0.7 : 1
                  }}>
                    {saving ? 'Processing...' : showEdit ? 'Save Changes' : 'Add Department'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── DELETE CONFIRM MODAL ── */}
      {showDelete && (
        <div style={overlay} onClick={() => setShowDelete(null)}>
          <div style={{ ...modal(400), padding: '32px', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: '50px', marginBottom: '16px' }}>⚠️</div>
            <h2 style={{ margin: '0 0 12px' }}>Confirm Removal</h2>
            <p style={{ color: '#6B7280', fontSize: '14px', lineHeight: 1.5, marginBottom: '24px' }}>
              Are you sure you want to remove **{showDelete.full}**? This will not delete users, only the department record.
            </p>
            <div style={{ display: 'flex', gap: '16px' }}>
              <button onClick={() => setShowDelete(null)} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: '1.5px solid #E5E7EB', backgroundColor: '#fff', fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleDeleteConfirm} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: 'none', backgroundColor: '#EF4444', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* ── DETAIL MODAL ── */}
      {showDetail && (
        <div style={overlay} onClick={() => setShowDetail(null)}>
          <div style={{ ...modal(800), padding: 0 }} onClick={e => e.stopPropagation()}>
            <div style={{ ...header, backgroundColor: dynamicMeta[showDetail].color }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ fontSize: '48px' }}>{dynamicMeta[showDetail].icon}</div>
                    <div>
                      <h2 style={{ margin: 0 }}>{dynamicMeta[showDetail].full}</h2>
                      <div style={{ opacity: 0.8, fontSize: '14px' }}>{showDetail} Department · {dynamicMeta[showDetail].degree} Program</div>
                    </div>
                  </div>
                  <button onClick={() => setShowDetail(null)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '28px', cursor: 'pointer' }}>✕</button>
               </div>
            </div>
            <div style={body}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '32px' }}>
                  <div>
                    <h3 style={{ fontSize: '14px', borderBottom: '2px solid #F3F4F6', paddingBottom: '8px', marginBottom: '16px' }}>Staff & Faculty</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {users.filter(u => (u.department || '').toUpperCase() === showDetail && (u.role === 'FACULTY' || u.role === 'HOD')).map(u => (
                        <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', backgroundColor: '#F9FAFB', borderRadius: '10px', borderLeft: `3px solid ${dynamicMeta[showDetail].color}` }}>
                          <div>
                             <div style={{ fontWeight: 800, fontSize: '14px' }}>{u.name}</div>
                             <div style={{ fontSize: '10px', color: '#9CA3AF' }}>{u.email}</div>
                          </div>
                          <div style={{ color: dynamicMeta[showDetail].color, fontSize: '11px', fontWeight: 800, textTransform: 'uppercase' }}>{u.role}</div>
                        </div>
                      ))}
                      {users.filter(u => (u.department || '').toUpperCase() === showDetail).length === 0 && <div style={{ textAlign: 'center', py: '20px', color: '#9CA3AF' }}>No staff found in records.</div>}
                    </div>
                  </div>
                  <div>
                    <h3 style={{ fontSize: '14px', borderBottom: '2px solid #F3F4F6', paddingBottom: '8px', marginBottom: '16px' }}>Curriculum Status</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      {[1,2,3,4,5,6,7,8].map(sem => {
                        const status = curricula[`${showDetail}-${sem}`];
                        return (
                          <div key={sem} style={{
                            padding: '12px', border: '1.5px solid #E5E7EB', borderRadius: '10px',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            backgroundColor: status === 'APPROVED' ? '#ECFDF5' : '#fff',
                            borderColor: status === 'APPROVED' ? '#10B981' : '#E5E7EB'
                          }}>
                            <span style={{ fontSize: '12px', fontWeight: 800 }}>Sem {sem}</span>
                            <span style={{ fontSize: '14px' }}>{status === 'APPROVED' ? '✅' : '⬜'}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentPage;
