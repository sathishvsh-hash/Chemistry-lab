import React from 'react';
import { ExperimentMetadata } from '../types/experimentTypes';

interface ExperimentTextSectionsProps {
  section: 'introduction' | 'objectives' | 'theory' | 'reactions' | 'procedure';
  metadata: ExperimentMetadata;
  extraBanner?: React.ReactNode;
}

export const ExperimentTextSections: React.FC<ExperimentTextSectionsProps> = ({
  section,
  metadata,
  extraBanner,
}) => {
  if (section === 'introduction') {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Introduction & Background</h3>
        {extraBanner}
        <div className="space-y-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed max-w-4xl">
          {metadata.introduction.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'objectives') {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Learning Objectives</h3>
        <p className="text-sm text-slate-600">
          Upon completing {metadata.number.toLowerCase()}, students will be able to:
        </p>
        <ol className="space-y-2.5 max-w-3xl">
          {metadata.objectives.map((obj, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 p-3 rounded-md bg-slate-50 border border-slate-200/80 text-sm text-slate-800"
            >
              <span className="font-mono text-xs font-semibold text-teal-700 mt-0.5">
                {String(idx + 1).padStart(2, '0')}.
              </span>
              <span>{obj}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (section === 'theory') {
    return (
      <div className="space-y-5">
        <h3 className="text-lg font-semibold text-slate-900">Analytical Chemistry Theory</h3>
        {extraBanner}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {metadata.theorySections.map((sec, idx) => (
            <div key={idx} className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-1.5">
              <h4 className="text-sm font-semibold text-slate-900">{sec.heading}</h4>
              <p className="text-sm text-slate-700 leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'reactions') {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Chemical Reactions & Stoichiometry</h3>
        {extraBanner}
        <div className="space-y-3">
          {metadata.reactions.map((rxn, idx) => (
            <div key={idx} className="p-4 rounded-lg border border-slate-200 bg-white space-y-2">
              <div className="text-xs font-medium text-teal-700">{rxn.title}</div>
              <div className="font-mono text-sm sm:text-base font-semibold text-slate-900 bg-slate-50 px-3.5 py-2.5 rounded border border-slate-200">
                {rxn.equation}
              </div>
              <p className="text-sm text-slate-700">{rxn.explanation}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-900">Standard Experimental Procedure</h3>
      {extraBanner}
      <ol className="space-y-2.5 max-w-4xl">
        {metadata.procedure.map((step, idx) => (
          <li
            key={idx}
            className="flex items-start gap-3 p-3.5 rounded-md border border-slate-200 bg-white text-sm text-slate-800"
          >
            <span className="font-mono text-xs font-semibold text-slate-900 bg-slate-100 px-2 py-0.5 rounded shrink-0">
              Step {idx + 1}
            </span>
            <span className="leading-relaxed">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
};
