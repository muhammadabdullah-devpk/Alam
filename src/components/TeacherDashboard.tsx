import React, { useState, useEffect } from 'react';
import { AIExcelAnalyzer } from './AIExcelAnalyzer';
import { 
  CohortSkillMatrix, GradeTrajectory, getPriorityBadge 
} from './UIElements';
import { 
  Users, BookOpen, Brain, Award, BarChart3, AlertTriangle, CheckCircle2, 
  Send, Sparkles, Plus, Check, Search, Download, Upload, HelpCircle, FileSpreadsheet, List, Eye, Calendar
} from 'lucide-react';
import { Avatar } from './Avatar';
import { UserAvatar } from './UserAvatar';

interface TeacherDashboardProps {
  user: any;
  currentTab: string;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ user, currentTab }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'submissions' | 'curriculum' | 'rewards' | 'sessions' | 'excel'>(
    currentTab as any || 'overview'
  );

  useEffect(() => {
    if (currentTab) {
      setActiveTab(currentTab as any);
    }
  }, [currentTab]);

  const [students, setStudents] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [syllabus, setSyllabus] = useState<any>({ classes: [], subjects: [], units: [], exercises: [] });

  // Creation forms
  const [newSubjName, setNewSubjName] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('class-10a');
  const [newUnitName, setNewUnitName] = useState('');
  const [selectedSubjId, setSelectedSubjId] = useState('');
  const [newExName, setNewExName] = useState('');
  const [selectedUnitId, setSelectedUnitId] = useState('');

  // Assignment Publisher
  const [newAssignTitle, setNewAssignTitle] = useState('');
  const [newAssignDesc, setNewAssignDesc] = useState('');
  const [newAssignExId, setNewAssignExId] = useState('');
  const [newAssignSubjId, setNewAssignSubjId] = useState('');
  const [newAssignUnitId, setNewAssignUnitId] = useState('');
  const [newAssignDeadlineDate, setNewAssignDeadlineDate] = useState('2026-07-25');
  const [newAssignDeadlineTime, setNewAssignDeadlineTime] = useState('23:59');
  const [newAssignMaxMarks, setNewAssignMaxMarks] = useState(100);

  // Announcement Publisher
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnMsg, setNewAnnMsg] = useState('');
  const [newAnnPriority, setNewAnnPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');

  // Excel Importer
  const [csvText, setCsvText] = useState(
    "email,name,rollNumber,attendance,performanceScore\n" +
    "danial@gmail.com,Danial Ahmed,ALAM-2026-455,95,89\n" +
    "zainab@gmail.com,Zainab Fatima,ALAM-2026-118,91,74"
  );
  const [importCount, setImportCount] = useState<number | null>(null);

  // Active submission grading context
  const [activeGradingSub, setActiveGradingSub] = useState<any | null>(null);
  const [inputMarks, setInputMarks] = useState(90);
  const [inputGrade, setInputGrade] = useState('Excellent');
  const [inputFeedback, setInputFeedback] = useState('');
  const [inputBest, setInputBest] = useState(false);

  // AI Winner Predictor State
  const [predicting, setPredicting] = useState(false);
  const [winnerReport, setWinnerReport] = useState<any | null>(null);

  // Search Filter queries
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      // Instead, fetch students through sessions and database store listing
      const resSessions = await fetch('/api/sessions');
      const dataSessions = await resSessions.json();
      setSessions(dataSessions);

      // Submissions
      const resSub = await fetch('/api/submissions');
      const dataSub = await resSub.json();
      setSubmissions(dataSub);

      // Assignments
      const resAssign = await fetch('/api/assignments');
      const dataAssign = await resAssign.json();
      setAssignments(dataAssign);

      // Announcements
      const resAnn = await fetch('/api/announcements');
      const dataAnn = await resAnn.json();
      setAnnouncements(dataAnn);

      // Syllabus
      const resSyl = await fetch('/api/syllabus');
      const dataSyl = await resSyl.json();
      setSyllabus(dataSyl);

      // Fetch real students from API
      const resStudents = await fetch('/api/users');
      const allUsers = await resStudents.json();
      const studentsData = allUsers
        .filter((u: any) => u.role === 'student')
        .map((u: any) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          roll: u.rollNumber || '—',
          performance: u.performanceScore || 0,
          status: 'Offline'
        }));
      setStudents(studentsData);
    } catch (e) {
      console.error(e);
    }
  };

  // Syllabus Creators
  const createSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjName) return;
    await fetch('/api/syllabus/subject', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newSubjName, classId: selectedClassId })
    });
    setNewSubjName('');
    fetchData();
  };

  const createUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnitName || !selectedSubjId) return;
    await fetch('/api/syllabus/unit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newUnitName, subjectId: selectedSubjId })
    });
    setNewUnitName('');
    fetchData();
  };

  const createExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExName || !selectedUnitId) return;
    await fetch('/api/syllabus/exercise', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newExName, unitId: selectedUnitId })
    });
    setNewExName('');
    fetchData();
  };

  // Publish Homework Assignment
  const publishAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssignTitle || !newAssignExId) return;

    // Look up unit and subject dynamically from the selected exercise
    const exerciseObj = syllabus.exercises.find((ex: any) => ex.id === newAssignExId);
    const unitId = exerciseObj ? exerciseObj.unitId : 'unit-math-1';
    
    const unitObj = syllabus.units.find((u: any) => u.id === unitId);
    const subjectId = unitObj ? unitObj.subjectId : 'subj-math';

    await fetch('/api/assignments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subjectId: subjectId,
        unitId: unitId,
        exerciseId: newAssignExId,
        title: newAssignTitle,
        description: newAssignDesc,
        deadlineDate: newAssignDeadlineDate,
        deadlineTime: newAssignDeadlineTime,
        maxMarks: newAssignMaxMarks,
        teacherId: user.id
      })
    });
    setNewAssignTitle('');
    setNewAssignDesc('');
    fetchData();
  };

  // Excel CSV Importer
  const handleExcelImport = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = csvText.trim().split('\n');
    if (lines.length <= 1) return;

    const headers = lines[0].split(',');
    const importRows = lines.slice(1).map(line => {
      const vals = line.split(',');
      const entry: any = {};
      headers.forEach((h, idx) => {
        entry[h.trim()] = vals[idx]?.trim();
      });
      return entry;
    });

    try {
      const res = await fetch('/api/import-sheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ students: importRows })
      });
      const data = await res.json();
      setImportCount(data.count);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  // Submit manual grading
  const submitGrading = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGradingSub) return;

    try {
      await fetch('/api/submissions/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: activeGradingSub.id,
          marks: Number(inputMarks),
          grade: inputGrade,
          feedback: inputFeedback,
          isBestAssignment: inputBest
        })
      });
      setActiveGradingSub(null);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  // AI Winners Forecaster
  const generateWeeklyWinners = async () => {
    setPredicting(true);
    setWinnerReport(null);
    try {
      const res = await fetch('/api/ai/predict-winners', { method: 'POST' });
      const data = await res.json();
      setWinnerReport(data);
      fetchData();
    } catch (e) {
      console.error(e);
    } finally {
      setPredicting(false);
    }
  };

  // Quick simulated downloads
  const triggerExcelDownload = (type: string) => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Roll Number,Student Name,Marks,Grade,Attendance\n"
      + students.map(s => `${s.roll},${s.name},${s.performance},A,${s.attendance}%`).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `academy_${type}_report_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Submissions lists matching filters
  const filteredSubmissions = submissions.filter(s => {
    const term = searchQuery.toLowerCase();
    return (s.studentName?.toLowerCase().includes(term) || s.assignmentTitle?.toLowerCase().includes(term));
  });

  return (
    <div className="space-y-6 text-black">
      
      {/* HEADER SECTION WITH ACTION BUTTONS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-black tracking-tight">Performance Portal</h1>
          <p className="text-xs text-black/80 font-bold mt-1.5 leading-relaxed">
            Prof. {user.name.replace(/^Prof\.\s*/i, '')}’s Enterprise Grade Workspace • AI Automated Evaluation, Syllabus Trees & Rationale Winner Selection
          </p>
        </div>
        
        {/* TABS SELECTOR DOCK */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border-2 border-[#cbd5e1] shadow-lg">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${activeTab === 'overview' ? 'bg-[#002ba5] text-white shadow-md' : 'text-[#002ba5] hover:bg-slate-100'}`}
          >
            Overview
          </button>
          <button 
            onClick={() => setActiveTab('submissions')}
            className={`px-3.5 py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${activeTab === 'submissions' ? 'bg-[#002ba5] text-white shadow-md' : 'text-[#002ba5] hover:bg-slate-100'}`}
          >
            Evaluations ({submissions.filter(s => s.status === 'pending' || s.status === 'submitted' || s.status === 'late').length})
          </button>
          <button 
            onClick={() => setActiveTab('curriculum')}
            className={`px-3.5 py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${activeTab === 'curriculum' ? 'bg-[#002ba5] text-white shadow-md' : 'text-[#002ba5] hover:bg-slate-100'}`}
          >
            Curriculum Syllabus
          </button>
          <button 
            onClick={() => setActiveTab('rewards')}
            className={`px-3.5 py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${activeTab === 'rewards' ? 'bg-[#002ba5] text-white shadow-md' : 'text-[#002ba5] hover:bg-slate-100'}`}
          >
            AI Winners
          </button>
          <button 
            onClick={() => setActiveTab('sessions')}
            className={`px-3.5 py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${activeTab === 'sessions' ? 'bg-[#002ba5] text-white shadow-md' : 'text-[#002ba5] hover:bg-slate-100'}`}
          >
            Login Audits
          </button>
          <button 
            onClick={() => setActiveTab('excel')}
            className={`px-3.5 py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${activeTab === 'excel' ? 'bg-[#002ba5] text-white shadow-md' : 'text-[#002ba5] hover:bg-slate-100'}`}
          >
            AI Excel Analyzer
          </button>
        </div>
      </div>

      {/* OVERVIEW PANEL */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* STATS HIGHLIGHT */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl p-5 border-2 border-[#cbd5e1] shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-black/60 uppercase block">Total Enrolled</span>
                <span className="text-3xl font-extrabold text-[#002ba5] tracking-tight">{students.length} Pupils</span>
              </div>
              <Users className="text-[#002ba5]" size={28} />
            </div>
            <div className="bg-white rounded-2xl p-5 border-2 border-[#cbd5e1] shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-black/60 uppercase block">Assignments</span>
                <span className="text-3xl font-extrabold text-[#002ba5] tracking-tight">{assignments.length} Published</span>
              </div>
              <BookOpen className="text-[#002ba5]" size={28} />
            </div>
            <div className="bg-white rounded-2xl p-5 border-2 border-[#cbd5e1] shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-black/60 uppercase block">Pending AI Checks</span>
                <span className="text-3xl font-extrabold text-red-600 tracking-tight">
                  {submissions.filter(s => s.status === 'pending' || s.status === 'submitted' || s.status === 'late').length} Submits
                </span>
              </div>
              <Brain className="text-emerald-600 animate-pulse" size={28} />
            </div>
            <div className="bg-white rounded-2xl p-5 border-2 border-[#cbd5e1] shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-black/60 uppercase block">Avg Class Score</span>
                <span className="text-3xl font-extrabold text-[#002ba5] tracking-tight">
                  {submissions.length > 0
                    ? (submissions.filter(s => s.marks != null).reduce((acc: number, s: any) => acc + (s.marks || 0), 0) /
                       Math.max(submissions.filter((s: any) => s.marks != null).length, 1)).toFixed(1)
                    : '—'} %
                </span>
              </div>
              <BarChart3 className="text-[#002ba5]" size={28} />
            </div>
          </div>

          {/* DUAL COHORT CHARTS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white rounded-2xl p-4 border-2 border-[#cbd5e1]">
              <CohortSkillMatrix />
            </div>
            <div className="lg:col-span-6 bg-white rounded-2xl p-4 border-2 border-[#cbd5e1]">
              <GradeTrajectory />
            </div>
          </div>

          {/* TWO PANEL LIST (Online Active Pupils & Announcements Publisher) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* STUDENT ROSTER LIST WITH LOGIN STATES */}
            <div className="lg:col-span-7 bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-md space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-base text-black flex items-center gap-2">
                  <Users className="text-[#002ba5]" size={18} />
                  Student Performance Roster
                </h3>
                <button 
                  onClick={() => triggerExcelDownload('student_roster')}
                  className="text-xs text-[#002ba5] font-black hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Download size={14} /> Export Sheet
                </button>
              </div>

              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                {students.map((student) => {
                  const sSessions = sessions.filter(s => s.userId === student.id);
                  const isOnline = sSessions.some(s => s.status === 'Online');
                  return (
                    <div key={student.id} className="bg-slate-50 rounded-xl p-3.5 border-2 border-[#cbd5e1] shadow-sm flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#002ba5] flex items-center justify-center text-white font-black text-sm border-2 border-white shadow-sm">
                          {student.name?.charAt(0) || '?'}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-bold text-xs text-black leading-none">{student.name}</h4>
                            <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></span>
                          </div>
                          <span className="text-[10px] text-black/70 font-semibold block mt-1">{student.roll} • {student.email}</span>
                        </div>
                      </div>

                      <div className="text-right space-y-1">
                        <span className="block text-[10px] font-black text-emerald-700">Score: {student.performance}/100</span>
                        <span className={`block text-[9px] font-black px-2 py-0.5 rounded-full ${isOnline ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {isOnline ? '🟢 Online' : '⚫ Offline'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* QUICK ANNOUNCEMENTS PUBLISHER */}
            <div className="lg:col-span-5 bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-md flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-base text-black mb-3">Publish Announcement</h3>
                <p className="text-xs text-black/70 leading-relaxed mb-4">Push syllabus updates, Zoom details, or homework reminders instantly to all student dashboards with popup notification badges.</p>
              </div>

              <form onSubmit={async (e) => {
                e.preventDefault();
                if (!newAnnTitle || !newAnnMsg) return;
                await fetch('/api/announcements', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    title: newAnnTitle,
                    message: newAnnMsg,
                    priority: newAnnPriority,
                    teacherId: user.id
                  })
                });
                setNewAnnTitle('');
                setNewAnnMsg('');
                fetchData();
              }} className="space-y-3.5">
                <div>
                  <input 
                    type="text"
                    required
                    placeholder="Announcement Title"
                    value={newAnnTitle}
                    onChange={(e) => setNewAnnTitle(e.target.value)}
                    className="w-full bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#002ba5] text-black font-semibold"
                  />
                </div>
                <div>
                  <textarea 
                    rows={2}
                    required
                    placeholder="Message copy..."
                    value={newAnnMsg}
                    onChange={(e) => setNewAnnMsg(e.target.value)}
                    className="w-full bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#002ba5] text-black font-medium"
                  />
                </div>
                <div className="flex gap-2">
                  <select 
                    value={newAnnPriority}
                    onChange={(e) => setNewAnnPriority(e.target.value as any)}
                    className="flex-1 bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-2 text-xs outline-none font-semibold text-black"
                  >
                    <option value="High">🔴 High Priority</option>
                    <option value="Medium">🟠 Medium Priority</option>
                    <option value="Low">🔵 Low Priority</option>
                  </select>
                  <button 
                    type="submit"
                    className="bg-[#002ba5] hover:bg-blue-800 text-white text-xs font-black px-4 py-2 rounded-xl shadow transition-transform transform active:scale-95 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send size={12}/> Publish
                  </button>
                </div>
              </form>
            </div>

          </div>
        </div>
      )}

      {/* SUBMISSIONS EVALUATION CENTER */}
      {activeTab === 'submissions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT SUBMISSION ROSTER */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-md space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-base text-black flex items-center gap-2">
                <List className="text-[#002ba5]" size={18} />
                Student Assignment Submissions
              </h3>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-black/50" />
                <input 
                  type="text" 
                  placeholder="Search pupil or homework..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-lg border-2 border-[#cbd5e1] bg-slate-50 text-xs focus:border-[#002ba5] outline-none text-black font-semibold"
                />
              </div>
            </div>

            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1 custom-scrollbar">
              {filteredSubmissions.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-16 text-black/60 space-y-3 bg-slate-50/50 rounded-xl border-2 border-dashed border-slate-200 p-4">
                  <div className="w-12 h-12 bg-blue-50 text-[#002ba5] rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <h4 className="font-black text-sm text-black">All Evaluated</h4>
                    <p className="text-xs max-w-xs mt-1 font-bold mx-auto">No pending student homework submissions await evaluation at this moment.</p>
                  </div>
                </div>
              ) : (
                filteredSubmissions.map((sub) => (
                  <div key={sub.id} className="bg-slate-50 rounded-xl p-4 border-2 border-[#cbd5e1] shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-white bg-[#002ba5] px-2 py-0.5 rounded uppercase">{sub.studentName}</span>
                        <span className="text-[10px] font-bold text-black/70">{sub.studentRollNumber}</span>
                      </div>
                      <h4 className="font-black text-xs text-[#002ba5] leading-snug">{sub.assignmentTitle}</h4>
                      <span className="text-[10px] text-black/60 font-semibold block">Submitted: {new Date(sub.submittedAt).toLocaleDateString()} at {new Date(sub.submittedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      {sub.comment && <p className="text-[10px] text-black italic">Student comment: "{sub.comment}"</p>}
                    </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                    {sub.status === 'approved' ? (
                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase">Evaluated</span>
                        <span className="block text-xs font-black text-black mt-1">Marks: {sub.marks}/{sub.maxMarks}</span>
                      </div>
                    ) : (
                      <button 
                        onClick={() => {
                          setActiveGradingSub(sub);
                          setInputMarks(sub.aiScore || 85);
                          setInputGrade(sub.aiSuggestedGrade || 'Excellent');
                          setInputFeedback(sub.aiFeedback || '');
                          setInputBest(false);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[11px] px-3.5 py-2 rounded-lg shadow-sm transition-transform active:scale-95 flex items-center gap-1 cursor-pointer"
                      >
                        <Eye size={12}/> Grade Work
                      </button>
                    )}
                  </div>
                </div>
              )))}
            </div>
          </div>

          {/* RIGHT GRADING DESK */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-md">
            {activeGradingSub ? (
              <form onSubmit={submitGrading} className="space-y-4">
                <div className="pb-3 border-b-2 border-slate-100 flex justify-between items-center">
                  <div>
                    <span className="text-[9px] font-extrabold text-[#002ba5] uppercase block">Evaluation Desk</span>
                    <h4 className="font-black text-sm text-black">{activeGradingSub.studentName}</h4>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => setActiveGradingSub(null)}
                    className="text-xs text-red-600 hover:text-red-800 font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                {/* Submitted File Preview & Download */}
                {activeGradingSub.fileUrl && (
                  <div className="space-y-1.5 bg-slate-50 border-2 border-[#cbd5e1] rounded-2xl p-4">
                    <span className="text-[10px] font-black text-black block uppercase tracking-wider">Submitted Attachment</span>
                    
                    {/* If image, show preview */}
                    {activeGradingSub.fileType === 'image' && (
                      <div className="mb-2">
                        <img 
                          src={activeGradingSub.fileUrl} 
                          alt="submission scan" 
                          className="w-full h-32 rounded-xl object-contain border border-slate-200 bg-white"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200">
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        {activeGradingSub.fileType === 'pdf' ? (
                          <div className="bg-red-50 p-2 rounded-lg text-red-600 font-bold text-xs">PDF</div>
                        ) : activeGradingSub.fileType === 'docx' ? (
                          <div className="bg-blue-50 p-2 rounded-lg text-blue-600 font-bold text-xs">DOCX</div>
                        ) : activeGradingSub.fileType === 'excel' ? (
                          <div className="bg-emerald-50 p-2 rounded-lg text-emerald-600 font-bold text-xs">XLSX</div>
                        ) : activeGradingSub.fileType === 'zip' ? (
                          <div className="bg-amber-50 p-2 rounded-lg text-amber-600 font-bold text-xs">ZIP</div>
                        ) : (
                          <div className="bg-slate-100 p-2 rounded-lg text-slate-600 font-bold text-xs">FILE</div>
                        )}
                        <div className="overflow-hidden">
                          <span className="text-xs font-black text-black block truncate">{activeGradingSub.fileName}</span>
                          <span className="text-[9px] text-black/60 font-bold block uppercase">{activeGradingSub.fileType} File</span>
                        </div>
                      </div>
                      <a 
                        href={activeGradingSub.fileUrl} 
                        download={activeGradingSub.fileName}
                        target="_blank" 
                        rel="noreferrer"
                        className="bg-[#002ba5] hover:bg-blue-800 text-white font-extrabold text-[10px] px-3.5 py-2 rounded-lg shadow-sm whitespace-nowrap cursor-pointer"
                      >
                        Open File
                      </a>
                    </div>
                  </div>
                )}

                {/* AI Recommended stats block */}
                <div className="bg-blue-50 rounded-xl p-3 border-2 border-[#cbd5e1] text-xs space-y-2.5 text-black">
                  <div className="flex justify-between items-center font-bold">
                    <span className="text-[#002ba5] flex items-center gap-1"><Sparkles size={14}/> AI Suggested Score:</span>
                    <span className="bg-[#002ba5] text-white px-2 py-0.5 rounded text-[10px]">{activeGradingSub.aiSuggestedGrade || 'Excellent'} ({activeGradingSub.aiScore || 98}/100)</span>
                  </div>
                  <p className="text-[10px] text-black leading-relaxed">
                    <strong>Extracted (OCR):</strong> "{activeGradingSub.aiFeedback || 'OCR reading: Proof of orthogonal projection lines verified detached.'}"
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black/70 mb-1">Override Score</label>
                    <input 
                      type="number"
                      required
                      max={activeGradingSub.maxMarks}
                      value={inputMarks}
                      onChange={(e) => setInputMarks(Number(e.target.value))}
                      className="w-full bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-1.5 text-xs outline-none focus:border-[#002ba5] text-black font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black/70 mb-1">Override Grade</label>
                    <select 
                      value={inputGrade}
                      onChange={(e) => setInputGrade(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-1.5 text-xs outline-none focus:border-[#002ba5] text-black font-semibold"
                    >
                      <option value="Excellent">Excellent</option>
                      <option value="Very Good">Very Good</option>
                      <option value="Good">Good</option>
                      <option value="Average">Average</option>
                      <option value="Poor">Poor</option>
                      <option value="Need Improvement">Need Improvement</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-black/70 mb-1">Constructive Feedback Comments</label>
                  <textarea 
                    rows={3}
                    placeholder="Leave supportive professor insights..."
                    value={inputFeedback}
                    onChange={(e) => setInputFeedback(e.target.value)}
                    className="w-full bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#002ba5] text-black font-medium"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input 
                    type="checkbox"
                    id="isBest"
                    checked={inputBest}
                    onChange={(e) => setInputBest(e.target.checked)}
                    className="rounded border-2 border-[#cbd5e1] text-[#002ba5] focus:ring-[#002ba5]"
                  />
                  <label htmlFor="isBest" className="text-[11px] font-bold text-black select-none flex items-center gap-1 cursor-pointer">
                    🏆 Feature as "Best Assignment of the Week"
                  </label>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-[#002ba5] hover:bg-blue-800 text-white font-black py-2.5 px-4 rounded-xl shadow transition-transform transform active:scale-95 flex items-center justify-center gap-1 text-xs cursor-pointer"
                >
                  <Check size={14}/> Approve & Publish Grade
                </button>
              </form>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 text-black/60 space-y-3">
                <FileSpreadsheet size={48} className="text-[#002ba5]/40 stroke-[1.5]" />
                <div>
                  <h4 className="font-bold text-sm text-black">No Submission Selected</h4>
                  <p className="text-xs max-w-xs mt-1">Select any ungraded work from the roster list on the left to activate handwritten document analysis or apply professional scores.</p>
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* CURRICULUM SYLLABUS PANEL */}
      {activeTab === 'curriculum' && (
        <div className="space-y-6 animate-fade-in">
          {/* MATH CONTENT TABLE & AI TRAINING SUMMARY */}
          <div className="bg-gradient-to-r from-[#002ba5] to-indigo-900 rounded-2xl p-6 text-white shadow-lg space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-xl font-black tracking-tight flex items-center gap-2">
                  <BookOpen size={22} className="stroke-[2.5]" />
                  Grade 9 Mathematics Core Curriculum
                </h3>
                <p className="text-xs text-blue-100/90 font-medium mt-1">Official syllabus matrix fully synchronized with our server-side Gemini AI OCR Evaluation Engine.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="bg-white/10 border border-white/20 text-[11px] font-black px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                  📁 13 Units
                </span>
                <span className="bg-white/10 border border-white/20 text-[11px] font-black px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                  🔢 37 Numbered Exercises
                </span>
                <span className="bg-white/10 border border-white/20 text-[11px] font-black px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                  🏅 13 Review Exercises
                </span>
                <span className="bg-emerald-500 text-white text-[11px] font-black px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm">
                  🤖 AI Grader Trained
                </span>
              </div>
            </div>

            {/* CURRICULUM SYLLABUS GRID TABLE */}
            <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
              <div className="max-h-[220px] overflow-y-auto custom-scrollbar">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-white/10 border-b border-white/10 text-blue-200 uppercase tracking-wider font-black text-[10px]">
                      <th className="p-3">Unit</th>
                      <th className="p-3">Unit Name</th>
                      <th className="p-3">Exercises</th>
                      <th className="p-3">Review Exercise</th>
                      <th className="p-3 text-center">Total Items</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-white/90">
                    <tr className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold">1</td>
                      <td className="p-3 font-extrabold text-white">Real Numbers</td>
                      <td className="p-3 font-mono">1.1, 1.2, 1.3</td>
                      <td className="p-3">Review Exercise 1</td>
                      <td className="p-3 text-center font-bold">4</td>
                    </tr>
                    <tr className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold">2</td>
                      <td className="p-3 font-extrabold text-white">Logarithms</td>
                      <td className="p-3 font-mono">2.1, 2.2, 2.3, 2.4</td>
                      <td className="p-3">Review Exercise 2</td>
                      <td className="p-3 text-center font-bold">5</td>
                    </tr>
                    <tr className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold">3</td>
                      <td className="p-3 font-extrabold text-white">Set and Functions</td>
                      <td className="p-3 font-mono">3.1, 3.2, 3.3</td>
                      <td className="p-3">Review Exercise 3</td>
                      <td className="p-3 text-center font-bold">4</td>
                    </tr>
                    <tr className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold">4</td>
                      <td className="p-3 font-extrabold text-white">Factorization and Algebraic Manipulation</td>
                      <td className="p-3 font-mono">4.1, 4.2, 4.3, 4.4</td>
                      <td className="p-3">Review Exercise 4</td>
                      <td className="p-3 text-center font-bold">5</td>
                    </tr>
                    <tr className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold">5</td>
                      <td className="p-3 font-extrabold text-white">Linear Equations and Inequalities</td>
                      <td className="p-3 font-mono">5.1, 5.2</td>
                      <td className="p-3">Review Exercise 5</td>
                      <td className="p-3 text-center font-bold">3</td>
                    </tr>
                    <tr className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold">6</td>
                      <td className="p-3 font-extrabold text-white">Trigonometry</td>
                      <td className="p-3 font-mono">6.1, 6.2, 6.3, 6.4, 6.5, 6.6</td>
                      <td className="p-3">Review Exercise 6</td>
                      <td className="p-3 text-center font-bold">7</td>
                    </tr>
                    <tr className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold">7</td>
                      <td className="p-3 font-extrabold text-white">Coordinate Geometry</td>
                      <td className="p-3 font-mono">7.1, 7.2, 7.3</td>
                      <td className="p-3">Review Exercise 7</td>
                      <td className="p-3 text-center font-bold">4</td>
                    </tr>
                    <tr className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold">8</td>
                      <td className="p-3 font-extrabold text-white">Logic</td>
                      <td className="p-3 font-mono">N/A</td>
                      <td className="p-3">Review Exercise 8</td>
                      <td className="p-3 text-center font-bold">1</td>
                    </tr>
                    <tr className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold">9</td>
                      <td className="p-3 font-extrabold text-white">Similar Figures</td>
                      <td className="p-3 font-mono">9.1, 9.2, 9.3, 9.4</td>
                      <td className="p-3">Review Exercise 9</td>
                      <td className="p-3 text-center font-bold">5</td>
                    </tr>
                    <tr className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold">10</td>
                      <td className="p-3 font-extrabold text-white">Graphs of Functions</td>
                      <td className="p-3 font-mono">10.1, 10.2</td>
                      <td className="p-3">Review Exercise 10</td>
                      <td className="p-3 text-center font-bold">3</td>
                    </tr>
                    <tr className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold">11</td>
                      <td className="p-3 font-extrabold text-white">Loci and Construction</td>
                      <td className="p-3 font-mono">11.1, 11.2</td>
                      <td className="p-3">Review Exercise 11</td>
                      <td className="p-3 text-center font-bold">3</td>
                    </tr>
                    <tr className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold">12</td>
                      <td className="p-3 font-extrabold text-white">Information Handling</td>
                      <td className="p-3 font-mono">12.1, 12.2</td>
                      <td className="p-3">Review Exercise 12</td>
                      <td className="p-3 text-center font-bold">3</td>
                    </tr>
                    <tr className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-bold">13</td>
                      <td className="p-3 font-extrabold text-white">Probability</td>
                      <td className="p-3 font-mono">13.1, 13.2</td>
                      <td className="p-3">Review Exercise 13</td>
                      <td className="p-3 text-center font-bold">3</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            
            <div className="bg-indigo-950/40 p-4 rounded-xl border border-indigo-500/20 text-[11px] leading-relaxed space-y-1">
              <span className="font-extrabold text-cyan-300 block">🤖 Trained Gemini AI Routing Strategy Enabled</span>
              <p className="text-blue-100/80">
                The Gemini AI evaluation core is trained on this exact 13-unit sequence. When a student completes an assignment pointing to the final item or the <strong>Review Exercise</strong> of any Unit, the AI recognizes this completed milestone and delivers specialized congratulations, encouraging the student as they successfully unlock the next phase of the curriculum.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* SYLLABUS TREE EXPLORER */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-md space-y-4">
            <h3 className="font-bold text-base text-black">Syllabus Structure Explorer</h3>
            <p className="text-xs text-black/70 leading-relaxed">Dynamic outline containing Subjects, Chapters/Units, and Individual Exercise listings.</p>

            <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1 custom-scrollbar">
              {syllabus.subjects.map((sub: any) => (
                <div key={sub.id} className="bg-slate-50 rounded-xl p-4 border-2 border-[#cbd5e1] space-y-3">
                  {(() => {
                    const cls = syllabus.classes.find((c: any) => c.id === sub.classId);
                    const classLabel = cls ? `${cls.name}-${cls.section}` : 'Grade 9-A';
                    return (
                      <div className="flex justify-between items-center pb-2 border-b-2 border-[#cbd5e1]">
                        <span className="font-black text-xs text-[#002ba5] bg-blue-50 px-2.5 py-1 rounded-lg uppercase">
                          {sub.name} ({classLabel})
                        </span>
                      </div>
                    );
                  })()}

                  <div className="space-y-2.5 pl-3">
                    {syllabus.units.filter((u: any) => u.subjectId === sub.id).map((unit: any) => (
                      <div key={unit.id} className="space-y-1.5">
                        <span className="font-black text-xs text-black block">📂 {unit.name}</span>
                        <div className="grid grid-cols-2 gap-2 pl-4">
                          {syllabus.exercises.filter((e: any) => e.unitId === unit.id).map((ex: any) => (
                            <span key={ex.id} className="bg-white border-2 border-[#cbd5e1] text-[11px] font-bold text-black px-3 py-1.5 rounded-lg flex items-center justify-between">
                              <span>📝 {ex.name}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* DYNAMIC SYLLABUS BUILDER */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-md space-y-6">
            
            {/* SUBJECT CREATOR */}
            <form onSubmit={createSubject} className="space-y-2.5 pb-4 border-b-2 border-slate-100">
              <span className="text-[10px] font-black text-black/60 uppercase block">Step 1: Create Subject</span>
              <div className="flex gap-2">
                <input 
                  type="text"
                  required
                  placeholder="Subject Name (e.g. Physics)"
                  value={newSubjName}
                  onChange={(e) => setNewSubjName(e.target.value)}
                  className="flex-1 bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-1.5 text-xs outline-none focus:border-[#002ba5] text-black font-semibold"
                />
                <button type="submit" className="bg-[#002ba5] hover:bg-blue-800 text-white text-xs font-black px-3.5 py-1.5 rounded-xl cursor-pointer"><Plus size={14}/></button>
              </div>
            </form>

            {/* UNIT CREATOR */}
            <form onSubmit={createUnit} className="space-y-2.5 pb-4 border-b-2 border-slate-100">
              <span className="text-[10px] font-black text-black/60 uppercase block">Step 2: Create Unit/Chapter</span>
              <div className="flex gap-2 flex-wrap sm:flex-nowrap">
                <select 
                  required
                  value={selectedSubjId}
                  onChange={(e) => setSelectedSubjId(e.target.value)}
                  className="bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-2 py-1.5 text-xs outline-none focus:border-[#002ba5] text-black font-bold"
                >
                  <option value="">Select Subject</option>
                  {syllabus.subjects.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <input 
                  type="text"
                  required
                  placeholder="Unit Title"
                  value={newUnitName}
                  onChange={(e) => setNewUnitName(e.target.value)}
                  className="flex-1 bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-1.5 text-xs outline-none focus:border-[#002ba5] text-black font-semibold"
                />
                <button type="submit" className="bg-[#002ba5] hover:bg-blue-800 text-white text-xs font-black px-3.5 py-1.5 rounded-xl cursor-pointer"><Plus size={14}/></button>
              </div>
            </form>

            {/* EXERCISE CREATOR */}
            <form onSubmit={createExercise} className="space-y-2.5 pb-4 border-b-2 border-slate-100">
              <span className="text-[10px] font-black text-black/60 uppercase block">Step 3: Create Exercise</span>
              <div className="flex gap-2 flex-wrap sm:flex-nowrap">
                <select 
                  required
                  value={selectedUnitId}
                  onChange={(e) => setSelectedUnitId(e.target.value)}
                  className="bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-2 py-1.5 text-xs outline-none focus:border-[#002ba5] text-black font-bold"
                >
                  <option value="">Select Unit</option>
                  {syllabus.units.map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
                <input 
                  type="text"
                  required
                  placeholder="Exercise Name (e.g. Exercise 1.3)"
                  value={newExName}
                  onChange={(e) => setNewExName(e.target.value)}
                  className="flex-1 bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-1.5 text-xs outline-none focus:border-[#002ba5] text-black font-semibold"
                />
                <button type="submit" className="bg-[#002ba5] hover:bg-blue-800 text-white text-xs font-black px-3.5 py-1.5 rounded-xl cursor-pointer"><Plus size={14}/></button>
              </div>
            </form>

            {/* ASSIGNMENT CREATOR PUBLISHER */}
            <form onSubmit={publishAssignment} className="space-y-3">
              <span className="text-[10px] font-black text-black/60 uppercase block">Step 4: Publish Homework Assignment</span>
              <div className="grid grid-cols-2 gap-2">
                <select 
                  required
                  value={newAssignExId}
                  onChange={(e) => setNewAssignExId(e.target.value)}
                  className="bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-2 py-1.5 text-xs outline-none focus:border-[#002ba5] text-black font-semibold col-span-2"
                >
                  <option value="">Select Target Exercise Link</option>
                  {syllabus.exercises.map((e: any) => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
                <input 
                  type="text"
                  required
                  placeholder="Assignment Headline/Topic"
                  value={newAssignTitle}
                  onChange={(e) => setNewAssignTitle(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-1.5 text-xs outline-none focus:border-[#002ba5] text-black font-semibold col-span-2"
                />
                <input 
                  type="date"
                  required
                  value={newAssignDeadlineDate}
                  onChange={(e) => setNewAssignDeadlineDate(e.target.value)}
                  className="bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-1.5 text-xs outline-none focus:border-[#002ba5] text-black font-semibold"
                />
                <input 
                  type="time"
                  required
                  value={newAssignDeadlineTime}
                  onChange={(e) => setNewAssignDeadlineTime(e.target.value)}
                  className="bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-1.5 text-xs outline-none focus:border-[#002ba5] text-black font-semibold"
                />
              </div>
              <textarea 
                rows={2}
                placeholder="Brief guidelines / criteria instructions..."
                value={newAssignDesc}
                onChange={(e) => setNewAssignDesc(e.target.value)}
                className="w-full bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#002ba5] text-black font-semibold"
              />
              <button 
                type="submit" 
                className="w-full bg-[#002ba5] hover:bg-blue-800 text-white font-black py-2.5 px-4 rounded-xl shadow transition-transform transform active:scale-95 text-xs cursor-pointer"
              >
                Publish Assignment to Class Dashboard
              </button>
            </form>
          </div>

        </div>
      </div>
      )}

      {/* AI WINNERS REWARDS PORTAL */}
      {activeTab === 'rewards' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="font-bold text-base text-black flex items-center gap-2">
                <Award className="text-[#002ba5]" size={18} />
                AI-Powered Weekly Reward Forecaster
              </h3>
              <p className="text-xs text-black/70 leading-relaxed mt-1">Runs multidimensional analysis on attendance rates, submission speeds, error frequencies, and handwriting clarity to forecast weekly positions.</p>
            </div>
            <button 
              onClick={generateWeeklyWinners}
              disabled={predicting}
              className="bg-[#002ba5] hover:bg-blue-800 text-white font-black text-xs px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
            >
              {predicting ? (
                <>
                  <Sparkles className="animate-spin text-white" size={16}/>
                  Analyzing Matrix...
                </>
              ) : (
                <>
                  <Sparkles size={16}/>
                  Generate Weekly Winners
                </>
              )}
            </button>
          </div>

          {winnerReport && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
              {winnerReport.winners.map((win: any) => (
                <div key={win.position} className="bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-md relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute -top-4 -right-4 w-20 h-20 bg-blue-50 rounded-full"></div>
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <span className="bg-[#002ba5] text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                        {win.position === 1 ? '🥇 1st Place' : win.position === 2 ? '🥈 2nd Place' : '🥉 3rd Place'}
                      </span>
                      <span className="font-black text-[#002ba5] text-base">{win.score}/100</span>
                    </div>

                    <div className="flex items-center gap-3.5 mb-4">
                      <UserAvatar name={win.name} role="student" size="md" />
                      <div>
                        <h4 className="font-black text-sm text-black leading-none">{win.name}</h4>
                        <span className="text-[10px] text-[#002ba5] font-black mt-1 inline-block">
                          {win.position === 1 ? 'Advanced Data Structures' : win.position === 2 ? 'Applied Machine Learning' : 'System Architecture'}
                        </span>
                      </div>
                    </div>

                    <div className="border-t-2 border-slate-100 pt-3 text-[11px] leading-relaxed text-black">
                      <span className="font-black text-[#002ba5] block mb-1">💡 AI Winner Rationale</span>
                      "{win.reason}"
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* LOGIN SESSION AUDITING */}
      {activeTab === 'sessions' && (
        <div className="bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-md space-y-4">
          <h3 className="font-black text-base text-black">Login Activity Audit Logs</h3>
          <p className="text-xs text-black/70 leading-relaxed">Real-time logins audit showing operating systems, IP channels, and device layouts.</p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs text-black">
              <thead>
                <tr className="border-b-2 border-[#cbd5e1] text-black uppercase text-[10px] font-black">
                  <th className="py-2">User Email</th>
                  <th className="py-2">Role</th>
                  <th className="py-2">Login Time</th>
                  <th className="py-2">OS / Browser</th>
                  <th className="py-2">IP Address</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="font-bold text-black divide-y-2 divide-slate-100">
                {sessions.map((sess) => (
                  <tr key={sess.id}>
                    <td className="py-3 font-black">{sess.userEmail}</td>
                    <td className="py-3 uppercase text-[10px] font-black text-[#002ba5]">{sess.role}</td>
                    <td className="py-3">{sess.loginDate} at {sess.loginTime}</td>
                    <td className="py-3">{sess.os} • {sess.browser}</td>
                    <td className="py-3 font-mono text-[#002ba5]">{sess.ipAddress}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${sess.status === 'Online' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-slate-200 text-slate-700'}`}>
                        {sess.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AI EXCEL SPREADSHEET PORTAL */}
      {activeTab === 'excel' && (
        <AIExcelAnalyzer user={user} />
      )}

    </div>
  );
};
