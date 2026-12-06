import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useDocumentTitle, useReducedMotion } from '../hooks/useAppHooks';
import { groupLensService } from '../services/groupLensService';
import { isValidEmail } from '../utils/formatters';
import { BrandMark } from '../components/common/BrandMark';

export const SignInPage: React.FC = () => {
  useDocumentTitle('Sign In — GroupLens');
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const nextErrors: { email?: string; password?: string } = {};
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address (e.g. ananya@team.com).';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const result = await groupLensService.simulateSignIn(
        email,
        password,
        rememberMe
      );
      if (!result.success) {
        setErrorMsg(result.message);
        return;
      }
      navigate('/dashboard');
    } catch {
      setErrorMsg('Unable to complete sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetMessage(null);
    if (!isValidEmail(resetEmail)) {
      setResetError('Enter a valid account email address.');
      return;
    }
    setResetMessage(
      `Preview notice: If ${resetEmail.trim()} is registered once the Spring Boot backend is live, a password reset link will be sent there.`
    );
  };

  return (
    <div className="min-h-screen bg-[#F4F8FF] text-[#172B4D] grid lg:grid-cols-12">
      {/* Left Studio Identity Panel */}
      <aside className="lg:col-span-5 relative overflow-hidden bg-[#123B75] text-white px-6 py-8 sm:px-10 lg:px-12 lg:py-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(38,117,232,0.45),transparent_62%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-10">
          <div className="flex items-center justify-between gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
            >
              <BrandMark size={30} inverted />
              <span>GroupLens</span>
            </Link>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DCEBFF] hover:text-[#65B5FF] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          </div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="space-y-4 max-w-md pt-2 lg:pt-8"
          >
            <p className="text-xs font-semibold tracking-wide text-[#65B5FF]">
              See Everything. Find Anything.
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Remember who shared it.{' '}
              <span className="text-[#65B5FF]">Find everything.</span>
            </h1>
            <p className="text-sm text-[#DCEBFF]/85 leading-relaxed">
              Sign in to explore imported WhatsApp group archives organized by
              member identity, media format, and original message context.
            </p>
          </motion.div>

          <div className="hidden sm:grid gap-3 max-w-md pt-2">
            <div className="rounded-xl border border-white/15 bg-white/[0.06] p-4">
              <p className="text-xs font-bold text-[#65B5FF]">
                01. Sender-First Workspace
              </p>
              <p className="text-xs text-[#DCEBFF]/85 mt-1 leading-relaxed">
                Select any group member to inspect every PDF, photo, video,
                document, and link they shared.
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/[0.06] p-4">
              <p className="text-xs font-bold text-[#65B5FF]">
                02. Authorized Exports Only
              </p>
              <p className="text-xs text-[#DCEBFF]/85 mt-1 leading-relaxed">
                Complementary export discovery—zero live WhatsApp sync claims
                and zero private database access.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 hidden lg:flex items-center gap-2.5 text-xs text-[#DCEBFF]/80 pt-8 border-t border-white/15">
          <ShieldCheck className="w-4 h-4 text-[#65B5FF] shrink-0" />
          <span>Client-side preview · Passwords are never saved in storage</span>
        </div>
      </aside>

      {/* Right Form Canvas */}
      <main className="lg:col-span-7 flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-14">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="max-w-md w-full mx-auto space-y-6"
        >
          <div className="rounded-2xl border border-[#DCEBFF] bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-extrabold text-[#123B75]">
                Sign in to your workspace
              </h2>
              <p className="text-sm text-[#52647B]">
                Access your imported WhatsApp group discovery workspace.
              </p>
            </div>

            <div
              role="note"
              className="rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] p-3.5 flex items-start gap-2.5 text-xs text-[#123B75]"
            >
              <Info
                className="w-4 h-4 text-[#2675E8] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                Frontend validation preview: Real authentication will connect to
                the Java Spring Boot backend later. Passwords are never saved to
                localStorage or sessionStorage.
              </span>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3.5 flex items-start gap-2.5 text-xs font-medium text-red-800"
              >
                <AlertCircle
                  className="w-4 h-4 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{errorMsg}</span>
              </div>
            )}

            {!forgotOpen ? (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="signin-email"
                    className="block text-xs font-semibold text-[#172B4D] mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ananya@company.com"
                    className="w-full rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] px-4 py-2.5 text-sm text-[#172B4D] placeholder:text-[#52647B]/70 focus:bg-white focus:border-[#2675E8] focus:outline-none"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-xs font-medium text-red-700">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="signin-password"
                    className="block text-xs font-semibold text-[#172B4D] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="signin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] pl-4 pr-11 py-2.5 text-sm text-[#172B4D] placeholder:text-[#52647B]/70 focus:bg-white focus:border-[#2675E8] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#52647B] hover:text-[#172B4D]"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="mt-1 text-xs font-medium text-red-700">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#52647B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded border-[#DCEBFF] text-[#2675E8] focus:ring-[#2675E8]"
                    />
                    <span>Remember my email</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotOpen(true);
                      setResetEmail(email);
                    }}
                    className="text-xs font-semibold text-[#2675E8] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2675E8] px-4 py-3 text-sm font-semibold text-white hover:bg-[#123B75] disabled:opacity-60 transition-colors"
                >
                  {loading && (
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                  {!loading && (
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </form>
            ) : (
              <form
                onSubmit={handleResetRequest}
                noValidate
                className="space-y-4"
              >
                <div>
                  <h3 className="text-base font-bold text-[#172B4D]">
                    Reset your password
                  </h3>
                  <p className="text-xs text-[#52647B] mt-1">
                    Enter your email address to preview the password recovery
                    flow.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-semibold text-[#172B4D] mb-1.5"
                  >
                    Account email
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="ananya@company.com"
                    className="w-full rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] px-4 py-2.5 text-sm text-[#172B4D] focus:bg-white focus:border-[#2675E8] focus:outline-none"
                  />
                  {resetError && (
                    <p className="mt-1 text-xs font-medium text-red-700">
                      {resetError}
                    </p>
                  )}
                </div>

                {resetMessage && (
                  <div className="rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] p-3 flex items-start gap-2 text-xs text-[#123B75]">
                    <CheckCircle2 className="w-4 h-4 text-[#2675E8] shrink-0 mt-0.5" />
                    <span>{resetMessage}</span>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotOpen(false);
                      setResetError(null);
                      setResetMessage(null);
                    }}
                    className="flex-1 rounded-xl border border-[#DCEBFF] px-4 py-2.5 text-xs font-semibold text-[#172B4D] hover:bg-[#F4F8FF]"
                  >
                    Back to Sign In
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-[#2675E8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#123B75]"
                  >
                    Send Reset Link
                  </button>
                </div>
              </form>
            )}

            <p className="text-center text-xs text-[#52647B] pt-3 border-t border-[#DCEBFF]">
              New to GroupLens?{' '}
              <Link
                to="/signup"
                className="font-semibold text-[#2675E8] hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>

          <p className="text-center text-xs text-[#52647B]">
            GroupLens · Complementary discovery for authorized WhatsApp group
            exports
          </p>
        </motion.div>
      </main>
    </div>
  );
};
