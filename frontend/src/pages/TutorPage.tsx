import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  Bot,
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle,
  Sparkles,
  Zap,
  HelpCircle,
  BookOpen,
  Code2,
  Dumbbell,
  Compass,
} from 'lucide-react';
import {
  Course,
  ExplanationLevel,
  PracticeEvaluationResult,
  PracticeQuestion,
  TeachingStage,
  Topic,
  TopicDetail,
  TutorLanguage,
  TutorMessage,
  TutorSessionDetail,
  UnitGroup,
} from '../types';
import { getCourses } from '../services/courseService';
import { getCourseTopics, getTopicById } from '../services/topicService';
import {
  completeTutorSession,
  generatePracticeQuestion,
  getTutorSession,
  requestHint,
  sendTutorMessage,
  startTutorSession,
  submitPracticeAnswer,
  updateTutorPreferences,
} from '../services/tutorService';
import {
  TeachingProgress,
  TutorPreferences,
  TutorChat,
  PracticeCard,
} from '../components/tutor';
import { useAuth } from '../context/AuthContext';
import { loadUserPreferences } from './SettingsPage';

export const TutorPage: React.FC = () => {
  const { courseId: paramCourseId, topicId: paramTopicId } = useParams<{
    courseId?: string;
    topicId?: string;
  }>();
  const [searchParams] = useSearchParams();
  const planItemId = searchParams.get('plan_item_id');
  const queryCourseId = searchParams.get('course_id');
  const queryTopicId = searchParams.get('topic_id');

  // Selection state
  const [courses, setCourses] = useState<Course[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    paramCourseId || queryCourseId || ''
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    paramTopicId || queryTopicId || ''
  );
  const [, setTopicDetail] = useState<TopicDetail | null>(null);

  // Active Session state
  const [session, setSession] = useState<TutorSessionDetail | null>(null);
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [suggestedAction, setSuggestedAction] = useState<string>('');
  const [activeQuestion, setActiveQuestion] = useState<PracticeQuestion | null>(null);

  // UI state
  const [isLoadingSession, setIsLoadingSession] = useState<boolean>(false);
  const [isSendingMessage, setIsSendingMessage] = useState<boolean>(false);
  const [isGeneratingPractice, setIsGeneratingPractice] = useState<boolean>(false);
  const [isCompletingSession, setIsCompletingSession] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const { user } = useAuth();
  // Preferences
  const initialPrefs = loadUserPreferences(user?.id);
  const [language, setLanguage] = useState<TutorLanguage>(initialPrefs.defaultLanguage);
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>(
    initialPrefs.defaultLevel
  );

  // Load user courses on mount
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await getCourses();
        setCourses(res.data.courses);
        if (!selectedCourseId && res.data.courses.length > 0) {
          setSelectedCourseId(res.data.courses[0].id);
        }
      } catch (err: unknown) {
        console.error('Failed to load courses', err);
      }
    };
    fetchCourses();
  }, [selectedCourseId]);

  // Load topics when course changes
  useEffect(() => {
    if (!selectedCourseId) {
      setTopics([]);
      return;
    }
    const fetchTopics = async () => {
      try {
        const res = await getCourseTopics(selectedCourseId);
        const allTopics: Topic[] = [];
        res.data.units.forEach((u: UnitGroup) => {
          allTopics.push(...u.topics);
        });
        setTopics(allTopics);
        if (!selectedTopicId && allTopics.length > 0) {
          setSelectedTopicId(allTopics[0].id);
        }
      } catch (err: unknown) {
        console.error('Failed to load topics', err);
      }
    };
    fetchTopics();
  }, [selectedCourseId, selectedTopicId]);

  // Load topic detail
  useEffect(() => {
    if (!selectedTopicId) {
      setTopicDetail(null);
      return;
    }
    const fetchTopicDetail = async () => {
      try {
        const res = await getTopicById(selectedTopicId);
        setTopicDetail(res.data);
      } catch {
        // Fallback or ignore
      }
    };
    fetchTopicDetail();
  }, [selectedTopicId]);

  // Start or Initialize Tutor Session
  const handleStartSession = useCallback(async () => {
    if (!selectedCourseId || !selectedTopicId) return;

    try {
      setIsLoadingSession(true);
      setErrorMessage(null);
      setSuccessBanner(null);

      const sessionData = await startTutorSession(selectedCourseId, {
        topic_id: selectedTopicId,
        plan_item_id: planItemId,
        language,
        explanation_level: explanationLevel,
      });

      setSession(sessionData);
      setMessages(sessionData.recent_messages || []);
      setLanguage(sessionData.language);
      setExplanationLevel(sessionData.explanation_level);
      setSuggestedAction(sessionData.session_metadata?.suggested_next_action || '');
      setActiveQuestion(null);
    } catch (err: unknown) {
      console.error('Failed to initialize tutor session', err);
      setErrorMessage('Could not initialize tutor session. Please verify connection.');
    } finally {
      setIsLoadingSession(false);
    }
  }, [selectedCourseId, selectedTopicId, planItemId, language, explanationLevel]);

  // Auto initialize if URL params exist
  useEffect(() => {
    const effectiveCourseId = paramCourseId || queryCourseId;
    const effectiveTopicId = paramTopicId || queryTopicId;
    if (effectiveCourseId && effectiveTopicId && !session && !isLoadingSession) {
      setSelectedCourseId(effectiveCourseId);
      setSelectedTopicId(effectiveTopicId);
      handleStartSession();
    }
  }, [
    paramCourseId,
    paramTopicId,
    queryCourseId,
    queryTopicId,
    session,
    isLoadingSession,
    handleStartSession,
  ]);

  // Handle student message
  const handleSendMessage = async (content: string) => {
    if (!session || isSendingMessage) return;

    try {
      setIsSendingMessage(true);
      setErrorMessage(null);

      const tempUserMsg: TutorMessage = {
        id: `client-${Date.now()}`,
        session_id: session.id,
        role: 'user',
        content,
        message_type: 'text',
        related_topic_id: session.topic_id,
        sources: [],
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, tempUserMsg]);

      const resp = await sendTutorMessage(session.id, content);
      setMessages((prev) => [...prev, resp.message]);
      setSuggestedAction(resp.suggested_next_action || '');

      setSession((prev) =>
        prev
          ? {
              ...prev,
              current_stage: resp.current_stage,
            }
          : null
      );

      if (resp.current_stage === 'PRACTICE' && !activeQuestion) {
        handleGeneratePractice();
      }
    } catch (err: unknown) {
      console.error('Failed to send tutor message', err);
      setErrorMessage('Failed to send message. Please retry.');
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Handle stage change from stepper
  const handleSelectStage = async (stage: TeachingStage) => {
    if (!session) return;
    try {
      const updated = await updateTutorPreferences(session.id, {
        current_stage: stage,
      });
      setSession(updated);

      if (stage === 'PRACTICE' && !activeQuestion) {
        handleGeneratePractice();
      }
    } catch (err: unknown) {
      console.error('Failed to switch stage', err);
    }
  };

  // Handle preferences update
  const handleChangePreferences = async (prefs: {
    language?: TutorLanguage;
    explanation_level?: ExplanationLevel;
  }) => {
    if (prefs.language) setLanguage(prefs.language);
    if (prefs.explanation_level) setExplanationLevel(prefs.explanation_level);

    if (session) {
      try {
        const updated = await updateTutorPreferences(session.id, prefs);
        setSession(updated);
      } catch (err: unknown) {
        console.error('Failed to update preferences', err);
      }
    }
  };

  // Generate Practice Question
  const handleGeneratePractice = async (difficulty?: string) => {
    if (!session || isGeneratingPractice) return;

    try {
      setIsGeneratingPractice(true);
      setErrorMessage(null);
      const question = await generatePracticeQuestion(session.id, difficulty);
      setActiveQuestion(question);

      const practiceNotice: TutorMessage = {
        id: `notice-${Date.now()}`,
        session_id: session.id,
        role: 'assistant',
        content: `I've prepared a targeted practice problem for **${session.topic_name}** to verify your understanding. Solve the problem below to earn topic mastery credit!`,
        message_type: 'practice_question',
        related_topic_id: session.topic_id,
        sources: [],
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, practiceNotice]);
    } catch (err: unknown) {
      console.error('Failed to generate practice question', err);
      setErrorMessage('Could not generate practice problem right now.');
    } finally {
      setIsGeneratingPractice(false);
    }
  };

  // Submit Practice Answer
  const handleSubmitAnswer = async (
    questionId: string,
    answer: string
  ): Promise<PracticeEvaluationResult & { correct_answer?: string; explanation?: string }> => {
    if (!session) throw new Error('No active session');

    const result = await submitPracticeAnswer(session.id, questionId, answer);

    try {
      const refreshedSession = await getTutorSession(session.id);
      setSession(refreshedSession);
    } catch {
      // ignore
    }

    const evalMessage: TutorMessage = {
      id: `eval-${Date.now()}`,
      session_id: session.id,
      role: 'assistant',
      content: result.is_correct
        ? `✅ **Correct!** (${Math.round(result.score * 100)}% accuracy)\n\n${result.feedback}\n\n*Topic Mastery updated!*`
        : `⚠️ **Needs Revision**\n\n${result.feedback}\n\n**Advice:** ${result.next_step_advice}`,
      message_type: 'evaluation',
      related_topic_id: session.topic_id,
      sources: [],
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, evalMessage]);

    return result;
  };

  // Request Hint
  const handleRequestHint = async (questionId: string, hintLevel: number) => {
    if (!session) throw new Error('No active session');
    const hintData = await requestHint(session.id, questionId, hintLevel);

    const hintMsg: TutorMessage = {
      id: `hint-${Date.now()}`,
      session_id: session.id,
      role: 'assistant',
      content: `💡 **Socratic Hint ${hintData.hint_level}**: ${hintData.hint}`,
      message_type: 'hint',
      related_topic_id: session.topic_id,
      sources: [],
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, hintMsg]);

    return hintData;
  };

  // Complete Session
  const handleCompleteSession = async () => {
    if (!session || isCompletingSession) return;

    try {
      setIsCompletingSession(true);
      const finished = await completeTutorSession(session.id);
      setSession(finished);
      setSuccessBanner(
        'Congratulations! Tutoring session completed and topic mastery recorded.'
      );
    } catch (err: unknown) {
      console.error('Failed to complete session', err);
      setErrorMessage('Could not finalize session.');
    } finally {
      setIsCompletingSession(false);
    }
  };

  const currentTopicName = session?.topic_name || topics.find((t) => t.id === selectedTopicId)?.name || 'Dynamic Programming';

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
            <Link
              to={selectedCourseId ? `/courses/${selectedCourseId}` : '/courses'}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Course</span>
            </Link>
            <span>/</span>
            <span>AI Tutor</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <span>{currentTopicName}</span>
          </h1>
        </div>

        {/* Course & Topic Selection Pickers */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto min-w-0">
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            disabled={isLoadingSession || isSendingMessage}
            className="w-full sm:w-auto max-w-full min-w-0 truncate rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="" disabled>Select Course...</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>

          <select
            value={selectedTopicId}
            onChange={(e) => setSelectedTopicId(e.target.value)}
            disabled={isLoadingSession || isSendingMessage || topics.length === 0}
            className="w-full sm:w-auto max-w-full sm:max-w-[200px] min-w-0 truncate rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="" disabled>Select Topic...</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleStartSession}
            disabled={!selectedCourseId || !selectedTopicId || isLoadingSession || isSendingMessage}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 transition-all shadow-md shadow-indigo-500/20 active:scale-[0.98]"
          >
            {isLoadingSession ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Initializing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>{session ? 'Restart' : 'Start Tutor'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Alerts */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-300 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successBanner && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-xs text-emerald-800 dark:text-emerald-300 flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600" />
          <span>{successBanner}</span>
        </div>
      )}

      {/* Two Column Layout matching Middle-Left Mockup Screen */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Actions Panel matching mockup */}
        <div className="lg:col-span-3 space-y-5">
          <div className="bg-[#0b1021] text-slate-100 rounded-3xl border border-slate-800/80 p-5 shadow-xl flex flex-col justify-between space-y-6">
            {/* Header: AI Tutor - Ask, Learn, Practice */}
            <div>
              <div className="flex items-center space-x-3 mb-1">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-md">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-white">AI Tutor</h2>
                  <p className="text-[11px] text-slate-400 font-medium">Ask, Learn, Practice</p>
                </div>
              </div>
            </div>

            {/* Quick Actions matching mockup */}
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block px-1">
                Quick Actions
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSendMessage(`Explain ${currentTopicName} in simple words with intuitive concepts`)}
                  disabled={isSendingMessage || !session}
                  className="w-full flex items-center space-x-2.5 sm:space-x-3 p-2.5 sm:p-3 rounded-2xl bg-[#131b33] hover:bg-[#1a2546] border border-slate-700/60 hover:border-indigo-500/50 text-slate-200 text-xs font-semibold text-left transition-all group active:scale-[0.98]"
                >
                  <div className="w-7 h-7 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 group-hover:bg-indigo-500/30">
                    <BookOpen className="w-3.5 h-3.5" />
                  </div>
                  <span className="truncate">Explain this topic</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSendMessage(`Give a clear, concrete example of ${currentTopicName} with step-by-step trace`)}
                  disabled={isSendingMessage || !session}
                  className="w-full flex items-center space-x-2.5 sm:space-x-3 p-2.5 sm:p-3 rounded-2xl bg-[#131b33] hover:bg-[#1a2546] border border-slate-700/60 hover:border-indigo-500/50 text-slate-200 text-xs font-semibold text-left transition-all group active:scale-[0.98]"
                >
                  <div className="w-7 h-7 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0 group-hover:bg-purple-500/30">
                    <Code2 className="w-3.5 h-3.5" />
                  </div>
                  <span className="truncate">Give an example</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSendMessage(`What are common questions and edge cases students ask regarding ${currentTopicName}?`)}
                  disabled={isSendingMessage || !session}
                  className="w-full flex items-center space-x-2.5 sm:space-x-3 p-2.5 sm:p-3 rounded-2xl bg-[#131b33] hover:bg-[#1a2546] border border-slate-700/60 hover:border-indigo-500/50 text-slate-200 text-xs font-semibold text-left transition-all group active:scale-[0.98]"
                >
                  <div className="w-7 h-7 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 group-hover:bg-cyan-500/30">
                    <HelpCircle className="w-3.5 h-3.5" />
                  </div>
                  <span className="truncate">Ask a question</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleGeneratePractice('medium')}
                  disabled={isGeneratingPractice || isSendingMessage || !session}
                  className="w-full flex items-center space-x-2.5 sm:space-x-3 p-2.5 sm:p-3 rounded-2xl bg-[#131b33] hover:bg-[#1a2546] border border-slate-700/60 hover:border-indigo-500/50 text-slate-200 text-xs font-semibold text-left transition-all group active:scale-[0.98]"
                >
                  <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 group-hover:bg-emerald-500/30">
                    <Dumbbell className="w-3.5 h-3.5" />
                  </div>
                  <span className="truncate">Practice problems</span>
                </button>
              </div>
            </div>

            {/* Study Credits Badge matching mockup */}
            <div className="pt-4 border-t border-slate-800">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/10 to-indigo-500/10 border border-amber-500/20">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Zap className="w-3.5 h-3.5 fill-amber-400" />
                  </div>
                  <span className="text-xs font-semibold text-slate-200">Study Credits</span>
                </div>
                <span className="text-xs font-extrabold text-amber-400 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30">
                  24 left
                </span>
              </div>
            </div>
          </div>

          {/* Preferences & Settings */}
          <TutorPreferences
            language={language}
            explanationLevel={explanationLevel}
            onChangePreferences={handleChangePreferences}
            disabled={isSendingMessage}
          />

          {session && (
            <button
              type="button"
              onClick={handleCompleteSession}
              disabled={isCompletingSession || session.status === 'completed'}
              className="w-full inline-flex items-center justify-center space-x-2 py-3 px-4 rounded-2xl text-xs font-bold text-emerald-400 bg-emerald-950/40 hover:bg-emerald-950/60 border border-emerald-500/30 transition-all shadow-sm disabled:opacity-50"
            >
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>
                {session.status === 'completed' ? 'Topic Mastered ✓' : 'Mark Topic Mastered'}
              </span>
            </button>
          )}
        </div>

        {/* Right Main Chat & Practice Column */}
        <div className="lg:col-span-9 space-y-5">
          {session ? (
            <>
              {/* Teaching Stage Progress */}
              <TeachingProgress
                currentStage={session.current_stage}
                onSelectStage={handleSelectStage}
              />

              {/* Active Practice Card if triggered */}
              {activeQuestion && (
                <PracticeCard
                  question={activeQuestion}
                  onSubmitAnswer={handleSubmitAnswer}
                  onRequestHint={handleRequestHint}
                  onNextQuestion={() => handleGeneratePractice(activeQuestion.difficulty)}
                  onContinueChat={() => setActiveQuestion(null)}
                />
              )}

              {/* Dark Futuristic Chat Interface */}
              <TutorChat
                messages={messages}
                onSendMessage={handleSendMessage}
                suggestedAction={suggestedAction}
                isSending={isSendingMessage}
                topicName={currentTopicName}
              />
            </>
          ) : (
            <div className="bg-[#0b1021] text-slate-100 rounded-3xl border border-slate-800 p-12 text-center shadow-xl">
              <div className="w-16 h-16 rounded-3xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-400 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/10">
                <Compass className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-white">
                Ready to Master {currentTopicName}?
              </h3>
              <p className="mt-2 text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                Click below to launch your adaptive 1-on-1 tutoring session. Your tutor will walk through concepts, trace step-by-step examples, and test your understanding.
              </p>
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={handleStartSession}
                  disabled={!selectedCourseId || !selectedTopicId || isLoadingSession}
                  className="inline-flex items-center space-x-2 px-6 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/25 active:scale-[0.98]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Start AI Tutoring</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TutorPage;
