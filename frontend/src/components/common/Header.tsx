import React from 'react';
import { Bell, Menu, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  onMenuToggle?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const displayName = user?.name?.trim() || 'Divyansh Sharma';
  const initials = displayName
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 h-16 bg-[#f4f7fc]/85 dark:bg-[#070b18]/85 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between transition-colors">
      <div className="flex items-center space-x-3">
        {onMenuToggle && (
          <button
            type="button"
            onClick={onMenuToggle}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-white md:hidden"
            aria-label="Toggle Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Right Controls matching screenshot: Bell + Initials Circle */}
      <div className="flex items-center space-x-3">
        {/* Notification Bell */}
        <button
          type="button"
          className="relative p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800 transition-colors"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-[#f4f7fc] dark:ring-[#070b18]" />
        </button>

        {/* Circular Initials Avatar (matching "DS" circle in screenshot) */}
        <div className="flex items-center space-x-2">
          <div
            className="w-9 h-9 rounded-full bg-[#e0e7ff] dark:bg-indigo-950/90 border border-[#c7d2fe] dark:border-indigo-700/70 flex items-center justify-center text-[#4338ca] dark:text-indigo-300 text-xs font-extrabold shadow-xs"
            title={displayName}
          >
            {initials || 'DS'}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-white/80 dark:hover:bg-slate-800 transition-colors"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
