import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Loader2,
  Mail,
  User,
  UserCheck,
  UserPlus,
  Info,
} from 'lucide-react';
import {
  LabUserSession,
  OCCUPATION_OPTIONS,
  OccupationOption,
  USER_VALIDATION_RULES,
} from '../types/userTypes';
import {
  firebaseUserService,
  normalizeEmail,
  validateEmail,
  validateFullName,
  validateOccupation,
} from '../services/firebaseUserService';

type FormMode = 'register' | 'returning';

interface RegistrationFormProps {
  onSuccess: (session: LabUserSession) => void;
}

export const RegistrationForm: React.FC<RegistrationFormProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<FormMode>('register');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [occupationOption, setOccupationOption] = useState<OccupationOption | ''>('');
  const [customOccupation, setCustomOccupation] = useState('');

  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    occupation?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showSwitchToReturning, setShowSwitchToReturning] = useState(false);
  const [showSwitchToRegister, setShowSwitchToRegister] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const resolvedOccupation =
    occupationOption === 'Other' ? customOccupation.trim() : occupationOption;

  const switchMode = (nextMode: FormMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setSubmitError(null);
    setShowSwitchToReturning(false);
    setShowSwitchToRegister(false);
    setSuccessMessage(null);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || successMessage) return;

    const errors: { fullName?: string; email?: string; occupation?: string } = {};
    const nameErr = validateFullName(fullName);
    const emailErr = validateEmail(email);
    const occErr =
      occupationOption === ''
        ? 'Please select your occupation.'
        : occupationOption === 'Other' && !customOccupation.trim()
        ? 'Please specify your occupation.'
        : validateOccupation(resolvedOccupation);

    if (nameErr) errors.fullName = nameErr;
    if (emailErr) errors.email = emailErr;
    if (occErr) errors.occupation = occErr;

    setFieldErrors(errors);
    setSubmitError(null);
    setShowSwitchToReturning(false);
    setShowSwitchToRegister(false);

    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await firebaseUserService.registerUser({
        fullName,
        email,
        occupation: resolvedOccupation,
      });

      if (!result.ok || !result.session) {
        setSubmitError(result.error ?? 'Registration failed. Please try again.');
        setShowSwitchToReturning(Boolean(result.duplicateEmail));
        return;
      }

      setSuccessMessage('Registration successful! Entering the Virtual Laboratory...');
      const verifiedSession = result.session;
      window.setTimeout(() => {
        onSuccess(verifiedSession);
      }, 650);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturningSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || successMessage) return;

    const emailErr = validateEmail(email);
    setFieldErrors(emailErr ? { email: emailErr } : {});
    setSubmitError(null);
    setShowSwitchToReturning(false);
    setShowSwitchToRegister(false);

    if (emailErr) return;

    setSubmitting(true);
    try {
      const result = await firebaseUserService.findReturningUserByEmail(email);
      if (!result.ok || !result.session) {
        setSubmitError(result.error ?? 'Could not locate your profile. Please try again.');
        setShowSwitchToRegister(Boolean(result.notFound));
        return;
      }

      setSuccessMessage(`Welcome back, ${result.session.fullName}! Entering the Virtual Laboratory...`);
      const foundSession = result.session;
      window.setTimeout(() => {
        onSuccess(foundSession);
      }, 650);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8">
      {/* Mode Switcher */}
      <div
        className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 mb-6"
        role="tablist"
        aria-label="Entry mode"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          disabled={submitting || Boolean(successMessage)}
          onClick={() => switchMode('register')}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-semibold transition-all ${
            mode === 'register'
              ? 'bg-white text-[#0F2942] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>New User</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'returning'}
          disabled={submitting || Boolean(successMessage)}
          onClick={() => switchMode('returning')}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-semibold transition-all ${
            mode === 'returning'
              ? 'bg-white text-[#0F2942] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>Returning User</span>
        </button>
      </div>

      {/* Feedback Alerts */}
      <AnimatePresence mode="wait">
        {submitError && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 space-y-2"
            role="alert"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{submitError}</p>
            </div>
            {showSwitchToReturning && (
              <button
                type="button"
                onClick={() => {
                  setEmail(normalizeEmail(email));
                  switchMode('returning');
                }}
                className="ml-6 text-xs font-semibold text-teal-700 hover:text-teal-900 underline underline-offset-2"
              >
                Continue as Returning User with this email
              </button>
            )}
            {showSwitchToRegister && (
              <button
                type="button"
                onClick={() => {
                  setEmail(normalizeEmail(email));
                  switchMode('register');
                }}
                className="ml-6 text-xs font-semibold text-teal-700 hover:text-teal-900 underline underline-offset-2"
              >
                Register as a New User instead
              </button>
            )}
          </motion.div>
        )}

        {successMessage && (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mb-5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2.5"
            role="status"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{successMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form Content */}
      <AnimatePresence mode="wait">
        {mode === 'register' ? (
          <motion.form
            key="register-form"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.18 }}
            onSubmit={handleRegisterSubmit}
            noValidate
            className="space-y-4"
          >
            {/* Full Name */}
            <div>
              <label
                htmlFor="reg-full-name"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-full-name"
                  type="text"
                  autoComplete="name"
                  maxLength={USER_VALIDATION_RULES.fullName.maxLength}
                  disabled={submitting || Boolean(successMessage)}
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (fieldErrors.fullName) {
                      setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                    }
                  }}
                  placeholder="Enter your full name"
                  className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600 disabled:bg-slate-50 ${
                    fieldErrors.fullName ? 'border-red-400' : 'border-slate-300'
                  }`}
                />
              </div>
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.fullName}</p>
              )}
            </div>

            {/* Email ID */}
            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Email ID <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  maxLength={USER_VALIDATION_RULES.email.maxLength}
                  disabled={submitting || Boolean(successMessage)}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder="name@institution.edu"
                  className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600 disabled:bg-slate-50 ${
                    fieldErrors.email ? 'border-red-400' : 'border-slate-300'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            {/* Occupation */}
            <div>
              <label
                htmlFor="reg-occupation"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Occupation <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="reg-occupation"
                  disabled={submitting || Boolean(successMessage)}
                  value={occupationOption}
                  onChange={(e) => {
                    const value = e.target.value as OccupationOption | '';
                    setOccupationOption(value);
                    if (value !== 'Other') setCustomOccupation('');
                    if (fieldErrors.occupation) {
                      setFieldErrors((prev) => ({ ...prev, occupation: undefined }));
                    }
                  }}
                  className={`w-full pl-9 pr-8 py-2.5 text-sm rounded-lg border bg-white text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600 disabled:bg-slate-50 ${
                    fieldErrors.occupation ? 'border-red-400' : 'border-slate-300'
                  } ${occupationOption === '' ? 'text-slate-400' : 'text-slate-900'}`}
                >
                  <option value="" disabled>
                    Select your occupation
                  </option>
                  {OCCUPATION_OPTIONS.map((option) => (
                    <option key={option} value={option} className="text-slate-900">
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              {/* Conditional Custom Occupation */}
              <AnimatePresence initial={false}>
                {occupationOption === 'Other' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.16 }}
                    className="overflow-hidden"
                  >
                    <input
                      id="reg-custom-occupation"
                      type="text"
                      maxLength={USER_VALIDATION_RULES.occupation.maxLength}
                      disabled={submitting || Boolean(successMessage)}
                      value={customOccupation}
                      onChange={(e) => {
                        setCustomOccupation(e.target.value);
                        if (fieldErrors.occupation) {
                          setFieldErrors((prev) => ({ ...prev, occupation: undefined }));
                        }
                      }}
                      placeholder="Please specify your occupation"
                      aria-label="Specify your occupation"
                      className="mt-2.5 w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600 disabled:bg-slate-50"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {fieldErrors.occupation && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.occupation}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || Boolean(successMessage)}
              className="w-full mt-2 py-2.5 px-4 rounded-lg bg-[#0F2942] hover:bg-[#173a5c] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Registration...</span>
                </>
              ) : (
                <>
                  <span>Enter Laboratory</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-[11px] text-slate-500 text-center pt-1 leading-relaxed">
              Only your name, email ID, and occupation are recorded to track laboratory participation.
            </p>
          </motion.form>
        ) : (
          <motion.form
            key="returning-form"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.18 }}
            onSubmit={handleReturningSubmit}
            noValidate
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="returning-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Registered Email ID <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="returning-email"
                  type="email"
                  autoComplete="email"
                  maxLength={USER_VALIDATION_RULES.email.maxLength}
                  disabled={submitting || Boolean(successMessage)}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder="Enter your registered email"
                  className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600 disabled:bg-slate-50 ${
                    fieldErrors.email ? 'border-red-400' : 'border-slate-300'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-[11px] text-slate-600 leading-relaxed">
              <Info className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
              <span>
                Continuing with your email retrieves your saved laboratory profile without a password and does not verify inbox ownership.
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting || Boolean(successMessage)}
              className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Finding Profile...</span>
                </>
              ) : (
                <>
                  <span>Continue to Laboratory</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
};
