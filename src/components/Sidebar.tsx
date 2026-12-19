import React from 'react';
import {
  LayoutDashboard,
  FlaskConical,
  Droplet,
  Beaker,
  Table2,
  History,
  FileText,
  BookOpen,
  Info,
  X,
} from 'lucide-react';
import { ExperimentHistoryEntry, ExperimentId, NavRoute } from '../types/experimentTypes';

interface SidebarProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  history: Record<ExperimentId, ExperimentHistoryEntry>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { route: NavRoute; label: string; icon: React.ComponentType<{ className?: string }>; expId?: ExperimentId }[] = [
  { route: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { route: 'acidity', label: 'Exp 01 – Acidity of Water', icon: FlaskConical, expId: 'acidity' },
  { route: 'alkalinity', label: 'Exp 02 – Alkalinity of Water', icon: Droplet, expId: 'alkalinity' },
  { route: 'hardness', label: 'Exp 03 – Hardness of Water', icon: Beaker, expId: 'hardness' },
  { route: 'observations', label: 'Observation Records', icon: Table2 },
  { route: 'history', label: 'Experiment History', icon: History },
  { route: 'reports', label: 'Lab Report Generator', icon: FileText },
  { route: 'resources', label: 'Learning Resources', icon: BookOpen },
  { route: 'about', label: 'About Virtual Laboratory', icon: Info },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onNavigate,
  history,
  mobileOpen,
  onCloseMobile,
}) => {
  const navContent = (
    <div className="flex flex-col h-full bg-[#0F2942] text-slate-100 w-64 shrink-0">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <div>
          <div className="text-sm font-bold tracking-tight text-white">ACT Virtual Lab</div>
          <div className="text-[11px] text-teal-300 mt-0.5">Engineering Chemistry</div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1 text-slate-300 hover:text-white rounded"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Laboratory Navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.route;
          const expStatus = item.expId ? history[item.expId]?.status : undefined;

          return (
            <button
              key={item.route}
              type="button"
              onClick={() => {
                onNavigate(item.route);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-xs font-medium transition-colors text-left ${
                active
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {expStatus === 'completed' && (
                <span className="text-[10px] font-mono text-emerald-300 shrink-0">Done</span>
              )}
              {expStatus === 'in_progress' && (
                <span className="text-[10px] font-mono text-amber-300 shrink-0">Active</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 text-[11px] text-slate-300 leading-relaxed">
        <div className="font-semibold text-white">Agni College of Technology</div>
        <div>Dept. of Science &amp; Humanities</div>
        <div className="text-slate-400">Chennai, Tamil Nadu</div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block no-print shrink-0">{navContent}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
};
