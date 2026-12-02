import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  BrainCircuit,
  Compass,
  GraduationCap,
  Play,
  Rocket,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#070b19] text-white selection:bg-indigo-500 selection:text-white font-sans antialiased overflow-x-hidden">
      {/* GLOBAL BACKGROUND AMBIENCE */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-indigo-900/25 via-blue-900/10 to-transparent blur-[120px]" />
        <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] bg-purple-900/20 rounded-full blur-[140px]" />
        <div className="absolute top-[40%] left-[-10%] w-[600px] h-[600px] bg-cyan-900/15 rounded-full blur-[140px]" />
      </div>

      {/* HEADER / NAVIGATION BAR (EXACT MATCH TO TOP-LEFT DESIGN) */}
      <header className="relative z-50 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform">
              <Rocket className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-white group-hover:text-indigo-200 transition-colors">
              CoursePilot AI
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#matrix" className="hover:text-white transition-colors">
              About
            </a>
          </nav>

          {/* Right Action Button */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full text-sm font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-indigo-500/30 transition-all hover:scale-105"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-block text-sm font-semibold text-slate-300 hover:text-white transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-full text-sm font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-indigo-500/30 transition-all hover:scale-105"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* SECTION 1: HERO (EXACT MATCH TO DESIGN MOCKUP) */}
      <section className="relative overflow-hidden pt-6 pb-20 lg:pt-10 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Top Hero Row: Headline on left, Floating 3D Character on right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Column (Headline + Subtitle + Action Buttons) */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-950/60 border border-indigo-700/50 text-xs font-semibold text-indigo-300 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Homingo Hackathon 2026 &bull; Track C3: A Tutor for Every Learner</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.12]">
                Your AI Tutor <br />
                That Doesn&apos;t Stop <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">
                  Until You Understand.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-xl font-normal leading-relaxed">
                From knowledge gaps to real understanding. CoursePilot diagnoses what you don&apos;t know, teaches what you&apos;re missing, and verifies what you&apos;ve learned.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to={isAuthenticated ? "/dashboard" : "/register"}
                  className="inline-flex items-center space-x-2 px-7 py-3.5 rounded-full text-base font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-xl shadow-indigo-600/30 transition-all hover:scale-105"
                >
                  <span>Start Learning Free</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href="#how-it-works"
                  className="inline-flex items-center space-x-2.5 px-6 py-3.5 rounded-full text-base font-semibold text-slate-200 bg-slate-900/80 hover:bg-slate-800/90 border border-slate-700/80 transition-all hover:scale-102"
                >
                  <div className="w-6 h-6 rounded-full bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-cyan-400">
                    <Play className="w-3 h-3 fill-current ml-0.5" />
                  </div>
                  <span>Watch Demo</span>
                </a>
              </div>
            </div>

            {/* Right Column: High-Res 3D Student Character with Neon Pedestal & Hologram Books */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="relative w-full max-w-lg flex items-center justify-center">
                {/* Ethereal background radial neon glows */}
                <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-indigo-600/30 blur-[100px] pointer-events-none" />
                <div className="absolute -bottom-6 w-80 h-24 rounded-full bg-cyan-400/30 blur-2xl pointer-events-none" />

                <img
                  src="/assets/hero-student.png"
                  alt="AI Student with glowing laptop and neon holographic learning icons"
                  className="relative z-10 w-full h-auto object-contain filter drop-shadow-[0_25px_60px_rgba(30,58,138,0.7)] transform hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>
          </div>

          {/* Bottom Hero Row: 3 Horizontal Feature Badges Spanning Across Full Hero Width */}
          <div className="mt-14 pt-8 border-t border-slate-800/40 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center space-x-3.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md hover:border-indigo-500/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0 shadow-inner">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white leading-snug">Adaptive Learning</h4>
                <p className="text-xs text-slate-400 leading-snug mt-0.5">Personalized for you</p>
              </div>
            </div>

            <div className="flex items-center space-x-3.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md hover:border-cyan-500/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 shadow-inner">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white leading-snug">Track Progress</h4>
                <p className="text-xs text-slate-400 leading-snug mt-0.5">See real improvement</p>
              </div>
            </div>

            <div className="flex items-center space-x-3.5 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md hover:border-blue-500/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0 shadow-inner">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white leading-snug">Ace Your Exams</h4>
                <p className="text-xs text-slate-400 leading-snug mt-0.5">With confidence</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: THE PROBLEM */}
      <section id="features" className="py-20 bg-[#0a0f22] border-y border-slate-800/60 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-xs font-bold uppercase tracking-wider text-rose-400">The Problem</h2>
            <p className="mt-2 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Students don&apos;t fail because of a lack of material. They fail because they study blindly.
            </p>
            <p className="mt-4 text-base text-slate-300 leading-relaxed">
              When an exam date approaches, traditional study habits crumble into cramming, superficial video watching, and guessing.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800/80 hover:border-rose-500/40 transition-all">
              <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center mb-4">
                <Brain className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Hidden Knowledge Gaps</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                You think you understand a topic until the exam forces you to apply it. The foundational prerequisites you missed weeks ago silently block your progress.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800/80 hover:border-amber-500/40 transition-all">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Chatbots Don't Teach</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Generic LLMs dump long text answers and solve problems for you. They produce an illusion of competence while leaving your true retention at zero.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800/80 hover:border-cyan-500/40 transition-all">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-4">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Fragile Study Plans</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Static calendars break the minute you miss a single day. Without dynamic rebalancing and prerequisite awareness, recovery feels impossible.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: THE SOLUTION */}
      <section id="how-it-works" className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400">The Solution</h2>
            <p className="mt-2 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              A 3-Stage Pedagogical Loop That Ensures Real Comprehension
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-indigo-500/30 hover:border-indigo-500/60 transition-all">
              <div className="text-xs font-bold uppercase text-indigo-400 mb-2">Stage 01</div>
              <h3 className="text-xl font-bold text-white">Diagnostic Gap Analysis</h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Upload your syllabus or course documents. CoursePilot extracts topics, traces prerequisite graphs, and pinpoints exactly where your understanding breaks down.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/60 border border-purple-500/30 hover:border-purple-500/60 transition-all">
              <div className="text-xs font-bold uppercase text-purple-400 mb-2">Stage 02</div>
              <h3 className="text-xl font-bold text-white">Socratic 1-on-1 AI Tutoring</h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Your AI tutor never dumps direct answers. It walks through 6 structured stages: Diagnosis, Explanation, Step-by-step Trace, Practice, Verification, and Topic Mastery.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/60 border border-cyan-500/30 hover:border-cyan-500/60 transition-all">
              <div className="text-xs font-bold uppercase text-cyan-400 mb-2">Stage 03</div>
              <h3 className="text-xl font-bold text-white">Adaptive Calendar Rebalancing</h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Fall behind or skip a day? CoursePilot dynamically recalculates your daily agenda, prioritizing foundational bottlenecks so you reach exam day fully prepared.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: ARCHITECTURAL COMPARISON MATRIX */}
      <section id="matrix" className="py-20 bg-[#0a0f22] border-t border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400">Architectural Comparison</h2>
            <p className="mt-2 text-3xl font-extrabold text-white">Why CoursePilot Outperforms Generic LLMs</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse bg-slate-900/50 rounded-2xl overflow-hidden border border-slate-800">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/70 text-xs font-bold uppercase text-slate-400 tracking-wider">
                  <th className="py-4 px-6">Capability</th>
                  <th className="py-4 px-6 text-slate-400">Generic AI (ChatGPT / Copilot)</th>
                  <th className="py-4 px-6 text-indigo-400 bg-indigo-950/40">CoursePilot AI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-sm">
                <tr>
                  <td className="py-4 px-6 font-semibold text-white">Teaching Methodology</td>
                  <td className="py-4 px-6 text-slate-400">Direct answer dumping; encourages passive copy-pasting</td>
                  <td className="py-4 px-6 text-emerald-400 font-semibold bg-indigo-950/20">Active Socratic questioning & guided discovery</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-white">Knowledge Representation</td>
                  <td className="py-4 px-6 text-slate-400">Flat text context window without dependency tracking</td>
                  <td className="py-4 px-6 text-emerald-400 font-semibold bg-indigo-950/20">Directed Acyclic Knowledge Graph (DAG) with prerequisites</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-white">Syllabus Grounding</td>
                  <td className="py-4 px-6 text-slate-400">Prone to hallucination; references external materials</td>
                  <td className="py-4 px-6 text-emerald-400 font-semibold bg-indigo-950/20">Strict source grounding with chunk-level citations</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-white">Schedule Management</td>
                  <td className="py-4 px-6 text-slate-400">Static bullet points; zero automated rescheduling</td>
                  <td className="py-4 px-6 text-emerald-400 font-semibold bg-indigo-950/20">Dynamic rebalancing based on mastery & pace</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-20 relative text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Ready to experience an AI tutor that refuses to let you fail?
          </h2>
          <p className="text-base text-slate-300 max-w-xl mx-auto">
            Set up your course in under two minutes. Upload your syllabus, diagnose your knowledge gaps, and start mastering your subject today.
          </p>
          <div className="pt-2">
            <Link
              to={isAuthenticated ? "/dashboard" : "/register"}
              className="inline-flex items-center space-x-2 px-8 py-4 rounded-full text-base font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-xl shadow-indigo-600/30 transition-all hover:scale-105"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 border-t border-slate-800 text-center text-xs text-slate-500">
        <p>&copy; 2026 CoursePilot AI &bull; Homingo Hackathon 2026 Track C3: A Tutor for Every Learner</p>
      </footer>
    </div>
  );
};

export default LandingPage;
