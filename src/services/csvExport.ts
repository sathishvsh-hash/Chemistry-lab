import { formatFixed } from '../chemistry/units';
import { AcidityTrial, AlkalinityTrial, HardnessTrial } from '../types/observationTypes';

function escapeCsvCell(val: string | number): string {
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportAcidityCsv(trials: AcidityTrial[]): void {
  const headers = [
    'Trial',
    'Initial Burette Reading (mL)',
    'Final Burette Reading (mL)',
    'Titrant Consumed (mL)',
    'Sample Volume (mL)',
    'Normality (N)',
    'Acidity (mg/L as CaCO3)',
    'Protocol',
    'Source',
  ];
  const rows = trials.map((t) => [
    t.trialNumber,
    formatFixed(t.initialBurette),
    formatFixed(t.finalBurette),
    formatFixed(t.volumeConsumed),
    formatFixed(t.sampleVolume, 1),
    formatFixed(t.normality, 4),
    formatFixed(t.acidityMgL),
    t.protocolLabel,
    t.source,
  ]);
  downloadCsv('ACT_Exp01_Acidity_Observations.csv', headers, rows);
}

export function exportAlkalinityCsv(trials: AlkalinityTrial[]): void {
  const headers = [
    'Trial',
    'Sample Volume (mL)',
    'Acid Normality (N)',
    'Initial Burette (mL)',
    'P Endpoint Reading (mL)',
    'P Volume VP (mL)',
    'Total Endpoint Reading (mL)',
    'T Volume VT (mL)',
    'P Alkalinity (mg/L as CaCO3)',
    'Total Alkalinity (mg/L as CaCO3)',
    'OH- Alkalinity (mg/L)',
    'CO3 2- Alkalinity (mg/L)',
    'HCO3- Alkalinity (mg/L)',
    'Valid',
  ];
  const rows = trials.map((t) => [
    t.trialNumber,
    formatFixed(t.sampleVolume, 1),
    formatFixed(t.normality, 4),
    formatFixed(t.initialBurette),
    formatFixed(t.phenolphthaleinReading),
    formatFixed(t.pVolume),
    formatFixed(t.totalReading),
    formatFixed(t.tVolume),
    formatFixed(t.pAlkalinityMgL),
    formatFixed(t.tAlkalinityMgL),
    formatFixed(t.ohAlkalinityMgL),
    formatFixed(t.co3AlkalinityMgL),
    formatFixed(t.hco3AlkalinityMgL),
    t.isValid ? 'Yes' : 'No',
  ]);
  downloadCsv('ACT_Exp02_Alkalinity_Observations.csv', headers, rows);
}

export function exportHardnessCsv(trials: HardnessTrial[]): void {
  const headers = [
    'Trial',
    'Sample Volume (mL)',
    'Initial Burette (mL)',
    'Final Burette (mL)',
    'EDTA Consumed (mL)',
    'EDTA Molarity (M)',
    'Total Hardness (mg/L as CaCO3)',
    'Buffer Added (pH 10)',
    'Source',
  ];
  const rows = trials.map((t) => [
    t.trialNumber,
    formatFixed(t.sampleVolume, 1),
    formatFixed(t.initialBurette),
    formatFixed(t.finalBurette),
    formatFixed(t.edtaConsumed),
    formatFixed(t.edtaMolarity, 4),
    formatFixed(t.totalHardnessMgL),
    t.bufferAdded ? 'Yes' : 'No',
    t.source,
  ]);
  downloadCsv('ACT_Exp03_Hardness_Observations.csv', headers, rows);
}
