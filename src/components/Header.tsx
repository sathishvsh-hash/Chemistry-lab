import React, { useState } from 'react';
import { Menu, User } from 'lucide-react';
import { StudentProfile } from '../types/experimentTypes';
import { LabUserSession } from '../types/userTypes';
import { UserProfile } from './UserProfile';

interface HeaderProps {
  userSession: LabUserSession;
  profile: StudentProfile;
  onUpdateProfile: (next: StudentProfile) => void;
  onLogout: () => void;
  onOpenMobileMenu: () => void;
}

const ACADEMIC_YEARS = ['2025–2026', '2026–2027', '2027–2028'];

export const Header: React.FC<HeaderProps> = ({
  userSession,
  profile,
  onUpdateProfile,
  onLogout,
  onOpenMobileMenu,
}) => {
  const [showProfileModal, setShowProfileModal] = useState(false);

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
            onClick={() => setShowProfileModal(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs text-slate-800 transition-colors whitespace-nowrap"
          >
            <User className="w-3.5 h-3.5 text-teal-700 shrink-0" />
            <span className="max-w-[150px] truncate font-semibold text-[#0F2942]">
              {userSession.fullName}
            </span>
            <span className="hidden md:inline text-slate-500">· {userSession.occupation}</span>
          </button>
        </div>
      </header>

      {showProfileModal && (
        <UserProfile
          session={userSession}
          studentProfile={profile}
          onUpdateStudentProfile={onUpdateProfile}
          onLogout={() => {
            setShowProfileModal(false);
            onLogout();
          }}
          onClose={() => setShowProfileModal(false)}
        />
      )}
    </>
  );
};
