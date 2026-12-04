import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractApiErrorMessage } from '../services/api';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RegisterFormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export const Register: React.FC = () => {
  const { register, isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<RegisterFormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!authLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = (): boolean => {
    const errors: RegisterFormErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      errors.name = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      errors.name = 'Name must be at least 2 characters long.';
    } else if (trimmedName.length > 120) {
      errors.name = 'Name must be 120 characters or fewer.';
    }

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.';
    } else if (new TextEncoder().encode(password).length > 72) {
      errors.password = 'Password must be 72 bytes or fewer.';
    }

    if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setServerError(
        extractApiErrorMessage(error, 'Unable to create your account. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f6ef] dark:bg-[#08130f] flex flex-col justify-center px-4 py-8 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Subtle Pastel Botanical Background Shapes (matching Dashboard) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <svg
          className="absolute -top-24 -right-24 w-[420px] h-[420px] text-[#dbeee3] dark:text-[#11281f] opacity-80"
          viewBox="0 0 400 400"
          fill="currentColor"
        >
          <path d="M220,20 C310,35 385,110 385,205 C385,305 295,380 195,365 C100,350 20,265 40,170 C60,75 130,5 220,20 Z" />
        </svg>
        <svg
          className="absolute -bottom-24 -left-24 w-[380px] h-[380px] text-[#f4ebcf] dark:text-[#17281e] opacity-75"
          viewBox="0 0 400 400"
          fill="currentColor"
        >
          <path d="M185,35 C280,15 365,95 360,195 C355,295 275,375 170,365 C65,355 20,260 35,165 C50,70 90,55 185,35 Z" />
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-4xl mx-auto">
        <div className="mb-4">
          <Link
            to="/"
            className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#10271e] dark:text-emerald-300 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="rounded-3xl border border-[#e3e6de] dark:border-[#1c362b] bg-white dark:bg-[#0f1f18] shadow-[0_20px_50px_rgba(16,39,30,0.08)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Deep Forest Green Showcase Panel */}
          <div className="lg:col-span-5 bg-[#10271e] dark:bg-[#091812] p-6 sm:p-8 text-white flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <Link to="/" className="inline-flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#f6cc78] to-[#d99b38] flex items-center justify-center text-[#10271e] shadow-sm">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="flex items-center">
                  <span className="font-extrabold text-lg tracking-tight text-white">
                    CoursePilot
                  </span>
                  <span className="ml-1.5 text-[11px] font-bold text-[#e5e8df] opacity-90">
                    AI
                  </span>
                </div>
              </Link>

              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-snug">
                  Start mastering every unit of your syllabus.
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100/75 leading-relaxed">
                  Create your free workspace to map prerequisite topics, diagnose knowledge gaps, and study smarter with your AI tutor.
                </p>
              </div>
            </div>

            <div className="hidden lg:block rounded-2xl bg-[#18382b] border border-[#25503f] p-4 space-y-2.5 text-xs">
              <div className="inline-flex items-center space-x-1.5 text-[#fce8bc] font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>What&apos;s Included</span>
              </div>
              <div className="space-y-2 text-emerald-100/85">
                <p className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Full syllabus Knowledge Graph builder</span>
                </p>
                <p className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Socratic 1-on-1 AI Tutoring sessions</span>
                </p>
                <p className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Adaptive daily study planner &amp; analytics</span>
                </p>
              </div>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            <div className="mb-6">
              <h1 className="text-2xl font-black text-[#10271e] dark:text-white tracking-tight">
                Create your CoursePilot AI account
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Set up your personalized study recovery workspace
              </p>
            </div>

            {serverError && (
              <div
                role="alert"
                className="mb-5 flex items-start space-x-2.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 p-3.5 text-sm text-rose-700 dark:text-rose-300"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="register-name"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Full name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="register-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) {
                        setFieldErrors((prev) => ({ ...prev, name: undefined }));
                      }
                    }}
                    placeholder="Ada Lovelace"
                    className={`w-full rounded-xl border bg-[#f6f6ef]/70 dark:bg-[#091812] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1b7a52] ${
                      fieldErrors.name
                        ? 'border-rose-300 dark:border-rose-700'
                        : 'border-[#e3e6de] dark:border-[#1c362b]'
                    }`}
                  />
                </div>
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="register-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                    placeholder="student@university.edu"
                    className={`w-full rounded-xl border bg-[#f6f6ef]/70 dark:bg-[#091812] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1b7a52] ${
                      fieldErrors.email
                        ? 'border-rose-300 dark:border-rose-700'
                        : 'border-[#e3e6de] dark:border-[#1c362b]'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="register-password"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="register-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }
                    }}
                    placeholder="Minimum 8 characters"
                    className={`w-full rounded-xl border bg-[#f6f6ef]/70 dark:bg-[#091812] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1b7a52] ${
                      fieldErrors.password
                        ? 'border-rose-300 dark:border-rose-700'
                        : 'border-[#e3e6de] dark:border-[#1c362b]'
                    }`}
                  />
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.password}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="register-confirm-password"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Confirm password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="register-confirm-password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirmPassword) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          confirmPassword: undefined,
                        }));
                      }
                    }}
                    placeholder="Re-enter your password"
                    className={`w-full rounded-xl border bg-[#f6f6ef]/70 dark:bg-[#091812] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1b7a52] ${
                      fieldErrors.confirmPassword
                        ? 'border-rose-300 dark:border-rose-700'
                        : 'border-[#e3e6de] dark:border-[#1c362b]'
                    }`}
                  />
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center space-x-2 rounded-full bg-[#10271e] hover:bg-[#173a2c] dark:bg-[#1b7a52] dark:hover:bg-[#156342] px-5 py-3 text-sm font-bold text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1b7a52] focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating account...</span>
                  </>
                ) : (
                  <>
                    <span>Create account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold text-[#1b7a52] dark:text-emerald-400 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
