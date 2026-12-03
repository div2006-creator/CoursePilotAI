import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Home,
  Monitor,
  ClipboardList,
  Bot,
  BarChart2,
  Share2,
  Settings,
  GraduationCap,
  Rocket,
  ChevronDown,
  ArrowRight,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const displayName = user?.name?.trim() || 'Divyansh Sharma';
  const initial = displayName.charAt(0).toUpperCase() || 'D';

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: Home },
    { to: '/courses', label: 'My Courses', icon: Monitor },
    { to: '/study-plan', label: 'Study Plan', icon: ClipboardList },
    { to: '/tutor', label: 'AI Tutor', icon: Bot },
    { to: '/analytics', label: 'Analytics', icon: BarChart2 },
    { to: '/knowledge-graph', label: 'Knowledge Graph', icon: Share2 },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs md:hidden"
          onClick={onClose}
        />
      )}

      {/* Deep Forest Green Sidebar matching uploaded reference */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 md:z-30 h-screen w-60 bg-[#10271e] dark:bg-[#091812] border-r border-[#1b3d30] flex flex-col justify-between py-5 px-3.5 text-white transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="space-y-6">
          {/* Logo Area: Warm Gold GraduationCap + White CoursePilot AI */}
          <div className="flex items-center justify-between px-2">
            <Link to="/dashboard" className="flex items-center space-x-2.5 group">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#f6cc78] to-[#d99b38] flex items-center justify-center text-[#10271e] shadow-sm group-hover:scale-105 transition-transform">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div className="flex items-center">
                <span className="font-extrabold text-[17px] text-white tracking-tight">
                  CoursePilot
                </span>
                <span className="ml-1.5 text-[11px] font-bold text-[#e5e8df] opacity-90">
                  AI
                </span>
              </div>
            </Link>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-lg text-emerald-200/70 hover:text-white md:hidden"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/dashboard'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `relative flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all ${
                      isActive
                        ? 'bg-[#364d42] text-white shadow-xs'
                        : 'text-[#cad7d0] hover:text-white hover:bg-white/10'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 ${
                          isActive ? 'text-white' : 'text-[#9fb3a8]'
                        }`}
                      />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}

            <NavLink
              to="/settings"
              onClick={onClose}
              className={({ isActive }) =>
                `relative flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all ${
                  isActive
                    ? 'bg-[#364d42] text-white shadow-xs'
                    : 'text-[#cad7d0] hover:text-white hover:bg-white/10'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Settings
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? 'text-white' : 'text-[#9fb3a8]'
                    }`}
                  />
                  <span>Settings</span>
                </>
              )}
            </NavLink>
          </nav>
        </div>

        {/* Bottom Area: Keep Learning! Rocket Card + Student Footer */}
        <div className="space-y-4 px-1">
          {/* Keep Learning Card matching screenshot */}
          <div className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-b from-[#1a3a2d] to-[#132c22] border border-[#28503f] text-center shadow-md">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[#224737] border border-[#32624d] shadow-sm flex items-center justify-center mb-2.5">
              <Rocket className="w-6 h-6 text-[#f6cc78] fill-[#f6cc78]/30" />
            </div>
            <h5 className="text-sm font-extrabold text-white leading-tight">
              Keep Learning!
            </h5>
            <p className="mt-1 text-[11px] text-[#a7bab0] leading-snug">
              You&apos;re one step closer to your goal.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose?.();
                navigate('/tutor');
              }}
              className="mt-3 w-full inline-flex items-center justify-center space-x-1.5 py-2 px-3 rounded-full bg-[#f8e3b8] hover:bg-[#fcecc9] text-[#10271e] text-xs font-extrabold shadow-xs transition-all active:scale-95"
            >
              <span>Start Tutor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Bottom User Profile Row matching "D Divyansh Sharma / Student" */}
          <button
            type="button"
            onClick={() => {
              onClose?.();
              navigate('/settings');
            }}
            className="w-full flex items-center justify-between px-2 py-1.5 rounded-xl hover:bg-white/10 transition-colors text-left"
          >
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#f3f2ea] text-[#10271e] flex items-center justify-center text-xs font-extrabold shrink-0">
                {initial}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{displayName}</div>
                <div className="text-[10.5px] text-[#9fb3a8]">Student</div>
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#9fb3a8] shrink-0" />
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
