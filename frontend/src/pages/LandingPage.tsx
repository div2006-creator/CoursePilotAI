import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart2,
  BookOpen,
  Bot,
  Brain,
  Calendar,
  CheckCircle2,
  Compass,
  GraduationCap,
  Moon,
  Rocket,
  Share2,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { isDark, setTheme } = useTheme();

  return (
    <div className="min-h-screen bg-[#f6f6ef] dark:bg-[#08130f] text-slate-900 dark:text-slate-100 selection:bg-[#1b7a52] selection:text-white font-sans antialiased overflow-x-hidden transition-colors">
      {/* Subtle Pastel Botanical Background Shapes (matching Dashboard) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <svg
          className="absolute -top-24 -right-24 w-[480px] h-[480px] text-[#dbeee3] dark:text-[#11281f] opacity-80"
          viewBox="0 0 400 400"
          fill="currentColor"
        >
          <path d="M220,20 C310,35 385,110 385,205 C385,305 295,380 195,365 C100,350 20,265 40,170 C60,75 130,5 220,20 Z" />
        </svg>
        <svg
          className="absolute top-[38%] -left-28 w-[420px] h-[420px] text-[#f4ebcf] dark:text-[#17281e] opacity-70"
          viewBox="0 0 400 400"
          fill="currentColor"
        >
          <path d="M185,35 C280,15 365,95 360,195 C355,295 275,375 170,365 C65,355 20,260 35,165 C50,70 90,55 185,35 Z" />
        </svg>
      </div>

      {/* HEADER / NAVIGATION BAR */}
      <header className="sticky top-0 z-50 bg-[#f6f6ef]/85 dark:bg-[#08130f]/85 backdrop-blur-md border-b border-[#e3e6de]/70 dark:border-[#1c362b]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3">
          {/* Brand Mark matching Sidebar */}
          <Link to="/" className="flex items-center space-x-2 group shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#f6cc78] to-[#d99b38] flex items-center justify-center text-[#10271e] shadow-sm group-hover:scale-105 transition-transform">
              <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="flex items-center">
              <span className="text-base sm:text-xl font-extrabold tracking-tight text-[#10271e] dark:text-white whitespace-nowrap">
                CoursePilot
              </span>
              <span className="ml-1.5 text-[10px] sm:text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-[#dcf5e8] dark:bg-emerald-950/70 text-[#1b7a52] dark:text-emerald-300">
                AI
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center space-x-7 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-[#10271e] dark:hover:text-white transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#10271e] dark:hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#matrix" className="hover:text-[#10271e] dark:hover:text-white transition-colors">
              Comparison
            </a>
          </nav>

          {/* Right Controls: Theme Toggle + Log In + Forest Green CTA */}
          <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0">
            <div className="hidden sm:inline-flex items-center p-0.5 rounded-full bg-white/80 dark:bg-[#0f1f18] border border-[#e3e6de] dark:border-[#1c362b] shadow-2xs">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`p-1.5 rounded-full transition-all ${
                  !isDark ? 'bg-[#f6f6ef] text-amber-500 shadow-2xs' : 'text-slate-400 hover:text-slate-200'
                }`}
                aria-label="Light theme"
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`p-1.5 rounded-full transition-all ${
                  isDark ? 'bg-[#173025] text-emerald-300 shadow-2xs' : 'text-slate-400 hover:text-slate-700'
                }`}
                aria-label="Dark theme"
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
            </div>

            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center space-x-1.5 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-[#10271e] hover:bg-[#173a2c] dark:bg-[#1b7a52] dark:hover:bg-[#156342] shadow-sm transition-all whitespace-nowrap"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-bold text-[#10271e] dark:text-emerald-300 hover:bg-white/80 dark:hover:bg-[#0f1f18] rounded-full transition-colors whitespace-nowrap"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center space-x-1.5 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-[#10271e] hover:bg-[#173a2c] dark:bg-[#1b7a52] dark:hover:bg-[#156342] shadow-sm transition-all whitespace-nowrap"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* SECTION 1: HERO WITH LIVE DASHBOARD PREVIEW */}
      <section className="relative z-10 pt-8 pb-16 sm:pt-12 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#dcf5e8] dark:bg-emerald-950/80 border border-[#b9dec9] dark:border-emerald-800/60 text-xs font-bold text-[#1b7a52] dark:text-emerald-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Personalized AI Learning Recovery Platform</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-[#10271e] dark:text-white tracking-tight leading-[1.12]">
                Your AI Tutor That{' '}
                <span className="text-[#1b7a52] dark:text-emerald-400">
                  Pinpoints Gaps
                </span>{' '}
                &amp; Guides You to Mastery.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                Stop studying blindly before exams. Upload your syllabus, diagnose weak prerequisite topics, study with a Socratic AI tutor, and follow an adaptive schedule built around your exam date.
              </p>

              {/* CTA Row */}
              <div className="pt-1 flex flex-wrap items-center gap-3.5">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-full text-sm sm:text-base font-bold text-white bg-[#10271e] hover:bg-[#173a2c] dark:bg-[#1b7a52] dark:hover:bg-[#156342] shadow-md transition-all"
                >
                  <span>Start Learning Free</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to={isAuthenticated ? '/dashboard' : '/login'}
                  className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-full text-sm sm:text-base font-bold text-[#10271e] dark:text-slate-100 bg-white dark:bg-[#0f1f18] border border-[#e3e6de] dark:border-[#1c362b] hover:border-[#1b7a52] shadow-2xs transition-all"
                >
                  <span>Sign In to Workspace</span>
                </Link>
              </div>

              {/* Quick Trust Highlights */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1b7a52] dark:text-emerald-400" />
                  <span>Full Syllabus Extraction</span>
                </span>
                <span className="inline-flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1b7a52] dark:text-emerald-400" />
                  <span>Prerequisite Knowledge Graph</span>
                </span>
                <span className="inline-flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1b7a52] dark:text-emerald-400" />
                  <span>Adaptive Daily Roadmap</span>
                </span>
              </div>
            </div>

            {/* Right Column: Interactive-Style Dashboard Showcase Card */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-[#e3e6de] dark:border-[#1c362b] bg-white dark:bg-[#0f1f18] shadow-[0_20px_50px_rgba(16,39,30,0.08)] overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-12">
                  {/* Mini Forest Green Sidebar Preview */}
                  <div className="sm:col-span-4 bg-[#10271e] dark:bg-[#091812] p-4 sm:p-5 text-white flex flex-col justify-between gap-4">
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#f6cc78] to-[#d99b38] flex items-center justify-center text-[#10271e]">
                          <GraduationCap className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-extrabold tracking-tight">CoursePilot AI</span>
                      </div>

                      <div className="space-y-1 text-xs">
                        <div className="flex items-center space-x-2 px-2.5 py-2 rounded-lg bg-[#2b4d3f] font-semibold">
                          <BarChart2 className="w-3.5 h-3.5 text-emerald-300" />
                          <span>Dashboard</span>
                        </div>
                        <div className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg text-emerald-100/75">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>My Courses</span>
                        </div>
                        <div className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg text-emerald-100/75">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Study Plan</span>
                        </div>
                        <div className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg text-emerald-100/75">
                          <Bot className="w-3.5 h-3.5" />
                          <span>AI Tutor</span>
                        </div>
                        <div className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg text-emerald-100/75">
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Knowledge Graph</span>
                        </div>
                      </div>
                    </div>

                    {/* Mini Keep Learning CTA */}
                    <div className="rounded-xl bg-[#18382b] border border-[#25503f] p-3 text-center space-y-2">
                      <div className="w-7 h-7 rounded-lg bg-[#23513e] text-amber-300 mx-auto flex items-center justify-center">
                        <Rocket className="w-3.5 h-3.5" />
                      </div>
                      <p className="text-[11px] font-bold">Keep Learning!</p>
                      <Link
                        to={isAuthenticated ? '/tutor' : '/register'}
                        className="inline-flex items-center justify-center space-x-1 w-full py-1.5 rounded-lg bg-[#fce8bc] text-[#10271e] text-[11px] font-extrabold hover:bg-[#f7dc9f] transition-colors"
                      >
                        <span>Start Tutor</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>

                  {/* Mini Warm Cream Workspace Preview */}
                  <div className="sm:col-span-8 bg-[#f6f6ef] dark:bg-[#08130f] p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold text-[#1b7a52] dark:text-emerald-400">
                          Today&apos;s Snapshot
                        </p>
                        <h2 className="text-base font-black text-[#10271e] dark:text-white">
                          Hello, Scholar!
                        </h2>
                      </div>
                      <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-white dark:bg-[#0f1f18] border border-[#e3e6de] dark:border-[#1c362b] text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        <Target className="w-3.5 h-3.5 text-rose-500" />
                        <span>Ace Exam</span>
                      </span>
                    </div>

                    {/* Mini Stat Pills */}
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-white dark:bg-[#0f1f18] rounded-xl border border-[#e5e8e1] dark:border-[#1c362b] p-2.5">
                        <div className="text-sm font-black text-[#10271e] dark:text-white">24</div>
                        <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Topics</div>
                      </div>
                      <div className="bg-white dark:bg-[#0f1f18] rounded-xl border border-[#e5e8e1] dark:border-[#1c362b] p-2.5">
                        <div className="text-sm font-black text-[#15803d] dark:text-emerald-400">16</div>
                        <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Mastered</div>
                      </div>
                      <div className="bg-white dark:bg-[#0f1f18] rounded-xl border border-[#e5e8e1] dark:border-[#1c362b] p-2.5">
                        <div className="text-sm font-black text-[#d97706] dark:text-amber-400">78%</div>
                        <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Readiness</div>
                      </div>
                    </div>

                    {/* Mini Learning Progress Card */}
                    <div className="bg-white dark:bg-[#0f1f18] rounded-2xl border border-[#e5e8e1] dark:border-[#1c362b] p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-extrabold text-[#10271e] dark:text-white">
                        <span>Learning Progress</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#dcf5e8] dark:bg-emerald-950/80 text-[#1b7a52] dark:text-emerald-300 text-[10px] font-bold">
                          +18% this week
                        </span>
                      </div>
                      <svg viewBox="0 0 240 60" className="w-full h-14 overflow-visible">
                        <defs>
                          <linearGradient id="landingSpark" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#1b7a52" stopOpacity="0.28" />
                            <stop offset="100%" stopColor="#1b7a52" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M10,48 L50,38 L90,34 L130,28 L170,22 L210,16 L230,10 L230,58 L10,58 Z"
                          fill="url(#landingSpark)"
                        />
                        <path
                          d="M10,48 L50,38 L90,34 L130,28 L170,22 L210,16 L230,10"
                          fill="none"
                          stroke="#1b7a52"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <circle cx="230" cy="10" r="4" fill="#10271e" stroke="#ffffff" strokeWidth="1.5" />
                      </svg>
                    </div>

                    {/* Mini Today's Study Plan Item */}
                    <div className="bg-white dark:bg-[#0f1f18] rounded-2xl border border-[#e5e8e1] dark:border-[#1c362b] p-3 flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-[#dcf5e8] dark:bg-emerald-950/70 text-[#1b7a52] dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#10271e] dark:text-white truncate">
                            Dynamic Programming
                          </p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">
                            Learn &bull; 45 min
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#10271e] dark:bg-[#1b7a52] text-white text-[10px] font-bold shrink-0">
                        Continue &rarr;
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Hero Row: 3 Dashboard-Style Feature Cards */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="relative overflow-hidden bg-white dark:bg-[#0f1f18] rounded-2xl border border-[#e5e8e1] dark:border-[#1c362b] p-5 shadow-[0_2px_12px_rgba(16,39,30,0.03)] flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#dcf5e8] dark:bg-emerald-950/70 text-[#1b7a52] dark:text-emerald-400 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#10271e] dark:text-white">Adaptive Learning</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Personalized to your syllabus &amp; mastery
                </p>
              </div>
            </div>

            <div className="relative overflow-hidden bg-white dark:bg-[#0f1f18] rounded-2xl border border-[#e5e8e1] dark:border-[#1c362b] p-5 shadow-[0_2px_12px_rgba(16,39,30,0.03)] flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#d8f3e3] dark:bg-emerald-950/70 text-[#15803d] dark:text-emerald-400 flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#10271e] dark:text-white">Track Readiness</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Measure topic mastery before exam day
                </p>
              </div>
            </div>

            <div className="relative overflow-hidden bg-white dark:bg-[#0f1f18] rounded-2xl border border-[#e5e8e1] dark:border-[#1c362b] p-5 shadow-[0_2px_12px_rgba(16,39,30,0.03)] flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#fef3c7] dark:bg-amber-950/70 text-[#d97706] dark:text-amber-400 flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#10271e] dark:text-white">Ace Your Exams</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Close hidden gaps with confidence
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: THE PROBLEM */}
      <section
        id="features"
        className="relative z-10 py-16 sm:py-20 bg-white/80 dark:bg-[#0c1a14] border-y border-[#e3e6de] dark:border-[#1c362b]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-flex px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-wider">
              The Problem
            </span>
            <h2 className="mt-3 text-2xl sm:text-4xl font-black text-[#10271e] dark:text-white tracking-tight">
              Students don&apos;t fail from lack of notes. They fail because they study blindly.
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              When exam dates approach, cramming and passive video watching hide the real prerequisite bottlenecks holding you back.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#f6f6ef] dark:bg-[#0f1f18] border border-[#e5e8e1] dark:border-[#1c362b]">
              <div className="w-11 h-11 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-4">
                <Brain className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-[#10271e] dark:text-white">Hidden Knowledge Gaps</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Foundational concepts missed weeks earlier silently block harder exam topics until you systematically diagnose them.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#f6f6ef] dark:bg-[#0f1f18] border border-[#e5e8e1] dark:border-[#1c362b]">
              <div className="w-11 h-11 rounded-2xl bg-[#fef3c7] dark:bg-amber-950/60 text-[#d97706] dark:text-amber-400 flex items-center justify-center mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-[#10271e] dark:text-white">Chatbots Don&apos;t Teach</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Generic AI tools dump finished answers and create an illusion of mastery while leaving long-term recall weak.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#f6f6ef] dark:bg-[#0f1f18] border border-[#e5e8e1] dark:border-[#1c362b]">
              <div className="w-11 h-11 rounded-2xl bg-[#dcf5e8] dark:bg-emerald-950/60 text-[#1b7a52] dark:text-emerald-400 flex items-center justify-center mb-4">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-[#10271e] dark:text-white">Fragile Study Plans</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Static schedules shatter the moment you fall behind by a day. Dynamic rebalancing keeps every session aligned with your exam.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: 3-STAGE PEDAGOGICAL LOOP */}
      <section id="how-it-works" className="relative z-10 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-flex px-3 py-1 rounded-full bg-[#dcf5e8] dark:bg-emerald-950/80 text-[#1b7a52] dark:text-emerald-300 text-xs font-bold uppercase tracking-wider">
              How It Works
            </span>
            <h2 className="mt-3 text-2xl sm:text-4xl font-black text-[#10271e] dark:text-white tracking-tight">
              A 3-Stage Pedagogical Loop Built for Real Comprehension
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0f1f18] border border-[#e5e8e1] dark:border-[#1c362b] shadow-[0_2px_12px_rgba(16,39,30,0.03)]">
              <span className="inline-flex px-2.5 py-1 rounded-lg bg-[#dcf5e8] dark:bg-emerald-950/80 text-[#1b7a52] dark:text-emerald-300 text-xs font-bold mb-3">
                Stage 01
              </span>
              <h3 className="text-lg font-extrabold text-[#10271e] dark:text-white">Diagnostic Gap Analysis</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Upload your syllabus PDF. CoursePilot extracts all units, maps prerequisite links in a Knowledge Graph, and spots exact weak spots.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#0f1f18] border border-[#e5e8e1] dark:border-[#1c362b] shadow-[0_2px_12px_rgba(16,39,30,0.03)]">
              <span className="inline-flex px-2.5 py-1 rounded-lg bg-[#fef3c7] dark:bg-amber-950/80 text-[#d97706] dark:text-amber-300 text-xs font-bold mb-3">
                Stage 02
              </span>
              <h3 className="text-lg font-extrabold text-[#10271e] dark:text-white">Socratic 1-on-1 AI Tutoring</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Your AI Tutor walks through guided diagnosis, clear intuition, worked examples, and targeted practice problems grounded in your course.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#0f1f18] border border-[#e5e8e1] dark:border-[#1c362b] shadow-[0_2px_12px_rgba(16,39,30,0.03)]">
              <span className="inline-flex px-2.5 py-1 rounded-lg bg-[#e0e7ff] dark:bg-blue-950/80 text-[#4f46e5] dark:text-blue-300 text-xs font-bold mb-3">
                Stage 03
              </span>
              <h3 className="text-lg font-extrabold text-[#10271e] dark:text-white">Adaptive Study Roadmap</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Every completed session and diagnostic score automatically updates readiness metrics and rebalances your daily schedule.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: ARCHITECTURAL COMPARISON MATRIX */}
      <section
        id="matrix"
        className="relative z-10 py-16 sm:py-20 bg-white/80 dark:bg-[#0c1a14] border-t border-[#e3e6de] dark:border-[#1c362b]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="inline-flex px-3 py-1 rounded-full bg-[#dcf5e8] dark:bg-emerald-950/80 text-[#1b7a52] dark:text-emerald-300 text-xs font-bold uppercase tracking-wider">
              Architectural Comparison
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-black text-[#10271e] dark:text-white">
              Why CoursePilot Outperforms Generic Chatbots
            </h2>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#e3e6de] dark:border-[#1c362b] bg-white dark:bg-[#0f1f18] shadow-[0_2px_12px_rgba(16,39,30,0.03)]">
            <table className="w-full min-w-[600px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e3e6de] dark:border-[#1c362b] bg-[#f6f6ef] dark:bg-[#091812] text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-wider">
                  <th className="py-4 px-6">Capability</th>
                  <th className="py-4 px-6">Generic Chatbots</th>
                  <th className="py-4 px-6 text-[#10271e] dark:text-emerald-300 bg-[#dcf5e8]/60 dark:bg-emerald-950/50">
                    CoursePilot AI
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e3e6de] dark:divide-[#1c362b] text-sm">
                <tr>
                  <td className="py-4 px-6 font-bold text-[#10271e] dark:text-white">Teaching Method</td>
                  <td className="py-4 px-6 text-slate-600 dark:text-slate-400">
                    Direct answer dumping; passive reading
                  </td>
                  <td className="py-4 px-6 font-semibold text-[#15803d] dark:text-emerald-400 bg-[#dcf5e8]/30 dark:bg-emerald-950/20">
                    Active Socratic questioning &amp; step-by-step mastery
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-bold text-[#10271e] dark:text-white">Knowledge Mapping</td>
                  <td className="py-4 px-6 text-slate-600 dark:text-slate-400">
                    Flat chat history without dependency tracking
                  </td>
                  <td className="py-4 px-6 font-semibold text-[#15803d] dark:text-emerald-400 bg-[#dcf5e8]/30 dark:bg-emerald-950/20">
                    Prerequisite Knowledge Graph across full syllabus
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-bold text-[#10271e] dark:text-white">Course Grounding</td>
                  <td className="py-4 px-6 text-slate-600 dark:text-slate-400">
                    Generic web answers outside your syllabus
                  </td>
                  <td className="py-4 px-6 font-semibold text-[#15803d] dark:text-emerald-400 bg-[#dcf5e8]/30 dark:bg-emerald-950/20">
                    PDF &amp; slide grounded retrieval with exact units
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-bold text-[#10271e] dark:text-white">Exam Planning</td>
                  <td className="py-4 px-6 text-slate-600 dark:text-slate-400">
                    Static lists with zero progress tracking
                  </td>
                  <td className="py-4 px-6 font-semibold text-[#15803d] dark:text-emerald-400 bg-[#dcf5e8]/30 dark:bg-emerald-950/20">
                    Dynamic daily calendar rebalancing to exam day
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FINAL FOREST GREEN CTA BANNER (matching Sidebar Keep Learning Card) */}
      <section className="relative z-10 py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#10271e] dark:bg-[#091812] border border-[#1b3d30] p-8 sm:p-12 text-center text-white shadow-xl space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-[#18382b] border border-[#25503f] text-amber-300 mx-auto flex items-center justify-center">
              <Rocket className="w-6 h-6" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
              Ready to master your next exam with clarity?
            </h2>
            <p className="text-sm sm:text-base text-emerald-100/80 max-w-xl mx-auto">
              Upload your syllabus in under two minutes, uncover hidden prerequisite gaps, and follow an adaptive AI study plan built just for you.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="inline-flex items-center space-x-2 px-7 py-3.5 rounded-full text-sm sm:text-base font-extrabold text-[#10271e] bg-[#fce8bc] hover:bg-[#f7dc9f] shadow-md transition-all"
              >
                <span>{isAuthenticated ? 'Open Dashboard' : 'Get Started Free'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/login"
                  className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-full text-sm sm:text-base font-bold text-white border border-[#2a5443] hover:bg-[#18382b] transition-all"
                >
                  <span>Log In</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 py-8 border-t border-[#e3e6de] dark:border-[#1c362b] text-center text-xs text-slate-500 dark:text-slate-400">
        <p>&copy; 2026 CoursePilot AI &bull; Personalized AI Learning Recovery Platform</p>
      </footer>
    </div>
  );
};

export default LandingPage;
