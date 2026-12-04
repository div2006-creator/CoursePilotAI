import React, { useState } from 'react';
import {
  BrowserRouter as Router,
  NavLink,
  Outlet,
  Route,
  Routes,
} from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  BotMessageSquare,
  CalendarCheck,
  BarChart3,
} from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Sidebar } from './components/common/Sidebar';
import { Header } from './components/common/Header';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { Dashboard } from './pages/Dashboard';
import { Courses } from './pages/Courses';
import { CourseDetails } from './pages/CourseDetails';
import { Diagnostic } from './pages/Diagnostic';
import { DiagnosticResult } from './pages/DiagnosticResult';
import { Topics } from './pages/Topics';
import { KnowledgeGraph } from './pages/KnowledgeGraph';
import { KnowledgeGaps } from './pages/KnowledgeGaps';
import { TutorPage } from './pages/TutorPage';
import { StudyPlanPage } from './pages/StudyPlanPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { LandingPage } from './pages/LandingPage';
import { NotFoundPage } from './pages/NotFoundPage';

const AuthenticatedLayout: React.FC = () => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex bg-[#f6f6ef] dark:bg-[#08130f] text-slate-800 dark:text-slate-100 transition-colors duration-200 relative">
        {/* Subtle Sage & Warm Sand Decorative Background Waves */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden z-0"
        >
          <div className="absolute -top-24 right-0 w-[520px] h-[340px] rounded-full bg-gradient-to-bl from-[#d5ebdf]/70 via-[#e8f0df]/40 to-transparent dark:from-emerald-950/30 dark:via-transparent blur-2xl" />
          <div className="absolute top-28 right-48 w-[360px] h-[220px] rounded-full bg-gradient-to-tr from-[#f6ead0]/60 to-transparent dark:from-amber-950/15 dark:to-transparent blur-2xl" />
        </div>

        {/* Sleek Forest Green Sidebar */}
        <Sidebar
          isOpen={isMobileSidebarOpen}
          onClose={() => setIsMobileSidebarOpen(false)}
        />

        {/* Main Content Column */}
        <div className="relative z-10 flex-1 flex flex-col min-w-0">
          <Header onMenuToggle={() => setIsMobileSidebarOpen((prev) => !prev)} />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-20 md:pb-8">
            <Outlet />
          </main>

          <footer className="hidden md:block py-4 text-center text-xs text-slate-400 dark:text-slate-600 border-t border-slate-200/60 dark:border-slate-800/80">
            CoursePilot AI &bull; Personalized Learning Recovery Platform
          </footer>
        </div>

        {/* Mobile Bottom Navigation Bar */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#f6f6ef]/95 dark:bg-[#091812]/95 backdrop-blur-md border-t border-[#e3e6de] dark:border-[#1c362b] z-40 flex items-center justify-around px-1">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `flex flex-col items-center space-y-1 py-1 px-2 text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'text-[#10271e] dark:text-emerald-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`
            }
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/courses"
            className={({ isActive }) =>
              `flex flex-col items-center space-y-1 py-1 px-2 text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'text-[#10271e] dark:text-emerald-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`
            }
          >
            <BookOpen className="w-5 h-5" />
            <span>Courses</span>
          </NavLink>

          <NavLink
            to="/tutor"
            className={({ isActive }) =>
              `flex flex-col items-center space-y-1 py-1 px-2 text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'text-[#10271e] dark:text-emerald-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`
            }
          >
            <BotMessageSquare className="w-5 h-5" />
            <span>Tutor</span>
          </NavLink>

          <NavLink
            to="/study-plan"
            className={({ isActive }) =>
              `flex flex-col items-center space-y-1 py-1 px-2 text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'text-[#10271e] dark:text-emerald-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`
            }
          >
            <CalendarCheck className="w-5 h-5" />
            <span>Planner</span>
          </NavLink>

          <NavLink
            to="/analytics"
            className={({ isActive }) =>
              `flex flex-col items-center space-y-1 py-1 px-2 text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'text-[#10271e] dark:text-emerald-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`
            }
          >
            <BarChart3 className="w-5 h-5" />
            <span>Analytics</span>
          </NavLink>
        </nav>
      </div>
    </ProtectedRoute>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route element={<AuthenticatedLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/courses/:courseId" element={<CourseDetails />} />
              <Route path="/courses/:courseId/diagnostic" element={<Diagnostic />} />
              <Route path="/courses/:courseId/diagnostic/:sessionId/result" element={<DiagnosticResult />} />
              <Route path="/courses/:courseId/topics" element={<Topics />} />
              <Route path="/courses/:courseId/graph" element={<KnowledgeGraph />} />
              <Route path="/courses/:courseId/knowledge-gaps" element={<KnowledgeGaps />} />
              <Route path="/courses/:courseId/study-plan" element={<StudyPlanPage />} />
              <Route path="/courses/:courseId/tutor" element={<TutorPage />} />
              <Route path="/courses/:courseId/topics/:topicId/tutor" element={<TutorPage />} />
              <Route path="/courses/:courseId/analytics" element={<AnalyticsPage />} />
              <Route path="/tutor" element={<TutorPage />} />
              <Route path="/study-plan" element={<StudyPlanPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/knowledge-graph" element={<KnowledgeGraph />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
