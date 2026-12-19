import React, { useState } from 'react';
import { Briefcase, FileText, LogOut, Mail, ShieldAlert, User, X } from 'lucide-react';
import { StudentProfile } from '../types/experimentTypes';
import { LabUserSession } from '../types/userTypes';

interface UserProfileProps {
  session: LabUserSession;
  studentProfile: StudentProfile;
  onUpdateStudentProfile: (next: StudentProfile) => void;
  onLogout: () => void;
  onClose: () => void;
}

const ACADEMIC_YEARS = ['2025–2026', '2026–2027', '2027–2028'];

export const UserProfile: React.FC<UserProfileProps> = ({
  session,
  studentProfile,
  onUpdateStudentProfile,
  onLogout,
  onClose,
}) => {
  const [showReportEditor, setShowReportEditor] = useState(false);
  const [draft, setDraft] = useState<StudentProfile>(studentProfile);

  const handleSaveAcademic = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateStudentProfile(draft);
    setShowReportEditor(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-profile-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl shadow-lg max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-[#0F2942] px-5 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-teal-600/30 border border-teal-400/40 flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-teal-200" />
            </div>
            <div className="min-w-0">
              <h3 id="user-profile-title" className="text-sm font-bold truncate">
                User Profile
              </h3>
              <p className="text-[11px] text-teal-200/90 truncate">
                Virtual Laboratory Session
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close profile"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Registered User Details */}
          <div className="space-y-2.5 bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs">
            <div className="flex items-start gap-2.5">
              <User className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Name
                </div>
                <div className="font-semibold text-slate-900 break-words">{session.fullName}</div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-2 border-t border-slate-200/70">
              <Mail className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Email ID
                </div>
                <div className="font-mono text-slate-800 break-all">{session.email}</div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-2 border-t border-slate-200/70">
              <Briefcase className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Occupation
                </div>
                <div className="font-medium text-slate-900">{session.occupation}</div>
              </div>
            </div>
          </div>

          {/* Transparent Security Notice */}
          <div className="flex items-start gap-2 p-2.5 rounded-md bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-900 leading-relaxed">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
            <span>
              Your session uses email-based tracking without password verification. Logging out ends this browser session only and keeps your saved record.
            </span>
          </div>

          {/* Toggle Academic Report Metadata Editor */}
          <div className="border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => {
                setDraft(studentProfile);
                setShowReportEditor((prev) => !prev);
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
            >
              <span className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-teal-700" />
                <span>Lab Report Academic Details</span>
              </span>
              <span className="text-[11px] text-teal-700 font-semibold">
                {showReportEditor ? 'Hide' : 'Edit'}
              </span>
            </button>

            {showReportEditor && (
              <form onSubmit={handleSaveAcademic} className="mt-3 space-y-2.5 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Name on Lab Report
                  </label>
                  <input
                    type="text"
                    required
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-slate-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Register Number</label>
                    <input
                      type="text"
                      required
                      value={draft.registerNumber}
                      onChange={(e) => setDraft({ ...draft, registerNumber: e.target.value })}
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Academic Year</label>
                    <select
                      value={draft.academicYear}
                      onChange={(e) => setDraft({ ...draft, academicYear: e.target.value })}
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-slate-900"
                    >
                      {ACADEMIC_YEARS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    required
                    value={draft.department}
                    onChange={(e) => setDraft({ ...draft, department: e.target.value })}
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-slate-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Year</label>
                    <input
                      type="text"
                      required
                      value={draft.year}
                      onChange={(e) => setDraft({ ...draft, year: e.target.value })}
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Semester</label>
                    <input
                      type="text"
                      required
                      value={draft.semester}
                      onChange={(e) => setDraft({ ...draft, semester: e.target.value })}
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-slate-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Course Name</label>
                  <input
                    type="text"
                    required
                    value={draft.courseName}
                    onChange={(e) => setDraft({ ...draft, courseName: e.target.value })}
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-slate-900"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowReportEditor(false)}
                    className="px-3 py-1.5 border border-slate-300 rounded text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 bg-teal-700 hover:bg-teal-800 text-white font-medium rounded"
                  >
                    Save Details
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Actions Footer */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-700 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md bg-[#0F2942] hover:bg-[#173a5c] text-xs font-medium text-white transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
