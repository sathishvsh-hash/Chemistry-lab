import React, { useState } from 'react';
import { Search } from 'lucide-react';
import {
  CHEMICAL_GLOSSARY,
  FORMULA_SHEET,
  LEARNING_TOPICS,
} from '../data/learningResourcesData';
import { formatFixed } from '../chemistry/units';

export const LearningResources: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'topics' | 'formulas' | 'glossary'>('topics');
  const [searchQuery, setSearchQuery] = useState('');

  // Quick Interactive Formula Calculator state
  const [calcType, setCalcType] = useState<'acidity' | 'alkalinity' | 'hardness'>('acidity');
  const [volMl, setVolMl] = useState<number>(12.5);
  const [conc, setConc] = useState<number>(0.02);
  const [sampleMl, setSampleMl] = useState<number>(25);

  const quickResult =
    sampleMl > 0
      ? calcType === 'hardness'
        ? (volMl * conc * 100086) / sampleMl
        : (volMl * conc * 50000) / sampleMl
      : 0;

  const q = searchQuery.trim().toLowerCase();

  const filteredTopics = LEARNING_TOPICS.filter(
    (t) =>
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.summary.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
  );

  const filteredGlossary = CHEMICAL_GLOSSARY.filter(
    (g) => !q || g.term.toLowerCase().includes(q) || g.definition.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Engineering Chemistry Learning Resources</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Reference guides, interactive volumetric formula calculator, and analytical chemistry glossary.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md self-start">
            {(
              [
                { id: 'topics', label: 'Study Topics' },
                { id: 'formulas', label: 'Formula Sheet' },
                { id: 'glossary', label: 'Glossary' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab !== 'formulas' && (
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeTab === 'topics' ? 'chemistry topics' : 'glossary terms'}...`}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        )}
      </div>

      {activeTab === 'topics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTopics.map((topic) => (
            <div key={topic.id} className="bg-white border border-slate-200 rounded-lg p-5 space-y-2.5">
              <div className="text-[11px] font-mono text-teal-700">{topic.category}</div>
              <h3 className="text-base font-semibold text-slate-900">{topic.title}</h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{topic.summary}</p>
              <ul className="space-y-1 text-xs text-slate-700 pt-1">
                {topic.keyPoints.map((kp, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-teal-700 font-mono">•</span>
                    <span>{kp}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                <strong>Engineering Note:</strong> {topic.practicalNote}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'formulas' && (
        <div className="space-y-5">
          {/* Interactive Quick Calculator */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Interactive Formula Practice Calculator</h3>
              <p className="text-xs text-slate-500">
                Test CaCO3 equivalent calculations directly using custom burette and concentration values.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Parameter</label>
                <select
                  value={calcType}
                  onChange={(e) => {
                    const v = e.target.value as 'acidity' | 'alkalinity' | 'hardness';
                    setCalcType(v);
                    setConc(v === 'hardness' ? 0.01 : 0.02);
                  }}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 bg-white"
                >
                  <option value="acidity">Acidity (50,000 × N)</option>
                  <option value="alkalinity">Alkalinity (50,000 × N)</option>
                  <option value="hardness">Hardness (100,086 × M)</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Titrant Volume V (mL)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={volMl}
                  onChange={(e) => setVolMl(parseFloat(e.target.value) || 0)}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {calcType === 'hardness' ? 'EDTA Molarity M (mol/L)' : 'Normality N (eq/L)'}
                </label>
                <input
                  type="number"
                  step="0.005"
                  min="0.001"
                  value={conc}
                  onChange={(e) => setConc(parseFloat(e.target.value) || 0)}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Sample Volume Vs (mL)</label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={sampleMl}
                  onChange={(e) => setSampleMl(parseFloat(e.target.value) || 1)}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
                />
              </div>
            </div>

            <div className="p-3.5 rounded bg-teal-50/70 border border-teal-200 flex items-center justify-between">
              <span className="text-xs font-medium text-teal-900">Calculated Water-Quality Value</span>
              <span className="text-lg font-mono tabular-nums font-bold text-teal-900">
                {formatFixed(quickResult, 2)} mg/L as CaCO3
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FORMULA_SHEET.map((f) => (
              <div key={f.id} className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-900">{f.title}</h4>
                  <span className="text-xs font-mono text-teal-700">{f.unit}</span>
                </div>
                <div className="font-mono text-xs sm:text-sm font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded px-3 py-2">
                  {f.formula}
                </div>
                <div className="text-xs text-slate-700">{f.variables}</div>
                <div className="text-[11px] text-slate-500">{f.notes}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'glossary' && (
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
          {filteredGlossary.map((item) => (
            <div key={item.term} className="p-4 flex flex-col sm:flex-row sm:items-baseline gap-2">
              <div className="sm:w-52 shrink-0 font-semibold text-sm text-[#0F2942]">{item.term}</div>
              <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">{item.definition}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
