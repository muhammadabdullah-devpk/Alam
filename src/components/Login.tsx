import React, { useState } from 'react';
import { LogIn, KeyRound, Eye, EyeOff, ShieldAlert, Sparkles, GraduationCap, BookOpen, Crown, ArrowLeft, UserPlus } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: any) => void;
}

const CLASS_OPTIONS = [
  { value: 'class-9a', label: 'Class 9', grade: '9th Grade' },
  { value: 'class-10a', label: 'Class 10', grade: '10th Grade' },
  { value: 'class-11a', label: 'Class 11', grade: '11th Grade' },
];

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  // Step: 'role' → 'student-form' | 'staff-form'
  const [step, setStep] = useState<'role' | 'student-form' | 'staff-form'>('role');
  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher' | 'admin' | null>(null);

  // Staff login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Student registration fields
  const [studentTab, setStudentTab] = useState<'signin' | 'register'>('signin');
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('class-10a');
  const [studentSection, setStudentSection] = useState<'A' | 'B'>('A');
  const [studentPassword, setStudentPassword] = useState('');
  const [studentError, setStudentError] = useState('');
  const [studentLoading, setStudentLoading] = useState(false);

  // Password change states
  const [forceChangeUser, setForceChangeUser] = useState<any | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changeError, setChangeError] = useState('');
  const [changeSuccess, setChangeSuccess] = useState(false);

  const handleRoleSelect = (role: 'student' | 'teacher' | 'admin') => {
    setSelectedRole(role);
    setError('');
    setStudentError('');
    setStudentName('');
    setStudentPassword('');
    if (role === 'student') {
      setStep('student-form');
    } else {
      setStep('staff-form');
    }
  };

  // Student register/login
  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) {
      setStudentError('Please enter your full name');
      return;
    }
    const finalPassword = studentTab === 'register' ? 'student123' : studentPassword;
    if (!finalPassword) {
      setStudentError('Please enter a password');
      return;
    }
    setStudentError('');
    setStudentLoading(true);
    try {
      const res = await fetch('/api/auth/student-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: studentName.trim(),
          classId: studentClass,
          section: studentSection,
          password: finalPassword,
          isRegisterTab: studentTab === 'register',
          browserInfo: {
            browser: navigator.userAgent.includes('Chrome') ? 'Google Chrome' : 'Safari',
            os: navigator.platform.includes('Win') ? 'Windows 11' : 'macOS',
            device: 'Desktop'
          }
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');

      if (data.user.isFirstLogin) {
        setForceChangeUser(data.user);
        setCurrentPassword(finalPassword);
      } else {
        onLoginSuccess(data.user);
      }
    } catch (err: any) {
      setStudentError(err.message || 'Could not sign in. Please try again.');
    } finally {
      setStudentLoading(false);
    }
  };

  // Staff login (teacher/admin)
  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          browserInfo: {
            browser: navigator.userAgent.includes('Chrome') ? 'Google Chrome' : 'Safari',
            os: navigator.platform.includes('Win') ? 'Windows 11' : 'macOS',
            device: 'Desktop'
          }
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed');

      if (data.user.role === 'student' && data.user.isFirstLogin && password === 'student123') {
        setForceChangeUser(data.user);
        setCurrentPassword(password);
      } else {
        onLoginSuccess(data.user);
      }
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangeError('');
    if (newPassword !== confirmPassword) { setChangeError('Passwords do not match'); return; }
    if (newPassword.length < 6) { setChangeError('Password must be at least 6 characters'); return; }
    if (newPassword === 'student123') { setChangeError('Choose a different password from default'); return; }
    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: forceChangeUser.id, currentPassword, newPassword })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Update failed');
      
      const updatedUser = { ...forceChangeUser, isFirstLogin: false };
      setChangeSuccess(true);
      setTimeout(() => {
        setForceChangeUser(null);
        onLoginSuccess(updatedUser);
      }, 1500);
    } catch (err: any) {
      setChangeError(err.message || 'Failed to update password');
    }
  };

  const classLabel = CLASS_OPTIONS.find(c => c.value === studentClass)?.grade || 'Class 10';

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f1f5f9] font-sans antialiased">

      {/* LEFT COLUMN: ALAM BRAND SHOWCASE (MATCHING USER BANNER IMAGE WITHCover BG) */}
      <div className="hidden md:flex md:w-1/2 text-white flex-col justify-between relative overflow-hidden bg-slate-950">
        
        {/* Full Cover Background Building Photo */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/alam-building.jpg" 
            alt="ALAM Campus" 
            className="w-full h-full object-cover opacity-30 transform scale-105"
            style={{ animation: 'zoomInOut 20s infinite alternate' }}
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
          {/* Deep blue color mix-blend gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-tr from-[#001382]/95 via-[#001bc9]/80 to-[#00054d]/95 mix-blend-multiply"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#00054d] via-transparent to-transparent opacity-85"></div>
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:40px_40px]"></div>
        </div>

        {/* Logo and Name at Top-Left */}
        <div className="flex items-center gap-4.5 z-10 relative p-12 pb-0" style={{ animation: 'fadeInDown 0.8s ease-out' }}>
          <div className="w-14 h-14 rounded-xl bg-white flex items-center justify-center border-2 border-white/20 p-2 shadow-2xl transition-transform hover:scale-105 duration-300">
            <img
              src="/alam-logo.png"
              alt="ALAM Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h2 className="font-extrabold text-lg tracking-wider text-white uppercase leading-none">ALAM</h2>
            <span className="text-[10px] text-blue-200 font-bold uppercase tracking-widest mt-1 block">Group of Institutions</span>
          </div>
        </div>

        {/* Center Welcome Text & Logo Layout Frame */}
        <div className="my-auto z-10 relative p-12 flex flex-col xl:flex-row items-center gap-10" style={{ animation: 'fadeInUp 1s ease-out 0.2s both' }}>
          <div className="flex-1 space-y-4 text-left">
            <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Welcome<br/>
              to<br/>
              <span className="text-transparent" style={{ WebkitTextStroke: '2px #ffffff' }}>ALAM</span>
            </h1>
            <p className="text-blue-200 text-xs uppercase tracking-widest font-black">
              Group of Institutions
            </p>
          </div>

          {/* Floating Logo Framed Badge in Center Right */}
          <div className="w-56 h-56 rounded-full bg-white/10 backdrop-blur-md border-4 border-white/30 flex items-center justify-center p-8 shadow-2xl transition-all duration-300 hover:rotate-3" style={{ animation: 'floatAnim 4s ease-in-out infinite' }}>
            <img
              src="/alam-logo.png"
              alt="ALAM Group of Institutions Logo"
              className="w-full h-full object-contain filter drop-shadow-[0_8px_16px_rgba(255,255,255,0.25)]"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="text-[10px] text-blue-200/50 z-10 relative px-12 pb-8 font-bold uppercase tracking-wider">
          © 2026 ALAM Group of Institutions. All rights reserved.
        </div>

        {/* Custom CSS Animation Keyframes */}
        <style>{`
          @keyframes zoomInOut {
            0% { transform: scale(1); }
            100% { transform: scale(1.1); }
          }
          @keyframes floatAnim {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-10px) rotate(1.5deg); }
          }
          @keyframes fadeInDown {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </div>

      {/* RIGHT COLUMN */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 md:p-12 bg-[#f1f5f9]">
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="flex flex-col items-center mb-8 md:hidden">
            <div className="w-14 h-14 rounded-2xl bg-[#002ba5] flex items-center justify-center shadow-lg mb-3 overflow-hidden">
              <img src="/alam-logo.png" alt="ALAM" className="w-full h-full object-contain p-1" onError={(e) => { (e.target as HTMLImageElement).parentElement!.innerHTML = '<span style="color:white;font-size:20px;font-weight:900">A</span>'; }} />
            </div>
            <h1 className="text-2xl font-extrabold text-black tracking-tight uppercase">ALAM</h1>
            <p className="text-xs text-[#002ba5] font-bold uppercase tracking-widest mt-0.5">Group of Institutions</p>
          </div>

          {/* FORCE PASSWORD CHANGE */}
          {forceChangeUser ? (
            <div className="bg-white rounded-2xl p-8 border-2 border-[#002ba5]/30 shadow-xl text-black">
              <div className="flex items-center gap-3 text-[#002ba5] mb-4">
                <KeyRound size={24} />
                <h2 className="text-xl font-black tracking-tight">Set Your Password</h2>
              </div>
              <p className="text-xs text-black/80 leading-relaxed mb-5 font-medium">
                Welcome <strong>{forceChangeUser.name}</strong>! Please set a secure password for your account.
              </p>
              {changeSuccess ? (
                <div className="bg-emerald-500/10 border-2 border-emerald-500 text-emerald-800 p-4 rounded-xl text-center text-sm font-black animate-pulse">
                  🏆 Password set! Entering your workspace...
                </div>
              ) : (
                <form onSubmit={handleChangePassword} className="space-y-4">
                  {changeError && (
                    <div className="bg-red-50 border-2 border-red-400 text-black p-3 rounded-xl flex items-start gap-2 text-xs font-semibold">
                      <ShieldAlert size={16} className="mt-0.5 text-red-600 flex-shrink-0" />
                      <span>{changeError}</span>
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-black mb-1.5">New Password</label>
                    <input type="password" required placeholder="Min 6 characters" value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-white border-2 border-[#cbd5e1] focus:border-[#002ba5] rounded-xl px-4 py-3 text-sm outline-none text-black font-bold transition-colors" />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-black mb-1.5">Confirm Password</label>
                    <input type="password" required placeholder="Repeat password" value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-white border-2 border-[#cbd5e1] focus:border-[#002ba5] rounded-xl px-4 py-3 text-sm outline-none text-black font-bold transition-colors" />
                  </div>
                  <button type="submit" className="w-full bg-[#002ba5] hover:bg-blue-800 text-white font-black py-4 rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2 mt-4 cursor-pointer">
                    <Sparkles size={18} /> Confirm & Enter Portal
                  </button>
                </form>
              )}
            </div>

          /* ── STEP 1: ROLE SELECTION ── */
          ) : step === 'role' ? (
            <div className="space-y-6">
              <div className="text-center">
                <div className="inline-flex items-center gap-2 bg-[#002ba5]/10 border border-[#002ba5]/20 rounded-full px-3 py-1 mb-3">
                  <span className="text-[10px] font-black text-[#002ba5] uppercase tracking-widest">✦ Academic Workspace</span>
                </div>
                <h2 className="text-3xl font-black tracking-tight text-black">Who are you?</h2>
                <p className="text-sm text-black/60 font-semibold mt-1">Select your role to access your workspace</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {/* Student Card */}
                <button
                  onClick={() => handleRoleSelect('student')}
                  className="group bg-white border-2 border-[#cbd5e1] hover:border-[#002ba5] rounded-2xl p-5 text-left shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer hover:-translate-y-0.5"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <GraduationCap size={28} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-black text-lg text-black">I'm a Student</h3>
                      <p className="text-xs text-black/60 font-semibold mt-0.5">Access assignments, submit work, track grades</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-[#f1f5f9] group-hover:bg-[#002ba5] flex items-center justify-center transition-colors">
                      <span className="text-[#002ba5] group-hover:text-white font-black text-lg">→</span>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2 flex-wrap">
                    {['📚 Assignments', '📈 Performance', '🏆 Leaderboard'].map(tag => (
                      <span key={tag} className="text-[10px] font-black bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-100">{tag}</span>
                    ))}
                  </div>
                </button>

                {/* Teacher Card */}
                <button
                  onClick={() => handleRoleSelect('teacher')}
                  className="group bg-white border-2 border-[#cbd5e1] hover:border-emerald-500 rounded-2xl p-5 text-left shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer hover:-translate-y-0.5"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <BookOpen size={28} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-black text-lg text-black">I'm a Teacher</h3>
                      <p className="text-xs text-black/60 font-semibold mt-0.5">Grade submissions, manage syllabus, view analytics</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-[#f1f5f9] group-hover:bg-emerald-600 flex items-center justify-center transition-colors">
                      <span className="text-emerald-600 group-hover:text-white font-black text-lg">→</span>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2 flex-wrap">
                    {['📊 Analytics', '✅ Grading', '📢 Announcements'].map(tag => (
                      <span key={tag} className="text-[10px] font-black bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-100">{tag}</span>
                    ))}
                  </div>
                </button>

                {/* Admin Card */}
                <button
                  onClick={() => handleRoleSelect('admin')}
                  className="group bg-white border-2 border-[#cbd5e1] hover:border-amber-500 rounded-2xl p-5 text-left shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer hover:-translate-y-0.5"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <Crown size={28} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-black text-lg text-black">I'm an Admin</h3>
                      <p className="text-xs text-black/60 font-semibold mt-0.5">Full system control, user management, audit logs</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-[#f1f5f9] group-hover:bg-amber-500 flex items-center justify-center transition-colors">
                      <span className="text-amber-500 group-hover:text-white font-black text-lg">→</span>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2 flex-wrap">
                    {['🔐 Security', '👥 Users', '📈 Reports'].map(tag => (
                      <span key={tag} className="text-[10px] font-black bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-100">{tag}</span>
                    ))}
                  </div>
                </button>
              </div>
            </div>

          /* ── STEP 2A: STUDENT FORM ── */
          ) : step === 'student-form' ? (
            <div className="bg-white rounded-2xl p-8 border-2 border-[#cbd5e1] shadow-xl text-black space-y-5">
              <div className="flex items-center gap-3 mb-2">
                <button onClick={() => setStep('role')} className="text-[#002ba5] hover:text-blue-800 cursor-pointer">
                  <ArrowLeft size={20} />
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center">
                      <GraduationCap size={16} className="text-white" />
                    </div>
                    <h2 className="text-xl font-black tracking-tight text-black">Student Access</h2>
                  </div>
                  <p className="text-xs text-black/60 font-semibold mt-1">Select option to enter your workspace</p>
                </div>
              </div>

              {/* Tabs selector */}
              <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
                <button
                  type="button"
                  onClick={() => { setStudentTab('signin'); setStudentError(''); }}
                  className={`flex-1 py-2 text-xs font-black rounded-lg transition-all cursor-pointer ${studentTab === 'signin' ? 'bg-[#002ba5] text-white shadow' : 'text-slate-600 hover:text-black'}`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setStudentTab('register'); setStudentError(''); }}
                  className={`flex-1 py-2 text-xs font-black rounded-lg transition-all cursor-pointer ${studentTab === 'register' ? 'bg-[#002ba5] text-white shadow' : 'text-slate-600 hover:text-black'}`}
                >
                  Register
                </button>
              </div>

              {studentError && (
                <div className="bg-red-50 border-2 border-red-400 text-black p-3 rounded-xl flex items-start gap-2 text-xs font-semibold">
                  <ShieldAlert size={16} className="mt-0.5 text-red-600 flex-shrink-0" />
                  <span>{studentError}</span>
                </div>
              )}

              <form onSubmit={handleStudentLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-black mb-1.5">Your Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aliza Khan"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full bg-white border-2 border-[#cbd5e1] focus:border-[#002ba5] rounded-xl px-4 py-3 text-sm outline-none text-black placeholder-black/30 font-bold transition-colors"
                    autoFocus
                  />
                </div>

                {studentTab === 'signin' && (
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-black mb-1.5">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="Enter password"
                      value={studentPassword}
                      onChange={(e) => setStudentPassword(e.target.value)}
                      className="w-full bg-white border-2 border-[#cbd5e1] focus:border-[#002ba5] rounded-xl px-4 py-3 text-sm outline-none text-black placeholder-black/30 font-bold transition-colors"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-black mb-1.5">Class</label>
                    <select
                      value={studentClass}
                      onChange={(e) => setStudentClass(e.target.value)}
                      className="w-full bg-white border-2 border-[#cbd5e1] focus:border-[#002ba5] rounded-xl px-3 py-3 text-sm outline-none text-black font-bold transition-colors cursor-pointer"
                    >
                      {CLASS_OPTIONS.map(c => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-black mb-1.5">Section</label>
                    <div className="flex gap-2">
                      {(['A', 'B'] as const).map(sec => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setStudentSection(sec)}
                          className={`flex-1 py-3 rounded-xl border-2 font-black text-sm transition-all cursor-pointer ${
                            studentSection === sec
                              ? 'bg-[#002ba5] border-[#002ba5] text-white'
                              : 'bg-white border-[#cbd5e1] text-black hover:border-[#002ba5]'
                          }`}
                        >
                          {sec}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-[#f8faff] border border-[#002ba5]/15 rounded-xl p-3 text-[10px] font-bold text-[#002ba5] flex items-start gap-2">
                  <span>💡</span>
                  {studentTab === 'register' ? (
                    <span>Register your account. Your default registration password is <code className="bg-white px-1 py-0.5 rounded border font-black text-slate-800">student123</code>. You will customize it next.</span>
                  ) : (
                    <span>Sign in to your workspace. Enter the custom password you set after your first registration.</span>
                  )}
                </div>

                {/* Summary badge */}
                {studentName && (
                  <div className="bg-[#e0f2fe] border border-[#002ba5]/20 rounded-xl p-3 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#002ba5] flex items-center justify-center text-white font-black text-sm">
                      {studentName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <span className="text-xs font-black text-black block">{studentName}</span>
                      <span className="text-[10px] text-[#002ba5] font-bold">{classLabel} • Section {studentSection}</span>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={studentLoading}
                  className="w-full bg-[#002ba5] hover:bg-blue-800 text-white font-black py-4 px-4 rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2 mt-2 disabled:opacity-50 cursor-pointer text-sm tracking-wide uppercase"
                >
                  {studentLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <><UserPlus size={18} /> {studentTab === 'register' ? 'Register Account' : 'Sign In Workspace'}</>
                  )}
                </button>
              </form>
            </div>

          /* ── STEP 2B: STAFF FORM (TEACHER / ADMIN) ── */
          ) : (
            <div className="bg-white rounded-2xl p-8 border-2 border-[#cbd5e1] shadow-xl text-black space-y-5">
              <div className="flex items-center gap-3 mb-2">
                <button onClick={() => setStep('role')} className="text-[#002ba5] hover:text-blue-800 cursor-pointer">
                  <ArrowLeft size={20} />
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${selectedRole === 'admin' ? 'bg-amber-500' : 'bg-emerald-600'}`}>
                      {selectedRole === 'admin' ? <Crown size={16} className="text-white" /> : <BookOpen size={16} className="text-white" />}
                    </div>
                    <h2 className="text-xl font-black tracking-tight text-black">
                      {selectedRole === 'admin' ? 'Admin Sign In' : 'Teacher Sign In'}
                    </h2>
                  </div>
                  <p className="text-xs text-black/60 font-semibold mt-1">Enter your credentials to access the portal</p>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border-2 border-red-400 text-black p-3 rounded-xl flex items-start gap-2.5 text-xs font-semibold">
                  <ShieldAlert size={16} className="mt-0.5 text-red-600 flex-shrink-0 animate-bounce" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleStaffLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-black mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder={selectedRole === 'admin' ? 'admin.abdullah@gmail.com' : 'prof.abdullah@gmail.com'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white border-2 border-[#cbd5e1] focus:border-[#002ba5] rounded-xl px-4 py-3 text-sm outline-none text-black placeholder-black/30 font-bold transition-colors"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-black mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-white border-2 border-[#cbd5e1] focus:border-[#002ba5] rounded-xl pl-4 pr-12 py-3 text-sm outline-none text-black placeholder-black/30 font-bold transition-colors"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-black/50 hover:text-black cursor-pointer">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="bg-[#f8faff] border border-[#002ba5]/10 rounded-xl p-3 text-[10px] font-bold text-black/60 flex items-center gap-2">
                  <span className="text-[#002ba5]">ℹ️</span>
                  <span>Contact your administrator if you forgot your password.</span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#002ba5] hover:bg-blue-800 text-white font-black py-4 px-4 rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2 mt-2 disabled:opacity-50 cursor-pointer text-sm tracking-wide uppercase"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <><LogIn size={18} /> Sign In</>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
