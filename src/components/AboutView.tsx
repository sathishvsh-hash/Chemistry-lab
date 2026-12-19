import React from 'react';

export const AboutView: React.FC = () => {
  return (
    <div className="space-y-5 max-w-4xl">
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
        <div className="text-xs font-mono text-teal-700">Agni College of Technology · Chennai</div>
        <h2 className="text-2xl font-bold text-[#0F2942]">
          About the Engineering Chemistry Virtual Laboratory
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          Developed for first-year undergraduate engineering and diploma students in the Department of Science and Humanities, the ACT Engineering Chemistry Virtual Laboratory provides an authentic, scientifically rigorous simulation platform for volumetric and water-quality analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
          <h3 className="text-sm font-semibold text-slate-900">Scientific Rigor &amp; Standards</h3>
          <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
            <li>• Consistent use of CaCO3 equivalent weight (50 g/eq) and molar mass (100.086 g/mol).</li>
            <li>• Clear distinction between conventional standardized NaOH acidity titration and instructor-configured Na2CO3 protocols.</li>
            <li>• Strict cumulative total volume (VT) accounting and 5-case P/T alkalinity speciation.</li>
            <li>• Stoichiometric 1:1 EDTA complexation at buffered pH ~10 with Eriochrome Black T indicator.</li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
          <h3 className="text-sm font-semibold text-slate-900">Browser-Native Architecture</h3>
          <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
            <li>• Works completely offline in the browser with no external server or login required.</li>
            <li>• Independent LocalStorage persistence preserves student trials, conclusions, and viva progress across sessions.</li>
            <li>• Instant CSV observation exports and browser-print formatted academic lab reports.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
