export interface LearningTopic {
  id: string;
  title: string;
  category: string;
  summary: string;
  keyPoints: string[];
  practicalNote: string;
}

export interface FormulaCardItem {
  id: string;
  title: string;
  formula: string;
  variables: string;
  unit: string;
  notes: string;
}

export interface GlossaryItem {
  term: string;
  definition: string;
}

export const LEARNING_TOPICS: LearningTopic[] = [
  {
    id: 'acidity-water',
    title: 'Acidity of Water',
    category: 'Water Quality Parameters',
    summary:
      'Acidity quantifies the capacity of water to neutralize strong bases. It arises from dissolved carbon dioxide (carbonic acid), mineral acids from industrial discharge, organic acids, and hydrolyzable metal ions.',
    keyPoints: [
      'Mineral acidity is determined at pH ~4.3 (methyl orange endpoint).',
      'Total acidity is determined at pH ~8.3 (phenolphthalein endpoint).',
      'Expressed uniformly in mg/L as CaCO3 equivalents (eq. wt. = 50 g/eq).',
      'Standardized NaOH is the conventional strong-base titrant.',
    ],
    practicalNote: 'High acidity accelerates metallic pipe corrosion and requires lime or soda-ash neutralization prior to municipal distribution.',
  },
  {
    id: 'alkalinity-water',
    title: 'Alkalinity of Water',
    category: 'Water Quality Parameters',
    summary:
      'Alkalinity measures the acid-neutralizing capacity (ANC) of water, primarily governed by hydroxide (OH-), carbonate (CO3 2-), and bicarbonate (HCO3-) ions.',
    keyPoints: [
      'Phenolphthalein alkalinity (P) neutralizes all OH- and half of CO3 2- at pH ~8.3.',
      'Total alkalinity (T) uses cumulative acid volume to pH ~4.3 (methyl orange).',
      'OH- and HCO3- cannot coexist simultaneously due to OH- + HCO3- -> CO3 2- + H2O.',
      'Five P/T relationships uniquely resolve OH-, CO3 2-, and HCO3- concentrations.',
    ],
    practicalNote: 'Adequate alkalinity buffers natural waters against sudden pH drops and facilitates alum coagulation in water treatment plants.',
  },
  {
    id: 'hardness-water',
    title: 'Hardness of Water',
    category: 'Water Quality Parameters',
    summary:
      'Hardness reflects dissolved polyvalent cations, predominantly Ca2+ and Mg2+, responsible for soap curd formation and boiler scale deposition.',
    keyPoints: [
      'Temporary hardness: Ca(HCO3)2 and Mg(HCO3)2, removable by boiling.',
      'Permanent hardness: CaCl2, CaSO4, MgCl2, MgSO4, requiring chemical softening.',
      'WHO/BIS classifications: 0–60 Soft, 61–120 Moderately Hard, 121–180 Hard, >180 Very Hard (mg/L as CaCO3).',
    ],
    practicalNote: 'Boiler feed water typically requires total hardness below 1–2 mg/L as CaCO3 to prevent catastrophic scale buildup.',
  },
  {
    id: 'acid-base-titration',
    title: 'Acid-Base Titration',
    category: 'Volumetric Analysis',
    summary:
      'Quantitative analytical method in which a solution of known normality (titrant) reacts stoichiometrically with an analyte until equivalence is signalled by an indicator or pH meter.',
    keyPoints: [
      'Equivalence point: stoichiometric equality (N1V1 = N2V2).',
      'Endpoint: observable physical colour transition of indicator.',
      'Concordant readings within ±0.20 mL verify volumetric precision.',
    ],
    practicalNote: 'Slow dropwise addition near the steep region of the titration curve prevents overshooting the equivalence point.',
  },
  {
    id: 'complexometric-titration',
    title: 'Complexometric Titration',
    category: 'Volumetric Analysis',
    summary:
      'Titrimetric method based on formation of soluble, undissociated metal-ligand coordination complexes with sharp stoichiometric endpoints.',
    keyPoints: [
      'Metal ions (Lewis acids) accept electron pairs from multidentate ligands (Lewis bases).',
      'Chelate effect yields exceptionally stable 1:1 metal-EDTA complexes.',
      'Requires strict pH control via buffer solutions.',
    ],
    practicalNote: 'Continuous swirling ensures rapid dissociation of the weak [M–EBT] complex as EDTA approaches equivalence.',
  },
  {
    id: 'edta-chemistry',
    title: 'EDTA (Ethylenediaminetetraacetic Acid)',
    category: 'Reagents & Indicators',
    summary:
      'A hexadentate chelating ligand usually supplied as its water-soluble disodium salt (Na2H2Y·2H2O) with four carboxylate and two amine donor sites.',
    keyPoints: [
      'Always forms 1:1 molar complexes regardless of metal ion valency.',
      '0.01 M EDTA is equivalent to 1.00 mg CaCO3 per mL.',
      'Stability of Ca-EDTA (log Kf = 10.7) exceeds Mg-EDTA (log Kf = 8.7), so Ca2+ complexes first.',
    ],
    practicalNote: 'Store EDTA solutions in polyethylene bottles rather than soft glass to avoid leaching Ca2+ from glass walls.',
  },
  {
    id: 'indicators',
    title: 'Acid-Base & Metallochromic Indicators',
    category: 'Reagents & Indicators',
    summary:
      'Weak organic dyes whose protonated and deprotonated (or metal-bound and free) forms exhibit distinct visible absorption spectra.',
    keyPoints: [
      'Phenolphthalein: Colourless (pH < 8.2) to Pink (pH 8.2–10.0).',
      'Methyl Orange: Red (pH < 3.1) to Orange (3.1–4.4) to Yellow (pH > 4.4).',
      'Eriochrome Black T: Wine-red ([M–EBT]) to Clear Blue (free indicator) at pH 10.',
    ],
    practicalNote: 'Use only 2–3 drops of indicator; excess indicator consumes extra titrant and blurs endpoint detection.',
  },
  {
    id: 'buffers',
    title: 'Buffer Solutions',
    category: 'Reagents & Indicators',
    summary:
      'Solutions containing a weak acid/base and its conjugate salt that resist pH change upon addition of small amounts of acid or base.',
    keyPoints: [
      'NH4OH + NH4Cl buffer maintains pH 10.0 ± 0.1 during EDTA hardness titration.',
      'Prevents H+ released during Ca2+/Mg2+ chelation from dropping pH.',
      'Keeps EBT in its active blue-to-wine-red operating pH window.',
    ],
    practicalNote: 'Always prepare and cap ammonia buffer in a fume hood or well-ventilated area.',
  },
  {
    id: 'water-quality-parameters',
    title: 'Engineering Water-Quality Standards',
    category: 'Water Quality Parameters',
    summary:
      'Drinking water (BIS IS 10500) and industrial boiler standards rely on balanced pH, alkalinity, and hardness for safety and equipment longevity.',
    keyPoints: [
      'Acceptable drinking water pH: 6.5 – 8.5.',
      'BIS acceptable Total Hardness limit: 200 mg/L (permissible 600 mg/L as CaCO3).',
      'BIS acceptable Total Alkalinity limit: 200 mg/L (permissible 600 mg/L as CaCO3).',
    ],
    practicalNote: 'Always interpret single parameters alongside pH, TDS, and Langelier Saturation Index for corrosion vs. scaling balance.',
  },
  {
    id: 'lab-safety',
    title: 'Volumetric Laboratory Safety',
    category: 'Laboratory Practice',
    summary:
      'Safe handling of dilute acids, caustic alkalis, ammonia buffers, and borosilicate glassware ensures accurate results without injury.',
    keyPoints: [
      'Never pipette reagents or unknown water samples by mouth; always use a pipette filler bulb.',
      'Wear splash-proof safety goggles and a lab coat throughout titration.',
      'Remove the glass funnel from the burette immediately after filling.',
      'Rinse glassware with distilled water after completion and dispose of neutral/diluted solutions safely.',
    ],
    practicalNote: 'Report any broken glassware or chemical splash immediately to the laboratory instructor.',
  },
];

export const FORMULA_SHEET: FormulaCardItem[] = [
  {
    id: 'f-acidity',
    title: 'Acidity of Water',
    formula: 'Acidity (mg/L as CaCO3) = (V × N × 50,000) / Vs',
    variables: 'V = titrant consumed (mL), N = normality of standard base (eq/L), Vs = water sample volume (mL)',
    unit: 'mg/L as CaCO3',
    notes: '50,000 = Equivalent weight of CaCO3 (50 g/eq) × 1000 mg/g.',
  },
  {
    id: 'f-p-alk',
    title: 'Phenolphthalein Alkalinity (P)',
    formula: 'P (mg/L as CaCO3) = (VP × N × 50,000) / Vs',
    variables: 'VP = acid volume to pH 8.3 (mL), N = normality of acid, Vs = sample volume (mL)',
    unit: 'mg/L as CaCO3',
    notes: 'Measures all OH- plus half of CO3 2-.',
  },
  {
    id: 'f-t-alk',
    title: 'Total Alkalinity (T)',
    formula: 'T (mg/L as CaCO3) = (VT × N × 50,000) / Vs',
    variables: 'VT = cumulative acid volume to pH 4.3 (mL), N = normality of acid, Vs = sample volume (mL)',
    unit: 'mg/L as CaCO3',
    notes: 'VT must always be cumulative from the initial burette reading.',
  },
  {
    id: 'f-hardness-m',
    title: 'Total Hardness (EDTA Molarity Formula)',
    formula: 'Total Hardness (mg/L as CaCO3) = (V_EDTA × M_EDTA × 100,086) / Vs',
    variables: 'V_EDTA = EDTA volume (mL), M_EDTA = EDTA molarity (mol/L), Vs = sample volume (mL)',
    unit: 'mg/L as CaCO3',
    notes: 'Based on 1:1 EDTA:CaCO3 stoichiometry and CaCO3 molar mass = 100.086 g/mol.',
  },
  {
    id: 'f-hardness-n',
    title: 'Total Hardness (EDTA Normality Formula)',
    formula: 'Total Hardness (mg/L as CaCO3) = (V_EDTA × N_EDTA × 50,000) / Vs',
    variables: 'N_EDTA = 2 × M_EDTA for divalent Ca2+/Mg2+ equivalence',
    unit: 'mg/L as CaCO3',
    notes: 'Do not substitute M_EDTA directly as N_EDTA without doubling.',
  },
];

export const CHEMICAL_GLOSSARY: GlossaryItem[] = [
  { term: 'Aliquot', definition: 'A measured sub-volume of a homogeneous water sample transferred via volumetric pipette for analysis.' },
  { term: 'Chelate', definition: 'A coordination complex in which a central metal ion is bonded to two or more donor atoms of a single polydentate ligand such as EDTA.' },
  { term: 'Concordant Readings', definition: 'Two or more successive titration volumes agreeing within a narrow experimental tolerance (typically ±0.10 to ±0.20 mL).' },
  { term: 'Endpoint', definition: 'The observable physical signal (colour change or pH jump) indicating completion of a titration.' },
  { term: 'Equivalence Point', definition: 'The theoretical point at which added titrant is stoichiometrically equal to the analyte present.' },
  { term: 'Equivalent Weight', definition: 'Molar mass divided by the number of reactive H+, OH-, or valence equivalents (CaCO3 = 100.086 / 2 ≈ 50 g/eq).' },
  { term: 'Meniscus', definition: 'The curved upper surface of a liquid inside a narrow glass tube such as a burette or pipette.' },
  { term: 'Normality (N)', definition: 'Number of gram-equivalents of solute dissolved per liter of solution (eq/L).' },
  { term: 'Parallax Error', definition: 'Apparent shift in burette reading caused when the observer’s eye is not horizontally level with the liquid meniscus.' },
  { term: 'Primary Standard', definition: 'A highly pure, stable, non-hygroscopic chemical (e.g., anhydrous Na2CO3) used to prepare or standardize solutions of exact concentration.' },
  { term: 'Titrant', definition: 'The solution of known concentration dispensed from the burette during titration.' },
];
