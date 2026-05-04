// CoursePage component
import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { getAllDepartments, getDefaultDeptMetadata, getSemesters } from '../../api/constantsAPI';
import CurriculumWorkflowPanel from './CurriculumWorkflowPanel';
import { isReadOnlyCurriculumRole, canViewAllCurriculum, canWriteCurriculum } from '../../utils/roleUtils';
import { getPublishedCurriculumByDept } from '../../api/timetableAPI';
import { 
  Button, Alert, Dialog, DialogTitle, DialogContent, 
  DialogContentText, DialogActions, TextField, Box, Chip, Typography 
} from '@mui/material';

// ─── Constants ────────────────────────────────────────────────────────────────
const SEM_YEARS = { 1:'1st Year',2:'1st Year',3:'2nd Year',4:'2nd Year',5:'3rd Year',6:'3rd Year',7:'4th Year',8:'4th Year' };

// ─── Main Component ───────────────────────────────────────────────────────────
const CoursePage = () => {
  // ── STEP 1: Read from localStorage ──
  const userRole = localStorage.getItem('edusphere_role') || '';
  const userDept = localStorage.getItem('edusphere_department') || '';
  const userName = localStorage.getItem('edusphere_name') || '';

  const canApprove = ['SUPER_ADMIN','PRINCIPAL'].includes(userRole);
  
  // ── Backend data ──
  const [departments, setDepartments] = useState([]);
  const [deptMeta, setDeptMeta] = useState(getDefaultDeptMetadata());
  const [semesters, setSemesters] = useState([1,2,3,4,5,6,7,8]);

  const depts = departments.length > 0 
    ? departments.map(d => d.code || d.name)
    : Object.keys(deptMeta);

  const visibleDepts = canApprove ? depts : (userDept && userDept !== 'ALL' ? [userDept] : depts);

  // Fetch metadata from backend
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [deptsRes, semsRes] = await Promise.all([
          getAllDepartments(),
          getSemesters()
        ]);
        if (deptsRes && deptsRes.length > 0) {
          setDepartments(deptsRes);
        }
        if (semsRes && semsRes.length > 0) {
          setSemesters(semsRes);
        }
      } catch (err) {
        console.error('Error fetching metadata:', err);
      }
    };
    fetchMetadata();
  }, []);

  // ── Core nav state ──
  const [activeDept, setActiveDept] = useState(visibleDepts[0] || 'IT');
  const [activeSem,  setActiveSem]  = useState(1);

  // ── DB state variables ──
  const [dbSubjects,  setDbSubjects]  = useState([]);
  const [dbLoading,   setDbLoading]   = useState(false);
  const [dbError,     setDbError]     = useState('');
  const [dbSuccess,   setDbSuccess]   = useState('');
  const [editSubj,    setEditSubj]    = useState(null);
  const [showAddSubj, setShowAddSubj] = useState(false);
  const [subjSaving,  setSubjSaving]  = useState(false);

  const blankSubj = {
    code:'', ac:'', title:'', type:'PC',
    L:3, T:0, P:0, cr:3, lab:false
  };
  const [newSubj, setNewSubj] = useState({...blankSubj});

  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [uploadFile,      setUploadFile]      = useState(null);
  const [uploadError,     setUploadError]     = useState('');
  const [uploadSuccess,   setUploadSuccess]   = useState('');
  const [uploadParsed,    setUploadParsed]    = useState([]);
  const [uploadPreview,   setUploadPreview]   = useState(false);

  const [publishDialogOpen, setPublishDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectRemarks, setRejectRemarks] = useState('');
  const [curriculum, setCurriculum] = useState({ status: 'DRAFT', subjects: [] });

  const showSnackbar = (msg) => flashOk(msg);

  const meta = deptMeta[activeDept] || deptMeta.IT;

  // ── TYPE color maps ──
  const TBGC = {
    HS:'#FEF9C3', BS:'#DBEAFE', ES:'#D1FAE5',
    PC:'#EDE9FE', PE:'#FCE7F3', OE:'#FEE2E2',
    EEC:'#E0F2FE', LAB:'#FFF3CD'
  };
  const TTXC = {
    HS:'#713F12', BS:'#1E40AF', ES:'#065F46',
    PC:'#4C1D95', PE:'#9D174D', OE:'#991B1B',
    EEC:'#0C4A6E', LAB:'#856404'
  };

  // ── STEP 2: Dept meta for PDF ──
  const DEPT_FULL = {
    IT:    { full:'Information Technology',           degree:'B.Tech', color:'#1D4ED8' },
    CSE:   { full:'Computer Science and Engineering', degree:'B.E.',   color:'#047857' },
    ECE:   { full:'Electronics and Communication Engineering', degree:'B.E.', color:'#B45309' },
    EEE:   { full:'Electrical and Electronics Engineering',    degree:'B.E.', color:'#B91C1C' },
    MECH:  { full:'Mechanical Engineering',           degree:'B.E.',   color:'#6D28D9' },
    CIVIL: { full:'Civil Engineering',                degree:'B.E.',   color:'#0E7490' },
  };
  const SEM_ROMAN = { 1:'I',2:'II',3:'III',4:'IV',5:'V',6:'VI',7:'VII',8:'VIII' };
  const SEM_YEAR  = { 1:'I Year',2:'I Year',3:'II Year',4:'II Year',5:'III Year',6:'III Year',7:'IV Year',8:'IV Year' };

  // ── Access control for download ──
  const canDownload = (() => {
    try {
      const myRole = userRole || '';
      const myDept = userDept || '';
      const selDept = activeDept || '';
      if (['SUPER_ADMIN','PRINCIPAL'].includes(myRole)) return true;
      if (['HOD','FACULTY','CLASS_TUTOR','STUDENT'].includes(myRole)) {
        return !myDept || myDept.toUpperCase() === selDept.toUpperCase();
      }
      return false;
    } catch {
      return false;
    }
  })();

  const isStudent = userRole === 'STUDENT';
  const isReadOnlyRole = isReadOnlyCurriculumRole();

  // Faculty & Students: load only PUBLISHED curricula for their department
  useEffect(() => {
    if (!isReadOnlyRole) return;
    const dept = userDept && userDept !== 'ALL' ? userDept : activeDept;
    if (!dept) return;
    const loadPublished = async () => {
      setDbLoading(true);
      setDbError('');
      try {
        const data = await getPublishedCurriculumByDept(dept);
        const semGroup = Array.isArray(data)
          ? data.find(g => g.semester === activeSem)
          : null;
        setDbSubjects(semGroup?.subjects || []);
      } catch (e) {
        setDbError('Could not load published curriculum.');
        setDbSubjects([]);
      } finally {
        setDbLoading(false);
      }
    };
    loadPublished();
  }, [isReadOnlyRole, activeDept, activeSem, userDept]);

  // ── fetchCurriculum ──
  const fetchCurriculum = async () => {
    setDbLoading(true);
    setDbError('');
    try {
      const [subjRes, statusRes] = await Promise.all([
        axiosInstance.get(`/api/timetable/curriculum/${activeDept}/${activeSem}`),
        axiosInstance.get(`/api/timetable/curriculum/workflow-status/${activeDept}/${activeSem}`).catch(() => ({ data: { status: 'DRAFT', subjects: [] } }))
      ]);
      const subjData = Array.isArray(subjRes.data) ? subjRes.data : [];
      setDbSubjects(subjData);
      setCurriculum({ ...statusRes.data, subjects: subjData });
    } catch (e) {
      setDbError('Could not load curriculum: ' + (e.response?.data?.message || e.message));
      setDbSubjects([]);
    } finally {
      setDbLoading(false);
    }
  };

  const loadDbCurriculum = fetchCurriculum;

  useEffect(() => {
    fetchCurriculum();
  }, [activeDept, activeSem]);

  // ── CRUD helpers ──
  const flashOk = (msg) => {
    setDbSuccess(msg);
    setTimeout(() => setDbSuccess(''), 3500);
  };

  const toPayload = (s) => ({
    subjectCode:    s.subjectCode    || s.code  || '',
    acronym:        s.acronym        || s.ac    || '',
    title:          s.title          || '',
    subjectType:    s.subjectType    || s.type  || 'PC',
    lectureHours:   Number(s.lectureHours   ?? s.L  ?? 0),
    tutorialHours:  Number(s.tutorialHours  ?? s.T  ?? 0),
    practicalHours: Number(s.practicalHours ?? s.P  ?? 0),
    credits:        Number(s.credits        ?? s.cr ?? 3),
    isLab: Boolean(s.isLab ?? s.lab ??
      (Number(s.practicalHours??s.P??0) > 0 &&
       Number(s.lectureHours??s.L??0) === 0)),
  });

  const persistList = async (list) => {
    setSubjSaving(true);
    setDbError('');
    try {
      await axiosInstance.post(
        `/api/timetable/curriculum/${activeDept}/${activeSem}`,
        list.map(toPayload)
      );
      flashOk('✅ Curriculum saved successfully');
      loadDbCurriculum();
    } catch (e) {
      setDbError('Save failed: ' +
        (e.response?.data?.message || e.message));
    } finally {
      setSubjSaving(false);
    }
  };

  const handleAddSubj = async () => {
    if (!newSubj.code.trim() || !newSubj.title.trim()) {
      setDbError('Subject Code and Title are required.');
      return;
    }
    const updated = [...dbSubjects, newSubj];
    await persistList(updated);
    setShowAddSubj(false);
    setNewSubj({...blankSubj});
  };

  const handleSaveEdit = async () => {
    if (!editSubj) return;
    const origCode = editSubj._origCode;
    const updated = dbSubjects.map(s => {
      const c = s.subjectCode || s.code;
      return c === origCode ? {...s, ...editSubj} : s;
    });
    await persistList(updated);
    setEditSubj(null);
  };

  const handleDeleteOne = async (code) => {
    const updated = dbSubjects.filter(s =>
      (s.subjectCode || s.code) !== code
    );
    await persistList(updated);
  };

  const handleDeleteAll = async () => {
    if (!window.confirm(
      `Delete ALL subjects for ${activeDept} ` +
      `Semester ${activeSem}?\nThis cannot be undone.`
    )) return;
    setSubjSaving(true);
    try {
      await axiosInstance.delete(
        `/api/timetable/curriculum/${activeDept}/${activeSem}`
      );
      setDbSubjects([]);
      flashOk('🗑️ Curriculum deleted');
    } catch (e) {
      setDbError('Delete failed: ' +
        (e.response?.data?.message || e.message));
    } finally {
      setSubjSaving(false);
    }
  };

  const downloadSampleTemplate = () => {
    // Sample rows matching the exact column format
    const sampleData = [
      ['subject_code','acronym','title',
       'subject_type','lecture_hours',
       'tutorial_hours','practical_hours','credits','is_lab'],
      ['HS8151','CE','Communicative English',
       'HS','3','1','0','4','false'],
      ['MA8151','M1','Engineering Mathematics I',
       'BS','3','1','0','4','false'],
      ['PH8151','EP','Engineering Physics',
       'BS','3','0','0','3','false'],
      ['CY8151','EC','Engineering Chemistry',
       'BS','3','0','0','3','false'],
      ['GE8151','PSP','Problem Solving & Python',
       'ES','3','0','0','3','false'],
      ['GE8152','EG','Engineering Graphics',
       'ES','2','0','3','3','false'],
      ['GE8161','PSL','Problem Solving Lab',
       'ES','0','0','3','1.5','true'],
      ['PH8161','EPL','Engineering Physics Lab',
       'BS','0','0','3','1.5','true'],
    ];

    // Convert to CSV
    const csv = sampleData
      .map(row => row.map(cell => {
        const str = String(cell);
        return str.includes(',') ? `"${str}"` : str;
      }).join(','))
      .join('\r\n');

    // Add BOM for Excel UTF-8 compatibility
    const bom = '\uFEFF';
    const blob = new Blob([bom + csv],
      { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href     = url;
    link.download = `EduSphere_Curriculum_Template_${activeDept}_Sem${activeSem}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const parseCSV = (text) => {
    const lines = text
      .replace(/\r\n/g,'\n')
      .replace(/\r/g,'\n')
      .split('\n')
      .filter(l => l.trim());

    if (lines.length < 2) {
      setUploadError('File is empty or has no data rows.');
      return [];
    }

    // Parse header — normalize to lowercase, trim spaces
    const headers = lines[0]
      .split(',')
      .map(h => h.trim()
        .toLowerCase()
        .replace(/[^a-z_]/g,'')
        .replace('subjectcode','subject_code')
        .replace('subjecttype','subject_type')
        .replace('lecturehours','lecture_hours')
        .replace('tutorialhours','tutorial_hours')
        .replace('practicalhours','practical_hours')
        .replace('islab','is_lab')
        .replace('credits','credits')
        .replace('acronym','acronym')
        .replace('title','title')
      );

    const rows = [];
    const errors = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Handle quoted fields
      const cols = [];
      let inQuote = false;
      let cur = '';
      for (const ch of line) {
        if (ch === '"') { inQuote = !inQuote; }
        else if (ch === ',' && !inQuote) {
          cols.push(cur.trim()); cur = '';
        } else { cur += ch; }
      }
      cols.push(cur.trim());

      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx] || '';
      });

      // Validate required fields
      const code  = obj.subject_code || obj.code || '';
      const title = obj.title || '';
      if (!code || !title) {
        errors.push(`Row ${i+1}: Missing subject_code or title`);
        continue;
      }

      // Build subject object matching backend format
      const L  = parseInt(obj.lecture_hours  || obj.l || '0') || 0;
      const T  = parseInt(obj.tutorial_hours || obj.t || '0') || 0;
      const P  = parseInt(obj.practical_hours|| obj.p || '0') || 0;
      const cr = parseFloat(obj.credits      || obj.cr|| '3') || 3;
      const labStr = (obj.is_lab||'').toLowerCase();
      const isLab  = labStr==='true'||labStr==='1'||labStr==='yes'||(P>0&&L===0);

      const validTypes = ['HS','BS','ES','PC','PE','OE','EEC'];
      const rawType = (obj.subject_type||obj.type||'PC').toUpperCase().trim();
      const subjType = validTypes.includes(rawType) ? rawType : 'PC';

      rows.push({
        subjectCode:    code.toUpperCase().trim(),
        acronym:        (obj.acronym||obj.ac||code.slice(-3)).trim(),
        title:          title.trim(),
        subjectType:    subjType,
        lectureHours:   L,
        tutorialHours:  T,
        practicalHours: P,
        credits:        cr,
        isLab:          isLab,
      });
    }

    if (errors.length > 0) {
      setUploadError(
        `⚠️ ${errors.length} row(s) skipped:\n` +
        errors.join('\n')
      );
    }
    return rows;
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploadSuccess('');
    setUploadParsed([]);
    setUploadPreview(false);

    const ext = file.name.split('.').pop().toLowerCase();
    if (!['csv','xlsx','xls'].includes(ext)) {
      setUploadError(
        'Only .csv, .xlsx, .xls files are supported. ' +
        'Please download the sample template and use it.'
      );
      return;
    }

    if (ext === 'csv') {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target.result;
        const parsed = parseCSV(text);
        if (parsed.length > 0) {
          setUploadParsed(parsed);
          setUploadPreview(true);
          setUploadFile(file);
        }
      };
      reader.readAsText(file, 'UTF-8');
    } else {
      // For xlsx/xls
      setUploadError(
        'For Excel files (.xlsx/.xls), please open in ' +
        'Excel → File → Save As → CSV UTF-8 (.csv) → ' +
        'then upload the CSV file. ' +
        'Or download our sample CSV template below.'
      );
    }
  };

  const handleUploadSubmit = async () => {
    if (!uploadParsed || uploadParsed.length === 0) {
      setUploadError('No valid subjects to upload.');
      return;
    }
    await persistList(uploadParsed);
    setShowUploadPanel(false);
    setUploadFile(null);
    setUploadParsed([]);
    setUploadPreview(false);
    setUploadError('');
  };

  // ── STEP 3: Download curriculum as PDF ──
  const downloadCurriculumPDF = () => {
    const subjects = dbSubjects;
    if (!subjects || subjects.length === 0) {
      alert('No curriculum to download for this semester.');
      return;
    }

    const dept    = activeDept;
    const sem     = activeSem;
    const dInfo   = DEPT_FULL[dept] || { full: dept, degree: 'B.E.', color: '#0F2744' };
    const theory  = subjects.filter(s => !s.isLab && !s.lab);
    const labs    = subjects.filter(s =>  s.isLab ||  s.lab);

    const totalCredits = subjects.reduce((a, s) =>
      a + Number(s.credits ?? s.cr ?? 0), 0
    );
    const totalL = theory.reduce((a,s) =>
      a + Number(s.lectureHours  ?? s.L ?? 0), 0);
    const totalT = theory.reduce((a,s) =>
      a + Number(s.tutorialHours ?? s.T ?? 0), 0);
    const totalP = labs.reduce((a,s) =>
      a + Number(s.practicalHours ?? s.P ?? 0), 0);

    const now = new Date().toLocaleDateString('en-IN', {
      day:'2-digit', month:'long', year:'numeric'
    });

    const theoryRows = theory.map((s, i) => {
      const code = s.subjectCode || s.code || '';
      const type = s.subjectType || s.type || '';
      const L    = Number(s.lectureHours   ?? s.L  ?? 0);
      const T    = Number(s.tutorialHours  ?? s.T  ?? 0);
      const P    = Number(s.practicalHours ?? s.P  ?? 0);
      const cr   = Number(s.credits        ?? s.cr ?? 0);
      return `
        <tr>
          <td style="text-align:center">${i + 1}</td>
          <td style="font-family:monospace;font-weight:bold;color:${dInfo.color}">${code}</td>
          <td>${s.title}</td>
          <td style="text-align:center">${type}</td>
          <td style="text-align:center">${L}</td>
          <td style="text-align:center">${T}</td>
          <td style="text-align:center">${P}</td>
          <td style="text-align:center;font-weight:bold">${cr}</td>
        </tr>`;
    }).join('');

    const labRows = labs.map((s, i) => {
      const code = s.subjectCode || s.code || '';
      const P    = Number(s.practicalHours ?? s.P ?? 0);
      const cr   = Number(s.credits ?? s.cr ?? 0);
      return `
        <tr style="background:#FFFBEB">
          <td style="text-align:center">${i + 1}</td>
          <td style="font-family:monospace;font-weight:bold;color:${dInfo.color}">${code}</td>
          <td>${s.title}</td>
          <td style="text-align:center">LAB</td>
          <td style="text-align:center">0</td>
          <td style="text-align:center">0</td>
          <td style="text-align:center">${P}</td>
          <td style="text-align:center;font-weight:bold">${cr}</td>
        </tr>`;
    }).join('');

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Curriculum — ${dept} Sem ${sem}</title>
      <style>
        * { box-sizing:border-box; margin:0; padding:0; }
        body {
          font-family: Arial, sans-serif;
          font-size: 11pt;
          color: #111;
          padding: 20mm 15mm;
          background: #fff;
        }
        .header {
          text-align: center;
          border-bottom: 3px solid ${dInfo.color};
          padding-bottom: 14px;
          margin-bottom: 18px;
        }
        .college-name {
          font-size: 16pt; font-weight: 900;
          color: #0F2744; letter-spacing: 0.5px;
        }
        .college-sub {
          font-size: 9pt; color: #555; margin-top: 2px;
        }
        .dept-name {
          font-size: 13pt; font-weight: 800;
          color: ${dInfo.color}; margin-top: 10px;
        }
        .doc-title {
          font-size: 11pt; font-weight: 700;
          color: #333; margin-top: 4px;
        }
        .info-bar {
          display: flex; justify-content: space-between;
          background: #F8FAFC; border: 1px solid #E5E7EB;
          border-radius: 8px; padding: 10px 16px;
          margin-bottom: 20px; font-size: 10pt;
        }
        .info-item strong { color: #0F2744; }
        .section-label {
          font-size: 11pt; font-weight: 800; color: #0F2744;
          margin: 18px 0 8px; padding-left: 10px;
          border-left: 4px solid ${dInfo.color};
        }
        table {
          width: 100%; border-collapse: collapse;
          margin-bottom: 8px; font-size: 10pt;
        }
        th {
          background: #0F2744; color: #fff;
          padding: 9px 10px; font-size: 9pt;
          font-weight: 700; letter-spacing: 0.3px;
        }
        td {
          padding: 8px 10px; border-bottom: 1px solid #E5E7EB;
          vertical-align: middle;
        }
        tr:nth-child(even) td { background: #F9FAFB; }
        .total-row td {
          background: #0F2744 !important; color: #fff;
          font-weight: 800; font-size: 10pt;
        }
        .summary {
          display: flex; gap: 12px; margin-top: 20px; flex-wrap: wrap;
        }
        .sum-card {
          flex: 1; min-width: 100px; border-radius: 8px;
          padding: 10px 14px; text-align: center;
        }
        .sum-card .val { font-size: 20pt; font-weight: 900; }
        .sum-card .lbl { font-size: 8pt; margin-top: 2px; }
        .footer {
          margin-top: 30px; display: flex;
          justify-content: space-between;
          font-size: 9pt; color: #666;
          border-top: 1px dashed #ccc; padding-top: 10px;
        }
        .sig-section {
          display: flex; justify-content: space-around; margin-top: 40px;
        }
        .sig-item { text-align: center; width: 180px; }
        .sig-line {
          border-top: 1px solid #333; margin-top: 35px;
          padding-top: 4px; font-size: 9pt;
        }
        @media print {
          @page { size: A4 portrait; margin: 15mm 12mm; }
          body { padding: 0; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="college-name">EDUSPHERE UNIVERSITY</div>
        <div class="college-sub">Autonomous Institution · Affiliated to Anna University, Chennai</div>
        <div class="dept-name">Department of ${dInfo.full}</div>
        <div class="doc-title">
          ${dInfo.degree} ${dept} — ${SEM_YEAR[sem]} ${SEM_ROMAN[sem]} Semester
          &nbsp;|&nbsp; Course & Curriculum &nbsp;|&nbsp; Regulation 2021
        </div>
      </div>

      <div class="info-bar">
        <div><strong>Department:</strong> ${dept} — ${dInfo.full}</div>
        <div><strong>Semester:</strong> ${SEM_ROMAN[sem]} (${SEM_YEAR[sem]})</div>
        <div><strong>Total Subjects:</strong> ${subjects.length}</div>
        <div><strong>Total Credits:</strong> ${totalCredits}</div>
      </div>

      ${theory.length > 0 ? `
      <div class="section-label">Theory Subjects</div>
      <table>
        <thead>
          <tr>
            <th style="width:40px">#</th>
            <th style="width:110px">Course Code</th>
            <th>Course Title</th>
            <th style="width:60px">Type</th>
            <th style="width:40px">L</th>
            <th style="width:40px">T</th>
            <th style="width:40px">P</th>
            <th style="width:60px">Credits</th>
          </tr>
        </thead>
        <tbody>
          ${theoryRows}
          <tr class="total-row">
            <td colspan="4" style="text-align:right">Total Theory</td>
            <td style="text-align:center">${totalL}</td>
            <td style="text-align:center">${totalT}</td>
            <td style="text-align:center">—</td>
            <td style="text-align:center">${theory.reduce((a,s)=>a+Number(s.credits??s.cr??0),0)}</td>
          </tr>
        </tbody>
      </table>` : ''}

      ${labs.length > 0 ? `
      <div class="section-label">Laboratory / Practical Subjects</div>
      <table>
        <thead>
          <tr>
            <th style="width:40px">#</th>
            <th style="width:110px">Course Code</th>
            <th>Course Title</th>
            <th style="width:60px">Type</th>
            <th style="width:40px">L</th>
            <th style="width:40px">T</th>
            <th style="width:40px">P</th>
            <th style="width:60px">Credits</th>
          </tr>
        </thead>
        <tbody>
          ${labRows}
          <tr class="total-row">
            <td colspan="4" style="text-align:right">Total Lab</td>
            <td style="text-align:center">—</td>
            <td style="text-align:center">—</td>
            <td style="text-align:center">${totalP}</td>
            <td style="text-align:center">${labs.reduce((a,s)=>a+Number(s.credits??s.cr??0),0)}</td>
          </tr>
        </tbody>
      </table>` : ''}

      <div class="summary">
        <div class="sum-card" style="background:#EFF6FF;color:#1D4ED8">
          <div class="val">${subjects.length}</div><div class="lbl">Total Subjects</div>
        </div>
        <div class="sum-card" style="background:#F5F3FF;color:#4C1D95">
          <div class="val">${theory.length}</div><div class="lbl">Theory Subjects</div>
        </div>
        <div class="sum-card" style="background:#FFFBEB;color:#92400E">
          <div class="val">${labs.length}</div><div class="lbl">Lab Subjects</div>
        </div>
        <div class="sum-card" style="background:#F0FDF4;color:#065F46">
          <div class="val">${totalL + totalT}</div><div class="lbl">Theory Hrs/Week</div>
        </div>
        <div class="sum-card" style="background:#FFF3CD;color:#856404">
          <div class="val">${totalP}</div><div class="lbl">Lab Hrs/Week</div>
        </div>
        <div class="sum-card" style="background:#0F2744;color:#fff">
          <div class="val">${totalCredits}</div><div class="lbl">Total Credits</div>
        </div>
      </div>

      <div class="sig-section">
        <div class="sig-item"><div class="sig-line">Class Tutor</div></div>
        <div class="sig-item"><div class="sig-line">Head of Department</div></div>
        <div class="sig-item"><div class="sig-line">Principal</div></div>
      </div>

      <div class="footer">
        <span>EduSphere University · ${dInfo.full} · Semester ${SEM_ROMAN[sem]}</span>
        <span>Downloaded by: ${userName || 'User'} (${userRole})</span>
        <span>Date: ${now}</span>
      </div>
    </body>
    </html>`;

    const win = window.open('', '_blank');
    win.document.write(html);
    win.document.close();
    setTimeout(() => { win.focus(); win.print(); }, 400);
  };

  // ─── RENDER ───────────────────────────────────────────────────────────────
  return (
    <div style={{ width:'100%', fontFamily:"'DM Mono','Courier New',monospace", minHeight:'100vh', paddingBottom:'40px' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&display=swap');
        .dept-tab:hover { opacity: 0.85; }
        .sem-btn:hover { transform: scale(1.05); }
        input:focus, select:focus, textarea:focus { border-color: #3B82F6 !important; background: #fff !important; }
        @keyframes fadeIn { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-in { animation: fadeIn 0.3s ease forwards; }
      `}</style>

      {/* ── Page Header ── */}
      <div style={{ marginBottom:'24px', display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'12px' }}>
        <div>
          <h1 style={{ color:'#0F2744', fontWeight:700, fontSize:'24px', margin:0, letterSpacing:'-0.5px' }}>
            📚 Course &amp; Curriculum
          </h1>
          <p style={{ color:'#6B7280', fontSize:'12px', margin:'4px 0 0', letterSpacing:'0.3px' }}>
            {activeDept} Department · Semester {activeSem} · Curriculum Management
          </p>
        </div>
        {/* ── STEP 5: Download PDF in header ── */}
        {canDownload && dbSubjects.length > 0 && (
          <button
            onClick={downloadCurriculumPDF}
            style={{
              padding:'9px 18px', borderRadius:'9px',
              border:'1px solid #1D4ED8', backgroundColor:'#EFF6FF',
              color:'#1D4ED8', fontWeight:700, fontSize:'13px',
              cursor:'pointer', display:'inline-flex',
              alignItems:'center', gap:'7px', transition:'all 0.15s'
            }}
            onMouseEnter={e=>{e.currentTarget.style.backgroundColor='#1D4ED8';e.currentTarget.style.color='#fff';}}
            onMouseLeave={e=>{e.currentTarget.style.backgroundColor='#EFF6FF';e.currentTarget.style.color='#1D4ED8';}}
            title={`Download ${activeDept} Sem ${activeSem} curriculum as PDF`}>
            📥 Download PDF
          </button>
        )}
      </div>

      {/* ── Curriculum Workflow Panel (HOD / Principal) ── */}
      <CurriculumWorkflowPanel
        activeDept={activeDept}
        activeSem={activeSem}
        onWorkflowChange={() => { if (!isReadOnlyRole) loadDbCurriculum(); }}
      />

      {/* ── Dept Tabs ── */}
      <div style={{ display:'flex', gap:'8px', marginBottom:'20px', flexWrap:'wrap' }}>
        {visibleDepts.map(dept => {
        const m = deptMeta[dept];
          const isActive = activeDept === dept;
          return (
            <button key={dept} className="dept-tab"
              onClick={() => setActiveDept(dept)}
              style={{
                padding:'9px 18px', borderRadius:'10px', cursor:'pointer',
                border:`2px solid ${isActive ? m.color : '#E5E7EB'}`,
                backgroundColor: isActive ? m.color : '#fff',
                color: isActive ? '#fff' : '#374151',
                fontWeight:700, fontSize:'13px', transition:'all 0.2s',
                display:'flex', alignItems:'center', gap:'7px',
                fontFamily:"'DM Mono',monospace",
                boxShadow: isActive ? `0 4px 14px ${m.color}40` : 'none'
              }}>
              <span>{m.icon}</span>
              <span>{dept}</span>
            </button>
          );
        })}
      </div>

      {/* ── Semester Selector ── */}
      <div style={{ display:'flex', gap:'6px', marginBottom:'24px', flexWrap:'wrap', alignItems:'center' }}>
        <span style={{ color:'#9CA3AF', fontSize:'11px', fontWeight:700, letterSpacing:'0.5px', marginRight:'4px' }}>SEMESTER:</span>
        {semesters.map(s => {
          const isActive = activeSem === s;
          return (
            <button key={s} className="sem-btn"
              onClick={() => setActiveSem(s)}
              style={{
                width:'44px', height:'44px', borderRadius:'10px',
                border:`2px solid ${isActive ? meta.color : '#E5E7EB'}`,
                backgroundColor: isActive ? meta.color : '#F9FAFB',
                color: isActive ? '#fff' : '#374151',
                cursor:'pointer', fontWeight:800, fontSize:'14px',
                transition:'all 0.2s', fontFamily:"'DM Mono',monospace"
              }}>
              {s}
            </button>
          );
        })}
        <span style={{ color:'#9CA3AF', fontSize:'11px', marginLeft:'8px' }}>
          {SEM_YEARS[activeSem]} · Sem {activeSem}
        </span>
      </div>

      {/* ── Main Content Area ── */}
      <div style={{ backgroundColor:'#fff', borderRadius:'16px', border:'1px solid #E5E7EB', overflow:'hidden', boxShadow:'0 1px 8px rgba(0,0,0,0.06)', padding:'24px' }}>

        {/* ── Alert messages ── */}
        {dbSuccess && (
          <div style={{
            backgroundColor:'#F0FDF4', border:'1px solid #86EFAC',
            borderRadius:'10px', padding:'10px 16px', marginBottom:'14px',
            color:'#15803D', fontSize:'13px', fontWeight:600,
            display:'flex', justifyContent:'space-between', alignItems:'center'
          }}>
            {dbSuccess}
            <button onClick={()=>setDbSuccess('')}
              style={{background:'none',border:'none',cursor:'pointer',
                color:'#15803D',fontWeight:700,fontSize:'16px'}}>✕</button>
          </div>
        )}
        {dbError && (
          <div style={{
            backgroundColor:'#FEF2F2', border:'1px solid #FECACA',
            borderRadius:'10px', padding:'10px 16px', marginBottom:'14px',
            color:'#DC2626', fontSize:'13px',
            display:'flex', justifyContent:'space-between', alignItems:'center'
          }}>
            ⚠️ {dbError}
            <button onClick={()=>setDbError('')}
              style={{background:'none',border:'none',cursor:'pointer',
                color:'#DC2626',fontWeight:700,fontSize:'16px'}}>✕</button>
          </div>
        )}

        {/* ── Loading spinner ── */}
        {dbLoading && (
          <div style={{textAlign:'center',padding:'56px',color:'#9CA3AF'}}>
            <div style={{
              width:'38px',height:'38px',
              border:'3px solid #E5E7EB',
              borderTopColor:'#3B82F6',
              borderRadius:'50%',
              animation:'spin 0.8s linear infinite',
              margin:'0 auto 14px'
            }}/>
            <p style={{margin:0,fontSize:'13px'}}>Loading curriculum from backend…</p>
          </div>
        )}

        {/* ── CURRICULUM EXISTS: show table ── */}
        {!dbLoading && dbSubjects.length > 0 && (
          <div>
            {/* Summary bar + action buttons */}
            <div style={{
              display:'flex',justifyContent:'space-between',
              alignItems:'center',marginBottom:'14px',
              flexWrap:'wrap',gap:'10px'
            }}>
              <div style={{display:'flex',gap:'16px',fontSize:'12px',flexWrap:'wrap'}}>
                <span style={{backgroundColor:'#EDE9FE',color:'#4C1D95',
                  padding:'4px 12px',borderRadius:'20px',fontWeight:700}}>
                  📚 {dbSubjects.length} Subjects
                </span>
                <span style={{backgroundColor:'#DBEAFE',color:'#1E40AF',
                  padding:'4px 12px',borderRadius:'20px',fontWeight:700}}>
                  📖 {dbSubjects.filter(s=>!s.isLab&&!s.lab).length} Theory
                </span>
                <span style={{backgroundColor:'#FFF3CD',color:'#856404',
                  padding:'4px 12px',borderRadius:'20px',fontWeight:700}}>
                  🔬 {dbSubjects.filter(s=>s.isLab||s.lab).length} Labs
                </span>
                <span style={{backgroundColor:'#D1FAE5',color:'#065F46',
                  padding:'4px 12px',borderRadius:'20px',fontWeight:700}}>
                  ⏱ {dbSubjects.reduce((a,s)=>
                    a+(Number(s.lectureHours??s.L??0))+(Number(s.tutorialHours??s.T??0)),0
                  )} Hrs/Week
                </span>
              </div>
              <div style={{display:'flex',gap:'8px'}}>
                {/* STEP 6: Download PDF in summary bar */}
                {canDownload && (
                  <button onClick={downloadCurriculumPDF}
                    style={{padding:'8px 16px',borderRadius:'8px',
                      border:'1px solid #1D4ED8',backgroundColor:'#EFF6FF',
                      color:'#1D4ED8',fontWeight:700,fontSize:'13px',
                      cursor:'pointer',display:'inline-flex',
                      alignItems:'center',gap:'6px'}}>
                    📥 Download PDF
                  </button>
                )}
                {/* Only HOD/Admin can add or delete subjects */}
                {canWriteCurriculum() && (
                  <button
                    onClick={()=>{setShowAddSubj(true);setDbError('');setNewSubj({...blankSubj});}}
                    style={{padding:'8px 16px',borderRadius:'8px',border:'none',
                      backgroundColor:'#0F2744',color:'#fff',fontWeight:700,
                      fontSize:'13px',cursor:'pointer',display:'flex',
                      alignItems:'center',gap:'6px'}}>
                    ＋ Add Subject
                  </button>
                )}
                {canWriteCurriculum() && (
                  <button onClick={handleDeleteAll} disabled={subjSaving}
                    style={{padding:'8px 14px',borderRadius:'8px',
                      border:'1px solid #FECACA',backgroundColor:'#FEF2F2',
                      color:'#DC2626',fontWeight:700,fontSize:'13px',cursor:'pointer'}}>
                    🗑️ Delete All
                  </button>
                )}
              </div>

              {/* Principal Buttons */}
              {userRole === 'PRINCIPAL' && curriculum.status === 'PENDING_REVIEW' && (
                <Box sx={{ display: 'flex', gap: 1, mt: 2, mb: 2, justifyContent: 'flex-end' }}>
                  <Button variant="contained" color="success" size="small"
                    onClick={() => axiosInstance.patch(`/api/timetable/curriculum/${activeDept}/${activeSem}/approve`)
                      .then(() => { fetchCurriculum(); showSnackbar("Approved. HOD has been notified."); })}>
                    Approve
                  </Button>
                  <Button variant="contained" color="error" size="small"
                    onClick={() => { setRejectTarget({ dept: activeDept, sem: activeSem }); setRejectDialogOpen(true); }}>
                    Reject with Remarks
                  </Button>
                </Box>
              )}
            </div>

            {/* Subjects table */}
            <div style={{border:'1px solid #E5E7EB',borderRadius:'12px',
              overflow:'hidden',boxShadow:'0 1px 4px rgba(0,0,0,0.05)'}}>
              <table style={{width:'100%',borderCollapse:'collapse',fontSize:'13px'}}>
                <thead>
                  <tr style={{backgroundColor:'#0F2744'}}>
                    {['#','Code','Acronym','Subject Name','Type',
                      'L','T','P','Cr', ...(isStudent ? [] : ['Actions'])].map(h=>(
                      <th key={h} style={{
                        padding:'11px 12px',
                        textAlign:['L','T','P','Cr','#'].includes(h)?'center':'left',
                        color:'#fff',fontSize:'11px',fontWeight:700,
                        textTransform:'uppercase',letterSpacing:'0.4px',
                        whiteSpace:'nowrap'
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dbSubjects.map((s,i)=>{
                    const code  = s.subjectCode || s.code  || '';
                    const ac    = s.acronym     || s.ac    || '';
                    const type  = s.subjectType || s.type  || 'PC';
                    const L  = Number(s.lectureHours   ?? s.L  ?? 0);
                    const T  = Number(s.tutorialHours  ?? s.T  ?? 0);
                    const P  = Number(s.practicalHours ?? s.P  ?? 0);
                    const cr = Number(s.credits        ?? s.cr ?? 3);
                    const isLab = Boolean(s.isLab ?? s.lab ?? false);
                    const tkey  = isLab ? 'LAB' : type;
                    return (
                      <tr key={code+i} style={{
                        borderBottom:'1px solid #F3F4F6',
                        backgroundColor: isLab ? '#FFFDF0' : i%2===0?'#fff':'#FAFAFA'
                      }}>
                        <td style={{padding:'11px 12px',color:'#9CA3AF',
                          fontSize:'11px',textAlign:'center'}}>{i+1}</td>
                        <td style={{padding:'11px 12px'}}>
                          <code style={{
                            backgroundColor:TBGC[tkey]||'#EDE9FE',
                            color:TTXC[tkey]||'#4C1D95',
                            padding:'3px 8px',borderRadius:'5px',
                            fontSize:'11px',fontWeight:700,letterSpacing:'0.3px'
                          }}>{code}</code>
                        </td>
                        <td style={{padding:'11px 12px',fontWeight:700,
                          color:'#374151',fontSize:'12px'}}>{ac}</td>
                        <td style={{padding:'11px 12px',color:'#1F2937'}}>
                          {s.title}
                          {isLab && (
                            <span style={{marginLeft:'7px',backgroundColor:'#FEF3C7',
                              color:'#92400E',padding:'1px 6px',borderRadius:'4px',
                              fontSize:'9px',fontWeight:700}}>LAB</span>
                          )}
                        </td>
                        <td style={{padding:'11px 12px'}}>
                          <span style={{
                            backgroundColor:TBGC[tkey]||'#EDE9FE',
                            color:TTXC[tkey]||'#4C1D95',
                            padding:'3px 8px',borderRadius:'5px',
                            fontSize:'10px',fontWeight:700
                          }}>{tkey}</span>
                        </td>
                        {[L,T,P].map((v,j)=>(
                          <td key={j} style={{padding:'11px 8px',textAlign:'center',
                            fontWeight:v>0?700:400,color:v>0?'#1F2937':'#D1D5DB',
                            fontSize:'13px'}}>{v}</td>
                        ))}
                        <td style={{padding:'11px 8px',textAlign:'center',
                          fontWeight:700,color:'#1D4ED8',fontSize:'13px'}}>{cr}</td>
                        {/* STEP 7: Hide edit/delete for STUDENT */}
                        {!isStudent && (
                          <td style={{padding:'11px 12px'}}>
                            <div style={{display:'flex',gap:'6px'}}>
                              <button title="Edit subject"
                                onClick={()=>setEditSubj({
                                  _origCode: code, code, ac, title:s.title,
                                  type, L, T, P, cr, lab:isLab
                                })}
                                style={{padding:'5px 10px',borderRadius:'6px',
                                  border:'1px solid #E5E7EB',backgroundColor:'#fff',
                                  cursor:'pointer',fontSize:'13px'}}>✏️</button>
                              <button title="Delete subject"
                                onClick={()=>handleDeleteOne(code)}
                                disabled={subjSaving}
                                style={{padding:'5px 10px',borderRadius:'6px',
                                  border:'1px solid #FECACA',backgroundColor:'#FEF2F2',
                                  cursor:'pointer',fontSize:'13px'}}>🗑️</button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── EMPTY STATE ── */}
        {!dbLoading && dbSubjects.length === 0 && (
          <div style={{
            textAlign:'center',padding:'72px 40px',
            backgroundColor:'#fff',border:'1px solid #E5E7EB',
            borderRadius:'14px',boxShadow:'0 1px 6px rgba(0,0,0,0.04)'
          }}>
            <div style={{fontSize:'54px',marginBottom:'16px'}}>📋</div>
            <h3 style={{color:'#1F2937',fontWeight:700,margin:'0 0 8px',fontSize:'18px'}}>
              No curriculum for {activeDept} Semester {activeSem}
            </h3>
            <p style={{color:'#9CA3AF',fontSize:'13px',margin:'0 0 26px',lineHeight:1.6}}>
              Create a new curriculum by adding subjects manually,
              or upload from an Excel/CSV file.
            </p>
            {canWriteCurriculum() && (
              <div style={{display:'flex',gap:'12px',justifyContent:'center'}}>
                <button
                  onClick={()=>{setShowAddSubj(true);setNewSubj({...blankSubj});}}
                  style={{padding:'11px 24px',borderRadius:'9px',border:'none',
                    backgroundColor:'#0F2744',color:'#fff',fontWeight:700,
                    fontSize:'14px',cursor:'pointer'}}>
                  ✏️ Create Manually
                </button>
                <button
                  onClick={() => {
                    setShowUploadPanel(true);
                    setUploadError('');
                    setUploadSuccess('');
                    setUploadParsed([]);
                    setUploadPreview(false);
                    setUploadFile(null);
                  }}
                  style={{
                    padding:'11px 24px',
                    borderRadius:'9px',
                    border:'1px solid #E5E7EB',
                    backgroundColor:'#fff',
                    color:'#374151',
                    fontWeight:700,
                    fontSize:'14px',
                    cursor:'pointer',
                    display:'inline-flex',
                    alignItems:'center',
                    gap:'8px'
                  }}>
                  📤 Upload CSV/Excel
                </button>
              </div>
            )}

            {/* Workflow Buttons for HOD */}
            {userRole === 'HOD' && (
              <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                {curriculum.status === 'DRAFT' && dbSubjects.length > 0 && (
                  <Button variant="contained" color="primary"
                    onClick={() => axiosInstance.patch(`/api/timetable/curriculum/${activeDept}/${activeSem}/submit`)
                      .then(() => { fetchCurriculum(); showSnackbar("Sent to Principal for review."); })}>
                    Send to Principal for Review
                  </Button>
                )}
                {curriculum.status === 'PENDING_REVIEW' && (
                  <Alert severity="warning" sx={{ mt: 2 }}>
                    Curriculum sent to Principal. You will be notified once reviewed.
                  </Alert>
                )}
                {curriculum.status === 'APPROVED' && (
                  <>
                    <Alert severity="success" sx={{ mt: 2 }}>
                      Principal has approved this curriculum.
                    </Alert>
                    <Button variant="contained" color="success" sx={{ mt: 1 }}
                      onClick={() => setPublishDialogOpen(true)}>
                      Publish to Department
                    </Button>
                  </>
                )}
                {curriculum.status === 'REJECTED' && (
                  <>
                    <Alert severity="error" sx={{ mt: 2 }}>
                      Rejected by Principal: <em>{curriculum.principalRemarks}</em>
                    </Alert>
                    <Button variant="contained" color="primary" sx={{ mt: 1 }}
                      onClick={() => { setShowAddSubj(true); }}>
                      Edit and Resubmit
                    </Button>
                  </>
                )}
                {curriculum.status === 'PUBLISHED' && (
                  <>
                    <Chip label="Published" color="info" size="small" sx={{ mt: 1 }} />
                    <Typography variant="caption" display="block" sx={{ mt: 0.5, color: 'text.secondary' }}>
                      Published curricula cannot be edited.
                    </Typography>
                  </>
                )}
              </Box>
            )}
            {isReadOnlyRole && (
              <div style={{marginTop:'8px',fontSize:'12px',color:'#9CA3AF'}}>
                📢 Only published curricula are visible. Contact your HOD for updates.
              </div>
            )}
          </div>
        )}
      </div>

      {/* ══ ADD SUBJECT MODAL ══ */}
      {showAddSubj && (
        <div style={{
          position:'fixed',inset:0,backgroundColor:'rgba(0,0,0,0.55)',
          display:'flex',alignItems:'center',justifyContent:'center',
          zIndex:2000,backdropFilter:'blur(3px)'
        }}>
          <div style={{
            backgroundColor:'#fff',borderRadius:'14px',
            width:'500px',maxWidth:'95vw',padding:'26px',
            boxShadow:'0 24px 60px rgba(0,0,0,0.28)'
          }}>
            <h3 style={{color:'#0F2744',fontWeight:700,fontSize:'16px',
              margin:'0 0 20px',display:'flex',alignItems:'center',gap:'8px'}}>
              ＋ Add Subject
              <span style={{fontSize:'12px',fontWeight:400,color:'#9CA3AF'}}>
                — {activeDept} Sem {activeSem}
              </span>
            </h3>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px',marginBottom:'12px'}}>
              {[
                {label:'Subject Code *',key:'code',ph:'e.g. CS8391'},
                {label:'Acronym',key:'ac',ph:'e.g. DS'},
              ].map(({label,key,ph})=>(
                <div key={key}>
                  <label style={{display:'block',fontSize:'10px',fontWeight:700,
                    color:'#374151',marginBottom:'5px',textTransform:'uppercase',
                    letterSpacing:'0.4px'}}>{label}</label>
                  <input style={{width:'100%',height:'36px',
                    border:'1.5px solid #E5E7EB',borderRadius:'7px',
                    padding:'0 10px',fontSize:'13px',color:'#1F2937',
                    backgroundColor:'#F9FAFB',boxSizing:'border-box'}}
                    placeholder={ph}
                    value={newSubj[key]||''}
                    onChange={e=>setNewSubj(p=>({...p,[key]:e.target.value}))}/>
                </div>
              ))}
            </div>

            <div style={{marginBottom:'12px'}}>
              <label style={{display:'block',fontSize:'10px',fontWeight:700,
                color:'#374151',marginBottom:'5px',textTransform:'uppercase',
                letterSpacing:'0.4px'}}>Subject Name *</label>
              <input style={{width:'100%',height:'36px',
                border:'1.5px solid #E5E7EB',borderRadius:'7px',
                padding:'0 10px',fontSize:'13px',color:'#1F2937',
                backgroundColor:'#F9FAFB',boxSizing:'border-box'}}
                placeholder="e.g. Data Structures"
                value={newSubj.title||''}
                onChange={e=>setNewSubj(p=>({...p,title:e.target.value}))}/>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px',marginBottom:'12px'}}>
              <div>
                <label style={{display:'block',fontSize:'10px',fontWeight:700,
                  color:'#374151',marginBottom:'5px',textTransform:'uppercase',
                  letterSpacing:'0.4px'}}>Type</label>
                <select style={{width:'100%',height:'36px',
                  border:'1.5px solid #E5E7EB',borderRadius:'7px',
                  padding:'0 10px',fontSize:'13px',backgroundColor:'#F9FAFB',
                  color:'#1F2937',cursor:'pointer'}}
                  value={newSubj.type}
                  onChange={e=>setNewSubj(p=>({...p,type:e.target.value}))}>
                  {['HS','BS','ES','PC','PE','OE','EEC'].map(t=>(
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{display:'block',fontSize:'10px',fontWeight:700,
                  color:'#374151',marginBottom:'5px',textTransform:'uppercase',
                  letterSpacing:'0.4px'}}>Credits</label>
                <input type="number" step="0.5" min="0" max="6"
                  style={{width:'100%',height:'36px',
                    border:'1.5px solid #E5E7EB',borderRadius:'7px',
                    padding:'0 10px',fontSize:'13px',backgroundColor:'#F9FAFB',
                    boxSizing:'border-box'}}
                  value={newSubj.cr}
                  onChange={e=>setNewSubj(p=>({...p,cr:e.target.value}))}/>
              </div>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:'12px',marginBottom:'14px'}}>
              {[
                {key:'L',label:'Lecture Hrs'},
                {key:'T',label:'Tutorial Hrs'},
                {key:'P',label:'Practical Hrs'},
              ].map(({key,label})=>(
                <div key={key}>
                  <label style={{display:'block',fontSize:'10px',fontWeight:700,
                    color:'#374151',marginBottom:'5px',textTransform:'uppercase',
                    letterSpacing:'0.4px'}}>{label}</label>
                  <input type="number" min="0" max="12"
                    style={{width:'100%',height:'36px',
                      border:'1.5px solid #E5E7EB',borderRadius:'7px',
                      padding:'0 10px',fontSize:'13px',backgroundColor:'#F9FAFB',
                      boxSizing:'border-box'}}
                    value={newSubj[key]}
                    onChange={e=>setNewSubj(p=>({...p,[key]:e.target.value}))}/>
                </div>
              ))}
            </div>

            <div style={{display:'flex',alignItems:'center',gap:'8px',
              marginBottom:'20px',padding:'10px 14px',
              backgroundColor:'#FFFBEB',borderRadius:'8px',
              border:'1px solid #FDE68A'}}>
              <input type="checkbox" id="newLabCk"
                checked={newSubj.lab}
                onChange={e=>setNewSubj(p=>({...p,lab:e.target.checked}))}
                style={{width:'16px',height:'16px',cursor:'pointer'}}/>
              <label htmlFor="newLabCk"
                style={{fontSize:'13px',color:'#92400E',
                  cursor:'pointer',fontWeight:600}}>
                🔬 This is a Lab / Practical subject
              </label>
            </div>

            <div style={{display:'flex',gap:'10px',justifyContent:'flex-end'}}>
              <button
                onClick={()=>{setShowAddSubj(false);setNewSubj({...blankSubj});setDbError('');}}
                style={{padding:'9px 18px',borderRadius:'8px',
                  border:'1px solid #E5E7EB',backgroundColor:'#fff',
                  color:'#374151',fontWeight:700,fontSize:'13px',cursor:'pointer'}}>
                Cancel
              </button>
              <button onClick={handleAddSubj} disabled={subjSaving}
                style={{padding:'9px 18px',borderRadius:'8px',border:'none',
                  backgroundColor:subjSaving?'#93C5FD':'#0F2744',
                  color:'#fff',fontWeight:700,fontSize:'13px',
                  cursor:subjSaving?'not-allowed':'pointer'}}>
                {subjSaving?'Saving…':'＋ Add Subject'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══ EDIT SUBJECT MODAL ══ */}
      {editSubj && (
        <div style={{
          position:'fixed',inset:0,backgroundColor:'rgba(0,0,0,0.55)',
          display:'flex',alignItems:'center',justifyContent:'center',
          zIndex:2000,backdropFilter:'blur(3px)'
        }}>
          <div style={{
            backgroundColor:'#fff',borderRadius:'14px',
            width:'500px',maxWidth:'95vw',padding:'26px',
            boxShadow:'0 24px 60px rgba(0,0,0,0.28)'
          }}>
            <h3 style={{color:'#0F2744',fontWeight:700,fontSize:'16px',margin:'0 0 20px'}}>
              ✏️ Edit Subject
              <span style={{marginLeft:'8px',fontSize:'12px',fontWeight:400,
                color:'#9CA3AF'}}>{editSubj._origCode}</span>
            </h3>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px',marginBottom:'12px'}}>
              {[
                {label:'Subject Code',key:'code'},
                {label:'Acronym',key:'ac'},
              ].map(({label,key})=>(
                <div key={key}>
                  <label style={{display:'block',fontSize:'10px',fontWeight:700,
                    color:'#374151',marginBottom:'5px',textTransform:'uppercase',
                    letterSpacing:'0.4px'}}>{label}</label>
                  <input style={{width:'100%',height:'36px',
                    border:'1.5px solid #E5E7EB',borderRadius:'7px',
                    padding:'0 10px',fontSize:'13px',color:'#1F2937',
                    backgroundColor:'#F9FAFB',boxSizing:'border-box'}}
                    value={editSubj[key]||''}
                    onChange={e=>setEditSubj(p=>({...p,[key]:e.target.value}))}/>
                </div>
              ))}
            </div>

            <div style={{marginBottom:'12px'}}>
              <label style={{display:'block',fontSize:'10px',fontWeight:700,
                color:'#374151',marginBottom:'5px',textTransform:'uppercase',
                letterSpacing:'0.4px'}}>Subject Name</label>
              <input style={{width:'100%',height:'36px',
                border:'1.5px solid #E5E7EB',borderRadius:'7px',
                padding:'0 10px',fontSize:'13px',color:'#1F2937',
                backgroundColor:'#F9FAFB',boxSizing:'border-box'}}
                value={editSubj.title||''}
                onChange={e=>setEditSubj(p=>({...p,title:e.target.value}))}/>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px',marginBottom:'12px'}}>
              <div>
                <label style={{display:'block',fontSize:'10px',fontWeight:700,
                  color:'#374151',marginBottom:'5px',textTransform:'uppercase',
                  letterSpacing:'0.4px'}}>Type</label>
                <select style={{width:'100%',height:'36px',
                  border:'1.5px solid #E5E7EB',borderRadius:'7px',
                  padding:'0 10px',fontSize:'13px',backgroundColor:'#F9FAFB',
                  color:'#1F2937',cursor:'pointer'}}
                  value={editSubj.type||'PC'}
                  onChange={e=>setEditSubj(p=>({...p,type:e.target.value}))}>
                  {['HS','BS','ES','PC','PE','OE','EEC'].map(t=>(
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{display:'block',fontSize:'10px',fontWeight:700,
                  color:'#374151',marginBottom:'5px',textTransform:'uppercase',
                  letterSpacing:'0.4px'}}>Credits</label>
                <input type="number" step="0.5" min="0" max="6"
                  style={{width:'100%',height:'36px',
                    border:'1.5px solid #E5E7EB',borderRadius:'7px',
                    padding:'0 10px',fontSize:'13px',backgroundColor:'#F9FAFB',
                    boxSizing:'border-box'}}
                  value={editSubj.cr??editSubj.credits??3}
                  onChange={e=>setEditSubj(p=>({...p,cr:Number(e.target.value)}))}/>
              </div>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:'12px',marginBottom:'14px'}}>
              {[
                {key:'L',label:'Lecture Hrs'},
                {key:'T',label:'Tutorial Hrs'},
                {key:'P',label:'Practical Hrs'},
              ].map(({key,label})=>(
                <div key={key}>
                  <label style={{display:'block',fontSize:'10px',fontWeight:700,
                    color:'#374151',marginBottom:'5px',textTransform:'uppercase',
                    letterSpacing:'0.4px'}}>{label}</label>
                  <input type="number" min="0" max="12"
                    style={{width:'100%',height:'36px',
                      border:'1.5px solid #E5E7EB',borderRadius:'7px',
                      padding:'0 10px',fontSize:'13px',backgroundColor:'#F9FAFB',
                      boxSizing:'border-box'}}
                    value={editSubj[key]??0}
                    onChange={e=>setEditSubj(p=>({...p,[key]:Number(e.target.value)}))}/>
                </div>
              ))}
            </div>

            <div style={{display:'flex',alignItems:'center',gap:'8px',
              marginBottom:'20px',padding:'10px 14px',
              backgroundColor:'#FFFBEB',borderRadius:'8px',
              border:'1px solid #FDE68A'}}>
              <input type="checkbox" id="editLabCk"
                checked={editSubj.lab??editSubj.isLab??false}
                onChange={e=>setEditSubj(p=>({...p,lab:e.target.checked}))}
                style={{width:'16px',height:'16px',cursor:'pointer'}}/>
              <label htmlFor="editLabCk"
                style={{fontSize:'13px',color:'#92400E',
                  cursor:'pointer',fontWeight:600}}>
                🔬 This is a Lab / Practical subject
              </label>
            </div>

            <div style={{display:'flex',gap:'10px',justifyContent:'flex-end'}}>
              <button onClick={()=>setEditSubj(null)}
                style={{padding:'9px 18px',borderRadius:'8px',
                  border:'1px solid #E5E7EB',backgroundColor:'#fff',
                  color:'#374151',fontWeight:700,fontSize:'13px',cursor:'pointer'}}>
                Cancel
              </button>
              <button onClick={handleSaveEdit} disabled={subjSaving}
                style={{padding:'9px 18px',borderRadius:'8px',border:'none',
                  backgroundColor:subjSaving?'#93C5FD':'#0F2744',
                  color:'#fff',fontWeight:700,fontSize:'13px',
                  cursor:subjSaving?'not-allowed':'pointer'}}>
                {subjSaving?'Saving…':'💾 Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══ UPLOAD PANEL MODAL ══ */}
      {showUploadPanel && (
        <div style={{
          position:'fixed',inset:0,
          backgroundColor:'rgba(0,0,0,0.6)',
          display:'flex',alignItems:'center',
          justifyContent:'center',zIndex:2000,
          backdropFilter:'blur(3px)'
        }}>
          <div style={{
            backgroundColor:'#fff',
            borderRadius:'16px',
            width:'680px',maxWidth:'96vw',
            maxHeight:'92vh',overflow:'hidden',
            display:'flex',flexDirection:'column',
            boxShadow:'0 32px 80px rgba(0,0,0,0.3)'
          }}>

            {/* Modal header */}
            <div style={{
              backgroundColor:'#0F2744',
              padding:'20px 26px',
              borderRadius:'16px 16px 0 0',
              flexShrink:0
            }}>
              <h2 style={{
                color:'#fff',fontWeight:800,
                fontSize:'17px',margin:'0 0 4px'
              }}>
                📤 Upload Curriculum — {activeDept} Sem {activeSem}
              </h2>
              <p style={{
                color:'rgba(255,255,255,0.5)',
                fontSize:'12px',margin:0
              }}>
                Upload a CSV file with subject details.
                Download the sample template to get started.
              </p>
            </div>

            <div style={{overflowY:'auto',padding:'24px 26px',flex:1}}>

              {/* ── STEP 1: Download template ── */}
              <div style={{
                backgroundColor:'#EFF6FF',
                border:'2px solid #BFDBFE',
                borderRadius:'12px',
                padding:'18px 20px',
                marginBottom:'20px'
              }}>
                <div style={{
                  display:'flex',justifyContent:'space-between',
                  alignItems:'flex-start',gap:'16px',
                  flexWrap:'wrap'
                }}>
                  <div>
                    <div style={{
                      fontWeight:800,fontSize:'14px',
                      color:'#1E40AF',marginBottom:'6px',
                      display:'flex',alignItems:'center',gap:'8px'
                    }}>
                      📥 Step 1 — Download Sample Template
                    </div>
                    <p style={{
                      color:'#374151',fontSize:'12px',
                      margin:0,lineHeight:1.7
                    }}>
                      Download the pre-filled sample CSV file.
                      Open it in Excel or Google Sheets,
                      fill in your subjects following the same
                      format, save as CSV, then upload below.
                    </p>
                  </div>
                  <button
                    onClick={downloadSampleTemplate}
                    style={{
                      padding:'10px 20px',
                      borderRadius:'9px',border:'none',
                      backgroundColor:'#1D4ED8',color:'#fff',
                      fontWeight:700,fontSize:'13px',
                      cursor:'pointer',whiteSpace:'nowrap',
                      flexShrink:0,
                      display:'flex',alignItems:'center',gap:'7px'
                    }}>
                    📥 Download Sample CSV
                  </button>
                </div>
              </div>

              {/* ── Column format reference ── */}
              <div style={{
                border:'1px solid #E5E7EB',
                borderRadius:'10px',
                overflow:'hidden',
                marginBottom:'20px'
              }}>
                <div style={{
                  backgroundColor:'#F9FAFB',
                  padding:'10px 16px',
                  fontWeight:700,fontSize:'12px',
                  color:'#374151',
                  borderBottom:'1px solid #E5E7EB',
                  display:'flex',alignItems:'center',gap:'8px'
                }}>
                  📋 Required CSV Column Format
                </div>
                <table style={{
                  width:'100%',borderCollapse:'collapse',
                  fontSize:'12px'
                }}>
                  <thead>
                    <tr style={{backgroundColor:'#0F2744'}}>
                      {['Column Name','Example Value',
                        'Required?','Notes'].map(h=>(
                        <th key={h} style={{
                          padding:'8px 12px',textAlign:'left',
                          color:'#fff',fontSize:'11px',
                          fontWeight:700
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['subject_code','CS8391','✅ Yes',
                       'Unique code e.g. CS8391'],
                      ['acronym','DS','Recommended',
                       'Short name used in timetable'],
                      ['title','Data Structures','✅ Yes',
                       'Full subject name'],
                      ['subject_type','PC','✅ Yes',
                       'HS / BS / ES / PC / PE / OE / EEC'],
                      ['lecture_hours','3','✅ Yes',
                       'L value — hours per week'],
                      ['tutorial_hours','1','✅ Yes',
                       'T value — 0 if none'],
                      ['practical_hours','0','✅ Yes',
                       'P value — 0 if none'],
                      ['credits','4','✅ Yes',
                       'Credit points e.g. 4 or 1.5'],
                      ['is_lab','false','✅ Yes',
                       'true for lab subjects, false for theory'],
                    ].map(([col,ex,req,note],i)=>(
                      <tr key={col} style={{
                        backgroundColor:i%2===0?'#fff':'#F9FAFB',
                        borderBottom:'1px solid #F3F4F6'
                      }}>
                        <td style={{
                          padding:'8px 12px',
                          fontFamily:'monospace',
                          fontWeight:700,color:'#1D4ED8',
                          fontSize:'11px'
                        }}>{col}</td>
                        <td style={{
                          padding:'8px 12px',
                          fontFamily:'monospace',
                          color:'#374151',fontSize:'11px'
                        }}>{ex}</td>
                        <td style={{
                          padding:'8px 12px',
                          color: req==='✅ Yes'
                            ?'#065F46':'#92400E',
                          fontWeight:700,fontSize:'11px'
                        }}>{req}</td>
                        <td style={{
                          padding:'8px 12px',
                          color:'#6B7280',fontSize:'11px'
                        }}>{note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Subject type legend */}
                <div style={{
                  padding:'12px 16px',
                  backgroundColor:'#FAFAFA',
                  borderTop:'1px solid #E5E7EB',
                  fontSize:'11px',color:'#6B7280'
                }}>
                  <strong style={{color:'#374151'}}>
                    Subject Type codes:
                  </strong>{' '}
                  {[
                    ['HS','Humanities & Social Sci.','#FEF9C3','#713F12'],
                    ['BS','Basic Sciences','#DBEAFE','#1E40AF'],
                    ['ES','Engineering Sci.','#D1FAE5','#065F46'],
                    ['PC','Professional Core','#EDE9FE','#4C1D95'],
                    ['PE','Prof. Elective','#FCE7F3','#9D174D'],
                    ['OE','Open Elective','#FEE2E2','#991B1B'],
                    ['EEC','Employability','#E0F2FE','#0C4A6E'],
                  ].map(([code,label,bg,tx])=>(
                    <span key={code} style={{
                      display:'inline-flex',
                      alignItems:'center',gap:'4px',
                      marginRight:'10px',marginTop:'4px'
                    }}>
                      <span style={{
                        backgroundColor:bg,color:tx,
                        padding:'1px 6px',borderRadius:'4px',
                        fontWeight:700,fontSize:'10px'
                      }}>{code}</span>
                      <span style={{fontSize:'10px'}}>{label}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* ── STEP 2: Upload file ── */}
              <div style={{
                backgroundColor:'#F9FAFB',
                border:'2px dashed #D1D5DB',
                borderRadius:'12px',
                padding:'24px',
                textAlign:'center',
                marginBottom:'16px',
                cursor:'pointer'
              }}
                onClick={()=>document
                  .getElementById('csvFileInput').click()}
                onDragOver={e=>{
                  e.preventDefault();
                  e.currentTarget.style.borderColor='#3B82F6';
                  e.currentTarget.style.backgroundColor='#EFF6FF';
                }}
                onDragLeave={e=>{
                  e.currentTarget.style.borderColor='#D1D5DB';
                  e.currentTarget.style.backgroundColor='#F9FAFB';
                }}
                onDrop={e=>{
                  e.preventDefault();
                  e.currentTarget.style.borderColor='#D1D5DB';
                  e.currentTarget.style.backgroundColor='#F9FAFB';
                  const file=e.dataTransfer.files[0];
                  if(file){
                    const fakeEvt={target:{files:[file]}};
                    handleFileSelect(fakeEvt);
                  }
                }}>
                <div style={{fontSize:'36px',marginBottom:'8px'}}>
                  📂
                </div>
                <div style={{
                  fontWeight:700,fontSize:'14px',
                  color:'#374151',marginBottom:'4px'
                }}>
                  Step 2 — Click to select or drag & drop CSV
                </div>
                <div style={{
                  fontSize:'12px',color:'#9CA3AF'
                }}>
                  Supported: .csv (UTF-8) · Max 500 rows
                </div>
                {uploadFile && (
                  <div style={{
                    marginTop:'10px',
                    backgroundColor:'#D1FAE5',
                    color:'#065F46',
                    padding:'6px 14px',
                    borderRadius:'20px',
                    display:'inline-block',
                    fontSize:'12px',fontWeight:700
                  }}>
                    ✅ {uploadFile.name}
                  </div>
                )}
                <input
                  id="csvFileInput"
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  style={{display:'none'}}
                  onChange={handleFileSelect}
                />
              </div>

              {/* Upload error */}
              {uploadError && (
                <div style={{
                  backgroundColor:'#FEF2F2',
                  border:'1px solid #FECACA',
                  borderRadius:'10px',
                  padding:'10px 14px',
                  marginBottom:'14px',
                  fontSize:'12px',color:'#DC2626',
                  whiteSpace:'pre-line'
                }}>
                  ⚠️ {uploadError}
                </div>
              )}

              {/* ── Preview parsed data ── */}
              {uploadPreview && uploadParsed.length > 0 && (
                <div>
                  <div style={{
                    fontWeight:700,fontSize:'13px',
                    color:'#065F46',
                    backgroundColor:'#F0FDF4',
                    border:'1px solid #86EFAC',
                    borderRadius:'10px',
                    padding:'10px 14px',
                    marginBottom:'12px',
                    display:'flex',
                    alignItems:'center',gap:'8px'
                  }}>
                    ✅ Preview — {uploadParsed.length} subjects 
                    parsed successfully. Review before saving:
                  </div>
                  <div style={{
                    border:'1px solid #E5E7EB',
                    borderRadius:'8px',
                    overflow:'hidden',
                    maxHeight:'200px',
                    overflowY:'auto'
                  }}>
                    <table style={{
                      width:'100%',
                      borderCollapse:'collapse',
                      fontSize:'11px'
                    }}>
                      <thead style={{
                        position:'sticky',top:0,zIndex:1
                      }}>
                        <tr style={{
                          backgroundColor:'#0F2744'
                        }}>
                          {['#','Code','Acronym','Title',
                            'Type','L','T','P','Cr','Lab']
                            .map(h=>(
                            <th key={h} style={{
                              padding:'7px 8px',color:'#fff',
                              fontWeight:700,fontSize:'10px',
                              textAlign: ['L','T','P','Cr','#']
                                .includes(h)?'center':'left'
                            }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {uploadParsed.map((s,i)=>(
                          <tr key={i} style={{
                            backgroundColor:
                              s.isLab?'#FFFBEB'
                              :i%2===0?'#fff':'#FAFAFA',
                            borderBottom:'1px solid #F3F4F6'
                          }}>
                            <td style={{
                              padding:'6px 8px',
                              textAlign:'center',
                              color:'#9CA3AF'
                            }}>{i+1}</td>
                            <td style={{
                              padding:'6px 8px',
                              fontFamily:'monospace',
                              fontWeight:700,
                              color:'#1D4ED8',fontSize:'10px'
                            }}>{s.subjectCode}</td>
                            <td style={{
                              padding:'6px 8px',
                              fontWeight:700,color:'#374151'
                            }}>{s.acronym}</td>
                            <td style={{
                              padding:'6px 8px',color:'#1F2937'
                            }}>{s.title}</td>
                            <td style={{
                              padding:'6px 8px',textAlign:'center'
                            }}>{s.subjectType}</td>
                            {[s.lectureHours,s.tutorialHours,
                              s.practicalHours].map((v,j)=>(
                              <td key={j} style={{
                                padding:'6px 8px',
                                textAlign:'center',
                                color:v>0?'#1F2937':'#D1D5DB',
                                fontWeight:v>0?700:400
                              }}>{v}</td>
                            ))}
                            <td style={{
                              padding:'6px 8px',textAlign:'center',
                              fontWeight:700,color:'#1D4ED8'
                            }}>{s.credits}</td>
                            <td style={{
                              padding:'6px 8px',textAlign:'center'
                            }}>
                              {s.isLab?(
                                <span style={{
                                  backgroundColor:'#FEF3C7',
                                  color:'#92400E',
                                  padding:'1px 6px',
                                  borderRadius:'4px',
                                  fontSize:'9px',fontWeight:700
                                }}>LAB</span>
                              ):'—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Modal footer */}
            <div style={{
              padding:'16px 26px',
              borderTop:'1px solid #E5E7EB',
              display:'flex',
              justifyContent:'space-between',
              alignItems:'center',
              flexShrink:0,
              backgroundColor:'#F9FAFB',
              borderRadius:'0 0 16px 16px'
            }}>
              <button
                onClick={()=>{
                  setShowUploadPanel(false);
                  setUploadFile(null);
                  setUploadParsed([]);
                  setUploadPreview(false);
                  setUploadError('');
                }}
                style={{
                  padding:'9px 18px',borderRadius:'8px',
                  border:'1px solid #E5E7EB',
                  backgroundColor:'#fff',color:'#374151',
                  fontWeight:700,fontSize:'13px',cursor:'pointer'
                }}>
                ✕ Cancel
              </button>
              <div style={{
                display:'flex',gap:'10px',alignItems:'center'
              }}>
                <button onClick={downloadSampleTemplate}
                  style={{
                    padding:'9px 16px',borderRadius:'8px',
                    border:'1px solid #1D4ED8',
                    backgroundColor:'#EFF6FF',color:'#1D4ED8',
                    fontWeight:700,fontSize:'13px',cursor:'pointer',
                    display:'flex',alignItems:'center',gap:'6px'
                  }}>
                  📥 Sample CSV
                </button>
                {uploadPreview && uploadParsed.length > 0 && (
                  <button
                    onClick={handleUploadSubmit}
                    disabled={subjSaving}
                    style={{
                      padding:'9px 20px',borderRadius:'8px',
                      border:'none',
                      backgroundColor:subjSaving
                        ?'#93C5FD':'#059669',
                      color:'#fff',fontWeight:700,
                      fontSize:'13px',
                      cursor:subjSaving?'not-allowed':'pointer',
                      display:'flex',alignItems:'center',gap:'6px'
                    }}>
                    {subjSaving
                      ?'Saving…'
                      :`✅ Save ${uploadParsed.length} Subjects`}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Publish Dialog */}
      <Dialog open={publishDialogOpen} onClose={() => setPublishDialogOpen(false)}>
        <DialogTitle>Publish Curriculum</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will make the curriculum visible to all faculty and students in your department. Proceed?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPublishDialogOpen(false)}>Cancel</Button>
          <Button color="success" variant="contained"
            onClick={() => axiosInstance.patch(`/api/timetable/curriculum/${activeDept}/${activeSem}/publish`)
              .then(() => { setPublishDialogOpen(false); fetchCurriculum(); showSnackbar("Curriculum published successfully."); })}>
            Confirm Publish
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)}>
        <DialogTitle>Reject Curriculum</DialogTitle>
        <DialogContent>
          <TextField autoFocus multiline rows={3} fullWidth
            label="Remarks for HOD (required)"
            value={rejectRemarks} onChange={e => setRejectRemarks(e.target.value)}
            sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained"
            disabled={!rejectRemarks.trim()}
            onClick={() => axiosInstance.patch(`/api/timetable/curriculum/${activeDept}/${activeSem}/reject`,
              { principalRemarks: rejectRemarks })
              .then(() => { setRejectDialogOpen(false); setRejectRemarks(''); fetchCurriculum(); showSnackbar("Rejected. HOD has been notified."); })}>
            Confirm Rejection
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default CoursePage;
