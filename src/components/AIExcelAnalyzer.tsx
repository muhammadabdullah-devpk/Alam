import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { 
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, LineChart, Line 
} from 'recharts';
import { 
  FileSpreadsheet, Upload, Download, Sparkles, Sliders, Settings, Eye, 
  CheckCircle2, AlertTriangle, TrendingUp, HelpCircle, Award, RefreshCw, 
  ChevronRight, ArrowUpDown, Filter, Search, Printer, FileText, Check, ShieldAlert,
  School, Plus, Trash2, Calendar, BookOpen, GraduationCap, Clock
} from 'lucide-react';

interface AIExcelAnalyzerProps {
  user: any;
}

interface MathStudent {
  name: string;
  fatherName: string;
  comments: string;
  [key: string]: any;
}

const MATH_UNITS_PRESETS = [
  { unitNumber: 1, name: 'Real Numbers', exercises: ['1.1', '1.2', '1.3'], reviewExercise: 'Review Exercise 1' },
  { unitNumber: 2, name: 'Logarithms', exercises: ['2.1', '2.2', '2.3', '2.4'], reviewExercise: 'Review Exercise 2' },
  { unitNumber: 3, name: 'Set and Functions', exercises: ['3.1', '3.2', '3.3'], reviewExercise: 'Review Exercise 3' },
  { unitNumber: 4, name: 'Factorization and Algebraic Manipulation', exercises: ['4.1', '4.2', '4.3', '4.4'], reviewExercise: 'Review Exercise 4' },
  { unitNumber: 5, name: 'Linear Equations and Inequalities', exercises: ['5.1', '5.2'], reviewExercise: 'Review Exercise 5' },
  { unitNumber: 6, name: 'Trigonometry', exercises: ['6.1', '6.2', '6.3', '6.4', '6.5', '6.6'], reviewExercise: 'Review Exercise 6' },
  { unitNumber: 7, name: 'Coordinate Geometry', exercises: ['7.1', '7.2', '7.3'], reviewExercise: 'Review Exercise 7' },
  { unitNumber: 8, name: 'Logic', exercises: [], reviewExercise: 'Review Exercise 8' },
  { unitNumber: 9, name: 'Similar Figures', exercises: ['9.1', '9.2', '9.3', '9.4'], reviewExercise: 'Review Exercise 9' },
  { unitNumber: 10, name: 'Graphs of Functions', exercises: ['10.1', '10.2'], reviewExercise: 'Review Exercise 10' },
  { unitNumber: 11, name: 'Loci and Construction', exercises: ['11.1', '11.2'], reviewExercise: 'Review Exercise 11' },
  { unitNumber: 12, name: 'Information Handling', exercises: ['12.1', '12.2'], reviewExercise: 'Review Exercise 12' },
  { unitNumber: 13, name: 'Probability', exercises: ['13.1', '13.2'], reviewExercise: 'Review Exercise 13' },
];

// Compute exercisesCount = exercises + 1 (review)
const getExerciseCount = (preset: typeof MATH_UNITS_PRESETS[0]) =>
  preset.exercises.length + 1;  // +1 for review exercise

const generateAutoRemark = (student: MathStudent, assignmentCount: number) => {
  const scores: string[] = [];
  for (let i = 1; i <= assignmentCount; i++) {
    const val = student[`assignment${i}`];
    if (val) scores.push(val);
  }
  const bestCount = scores.filter(s => s?.includes('BEST')).length;
  const worstCount = scores.filter(s => s?.includes('WORST')).length;
  const lateCount = scores.filter(s => s?.includes('Late')).length;

  if (scores.length === 0) return 'No assignments evaluated.';
  if (bestCount === scores.length) return 'Outstanding student. Extremely regular, clear handwriting, and fully correct proofs.';
  if (bestCount >= scores.length * 0.7) {
    return lateCount > 0 
      ? 'Shows excellent understanding, but needs to work on submission timing.' 
      : 'Excellent concepts and very high quality of work. Keep it up.';
  }
  if (worstCount === scores.length) return 'Urgent attention required. Student has struggled with all basic steps and exercise proofs.';
  if (worstCount >= scores.length * 0.5) return 'Needs extra homework drills and concepts reinforcement in extra-classes.';
  if (lateCount > 1) return 'Concept is average, but frequent delays in submissions are slowing down overall progress.';
  return 'Regular performance. The concepts are mostly clear, needs minor proof revisions.';
};

const DEFAULT_COHORT: MathStudent[] = [
  { name: 'Aliza Vance', fatherName: 'George Vance', assignment1: 'BEST', assignment2: 'BEST', assignment3: 'BEST', assignment4: 'BEST', assignment5: 'BEST', assignment6: 'BEST', assignment7: 'BEST', assignment8: 'BEST', assignment9: 'BEST', assignment10: 'BEST', comments: '' },
  { name: 'Danial Ahmed', fatherName: 'Ahmed Ali', assignment1: 'BEST', assignment2: 'AVERAGE', assignment3: 'BEST', assignment4: 'BEST', assignment5: 'AVERAGE', assignment6: 'BEST', assignment7: 'AVERAGE', assignment8: 'BEST', assignment9: 'BEST', assignment10: 'AVERAGE', comments: '' },
  { name: 'Zainab Fatima', fatherName: 'Muhammad Ali', assignment1: 'BEST', assignment2: 'AVERAGE', assignment3: 'AVERAGE', assignment4: 'BEST (Late)', assignment5: 'BEST', assignment6: 'AVERAGE', assignment7: 'BEST (Late)', assignment8: 'BEST', assignment9: 'AVERAGE', assignment10: 'BEST', comments: '' },
  { name: 'Abdullah Omar', fatherName: 'Omar Qureshi', assignment1: 'AVERAGE', assignment2: 'AVERAGE', assignment3: 'WORST', assignment4: 'AVERAGE', assignment5: 'AVERAGE', assignment6: 'AVERAGE', assignment7: 'AVERAGE', assignment8: 'WORST', assignment9: 'AVERAGE', assignment10: 'AVERAGE', comments: '' },
  { name: 'Sara Qazi', fatherName: 'Qazi Majid', assignment1: 'WORST', assignment2: 'WORST', assignment3: 'AVERAGE', assignment4: 'WORST (Late)', assignment5: 'WORST', assignment6: 'WORST', assignment7: 'WORST', assignment8: 'AVERAGE', assignment9: 'WORST (Late)', assignment10: 'WORST', comments: '' }
];

export const AIExcelAnalyzer: React.FC<AIExcelAnalyzerProps> = ({ user }) => {
  // Mode selection: interactive console vs bulk file upload
  const [activeConsoleMode, setActiveConsoleMode] = useState<'interactive' | 'uploader'>('interactive');

  // Math syllabus settings states
  const [selectedUnitPreset, setSelectedUnitPreset] = useState<number>(1);
  const [customUnitName, setCustomUnitName] = useState<string>('Quadratic Equations');
  const [exerciseCount, setExerciseCount] = useState<number>(6);
  const [assignmentCount, setAssignmentCount] = useState<number>(3);

  // Interactive student performance states
  const [studentsList, setStudentsList] = useState<MathStudent[]>(DEFAULT_COHORT);
  const [newStudentName, setNewStudentName] = useState<string>('');
  const [newStudentFatherName, setNewStudentFatherName] = useState<string>('');

  // Bulk File states
  const [fileHeaders, setFileHeaders] = useState<string[]>([]);
  const [rawUploadedRows, setRawUploadedRows] = useState<any[]>([]);
  const [isMapping, setIsMapping] = useState<boolean>(false);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({
    studentName: '',
    fatherName: '',
    assignment1: '',
    assignment2: '',
    assignment3: '',
    assignment4: '',
    assignment5: '',
    comments: ''
  });

  // Display filter states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [gradeFilter, setGradeFilter] = useState<string>('ALL');
  const [sortField, setSortField] = useState<string>('aiScore');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);

  // Result payloads
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Preset changer — auto-calculates assignments based on exercise count
  const handlePresetChange = (presetNum: number) => {
    setSelectedUnitPreset(presetNum);
    const preset = MATH_UNITS_PRESETS.find(p => p.unitNumber === presetNum);
    if (preset) {
      setCustomUnitName(preset.name);
      const totalExercises = getExerciseCount(preset); // exercises + review
      setExerciseCount(totalExercises);
      // Set assignment milestones = total exercise blocks (each exercise is 1 assignment)
      const count = Math.min(totalExercises, 10);
      setAssignmentCount(count);
      // Update all remarks for current students list
      const updated = studentsList.map(s => ({
        ...s,
        comments: generateAutoRemark(s, count)
      }));
      setStudentsList(updated);
    }
  };

  // Add a student to the interactive grid
  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;
    const newStud: MathStudent = {
      name: newStudentName.trim(),
      fatherName: newStudentFatherName.trim() || 'N/A',
      comments: ''
    };
    for (let i = 1; i <= 10; i++) {
      newStud[`assignment${i}`] = 'AVERAGE';
    }
    newStud.comments = generateAutoRemark(newStud, assignmentCount);
    setStudentsList([...studentsList, newStud]);
    setNewStudentName('');
    setNewStudentFatherName('');
  };

  // Delete student from interactive grid
  const handleDeleteStudent = (index: number) => {
    const list = [...studentsList];
    list.splice(index, 1);
    setStudentsList(list);
    if (selectedStudent && selectedStudent.name === studentsList[index].name) {
      setSelectedStudent(null);
    }
  };

  // Reset grid
  const handleResetGrid = () => {
    if (confirm('Are you sure you want to reset the grid to default demo students?')) {
      setStudentsList(DEFAULT_COHORT);
    }
  };

  // CSV/Spreadsheet drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        if (json.length === 0) {
          alert('Spreadsheet is empty!');
          return;
        }

        const headers = json[0].map((h: any) => String(h).trim());
        const rows = json.slice(1)
          .filter((row: any) => row.some((cell: any) => cell !== undefined && cell !== ''))
          .map((row: any) => {
            const obj: any = {};
            headers.forEach((h: string, idx: number) => {
              obj[h] = row[idx] !== undefined ? row[idx] : '';
            });
            return obj;
          });

        setFileHeaders(headers);
        setRawUploadedRows(rows);
        autoMapHeaders(headers);
        setIsMapping(true);
      } catch (err) {
        console.error(err);
        alert('Failed to parse file. Make sure it is a valid CSV or XLSX file.');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const autoMapHeaders = (headers: string[]) => {
    const mapping: Record<string, string> = {
      studentName: '',
      fatherName: '',
      assignment1: '',
      assignment2: '',
      assignment3: '',
      assignment4: '',
      assignment5: '',
      comments: ''
    };

    const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

    headers.forEach(h => {
      const c = clean(h);
      if (c.includes('father') || c.includes('parent') || c.includes('fathersname') || c.includes('fathername') || c.includes('guardian')) {
        mapping.fatherName = h;
      } else if (c.includes('name') || c.includes('student') || c.includes('fullname') || c.includes('pupil')) {
        mapping.studentName = h;
      } else if (c.includes('assign1') || c.includes('assignment1') || c.includes('hw1') || (c.includes('assign') && c.includes('1'))) {
        mapping.assignment1 = h;
      } else if (c.includes('assign2') || c.includes('assignment2') || c.includes('hw2') || (c.includes('assign') && c.includes('2'))) {
        mapping.assignment2 = h;
      } else if (c.includes('assign3') || c.includes('assignment3') || c.includes('hw3') || (c.includes('assign') && c.includes('3'))) {
        mapping.assignment3 = h;
      } else if (c.includes('assign4') || c.includes('assignment4') || c.includes('hw4') || (c.includes('assign') && c.includes('4'))) {
        mapping.assignment4 = h;
      } else if (c.includes('assign5') || c.includes('assignment5') || c.includes('hw5') || (c.includes('assign') && c.includes('5'))) {
        mapping.assignment5 = h;
      } else if (c.includes('comment') || c.includes('feedback') || c.includes('remark') || c.includes('note')) {
        mapping.comments = h;
      }
    });

    // Fallbacks
    headers.forEach(h => {
      const c = clean(h);
      if (!mapping.studentName && c.includes('name')) mapping.studentName = h;
    });

    setColumnMapping(mapping);
  };

  // Convert uploaded spreadsheet rows into Math students grid
  const handleApplyUploadedMapping = () => {
    const imported: MathStudent[] = rawUploadedRows.map(row => {
      return {
        name: row[columnMapping.studentName] || 'Imported Student',
        fatherName: row[columnMapping.fatherName] || 'N/A',
        assignment1: row[columnMapping.assignment1] || 'AVERAGE',
        assignment2: row[columnMapping.assignment2] || 'AVERAGE',
        assignment3: row[columnMapping.assignment3] || 'AVERAGE',
        assignment4: row[columnMapping.assignment4] || 'AVERAGE',
        assignment5: row[columnMapping.assignment5] || 'AVERAGE',
        comments: row[columnMapping.comments] || ''
      };
    });
    setStudentsList(imported);
    setIsMapping(false);
    setActiveConsoleMode('interactive');
  };

  // Run AI evaluation call
  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    setSelectedStudent(null);
    
    // Package dynamic assignments according to assignmentCount state
    const formattedStudents = studentsList.map(s => {
      const payloadObj: any = {
        name: s.name,
        fatherName: s.fatherName || 'N/A',
        comments: s.comments
      };
      
      for (let i = 1; i <= assignmentCount; i++) {
        const key = `assignment${i}` as keyof MathStudent;
        payloadObj[`assignment${i}`] = s[key] || 'AVERAGE';
      }
      return payloadObj;
    });

    const unitInfo = {
      unitNumber: selectedUnitPreset,
      unitName: customUnitName,
      exerciseRange: `1-${exerciseCount}`
    };

    try {
      const res = await fetch('/api/ai/analyze-excel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          students: formattedStudents,
          unitInfo
        })
      });
      const data = await res.json();
      if (data.success) {
        setAnalysisResult(data);
      } else {
        alert('Server returned an error during AI math analysis.');
      }
    } catch (err) {
      console.error(err);
      alert('Network failure processing Math AI analysis.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleExportCSV = () => {
    if (!analysisResult) return;
    const assignmentHeaders = Array.from({ length: assignmentCount }, (_, i) => `Assignment ${i + 1}`).join(',');
    
    let csvContent = "data:text/csv;charset=utf-8," 
      + `Student Name,Father Name,${assignmentHeaders},Consistency %,Improvement Trend %,Normalized standing,AI Math Score %,Diagnostic Standings\n`;
      
    analysisResult.students.forEach((s: any) => {
      const gradesStr = s.parsedGrades.map((g: any) => `"${g.rawGrade}"`).join(',');
      csvContent += `"${s.name}","${s.fatherName || 'N/A'}",${gradesStr},${s.consistency},${s.improvement},"${s.normalizedGrade}",${s.aiScore},"${s.whySelected.replace(/"/g, '""')}"\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ALAM_Math_Unit${selectedUnitPreset}_AI_Report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportExcel = () => {
    if (!analysisResult) return;
    
    const rows = analysisResult.students.map((s: any) => {
      const exportObj: any = {
        'Student Name': s.name,
        'Father Name': s.fatherName || 'N/A'
      };
      s.parsedGrades.forEach((g: any, idx: number) => {
        exportObj[`Assignment ${idx + 1}`] = g.rawGrade;
      });
      exportObj['Consistency Index (%)'] = s.consistency;
      exportObj['Improvement Index (%)'] = s.improvement;
      exportObj['Normalized Category'] = s.normalizedGrade;
      exportObj['AI Math Score (%)'] = s.aiScore;
      exportObj['Deep Pedagogical Standing'] = s.whySelected;
      return exportObj;
    });

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Math AI Standings");
    XLSX.writeFile(wb, `ALAM_Academy_Math_Unit${selectedUnitPreset}_Report_${Date.now()}.xlsx`);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  // Filter and sort students
  const getProcessedStudents = () => {
    if (!analysisResult) return [];
    return analysisResult.students
      .filter((s: any) => {
        const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesGrade = gradeFilter === 'ALL' || s.normalizedGrade === gradeFilter;
        return matchesSearch && matchesGrade;
      })
      .sort((a: any, b: any) => {
        let valA = a[sortField];
        let valB = b[sortField];
        if (typeof valA === 'string') {
          return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return sortAsc ? (valA - valB) : (valB - valA);
      });
  };

  // Compute charts data
  const getGradePieData = () => {
    if (!analysisResult) return [];
    const counts = { BEST: 0, AVERAGE: 0, WORST: 0 };
    analysisResult.students.forEach((s: any) => {
      counts[s.normalizedGrade as 'BEST' | 'AVERAGE' | 'WORST']++;
    });
    return [
      { name: 'BEST Performance', value: counts.BEST, color: '#10b981' },
      { name: 'AVERAGE Performance', value: counts.AVERAGE, color: '#002ba5' },
      { name: 'WORST Performance', value: counts.WORST, color: '#ef4444' }
    ];
  };

  const getTopPerformersBarData = () => {
    if (!analysisResult) return [];
    return [...analysisResult.students]
      .sort((a: any, b: any) => b.aiScore - a.aiScore)
      .slice(0, 5)
      .map((s: any) => ({
        name: s.name.split(' ')[0],
        score: s.aiScore
      }));
  };

  const getSyllabusTrendLineData = () => {
    if (!analysisResult || !analysisResult.students.length) return [];
    
    const length = analysisResult.students.length;
    const totals = Array.from({ length: assignmentCount }, () => 0);
    
    analysisResult.students.forEach((s: any) => {
      s.parsedGrades.forEach((g: any, idx: number) => {
        if (idx < assignmentCount) {
          totals[idx] += g.score;
        }
      });
    });

    return totals.map((sum, idx) => ({
      name: `Assignment ${idx + 1}`,
      Average: Math.round(sum / length)
    }));
  };

  const downloadSampleTemplate = () => {
    let csvContent = "data:text/csv;charset=utf-8," 
      + "Student Name,Father Name,Assignment 1,Assignment 2,Assignment 3,Comments\n"
      + "Zainab Fatima,Muhammad Ali,BEST,AVERAGE,BEST,Exemplary analytical math proofs formulation\n"
      + "Danial Ahmed,Ahmed Ali,BEST,BEST,BEST,Demonstrated flawless exercise solutions\n"
      + "Hamza Khan,Khan Muhammad,AVERAGE,WORST,AVERAGE,Shows some algebra slips but good try\n"
      + "Aliza Vance,George Vance,BEST,BEST,AVERAGE (Late),Extremely fast logic calculations\n"
      + "Asad Omar,Omar Qureshi,WORST,WORST,WORST (Late),Struggles with basic formulas, needs review\n"
      + "Sara Qazi,Qazi Majid,WORST,AVERAGE,WORST,Homework is incomplete occasionally";
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "ALAM_Academy_Math_Roster_Template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const currentStudents = getProcessedStudents();

  return (
    <div className="space-y-6 text-black">
      
      {/* MATH DIAGNOSTIC HERO HUB */}
      <div className="bg-gradient-to-r from-[#002ba5] to-blue-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-12 -translate-y-12">
          <GraduationCap size={360} />
        </div>
        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-2 bg-white/20 w-fit px-3.5 py-1.5 rounded-full text-xs font-extrabold tracking-wider uppercase">
            <Sparkles size={14} className="text-yellow-300 animate-pulse" />
            Designed Specially for Math Education
          </div>
          <h2 className="text-3xl font-black tracking-tight">ALAM Math Performance & Evaluator Suite</h2>
          <p className="text-xs text-white/95 font-bold max-w-2xl leading-relaxed">
            Configure units, set exercise milestones, and directly evaluate students as BEST, AVERAGE, or WORST cases. Late submissions automatically incur custom score penalties. Click to analyze with high-level system algorithms.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button 
              onClick={() => {
                setAnalysisResult(null);
                setActiveConsoleMode('interactive');
                setIsMapping(false);
              }}
              className="bg-white hover:bg-slate-100 text-[#002ba5] font-black text-xs px-4.5 py-2.5 rounded-xl shadow transition-transform transform active:scale-95 flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={13} />
              Reset Console Settings
            </button>
            <button 
              onClick={downloadSampleTemplate}
              className="bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all border border-white/20 flex items-center gap-1.5 cursor-pointer"
            >
              <Download size={13} />
              Download Math CSV Template
            </button>
          </div>
        </div>
      </div>

      {/* SYLLABUS & EVALUATION SCOPE SELECTOR */}
      {!analysisResult && (
        <div className="bg-white rounded-3xl p-6 border-2 border-[#cbd5e1] shadow-lg space-y-6">
          <div className="flex items-center gap-3 border-b-2 border-slate-100 pb-4">
            <div className="p-2.5 rounded-xl bg-blue-50 text-[#002ba5]">
              <BookOpen size={22} className="stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-black text-lg text-black">1. Define Math Syllabus & Scope</h3>
              <p className="text-xs text-black/70 font-semibold mt-0.5">Select a unit and set the number of assignment milestones for this cohort.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Unit selector preset */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-black block">📖 Select Math Unit</label>
              <select
                value={selectedUnitPreset}
                onChange={(e) => handlePresetChange(Number(e.target.value))}
                className="w-full bg-slate-50 border-2 border-[#cbd5e1] focus:border-[#002ba5] rounded-xl px-3 py-2.5 text-xs outline-none text-black font-black"
              >
                {MATH_UNITS_PRESETS.map((p) => (
                  <option key={p.unitNumber} value={p.unitNumber}>
                    Unit {p.unitNumber}: {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Assignments quantity — 1 to 10 */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-black block">📅 Total Assignment Milestones</label>
              <select
                value={assignmentCount}
                onChange={(e) => setAssignmentCount(Number(e.target.value))}
                className="w-full bg-slate-50 border-2 border-[#cbd5e1] focus:border-[#002ba5] rounded-xl px-3 py-2.5 text-xs outline-none text-black font-black"
              >
                {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
                  <option key={n} value={n}>{n} Assignment Milestone{n > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* MODE TABS AND EVALUATION WORKSPACE */}
      {!analysisResult && (
        <div className="bg-white rounded-3xl p-6 border-2 border-[#cbd5e1] shadow-lg space-y-6">
          {/* Tabs */}
          <div className="flex justify-between items-center border-b border-slate-100 pb-3 flex-wrap gap-2">
            <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => { setActiveConsoleMode('interactive'); setIsMapping(false); }}
                className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${activeConsoleMode === 'interactive' ? 'bg-white text-[#002ba5] shadow' : 'text-slate-600 hover:text-black'}`}
              >
                ⚡ Interactive Grid Editor (No File Required)
              </button>
              <button
                onClick={() => { setActiveConsoleMode('uploader'); }}
                className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${activeConsoleMode === 'uploader' ? 'bg-white text-[#002ba5] shadow' : 'text-slate-600 hover:text-black'}`}
              >
                📁 Import from Excel/CSV Spreadsheet
              </button>
            </div>
            
            {activeConsoleMode === 'interactive' && (
              <button 
                onClick={handleResetGrid}
                className="text-xs text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg font-black border border-red-200 transition-colors"
              >
                Reset Grid to Demo Cohort
              </button>
            )}
          </div>

          {/* MODE A: INTERACTIVE GRIDS WITH FORM */}
          {activeConsoleMode === 'interactive' && !isMapping && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h4 className="font-extrabold text-base text-black">2. Input Student Performance Case Ratings</h4>
                  <p className="text-xs text-black/70 font-semibold mt-0.5">Simply type name, select standing for assignments (BEST, AVERAGE, WORST) and optionally add (Late) penalties.</p>
                </div>

                {/* Inline form to add student */}
                <form onSubmit={handleAddStudent} className="flex gap-2 items-center">
                  <input 
                    type="text"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder="Enter student name..."
                    className="bg-slate-50 border-2 border-[#cbd5e1] focus:border-[#002ba5] rounded-xl px-3.5 py-2 text-xs outline-none text-black font-semibold w-44"
                  />
                  <input 
                    type="text"
                    value={newStudentFatherName}
                    onChange={(e) => setNewStudentFatherName(e.target.value)}
                    placeholder="Father's name..."
                    className="bg-slate-50 border-2 border-[#cbd5e1] focus:border-[#002ba5] rounded-xl px-3.5 py-2 text-xs outline-none text-black font-semibold w-40"
                  />
                  <button
                    type="submit"
                    className="bg-[#002ba5] hover:bg-blue-800 text-white p-2 rounded-xl transition-all shadow cursor-pointer flex items-center justify-center gap-1 font-black text-xs px-3"
                  >
                    <Plus size={14} /> Add Pupil
                  </button>
                </form>
              </div>

              {/* Grid editor */}
              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left border-collapse text-xs text-black">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 uppercase text-[10px] font-black text-slate-700">
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-4">Father's Name</th>
                      {Array.from({ length: assignmentCount }, (_, i) => (
                        <th key={i} className="py-3 px-4">Assignment {i + 1} standing</th>
                      ))}
                      <th className="py-3 px-4">Teacher Comments/Remarks (Optional)</th>
                      <th className="py-3 px-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-bold">
                    {studentsList.map((student, sIdx) => (
                      <tr key={sIdx} className="hover:bg-slate-50/55 transition-colors">
                        <td className="py-3.5 px-4">
                          <input 
                            type="text"
                            value={student.name}
                            onChange={(e) => {
                              const updated = [...studentsList];
                              updated[sIdx].name = e.target.value;
                              setStudentsList(updated);
                            }}
                            className="bg-transparent border-b border-transparent focus:border-[#002ba5] outline-none font-black text-black text-xs w-full"
                          />
                        </td>
                        <td className="py-3.5 px-4">
                          <input 
                            type="text"
                            value={student.fatherName || ''}
                            onChange={(e) => {
                              const updated = [...studentsList];
                              updated[sIdx].fatherName = e.target.value;
                              setStudentsList(updated);
                            }}
                            placeholder="Enter Father's Name"
                            className="bg-transparent border-b border-transparent focus:border-[#002ba5] outline-none font-black text-black text-xs w-full"
                          />
                        </td>
                        
                        {Array.from({ length: assignmentCount }, (_, aIdx) => {
                          const key = `assignment${aIdx + 1}`;
                          return (
                            <td key={aIdx} className="py-3 px-4">
                              <select
                                value={student[key] || 'AVERAGE'}
                                onChange={(e) => {
                                  const updated = [...studentsList];
                                  updated[sIdx][key] = e.target.value;
                                  updated[sIdx].comments = generateAutoRemark(updated[sIdx], assignmentCount);
                                  setStudentsList(updated);
                                }}
                                className="bg-white border border-[#cbd5e1] rounded-lg px-2.5 py-1 text-xs outline-none focus:border-[#002ba5] font-black text-slate-800 cursor-pointer"
                              >
                                <option value="BEST">BEST (Excellent)</option>
                                <option value="BEST (Late)">BEST (Late Penalty Applied)</option>
                                <option value="AVERAGE">AVERAGE (Medium)</option>
                                <option value="AVERAGE (Late)">AVERAGE (Late Penalty Applied)</option>
                                <option value="WORST">WORST (Poor/Weak)</option>
                                <option value="WORST (Late)">WORST (Late Penalty Applied)</option>
                              </select>
                            </td>
                          );
                        })}

                        <td className="py-3.5 px-4">
                          <div className="space-y-1">
                            <div className="text-[10px] text-[#002ba5] font-black bg-blue-50 px-2 py-0.5 rounded inline-block mb-1">Auto Remark</div>
                            <input
                              type="text"
                              value={student.comments || generateAutoRemark(student, assignmentCount)}
                              onChange={(e) => {
                                const updated = [...studentsList];
                                updated[sIdx].comments = e.target.value;
                                setStudentsList(updated);
                              }}
                              className="bg-transparent border-b border-slate-200 focus:border-[#002ba5] outline-none font-medium text-slate-700 text-xs w-full"
                            />
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          <button 
                            type="button"
                            onClick={() => handleDeleteStudent(sIdx)}
                            className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Submit trigger button */}
              <div className="flex justify-end pt-4">
                <button
                  type="button"
                  onClick={handleRunAnalysis}
                  disabled={analyzing || studentsList.length === 0}
                  className="bg-[#002ba5] hover:bg-blue-800 text-white font-black py-4 px-8 rounded-2xl shadow-xl flex items-center justify-center gap-2.5 text-sm transition-transform transform active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {analyzing ? (
                    <>
                      <RefreshCw className="animate-spin" size={18} />
                      Executing Math AI Evaluation Algorithms...
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} className="text-yellow-300 animate-bounce" />
                      Synchronize & Generate Math AI Standing Report
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* MODE B: SPREADSHEET UPLOADER */}
          {activeConsoleMode === 'uploader' && !isMapping && (
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className="border-4 border-dashed border-[#cbd5e1] rounded-3xl p-12 text-center transition-all hover:border-[#002ba5] hover:bg-blue-50/20 group cursor-pointer"
              onClick={triggerFileInput}
            >
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".csv, .xlsx, .xls"
                className="hidden" 
              />
              <div className="max-w-md mx-auto space-y-4">
                <div className="mx-auto w-20 h-20 rounded-2xl bg-blue-50 flex items-center justify-center border-2 border-blue-100 group-hover:scale-110 group-hover:bg-[#002ba5] group-hover:text-white transition-all">
                  <Upload className="text-[#002ba5] group-hover:text-white" size={36} />
                </div>
                <div>
                  <h4 className="font-extrabold text-lg text-black">Upload Student Performance Spreadsheet</h4>
                  <p className="text-xs text-black/70 font-semibold mt-1">Drag and drop your spreadsheet here, or click to browse local folders.</p>
                  <span className="text-[10px] bg-slate-100 text-black px-2.5 py-1 rounded-md font-bold mt-2.5 inline-block">Supports .XLSX, .CSV and .XLS formats</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2B: COLUMN HEADER MAPPER */}
          {isMapping && (
            <div className="bg-slate-50 rounded-2xl p-6 border-2 border-[#cbd5e1] space-y-6 animate-fade-in">
              <div className="flex items-center gap-2.5 border-b-2 border-slate-200 pb-4">
                <FileSpreadsheet className="text-[#002ba5]" size={24} />
                <div>
                  <h3 className="font-black text-lg text-black">Align Roster File Headers</h3>
                  <p className="text-xs text-black/70 mt-0.5">Validate that the automatic headers mapper correctly linked your columns.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.keys(columnMapping).map((expectedKey) => {
                  const readableLabels: Record<string, string> = {
                    studentName: '👤 Student Name Column',
                    fatherName: '👤 Father\'s Name Column',
                    assignment1: '✍️ Assignment 1 Grade',
                    assignment2: '✍️ Assignment 2 Grade',
                    assignment3: '✍️ Assignment 3 Grade',
                    assignment4: '✍️ Assignment 4 Grade',
                    assignment5: '✍️ Assignment 5 Grade',
                    comments: '💬 Teacher Remarks/Comments'
                  };

                  return (
                    <div key={expectedKey} className="bg-white border border-[#cbd5e1] rounded-2xl p-4 flex flex-col justify-between">
                      <span className="text-[11px] font-black text-black block mb-1.5">{readableLabels[expectedKey]}</span>
                      <select
                        value={columnMapping[expectedKey]}
                        onChange={(e) => setColumnMapping({ ...columnMapping, [expectedKey]: e.target.value })}
                        className="w-full bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#002ba5] text-black font-semibold"
                      >
                        <option value="">-- Leave Blank (Optional) --</option>
                        {fileHeaders.map(h => (
                          <option key={h} value={h}>{h}</option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-slate-200 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setIsMapping(false)}
                  className="bg-slate-200 hover:bg-slate-300 text-black font-bold text-xs px-4 py-2.5 rounded-xl transition-all"
                >
                  Cancel Mapping
                </button>
                <button
                  type="button"
                  onClick={handleApplyUploadedMapping}
                  className="bg-[#002ba5] hover:bg-blue-800 text-white font-black text-xs px-5 py-2.5 rounded-xl transition-all"
                >
                  Load into Interactive Grid Editor
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 3: ANALYZED RESULTS DASHBOARD */}
      {analysisResult && (
        <div className="space-y-6 animate-fade-in">
          
          {/* SPECIAL PREDICTIONS ROW: TOP-3 WINNERS, MOST IMPROVED, AT-RISK */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* FIRST PLACE WINNER CARD */}
            <div className="bg-white rounded-3xl p-5 border-2 border-[#cbd5e1] shadow-lg relative overflow-hidden flex flex-col justify-between">
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-yellow-50 rounded-full"></div>
              <div className="space-y-3 relative z-10">
                <div className="flex justify-between items-center">
                  <span className="bg-yellow-100 border border-yellow-300 text-yellow-800 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                    🥇 First Place (Gold)
                  </span>
                  <Award className="text-yellow-500 animate-bounce" size={20} />
                </div>
                <div>
                  <h4 className="text-lg font-black text-black leading-none">{analysisResult.winners[0]?.name || 'N/A'}</h4>
                  <span className="text-[10px] text-black/60 font-bold mt-1.5 block">Math Performance: BEST</span>
                </div>
                <div className="border-t border-slate-100 pt-2.5 text-[10.5px] leading-relaxed text-black/80">
                  <span className="font-extrabold text-[#002ba5] block mb-0.5">AI Standing rationale:</span>
                  "{analysisResult.winners[0]?.reason}"
                </div>
              </div>
            </div>

            {/* SECOND PLACE WINNER CARD */}
            <div className="bg-white rounded-3xl p-5 border-2 border-[#cbd5e1] shadow-lg relative overflow-hidden flex flex-col justify-between">
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-slate-50 rounded-full"></div>
              <div className="space-y-3 relative z-10">
                <div className="flex justify-between items-center">
                  <span className="bg-slate-100 border border-slate-300 text-slate-800 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                    🥈 Second Place (Silver)
                  </span>
                  <Award className="text-slate-400" size={20} />
                </div>
                <div>
                  <h4 className="text-lg font-black text-black leading-none">{analysisResult.winners[1]?.name || 'N/A'}</h4>
                  <span className="text-[10px] text-black/60 font-bold mt-1.5 block">Math Performance: BEST</span>
                </div>
                <div className="border-t border-slate-100 pt-2.5 text-[10.5px] leading-relaxed text-black/80">
                  <span className="font-extrabold text-[#002ba5] block mb-0.5">AI Standing rationale:</span>
                  "{analysisResult.winners[1]?.reason}"
                </div>
              </div>
            </div>

            {/* THIRD PLACE WINNER CARD */}
            <div className="bg-white rounded-3xl p-5 border-2 border-[#cbd5e1] shadow-lg relative overflow-hidden flex flex-col justify-between">
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-amber-50 rounded-full"></div>
              <div className="space-y-3 relative z-10">
                <div className="flex justify-between items-center">
                  <span className="bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                    🥉 Third Place (Bronze)
                  </span>
                  <Award className="text-amber-600" size={20} />
                </div>
                <div>
                  <h4 className="text-lg font-black text-black leading-none">{analysisResult.winners[2]?.name || 'N/A'}</h4>
                  <span className="text-[10px] text-black/60 font-bold mt-1.5 block">Math Performance: BEST</span>
                </div>
                <div className="border-t border-slate-100 pt-2.5 text-[10.5px] leading-relaxed text-black/80">
                  <span className="font-extrabold text-[#002ba5] block mb-0.5">AI Standing rationale:</span>
                  "{analysisResult.winners[2]?.reason}"
                </div>
              </div>
            </div>

            {/* WEAK / ATTENTION NEEDED CARD */}
            <div className="bg-white rounded-3xl p-5 border-2 border-[#cbd5e1] shadow-lg relative overflow-hidden flex flex-col justify-between">
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-red-50 rounded-full"></div>
              <div className="space-y-3 relative z-10">
                <div className="flex justify-between items-center">
                  <span className="bg-red-100 border border-red-300 text-red-800 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                    🚨 Attention Required
                  </span>
                  <ShieldAlert className="text-red-600" size={20} />
                </div>
                <div>
                  <h4 className="text-lg font-black text-red-600 leading-none">{analysisResult.weakStudents[0]?.name || 'N/A'}</h4>
                  <span className="text-[10px] text-black/60 font-bold mt-1.5 block">Math Performance: WORST</span>
                </div>
                <div className="border-t border-slate-100 pt-2.5 text-[10.5px] leading-relaxed text-black/80">
                  <span className="font-extrabold text-red-600 block mb-0.5">Vulnerability diagnosis:</span>
                  "{analysisResult.weakStudents[0]?.reason}"
                </div>
              </div>
            </div>

          </div>

          {/* D3 & RECHARTS GRAPHICAL PORTLET */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* PIE CHART: GRADE NORMALIZATION GROUPS */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-5 border-2 border-[#cbd5e1] shadow-md flex flex-col justify-between">
              <div>
                <h4 className="font-black text-base text-black flex items-center gap-1.5">
                  🏅 Normalized Standing Groups
                </h4>
                <p className="text-[10px] text-black/70 font-semibold mt-0.5">Reflecting BEST (100 pts), AVERAGE (70 pts), WORST (40 pts)</p>
              </div>
              <div className="h-[200px] my-3">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={getGradePieData()}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {getGradePieData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: 11, fontWeight: 'bold' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1 text-xs">
                {getGradePieData().map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-black font-black">
                    <span className="flex items-center gap-1.5 text-[10.5px]">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                      {item.name}
                    </span>
                    <span>{item.value} students</span>
                  </div>
                ))}
              </div>
            </div>

            {/* BAR CHART: TOP 5 COMPOSITE AI SCORES */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-5 border-2 border-[#cbd5e1] shadow-md flex flex-col justify-between">
              <div>
                <h4 className="font-black text-base text-black flex items-center gap-1.5">
                  📊 Top 5 Composite AI Performers
                </h4>
                <p className="text-[10px] text-black/70 font-semibold mt-0.5">Composite score including late-submission penalties</p>
              </div>
              <div className="h-[210px] mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={getTopPerformersBarData()}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" stroke="#000" fontSize={10} tickLine={false} />
                    <YAxis stroke="#000" fontSize={10} domain={[0, 100]} />
                    <Tooltip contentStyle={{ fontSize: 11, fontWeight: 'bold' }} />
                    <Bar dataKey="score" fill="#002ba5" radius={[5, 5, 0, 0]} name="AI Score out of 100" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* LINE CHART: PROGRESSIVE SYLLABUS PERFORMANCE GRAPH */}
            <div className="lg:col-span-3 bg-white rounded-3xl p-5 border-2 border-[#cbd5e1] shadow-md flex flex-col justify-between">
              <div>
                <h4 className="font-black text-base text-black flex items-center gap-1.5">
                  📈 Average Class Trend
                </h4>
                <p className="text-[10px] text-black/70 font-semibold mt-0.5">trajectory across assignment milestones</p>
              </div>
              <div className="h-[210px] mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={getSyllabusTrendLineData()}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" stroke="#000" fontSize={9} />
                    <YAxis stroke="#000" fontSize={10} domain={[0, 100]} />
                    <Tooltip contentStyle={{ fontSize: 11, fontWeight: 'bold' }} />
                    <Line type="monotone" dataKey="Average" stroke="#10b981" strokeWidth={3} name="Avg Score" activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* MAIN INTERACTIVE RANKING SPREADSHEET TABLE */}
          <div className="bg-white rounded-3xl border-2 border-[#cbd5e1] p-6 shadow-md space-y-4">
            
            {/* SEARCH AND FILTER EXPORT ACTIONS BAR */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-[10px] bg-blue-100 text-[#002ba5] font-black px-2.5 py-1 rounded-md uppercase tracking-wider block mb-1.5 w-fit">
                  Math Syllabus: Unit {selectedUnitPreset} ({customUnitName}) • Exercises 1-{exerciseCount}
                </span>
                <h3 className="font-black text-lg text-black flex items-center gap-1.5">
                  📋 Student Standings & Standouts
                </h3>
                <p className="text-xs text-black/70 font-bold">Search, sort, or select a student's row to trigger deep AI diagnostics sheet.</p>
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
                  <input
                    type="text"
                    placeholder="Search name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8.5 pr-4 py-1.5 bg-slate-50 border-2 border-[#cbd5e1] rounded-xl text-xs outline-none focus:border-[#002ba5] text-black font-semibold w-48"
                  />
                </div>

                <select
                  value={gradeFilter}
                  onChange={(e) => setGradeFilter(e.target.value)}
                  className="bg-slate-50 border-2 border-[#cbd5e1] rounded-xl px-3 py-1.5 text-xs outline-none text-black font-semibold"
                >
                  <option value="ALL">🔴 All Standings</option>
                  <option value="BEST">⭐ Standing: BEST</option>
                  <option value="AVERAGE">⚡ Standing: AVERAGE</option>
                  <option value="WORST">⚠️ Standing: WORST</option>
                </select>

                <button 
                  onClick={handleExportExcel}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-3 py-1.5 rounded-xl shadow cursor-pointer flex items-center gap-1"
                >
                  <FileSpreadsheet size={13} /> Export Excel
                </button>

                <button 
                  onClick={handleExportCSV}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-black px-3 py-1.5 rounded-xl shadow cursor-pointer flex items-center gap-1"
                >
                  <Download size={13} /> Export CSV
                </button>

                <button 
                  onClick={handlePrintPDF}
                  className="bg-slate-700 hover:bg-slate-800 text-white text-xs font-black px-3 py-1.5 rounded-xl shadow cursor-pointer flex items-center gap-1"
                >
                  <Printer size={13} /> PDF Report
                </button>
              </div>
            </div>

            {/* INTERACTIVE DATA TABLE GRID */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs text-black">
                <thead>
                  <tr className="border-b-2 border-[#cbd5e1] bg-slate-50 text-black uppercase text-[10px] font-black">
                    <th onClick={() => toggleSort('name')} className="py-3 px-4 cursor-pointer select-none">
                      <div className="flex items-center gap-1">Student Name <ArrowUpDown size={12}/></div>
                    </th>
                    <th onClick={() => toggleSort('fatherName')} className="py-3 px-4 cursor-pointer select-none">
                      <div className="flex items-center gap-1">Father's Name <ArrowUpDown size={12}/></div>
                    </th>
                    {Array.from({ length: assignmentCount }, (_, i) => (
                      <th key={i} className="py-3 px-4">
                        Assignment {i + 1}
                      </th>
                    ))}
                    <th onClick={() => toggleSort('consistency')} className="py-3 px-4 cursor-pointer select-none">
                      <div className="flex items-center gap-1">Consistency <ArrowUpDown size={12}/></div>
                    </th>
                    <th onClick={() => toggleSort('improvement')} className="py-3 px-4 cursor-pointer select-none">
                      <div className="flex items-center gap-1">Improvement Trend <ArrowUpDown size={12}/></div>
                    </th>
                    <th onClick={() => toggleSort('normalizedGrade')} className="py-3 px-4 cursor-pointer select-none">
                      <div className="flex items-center gap-1">Category <ArrowUpDown size={12}/></div>
                    </th>
                    <th onClick={() => toggleSort('aiScore')} className="py-3 px-4 cursor-pointer select-none">
                      <div className="flex items-center gap-1 text-[#002ba5]">AI Score <ArrowUpDown size={12}/></div>
                    </th>
                    <th className="py-3 px-4 text-center">Diagnostics</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-bold">
                  {currentStudents.map((student: any, idx: number) => (
                    <tr 
                      key={student.name + idx}
                      className={`hover:bg-blue-50/40 cursor-pointer transition-colors ${selectedStudent?.name === student.name ? 'bg-blue-50/70 border-l-4 border-l-[#002ba5]' : ''}`}
                      onClick={() => setSelectedStudent(student)}
                    >
                      <td className="py-3.5 px-4 font-black text-black text-sm">{student.name}</td>
                      <td className="py-3.5 px-4 font-black text-black text-sm">{student.fatherName || 'N/A'}</td>
                      
                      {/* Show each assignment score grade */}
                      {Array.from({ length: assignmentCount }, (_, aIdx) => {
                        const parsedItem = student.parsedGrades?.[aIdx] || { rawGrade: 'AVERAGE', isLate: false };
                        const raw = parsedItem.rawGrade;
                        const isLate = parsedItem.isLate;
                        return (
                          <td key={aIdx} className="py-3.5 px-4">
                            <span className={`inline-block px-2 py-0.5 rounded font-black text-[10px] ${raw.includes('BEST') ? 'text-emerald-800 bg-emerald-50' : raw.includes('WORST') ? 'text-red-700 bg-red-50' : 'text-blue-800 bg-blue-50'}`}>
                              {raw}
                            </span>
                          </td>
                        );
                      })}

                      <td className="py-3.5 px-4 font-mono">{student.consistency}%</td>
                      <td className="py-3.5 px-4">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${student.improvement >= 75 ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-800'}`}>
                          {student.improvement >= 70 ? '📈 Upward' : '📉 Flat/Neg'} ({student.improvement}%)
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-black tracking-wider uppercase ${student.normalizedGrade === 'BEST' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : student.normalizedGrade === 'AVERAGE' ? 'bg-blue-100 text-blue-800 border border-blue-300' : 'bg-red-100 text-red-800 border border-red-300'}`}>
                          {student.normalizedGrade}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#002ba5] font-black text-sm">{student.aiScore} / 100</td>
                      <td className="py-3.5 px-4 text-center">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedStudent(student);
                          }}
                          className="bg-slate-50 hover:bg-[#002ba5] hover:text-white text-[#002ba5] p-1.5 rounded-xl border border-slate-200 transition-all cursor-pointer"
                        >
                          <Eye size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {currentStudents.length === 0 && (
                    <tr>
                      <td colSpan={assignmentCount + 6} className="text-center py-8 text-black/50 font-bold">
                        No students found matching filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* LOWER DIAGNOSTIC HUB: MUTUALLY INTERLOCKING FEEDBACK SCREEN */}
          {selectedStudent && (
            <div className="bg-white rounded-3xl border-2 border-[#cbd5e1] p-6 shadow-xl animate-fade-in grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
              <button 
                onClick={() => setSelectedStudent(null)}
                className="absolute right-4 top-4 text-black hover:text-red-600 font-extrabold text-xs bg-slate-100 hover:bg-red-50 p-2.5 rounded-full border border-slate-200 transition-all cursor-pointer"
              >
                ✕ Close Diagnostics
              </button>
              
              {/* LEFT PROFILE HIGHLIGHT */}
              <div className="lg:col-span-5 space-y-4 border-r-2 border-slate-100 pr-0 lg:pr-6">
                <div>
                  <div className="flex items-center gap-2 text-[#002ba5] font-extrabold text-[10px] tracking-wider uppercase">
                    <Sparkles size={12} /> Math Diagnostic Profile
                  </div>
                  <h3 className="text-2xl font-black text-black mt-1 leading-none">{selectedStudent.name}</h3>
                  <span className="text-xs text-black/70 font-extrabold block mt-1 leading-none">S/O, D/O: {selectedStudent.fatherName || 'N/A'}</span>
                  <span className="text-xs text-black/60 font-bold block mt-1.5">Unit {selectedUnitPreset}: {customUnitName}</span>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="bg-slate-50 rounded-2xl p-3 border border-[#cbd5e1]">
                    <span className="text-[10px] text-black/50 uppercase block">AI Merit Rating</span>
                    <span className="text-xl font-black text-[#002ba5]">{selectedStudent.aiScore} / 100</span>
                  </div>
                  <div className="bg-slate-50 rounded-2xl p-3 border border-[#cbd5e1]">
                    <span className="text-[10px] text-black/50 uppercase block">Category Standing</span>
                    <span className={`text-sm font-black uppercase inline-block mt-1 ${selectedStudent.normalizedGrade === 'BEST' ? 'text-emerald-700' : selectedStudent.normalizedGrade === 'AVERAGE' ? 'text-blue-700' : 'text-red-600'}`}>{selectedStudent.normalizedGrade}</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <span className="font-extrabold text-[#002ba5] block">📋 Selection Standing & Rationale:</span>
                  <p className="bg-slate-50 border border-[#cbd5e1] rounded-2xl p-4 leading-relaxed font-bold text-black/80 text-[11px]">
                    "{selectedStudent.whySelected}"
                  </p>
                </div>
              </div>

              {/* RIGHT STRENGTHS/WEAKNESSES AND COMPOSITE FEEDBACKS */}
              <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* ADVANTAGES & VULNERABILITIES */}
                <div className="space-y-4">
                  <div className="bg-emerald-50/50 border-2 border-emerald-200 p-4 rounded-2xl space-y-2">
                    <span className="font-extrabold text-emerald-800 text-[11px] block uppercase tracking-wider">🌟 Math Strengths</span>
                    <ul className="list-disc pl-4 text-[11px] font-bold text-emerald-950 space-y-1">
                      {selectedStudent.strengths?.map((s: string, i: number) => (
                        <li key={i}>{s}</li>
                      )) || <li>Maintains regular project progress</li>}
                    </ul>
                  </div>

                  <div className="bg-red-50/50 border-2 border-red-200 p-4 rounded-2xl space-y-2">
                    <span className="font-extrabold text-red-800 text-[11px] block uppercase tracking-wider">⚠️ Learning Vulnerabilities</span>
                    <ul className="list-disc pl-4 text-[11px] font-bold text-red-950 space-y-1">
                      {selectedStudent.weaknesses?.map((w: string, i: number) => (
                        <li key={i}>{w}</li>
                      )) || <li>Arithmetic calculations checking</li>}
                    </ul>
                  </div>
                </div>

                {/* TEACHER/PARENT/STUDENT INSTRUCTIONS */}
                <div className="space-y-4 text-xs font-bold leading-relaxed text-black/80">
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl space-y-1">
                    <span className="text-[10.5px] font-black text-[#002ba5] block uppercase tracking-wider">👨‍🏫 Teacher Instructions:</span>
                    <p className="text-[10.5px] font-bold text-black/70">"{selectedStudent.teacherRecommendations}"</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl space-y-1">
                    <span className="text-[10.5px] font-black text-indigo-700 block uppercase tracking-wider">👪 Progress Note for Parents:</span>
                    <p className="text-[10.5px] font-bold text-black/70">"{selectedStudent.parentFeedback}"</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl space-y-1">
                    <span className="text-[10.5px] font-black text-emerald-700 block uppercase tracking-wider">🎯 Action Plan for Student:</span>
                    <p className="text-[10.5px] font-bold text-black/70">"{selectedStudent.improvementSuggestions}"</p>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
