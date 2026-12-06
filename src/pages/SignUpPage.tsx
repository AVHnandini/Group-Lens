import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useDocumentTitle, useReducedMotion } from '../hooks/useAppHooks';
import { groupLensService } from '../services/groupLensService';
import { evaluatePasswordStrength, isValidEmail } from '../utils/formatters';
import { BrandMark } from '../components/common/BrandMark';

export const SignUpPage: React.FC = () => {
  useDocumentTitle('Create Account — GroupLens');
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    terms?: string;
  }>({});

  const strength = useMemo(
    () => evaluatePasswordStrength(password),
    [password]
  );

  const strengthBarColor =
    strength.score <= 1
      ? 'bg-red-500'
      : strength.score === 2
      ? 'bg-amber-500'
      : strength.score === 3
      ? 'bg-[#65B5FF]'
      : 'bg-[#2675E8]';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const nextErrors: typeof fieldErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName =
        'Please enter your full name (at least 2 characters).';
    }
    if (!isValidEmail(email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters long.';
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (!acceptedTerms) {
      nextErrors.terms =
        'Please acknowledge that GroupLens works strictly with authorized exports.';
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const result = await groupLensService.simulateSignUp(
        fullName,
        email,
        password
      );
      if (!result.success) {
        setErrorMsg(result.message);
        return;
      }
      navigate('/dashboard');
    } catch {
      setErrorMsg('Could not create workspace profile. Please try again.');
    } finally {
      setLoading(false);
    }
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
              Turn buried group exports into{' '}
              <span className="text-[#65B5FF]">searchable discovery.</span>
            </h1>
            <p className="text-sm text-[#DCEBFF]/85 leading-relaxed">
              Create your workspace profile to browse demo cohorts, inspect
              shared documents by sender, and test authorized `.txt` or `.zip`
              export imports.
            </p>
          </motion.div>

          <div className="hidden sm:grid gap-3 max-w-md pt-2">
            <div className="rounded-xl border border-white/15 bg-white/[0.06] p-4">
              <p className="text-xs font-bold text-[#65B5FF]">
                01. Five Structured Formats
              </p>
              <p className="text-xs text-[#DCEBFF]/85 mt-1 leading-relaxed">
                Separate PDFs, photos, videos, office docs, and shared links
                automatically from chat noise.
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/[0.06] p-4">
              <p className="text-xs font-bold text-[#65B5FF]">
                02. Respectful Privacy Boundary
              </p>
              <p className="text-xs text-[#DCEBFF]/85 mt-1 leading-relaxed">
                Only authorized exports you choose to organize—never accessing
                private WhatsApp databases.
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
                Create your GroupLens account
              </h2>
              <p className="text-sm text-[#52647B]">
                Organize authorized WhatsApp group exports by sender.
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
                Frontend validation preview: Real account registration will be
                handled by the Java Spring Boot backend later. Passwords are
                never saved in localStorage or sessionStorage.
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

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-semibold text-[#172B4D] mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ananya Sharma"
                  className="w-full rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] px-4 py-2.5 text-sm text-[#172B4D] placeholder:text-[#52647B]/70 focus:bg-white focus:border-[#2675E8] focus:outline-none"
                />
                {fieldErrors.fullName && (
                  <p className="mt-1 text-xs font-medium text-red-700">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-semibold text-[#172B4D] mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="signup-email"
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
                  htmlFor="signup-password"
                  className="block text-xs font-semibold text-[#172B4D] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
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

                {/* Password Strength Indicator */}
                <div className="mt-2 space-y-1.5" aria-live="polite">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1.5 rounded-full transition-colors ${
                          strength.score >= level
                            ? strengthBarColor
                            : 'bg-[#DCEBFF]'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#123B75]">
                      Strength: {strength.label}
                    </span>
                    <span className="text-[#52647B]">{strength.hint}</span>
                  </div>
                </div>

                {fieldErrors.password && (
                  <p className="mt-1 text-xs font-medium text-red-700">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-confirm"
                  className="block text-xs font-semibold text-[#172B4D] mb-1.5"
                >
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="signup-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] pl-4 pr-11 py-2.5 text-sm text-[#172B4D] placeholder:text-[#52647B]/70 focus:bg-white focus:border-[#2675E8] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={
                      showConfirm
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#52647B] hover:text-[#172B4D]"
                  >
                    {showConfirm ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs font-medium text-red-700">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

              <div>
                <label className="flex items-start gap-2.5 text-xs text-[#52647B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[#DCEBFF] text-[#2675E8] focus:ring-[#2675E8]"
                  />
                  <span>
                    I confirm I will only import authorized WhatsApp group
                    exports and accept the GroupLens Terms of Use.
                  </span>
                </label>
                {fieldErrors.terms && (
                  <p className="mt-1 text-xs font-medium text-red-700">
                    {fieldErrors.terms}
                  </p>
                )}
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
                <span>{loading ? 'Creating account...' : 'Create Account'}</span>
                {!loading && (
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </form>

            <p className="text-center text-xs text-[#52647B] pt-3 border-t border-[#DCEBFF]">
              Already have an account?{' '}
              <Link
                to="/signin"
                className="font-semibold text-[#2675E8] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>

          <p className="text-center text-xs text-[#52647B]">
            GroupLens · See Everything. Find Anything.
          </p>
        </motion.div>
      </main>
    </div>
  );
};
