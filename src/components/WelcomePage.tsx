import React from 'react';
import { motion } from 'motion/react';
import { Beaker, Droplet, FlaskConical, ShieldCheck } from 'lucide-react';
import { LabUserSession } from '../types/userTypes';
import { RegistrationForm } from './RegistrationForm';

interface WelcomePageProps {
  onAuthenticated: (session: LabUserSession) => void;
}

const LAB_MODULES = [
  {
    icon: FlaskConical,
    code: 'EXP 01',
    title: 'Acidity of Water',
    desc: 'Volumetric acid-neutralization titration with real-time pH progression.',
  },
  {
    icon: Droplet,
    code: 'EXP 02',
    title: 'Alkalinity of Water',
    desc: 'Dual-indicator P and T titration with 5-case ionic speciation.',
  },
  {
    icon: Beaker,
    code: 'EXP 03',
    title: 'Hardness of Water',
    desc: 'EDTA complexometric titration at buffered pH 10 using EBT indicator.',
  },
];

export const WelcomePage: React.FC<WelcomePageProps> = ({ onAuthenticated }) => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Subtle Top Institutional Bar */}
      <header className="border-b border-slate-200 bg-white px-4 sm:px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#0F2942] text-teal-300 flex items-center justify-center shrink-0">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-bold text-[#0F2942] truncate">
                ACT Engineering Chemistry Virtual Laboratory
              </div>
              <div className="text-xs text-slate-500 truncate">
                Agni College of Technology · Department of Science and Humanities
              </div>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-xs text-teal-800 bg-teal-50 border border-teal-200/70 px-3 py-1.5 rounded-md font-medium shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
            <span>Academic Portal</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-10 sm:py-14">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Academic Welcome & Module Overview */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="space-y-3">
              <div className="text-xs font-mono font-semibold tracking-wider uppercase text-teal-700">
                Engineering Chemistry · Volumetric &amp; Water Analysis
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-[#0F2942] tracking-tight leading-tight text-balance">
                Welcome to the Virtual Laboratory
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                Please provide your basic information to access the digital laboratory and perform interactive experiments.
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              {LAB_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.code}
                    className="flex items-start gap-3.5 p-3 rounded-lg bg-slate-50/80 border border-slate-200/70"
                  >
                    <div className="w-8 h-8 rounded-md bg-white border border-slate-200 text-teal-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-semibold text-teal-700">
                          {mod.code}
                        </span>
                        <h2 className="text-xs font-semibold text-[#0F2942]">{mod.title}</h2>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{mod.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Column: Registration Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="lg:col-span-6 w-full max-w-md mx-auto lg:max-w-none"
          >
            <RegistrationForm onSuccess={onAuthenticated} />
          </motion.div>
        </div>
      </main>

      {/* Consistent Attribution Footer */}
      <footer className="bg-white border-t border-slate-200 px-4 sm:px-6 py-4 text-center text-xs text-slate-600">
        <div className="max-w-[1400px] mx-auto">
          Created and developed by{' '}
          <span className="font-semibold text-[#0F2942]">Dr. Sathish Vilvanathan</span>, Assistant
          Professor, Department of Chemistry, Agni College of Technology, Chennai
        </div>
      </footer>
    </div>
  );
};
