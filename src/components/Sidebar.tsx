import React from 'react';
import { 
  LayoutDashboard, Users, BookOpen, Brain, Award, BarChart3, Settings, 
  HelpCircle, LogOut, ArrowUpCircle, Menu, X, School
} from 'lucide-react';
import { Avatar } from './Avatar';
import { UserAvatar } from './UserAvatar';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  user: any;
  onLogout: () => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  user,
  onLogout,
  isOpen,
  setIsOpen
}) => {
  // Navigation tabs with role checks
  const getTabs = () => {
    const role = user.role;
    const tabs = [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'teacher', 'student'] },
      { id: 'students', label: 'Students', icon: Users, roles: ['admin', 'teacher'] },
      { id: 'curriculum', label: 'Curriculum', icon: BookOpen, roles: ['admin', 'teacher'] },
      { id: 'ai-eval', label: 'Evaluation Workspace', icon: Brain, roles: ['admin', 'teacher'] },
      { id: 'rewards', label: 'Rewards', icon: Award, roles: ['admin', 'teacher'] },
      { id: 'analytics', label: 'Analytics', icon: BarChart3, roles: ['admin', 'teacher'] },
      { id: 'settings', label: 'Settings', icon: Settings, roles: ['admin', 'teacher'] }
    ];

    return tabs.filter(tab => tab.roles.includes(role));
  };

  const navTabs = getTabs();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-blue-900/40 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar container */}
      <nav className={`
        fixed left-4 top-4 bottom-4 w-64 rounded-2xl border-2 border-white/20 shadow-2xl
        bg-[#002ba5] text-white z-40 transition-all duration-300 flex flex-col p-4
        ${isOpen ? 'translate-x-0' : '-translate-x-[280px] md:translate-x-0'}
      `}>
        {/* Header Title */}
        <div className="flex items-center justify-between mb-6 px-2 py-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow overflow-hidden p-1.5">
              <img src="/alam-logo.png" className="w-full h-full object-contain" alt="ALAM" />
            </div>
            <div>
              <h2 className="font-extrabold text-sm tracking-tight text-white leading-none">ALAM</h2>
              <span className="text-[9px] text-blue-200 uppercase tracking-widest font-black mt-1 inline-block">Group of Institutions</span>
            </div>
          </div>
          <button 
            className="md:hidden text-white hover:text-blue-200"
            onClick={() => setIsOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {/* User Badge Profile info */}
        <div className="bg-white rounded-xl p-3.5 mb-6 border border-white/10 flex items-center gap-3 shadow-md">
          <UserAvatar name={user.name} role={user.role} size="md" />
          <div className="min-w-0">
            <p className="font-extrabold text-xs truncate text-[#002ba5]">{user.name}</p>
            <span className="text-[9px] font-black text-[#002ba5] bg-[#e0f2fe] px-1.5 py-0.5 rounded uppercase mt-0.5 inline-block">
              {user.role}
            </span>
          </div>
        </div>

        {/* Tab Lists */}
        <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setCurrentTab(tab.id);
                  setIsOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-bold tracking-wide transition-all duration-200
                  ${isActive 
                    ? 'bg-white text-[#002ba5] shadow-lg border-r-4 border-[#002ba5]' 
                    : 'text-blue-100 hover:text-white hover:bg-white/10'
                  }
                `}
              >
                <Icon size={16} className={`${isActive ? 'scale-110 stroke-[2.5]' : ''} transition-transform`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Bottom Panel Actions */}
        <div className="pt-4 border-t border-white/10 space-y-2 mt-auto">
          <a 
            href="#"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-blue-100 hover:text-white hover:bg-white/10 text-xs font-bold"
          >
            <HelpCircle size={16} />
            <span>Support Help</span>
          </a>
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-red-200 hover:bg-red-600/20 text-xs font-bold transition-colors text-left"
          >
            <LogOut size={16} />
            <span>Logout Account</span>
          </button>
        </div>
      </nav>
    </>
  );
};
