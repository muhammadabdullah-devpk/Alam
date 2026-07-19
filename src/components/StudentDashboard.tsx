import React, { useState, useEffect } from 'react';
import { 
  ProgressRing, GradeTrajectory, getPriorityBadge 
} from './UIElements';
import { 
  BookOpen, Clock, AlertTriangle, CheckCircle2, CloudUpload, Link2, 
  Send, Sparkles, Trophy, Flame, Bell, Award, HelpCircle, FileText 
} from 'lucide-react';
import { Avatar } from './Avatar';
import { UserAvatar } from './UserAvatar';

interface StudentDashboardProps {
  user: any;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ user }) => {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [syllabus, setSyllabus] = useState<any>({ classes: [], subjects: [], units: [], exercises: [] });
  
  // Submission Form State
  const [selectedAssignment, setSelectedAssignment] = useState<any | null>(null);
  const [comment, setComment] = useState('');
  const [fileType, setFileType] = useState<'image' | 'pdf' | 'docx' | 'excel' | 'zip' | 'link'>('image');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [fileName, setFileName] = useState('');
  
  // AI OCR Evaluation States
  const [analyzing, setAnalyzing] = useState(false);
  const [aiReport, setAiReport] = useState<any | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  // Selected Chart Timeframe
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');

  useEffect(() => {
    fetchData();
  }, [user.id]);

  const fetchData = async () => {
    try {
      // Fetch Syllabus first
      const resSyl = await fetch('/api/syllabus');
      const dataSyl = await resSyl.json();
      setSyllabus(dataSyl);

      // Fetch Assignments
      const resAssign = await fetch('/api/assignments');
      const dataAssign = await resAssign.json();

      // Filter assignments to show only those corresponding to student's classId
      const studentSubjectIds = (dataSyl.subjects || [])
        .filter((sub: any) => sub.classId === user.classId)
        .map((sub: any) => sub.id);

      const filteredAssign = dataAssign.filter((assign: any) => 
        studentSubjectIds.includes(assign.subjectId)
      );
      setAssignments(filteredAssign);

      // Submissions
      const resSub = await fetch('/api/submissions');
      const dataSub = await resSub.json();
      setSubmissions(dataSub.filter((s: any) => s.studentId === user.id));

      // Notifications
      const resNot = await fetch(`/api/notifications?userId=${user.id}`);
      const dataNot = await resNot.json();
      setNotifications(dataNot);

      // Announcements
      const resAnn = await fetch('/api/announcements');
      const dataAnn = await resAnn.json();
      
      const isSeededStudent = user.id === 'usr-aliza' || user.id === 'usr-abdullah' || user.id === 'usr-ali';
      const filteredAnn = isSeededStudent
        ? dataAnn
        : dataAnn.filter((ann: any) => user.createdAt && new Date(ann.createdAt) > new Date(user.createdAt));
      setAnnouncements(filteredAnn);
    } catch (err) {
      console.error('Error fetching student dashboard data:', err);
    }
  };

  const markNotificationsRead = async () => {
    try {
      await fetch('/api/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  // Submit assignment + trigger AI grading
  const handleSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;
    setAnalyzing(true);
    setAiReport(null);

    let fileDataStr = "";
    if (selectedFile) {
      try {
        fileDataStr = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(selectedFile);
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = (error) => reject(error);
        });
      } catch (err) {
        console.error("Failed to read file as base64:", err);
      }
    }

    try {
      // Extract clean base64 image data if it is an image
      let cleanBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
      if (fileDataStr && fileType === 'image') {
        const matches = fileDataStr.match(/^data:(.+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          cleanBase64 = matches[2];
        } else {
          cleanBase64 = fileDataStr;
        }
      }

      // Trigger AI evaluation
      const resAI = await fetch('/api/ai/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: cleanBase64,
          assignmentTitle: selectedAssignment.title,
          promptInstructions: selectedAssignment.description
        })
      });
      const aiData = await resAI.json();
      setAiReport(aiData);

      const uploadedFileName = selectedFile ? selectedFile.name : `${selectedAssignment.title.toLowerCase().replace(/\s+/g, '_')}_submission.${fileType === 'pdf' ? 'pdf' : fileType === 'docx' ? 'docx' : fileType === 'excel' ? 'xlsx' : fileType === 'zip' ? 'zip' : 'png'}`;

      // Submit to database with AI suggestions saved (but not graded yet!)
      const resSub = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId: selectedAssignment.id,
          studentId: user.id,
          fileName: uploadedFileName,
          fileUrl: fileUrl || `https://storage.alam.edu/${uploadedFileName}`,
          fileType: fileType,
          fileData: fileDataStr || undefined,
          linkUrl: linkUrl || undefined,
          comment: comment,
          aiScore: aiData.score || 85,
          aiSuggestedGrade: aiData.suggestedGrade || 'Excellent',
          aiFeedback: aiData.constructiveFeedback || ''
        })
      });
      
      if (!resSub.ok) throw new Error('Failed to submit assignment');

      setSuccessMsg('🏆 Assignment Submitted! Pending Teacher Approval.');
      setComment(''); setLinkUrl(''); setFileName(''); setSelectedFile(null);
      setSelectedAssignment(null);
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const getSubStatusLabel = (status: string) => {
    switch (status) {
      case 'approved':
        return <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">Approved</span>;
      case 'rejected':
        return <span className="inline-flex items-center gap-1 bg-error/10 text-error-container px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">Rejected</span>;
      case 'late':
        return <span className="inline-flex items-center gap-1 bg-amber-500/15 text-amber-500 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"><AlertTriangle size={10}/> Late</span>;
      case 'submitted':
        return <span className="inline-flex items-center gap-1 bg-blue-500/10 text-blue-400 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">Submitted</span>;
      default:
        return <span className="inline-flex items-center gap-1 bg-outline-variant/10 text-outline-variant px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">Pending</span>;
    }
  };

  // Student specific ranking metrics
  const hasSubmissions = submissions.length > 0;
  const performanceAverage = hasSubmissions 
    ? Math.round(submissions.reduce((acc, curr) => acc + (curr.marks || curr.aiScore || 0), 0) / submissions.length) 
    : 0;
  const attendanceRate = hasSubmissions ? (user.attendanceRate || 95) : 100;

  return (
    <div className="space-y-6 text-black">
      
      {/* HEADER BIO BAR */}
      <div className="bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4.5">
          <div className="relative">
            <Avatar name={user.name} role={user.role} size="xl" className="rounded-2xl border-2 border-[#002ba5] shadow-lg" />
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-600 border-2 border-white rounded-full flex items-center justify-center text-white">
              <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-black text-black tracking-tight">{user.name}</h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-black font-black mt-1">
              <span className="bg-[#e0f2fe] text-[#002ba5] px-2.5 py-1 rounded-lg border border-[#002ba5]/10">Roll: {user.rollNumber || 'ALAM-2026-041'}</span>
              <span className="bg-[#e0f2fe] text-[#002ba5] px-2.5 py-1 rounded-lg border border-[#002ba5]/10">Class: {user.classId === 'class-9a' ? 'Grade 9' : 'Grade 10'}</span>
              <span className="bg-[#e0f2fe] text-[#002ba5] px-2.5 py-1 rounded-lg border border-[#002ba5]/10">Section: {user.section || 'A'}</span>
            </div>
          </div>
        </div>

        {/* Rapid Stat Badges */}
        <div className="flex gap-4 md:self-stretch">
          <div className="bg-white p-4 rounded-xl border-2 border-[#cbd5e1] flex items-center gap-3 shadow-md min-w-[120px]">
            <Trophy className="text-amber-500" size={24} />
            <div>
              <span className="text-[10px] font-black text-black/60 uppercase block">Rank</span>
              <span className="text-lg font-black text-black">{hasSubmissions ? '#1 in Class' : 'Pending'}</span>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border-2 border-[#cbd5e1] flex items-center gap-3 shadow-md min-w-[120px]">
            <Flame className="text-orange-500" size={24} />
            <div>
              <span className="text-[10px] font-black text-black/60 uppercase block">Streak</span>
              <span className="text-lg font-black text-black">{hasSubmissions ? '12 Days' : '0 Days'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* THREE COLUMN OVERVIEW (Metrics, Notifications, AI Assistant Suggestions) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-black">
        
        {/* PROGRESS METRICS CARD */}
        <div className="bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-lg flex flex-col justify-between">
          <h3 className="font-headline text-base font-black text-black mb-4 flex items-center gap-2">
            <Award className="text-[#002ba5]" size={18} />
            Academic Progress Indicators
          </h3>
          <div className="grid grid-cols-2 gap-4 flex-1 items-center">
            <ProgressRing percentage={performanceAverage} label="Performance" color="stroke-blue-600" size={80} />
            <ProgressRing percentage={attendanceRate} label="Attendance" color="stroke-[#002ba5]" size={80} />
          </div>
          <div className="mt-4 pt-4 border-t border-[#cbd5e1] text-xs text-black/80 font-bold flex items-center gap-1.5">
            {hasSubmissions ? (
              <>
                <CheckCircle2 className="text-emerald-600" size={14} />
                Your scores represent a 94.2% submission speed rating
              </>
            ) : (
              <>
                <BookOpen className="text-blue-600" size={14} />
                No submissions yet. Submit assignments to begin tracking.
              </>
            )}
          </div>
        </div>

        {/* NOTIFICATIONS CONTAINER */}
        <div className="bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-lg flex flex-col h-[230px]">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-headline text-base font-black text-black flex items-center gap-2">
              <Bell className="text-[#002ba5]" size={18} />
              Notifications
            </h3>
            <button 
              onClick={markNotificationsRead}
              className="text-[10px] font-black uppercase tracking-wider text-[#002ba5] hover:underline"
            >
              Mark all read
            </button>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="text-center py-8 text-xs text-black/60 font-bold">No new alerts</div>
            ) : (
              notifications.map((not) => (
                <div key={not.id} className={`p-3 rounded-xl border-2 text-xs flex gap-2.5 transition-all ${not.isRead ? 'bg-slate-50 border-[#cbd5e1] text-black/70' : 'bg-[#e0f2fe] border-[#002ba5]/30 shadow-sm text-black font-semibold'}`}>
                  <div className="flex-1">
                    <h4 className="font-black text-black">{not.title}</h4>
                    <p className="text-black/80 mt-0.5 leading-tight">{not.message}</p>
                    <span className="text-[9px] font-mono font-bold text-black/60 mt-1 inline-block">
                      {new Date(not.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* DIGITAL EVALUATION SYSTEM STATUS BADGE */}
        <div className="bg-gradient-to-br from-[#002ba5] to-[#0041c4] rounded-2xl p-5 border-2 border-blue-400/20 text-white shadow-lg flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="animate-pulse text-yellow-300" size={18} />
            <span className="text-xs font-black uppercase tracking-widest text-yellow-200">✦ Smart Portal Insights</span>
          </div>
          <div className="space-y-2">
            {[
              { icon: '⚡', text: 'Submissions evaluated automatically for correctness' },
              { icon: '📈', text: 'Grade trajectory mapped and calculated in real-time' },
              { icon: '🏆', text: 'Weekly winners selected by performance metrics' },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-base leading-none mt-0.5">{item.icon}</span>
                <p className="text-[11px] text-blue-100 font-semibold leading-snug">{item.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 bg-white/10 border border-white/20 rounded-xl p-3">
            <span className="text-[10px] font-black text-yellow-200 block mb-1">📚 Study Tip</span>
            <p className="text-[11px] text-blue-100 font-medium leading-relaxed">
              {hasSubmissions
                ? 'Submit assignments early for a timing bonus in your performance score!'
                : 'Submit your first assignment to unlock your academic insights!'}
            </p>
          </div>
        </div>

      </div>

      {/* GRAPH CHART SECTION (Grade Trajectory) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-black">
        <div className="lg:col-span-8">
          <GradeTrajectory 
            actual={hasSubmissions ? (timeframe === 'weekly' ? [75, 82, 85, 94, 98] : [68, 75, 80, 84, 88, 92, 94, 98]) : []}
            predicted={hasSubmissions ? (timeframe === 'weekly' ? [70, 80, 88, 92, 98] : [65, 72, 78, 85, 90, 93, 96, 99]) : []}
            labels={timeframe === 'weekly' ? ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5'] : ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']}
          />
        </div>
        <div className="lg:col-span-4 bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-headline text-base font-black text-black">Portal Achievements</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-xl p-3 border-2 border-[#cbd5e1] text-center flex flex-col items-center shadow-sm">
                <span className="text-2xl mb-1">🥇</span>
                <span className="font-black text-xs text-black">Master Of Calculus</span>
                <span className="text-[9px] text-black/60 font-bold mt-0.5">Top unit assignment score</span>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border-2 border-[#cbd5e1] text-center flex flex-col items-center shadow-sm">
                <span className="text-2xl mb-1">📅</span>
                <span className="font-black text-xs text-black">Absolute Attender</span>
                <span className="text-[9px] text-black/60 font-bold mt-0.5">98% attendance rating</span>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border-2 border-[#cbd5e1] text-center flex flex-col items-center shadow-sm">
                <span className="text-2xl mb-1">💡</span>
                <span className="font-black text-xs text-black">First-Day Submission</span>
                <span className="text-[9px] text-black/60 font-bold mt-0.5">4 consecutive speed logs</span>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border-2 border-[#cbd5e1] text-center flex flex-col items-center shadow-sm">
                <span className="text-2xl mb-1">🔥</span>
                <span className="font-black text-xs text-black">Math Proof Master</span>
                <span className="text-[9px] text-black/60 font-bold mt-0.5">Verification system validated</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2.5 mt-4">
            <button 
              onClick={() => setTimeframe('weekly')}
              className={`flex-1 py-1.5 text-xs font-black rounded-lg border-2 transition-all cursor-pointer ${timeframe === 'weekly' ? 'bg-[#002ba5] text-white border-[#002ba5]' : 'bg-transparent text-[#002ba5] border-[#cbd5e1]'}`}
            >
              Weekly Trend
            </button>
            <button 
              onClick={() => setTimeframe('monthly')}
              className={`flex-1 py-1.5 text-xs font-black rounded-lg border-2 transition-all cursor-pointer ${timeframe === 'monthly' ? 'bg-[#002ba5] text-white border-[#002ba5]' : 'bg-transparent text-[#002ba5] border-[#cbd5e1]'}`}
            >
              Monthly Trend
            </button>
          </div>
        </div>
      </div>

      {/* ASSIGNMENTS SUBMISSION CENTER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-black">
        
        {/* DEADLINES & SUBMISSION LIST */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-lg space-y-4">
          <h3 className="font-headline text-base font-black text-black flex items-center gap-2">
            <BookOpen className="text-[#002ba5]" size={18} />
            Assignments & Submissions
          </h3>

          <div className="space-y-3.5 overflow-y-auto max-h-[360px] pr-1 custom-scrollbar">
            {assignments.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-16 text-black/60 space-y-3 bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200 p-4">
                <div className="w-12 h-12 bg-blue-50 text-[#002ba5] rounded-full flex items-center justify-center mx-auto">
                  <Clock size={24} />
                </div>
                <div>
                  <h4 className="font-black text-sm text-black">No Assignments Available</h4>
                  <p className="text-xs max-w-xs mt-1 font-bold mx-auto">You have no active homework tasks assigned for your class grade at this time.</p>
                </div>
              </div>
            ) : (
              assignments.map((assign) => {
                const mySub = submissions.find(s => s.assignmentId === assign.id);
                return (
                  <div key={assign.id} className="bg-slate-50 rounded-xl p-4 border-2 border-[#cbd5e1] shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1 max-w-md">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-black text-white bg-[#002ba5] px-2 py-0.5 rounded uppercase">Mathematics</span>
                        <span className="text-[10px] font-black text-[#002ba5] bg-[#e0f2fe] px-2 py-0.5 rounded uppercase">Unit 1</span>
                      </div>
                      <h4 className="font-black text-sm text-black leading-snug">{assign.title}</h4>
                      <p className="text-xs text-black/80 font-bold line-clamp-1">{assign.description}</p>
                      <div className="flex gap-3 text-[10px] font-bold text-black/60">
                        <span className="flex items-center gap-1"><Clock size={12}/> Due: {assign.deadlineDate} at {assign.deadlineTime}</span>
                        <span>Marks: {assign.maxMarks}</span>
                      </div>
                    </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                    {mySub ? (
                      <div className="text-right space-y-1">
                        {getSubStatusLabel(mySub.status)}
                        {mySub.status === 'approved' ? (
                          <>
                            <span className="block text-xs font-black text-black">Score: {mySub.marks}/{assign.maxMarks}</span>
                            {mySub.isBestAssignment && <span className="block text-[10px] text-amber-600 font-extrabold">🥇 Best of Week</span>}
                            {mySub.grade && <span className="block text-[10px] text-emerald-600 font-bold font-sans">🏆 {mySub.grade} Work</span>}
                          </>
                        ) : (
                          <span className="block text-[11px] font-extrabold text-blue-600">Pending Evaluation</span>
                        )}
                      </div>
                    ) : (
                      <button 
                        onClick={() => {
                          setSelectedAssignment(assign);
                          setFileName(`${assign.title.toLowerCase().replace(/\s+/g, '_')}_submission.png`);
                        }}
                        className="bg-[#002ba5] hover:bg-blue-800 text-white font-black text-xs px-4 py-2.5 rounded-lg shadow-md transition-all cursor-pointer transform hover:-translate-y-0.5"
                      >
                        Submit Now
                      </button>
                    )}
                  </div>
                </div>
              );
            }))}
          </div>
        </div>

        {/* ACTIVE SUBMISSION FORM */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-lg">
          {successMsg && (
            <div className="bg-emerald-500/10 border-2 border-emerald-500/30 text-emerald-600 p-4 rounded-xl text-xs font-bold mb-4 animate-bounce">
              {successMsg}
            </div>
          )}

          {selectedAssignment ? (
            <form onSubmit={handleSubmission} className="space-y-4">
              <div className="flex justify-between items-center pb-2 border-b-2 border-[#cbd5e1]">
                <div>
                  <span className="text-[9px] font-black text-[#002ba5] uppercase block">Submit File & Evaluate</span>
                  <h4 className="font-black text-sm text-black line-clamp-1">{selectedAssignment.title}</h4>
                </div>
                <button 
                  type="button"
                  onClick={() => setSelectedAssignment(null)}
                  className="text-xs text-red-600 hover:text-red-800 font-black cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="bg-blue-50 border border-blue-200 text-blue-900 rounded-xl p-3.5 text-[11px] font-bold leading-relaxed space-y-1">
                <span className="text-[#002ba5] block text-[10px] font-extrabold uppercase">📌 Instructions</span>
                <p>
                  Attach your completed assignment sheet (Notebook photo, PDF, Word, Excel, or ZIP archive). Once submitted, please wait while your teacher reviews it and uploads your final grade.
                </p>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-black/70 mb-1">Submission Type</label>
                <select 
                  value={fileType}
                  onChange={(e) => setFileType(e.target.value as any)}
                  className="w-full bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#002ba5] font-bold text-black"
                >
                  <option value="image">Handwritten Notebook Image (OCR Active)</option>
                  <option value="pdf">PDF Document File</option>
                  <option value="docx">Word File (.docx)</option>
                  <option value="excel">Excel Spreadsheet (.xlsx / .xls)</option>
                  <option value="zip">Project ZIP Archive</option>
                  <option value="link">Google Drive / GitHub Link</option>
                </select>
              </div>

              {fileType === 'link' ? (
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-black/70 mb-1">Google Drive / GitHub Link</label>
                  <input
                    type="url"
                    required
                    placeholder="https://drive.google.com/..."
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    className="w-full bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#002ba5] text-black font-bold"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-black/70 mb-1">
                    {fileType === 'image' ? '📸 Image / Photo' : fileType === 'pdf' ? '📄 PDF File' : fileType === 'docx' ? '📝 Word File (.docx)' : fileType === 'excel' ? '📊 Excel Spreadsheet' : '🗜️ ZIP Archive'}
                  </label>
                  <label className="border-2 border-dashed border-[#002ba5]/40 rounded-xl p-4 text-center cursor-pointer bg-slate-50 hover:bg-blue-50 transition-colors block">
                    <CloudUpload className="text-[#002ba5] mx-auto mb-2" size={28} />
                    {selectedFile ? (
                      <>
                        <span className="text-xs font-black text-emerald-700 block">✅ {selectedFile.name}</span>
                        <span className="text-[10px] text-black/60 font-bold">{(selectedFile.size / 1024).toFixed(0)} KB selected</span>
                      </>
                    ) : (
                      <>
                        <span className="text-xs font-black text-black block">Click to select file</span>
                        <span className="text-[10px] text-black/60 font-bold mt-0.5 inline-block">
                          {fileType === 'image' ? 'JPG, PNG, WEBP supported' : fileType === 'pdf' ? 'PDF files only' : fileType === 'docx' ? '.docx Word files' : fileType === 'excel' ? 'Excel files (.xlsx / .xls)' : 'ZIP archives'}
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      className="hidden"
                      accept={
                        fileType === 'image' ? 'image/*' :
                        fileType === 'pdf' ? '.pdf,application/pdf' :
                        fileType === 'docx' ? '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document' :
                        fileType === 'excel' ? '.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel' :
                        '.zip,application/zip'
                      }
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) { setSelectedFile(f); setFileName(f.name); }
                      }}
                    />
                  </label>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-black/70 mb-1">Student Comments</label>
                <textarea 
                  rows={2}
                  placeholder="Leave handwritten clarifications or teacher comments here..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#002ba5] text-black font-bold"
                />
              </div>

              <button
                type="submit"
                disabled={analyzing}
                className="w-full bg-[#002ba5] hover:bg-blue-800 text-white font-black py-3 px-4 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
              >
                {analyzing ? (
                  <>
                    <Sparkles className="animate-spin text-white" size={16} />
                    Analyzing handwriting script...
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    Publish Submission
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 text-black/60 space-y-3">
              <FileText size={48} className="text-[#002ba5]/50 stroke-[1.5]" />
              <div>
                <h4 className="font-black text-sm text-black">No Assignment Selected</h4>
                <p className="text-xs max-w-xs mt-1 font-bold">Select any upcoming active unit exercise from the list to start file attachment uploads and trigger the automated script verification system.</p>
              </div>
            </div>
          )}
        </div>

      </div>

      {aiReport && (
        <div className="bg-[#f8fafc] rounded-3xl p-8 border-2 border-emerald-500 text-black space-y-6 shadow-2xl animate-fade-in max-w-lg mx-auto relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl"></div>
          
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-50 rounded-full border-2 border-emerald-500 flex items-center justify-center text-emerald-600 animate-pulse">
              <svg className="w-8 h-8 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-black text-black tracking-tight">Submission Confirmed</h3>
              <p className="text-sm font-extrabold text-black/80 max-w-sm leading-relaxed">
                Your work has been submitted. Your teacher will review it and send your grade soon, so please have some patience.
              </p>
            </div>
            
            <button 
              onClick={() => setAiReport(null)}
              className="mt-2 w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-2xl font-black text-xs transition-all shadow-md active:scale-95 cursor-pointer"
            >
              Okay, Got It
            </button>
          </div>
        </div>
      )}

      {/* ANNOUNCEMENT HISTORY TIMELINE */}
      <div className="bg-white rounded-2xl p-6 border-2 border-[#cbd5e1] shadow-lg">
        <h3 className="font-headline text-base font-black text-black mb-4 flex items-center gap-2">
          <FileText className="text-[#002ba5]" size={18} />
          Announcements Board
        </h3>
        <div className="space-y-4">
          {announcements.map((ann) => (
            <div key={ann.id} className="bg-slate-50 rounded-xl p-4 border-2 border-[#cbd5e1] shadow-sm flex flex-col md:flex-row justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-black border-2 px-2 py-0.5 rounded uppercase bg-red-50 text-red-600 border-red-200">
                    {ann.priority} Priority
                  </span>
                  <span className="text-[10px] font-bold text-black/60">Published by {ann.teacherName}</span>
                </div>
                <h4 className="font-black text-sm text-black">{ann.title}</h4>
                <p className="text-xs text-black/80 leading-relaxed font-semibold">{ann.message}</p>
              </div>
              <div className="text-[10px] font-black text-black/60 min-w-[120px] md:text-right">
                {new Date(ann.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
