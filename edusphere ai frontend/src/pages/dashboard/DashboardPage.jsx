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
  getDashboardStats, getStudentStats 
} from '../../api/dashboardAPI';
import { getAllDepartments } from '../../api/constantsAPI';

const GENDER_COLORS = { 
  Male: '#3B82F6', Female: '#EC4899', Other: '#6B7280' 
};

const DashboardPage = () => {
  const role = localStorage.getItem('edusphere_role');
  const name = localStorage.getItem('edusphere_name');
  const dept = localStorage.getItem('edusphere_department');

  const [userStats, setUserStats]       = useState(null);
  const [studentStats, setStudentStats] = useState(null);
  const [deptColors, setDeptColors]     = useState({
    IT: '#3B82F6', CSE: '#10B981',
    ECE: '#F59E0B', EEE: '#EF4444',
    MECH: '#8B5CF6', CIVIL: '#06B6D4'
  });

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
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [lastUpdated, setLastUpdated]   = useState(null);

  useEffect(() => {
    loadAllStats();
  }, []);

  const loadAllStats = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch both in parallel
      const [uStats, sStats] = await Promise.allSettled([
        getDashboardStats(),
        getStudentStats()
      ]);

      if (uStats.status === 'fulfilled') {
        setUserStats(uStats.value);
      } else {
        setError('Failed to load user stats: ' 
          + uStats.reason?.message);
      }

      if (sStats.status === 'fulfilled' 
          && sStats.value) {
        setStudentStats(sStats.value);
      }

      setLastUpdated(new Date());
    } catch (err) {
      setError('Dashboard load failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── Derive chart data from API responses ──

  // Dept bar chart from userStats
  const deptChartData = userStats?.studentsByDepartment
    ? Object.entries(userStats.studentsByDepartment)
        .map(([dept, count]) => ({
          dept,
          Students: count,
          fill: deptColors[dept] || '#6B7280'
        }))
        .sort((a,b) => b.Students - a.Students)
    : [];

  // Year bar chart
  const yearChartData = userStats?.studentsByYear
    ? Object.entries(userStats.studentsByYear)
        .filter(([, v]) => v > 0)
        .map(([year, count]) => ({
          year: year.replace(' year',''),
          Students: count
        }))
    : [];

  // Gender pie from studentStats
  const genderChartData = studentStats?.genderDistribution
    ? Object.entries(studentStats.genderDistribution)
        .map(([gender, count]) => ({
          name: gender,
          value: count,
          color: GENDER_COLORS[gender] || '#6B7280'
        }))
    : [];

  // CGPA distribution
  const cgpaChartData = studentStats?.cgpaDistribution
    ? Object.entries(studentStats.cgpaDistribution)
        .map(([range, count]) => ({
          range,
          Students: count
        }))
    : [];

  // Avg CGPA per dept
  const avgCgpaData = studentStats?.averageCgpaByDepartment
    ? Object.entries(studentStats.averageCgpaByDepartment)
        .map(([dept, avg]) => ({
          dept,
          'Avg CGPA': avg,
          fill: deptColors[dept] || '#6B7280'
        }))
    : [];

  // Stat cards
  const statCards = [
    {
      label:    'Total Students',
      value:    userStats?.totalStudents ?? '—',
      sub:      'Across all departments',
      icon:     <School/>,
      color:    '#3B82F6',
      bg:       '#EFF6FF'
    },
    {
      label:    'Teaching Staff',
      value:    userStats 
        ? (userStats.totalFaculty || 0) 
          + (userStats.totalTutors || 0) 
          + (userStats.totalHODs || 0)
        : '—',
      sub:      'Faculty + Tutors + HODs',
      icon:     <People/>,
      color:    '#10B981',
      bg:       '#ECFDF5'
    },
    {
      label:    'Departments',
      value:    userStats?.totalDepartments ?? '—',
      sub:      'Active departments',
      icon:     <AccountBalance/>,
      color:    '#F59E0B',
      bg:       '#FFFBEB'
    },
    {
      label:    'Top Performers',
      value:    studentStats?.topPerformers ?? '—',
      sub:      'CGPA 8.5 and above',
      icon:     <EmojiEvents/>,
      color:    '#8B5CF6',
      bg:       '#F5F3FF'
    },
  ];

  const card = {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '20px',
    border: '1px solid #E5E7EB',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    return h < 12 
      ? 'Good Morning' 
      : h < 17 
        ? 'Good Afternoon' 
        : 'Good Evening';
  };

  // Loading skeleton
  if (loading) return (
    <div style={{ 
      width:'100%', display:'flex',
      flexDirection:'column', gap:'16px'
    }}>
      {/* Skeleton header */}
      <div style={{ height:'60px', borderRadius:'12px',
        background:'linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%)',
        animation:'shimmer 1.5s infinite'
      }}/>
      {/* Skeleton cards */}
      <div style={{
        display:'grid', 
        gridTemplateColumns:'repeat(4,1fr)', gap:'16px'
      }}>
        {[1,2,3,4].map(i => (
          <div key={i} style={{ 
            height:'100px', borderRadius:'12px',
            backgroundColor:'#F3F4F6'
          }}/>
        ))}
      </div>
      {/* Skeleton charts */}
      <div style={{
        display:'grid',
        gridTemplateColumns:'1fr 1fr', gap:'16px'
      }}>
        {[1,2].map(i => (
          <div key={i} style={{ 
            height:'280px', borderRadius:'12px',
            backgroundColor:'#F3F4F6'
          }}/>
        ))}
      </div>
      <style>{`
        @keyframes shimmer {
          0%{background-position:-200% 0}
          100%{background-position:200% 0}
        }
      `}</style>
    </div>
  );

  return (
    <div style={{ width:'100%' }}>

      {/* Header */}
      <div style={{ 
        display:'flex', justifyContent:'space-between',
        alignItems:'flex-start', marginBottom:'24px',
        flexWrap:'wrap', gap:'12px'
      }}>
        <div>
          <h1 style={{ 
            color:'#0F2744', fontWeight:800,
            fontSize:'24px', margin:0 
          }}>
            {getGreeting()}, {name?.split(' ')[0]} 👋
          </h1>
          <p style={{ 
            color:'#6B7280', margin:'4px 0 0', 
            fontSize:'13px'
          }}>
            {new Date().toLocaleDateString('en-IN', {
              weekday:'long', year:'numeric',
              month:'long', day:'numeric'
            })}
            {dept && dept !== 'ALL' 
              ? ` · ${dept} Department` : ''}
          </p>
        </div>

        {/* Refresh button + last updated */}
        <div style={{ 
          display:'flex', alignItems:'center', gap:'12px' 
        }}>
          {lastUpdated && (
            <span style={{ 
              color:'#9CA3AF', fontSize:'11px' 
            }}>
              Updated {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={loadAllStats}
            style={{
              display:'flex', alignItems:'center', 
              gap:'6px',
              padding:'8px 16px',
              backgroundColor:'#0F2744',
              color:'#fff', border:'none',
              borderRadius:'8px', cursor:'pointer',
              fontSize:'13px', fontWeight:600
            }}
          >
            <Refresh style={{ fontSize:'16px' }}/>
            Refresh
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div style={{
          backgroundColor:'#FEF2F2',
          border:'1px solid #FECACA',
          borderRadius:'10px', padding:'12px 16px',
          marginBottom:'20px', color:'#DC2626',
          fontSize:'13px', display:'flex',
          justifyContent:'space-between',
          alignItems:'center'
        }}>
          <span>⚠️ {error}</span>
          <button onClick={loadAllStats}
            style={{
              background:'none', border:'1px solid #DC2626',
              color:'#DC2626', borderRadius:'6px',
              padding:'4px 10px', cursor:'pointer',
              fontSize:'12px'
            }}>
            Retry
          </button>
        </div>
      )}

      {/* Stat Cards */}
      <div style={{
        display:'grid',
        gridTemplateColumns:'repeat(4,1fr)',
        gap:'16px', marginBottom:'24px'
      }}>
        {statCards.map((c, i) => (
          <div key={i} style={card}>
            <div style={{ 
              display:'flex', justifyContent:'space-between',
              alignItems:'flex-start'
            }}>
              <div>
                <p style={{ 
                  color:'#6B7280', fontSize:'11px',
                  fontWeight:600, margin:'0 0 8px',
                  textTransform:'uppercase', 
                  letterSpacing:'0.6px'
                }}>
                  {c.label}
                </p>
                <p style={{ 
                  color:'#0F2744', fontSize:'34px',
                  fontWeight:800, margin:'0 0 4px',
                  lineHeight:1
                }}>
                  {c.value === '—' 
                    ? <span style={{color:'#D1D5DB'}}>—</span>
                    : c.value.toLocaleString()}
                </p>
                <p style={{ 
                  color:'#9CA3AF', fontSize:'11px', margin:0 
                }}>
                  {c.sub}
                </p>
              </div>
              <div style={{
                width:'44px', height:'44px',
                backgroundColor:c.bg, borderRadius:'10px',
                display:'flex', alignItems:'center',
                justifyContent:'center', flexShrink:0
              }}>
                {React.cloneElement(c.icon, { 
                  style:{color:c.color, fontSize:'22px'} 
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* No data notice if student-service empty */}
      {studentStats?.totalStudents === 0 && (
        <div style={{
          backgroundColor:'#FFFBEB',
          border:'1px solid #FDE68A',
          borderRadius:'10px', padding:'12px 16px',
          marginBottom:'20px', color:'#92400E',
          fontSize:'13px'
        }}>
          ⚠️ Student profiles not loaded yet. 
          Run <strong>02_students_profile_fixed.sql</strong> 
          in pgAdmin on edusphere_student database to load 
          600 student profiles and see chart data.
        </div>
      )}

      {/* Charts Row 1 */}
      <div style={{
        display:'grid',
        gridTemplateColumns:'1fr 1fr',
        gap:'16px', marginBottom:'16px'
      }}>

        {/* Students by Department */}
        <div style={card}>
          <h3 style={{ 
            color:'#0F2744', fontWeight:700,
            margin:'0 0 20px', fontSize:'15px'
          }}>
            Students by Department
            <span style={{ 
              color:'#9CA3AF', fontSize:'11px',
              fontWeight:400, marginLeft:'8px'
            }}>
              (from database)
            </span>
          </h3>
          {deptChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={deptChartData}
                margin={{top:5,right:10,left:-20,bottom:5}}>
                <CartesianGrid 
                  strokeDasharray="3 3" stroke="#F3F4F6"/>
                <XAxis dataKey="dept" 
                  tick={{fontSize:12, fill:'#6B7280'}}/>
                <YAxis 
                  tick={{fontSize:12, fill:'#6B7280'}}/>
                <Tooltip
                  contentStyle={{
                    borderRadius:'8px', border:'none',
                    boxShadow:'0 4px 12px rgba(0,0,0,0.1)'
                  }}/>
                <Bar dataKey="Students" radius={[4,4,0,0]}>
                  {deptChartData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill}/>
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ 
              height:'220px', display:'flex',
              alignItems:'center', justifyContent:'center',
              color:'#9CA3AF', fontSize:'13px',
              flexDirection:'column', gap:'8px'
            }}>
              <span style={{fontSize:'32px'}}>📊</span>
              No department data available
            </div>
          )}
        </div>

        {/* Students by Year */}
        <div style={card}>
          <h3 style={{ 
            color:'#0F2744', fontWeight:700,
            margin:'0 0 20px', fontSize:'15px'
          }}>
            Enrollment by Year
            <span style={{ 
              color:'#9CA3AF', fontSize:'11px',
              fontWeight:400, marginLeft:'8px'
            }}>
              (from database)
            </span>
          </h3>
          {yearChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={yearChartData}
                margin={{top:5,right:10,left:-20,bottom:5}}>
                <CartesianGrid 
                  strokeDasharray="3 3" stroke="#F3F4F6"/>
                <XAxis dataKey="year" 
                  tick={{fontSize:12, fill:'#6B7280'}}/>
                <YAxis 
                  tick={{fontSize:12, fill:'#6B7280'}}/>
                <Tooltip
                  contentStyle={{
                    borderRadius:'8px', border:'none',
                    boxShadow:'0 4px 12px rgba(0,0,0,0.1)'
                  }}/>
                <Bar dataKey="Students" fill="#3B82F6" 
                  radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ 
              height:'220px', display:'flex',
              alignItems:'center', justifyContent:'center',
              color:'#9CA3AF', fontSize:'13px',
              flexDirection:'column', gap:'8px'
            }}>
              <span style={{fontSize:'32px'}}>📈</span>
              No year data available
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div style={{
        display:'grid',
        gridTemplateColumns:'1fr 1fr',
        gap:'16px', marginBottom:'16px'
      }}>

        {/* Gender Pie */}
        <div style={card}>
          <h3 style={{ 
            color:'#0F2744', fontWeight:700,
            margin:'0 0 16px', fontSize:'15px'
          }}>
            Gender Distribution
            <span style={{ 
              color:'#9CA3AF', fontSize:'11px',
              fontWeight:400, marginLeft:'8px'
            }}>
              (from student profiles)
            </span>
          </h3>
          {genderChartData.length > 0 ? (
            <div style={{ 
              display:'flex', alignItems:'center',
              gap:'24px' 
            }}>
              <ResponsiveContainer width="55%" height={180}>
                <PieChart>
                  <Pie data={genderChartData} 
                    cx="50%" cy="50%"
                    innerRadius={50} outerRadius={75}
                    paddingAngle={3} dataKey="value">
                    {genderChartData.map((e, i) => (
                      <Cell key={i} fill={e.color}/>
                    ))}
                  </Pie>
                  <Tooltip/>
                </PieChart>
              </ResponsiveContainer>
              <div>
                {genderChartData.map((g, i) => (
                  <div key={i} style={{ 
                    display:'flex', alignItems:'center',
                    gap:'10px', marginBottom:'14px'
                  }}>
                    <div style={{
                      width:'12px', height:'12px',
                      borderRadius:'50%',
                      backgroundColor:g.color, flexShrink:0
                    }}/>
                    <div>
                      <div style={{ 
                        color:'#0F2744', fontWeight:700,
                        fontSize:'18px', lineHeight:1
                      }}>
                        {g.value.toLocaleString()}
                      </div>
                      <div style={{ 
                        color:'#9CA3AF', fontSize:'11px' 
                      }}>
                        {g.name}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ 
              height:'180px', display:'flex',
              alignItems:'center', justifyContent:'center',
              color:'#9CA3AF', fontSize:'13px',
              flexDirection:'column', gap:'8px'
            }}>
              <span style={{fontSize:'32px'}}>🥧</span>
              Load student profiles to see gender data
            </div>
          )}
        </div>

        {/* CGPA Distribution */}
        <div style={card}>
          <h3 style={{ 
            color:'#0F2744', fontWeight:700,
            margin:'0 0 20px', fontSize:'15px'
          }}>
            CGPA Distribution
            <span style={{ 
              color:'#9CA3AF', fontSize:'11px',
              fontWeight:400, marginLeft:'8px'
            }}>
              (from student profiles)
            </span>
          </h3>
          {cgpaChartData.length > 0 
            && cgpaChartData.some(d => d.Students > 0) ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={cgpaChartData}
                margin={{top:5,right:10,left:-25,bottom:5}}>
                <CartesianGrid 
                  strokeDasharray="3 3" stroke="#F3F4F6"/>
                <XAxis dataKey="range" 
                  tick={{fontSize:10, fill:'#6B7280'}}/>
                <YAxis 
                  tick={{fontSize:11, fill:'#6B7280'}}/>
                <Tooltip
                  contentStyle={{
                    borderRadius:'8px', border:'none',
                    boxShadow:'0 4px 12px rgba(0,0,0,0.1)'
                  }}/>
                <Bar dataKey="Students" fill="#10B981" 
                  radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ 
              height:'180px', display:'flex',
              alignItems:'center', justifyContent:'center',
              color:'#9CA3AF', fontSize:'13px',
              flexDirection:'column', gap:'8px'
            }}>
              <span style={{fontSize:'32px'}}>📉</span>
              Load student profiles to see CGPA data
            </div>
          )}
        </div>
      </div>

      {/* Avg CGPA by Dept - full width */}
      {avgCgpaData.length > 0 && (
        <div style={card}>
          <h3 style={{ 
            color:'#0F2744', fontWeight:700,
            margin:'0 0 20px', fontSize:'15px'
          }}>
            Average CGPA by Department
            <span style={{ 
              color:'#9CA3AF', fontSize:'11px',
              fontWeight:400, marginLeft:'8px'
            }}>
              (from student profiles)
            </span>
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={avgCgpaData}
              margin={{top:5,right:20,left:-10,bottom:5}}>
              <CartesianGrid 
                strokeDasharray="3 3" stroke="#F3F4F6"/>
              <XAxis dataKey="dept" 
                tick={{fontSize:12, fill:'#6B7280'}}/>
              <YAxis domain={[6, 10]} 
                tick={{fontSize:12, fill:'#6B7280'}}/>
              <Tooltip
                formatter={(val) => [val.toFixed(2), 'Avg CGPA']}
                contentStyle={{
                  borderRadius:'8px', border:'none',
                  boxShadow:'0 4px 12px rgba(0,0,0,0.1)'
                }}/>
              <Bar dataKey="Avg CGPA" radius={[4,4,0,0]}>
                {avgCgpaData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill}/>
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

    </div>
  );
};

export default DashboardPage;
