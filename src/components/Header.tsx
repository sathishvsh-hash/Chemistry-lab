import React, { useState } from 'react';
import { Menu, User } from 'lucide-react';
import { StudentProfile } from '../types/experimentTypes';

interface HeaderProps {
  profile: StudentProfile;
  onUpdateProfile: (next: StudentProfile) => void;
  onOpenMobileMenu: () => void;
}

const ACADEMIC_YEARS = ['2025–2026', '2026–2027', '2027–2028'];

export const Header: React.FC<HeaderProps> = ({
  profile,
  onUpdateProfile,
  onOpenMobileMenu,
}) => {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [draft, setDraft] = useState<StudentProfile>(profile);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(draft);
    setShowProfileModal(false);
  };

  return (
    <>
      <header className="no-print bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold text-[#0F2942] truncate">
              ACT Engineering Chemistry Virtual Laboratory
            </h1>
            <div className="text-[11px] sm:text-xs text-slate-500 truncate">
              Agni College of Technology · Department of Science and Humanities
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2">
            <label htmlFor="academic-year-select" className="text-xs text-slate-500 whitespace-nowrap">
              Academic Year:
            </label>
            <select
              id="academic-year-select"
              value={profile.academicYear}
              onChange={(e) => onUpdateProfile({ ...profile, academicYear: e.target.value })}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-800"
            >
              {ACADEMIC_YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setDraft(profile);
              setShowProfileModal(true);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs text-slate-800 transition-colors whitespace-nowrap"
          >
            <User className="w-3.5 h-3.5 text-teal-700 shrink-0" />
            <span className="max-w-[140px] truncate font-medium">{profile.name}</span>
            <span className="hidden md:inline font-mono text-slate-500">· {profile.registerNumber}</span>
          </button>
        </div>
      </header>

      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 no-print">
          <div className="bg-white border border-slate-200 rounded-lg max-w-md w-full p-6 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Student Profile Information</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Used automatically on your observation exports and printable lab reports.
              </p>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Student Name</label>
                <input
                  type="text"
                  required
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Register Number</label>
                  <input
                    type="text"
                    required
                    value={draft.registerNumber}
                    onChange={(e) => setDraft({ ...draft, registerNumber: e.target.value })}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Academic Year</label>
                  <select
                    value={draft.academicYear}
                    onChange={(e) => setDraft({ ...draft, academicYear: e.target.value })}
                    className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-slate-900"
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
                  className="w-full rounded border border-slate-300 px-3 py-2 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Year</label>
                  <input
                    type="text"
                    required
                    value={draft.year}
                    onChange={(e) => setDraft({ ...draft, year: e.target.value })}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Semester</label>
                  <input
                    type="text"
                    required
                    value={draft.semester}
                    onChange={(e) => setDraft({ ...draft, semester: e.target.value })}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-slate-900"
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
                  className="w-full rounded border border-slate-300 px-3 py-2 text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-3.5 py-2 border border-slate-300 rounded text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
