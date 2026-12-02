import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BarChart2,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Dumbbell,
  Info,
  Lightbulb,
  Loader2,
  MessageSquare,
  Play,
  RefreshCw,
  Target,
  TrendingUp,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  Course,
  CourseCreatePayload,
  CourseUpdatePayload,
  FullAnalyticsDashboardData,
  StudyPlan,
} from '../types';
import { courseService } from '../services/courseService';
import { analyticsService } from '../services/analyticsService';
import { getActiveStudyPlan } from '../services/planService';
import { extractApiErrorMessage } from '../services/api';
import { CourseFormModal } from '../components/course';
import { OnboardingGuide } from '../components/common/OnboardingGuide';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState<Course[]>([]);
  const [analytics, setAnalytics] = useState<FullAnalyticsDashboardData | null>(null);
  const [activePlan, setActivePlan] = useState<StudyPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [progressWindow, setProgressWindow] = useState<'Last 7 Days' | 'Last 30 Days'>('Last 7 Days');

  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const response = await courseService.getCourses();
      const courseList = response.data.courses;
      setCourses(courseList);

      if (courseList.length > 0) {
        const primaryCourseId = courseList[0].id;
        // Silently load analytics & active study plan for the primary course
        const [analyticsRes, planRes] = await Promise.allSettled([
          analyticsService.getFullAnalyticsDashboard(primaryCourseId),
          getActiveStudyPlan(primaryCourseId),
        ]);

        if (analyticsRes.status === 'fulfilled') {
          setAnalytics(analyticsRes.value.data);
        }
        if (planRes.status === 'fulfilled') {
          setActivePlan(planRes.value);
        }
      }
    } catch (error) {
      setLoadError(
        extractApiErrorMessage(error, 'Failed to load dashboard data. Please try again.')
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboardData();
  }, [fetchDashboardData]);

  const handleCreateCourse = async (
    payload: CourseCreatePayload | CourseUpdatePayload
  ) => {
    const response = await courseService.createCourse(payload as CourseCreatePayload);
    setCourses((prev) => [response.data, ...prev]);
    setIsCreateModalOpen(false);
    setNotice(`Course "${response.data.title}" added to your dashboard.`);
  };

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Divyansh';
  const primaryCourse = courses[0] || null;
  const goalTitle = primaryCourse ? `Ace Your ${primaryCourse.title} Exam` : 'Ace Your DSA Exam';

  // Compute live metrics with clean visual defaults matching design
  const totalTopics = analytics?.overview?.total_topics ?? 24;
  const masteredTopics = analytics?.overview?.strong_topics ?? 16;
  const needsPractice = analytics?.overview?.weak_topics ?? 5;
  const notAssessed = analytics?.overview?.unassessed_topics ?? 3;

  const overallPercent = analytics?.overview?.average_mastery_percentage
    ? Math.round(analytics.overview.average_mastery_percentage)
    : 67;

  const readinessPercent = analytics?.exam_readiness?.readiness_score
    ? Math.round(analytics.exam_readiness.readiness_score)
    : 78;

  // Today's Study Plan items (from active plan or default structured items)
  const todaySessions = activePlan?.days?.[0]?.sessions?.slice(0, 3) || [];

  const studyItems =
    todaySessions.length > 0
      ? todaySessions.map((s, idx) => ({
          id: s.id,
          title: s.topic_name,
          subtitle: `${s.session_type === 'PRACTICE' ? 'Practice' : s.session_type === 'REVISION' ? 'Revise' : 'Learn'} • ${s.duration_minutes} min`,
          type: s.session_type,
          isFirst: idx === 0,
          courseId: primaryCourse?.id,
          topicId: s.topic_id,
        }))
      : [
          {
            id: 'item-1',
            title: 'Dynamic Programming',
            subtitle: 'Learn • 45 min',
            type: 'LEARN',
            isFirst: true,
            courseId: primaryCourse?.id,
            topicId: undefined,
          },
          {
            id: 'item-2',
            title: 'DP Practice Questions',
            subtitle: 'Practice • 30 min',
            type: 'PRACTICE',
            isFirst: false,
            courseId: primaryCourse?.id,
            topicId: undefined,
          },
          {
            id: 'item-3',
            title: 'Revision: Recursion',
            subtitle: 'Revise • 20 min',
            type: 'REVISION',
            isFirst: false,
            courseId: primaryCourse?.id,
            topicId: undefined,
          },
        ];

  return (
    <div className="space-y-5 pb-8 max-w-7xl mx-auto">
      {/* Top Greeting & "Your Goal" Pill Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            Hello, {firstName}! <span className="animate-wiggle inline-block">👋</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 font-medium">
            Let&apos;s continue your learning journey
          </p>
        </div>

        {/* Right: Your Goal Pill */}
        <button
          type="button"
          onClick={() => {
            if (primaryCourse) {
              navigate(`/courses/${primaryCourse.id}`);
            } else {
              setIsCreateModalOpen(true);
            }
          }}
          className="self-start sm:self-auto flex items-center space-x-3 bg-white/95 dark:bg-slate-900 rounded-2xl border border-indigo-100 dark:border-slate-800 px-4 py-2.5 shadow-xs hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-700 transition-all text-left group"
        >
          <div className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200/70 dark:border-rose-800/50 flex items-center justify-center text-rose-500 shrink-0">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 block leading-none">
              Your Goal
            </span>
            <span className="text-xs font-extrabold text-slate-800 dark:text-white mt-0.5 block">
              {goalTitle}
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200 shadow-xs"
        >
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="p-1 rounded text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-16 flex flex-col items-center justify-center text-center shadow-xs">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">
            Loading your dashboard...
          </p>
        </div>
      ) : loadError ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-rose-200 dark:border-rose-900/50 p-8 text-center shadow-xs">
          <div className="mx-auto w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
            Could not load dashboard summary
          </h2>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">{loadError}</p>
          <button
            type="button"
            onClick={() => void fetchDashboardData()}
            className="mt-4 inline-flex items-center space-x-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
        </div>
      ) : (
        <>
          {courses.length === 0 && <OnboardingGuide courses={courses} />}

          {/* ROW 1: 4 Summary Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Stat 1: Total Topics */}
            <div className="relative overflow-hidden bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-4 shadow-[0_2px_12px_rgba(0,0,0,0.02)] flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#ede9fe] dark:bg-indigo-950/70 text-[#6366f1] dark:text-indigo-400 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="relative z-10">
                <div className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                  {totalTopics}
                </div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                  Total Topics
                </div>
              </div>
              <svg className="absolute right-0 bottom-0 w-24 h-12 text-indigo-50 dark:text-indigo-950/40 pointer-events-none" viewBox="0 0 100 50" fill="currentColor">
                <path d="M0,50 Q40,10 100,25 L100,50 Z" />
              </svg>
            </div>

            {/* Stat 2: Mastered */}
            <div className="relative overflow-hidden bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-4 shadow-[0_2px_12px_rgba(0,0,0,0.02)] flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#dcfce7] dark:bg-emerald-950/70 text-[#10b981] dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="relative z-10">
                <div className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                  {masteredTopics}
                </div>
                <div className="flex items-center space-x-1.5 mt-1">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Mastered
                  </span>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    &uarr; +2
                  </span>
                </div>
              </div>
              <svg className="absolute right-0 bottom-0 w-24 h-12 text-emerald-50 dark:text-emerald-950/40 pointer-events-none" viewBox="0 0 100 50" fill="currentColor">
                <path d="M0,50 Q45,15 100,20 L100,50 Z" />
              </svg>
            </div>

            {/* Stat 3: Needs Practice */}
            <div className="relative overflow-hidden bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-4 shadow-[0_2px_12px_rgba(0,0,0,0.02)] flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#fef3c7] dark:bg-amber-950/70 text-[#f59e0b] dark:text-amber-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="relative z-10">
                <div className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                  {needsPractice}
                </div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                  Needs Practice
                </div>
              </div>
              <svg className="absolute right-0 bottom-0 w-24 h-12 text-amber-50 dark:text-amber-950/40 pointer-events-none" viewBox="0 0 100 50" fill="currentColor">
                <path d="M0,50 Q50,20 100,30 L100,50 Z" />
              </svg>
            </div>

            {/* Stat 4: Not Assessed */}
            <div className="relative overflow-hidden bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-4 shadow-[0_2px_12px_rgba(0,0,0,0.02)] flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#dbeafe] dark:bg-blue-950/70 text-[#3b82f6] dark:text-blue-400 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="relative z-10">
                <div className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                  {notAssessed}
                </div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                  Not Assessed
                </div>
              </div>
              <svg className="absolute right-0 bottom-0 w-24 h-12 text-blue-50 dark:text-blue-950/40 pointer-events-none" viewBox="0 0 100 50" fill="currentColor">
                <path d="M0,50 Q40,15 100,25 L100,50 Z" />
              </svg>
            </div>
          </div>

          {/* ROW 2: Learning Progress (Left) + Today's Study Plan (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Card: Learning Progress */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <BarChart2 className="w-5 h-5 text-[#6366f1]" />
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Learning Progress
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setProgressWindow((prev) =>
                      prev === 'Last 7 Days' ? 'Last 30 Days' : 'Last 7 Days'
                    )
                  }
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition-colors"
                >
                  <span>{progressWindow}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>

              {/* Donut Ring + 7-Day Smooth Area Line Chart */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                {/* Left Donut Ring */}
                <div className="sm:col-span-4 flex justify-center">
                  <div className="relative w-36 h-36 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="currentColor"
                        strokeWidth="10"
                        className="text-[#ede9fe] dark:text-slate-800"
                        fill="transparent"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#6366f1"
                        strokeWidth="10"
                        strokeDasharray={251.2}
                        strokeDashoffset={251.2 * (1 - overallPercent / 100)}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                        fill="transparent"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
                        {overallPercent}%
                      </span>
                      <span className="text-xs font-semibold text-slate-400 mt-1">
                        Overall
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Line Chart (Mon - Sun) */}
                <div className="sm:col-span-8">
                  <div className="relative h-40 w-full">
                    <svg viewBox="0 0 320 130" className="w-full h-full overflow-visible">
                      <defs>
                        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {/* Horizontal Grid Lines & Y-Labels */}
                      {[
                        { y: 15, label: '100%' },
                        { y: 40, label: '75%' },
                        { y: 65, label: '50%' },
                        { y: 90, label: '25%' },
                        { y: 115, label: '0%' },
                      ].map((row) => (
                        <g key={row.label}>
                          <text
                            x="0"
                            y={row.y + 3}
                            className="fill-slate-400 text-[9px] font-medium"
                          >
                            {row.label}
                          </text>
                          <line
                            x1="32"
                            y1={row.y}
                            x2="310"
                            y2={row.y}
                            stroke="currentColor"
                            strokeDasharray="3,3"
                            className="text-slate-100 dark:text-slate-800"
                          />
                        </g>
                      ))}

                      {/* Shaded Area */}
                      <path
                        d="M 45,74 L 88,61 L 131,58 L 174,59 L 217,48 L 260,54 L 303,38 L 303,115 L 45,115 Z"
                        fill="url(#areaGrad)"
                      />

                      {/* Connecting Line */}
                      <polyline
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points="45,74 88,61 131,58 174,59 217,48 260,54 303,38"
                      />

                      {/* Data Dots */}
                      {[
                        { x: 45, y: 74, day: 'Mon' },
                        { x: 88, y: 61, day: 'Tue' },
                        { x: 131, y: 58, day: 'Wed' },
                        { x: 174, y: 59, day: 'Thu' },
                        { x: 217, y: 48, day: 'Fri' },
                        { x: 260, y: 54, day: 'Sat' },
                        { x: 303, y: 38, day: 'Sun' },
                      ].map((pt, i) => (
                        <g key={pt.day}>
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={i === 6 ? 4.5 : 3.5}
                            fill={i === 6 ? '#4f46e5' : '#6366f1'}
                            stroke="#ffffff"
                            strokeWidth="1.5"
                          />
                          <text
                            x={pt.x}
                            y="129"
                            textAnchor="middle"
                            className="fill-slate-400 text-[9px] font-medium"
                          >
                            {pt.day}
                          </text>
                        </g>
                      ))}

                      {/* Dark Floating Tooltip Pill at Sunday */}
                      <g transform="translate(285, 8)">
                        <rect
                          x="0"
                          y="0"
                          width="34"
                          height="18"
                          rx="6"
                          fill="#1e1b4b"
                        />
                        <text
                          x="17"
                          y="12"
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="9"
                          fontWeight="bold"
                        >
                          {overallPercent}%
                        </text>
                      </g>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Footer Highlight Pill inside Learning Progress */}
              <div
                onClick={() => navigate('/analytics')}
                className="cursor-pointer rounded-xl bg-gradient-to-r from-[#f5f3ff] to-[#ede9fe]/70 dark:from-indigo-950/60 dark:to-purple-950/40 px-4 py-2.5 flex items-center justify-between text-xs hover:brightness-98 transition-all"
              >
                <div className="flex items-center space-x-2">
                  <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="text-slate-700 dark:text-slate-200 font-medium">
                    <strong className="font-bold text-slate-900 dark:text-white">Great progress!</strong>{' '}
                    You&apos;ve improved by <span className="text-indigo-600 dark:text-indigo-400 font-bold">18%</span> this week.
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* Right Card: Today's Study Plan */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-[#6366f1]" />
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Today&apos;s Study Plan
                  </h2>
                </div>

                <Link
                  to={primaryCourse ? `/courses/${primaryCourse.id}/study-plan` : '/study-plan'}
                  className="inline-flex items-center space-x-1 px-3 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition-colors"
                >
                  <span>View Plan</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {/* Timeline List */}
              <div className="relative space-y-3 my-auto">
                {/* Vertical connector line */}
                <div className="absolute left-[11px] top-6 bottom-6 w-[1.5px] bg-slate-200 dark:bg-slate-800 pointer-events-none" />

                {studyItems.map((item) => (
                  <div key={item.id} className="relative flex items-center space-x-3">
                    {/* Timeline Node */}
                    <div
                      className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        item.isFirst
                          ? 'bg-[#ede9fe] dark:bg-indigo-950 ring-4 ring-white dark:ring-slate-900'
                          : 'bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {item.isFirst && <span className="w-2.5 h-2.5 rounded-full bg-[#6366f1]" />}
                    </div>

                    {/* Session Card */}
                    <div
                      className={`flex-1 flex items-center justify-between p-3 rounded-2xl border transition-all ${
                        item.isFirst
                          ? 'bg-[#f5f3ff]/80 dark:bg-indigo-950/40 border-indigo-100 dark:border-indigo-900/50'
                          : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-slate-200'
                      }`}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            item.type === 'PRACTICE'
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                              : item.type === 'REVISION'
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                              : 'bg-[#ede9fe] dark:bg-indigo-950 text-[#6366f1] dark:text-indigo-400'
                          }`}
                        >
                          {item.type === 'PRACTICE' ? (
                            <Dumbbell className="w-4 h-4" />
                          ) : item.type === 'REVISION' ? (
                            <RefreshCw className="w-4 h-4" />
                          ) : (
                            <BookOpen className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                            {item.title}
                          </h4>
                          <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (item.courseId && item.topicId) {
                            navigate(`/tutor?course_id=${item.courseId}&topic_id=${item.topicId}`);
                          } else if (item.courseId) {
                            navigate(`/tutor?course_id=${item.courseId}`);
                          } else {
                            navigate('/tutor');
                          }
                        }}
                        className={`ml-2 shrink-0 inline-flex items-center space-x-1 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                          item.isFirst
                            ? 'bg-gradient-to-r from-[#6366f1] to-[#4f46e5] text-white shadow-sm shadow-indigo-500/25 hover:brightness-105'
                            : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span>{item.isFirst ? 'Continue' : 'Start'}</span>
                        {item.isFirst && <Play className="w-3 h-3 fill-current" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ROW 3: Exam Readiness | Recent Activity | Recommended Next Steps */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Card 1: Exam Readiness */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-5 shadow-[0_4px_20px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-4">
              <div className="flex items-center space-x-2">
                <Target className="w-4 h-4 text-rose-500" />
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Exam Readiness
                </h3>
              </div>

              <div className="grid grid-cols-12 gap-2 items-center py-1">
                {/* Semi-Circle Arc Gauge */}
                <div className="col-span-6 flex flex-col items-center justify-center relative">
                  <svg viewBox="0 0 120 70" className="w-32 h-20">
                    <path
                      d="M 15 60 A 45 45 0 0 1 105 60"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="10"
                      strokeLinecap="round"
                      className="text-slate-100 dark:text-slate-800"
                    />
                    <defs>
                      <linearGradient id="readinessGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#34d399" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 15 60 A 45 45 0 0 1 105 60"
                      fill="none"
                      stroke="url(#readinessGrad)"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={141.37}
                      strokeDashoffset={141.37 * (1 - readinessPercent / 100)}
                    />
                  </svg>
                  <div className="text-center -mt-6">
                    <div className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                      {readinessPercent}%
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
                      Almost Ready
                    </div>
                  </div>
                </div>

                {/* Topic Breakdown */}
                <div className="col-span-6 space-y-2 border-l border-slate-100 dark:border-slate-800 pl-3 text-xs">
                  <div className="flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="text-slate-600 dark:text-slate-400">
                      Strong Topics: <strong className="text-slate-900 dark:text-white">{masteredTopics > 12 ? 12 : masteredTopics}</strong>
                    </span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="text-slate-600 dark:text-slate-400">
                      Weak Topics: <strong className="text-slate-900 dark:text-white">{needsPractice}</strong>
                    </span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-slate-600 dark:text-slate-400">
                      Needs Assessment: <strong className="text-slate-900 dark:text-white">{notAssessed}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-900/50 px-3.5 py-2 flex items-center space-x-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Keep focusing on DP and Graphs!</span>
              </div>
            </div>

            {/* Card 2: Recent Activity */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-5 shadow-[0_4px_20px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Recent Activity
                  </h3>
                </div>

                <Link
                  to="/analytics"
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition-colors"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="space-y-3 my-auto">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#ede9fe] dark:bg-indigo-950 text-[#6366f1] flex items-center justify-center shrink-0">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                      <span className="text-slate-500 dark:text-slate-400 font-medium">Completed:</span> Grid DP Practice
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 text-[11px] text-slate-400 shrink-0 ml-2">
                    <span>2h ago</span>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#ede9fe] dark:bg-indigo-950 text-[#6366f1] flex items-center justify-center shrink-0">
                      <BarChart2 className="w-4 h-4" />
                    </div>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                      <span className="text-slate-500 dark:text-slate-400 font-medium">Updated Mastery:</span>{' '}
                      <span className="text-indigo-600 dark:text-indigo-400 font-bold">Recursion</span>
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 text-[11px] text-slate-400 shrink-0 ml-2">
                    <span>4h ago</span>
                    <span className="text-emerald-500 font-bold">&uarr;</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#ede9fe] dark:bg-indigo-950 text-[#6366f1] flex items-center justify-center shrink-0">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                      Generated Study Plan
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 text-[11px] text-slate-400 shrink-0 ml-2">
                    <span>1d ago</span>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3: Recommended Next Steps */}
            <div className="lg:col-span-4 bg-gradient-to-br from-white via-[#fffbeb]/40 to-[#fef3c7]/35 dark:from-slate-900 dark:to-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-5 shadow-[0_4px_20px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-3">
              <div className="flex items-center space-x-2">
                <Lightbulb className="w-4 h-4 text-amber-500 fill-amber-400" />
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Recommended Next Steps
                </h3>
              </div>

              <div className="space-y-2 my-auto">
                <button
                  type="button"
                  onClick={() => navigate('/tutor')}
                  className="w-full text-left p-2.5 rounded-2xl bg-[#fef3c7]/60 dark:bg-amber-950/40 hover:bg-[#fef3c7]/90 border border-amber-200/50 dark:border-amber-800/40 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#ede9fe] dark:bg-indigo-950 text-[#6366f1] flex items-center justify-center shrink-0">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                        Revise DP State
                      </div>
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                        It&apos;s a key concept for Grid DP.
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      primaryCourse
                        ? `/courses/${primaryCourse.id}/diagnostic`
                        : '/courses'
                    )
                  }
                  className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-white/80 dark:hover:bg-slate-800/70 flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      Take a Fresh Assessment
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/tutor')}
                  className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-white/80 dark:hover:bg-slate-800/70 flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <BookOpen className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      Explore Tabulation Examples
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <CourseFormModal
        isOpen={isCreateModalOpen}
        mode="create"
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateCourse}
      />
    </div>
  );
};

export default Dashboard;
