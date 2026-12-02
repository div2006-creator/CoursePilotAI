import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BotMessageSquare,
  CalendarCheck,
  BarChart3,
} from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const items = [
    { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { to: '/tutor', label: 'Tutor', icon: BotMessageSquare },
    { to: '/study-plan', label: 'Planner', icon: CalendarCheck },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0c1224]/95 backdrop-blur-md border-t border-slate-100 dark:border-slate-800/80 px-2 py-1.5 flex justify-around md:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/dashboard'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-3 rounded-xl text-[10px] font-semibold transition-colors ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`
            }
          >
            <Icon className="w-5 h-5 mb-0.5" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};
