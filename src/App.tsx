import { useState } from 'react';
import { interpretPTAlkalinity } from './chemistry/alkalinityCalculations';
import { formatFixed, roundTo } from './chemistry/units';
import { storageService } from './services/storageService';
import { sessionManager } from './services/sessionManager';
import { LabUserSession } from './types/userTypes';
import {
  AcidityProtocolConfig,
  ExperimentHistoryEntry,
  ExperimentId,
  NavRoute,
  StudentProfile,
  VivaProgress,
} from './types/experimentTypes';
import { AcidityTrial, AlkalinityTrial, HardnessTrial } from './types/observationTypes';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { WelcomePage } from './components/WelcomePage';
import { Dashboard } from './components/Dashboard';
import { AcidityExperiment } from './experiments/AcidityExperiment';
import { AlkalinityExperiment } from './experiments/AlkalinityExperiment';
import { HardnessExperiment } from './experiments/HardnessExperiment';
import { ObservationRecordsView } from './components/ObservationRecordsView';
import { ExperimentHistoryView } from './components/ExperimentHistoryView';
import { ReportGenerator } from './components/ReportGenerator';
import { LearningResources } from './components/LearningResources';
import { AboutView } from './components/AboutView';

export default function App() {
  const [userSession, setUserSession] = useState<LabUserSession | null>(() =>
    sessionManager.getSession()
  );
  const [route, setRoute] = useState<NavRoute>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [profile, setProfile] = useState<StudentProfile>(() => storageService.getStudentProfile());
  const [acidityTrials, setAcidityTrials] = useState<AcidityTrial[]>(() => storageService.getAcidityTrials());
  const [alkalinityTrials, setAlkalinityTrials] = useState<AlkalinityTrial[]>(() =>
    storageService.getAlkalinityTrials()
  );
  const [hardnessTrials, setHardnessTrials] = useState<HardnessTrial[]>(() => storageService.getHardnessTrials());
  const [acidityProtocol, setAcidityProtocol] = useState<AcidityProtocolConfig>(() =>
    storageService.getAcidityProtocol()
  );
  const [conclusions, setConclusions] = useState<Record<ExperimentId, string>>(() =>
    storageService.getConclusions()
  );
  const [history, setHistory] = useState<Record<ExperimentId, ExperimentHistoryEntry>>(() =>
    storageService.getHistory()
  );
  const [vivaProgress, setVivaProgress] = useState<Record<ExperimentId, VivaProgress>>(() =>
    storageService.getVivaProgress()
  );

  const handleUpdateProfile = (next: StudentProfile) => {
    setProfile(next);
    storageService.saveStudentProfile(next);
  };

  const handleAuthenticated = (session: LabUserSession) => {
    sessionManager.saveSession(session);
    setUserSession(session);
    setProfile((prev) => {
      const updated: StudentProfile = { ...prev, name: session.fullName };
      storageService.saveStudentProfile(updated);
      return updated;
    });
    setRoute('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    sessionManager.clearSession();
    setUserSession(null);
    setMobileMenuOpen(false);
    setRoute('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (nextRoute: NavRoute) => {
    setRoute(nextRoute);
    if (nextRoute === 'acidity' || nextRoute === 'alkalinity' || nextRoute === 'hardness') {
      const existing = history[nextRoute];
      const nextStatus = existing.status === 'not_started' ? 'in_progress' : existing.status;
      const updated = storageService.updateHistory(nextRoute, {
        status: nextStatus,
        startedAt: existing.startedAt ?? new Date().toISOString(),
      });
      setHistory({ ...updated });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSimulationStarted = (id: ExperimentId) => {
    const existing = history[id];
    const updated = storageService.updateHistory(id, {
      status: existing.status === 'completed' ? 'completed' : 'in_progress',
      startedAt: existing.startedAt ?? new Date().toISOString(),
    });
    setHistory({ ...updated });
  };

  const handleChangeAcidityTrials = (next: AcidityTrial[]) => {
    setAcidityTrials(next);
    storageService.saveAcidityTrials(next);
    const mean =
      next.length > 0 ? roundTo(next.reduce((s, t) => s + t.acidityMgL, 0) / next.length, 2) : null;
    const updated = storageService.updateHistory('acidity', {
      status: history.acidity.status === 'completed' ? 'completed' : 'in_progress',
      trialCount: next.length,
      finalResultSummary:
        mean !== null ? `${formatFixed(mean)} mg/L as CaCO3` : 'Pending observation trials',
    });
    setHistory({ ...updated });
  };

  const handleChangeAlkalinityTrials = (next: AlkalinityTrial[]) => {
    setAlkalinityTrials(next);
    storageService.saveAlkalinityTrials(next);
    const valid = next.filter((t) => t.isValid);
    const meanP =
      valid.length > 0 ? roundTo(valid.reduce((s, t) => s + t.pAlkalinityMgL, 0) / valid.length, 2) : null;
    const meanT =
      valid.length > 0 ? roundTo(valid.reduce((s, t) => s + t.tAlkalinityMgL, 0) / valid.length, 2) : null;
    const bd = meanP !== null && meanT !== null ? interpretPTAlkalinity(meanP, meanT) : null;
    const updated = storageService.updateHistory('alkalinity', {
      status: history.alkalinity.status === 'completed' ? 'completed' : 'in_progress',
      trialCount: next.length,
      finalResultSummary:
        bd && bd.isValid
          ? `Total: ${formatFixed(meanT ?? 0)} mg/L (OH-: ${formatFixed(
              bd.ohAlkalinity,
              0
            )}, CO3: ${formatFixed(bd.co3Alkalinity, 0)}, HCO3: ${formatFixed(bd.hco3Alkalinity, 0)})`
          : 'Pending valid observation trials',
    });
    setHistory({ ...updated });
  };

  const handleChangeHardnessTrials = (next: HardnessTrial[]) => {
    setHardnessTrials(next);
    storageService.saveHardnessTrials(next);
    const mean =
      next.length > 0 ? roundTo(next.reduce((s, t) => s + t.totalHardnessMgL, 0) / next.length, 2) : null;
    const updated = storageService.updateHistory('hardness', {
      status: history.hardness.status === 'completed' ? 'completed' : 'in_progress',
      trialCount: next.length,
      finalResultSummary:
        mean !== null ? `${formatFixed(mean)} mg/L as CaCO3` : 'Pending observation trials',
    });
    setHistory({ ...updated });
  };

  const handleMarkCompleted = (id: ExperimentId) => {
    const updated = storageService.updateHistory(id, {
      status: 'completed',
      completedAt: new Date().toISOString(),
    });
    setHistory({ ...updated });
  };

  const handleChangeConclusion = (id: ExperimentId, text: string) => {
    setConclusions((prev) => ({ ...prev, [id]: text }));
    storageService.saveConclusion(id, text);
  };

  const handleUpdateViva = (id: ExperimentId, next: VivaProgress) => {
    setVivaProgress((prev) => ({ ...prev, [id]: next }));
    storageService.saveVivaProgress(id, next);
  };

  const trialCounts: Record<ExperimentId, number> = {
    acidity: acidityTrials.length,
    alkalinity: alkalinityTrials.length,
    hardness: hardnessTrials.length,
  };

  if (!userSession) {
    return <WelcomePage onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeRoute={route}
        onNavigate={handleNavigate}
        history={history}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          userSession={userSession}
          profile={profile}
          onUpdateProfile={handleUpdateProfile}
          onLogout={handleLogout}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1400px] w-full mx-auto">
          {route === 'dashboard' && (
            <Dashboard
              profile={profile}
              history={history}
              trialCounts={trialCounts}
              onNavigate={handleNavigate}
            />
          )}

          {route === 'acidity' && (
            <AcidityExperiment
              trials={acidityTrials}
              onChangeTrials={handleChangeAcidityTrials}
              protocol={acidityProtocol}
              onChangeProtocol={(cfg) => {
                setAcidityProtocol(cfg);
                storageService.saveAcidityProtocol(cfg);
              }}
              conclusion={conclusions.acidity}
              onChangeConclusion={(text) => handleChangeConclusion('acidity', text)}
              status={history.acidity.status}
              onMarkCompleted={() => handleMarkCompleted('acidity')}
              onOpenReport={() => handleNavigate('reports')}
              vivaProgress={vivaProgress.acidity}
              onUpdateViva={(next) => handleUpdateViva('acidity', next)}
              onSimulationStarted={() => handleSimulationStarted('acidity')}
            />
          )}

          {route === 'alkalinity' && (
            <AlkalinityExperiment
              trials={alkalinityTrials}
              onChangeTrials={handleChangeAlkalinityTrials}
              conclusion={conclusions.alkalinity}
              onChangeConclusion={(text) => handleChangeConclusion('alkalinity', text)}
              status={history.alkalinity.status}
              onMarkCompleted={() => handleMarkCompleted('alkalinity')}
              onOpenReport={() => handleNavigate('reports')}
              vivaProgress={vivaProgress.alkalinity}
              onUpdateViva={(next) => handleUpdateViva('alkalinity', next)}
              onSimulationStarted={() => handleSimulationStarted('alkalinity')}
            />
          )}

          {route === 'hardness' && (
            <HardnessExperiment
              trials={hardnessTrials}
              onChangeTrials={handleChangeHardnessTrials}
              conclusion={conclusions.hardness}
              onChangeConclusion={(text) => handleChangeConclusion('hardness', text)}
              status={history.hardness.status}
              onMarkCompleted={() => handleMarkCompleted('hardness')}
              onOpenReport={() => handleNavigate('reports')}
              vivaProgress={vivaProgress.hardness}
              onUpdateViva={(next) => handleUpdateViva('hardness', next)}
              onSimulationStarted={() => handleSimulationStarted('hardness')}
            />
          )}

          {route === 'observations' && (
            <ObservationRecordsView
              acidityTrials={acidityTrials}
              alkalinityTrials={alkalinityTrials}
              hardnessTrials={hardnessTrials}
              onNavigate={handleNavigate}
            />
          )}

          {route === 'history' && (
            <ExperimentHistoryView
              history={history}
              trialCounts={trialCounts}
              onNavigate={handleNavigate}
            />
          )}

          {route === 'reports' && (
            <ReportGenerator
              profile={profile}
              onUpdateProfile={handleUpdateProfile}
              acidityTrials={acidityTrials}
              alkalinityTrials={alkalinityTrials}
              hardnessTrials={hardnessTrials}
              conclusions={conclusions}
              onChangeConclusion={handleChangeConclusion}
            />
          )}

          {route === 'resources' && <LearningResources />}

          {route === 'about' && <AboutView />}
        </main>

        <footer className="bg-white border-t border-slate-200 px-4 sm:px-6 py-4 text-center text-xs text-slate-600">
          <div className="max-w-[1400px] mx-auto">
            Created and developed by{' '}
            <span className="font-semibold text-[#0F2942]">Dr. Sathish Vilvanathan</span>, Assistant
            Professor, Department of Chemistry, Agni College of Technology, Chennai
          </div>
        </footer>
      </div>
    </div>
  );
}
