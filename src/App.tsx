import React, { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { Sidebar } from './components/Sidebar';
import { StudentDashboard } from './components/StudentDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { Menu, Bell, Search, LogOut, Sun, Moon, School } from 'lucide-react';

const SESSION_KEY = 'alam_portal_user';

export default function App() {
  // Initialize user from localStorage so session persists on page refresh
  const [user, setUser] = useState<any | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Save user to localStorage whenever it changes
  useEffect(() => {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, [user]);

  const handleLoginSuccess = (loggedInUser: any) => {
    setUser(loggedInUser);
    setCurrentTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    setCurrentTab('dashboard');
  };

  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // Helper to render appropriate dashboard based on Role and active tab
  const renderDashboardContent = () => {
    switch (user.role) {
      case 'student':
        if (currentTab === 'rewards') {
          // Render rewards within student layout
          return <TeacherDashboard user={user} currentTab="rewards" />;
        }
        return <StudentDashboard user={user} />;
        
      case 'teacher':
        return <TeacherDashboard user={user} currentTab={currentTab} />;
        
      case 'admin':
        if (currentTab === 'dashboard') {
          return <AdminDashboard user={user} />;
        }
        return <TeacherDashboard user={user} currentTab={currentTab} />;
        
      default:
        return <div className="text-center py-20 text-on-surface-variant">Unauthorized Access. Contact Administrator.</div>;
    }
  };

  return (
    <div className="min-h-screen font-sans bg-[#f4f7fc] text-black">
      
      {/* FLOATING SIDEBAR NAVIGATION */}
      <Sidebar 
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        user={user}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* MAIN CONTAINER LAYOUT */}
      <div className="md:pl-[280px] p-4 min-h-screen flex flex-col transition-all duration-300">
        
        {/* TOP STATUS NAVIGATION BAR - CRISP SOLID WHITE, BLACK TEXT, ROYAL BLUE BORDERS */}
        <header className="bg-white rounded-2xl px-6 py-4 border-2 border-[#cbd5e1] shadow-lg flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden text-[#002ba5] hover:text-blue-800"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} className="stroke-[2.5]" />
            </button>
            <div className="hidden sm:flex items-center gap-2 bg-[#f1f5f9] px-3.5 py-2 rounded-xl border-2 border-[#cbd5e1]">
              <Search size={14} className="text-black" />
              <input 
                type="text" 
                placeholder="Search resources, assignments, syllabus..." 
                className="bg-transparent border-none outline-none text-xs w-48 text-black placeholder-black/50 font-bold"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2.5 text-xs font-black text-[#002ba5] bg-[#e0f2fe] px-3.5 py-1.5 rounded-xl border border-[#002ba5]/20 uppercase tracking-wider">
              <img src="/alam-logo.png" className="w-5 h-5 object-contain" alt="ALAM Logo" />
              <span>ALAM Group of Institutions</span>
            </div>

            {/* Quick user role widget */}
            <div className="text-right">
              <span className="text-xs font-black text-black block leading-none">{user.name}</span>
              <span className="text-[9px] font-black text-[#002ba5] bg-[#e0f2fe] px-2 py-1 rounded uppercase mt-1 inline-block border border-[#002ba5]/10">
                {user.role} workspace
              </span>
            </div>

            <button 
              onClick={handleLogout}
              className="p-2.5 rounded-xl bg-red-50 hover:bg-red-100 border-2 border-red-200 text-red-600 transition-colors cursor-pointer font-bold flex items-center gap-1 text-xs"
              title="Logout"
            >
              <LogOut size={15} className="stroke-[2.5]" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* PRIMARY MAIN DASHBOARD CONTENT ROUTING */}
        <main className="flex-1 pb-10">
          {renderDashboardContent()}
        </main>

        {/* FOOTER */}
        <footer className="mt-auto pt-6 border-t border-outline-variant/20 text-center">
          <p className="text-[10px] font-bold text-outline-variant uppercase tracking-wider">
            ALAM ACADEMY PERFORMANCE PORTAL © 2026 • DESIGNED BY SENIOR PRODUCT ARCHITECTS
          </p>
        </footer>

      </div>
    </div>
  );
}
