import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../api/axiosInstance';
import {
  getCurriculum,
  getAvailableSemesters,
  getTimetable,
  saveTimetable,
  publishTimetable,
  getFacultyByDept,
} from '../../api/timetableAPI';
import { getAllDepartments, getDefaultDeptMetadata } from '../../api/constantsAPI';

// ══════════════════════════════════════════════════════════════════════════════
// ANNA UNIVERSITY STANDARD TIMETABLE FORMAT
// 8 teaching periods + Break (15min) + Lunch (50min) + Break (15min)
// Mon–Sat, 09:00 – 04:30
// ══════════════════════════════════════════════════════════════════════════════

const AU_COLS = [
  { id:1,    num:'1',  time:'09:00 – 09:50', isBreak:false },
  { id:2,    num:'2',  time:'09:50 – 10:40', isBreak:false },
  { id:'B1', num:'',   time:'Break (15 Minutes)', isBreak:true },
  { id:3,    num:'3',  time:'10:55 – 11:45', isBreak:false },
  { id:4,    num:'4',  time:'11:45 – 12:35', isBreak:false },
  { id:'LN', num:'',   time:'Lunch (50 Minutes)', isBreak:true },
  { id:5,    num:'5',  time:'01:25 – 02:15', isBreak:false },
  { id:6,    num:'6',  time:'02:15 – 02:55', isBreak:false },
  { id:'B2', num:'',   time:'Break (15 Minutes)', isBreak:true },
  { id:7,    num:'7',  time:'03:10 – 3:50',  isBreak:false },
  { id:8,    num:'8',  time:'3:50 – 4:30',   isBreak:false },
];
const PERIOD_IDS = [1,2,3,4,5,6,7,8];
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat'];
const FULL_DAY = { Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday',Sat:'Saturday' };
const SECTIONS = ['A','B','C'];
const DEPTS = ['IT','CSE','ECE','EEE','MECH','CIVIL'];

const DM = {
  IT:    { color:'#1D4ED8', bg:'#EFF6FF', icon:'💻', full:'Information Technology',                    deg:'B.Tech' },
  CSE:   { color:'#047857', bg:'#ECFDF5', icon:'🖥️', full:'Computer Science and Engineering',          deg:'B.E.' },
  ECE:   { color:'#B45309', bg:'#FFFBEB', icon:'📡', full:'Electronics and Communication Engineering', deg:'B.E.' },
  EEE:   { color:'#B91C1C', bg:'#FEF2F2', icon:'⚡', full:'Electrical and Electronics Engineering',   deg:'B.E.' },
  MECH:  { color:'#6D28D9', bg:'#F5F3FF', icon:'⚙️', full:'Mechanical Engineering',                    deg:'B.E.' },
  CIVIL: { color:'#0E7490', bg:'#ECFEFF', icon:'🏗️', full:'Civil Engineering',                         deg:'B.E.' },
};
const SEM_ROM  = {1:'I',2:'II',3:'III',4:'IV',5:'V',6:'VI',7:'VII',8:'VIII'};
const SEM_YEAR = {1:'I Year',2:'I Year',3:'II Year',4:'II Year',5:'III Year',6:'III Year',7:'IV Year',8:'IV Year'};

const TS = {
  HS:  {bg:'#FEF9C3',tx:'#713F12'}, BS:  {bg:'#DBEAFE',tx:'#1E40AF'},
  ES:  {bg:'#D1FAE5',tx:'#065F46'}, PC:  {bg:'#EDE9FE',tx:'#4C1D95'},
  PE:  {bg:'#FCE7F3',tx:'#9D174D'}, OE:  {bg:'#FEE2E2',tx:'#991B1B'},
  EEC: {bg:'#E0F2FE',tx:'#0C4A6E'}, LAB: {bg:'#FFF3CD',tx:'#856404'},
  FREE:{bg:'#F3F4F6',tx:'#9CA3AF'},
};

// ══════════════════════════════════════════════════════════════════════════════
// AUTO-GENERATOR  — L lectures + T tutorials distributed across 6 days

// ══════════════════════════════════════════════════════════════════════════════
// AUTO-GENERATOR  — L lectures + T tutorials distributed across 6 days
//                   Labs as double-consecutive afternoon periods
// ══════════════════════════════════════════════════════════════════════════════
function autoGenerate(subjects, facMap) {
  const grid = {};
  DAYS.forEach(d => { 
    grid[d] = {}; 
    PERIOD_IDS.forEach(p => { grid[d][p] = null; }); 
  });

  // Normalize subjects — handle both backend and frontend field names
  const normalized = subjects.map(s => ({
    code:  s.subjectCode   || s.code    || '',
    ac:    s.acronym       || s.ac      || '',
    title: s.title         || '',
    type:  s.subjectType   || s.type    || 'PC',
    L:     s.lectureHours  ?? s.L       ?? 0,
    T:     s.tutorialHours ?? s.T       ?? 0,
    P:     s.practicalHours?? s.P       ?? 0,
    cr:    s.credits       ?? s.cr      ?? 3,
    lab:   s.isLab         ?? s.lab     ?? false,
  }));

  const labList    = normalized.filter(s => s.lab);
  const theoryList = normalized.filter(s => !s.lab);

  // Place labs in double consecutive afternoon periods
  const labPairs = [
    {day:'Tue',p:[5,6]},{day:'Wed',p:[5,6]},
    {day:'Thu',p:[5,6]},{day:'Fri',p:[5,6]},
    {day:'Sat',p:[1,2]},{day:'Sat',p:[3,4]},
    {day:'Tue',p:[7,8]},{day:'Wed',p:[7,8]},
    {day:'Thu',p:[7,8]},{day:'Fri',p:[7,8]},
  ];
  let lpIdx = 0;
  for (const s of labList) {
    while (lpIdx < labPairs.length) {
      const {day,p} = labPairs[lpIdx++];
      if (!grid[day][p[0]] && !grid[day][p[1]]) {
        const fac = facMap[s.code] || '';
        grid[day][p[0]] = {...s, faculty:fac, labStart:true};
        grid[day][p[1]] = {...s, faculty:fac, labCont:true};
        break;
      }
    }
  }

  // Build theory pool: L lectures + T tutorials
  const pool = [];
  for (const s of theoryList) {
    for (let i=0; i<s.L; i++) 
      pool.push({...s, isTut:false, faculty:facMap[s.code]||''});
    for (let i=0; i<s.T; i++) 
      pool.push({...s, isTut:true,  faculty:facMap[s.code]||''});
  }
  pool.sort((a,b) => a.code.localeCompare(b.code));

  // Fill slots: spread same subject across different days
  const slotOrder = [1,2,3,4,7,8,5,6];
  let idx = 0;
  const usedToday = {};
  DAYS.forEach(d => { usedToday[d] = new Set(); });

  for (const day of DAYS) {
    for (const p of slotOrder) {
      if (grid[day][p] !== null) continue;
      if (idx >= pool.length) {
        grid[day][p] = {
          code:'FREE', ac:'LIB',
          title:'Library / Activities',
          type:'FREE', faculty:''
        };
        continue;
      }
      let pick = -1;
      for (let k=idx; k<pool.length; k++) {
        if (!usedToday[day].has(pool[k].code)) { pick=k; break; }
      }
      if (pick === -1) {
        grid[day][p] = {
          code:'FREE', ac:'LIB',
          title:'Library / Activities',
          type:'FREE', faculty:''
        };
        continue;
      }
      [pool[idx], pool[pick]] = [pool[pick], pool[idx]];
      usedToday[day].add(pool[idx].code);
      grid[day][p] = pool[idx++];
    }
  }
  return grid;
}

// ══════════════════════════════════════════════════════════════════════════════
// COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
export default function TimetablePage() {
  const role     = localStorage.getItem('edusphere_role')       || 'HOD';
  const userDept = localStorage.getItem('edusphere_department') || 'IT';
  const canManage   = ['SUPER_ADMIN','PRINCIPAL','HOD'].includes(role);
  const isSuperView = ['SUPER_ADMIN','PRINCIPAL'].includes(role);
  
  // Backend-fetched departments
  const [departments, setDepartments] = useState([]);
  const [deptMeta, setDeptMeta] = useState(getDefaultDeptMetadata());
  
  const DEPTS = departments.length > 0
    ? departments.map(d => d.code || d.name)
    : Object.keys(getDefaultDeptMetadata());
    
  const visDepts    = isSuperView ? DEPTS : (userDept ? [userDept] : Object.keys(deptMeta));

  const [dept,    setDept]    = useState(visDepts[0]||'IT');
  const [sem,     setSem]     = useState(1);
  const [section, setSection] = useState('A');
  const [store,   setStore]   = useState({});   // {key:{grid,published,facMap,at}}
  const [curriculumData, setCurriculumData] = useState([]);
  const [currLoading,    setCurrLoading]    = useState(false);
  const [currError,      setCurrError]      = useState('');
  const [availSemsList,  setAvailSemsList]  = useState([]);
  const [users,   setUsers]   = useState([]);
  const [msg,     setMsg]     = useState({ok:null,text:''});
  const [showMod, setShowMod] = useState(false);
  const [inputs,  setInputs]  = useState([]);   // [{...subj,faculty}]
  const [loading, setLoading] = useState(false);
  const [editT,   setEditT]   = useState(null);
  const [editF,   setEditF]   = useState({});
  const printRef = useRef();

  // Fetch departments from backend
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const deptsRes = await getAllDepartments();
        if (deptsRes && deptsRes.length > 0) {
          setDepartments(deptsRes);
          // Build metadata
          const meta = {};
          const colors = ['#1D4ED8', '#047857', '#B45309', '#B91C1C', '#6D28D9', '#0E7490'];
          deptsRes.forEach((d, idx) => {
            meta[d.code || d.name] = {
              color: d.color || colors[idx % colors.length],
              bg: d.bg || '#EFF6FF',
              icon: d.icon || '🏢',
              full: d.name || d.full || d.code,
              deg: d.degree || 'B.E.'
            };
          });
          setDeptMeta(meta);
        }
      } catch (err) {
        console.error('Error fetching departments:', err);
      }
    };
    fetchMetadata();
  }, []);

  const KEY   = `${dept}-${sem}-${section}`;
  const entry = store[KEY]||null;
  const grid  = entry?.grid||null;
  const isPub = entry?.published||false;
  const meta  = deptMeta[dept]||deptMeta.IT||getDefaultDeptMetadata().IT;
  const dFac = users.filter(u =>
    ['FACULTY','HOD','CLASS_TUTOR'].includes(u.role) &&
    (!u.department || 
     u.department === dept || 
     u.department?.toUpperCase() === dept?.toUpperCase())
  );

  const facultyOptions = dFac.length > 0 
    ? dFac 
    : users.filter(u => 
        ['FACULTY','HOD','CLASS_TUTOR'].includes(u.role)
      );

  useEffect(() => {
    loadTimetableFromBackend();
    loadFaculty();
    loadAvailableSems();
  }, [dept, sem, section]);

  useEffect(() => {
    loadCurriculum();
  }, [dept, sem]);

  // Load curriculum from timetable-service backend
  const loadCurriculum = async () => {
    setCurrLoading(true);
    setCurrError('');
    setCurriculumData([]);
    try {
      const response = await axiosInstance.get(
        `/api/timetable/curriculum/${dept}/${sem}`
      );
      const data = Array.isArray(response.data) 
        ? response.data 
        : [];
      if (data.length > 0) {
        setCurriculumData(data);
      } else {
        setCurriculumData([]);
        setCurrError(
          `No curriculum uploaded for ${dept} Semester ${sem}. ` +
          `HOD must go to Courses & Curriculum page and ` +
          `create the curriculum first.`
        );
      }
    } catch (e) {
      setCurriculumData([]);
      setCurrError(
        `Failed to load curriculum. ` +
        `Check that timetable-service is running on port 8085.`
      );
    } finally {
      setCurrLoading(false);
    }
  };

  // Load available semesters for current dept
  const loadAvailableSems = async () => {
    try {
      const sems = await getAvailableSemesters(dept);
      setAvailSemsList(sems);
    } catch {
      setAvailSemsList([]);
    }
  };

  // Load timetable from backend
  const loadTimetableFromBackend = async () => {
    try {
      const data = await getTimetable(dept, sem, section);
      if (data?.exists && data?.gridJson) {
        const grid   = JSON.parse(data.gridJson);
        const facMap = data.facultyMapJson
          ? JSON.parse(data.facultyMapJson) : {};
        const newStore = {
          ...store,
          [KEY]: {
            grid,
            published:  data.published,
            facMap,
            at:         data.generatedAt,
            generatedBy:data.generatedBy,
          }
        };
        setStore(newStore);
      }
    } catch (e) {
      console.warn('Could not load timetable from backend:', e);
    }
  };

  // Load faculty for current dept
  const loadFaculty = async () => {
    try {
      const res = await axiosInstance.get(
        '/api/auth/users',
        { timeout: 5000 }
      );
      const all = Array.isArray(res.data) ? res.data
        : Array.isArray(res.data?.content) 
          ? res.data.content : [];
      const faculty = all.filter(u =>
        ['FACULTY','HOD','CLASS_TUTOR'].includes(u.role)
      );
      setUsers(faculty.length > 0 ? faculty : all);
    } catch (e) {
      console.warn('Faculty load failed, continuing without dropdown:', e.message);
      // Don't crash — user can type faculty name manually
      setUsers([]);
    }
  };

  const save = s => { setStore(s); localStorage.setItem('edu_tt_v4',JSON.stringify(s)); };
  const flash = (ok,text) => { setMsg({ok,text}); setTimeout(()=>setMsg({ok:null,text:''}),4000); };

  const openMod = () => {
    if (currLoading) {
      flash(false, 'Still loading curriculum, please wait...');
      return;
    }
    if (!curriculumData || curriculumData.length === 0) {
      flash(false,
        `No curriculum found for ${dept} Semester ${sem}. ` +
        `Please go to Courses & Curriculum page and ` +
        `create the semester curriculum first. ` +
        `Then come back here to generate the timetable.`
      );
      return;
    }
    const prev = entry?.facMap || {};
    setInputs(curriculumData.map(s => ({
      code:    s.subjectCode    || s.code    || '',
      ac:      s.acronym        || s.ac      || '',
      title:   s.title          || '',
      type:    s.subjectType    || s.type    || 'PC',
      L:       s.lectureHours   ?? s.L       ?? 0,
      T:       s.tutorialHours  ?? s.T       ?? 0,
      P:       s.practicalHours ?? s.P       ?? 0,
      cr:      s.credits        ?? s.cr      ?? 3,
      lab:     s.isLab          ?? s.lab     ?? false,
      faculty: prev[s.subjectCode || s.code] || '',
    })));
    setShowMod(true);
  };

  const generate = async () => {
    setShowMod(false); setLoading(true);
    await new Promise(r=>setTimeout(r,1300));
    const fm={};
    inputs.forEach(s=>{if(s.faculty) fm[s.code]=s.faculty;});
    const newGrid = autoGenerate(curriculumData,fm);
    save({...store,[KEY]:{grid:newGrid,published:false,facMap:fm,at:new Date().toISOString()}});
    
    try {
      await saveTimetable({
        department:     dept,
        semester:       sem,
        section:        section,
        gridJson:       JSON.stringify(newGrid),
        facultyMapJson: JSON.stringify(fm),
        generatedBy:    localStorage.getItem('edusphere_name') || '',
      });
    } catch (e) {
      console.warn('Backend save failed, using localStorage:', e);
    }

    setLoading(false);
    flash(true,`✅ Timetable generated — ${dept} Sem ${sem} Sec ${section}`);
  };

  const publish = async () => {
    try {
      await publishTimetable(dept, sem, section);
    } catch (e) {
      console.warn('Backend publish failed:', e);
    }
    save({...store,[KEY]:{...entry,published:true}});
    flash(true,'🚀 Published! Faculty and students notified.');
  };

  const openEdit = (day,pid) => {
    if (!canManage||isPub) return;
    const c=grid?.[day]?.[pid]; if(!c) return;
    setEditT({day,pid});
    setEditF({code:c.code||'',ac:c.ac||'',title:c.title||'',type:c.type||'PC',faculty:c.faculty||''});
  };
  const saveEdit = () => {
    const {day,pid}=editT;
    const updated={...grid,[day]:{...grid[day],[pid]:{...editF}}};
    save({...store,[KEY]:{...entry,grid:updated}});
    setEditT(null); flash(true,'✏️ Period updated');
  };

  const doPrint = () => {
    const html=printRef.current?.innerHTML; if(!html) return;
    const w=window.open('','_blank');
    w.document.write(`<!DOCTYPE html><html><head>
    <title>Timetable – ${dept} Sem ${sem} Sec ${section}</title>
    <style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{font-family:Arial,sans-serif;font-size:9pt;padding:10mm}
      h2{text-align:center;font-size:13pt;margin-bottom:2px}
      h3{text-align:center;font-size:10pt;font-weight:normal;margin-bottom:8px}
      table{width:100%;border-collapse:collapse;margin-bottom:12px}
      th,td{border:1px solid #333;padding:4px 5px;vertical-align:middle}
      th{background:#ddd;font-weight:bold;text-align:center;font-size:8pt}
      .brk{background:#bbb;writing-mode:vertical-rl;text-orientation:mixed;
           transform:rotate(180deg);font-size:7pt;white-space:nowrap;width:20px}
      .ac{font-weight:bold;font-size:10pt}
      .tt{font-size:7pt;color:#444}
      .fac{font-size:7pt;color:#666}
      .free{color:#aaa;font-size:8pt}
      .lab-bg{background:#fffacd}
      .sig{display:flex;justify-content:space-around;margin-top:18px}
      .sig-item{text-align:center;width:30%}
      .sig-line{border-top:1px solid #333;padding-top:3px;margin-top:30px;font-size:9pt}
      @media print{@page{size:A3 landscape;margin:8mm}}
    </style></head><body>${html}</body></html>`);
    w.document.close();
    setTimeout(()=>{w.focus();w.print();},250);
  };

  const cellBg = c => {
    if (!c||c.code==='FREE') return {bg:'#F9FAFB',tx:'#9CA3AF'};
    if (c.lab||c.labStart||c.labCont) return {bg:TS.LAB.bg,tx:TS.LAB.tx};
    if (c.isTut) return {bg:'#FFF9C4',tx:'#713F12'};
    const t=TS[c.type]||TS.PC; return {bg:t.bg,tx:t.tx};
  };

  const B=(bg,fg='#fff',bdr='none',x={})=>({
    padding:'8px 16px',borderRadius:'8px',border:bdr,cursor:'pointer',
    backgroundColor:bg,color:fg,fontWeight:700,fontSize:'13px',
    display:'inline-flex',alignItems:'center',gap:'6px',transition:'all 0.15s',...x
  });

  return (
    <div style={{width:'100%',fontFamily:"'Segoe UI',Arial,sans-serif"}}>
      <style>{`
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes fi{from{opacity:0;transform:translateY(-7px)}to{opacity:1;transform:translateY(0)}}
        .au-cell{transition:filter 0.12s;cursor:default}
        .au-cell.editable:hover{filter:brightness(0.9);cursor:pointer}
        .dep-btn:hover{opacity:0.82}
        select:focus,input:focus{outline:2px solid #3B82F6;outline-offset:1px;background:#fff!important}
      `}</style>

      {/* PAGE HEADER */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',
        marginBottom:'20px',flexWrap:'wrap',gap:'12px'}}>
        <div>
          <h1 style={{color:'#0F2744',fontWeight:800,fontSize:'22px',margin:0,
            display:'flex',alignItems:'center',gap:'10px'}}>
            🗓️ Timetable Module
            {isPub && <span style={{fontSize:'12px',fontWeight:700,backgroundColor:'#D1FAE5',
              color:'#065F46',padding:'3px 10px',borderRadius:'20px'}}>✅ PUBLISHED</span>}
          </h1>
          <p style={{color:'#6B7280',fontSize:'12px',margin:'4px 0 0'}}>
            Anna University Autonomous · {dept} · Semester {sem} · Section {section}
          </p>
        </div>
        <div style={{display:'flex',gap:'8px',flexWrap:'wrap'}}>
          {grid && <button onClick={doPrint} style={B('#F3F4F6','#374151','1px solid #E5E7EB')}>🖨️ Print / PDF</button>}
          {grid&&!isPub&&canManage && <button onClick={publish} style={B('#059669')}>🚀 Publish</button>}
          {canManage && (
            <button onClick={openMod} disabled={loading} style={B(loading?'#93C5FD':meta.color)}>
              {loading
                ? <><span style={{width:'13px',height:'13px',border:'2px solid rgba(255,255,255,0.3)',
                    borderTopColor:'#fff',borderRadius:'50%',animation:'spin 0.7s linear infinite',
                    display:'inline-block'}}/> Generating…</>
                : grid ? '🔄 Regenerate' : '⚡ Generate Timetable'}
            </button>
          )}
        </div>
      </div>

      {/* ALERT */}
      {msg.text && (
        <div style={{animation:'fi 0.3s',backgroundColor:msg.ok?'#F0FDF4':'#FEF2F2',
          border:`1px solid ${msg.ok?'#86EFAC':'#FECACA'}`,color:msg.ok?'#15803D':'#DC2626',
          borderRadius:'10px',padding:'10px 16px',marginBottom:'16px',fontSize:'13px',fontWeight:600}}>
          {msg.text}
        </div>
      )}

      {/* DEPT TABS */}
      <div style={{display:'flex',gap:'7px',flexWrap:'wrap',marginBottom:'16px'}}>
        {visDepts.map(d=>{
          const dm=deptMeta[d],isA=dept===d;
          return <button key={d} className="dep-btn" onClick={()=>setDept(d)}
            style={{padding:'8px 16px',borderRadius:'10px',cursor:'pointer',border:'2px solid',
              borderColor:isA?dm.color:'#E5E7EB',backgroundColor:isA?dm.color:'#fff',
              color:isA?'#fff':'#374151',fontWeight:700,fontSize:'13px',transition:'all 0.18s',
              boxShadow:isA?`0 3px 12px ${dm.color}45`:'none',
              display:'flex',alignItems:'center',gap:'6px'}}>
            {dm.icon} {d}
          </button>;
        })}
      </div>

      {/* SEM + SECTION */}
      <div style={{display:'flex',gap:'24px',alignItems:'center',flexWrap:'wrap',marginBottom:'20px'}}>
        <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
          <span style={{fontSize:'11px',fontWeight:700,color:'#9CA3AF',letterSpacing:'0.5px'}}>SEMESTER</span>
          <div style={{display:'flex',gap:'5px'}}>
            {[1,2,3,4,5,6,7,8].map(s=>{
              const has = availSemsList.includes(s);
              const hasTT=!!store[`${dept}-${s}-${section}`];
              const pubTT=store[`${dept}-${s}-${section}`]?.published;
              return <button key={s} onClick={()=>has&&setSem(s)} title={has?`Sem ${s}`:'No curriculum'}
                style={{width:'36px',height:'36px',borderRadius:'8px',fontWeight:800,fontSize:'13px',
                  border:'2px solid',cursor:has?'pointer':'not-allowed',opacity:has?1:0.3,
                  position:'relative',transition:'all 0.18s',
                  borderColor:sem===s?meta.color:hasTT?'#6EE7B7':'#E5E7EB',
                  backgroundColor:sem===s?meta.color:hasTT?'#ECFDF5':'#F9FAFB',
                  color:sem===s?'#fff':hasTT?'#065F46':'#9CA3AF'}}>
                {s}
                {pubTT && <span style={{position:'absolute',top:'-3px',right:'-3px',width:'9px',
                  height:'9px',borderRadius:'50%',backgroundColor:'#10B981',border:'2px solid #fff'}}/>}
              </button>;
            })}
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
          <span style={{fontSize:'11px',fontWeight:700,color:'#9CA3AF',letterSpacing:'0.5px'}}>SECTION</span>
          <div style={{display:'flex',gap:'5px'}}>
            {SECTIONS.map(sc=>(
              <button key={sc} onClick={()=>setSection(sc)}
                style={{width:'36px',height:'36px',borderRadius:'8px',fontWeight:800,fontSize:'14px',
                  border:'2px solid',cursor:'pointer',transition:'all 0.18s',
                  borderColor:section===sc?meta.color:'#E5E7EB',
                  backgroundColor:section===sc?meta.color:'#F9FAFB',
                  color:section===sc?'#fff':'#374151'}}>{sc}</button>
            ))}
          </div>
        </div>
        <div style={{marginLeft:'auto',fontSize:'11px',color:'#6B7280',display:'flex',gap:'14px'}}>
          <span>🟩 Published</span><span>🟦 Generated</span><span>⬜ Empty</span>
        </div>
      </div>

      {/* EMPTY STATE */}
      {currLoading && (
        <div style={{backgroundColor:'#EFF6FF',border:'1px solid #BFDBFE',
          borderRadius:'10px',padding:'12px 16px',marginBottom:'14px',
          fontSize:'13px',color:'#1E40AF',display:'flex',alignItems:'center',gap:'8px'}}>
          <span style={{width:'14px',height:'14px',border:'2px solid #93C5FD',
            borderTopColor:'#1D4ED8',borderRadius:'50%',
            animation:'spin 0.7s linear infinite',display:'inline-block'}}/>
          Loading curriculum from backend…
        </div>
      )}
      {currError && !currLoading && (
        <div style={{backgroundColor:'#FEF2F2',border:'1px solid #FECACA',
          borderRadius:'10px',padding:'12px 16px',marginBottom:'14px',
          fontSize:'13px',color:'#DC2626'}}>
          ⚠️ {currError}
        </div>
      )}

      {!grid&&!loading&&(
        <div style={{backgroundColor:'#fff',border:'1px solid #E5E7EB',borderRadius:'14px',
          padding:'72px 40px',textAlign:'center',boxShadow:'0 1px 6px rgba(0,0,0,0.05)'}}>
          <div style={{fontSize:'56px',marginBottom:'16px'}}>🗓️</div>
          <h3 style={{color:'#1F2937',fontWeight:700,margin:'0 0 8px',fontSize:'18px'}}>
            No timetable — {dept} · Sem {sem} · Sec {section}
          </h3>
          <p style={{color:'#9CA3AF',fontSize:'13px',margin:'0 0 28px',lineHeight:1.7}}>
            {curriculumData.length === 0
              ? `No curriculum for ${dept} Semester ${sem}. \n HOD must first go to Courses & Curriculum page \n and submit the approved syllabus for this semester.`
              : canManage
              ? 'Click "Generate Timetable", assign faculty to subjects, then the system\nauto-distributes periods based on L·T·P·C from the curriculum.'
              : 'The HOD has not generated this semester\'s timetable yet.'}
          </p>
          {canManage&&curriculumData.length>0&&(
            <button onClick={openMod} style={B(meta.color,'#fff','none',{fontSize:'14px',padding:'12px 28px'})}>
              ⚡ Generate Timetable
            </button>
          )}
        </div>
      )}

      {/* LOADER */}
      {loading&&(
        <div style={{backgroundColor:'#fff',border:'1px solid #E5E7EB',borderRadius:'14px',
          padding:'72px 40px',textAlign:'center'}}>
          <div style={{width:'52px',height:'52px',border:`4px solid #E5E7EB`,borderTopColor:meta.color,
            borderRadius:'50%',animation:'spin 0.8s linear infinite',margin:'0 auto 20px'}}/>
          <h3 style={{color:'#374151',fontWeight:700,margin:'0 0 8px'}}>Generating Timetable…</h3>
          <p style={{color:'#9CA3AF',fontSize:'13px',margin:0}}>
            Applying L·T·P·C constraints · Distributing periods · Placing labs in double slots
          </p>
        </div>
      )}

      {/* TIMETABLE GRID */}
      {grid&&!loading&&(
        <div>
          {!isPub&&canManage&&(
            <div style={{backgroundColor:'#FFFBEB',border:'1px solid #FDE68A',borderRadius:'10px',
              padding:'10px 16px',marginBottom:'14px',fontSize:'13px',color:'#92400E'}}>
              ⚠️ <strong>Draft</strong> — Click <strong>Publish</strong> to share with faculty & students.
              <span style={{marginLeft:'8px',color:'#B45309'}}>Click any cell to edit a period.</span>
            </div>
          )}

          <div ref={printRef} style={{fontFamily:'Arial,sans-serif'}}>
            {/* ... simplified table logic for compactness ... */}
            <div style={{textAlign:'center',marginBottom:'10px'}}>
              <div style={{fontWeight:900,fontSize:'15px',color:'#0F2744',letterSpacing:'0.4px'}}>{meta.full.toUpperCase()} DEPARTMENT</div>
              <div style={{fontSize:'12px',color:'#374151'}}>{meta.deg} {dept} — {SEM_ROM[sem]} Semester — Section {section}</div>
            </div>

            <table style={{width:'100%',borderCollapse:'collapse',marginBottom:'20px'}}>
              <thead>
                <tr style={{backgroundColor:'#F3F4F6'}}>
                  <th style={{border:'1px solid #D1D5DB',padding:'8px'}}>Day</th>
                  {PERIOD_IDS.map(p=><th key={p} style={{border:'1px solid #D1D5DB',padding:'8px'}}>{p}</th>)}
                </tr>
              </thead>
              <tbody>
                {DAYS.map(day=>(
                  <tr key={day}>
                    <td style={{border:'1px solid #D1D5DB',padding:'8px',fontWeight:700,textAlign:'center'}}>{day}</td>
                    {PERIOD_IDS.map(p=>{
                      const c=grid[day]?.[p];
                      const {bg,tx}=cellBg(c);
                      return (
                        <td key={p} onClick={()=>openEdit(day,p)} style={{border:'1px solid #D1D5DB',padding:'6px',backgroundColor:bg,color:tx,textAlign:'center',cursor:canManage?'pointer':'default'}}>
                          {c?(c.code==='FREE'?'LIB':c.ac):'—'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Theory Subjects */}
            <div style={{fontWeight:800,fontSize:'13px',color:'#374151',margin:'20px 0 10px',borderBottom:'2px solid #E5E7EB',paddingBottom:'5px'}}>
              I. THEORY SUBJECTS
            </div>
            <table style={{width:'100%',borderCollapse:'collapse',marginBottom:'20px'}}>
              <thead>
                <tr style={{backgroundColor:'#F9FAFB'}}>
                  <th style={{border:'1px solid #D1D5DB',padding:'6px',width:'15%'}}>Code</th>
                  <th style={{border:'1px solid #D1D5DB',padding:'6px',textAlign:'left'}}>Subject Name</th>
                  <th style={{border:'1px solid #D1D5DB',padding:'6px',width:'10%'}}>L+T</th>
                  <th style={{border:'1px solid #D1D5DB',padding:'6px',width:'8%'}}>P</th>
                  <th style={{border:'1px solid #D1D5DB',padding:'6px',width:'8%'}}>Credits</th>
                  <th style={{border:'1px solid #D1D5DB',padding:'6px',textAlign:'left'}}>Faculty Handling</th>
                </tr>
              </thead>
              <tbody>
                {curriculumData.filter(s => !s.isLab && !s.lab).map((s) => (
                  <tr key={s.subjectCode || s.code}>
                    <td style={{border:'1px solid #D1D5DB',padding:'6px',textAlign:'center',fontWeight:700}}>{s.subjectCode || s.code}</td>
                    <td style={{border:'1px solid #D1D5DB',padding:'6px'}}>{s.title}</td>
                    <td style={{border:'1px solid #D1D5DB',padding:'6px',textAlign:'center'}}>
                      {(s.lectureHours??s.L??0) + (s.tutorialHours??s.T??0)}
                    </td>
                    <td style={{border:'1px solid #D1D5DB',padding:'6px',textAlign:'center'}}>{s.practicalHours??s.P??0}</td>
                    <td style={{border:'1px solid #D1D5DB',padding:'6px',textAlign:'center'}}>{s.credits??s.cr??3}</td>
                    <td style={{border:'1px solid #D1D5DB',padding:'6px'}}>{(entry?.facMap||{})[s.subjectCode||s.code] || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Labs & Practical */}
            <div style={{fontWeight:800,fontSize:'13px',color:'#374151',margin:'20px 0 10px',borderBottom:'2px solid #E5E7EB',paddingBottom:'5px'}}>
              II. LABORATORY / PRACTICALS
            </div>
            <table style={{width:'100%',borderCollapse:'collapse',marginBottom:'20px'}}>
              <thead>
                <tr style={{backgroundColor:'#F9FAFB'}}>
                  <th style={{border:'1px solid #D1D5DB',padding:'6px',width:'15%'}}>Code</th>
                  <th style={{border:'1px solid #D1D5DB',padding:'6px',textAlign:'left'}}>Laboratory Name</th>
                  <th style={{border:'1px solid #D1D5DB',padding:'6px',width:'10%'}}>P</th>
                  <th style={{border:'1px solid #D1D5DB',padding:'6px',width:'8%'}}>Credits</th>
                  <th style={{border:'1px solid #D1D5DB',padding:'6px',textAlign:'left'}}>Faculty Handling</th>
                </tr>
              </thead>
              <tbody>
                {curriculumData.filter(s => s.isLab || s.lab).map((s) => (
                  <tr key={s.subjectCode || s.code}>
                    <td style={{border:'1px solid #D1D5DB',padding:'6px',textAlign:'center',fontWeight:700}}>{s.subjectCode || s.code}</td>
                    <td style={{border:'1px solid #D1D5DB',padding:'6px'}}>{s.title}</td>
                    <td style={{border:'1px solid #D1D5DB',padding:'6px',textAlign:'center'}}>{s.practicalHours??s.P??0}</td>
                    <td style={{border:'1px solid #D1D5DB',padding:'6px',textAlign:'center'}}>{s.credits??s.cr??1.5}</td>
                    <td style={{border:'1px solid #D1D5DB',padding:'6px'}}>{(entry?.facMap||{})[s.subjectCode||s.code] || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* HOD INPUT MODAL */}
      {showMod&&(
        <div style={{position:'fixed',inset:0,backgroundColor:'rgba(0,0,0,0.6)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:2000,backdropFilter:'blur(3px)'}}>
          <div style={{backgroundColor:'#fff',borderRadius:'16px',width:'600px',padding:'24px',boxShadow:'0 24px 60px rgba(0,0,0,0.3)'}}>
             <h2 style={{color:'#0F2744',margin:'0 0 5px'}}>⚡ Generate Timetable</h2>
             <div style={{backgroundColor:'#F3F4F6',padding:'10px 14px',borderRadius:'8px',marginBottom:'16px',display:'flex',gap:'20px',fontSize:'12px',color:'#4B5563'}}>
               <span>📚 <strong>{curriculumData.length}</strong> Subjects</span>
               <span>⏳ <strong>{inputs.reduce((a,s)=>a+(Number(s.lectureHours??s.L??0))+(Number(s.tutorialHours??s.T??0)),0)}</strong> hrs lecture/wk</span>
               <span>🧪 <strong>{inputs.filter(s=>s.isLab||s.lab).length}</strong> Labs</span>
             </div>

             <div style={{maxHeight:'400px',overflowY:'auto',marginBottom:'20px'}}>
               {inputs.map((s,i)=>(
                 <div key={s.code} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 0',borderBottom:'1px solid #F3F4F6'}}>
                   <div style={{fontSize:'13px'}}><strong>{s.code}</strong> {s.title}</div>
                   {facultyOptions.length > 0 ? (
                     <select style={{width:'200px',padding:'6px',borderRadius:'6px',border:'1px solid #E5E7EB',fontSize:'12px'}} 
                            value={s.faculty}
                            onChange={e=>setInputs(p=>p.map((x,j)=>j===i?{...x,faculty:e.target.value}:x))}>
                       <option value="">— Select —</option>
                       {facultyOptions.map(f=>(
                         <option key={f.id} value={f.name || f.fullName || f.username || f.email}>
                           {f.name || f.fullName || f.username || f.email}
                         </option>
                       ))}
                     </select>
                   ) : (
                     <input style={{width:'150px',padding:'6px',borderRadius:'6px',border:'1px solid #E5E7EB'}} 
                            placeholder="Faculty Name" value={s.faculty}
                            onChange={e=>setInputs(p=>p.map((x,j)=>j===i?{...x,faculty:e.target.value}:x))}/>
                   )}
                 </div>
               ))}
             </div>
             <div style={{display:'flex',justifyContent:'flex-end',gap:'10px'}}>
               <button onClick={()=>setShowMod(false)} style={B('#F3F4F6','#374151','1px solid #E5E7EB')}>Cancel</button>
               <button onClick={generate} style={B(meta.color)}>Generate</button>
             </div>
          </div>
        </div>
      )}

       {/* EDIT CELL MODAL */}
       {editT&&(
         <div style={{position:'fixed',inset:0,backgroundColor:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:2000}}>
            <div style={{backgroundColor:'#fff',padding:'24px',borderRadius:'16px',width:'440px'}}>
              <h3 style={{margin:'0 0 16px',color:'#0F2744'}}>Edit Period</h3>
              
              <div style={{marginBottom:'16px'}}>
                <span style={{fontSize:'10px',fontWeight:700,color:'#9CA3AF',display:'block',marginBottom:'5px'}}>QUICK FILL SUBJECT</span>
                <div style={{display:'flex',gap:'6px',flexWrap:'wrap'}}>
                  {curriculumData.map(s => (
                    <button key={s.subjectCode||s.code} 
                      onClick={() => setEditF({
                        code:  s.subjectCode   || s.code,
                        ac:    s.acronym       || s.ac,
                        title: s.title,
                        type:  s.subjectType   || s.type,
                        faculty: (entry?.facMap||{})[s.subjectCode||s.code] || ''
                      })}
                      style={{padding:'4px 8px',fontSize:'11px',borderRadius:'4px',border:'1px solid #E5E7EB',backgroundColor:'#F9FAFB',cursor:'pointer'}}>
                      {s.acronym || s.ac}
                    </button>
                  ))}
                  <button onClick={() => setEditF({code:'FREE', ac:'LIB', title:'Library', type:'FREE', faculty:''})}
                    style={{padding:'4px 8px',fontSize:'11px',borderRadius:'4px',border:'1px solid #E5E7EB',backgroundColor:'#F9FAFB',cursor:'pointer'}}>LIB</button>
                </div>
              </div>

              <div style={{display:'flex',gap:'8px',marginBottom:'10px'}}>
                <input style={{flex:1,padding:'8px',borderRadius:'6px',border:'1px solid #E5E7EB'}} value={editF.ac} onChange={e=>setEditF({...editF,ac:e.target.value})} placeholder="Acronym"/>
                <input style={{flex:1,padding:'8px',borderRadius:'6px',border:'1px solid #E5E7EB'}} value={editF.code} onChange={e=>setEditF({...editF,code:e.target.value})} placeholder="Code"/>
              </div>
              <input style={{width:'100%',padding:'8px',marginBottom:'10px',borderRadius:'6px',border:'1px solid #E5E7EB'}} value={editF.title} onChange={e=>setEditF({...editF,title:e.target.value})} placeholder="Subject Title"/>
              <input style={{width:'100%',padding:'8px',marginBottom:'16px',borderRadius:'6px',border:'1px solid #E5E7EB'}} value={editF.faculty} onChange={e=>setEditF({...editF,faculty:e.target.value})} placeholder="Faculty"/>
              
              <div style={{display:'flex',justifyContent:'flex-end',gap:'10px'}}>
                <button onClick={()=>setEditT(null)} style={B('#F3F4F6','#374151','none')}>Cancel</button>
                <button onClick={saveEdit} style={B(meta.color)}>Save Changes</button>
              </div>
            </div>
         </div>
       )}
    </div>
  );
}
