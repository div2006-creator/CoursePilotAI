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
  Sun,
  Moon,
  X,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const navigate = useNavigate();
  const { isDark, setTheme } = useTheme();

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

      {/* Sidebar Container matching exact screenshot */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 md:z-30 h-screen w-60 bg-white dark:bg-[#0e1428] border-r border-slate-100 dark:border-slate-800/80 flex flex-col justify-between py-5 px-3.5 transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="space-y-7">
          {/* Logo Area: GraduationCap + CoursePilot + AI */}
          <div className="flex items-center justify-between px-2">
            <Link to="/dashboard" className="flex items-center space-x-2.5 group">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6366f1] to-[#4338ca] flex items-center justify-center text-white shadow-sm shadow-indigo-500/25 group-hover:scale-105 transition-transform">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div className="flex items-center">
                <span className="font-extrabold text-[17px] text-slate-900 dark:text-white tracking-tight">
                  CoursePilot
                </span>
                <span className="ml-1.5 text-[10px] font-bold text-[#4f46e5] dark:text-indigo-300 px-1.5 py-0.5 bg-[#ede9fe] dark:bg-indigo-950/80 rounded-md">
                  AI
                </span>
              </div>
            </Link>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 md:hidden"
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
                        ? 'bg-gradient-to-r from-[#ede9fe] to-[#f5f3ff] dark:from-indigo-950/80 dark:to-indigo-900/40 text-[#5b21b6] dark:text-indigo-300 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-[#6366f1]" />
                      )}
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 ${
                          isActive ? 'text-[#5b21b6] dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}

            <button
              type="button"
              onClick={() => {
                onClose?.();
                navigate('/dashboard');
              }}
              className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <Settings className="w-[18px] h-[18px] shrink-0 text-slate-500 dark:text-slate-400" />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        {/* Bottom Area: "Keep Learning!" Rocket Card + Theme Switcher */}
        <div className="space-y-4 px-1">
          {/* Keep Learning Card matching screenshot */}
          <div
            onClick={() => {
              onClose?.();
              navigate('/study-plan');
            }}
            className="cursor-pointer group relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-[#fef2f2] via-[#f5f3ff] to-[#ede9fe] dark:from-slate-800/90 dark:to-indigo-950/60 border border-indigo-100/80 dark:border-slate-700/80 text-center shadow-xs hover:shadow-md transition-all"
          >
            <div className="mx-auto w-12 h-12 rounded-2xl bg-white/80 dark:bg-slate-900/80 shadow-sm flex items-center justify-center mb-2.5 group-hover:-translate-y-1 transition-transform">
              <Rocket className="w-6 h-6 text-[#6366f1] fill-[#c7d2fe]" />
            </div>
            <h5 className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
              Keep Learning!
            </h5>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              You&apos;re one step closer to your goal.
            </p>
          </div>

          {/* Segmented Light/Dark Theme Switch Pill at bottom */}
          <div className="flex items-center justify-center">
            <div className="inline-flex items-center p-1 rounded-full bg-slate-100 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`p-1.5 rounded-full transition-all ${
                  !isDark
                    ? 'bg-white text-amber-500 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                aria-label="Light theme"
                title="Light mode"
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`p-1.5 rounded-full transition-all ${
                  isDark
                    ? 'bg-slate-900 text-indigo-400 shadow-xs'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
                aria-label="Dark theme"
                title="Dark mode"
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
