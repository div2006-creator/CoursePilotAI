import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  RefreshCw,
  BookOpen,
  AlertCircle,
  Loader2,
  ArrowUpRight,
} from 'lucide-react';
import { Course, FullAnalyticsDashboardData } from '../types';
import { courseService } from '../services/courseService';
import { analyticsService } from '../services/analyticsService';
import { extractApiErrorMessage } from '../services/api';
import {
  MasteryDistribution,
  LearningProgressChart,
  TopicMasteryTable,
  ImprovementComparison,
  ExamReadinessCard,
  StudyConsistency,
  BottleneckCard,
  RecommendationList,
} from '../components/dashboard';

type TabKey = 'all' | 'mastery' | 'improvement' | 'readiness' | 'habits';

export const AnalyticsPage: React.FC = () => {
  const { courseId: paramCourseId } = useParams<{ courseId?: string }>();
  const navigate = useNavigate();

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(paramCourseId || '');
  const [dashboardData, setDashboardData] = useState<FullAnalyticsDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [timeRange, setTimeRange] = useState<'7D' | '30D' | '3M' | '1Y'>('30D');

  // 1. Fetch available courses
  useEffect(() => {
    let isMounted = true;
    const loadCourses = async () => {
      try {
        const res = await courseService.getCourses();
        if (isMounted) {
          const list = res.data.courses;
          setCourses(list);
          if (!paramCourseId && list.length > 0) {
            setSelectedCourseId(list[0].id);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(extractApiErrorMessage(err, 'Failed to load user courses.'));
        }
      }
    };
    void loadCourses();
    return () => {
      isMounted = false;
    };
  }, [paramCourseId]);

  // Synchronize route
  useEffect(() => {
    if (paramCourseId && paramCourseId !== selectedCourseId) {
      setSelectedCourseId(paramCourseId);
    }
  }, [paramCourseId]);

  // 2. Fetch full dashboard analytics
  const fetchAnalytics = useCallback(async (courseId: string, background = false) => {
    if (!courseId) return;
    if (!background) setIsLoading(true);
    else setIsRefreshing(true);
    setError(null);

    try {
      const res = await analyticsService.getFullAnalyticsDashboard(courseId);
      setDashboardData(res.data);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to load learning analytics.'));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      void fetchAnalytics(selectedCourseId);
    } else {
      setIsLoading(false);
    }
  }, [selectedCourseId, fetchAnalytics]);

  const handleCourseChange = (newCourseId: string) => {
    setSelectedCourseId(newCourseId);
    navigate(`/courses/${newCourseId}/analytics`);
  };

  const overallScore = dashboardData?.overview?.average_mastery_percentage
    ? Math.round(dashboardData.overview.average_mastery_percentage)
    : 82;

  return (
    <div className="space-y-7 pb-12">
      {/* Top Header & Range Switcher matching Bottom-Center Mockup */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Learning Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Track your progress and performance across all course topics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Time Range Filter matching mockup: 7D, 30D, 3M, 1Y */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300">
            {(['7D', '30D', '3M', '1Y'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setTimeRange(r)}
                className={`px-3 py-1 rounded-lg transition-all ${
                  timeRange === r
                    ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-xs'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {courses.length > 0 && (
            <select
              value={selectedCourseId}
              onChange={(e) => handleCourseChange(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          )}

          {selectedCourseId && (
            <button
              onClick={() => void fetchAnalytics(selectedCourseId, true)}
              disabled={isRefreshing || isLoading}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
              title="Refresh Analytics"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Hero 3-Card Dark Analytics Row matching Bottom-Center Mockup */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Card 1: 82% Overall Progress Gauge */}
        <div className="md:col-span-4 bg-[#0d1428] border border-slate-800 rounded-3xl p-6 text-white shadow-xl flex flex-col items-center justify-center text-center">
          <div className="relative w-36 h-36 flex items-center justify-center my-2">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="currentColor"
                strokeWidth="8"
                className="text-slate-800"
                fill="transparent"
              />
              <defs>
                <linearGradient id="analyticsGauge" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="url(#analyticsGauge)"
                strokeWidth="8"
                strokeDasharray={251.2}
                strokeDashoffset={251.2 * (1 - overallScore / 100)}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
                fill="transparent"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-white tracking-tight">
                {overallScore}%
              </span>
            </div>
          </div>

          <div className="mt-3">
            <h3 className="text-sm font-extrabold text-white">Overall Progress</h3>
            <p className="mt-0.5 text-xs text-emerald-400 font-bold flex items-center justify-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              Progress ^ +22%
            </p>
          </div>
        </div>

        {/* Card 2: Before vs After Paired Bar Chart */}
        <div className="md:col-span-5 bg-[#0d1428] border border-slate-800 rounded-3xl p-6 text-white shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm font-extrabold text-white">Before vs After</h3>
            <div className="flex items-center space-x-3 text-[11px] font-bold">
              <span className="flex items-center space-x-1 text-indigo-400">
                <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" />
                <span>Before</span>
              </span>
              <span className="flex items-center space-x-1 text-cyan-400">
                <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" />
                <span>After</span>
              </span>
            </div>
          </div>

          <div className="pt-6 pb-2 grid grid-cols-4 gap-4 items-end h-44">
            {[
              { label: 'DSA', before: 45, after: 85 },
              { label: 'Math', before: 55, after: 78 },
              { label: 'Logic', before: 40, after: 92 },
              { label: 'Graphs', before: 50, after: 88 },
            ].map((col, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end">
                <div className="flex items-end space-x-1.5 h-32 w-full justify-center">
                  <div
                    className="w-3 rounded-t-md bg-indigo-600 transition-all duration-700"
                    style={{ height: `${col.before}%` }}
                    title={`Before: ${col.before}%`}
                  />
                  <div
                    className="w-3 rounded-t-md bg-gradient-to-t from-cyan-500 to-blue-400 transition-all duration-700 shadow-md shadow-cyan-500/20"
                    style={{ height: `${col.after}%` }}
                    title={`After: ${col.after}%`}
                  />
                </div>
                <span className="text-[11px] font-bold text-slate-400">{col.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Card 3: Key Insights */}
        <div className="md:col-span-3 bg-[#0d1428] border border-slate-800 rounded-3xl p-6 text-white shadow-xl flex flex-col justify-between">
          <div className="pb-2 border-b border-slate-800">
            <h3 className="text-sm font-extrabold text-white">Key Insights</h3>
          </div>

          <div className="space-y-3.5 my-auto py-2">
            <div className="flex items-start space-x-2.5">
              <span className="text-sm">🎯</span>
              <p className="text-xs text-slate-300 font-medium leading-snug">
                <strong className="text-white">Arithmetic</strong> is your strongest topic
              </p>
            </div>

            <div className="flex items-start space-x-2.5">
              <span className="text-sm">⚠️</span>
              <p className="text-xs text-slate-300 font-medium leading-snug">
                <strong className="text-amber-300">DP</strong> needs more practice
              </p>
            </div>

            <div className="flex items-start space-x-2.5">
              <span className="text-sm">✅</span>
              <p className="text-xs text-emerald-400 font-bold leading-snug">
                You're on track for your exam!
              </p>
            </div>
          </div>

          <div className="pt-2">
            <Link
              to={selectedCourseId ? `/courses/${selectedCourseId}/study-plan` : '/study-plan'}
              className="w-full inline-flex items-center justify-center space-x-1 py-2 px-3 rounded-xl bg-[#1c243d] hover:bg-indigo-600 text-xs font-bold text-slate-200 hover:text-white transition-colors"
            >
              <span>View Study Roadmap</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Tabs */}
      {dashboardData && !isLoading && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Full Dashboard
          </button>
          <button
            onClick={() => setActiveTab('mastery')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'mastery'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Topic Mastery &amp; Status
          </button>
          <button
            onClick={() => setActiveTab('improvement')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'improvement'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Verified Improvement
          </button>
          <button
            onClick={() => setActiveTab('readiness')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'readiness'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Exam Readiness
          </button>
          <button
            onClick={() => setActiveTab('habits')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'habits'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Study Consistency
          </button>
        </div>
      )}

      {/* Main Content Area */}
      {isLoading ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-16 flex flex-col items-center justify-center text-center shadow-sm">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
            Compiling longitudinal learning telemetry...
          </p>
        </div>
      ) : error ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-rose-200 p-8 text-center shadow-sm">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
          <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
            Could not load analytics
          </h2>
          <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">{error}</p>
        </div>
      ) : dashboardData ? (
        <div className="space-y-6">
          {(activeTab === 'all' || activeTab === 'mastery') && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MasteryDistribution
                overview={dashboardData.overview}
              />
              <LearningProgressChart
                progress={dashboardData.progress}
              />
            </div>
          )}

          {(activeTab === 'all' || activeTab === 'mastery') && (
            <TopicMasteryTable
              data={dashboardData.mastery_analytics}
              courseId={selectedCourseId}
            />
          )}

          {(activeTab === 'all' || activeTab === 'improvement') && (
            <ImprovementComparison improvement={dashboardData.improvement} />
          )}

          {(activeTab === 'all' || activeTab === 'readiness') && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ExamReadinessCard
                data={dashboardData.exam_readiness}
              />
              <BottleneckCard
                bottlenecks={dashboardData.bottlenecks}
                courseId={selectedCourseId}
              />
            </div>
          )}

          {(activeTab === 'all' || activeTab === 'habits') && (
            <StudyConsistency consistency={dashboardData.consistency} />
          )}

          {activeTab === 'all' && (
            <RecommendationList
              recommendations={dashboardData.recommendations}
            />
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center text-slate-500">
          <BookOpen className="w-8 h-8 mx-auto text-slate-400 mb-2" />
          <p className="text-sm font-semibold">No analytics data available for this course yet.</p>
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
