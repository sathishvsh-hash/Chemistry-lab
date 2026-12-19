import React, { useState } from 'react';
import { ApparatusItem } from '../types/experimentTypes';

interface ApparatusIllustrationProps {
  id: string;
  className?: string;
}

export const ApparatusSvg: React.FC<ApparatusIllustrationProps> = ({ id, className = 'w-20 h-20' }) => {
  switch (id) {
    case 'burette':
      return (
        <svg viewBox="0 0 80 120" className={className} fill="none">
          <rect x="34" y="8" width="12" height="82" rx="2" fill="#E0F2FE" fillOpacity="0.55" stroke="#0F2942" strokeWidth="1.8" />
          <rect x="35" y="26" width="10" height="62" fill="#38BDF8" fillOpacity="0.35" />
          {[18, 28, 38, 48, 58, 68, 78].map((y) => (
            <line key={y} x1="35" y1={y} x2="41" y2={y} stroke="#0F2942" strokeWidth="1.1" />
          ))}
          <rect x="29" y="92" width="22" height="6" rx="2" fill="#0F766E" />
          <path d="M37 98 L43 98 L41 112 L39 112 Z" fill="#E0F2FE" stroke="#0F2942" strokeWidth="1.5" />
        </svg>
      );
    case 'stand':
      return (
        <svg viewBox="0 0 100 120" className={className} fill="none">
          <rect x="14" y="102" width="72" height="10" rx="2" fill="#334155" />
          <rect x="26" y="12" width="6" height="90" fill="#64748B" />
          <rect x="26" y="34" width="38" height="5" rx="1.5" fill="#475569" />
          <circle cx="66" cy="36.5" r="7" stroke="#0F2942" strokeWidth="2" fill="#E2E8F0" />
          <rect x="63" y="16" width="6" height="60" rx="1" fill="#E0F2FE" stroke="#0F2942" strokeWidth="1.4" />
        </svg>
      );
    case 'pipette':
      return (
        <svg viewBox="0 0 80 120" className={className} fill="none">
          <path d="M37 10 L43 10 L43 40 C48 45 48 65 43 70 L41.5 110 L38.5 110 L37 70 C32 65 32 45 37 40 Z" fill="#E0F2FE" fillOpacity="0.65" stroke="#0F2942" strokeWidth="1.7" />
          <line x1="35" y1="24" x2="45" y2="24" stroke="#0F766E" strokeWidth="1.6" />
          <path d="M36 46 C34 52 34 62 38 68 L42 68 C46 62 46 52 44 46 Z" fill="#0EA5E9" fillOpacity="0.35" />
        </svg>
      );
    case 'pipette_filler':
      return (
        <svg viewBox="0 0 80 120" className={className} fill="none">
          <circle cx="40" cy="48" r="20" fill="#DC2626" fillOpacity="0.85" stroke="#7F1D1D" strokeWidth="1.6" />
          <rect x="35" y="18" width="10" height="12" rx="3" fill="#B91C1C" />
          <rect x="35" y="68" width="10" height="22" rx="3" fill="#B91C1C" />
          <rect x="57" y="42" width="12" height="10" rx="3" fill="#B91C1C" />
        </svg>
      );
    case 'conical_flask':
      return (
        <svg viewBox="0 0 100 120" className={className} fill="none">
          <path d="M40 16 L60 16 L60 40 L84 96 C86 102 82 108 75 108 L25 108 C18 108 14 102 16 96 L40 40 Z" fill="#F0F9FF" fillOpacity="0.7" stroke="#0F2942" strokeWidth="2" />
          <path d="M23 80 L77 80 L83 96 C84 101 81 106 75 106 L25 106 C19 106 16 101 17 96 Z" fill="#EC4899" fillOpacity="0.35" />
          <ellipse cx="50" cy="80" rx="27" ry="3.5" fill="#F472B6" fillOpacity="0.3" />
          <rect x="38" y="12" width="24" height="5" rx="2" fill="#E0F2FE" stroke="#0F2942" strokeWidth="1.6" />
        </svg>
      );
    case 'beaker':
      return (
        <svg viewBox="0 0 100 120" className={className} fill="none">
          <path d="M24 22 L28 22 L28 100 C28 104 31 107 35 107 L69 107 C73 107 76 104 76 100 L76 22 L80 22" fill="#F0F9FF" fillOpacity="0.65" stroke="#0F2942" strokeWidth="2" />
          <rect x="29" y="54" width="46" height="52" rx="3" fill="#BAE6FD" fillOpacity="0.45" />
          {[42, 56, 70, 84].map((y) => (
            <line key={y} x1="34" y1={y} x2="46" y2={y} stroke="#0F2942" strokeWidth="1.2" />
          ))}
        </svg>
      );
    case 'funnel':
      return (
        <svg viewBox="0 0 100 120" className={className} fill="none">
          <path d="M18 24 L82 24 L56 64 L56 104 L44 104 L44 64 Z" fill="#E0F2FE" fillOpacity="0.65" stroke="#0F2942" strokeWidth="2" />
          <ellipse cx="50" cy="24" rx="32" ry="5" fill="#F8FAFC" stroke="#0F2942" strokeWidth="1.8" />
        </svg>
      );
    case 'wash_bottle':
      return (
        <svg viewBox="0 0 100 120" className={className} fill="none">
          <rect x="30" y="38" width="40" height="68" rx="8" fill="#F8FAFC" stroke="#0F2942" strokeWidth="2" />
          <rect x="32" y="58" width="36" height="46" rx="6" fill="#BAE6FD" fillOpacity="0.5" />
          <rect x="38" y="26" width="24" height="12" rx="2" fill="#0F766E" />
          <path d="M50 26 C50 14 72 14 78 24" stroke="#0F2942" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'cylinder':
      return (
        <svg viewBox="0 0 80 120" className={className} fill="none">
          <rect x="22" y="102" width="36" height="8" rx="2" fill="#94A3B8" stroke="#0F2942" strokeWidth="1.5" />
          <rect x="30" y="16" width="20" height="86" rx="2" fill="#E0F2FE" fillOpacity="0.65" stroke="#0F2942" strokeWidth="1.8" />
          <rect x="31" y="48" width="18" height="53" fill="#38BDF8" fillOpacity="0.35" />
          {[28, 40, 52, 64, 76, 88].map((y) => (
            <line key={y} x1="31" y1={y} x2="38" y2={y} stroke="#0F2942" strokeWidth="1.1" />
          ))}
        </svg>
      );
    case 'phenolphthalein':
    case 'methyl_orange':
    case 'ebt_bottle':
    case 'indicator_bottle': {
      const liquidColor =
        id === 'methyl_orange'
          ? '#F59E0B'
          : id === 'ebt_bottle'
          ? '#7C3AED'
          : '#EC4899';
      return (
        <svg viewBox="0 0 90 120" className={className} fill="none">
          <rect x="24" y="42" width="42" height="64" rx="6" fill="#F8FAFC" stroke="#0F2942" strokeWidth="2" />
          <rect x="26" y="64" width="38" height="40" rx="4" fill={liquidColor} fillOpacity="0.35" />
          <rect x="34" y="28" width="22" height="14" rx="2" fill="#334155" />
          <path d="M45 12 L49 28 L41 28 Z" fill="#0F2942" />
          <rect x="29" y="54" width="32" height="16" rx="2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <line x1="34" y1="62" x2="56" y2="62" stroke="#0F2942" strokeWidth="1.4" />
        </svg>
      );
    }
    default: {
      const bottleTint =
        id === 'buffer_bottle'
          ? '#10B981'
          : id === 'edta_bottle'
          ? '#0284C7'
          : '#0F766E';
      return (
        <svg viewBox="0 0 90 120" className={className} fill="none">
          <rect x="20" y="38" width="50" height="70" rx="7" fill="#F8FAFC" stroke="#0F2942" strokeWidth="2" />
          <rect x="22" y="56" width="46" height="50" rx="5" fill={bottleTint} fillOpacity="0.22" />
          <rect x="33" y="20" width="24" height="18" rx="3" fill="#0F2942" />
          <rect x="27" y="56" width="36" height="24" rx="2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          <line x1="32" y1="65" x2="58" y2="65" stroke="#0F2942" strokeWidth="1.5" />
          <line x1="35" y1="72" x2="55" y2="72" stroke="#64748B" strokeWidth="1.2" />
        </svg>
      );
    }
  }
};

interface ApparatusViewerProps {
  items: ApparatusItem[];
}

export const ApparatusViewer: React.FC<ApparatusViewerProps> = ({ items }) => {
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? '');
  const activeItem = items.find((i) => i.id === selectedId) ?? items[0];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {items.map((item) => {
            const isSelected = item.id === activeItem?.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`group text-left p-3.5 rounded-lg border transition-colors flex flex-col items-center ${
                  isSelected
                    ? 'bg-teal-50/70 border-teal-600 text-slate-900'
                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <ApparatusSvg id={item.id} className="w-16 h-20 mb-2" />
                <span className="text-xs font-semibold text-center leading-tight text-slate-900">
                  {item.name}
                </span>
                <span className="text-[11px] font-mono text-slate-500 mt-1 text-center truncate w-full">
                  {item.capacityOrSpec}
                </span>
              </button>
            );
          })}
        </div>

        {activeItem && (
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="text-xs font-mono text-teal-700 mb-2">Apparatus Specification</div>
            <div className="flex justify-center py-4 bg-slate-50 rounded-md border border-slate-100 mb-4">
              <ApparatusSvg id={activeItem.id} className="w-28 h-36" />
            </div>
            <h4 className="text-lg font-semibold text-slate-900">{activeItem.name}</h4>
            <p className="text-xs font-mono text-slate-500 mt-1">{activeItem.capacityOrSpec}</p>
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="text-xs font-medium text-slate-500 mb-1">Laboratory Function</div>
              <p className="text-sm text-slate-700 leading-relaxed">{activeItem.role}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
