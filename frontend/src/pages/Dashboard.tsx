import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BarChart2,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Dumbbell,
  GraduationCap,
  Info,
  Lightbulb,
  Loader2,
  Play,
  RefreshCw,
  Target,
  TrendingUp,
  Trophy,
  X,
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

  // Live topic metrics from analytics overview (with clean defaults before first course)
  const hasAnalytics = Boolean(analytics?.overview && analytics.overview.total_topics > 0);
  const totalTopics = hasAnalytics ? analytics!.overview.total_topics : 24;
  const masteredTopics = hasAnalytics ? analytics!.overview.strong_topics : 16;
  const needsPractice = hasAnalytics ? analytics!.overview.weak_topics : 5;
  const notAssessed = hasAnalytics ? analytics!.overview.unassessed_topics : 3;

  const strongCount = hasAnalytics ? analytics!.overview.strong_topics : 12;
  const developingCount = hasAnalytics
    ? Math.max(0, totalTopics - masteredTopics - needsPractice - notAssessed)
    : 8;
  const weakCount = hasAnalytics ? analytics!.overview.weak_topics : 4;
  const unassessedCount = hasAnalytics ? analytics!.overview.unassessed_topics : 3;

  const overallPercent = hasAnalytics
    ? Math.round(analytics!.overview.average_mastery_percentage)
    : 67;

  const readinessPercent = analytics?.exam_readiness?.readiness_score
    ? Math.round(analytics.exam_readiness.readiness_score)
    : 78;

  // Multi-segment Topic Mastery donut math (circumference = 2 * pi * 40 = 251.2)
  const donutTotal = Math.max(1, strongCount + developingCount + weakCount + unassessedCount);
  const circ = 251.2;
  const segStrong = (strongCount / donutTotal) * circ;
  const segDeveloping = (developingCount / donutTotal) * circ;
  const segWeak = (weakCount / donutTotal) * circ;
  const segUnassessed = (unassessedCount / donutTotal) * circ;

  // Today's Study Plan items (from active plan or default structured items)
  const todaySessions = activePlan?.days?.[0]?.sessions?.slice(0, 3) || [];

  const studyItems =
    todaySessions.length > 0
      ? todaySessions.map((s, idx) => ({
          id: s.id,
          title: s.topic_name,
          subtitle: `${
            s.session_type === 'PRACTICE'
              ? 'Practice'
              : s.session_type === 'REVISION'
              ? 'Revise'
              : 'Learn'
          } • ${s.duration_minutes} min`,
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
            Let&apos;s continue your learning journey and achieve your goals.
          </p>
        </div>

        {/* Right: Your Goal Pill + Graduation Cap Accent */}
        <div className="flex items-center space-x-3 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              if (primaryCourse) {
                navigate(`/courses/${primaryCourse.id}`);
              } else {
                setIsCreateModalOpen(true);
              }
            }}
            className="flex items-center space-x-3 bg-white/95 dark:bg-[#0f1f18] rounded-2xl border border-[#e3e6de] dark:border-[#1c362b] px-4 py-2.5 shadow-xs hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all text-left group"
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

          <div
            aria-hidden="true"
            className="hidden md:flex w-11 h-11 rounded-2xl bg-gradient-to-br from-[#e7f3ec] to-[#f7ebd2] dark:from-[#163126] dark:to-[#243227] border border-[#dce7dc] dark:border-[#244637] items-center justify-center text-[#10271e] dark:text-[#f6cc78] shadow-xs"
          >
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>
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
        <div className="bg-white dark:bg-[#0f1f18] rounded-3xl border border-[#e3e6de] dark:border-[#1c362b] p-16 flex flex-col items-center justify-center text-center shadow-xs">
          <Loader2 className="w-8 h-8 text-[#1b7a52] animate-spin" />
          <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">
            Loading your dashboard...
          </p>
        </div>
      ) : loadError ? (
        <div className="bg-white dark:bg-[#0f1f18] rounded-3xl border border-rose-200 dark:border-rose-900/50 p-8 text-center shadow-xs">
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

          {/* ROW 1: 4 Summary Metric Cards matching Forest/Mint/Warm-Sand palette */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Stat 1: Total Topics */}
            <div className="relative overflow-hidden bg-white dark:bg-[#0f1f18] rounded-2xl border border-[#e5e8e1] dark:border-[#1c362b] p-4 shadow-[0_2px_12px_rgba(16,39,30,0.03)] flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#dcf5e8] dark:bg-emerald-950/70 text-[#1b7a52] dark:text-emerald-400 flex items-center justify-center shrink-0">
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
              <svg className="absolute right-0 bottom-0 w-24 h-12 text-[#e6f5ec] dark:text-emerald-950/40 pointer-events-none" viewBox="0 0 100 50" fill="currentColor">
                <path d="M0,50 Q40,10 100,25 L100,50 Z" />
              </svg>
            </div>

            {/* Stat 2: Mastered */}
            <div className="relative overflow-hidden bg-white dark:bg-[#0f1f18] rounded-2xl border border-[#e5e8e1] dark:border-[#1c362b] p-4 shadow-[0_2px_12px_rgba(16,39,30,0.03)] flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#d8f3e3] dark:bg-emerald-950/70 text-[#15803d] dark:text-emerald-400 flex items-center justify-center shrink-0">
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
                  <span className="text-[11px] font-bold text-[#15803d] dark:text-emerald-400">
                    &uarr; +2
                  </span>
                </div>
              </div>
              <svg className="absolute right-0 bottom-0 w-24 h-12 text-[#e6f5ec] dark:text-emerald-950/40 pointer-events-none" viewBox="0 0 100 50" fill="currentColor">
                <path d="M0,50 Q45,15 100,20 L100,50 Z" />
              </svg>
            </div>

            {/* Stat 3: Needs Practice */}
            <div className="relative overflow-hidden bg-white dark:bg-[#0f1f18] rounded-2xl border border-[#e5e8e1] dark:border-[#1c362b] p-4 shadow-[0_2px_12px_rgba(16,39,30,0.03)] flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#fef3c7] dark:bg-amber-950/70 text-[#d97706] dark:text-amber-400 flex items-center justify-center shrink-0">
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
              <svg className="absolute right-0 bottom-0 w-24 h-12 text-[#fbf2dc] dark:text-amber-950/30 pointer-events-none" viewBox="0 0 100 50" fill="currentColor">
                <path d="M0,50 Q50,20 100,30 L100,50 Z" />
              </svg>
            </div>

            {/* Stat 4: Not Assessed */}
            <div className="relative overflow-hidden bg-white dark:bg-[#0f1f18] rounded-2xl border border-[#e5e8e1] dark:border-[#1c362b] p-4 shadow-[0_2px_12px_rgba(16,39,30,0.03)] flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#e0e7ff] dark:bg-blue-950/70 text-[#4f46e5] dark:text-blue-400 flex items-center justify-center shrink-0">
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
              <svg className="absolute right-0 bottom-0 w-24 h-12 text-[#eef2ff] dark:text-blue-950/30 pointer-events-none" viewBox="0 0 100 50" fill="currentColor">
                <path d="M0,50 Q40,15 100,25 L100,50 Z" />
              </svg>
            </div>
          </div>

          {/* ROW 2: Learning Progress (Left) + Today's Study Plan (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Card: Learning Progress */}
            <div className="lg:col-span-7 bg-white dark:bg-[#0f1f18] rounded-3xl border border-[#e5e8e1] dark:border-[#1c362b] p-6 shadow-[0_4px_20px_rgba(16,39,30,0.03)] flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <BarChart2 className="w-5 h-5 text-[#1b7a52] dark:text-emerald-400" />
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
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-[#e3e6de] dark:border-[#1c362b] bg-[#fafaf6] dark:bg-[#142920] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition-colors"
                >
                  <span>{progressWindow}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>

              {/* Forest Green Donut Ring + 7-Day Smooth Emerald Area Line Chart */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-4 flex justify-center">
                  <div className="relative w-36 h-36 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="currentColor"
                        strokeWidth="10"
                        className="text-[#ebe8dc] dark:text-[#193328]"
                        fill="transparent"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#1b7a52"
                        strokeWidth="10"
                        strokeDasharray={251.2}
                        strokeDashoffset={251.2 * (1 - overallPercent / 100)}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                        fill="transparent"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
                        {overallPercent}%
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400 mt-1 leading-tight">
                        Overall
                        <br />
                        Progress
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Line Chart (Mon - Sun) */}
                <div className="sm:col-span-8">
                  <div className="relative h-40 w-full">
                    <svg viewBox="0 0 320 130" className="w-full h-full overflow-visible">
                      <defs>
                        <linearGradient id="forestAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#1b7a52" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#1b7a52" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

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
                            className="text-slate-100 dark:text-[#1c362b]"
                          />
                        </g>
                      ))}

                      <path
                        d="M 45,74 L 88,61 L 131,58 L 174,59 L 217,48 L 260,54 L 303,38 L 303,115 L 45,115 Z"
                        fill="url(#forestAreaGrad)"
                      />

                      <polyline
                        fill="none"
                        stroke="#1b7a52"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points="45,74 88,61 131,58 174,59 217,48 260,54 303,38"
                      />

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
                            fill={i === 6 ? '#10271e' : '#1b7a52'}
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

                      {/* Dark Forest Tooltip Pill at Sunday */}
                      <g transform="translate(285, 8)">
                        <rect
                          x="0"
                          y="0"
                          width="34"
                          height="18"
                          rx="6"
                          fill="#10271e"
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

              {/* Warm Sand/Cream Footer Banner inside Learning Progress */}
              <div
                onClick={() => navigate('/analytics')}
                className="cursor-pointer rounded-xl bg-[#faf3e1] dark:bg-amber-950/30 border border-[#efe2c2] dark:border-amber-900/40 px-4 py-2.5 flex items-center justify-between text-xs hover:brightness-98 transition-all"
              >
                <div className="flex items-center space-x-2">
                  <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="text-slate-700 dark:text-slate-200 font-medium">
                    <strong className="font-bold text-slate-900 dark:text-white">Great progress!</strong>{' '}
                    You improved by <span className="text-[#15803d] dark:text-emerald-400 font-bold">18%</span> this week.
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </div>
            </div>

            {/* Right Card: Today's Study Plan */}
            <div className="lg:col-span-5 bg-white dark:bg-[#0f1f18] rounded-3xl border border-[#e5e8e1] dark:border-[#1c362b] p-6 shadow-[0_4px_20px_rgba(16,39,30,0.03)] flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-[#1b7a52] dark:text-emerald-400" />
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Today&apos;s Study Plan
                  </h2>
                </div>

                <Link
                  to={primaryCourse ? `/courses/${primaryCourse.id}/study-plan` : '/study-plan'}
                  className="inline-flex items-center space-x-1 px-3 py-1 rounded-xl border border-[#e3e6de] dark:border-[#1c362b] bg-[#fafaf6] dark:bg-[#142920] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition-colors"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {/* Timeline List */}
              <div className="relative space-y-3 my-auto">
                <div className="absolute left-[11px] top-6 bottom-6 w-[1.5px] bg-slate-200 dark:bg-[#1c362b] pointer-events-none" />

                {studyItems.map((item) => (
                  <div key={item.id} className="relative flex items-center space-x-3">
                    <div
                      className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        item.isFirst
                          ? 'bg-[#d8f3e3] dark:bg-emerald-950 ring-4 ring-white dark:ring-[#0f1f18]'
                          : 'bg-white dark:bg-[#0f1f18] border-2 border-slate-200 dark:border-[#244637]'
                      }`}
                    >
                      {item.isFirst && <span className="w-2.5 h-2.5 rounded-full bg-[#10271e] dark:bg-emerald-400" />}
                    </div>

                    <div
                      className={`flex-1 min-w-0 flex items-center justify-between p-3 rounded-2xl border transition-all ${
                        item.isFirst
                          ? 'bg-[#f2f7f3] dark:bg-[#142b21] border-[#d6e7da] dark:border-[#244b3a]'
                          : 'bg-white dark:bg-[#0f1f18] border-[#ebeef0] dark:border-[#1c362b] hover:border-emerald-200'
                      }`}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            item.type === 'PRACTICE'
                              ? 'bg-slate-100 dark:bg-[#193328] text-slate-600 dark:text-slate-300'
                              : item.type === 'REVISION'
                              ? 'bg-[#dcf5e8] dark:bg-emerald-950/60 text-[#15803d] dark:text-emerald-400'
                              : 'bg-[#dcf5e8] dark:bg-emerald-950 text-[#1b7a52] dark:text-emerald-400'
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
                            ? 'bg-[#10271e] hover:bg-[#183a2d] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white shadow-xs'
                            : 'bg-white dark:bg-[#142920] border border-[#e3e6de] dark:border-[#244637] text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span>{item.isFirst ? 'Continue' : 'Start'}</span>
                        {item.isFirst && <ArrowRight className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ROW 3: Topic Mastery | Exam Readiness | Next Best Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Card 1: Topic Mastery Donut Breakdown */}
            <div className="lg:col-span-4 bg-white dark:bg-[#0f1f18] rounded-3xl border border-[#e5e8e1] dark:border-[#1c362b] p-5 shadow-[0_4px_20px_rgba(16,39,30,0.03)] flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <BarChart2 className="w-4 h-4 text-[#1b7a52] dark:text-emerald-400" />
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Topic Mastery
                  </h3>
                </div>
                <Link
                  to={primaryCourse ? `/courses/${primaryCourse.id}/analytics` : '/analytics'}
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl border border-[#e3e6de] dark:border-[#1c362b] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#142920] transition-colors"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="grid grid-cols-12 gap-3 items-center my-auto py-1">
                {/* Multi-Segment Donut Chart */}
                <div className="col-span-6 flex justify-center">
                  <div className="relative w-28 h-28 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#ece9de"
                        strokeWidth="13"
                        fill="transparent"
                      />
                      {/* Strong */}
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#168053"
                        strokeWidth="13"
                        strokeDasharray={`${segStrong} ${circ}`}
                        strokeDashoffset={0}
                        fill="transparent"
                      />
                      {/* Developing */}
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#f5b82e"
                        strokeWidth="13"
                        strokeDasharray={`${segDeveloping} ${circ}`}
                        strokeDashoffset={-segStrong}
                        fill="transparent"
                      />
                      {/* Weak */}
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#ef5350"
                        strokeWidth="13"
                        strokeDasharray={`${segWeak} ${circ}`}
                        strokeDashoffset={-(segStrong + segDeveloping)}
                        fill="transparent"
                      />
                      {/* Not Assessed */}
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#94a3b8"
                        strokeWidth="13"
                        strokeDasharray={`${segUnassessed} ${circ}`}
                        strokeDashoffset={-(segStrong + segDeveloping + segWeak)}
                        fill="transparent"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-xl font-black text-slate-900 dark:text-white leading-none">
                        {overallPercent}%
                      </span>
                      <span className="text-[9.5px] font-semibold text-slate-400 mt-0.5">
                        Avg Mastery
                      </span>
                    </div>
                  </div>
                </div>

                {/* Legend Counts */}
                <div className="col-span-6 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center space-x-1.5 text-slate-600 dark:text-slate-300 font-medium">
                      <span className="w-2 h-2 rounded-full bg-[#168053]" />
                      <span>Strong</span>
                    </span>
                    <strong className="text-slate-900 dark:text-white">{strongCount}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center space-x-1.5 text-slate-600 dark:text-slate-300 font-medium">
                      <span className="w-2 h-2 rounded-full bg-[#f5b82e]" />
                      <span>Developing</span>
                    </span>
                    <strong className="text-slate-900 dark:text-white">{developingCount}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center space-x-1.5 text-slate-600 dark:text-slate-300 font-medium">
                      <span className="w-2 h-2 rounded-full bg-[#ef5350]" />
                      <span>Weak</span>
                    </span>
                    <strong className="text-slate-900 dark:text-white">{weakCount}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center space-x-1.5 text-slate-600 dark:text-slate-300 font-medium">
                      <span className="w-2 h-2 rounded-full bg-[#94a3b8]" />
                      <span>Not Assessed</span>
                    </span>
                    <strong className="text-slate-900 dark:text-white">{unassessedCount}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Exam Readiness */}
            <div className="lg:col-span-4 bg-white dark:bg-[#0f1f18] rounded-3xl border border-[#e5e8e1] dark:border-[#1c362b] p-5 shadow-[0_4px_20px_rgba(16,39,30,0.03)] flex flex-col justify-between space-y-4">
              <div className="flex items-center space-x-2">
                <Target className="w-4 h-4 text-rose-500" />
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Exam Readiness
                </h3>
              </div>

              <div className="grid grid-cols-12 gap-2 items-center py-1">
                <div className="col-span-6 flex flex-col items-center justify-center relative">
                  <svg viewBox="0 0 120 70" className="w-32 h-20">
                    <path
                      d="M 15 60 A 45 45 0 0 1 105 60"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="10"
                      strokeLinecap="round"
                      className="text-[#ece9de] dark:text-[#193328]"
                    />
                    <defs>
                      <linearGradient id="readinessForestGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#16794f" />
                        <stop offset="100%" stopColor="#2ea66f" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 15 60 A 45 45 0 0 1 105 60"
                      fill="none"
                      stroke="url(#readinessForestGrad)"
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
                      {analytics?.exam_readiness?.category || 'Almost Ready'}
                    </div>
                  </div>
                </div>

                <div className="col-span-6 space-y-2 border-l border-slate-100 dark:border-[#1c362b] pl-3 text-xs">
                  <div className="flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#168053] shrink-0" />
                    <span className="text-slate-600 dark:text-slate-400">
                      Strong Topics:{' '}
                      <strong className="text-slate-900 dark:text-white">{strongCount}</strong>
                    </span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="text-slate-600 dark:text-slate-400">
                      Weak Topics:{' '}
                      <strong className="text-slate-900 dark:text-white">{needsPractice}</strong>
                    </span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-slate-600 dark:text-slate-400">
                      Needs Assessment:{' '}
                      <strong className="text-slate-900 dark:text-white">{notAssessed}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#e6f4ec] dark:bg-emerald-950/50 border border-[#cde7d8] dark:border-emerald-900/50 px-3.5 py-2 flex items-center space-x-2 text-xs font-semibold text-[#14532d] dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-[#168053] shrink-0" />
                <span className="truncate">
                  {analytics?.exam_readiness?.recommended_actions?.[0] ||
                    'Keep focusing on core topics and practice!'}
                </span>
              </div>
            </div>

            {/* Card 3: Next Best Actions */}
            <div className="lg:col-span-4 bg-white dark:bg-[#0f1f18] rounded-3xl border border-[#e5e8e1] dark:border-[#1c362b] p-5 shadow-[0_4px_20px_rgba(16,39,30,0.03)] flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Lightbulb className="w-4 h-4 text-amber-500 fill-amber-400" />
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Next Best Actions
                  </h3>
                </div>
                <Link
                  to={primaryCourse ? `/courses/${primaryCourse.id}/knowledge-gaps` : '/knowledge-graph'}
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl border border-[#e3e6de] dark:border-[#1c362b] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#142920] transition-colors"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="space-y-2 my-auto">
                <button
                  type="button"
                  onClick={() => navigate(analytics?.recommendations?.[0]?.action_url || '/tutor')}
                  className="w-full text-left p-2.5 rounded-2xl bg-[#fbf1da] dark:bg-amber-950/40 hover:bg-[#f8e9c7] border border-[#f0dfb8] dark:border-amber-800/40 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-white/80 dark:bg-[#193328] text-[#1b7a52] dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                        {analytics?.recommendations?.[0]?.title || 'Revise Weak Topics'}
                      </div>
                      <div className="text-[10.5px] text-slate-600 dark:text-slate-400 truncate">
                        {analytics?.recommendations?.[0]?.reason || 'Focus on prerequisite concepts first.'}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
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
                  className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#f4f7f4] dark:hover:bg-[#142920] flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-[#e0e7ff] dark:bg-blue-950 text-[#4f46e5] dark:text-blue-400 flex items-center justify-center shrink-0">
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
                        Take a Fresh Assessment
                      </span>
                      <span className="text-[10px] text-slate-400 block truncate">
                        Check your improvement.
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/tutor')}
                  className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#f4f7f4] dark:hover:bg-[#142920] flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-[#dcf5e8] dark:bg-emerald-950 text-[#1b7a52] dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <BookOpen className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block truncate">
                        Explore Tabulation Examples
                      </span>
                      <span className="text-[10px] text-slate-400 block truncate">
                        Strengthen your concepts.
                      </span>
                    </div>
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
