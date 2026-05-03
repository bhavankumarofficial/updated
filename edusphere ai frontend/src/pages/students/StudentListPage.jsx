import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import { getDefaultDeptMetadata, getAllDepartments } from '../../api/constantsAPI';

const YEAR_LABELS = ['1st year', '2nd year', '3rd year', '4th year'];

const ROLE_PERMS = {
  SUPER_ADMIN:       { canSeeAll: true,  canCreate: true,  canEdit: true,  canDelete: true  },
  PRINCIPAL:         { canSeeAll: true,  canCreate: false, canEdit: true,  canDelete: false },
  PLACEMENT_OFFICER: { canSeeAll: true,  canCreate: false, canEdit: false, canDelete: false },
  HOD:               { canSeeAll: false, canCreate: false, canEdit: true,  canDelete: false },
  FACULTY:           { canSeeAll: false, canCreate: false, canEdit: false, canDelete: false },
  CLASS_TUTOR:       { canSeeAll: false, canCreate: false, canEdit: false, canDelete: false },
  STUDENT:           { canSeeAll: false, canCreate: false, canEdit: false, canDelete: false },
};

const StudentListPage = () => {
  const navigate    = useNavigate();
  const role        = localStorage.getItem('edusphere_role') || '';
  const userDept    = localStorage.getItem('edusphere_department') || 'ALL';
  const perms       = ROLE_PERMS[role] || {};

  const [students,    setStudents]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState('');
  const [deptMeta,    setDeptMeta]    = useState(getDefaultDeptMetadata());
  const [departments, setDepartments] = useState([]);

  // Fetch department metadata from backend
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const depts = await getAllDepartments();
        if (depts && depts.length > 0) {
          setDepartments(depts);
        }
      } catch (err) {
        console.error('Error fetching departments:', err);
        // Use default
      }
    };
    fetchMetadata();
  }, []);

  // Which depts to show based on role
  const deptList = departments.length > 0
    ? departments.map(d => d.code || d.name)
    : Object.keys(deptMeta);
    
  const visibleDepts = perms.canSeeAll
    ? deptList
    : userDept !== 'ALL' ? [userDept] : [];

  useEffect(() => { loadStudents(); }, []);

  const loadStudents = async () => {
    try {
      setLoading(true);
      setError('');
      // Load from auth-service users where role=STUDENT
      const res = await axiosInstance.get('/api/auth/users');
      const allStudents = res.data.filter(u => u.role === 'STUDENT');
      setStudents(allStudents);
    } catch (e) {
      setError('Failed to load students: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  // Count students per dept per year
  const countByDeptYear = (dept, year) =>
    students.filter(s => s.department === dept && s.assignedYear === year).length;

  const totalByDept = (dept) =>
    students.filter(s => s.department === dept).length;

  const grandTotal = students.length;

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', flexDirection:'column', gap:'16px' }}>
      <div style={{ width:'48px', height:'48px', borderRadius:'50%', border:'4px solid #E5E7EB', borderTop:'4px solid #0F2744', animation:'spin 0.8s linear infinite' }} />
      <p style={{ color:'#9CA3AF', fontSize:'14px' }}>Loading students...</p>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ width:'100%', fontFamily:"'Segoe UI',sans-serif" }}>

      {/* ── Header ── */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'28px', flexWrap:'wrap', gap:'12px' }}>
        <div>
          <h1 style={{ color:'#0F2744', fontWeight:800, fontSize:'26px', margin:0 }}>
            🎓 Student Information System
          </h1>
          <p style={{ color:'#6B7280', fontSize:'13px', margin:'5px 0 0' }}>
            {role === 'SUPER_ADMIN' || role === 'PRINCIPAL'
              ? `All departments · ${grandTotal} total students`
              : `${userDept} Department · ${totalByDept(userDept)} students`}
          </p>
        </div>
        <div style={{ display:'flex', gap:'10px' }}>
          {perms.canCreate && (
            <button
              onClick={() => navigate('/students/dept/' + (perms.canSeeAll ? 'IT' : userDept))}
              style={{ padding:'10px 18px', background:'#0F2744', color:'#fff', border:'none', borderRadius:'9px', cursor:'pointer', fontWeight:700, fontSize:'13px', display:'flex', alignItems:'center', gap:'7px' }}>
              ➕ Add Student
            </button>
          )}
          <button onClick={loadStudents}
            style={{ padding:'10px 14px', background:'#F3F4F6', color:'#374151', border:'none', borderRadius:'9px', cursor:'pointer', fontWeight:600, fontSize:'13px' }}>
            🔄 Refresh
          </button>
        </div>
      </div>

      {error && (
        <div style={{ backgroundColor:'#FEF2F2', border:'1px solid #FECACA', borderRadius:'10px', padding:'12px 16px', marginBottom:'20px', color:'#DC2626', fontSize:'13px' }}>
          ⚠️ {error} &nbsp;
          <button onClick={loadStudents} style={{ border:'1px solid #DC2626', background:'none', color:'#DC2626', borderRadius:'6px', padding:'2px 10px', cursor:'pointer', fontSize:'12px' }}>Retry</button>
        </div>
      )}

      {/* ── Grand Total Banner (Super Admin / Principal) ── */}
      {perms.canSeeAll && (
        <div style={{ background:'linear-gradient(135deg,#0F2744,#1E3A5F)', borderRadius:'16px', padding:'24px 28px', marginBottom:'28px', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'16px' }}>
          <div>
            <p style={{ color:'rgba(255,255,255,0.6)', fontSize:'12px', fontWeight:600, textTransform:'uppercase', letterSpacing:'1px', margin:'0 0 4px' }}>University Total</p>
            <p style={{ color:'#fff', fontSize:'48px', fontWeight:900, margin:0, lineHeight:1 }}>{grandTotal.toLocaleString()}</p>
            <p style={{ color:'rgba(255,255,255,0.5)', fontSize:'13px', margin:'6px 0 0' }}>Students across {visibleDepts.length} departments</p>
          </div>
          <div style={{ display:'flex', gap:'16px', flexWrap:'wrap' }}>
            {YEAR_LABELS.map(yr => {
              const count = students.filter(s => s.assignedYear === yr).length;
              return (
                <div key={yr} style={{ textAlign:'center', background:'rgba(255,255,255,0.1)', borderRadius:'12px', padding:'14px 20px' }}>
                  <p style={{ color:'#fff', fontSize:'22px', fontWeight:800, margin:0 }}>{count}</p>
                  <p style={{ color:'rgba(255,255,255,0.6)', fontSize:'11px', margin:'4px 0 0' }}>{yr.replace(' year','')}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Department Cards ── */}
      <div style={{ display:'grid', gridTemplateColumns: perms.canSeeAll ? 'repeat(3,1fr)' : '1fr', gap:'20px' }}>
        {visibleDepts.map(dept => {
          const meta  = deptMeta[dept] || { color:'#6B7280', bg:'#F9FAFB', border:'#E5E7EB', icon:'🏫', full:dept };
          const total = totalByDept(dept);

          return (
            <div key={dept}
              onClick={() => navigate(`/students/dept/${dept}`)}
              style={{ backgroundColor: meta.bg, border:`2px solid ${meta.border}`, borderRadius:'16px', padding:'24px', cursor:'pointer', transition:'all 0.2s', position:'relative', overflow:'hidden' }}
              onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow=`0 12px 32px ${meta.color}30`; }}
              onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='none'; }}
            >
              {/* Decorative circle */}
              <div style={{ position:'absolute', top:'-20px', right:'-20px', width:'100px', height:'100px', borderRadius:'50%', backgroundColor: meta.color + '15' }} />

              {/* Header row */}
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'20px' }}>
                <div>
                  <div style={{ fontSize:'28px', marginBottom:'6px' }}>{meta.icon}</div>
                  <h2 style={{ color: meta.color, fontWeight:800, fontSize:'22px', margin:0 }}>{dept}</h2>
                  <p style={{ color:'#6B7280', fontSize:'11px', margin:'3px 0 0' }}>{meta.full}</p>
                </div>
                <div style={{ textAlign:'right' }}>
                  <p style={{ color:'#9CA3AF', fontSize:'10px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px', margin:0 }}>Total</p>
                  <p style={{ color: meta.color, fontSize:'36px', fontWeight:900, margin:0, lineHeight:1 }}>{total}</p>
                </div>
              </div>

              {/* Year breakdown */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'8px', marginBottom:'16px' }}>
                {YEAR_LABELS.map(yr => {
                  const cnt  = countByDeptYear(dept, yr);
                  const pct  = total > 0 ? Math.round((cnt / total) * 100) : 0;
                  return (
                    <div key={yr} style={{ backgroundColor:'#fff', borderRadius:'10px', padding:'10px 8px', textAlign:'center', border:`1px solid ${meta.border}` }}>
                      <p style={{ color: meta.color, fontWeight:800, fontSize:'18px', margin:0 }}>{cnt}</p>
                      <p style={{ color:'#9CA3AF', fontSize:'10px', margin:'2px 0 0', fontWeight:600 }}>{yr.replace(' year','')}</p>
                      <p style={{ color: meta.color + '99', fontSize:'10px', margin:'2px 0 0' }}>{pct}%</p>
                    </div>
                  );
                })}
              </div>

              {/* Progress bars */}
              <div style={{ display:'flex', gap:'3px', borderRadius:'8px', overflow:'hidden', height:'6px' }}>
                {YEAR_LABELS.map((yr, i) => {
                  const cnt = countByDeptYear(dept, yr);
                  const pct = total > 0 ? (cnt / total) * 100 : 25;
                  const shades = [meta.color, meta.color + 'CC', meta.color + '99', meta.color + '66'];
                  return <div key={yr} style={{ width:`${pct}%`, backgroundColor: shades[i], transition:'width 0.5s' }} />;
                })}
              </div>

              {/* View button */}
              <div style={{ marginTop:'16px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <span style={{ color:'#9CA3AF', fontSize:'11px' }}>
                  {perms.canCreate ? '✅ Full CRUD Access' : perms.canEdit ? '✏️ Read & Edit Access' : '👁 Read Only'}
                </span>
                <span style={{ color: meta.color, fontWeight:700, fontSize:'12px' }}>
                  View Students →
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {visibleDepts.length === 0 && (
        <div style={{ textAlign:'center', padding:'80px', color:'#9CA3AF' }}>
          <div style={{ fontSize:'48px', marginBottom:'12px' }}>🔒</div>
          <h3>No department access</h3>
          <p>Your account is not assigned to any department.</p>
        </div>
      )}
    </div>
  );
};

export default StudentListPage;
