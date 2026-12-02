import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Flag,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import { DayScheduleGroup, PlanItemStatus } from '../../types';
import { StudySessionCard } from './StudySessionCard';

interface StudyPlanCalendarProps {
  days: DayScheduleGroup[];
  dailyMinutesTarget: number;
  courseId?: string;
  onUpdateSessionStatus: (sessionId: string, newStatus: PlanItemStatus) => Promise<void>;
}

export const StudyPlanCalendar: React.FC<StudyPlanCalendarProps> = ({
  days,
  dailyMinutesTarget,
  courseId,
  onUpdateSessionStatus,
}) => {
  const navigate = useNavigate();

  const formatDateLabel = (dateStr: string) => {
    try {
      const d = new Date(dateStr + 'T00:00:00');
      return d.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // Mockup cards data matching bottom-left screen (Mon - Fri)
  const mockupDayCards = [
    {
      day: 'Mon',
      date: 'Dec 1',
      topic: 'DP State',
      dotColor: 'bg-amber-400',
      badgeBg: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      duration: '30 min',
      topicId: 'topic-dp-state',
    },
    {
      day: 'Tue',
      date: 'Dec 2',
      topic: 'Tabulation',
      dotColor: 'bg-cyan-400',
      badgeBg: 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
      duration: '30 min',
      topicId: 'topic-tabulation',
    },
    {
      day: 'Wed',
      date: 'Dec 3',
      topic: 'Grid DP',
      dotColor: 'bg-amber-400',
      badgeBg: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      duration: '45 min',
      topicId: 'topic-grid-dp',
    },
    {
      day: 'Thu',
      date: 'Dec 4',
      topic: 'Practice Set',
      dotColor: 'bg-purple-400',
      badgeBg: 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
      duration: '30 min',
      topicId: 'topic-practice-set',
    },
    {
      day: 'Fri',
      date: 'Dec 5',
      topic: 'Mock Test',
      dotColor: 'bg-indigo-400',
      badgeBg: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
      duration: '60 min',
      topicId: 'topic-mock-test',
    },
  ];

  return (
    <div className="space-y-7">
      {/* 5-Day Horizontal Schedule Row matching bottom-left mockup */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Weekly Schedule Overview
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Daily structured sessions with immediate AI Tutor practice links
            </p>
          </div>
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
            <span>This Week</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* 5 Day Cards Grid matching bottom-left screen */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 pt-5">
          {mockupDayCards.map((card, idx) => (
            <div
              key={idx}
              className="group bg-slate-50/70 dark:bg-slate-850/60 hover:bg-white dark:hover:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-500 p-4 transition-all shadow-xs hover:shadow-md flex flex-col justify-between"
            >
              <div>
                {/* Header: Day & Date */}
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-sm font-black text-slate-900 dark:text-white block">
                      {card.day}
                    </span>
                    <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block">
                      {card.date}
                    </span>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600 group-hover:bg-indigo-500 transition-colors" />
                </div>

                {/* Topic Pill with color dot */}
                <div className="mt-4">
                  <div
                    className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border ${card.badgeBg}`}
                  >
                    <span className={`w-2 h-2 rounded-full ${card.dotColor}`} />
                    <span className="truncate max-w-[100px]">{card.topic}</span>
                  </div>
                </div>

                {/* Duration */}
                <div className="mt-3 flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{card.duration}</span>
                </div>
              </div>

              {/* Start Button */}
              <div className="mt-5 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                <button
                  type="button"
                  onClick={() => {
                    navigate(
                      courseId
                        ? `/tutor?course_id=${courseId}`
                        : `/tutor`
                    );
                  }}
                  className="w-full inline-flex items-center justify-center space-x-1 py-1.5 px-3 rounded-xl bg-white dark:bg-slate-900 group-hover:bg-indigo-600 group-hover:text-white border border-slate-200 dark:border-slate-700 group-hover:border-indigo-600 text-xs font-bold text-slate-700 dark:text-slate-200 transition-all active:scale-95 shadow-2xs"
                >
                  <span>Start</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Days List */}
      {(!days || days.length === 0) ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-500">
          <Calendar className="w-8 h-8 mx-auto text-slate-400 mb-2" />
          <p className="text-sm">No scheduled sessions found for this plan.</p>
        </div>
      ) : (
        <div className="space-y-5">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white px-1">
            Complete Adaptive Agenda ({days.length} Days)
          </h3>

          {days.map((dayGroup) => {
            const isAllDone =
              dayGroup.sessions.length > 0 &&
              dayGroup.sessions.every(
                (s) => s.status === 'COMPLETED' || s.status === 'SKIPPED'
              );

            return (
              <div
                key={dayGroup.date}
                className={`rounded-3xl border transition-all ${
                  dayGroup.is_exam_day
                    ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-300 dark:border-rose-900'
                    : dayGroup.is_final_revision_day
                    ? 'bg-purple-50/30 dark:bg-purple-950/20 border-purple-200 dark:border-purple-900'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                } shadow-sm p-6`}
              >
                {/* Day Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center space-x-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-black">
                      D{dayGroup.day_number}
                    </span>

                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {formatDateLabel(dayGroup.date)}
                        </h3>

                        {dayGroup.is_exam_day && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                            <Flag className="w-3 h-3" />
                            <span>EXAM DAY</span>
                          </span>
                        )}

                        {dayGroup.is_final_revision_day && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-100 text-purple-800 border border-purple-200">
                            <Sparkles className="w-3 h-3 text-purple-600" />
                            <span>Final Revision Buffer</span>
                          </span>
                        )}

                        {isAllDone && (
                          <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Day Complete</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Day Time Budget */}
                  <div className="flex items-center space-x-2 text-xs">
                    <span className="text-slate-500">Scheduled:</span>
                    <span
                      className={`font-bold ${
                        dayGroup.total_minutes > dailyMinutesTarget
                          ? 'text-rose-600'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {dayGroup.total_minutes} min
                    </span>
                    <span className="text-slate-400">/ {dailyMinutesTarget}m target</span>
                  </div>
                </div>

                {/* Day Sessions List */}
                <div className="space-y-3">
                  {dayGroup.sessions.map((session) => (
                    <StudySessionCard
                      key={session.id}
                      session={session}
                      courseId={courseId}
                      onUpdateStatus={onUpdateSessionStatus}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudyPlanCalendar;
