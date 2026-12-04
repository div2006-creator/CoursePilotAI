import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarClock,
  CheckCheck,
  CheckCircle2,
  ClipboardCheck,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { courseService } from '../../services/courseService';
import { getActiveStudyPlan } from '../../services/planService';
import { analyticsService } from '../../services/analyticsService';
import { loadUserPreferences } from '../../pages/SettingsPage';

interface HeaderProps {
  onMenuToggle?: () => void;
}

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  href: string;
  kind: 'exam' | 'study' | 'assessment' | 'course';
}

const getReadStorageKey = (userId?: string) =>
  `coursepilot_read_notifications_${userId || 'default'}`;

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { user, logout } = useAuth();
  const { isDark, setTheme } = useTheme();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoadingAlerts, setIsLoadingAlerts] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(getReadStorageKey(user?.id));
      return new Set<string>(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set<string>();
    }
  });

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Ctrl+K shortcut for search bar
  useEffect(() => {
    const handleKeyShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyShortcut);
    return () => window.removeEventListener('keydown', handleKeyShortcut);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsMobileSearchOpen(false);
    const q = searchQuery.trim();
    if (!q) {
      navigate('/courses');
      return;
    }
    navigate(`/courses?search=${encodeURIComponent(q)}`);
  };

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    setIsLoadingAlerts(true);
    const prefs = loadUserPreferences(user.id);
    const items: NotificationItem[] = [];

    try {
      const coursesRes = await courseService.getCourses();
      const courses = coursesRes.data.courses || [];

      if (courses.length === 0) {
        items.push({
          id: 'no-courses',
          title: 'Create your first course',
          description: 'Add a subject and upload your syllabus PDF to start AI study planning.',
          href: '/courses',
          kind: 'course',
        });
      } else {
        if (prefs.examAlerts) {
          courses.forEach((course) => {
            if (course.exam_status === 'today') {
              items.push({
                id: `exam-today-${course.id}`,
                title: `${course.title} exam is today`,
                description: 'Review your key topics and quick practice questions.',
                href: `/courses/${course.id}`,
                kind: 'exam',
              });
            } else if (
              course.days_remaining !== null &&
              course.days_remaining > 0 &&
              course.days_remaining <= 14
            ) {
              items.push({
                id: `exam-soon-${course.id}-${course.days_remaining}`,
                title: `${course.title} exam in ${course.days_remaining} day${
                  course.days_remaining === 1 ? '' : 's'
                }`,
                description: 'Stay on schedule with your adaptive study plan.',
                href: `/courses/${course.id}/study-plan`,
                kind: 'exam',
              });
            }
          });
        }

        if (prefs.studyReminders) {
          const primary = courses[0];
          const [planResult, analyticsResult] = await Promise.allSettled([
            getActiveStudyPlan(primary.id),
            analyticsService.getFullAnalyticsDashboard(primary.id),
          ]);

          if (planResult.status === 'fulfilled' && planResult.value) {
            const pendingSessions = planResult.value.days
              .flatMap((d) => d.sessions)
              .filter((s) => s.status !== 'COMPLETED' && s.status !== 'SKIPPED');
            if (pendingSessions.length > 0) {
              const nextSession = pendingSessions[0];
              items.push({
                id: `plan-next-${planResult.value.id}-${nextSession.id}`,
                title: `Next study session: ${nextSession.topic_name}`,
                description: `${pendingSessions.length} pending session${
                  pendingSessions.length === 1 ? '' : 's'
                } in ${primary.title}.`,
                href: `/courses/${primary.id}/study-plan`,
                kind: 'study',
              });
            }
          } else {
            items.push({
              id: `plan-missing-${primary.id}`,
              title: `Generate study plan for ${primary.title}`,
              description: 'Build a daily roadmap tailored to your exam timeline.',
              href: `/courses/${primary.id}/study-plan`,
              kind: 'study',
            });
          }

          if (analyticsResult.status === 'fulfilled') {
            const ov = analyticsResult.value.data.overview;
            if (ov.total_topics === 0) {
              items.push({
                id: `topics-missing-${primary.id}`,
                title: `Extract syllabus topics for ${primary.title}`,
                description: 'Upload your syllabus PDF and extract topics to unlock AI Tutor & Graph.',
                href: `/courses/${primary.id}`,
                kind: 'course',
              });
            } else if (ov.unassessed_topics > 0) {
              items.push({
                id: `unassessed-${primary.id}-${ov.unassessed_topics}`,
                title: `${ov.unassessed_topics} unassessed topic${
                  ov.unassessed_topics === 1 ? '' : 's'
                } in ${primary.title}`,
                description: 'Take a quick diagnostic to measure your baseline mastery.',
                href: `/courses/${primary.id}/diagnostic`,
                kind: 'assessment',
              });
            }
          }
        }
      }

      setNotifications(items);
    } catch {
      // Keep UI quiet on transient fetch failure
    } finally {
      setIsLoadingAlerts(false);
    }
  }, [user]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    const handlePrefsUpdate = () => {
      void loadNotifications();
    };
    window.addEventListener('coursepilot:preferences-updated', handlePrefsUpdate);
    return () => {
      window.removeEventListener('coursepilot:preferences-updated', handlePrefsUpdate);
    };
  }, [loadNotifications]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(getReadStorageKey(user?.id));
      setReadIds(new Set<string>(raw ? JSON.parse(raw) : []));
    } catch {
      setReadIds(new Set<string>());
    }
  }, [user?.id]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!isNotificationsOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isNotificationsOpen]);

  const persistReadIds = (nextSet: Set<string>) => {
    setReadIds(nextSet);
    try {
      localStorage.setItem(getReadStorageKey(user?.id), JSON.stringify(Array.from(nextSet)));
    } catch {
      // ignore storage errors
    }
  };

  const handleMarkAllRead = () => {
    const next = new Set(readIds);
    notifications.forEach((n) => next.add(n.id));
    persistReadIds(next);
  };

  const handleNotificationClick = (item: NotificationItem) => {
    const next = new Set(readIds);
    next.add(item.id);
    persistReadIds(next);
    setIsNotificationsOpen(false);
    navigate(item.href);
  };

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;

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

  const renderIcon = (kind: NotificationItem['kind']) => {
    switch (kind) {
      case 'exam':
        return <CalendarClock className="w-4 h-4 text-rose-500" />;
      case 'study':
        return <BookOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
      case 'assessment':
        return <ClipboardCheck className="w-4 h-4 text-amber-500" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-[#f6f6ef]/90 dark:bg-[#08130f]/90 backdrop-blur-md transition-colors">
      <div className="h-16 px-4 sm:px-8 flex items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center space-x-2.5 sm:space-x-3 flex-1 max-w-md min-w-0">
          {onMenuToggle && (
            <button
              type="button"
              onClick={onMenuToggle}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white md:hidden shrink-0"
              aria-label="Toggle Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          {/* Desktop/Tablet Search Input */}
          <form onSubmit={handleSearchSubmit} className="relative flex-1 hidden sm:block">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics, ask anything... (Ctrl + K)"
              className="w-full rounded-full border border-[#e3e6de] dark:border-[#1c362b] bg-white/95 dark:bg-[#0f1f18] pl-10 pr-4 py-2 text-xs text-slate-700 dark:text-slate-200 placeholder-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
            />
          </form>

          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => {
              const next = !isMobileSearchOpen;
              setIsMobileSearchOpen(next);
              if (next) {
                setTimeout(() => mobileSearchInputRef.current?.focus(), 20);
              }
            }}
            aria-label="Search topics"
            aria-expanded={isMobileSearchOpen}
            className="sm:hidden p-2 rounded-full bg-white/80 dark:bg-[#0f1f18] border border-[#e3e6de] dark:border-[#1c362b] text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-[#173025] transition-colors shadow-2xs"
          >
            {isMobileSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>
        </div>

        {/* Right Controls: Notification Bell + Theme Switch + Initials Circle + Logout */}
        <div className="flex items-center space-x-2 sm:space-x-2.5 shrink-0">
          {/* Notification Bell & Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => {
                const nextOpen = !isNotificationsOpen;
                setIsNotificationsOpen(nextOpen);
                if (nextOpen) {
                  void loadNotifications();
                }
              }}
              aria-label="Notifications"
              aria-expanded={isNotificationsOpen}
              className="relative p-2 rounded-full bg-white/80 dark:bg-[#0f1f18] border border-[#e3e6de] dark:border-[#1c362b] text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-[#173025] transition-colors shadow-2xs"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span
                  aria-label={`${unreadCount} unread notifications`}
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#0f1f18]"
                />
              )}
            </button>

            {isNotificationsOpen && (
              <div
                role="region"
                aria-label="Notifications panel"
                className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 rounded-2xl bg-white dark:bg-[#0f1f18] border border-[#e3e6de] dark:border-[#1c362b] shadow-xl overflow-hidden z-50"
              >
              <div className="px-4 py-3 border-b border-slate-100 dark:border-[#1c362b] flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
                      {unreadCount} new
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => void loadNotifications()}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Refresh notifications"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingAlerts ? 'animate-spin' : ''}`} />
                  </button>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="inline-flex items-center space-x-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-[#1c362b]">
                {isLoadingAlerts && notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    Checking your courses and study alerts...
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    You&apos;re all caught up! No pending alerts right now.
                  </div>
                ) : (
                  notifications.map((item) => {
                    const isUnread = !readIds.has(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNotificationClick(item)}
                        className={`w-full text-left px-4 py-3 flex items-start space-x-3 hover:bg-[#f4f7f4] dark:hover:bg-[#173025] transition-colors ${
                          isUnread ? 'bg-[#eef6f1] dark:bg-emerald-950/30' : ''
                        }`}
                      >
                        <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-[#173025] flex items-center justify-center shrink-0 mt-0.5">
                          {renderIcon(item.kind)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {item.title}
                            </p>
                            {isUnread && (
                              <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                            {item.description}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Light / Dark Toggle matching mockup */}
        <div className="inline-flex items-center p-0.5 rounded-full bg-white/80 dark:bg-[#0f1f18] border border-[#e3e6de] dark:border-[#1c362b] shadow-2xs">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-1.5 rounded-full transition-all ${
              !isDark
                ? 'bg-[#f6f6ef] text-amber-500 shadow-2xs'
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
                ? 'bg-[#173025] text-emerald-300 shadow-2xs'
                : 'text-slate-400 hover:text-slate-700'
            }`}
            aria-label="Dark theme"
            title="Dark mode"
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Circular Initials Avatar linking to Settings */}
        <div className="flex items-center space-x-1.5">
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="w-8 h-8 rounded-full bg-[#dff0e6] dark:bg-emerald-950/90 border border-[#b9dec9] dark:border-emerald-700/70 flex items-center justify-center text-[#10271e] dark:text-emerald-300 text-xs font-extrabold shadow-2xs hover:ring-2 hover:ring-emerald-500/40 transition-all"
            title={`${displayName} — Open Settings`}
            aria-label="Open Settings"
          >
            {initials || 'DS'}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-white/80 dark:hover:bg-[#0f1f18] transition-colors"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
        </div>
      </div>

      {/* Expandable Mobile Search Strip */}
      {isMobileSearchOpen && (
        <div className="sm:hidden px-4 pb-3 border-b border-[#e3e6de] dark:border-[#1c362b]">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={mobileSearchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics, courses..."
              className="w-full rounded-full border border-[#e3e6de] dark:border-[#1c362b] bg-white/95 dark:bg-[#0f1f18] pl-10 pr-4 py-2 text-xs text-slate-700 dark:text-slate-200 placeholder-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
            />
          </form>
        </div>
      )}
    </header>
  );
};

export default Header;
