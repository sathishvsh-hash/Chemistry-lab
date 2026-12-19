import { ExperimentId, ExperimentMetadata } from '../types/experimentTypes';

export const EXPERIMENTS_CONTENT: Record<ExperimentId, ExperimentMetadata> = {
  acidity: {
    id: 'acidity',
    number: 'Experiment 01',
    shortTitle: 'Acidity of Water',
    fullTitle:
      'Determination of acidity of the given water sample using a standard solution of sodium carbonate solution.',
    aim: 'To determine the acidity of the given water sample and express the result in mg/L as CaCO3.',
    description:
      'Determine the acidity of a water sample through acid-neutralization titration and calculate acidity in terms of CaCO3.',
    estimatedTime: '35 mins',
    objectives: [
      'Understand acidity in natural and treated water.',
      'Understand acid-neutralization titration principles.',
      'Learn the function and pH transition ranges of indicators.',
      'Understand equivalent concentration and CaCO3 equivalence.',
      'Calculate acidity accurately in mg/L as CaCO3.',
      'Interpret water-quality implications of mineral and total acidity.',
    ],
    introduction: [
      'Acidity of water is a quantitative measure of its capacity to react with and neutralize a strong base to a designated pH. In environmental and engineering chemistry, monitoring water acidity is essential for evaluating corrosion potential in pipelines, boiler feed-water suitability, and aquatic ecosystem health.',
      'Note on Standard Titrant Protocol: While the supplied syllabus title references standard sodium carbonate (Na2CO3) solution, conventional laboratory determination of water acidity (IS 3025 Part 22 / APHA Standard Methods 2310 B) uses standardized sodium hydroxide (NaOH) titrant to an endpoint near pH 8.3 (phenolphthalein) for total acidity or pH 4.3 (methyl orange) for mineral acidity. Sodium carbonate is conventionally employed as a primary standard to standardize strong acids. This virtual laboratory defaults to the scientifically validated NaOH method while providing an instructor-configurable Na2CO3 protocol option.',
    ],
    theorySections: [
      {
        heading: 'Definition and Origin of Acidity',
        body: 'Acidity is defined as the base-neutralizing capacity of water. Natural unpolluted waters typically exhibit mild acidity due to dissolved atmospheric or biogenic carbon dioxide (forming carbonic acid, H2CO3). Industrial effluents, acid mine drainage, and atmospheric acid deposition introduce strong mineral acids (H2SO4, HCl, HNO3), weak organic acids (humic, fulvic, acetic), and hydrolyzing polyvalent metal salts such as Fe3+ and Al3+.',
      },
      {
        heading: 'Mineral Acidity vs. Total Acidity',
        body: 'Mineral acidity (or methyl orange acidity) represents strong mineral acids present below pH 4.3–4.5 and is titrated with standard strong base to the methyl orange endpoint (~pH 4.3). Total acidity (or phenolphthalein acidity) includes both mineral acids and weak acids such as dissolved CO2/H2CO3 and hydrolyzable salts, determined by titrating to the phenolphthalein endpoint at pH 8.3.',
      },
      {
        heading: 'Expression as CaCO3 Equivalents',
        body: 'Because natural water may contain a mixture of acidic species rather than a single pure acid, analytical results are standardized in milligrams per liter as calcium carbonate (mg/L as CaCO3). Calcium carbonate has a molar mass of 100.086 g/mol and an equivalent weight of 50.0 g/eq (since CaCO3 reacts with two equivalents of H+ or OH-).',
      },
      {
        heading: 'Sodium Carbonate Protocol Consideration',
        body: 'Sodium carbonate (Na2CO3) is a weak dibasic base primary standard primarily used to standardize mineral acids such as HCl or H2SO4. Using Na2CO3 directly to titrate water acidity introduces carbonate-bicarbonate buffering near pH 6.3–10.3 and obscure endpoints; therefore, standard analytical methods mandate standardized NaOH unless a specific instructor-validated carbonate protocol is specified.',
      },
    ],
    reactions: [
      {
        title: 'Neutralization of Strong Mineral Acid (Conventional NaOH)',
        equation: 'HCl + NaOH → NaCl + H2O',
        explanation:
          'Strong mineral acids dissociate completely in water and react 1:1 with hydroxide ions up to the mineral acidity equivalence zone (~pH 4.3–7.0).',
      },
      {
        title: 'Neutralization of Dissolved Carbonic Acid',
        equation: 'H2CO3 + 2NaOH → Na2CO3 + 2H2O   (or step to pH 8.3: H2CO3 + NaOH → NaHCO3 + H2O)',
        explanation:
          'At the phenolphthalein endpoint (pH 8.3), dissolved carbonic acid is converted quantitatively to bicarbonate ion (HCO3-). Actual water samples contain multiple interacting species.',
      },
      {
        title: 'Hydrolysis of Metal Salts Contributing to Acidity',
        equation: '[Fe(H2O)6]3+ + 3OH- → Fe(OH)3↓ + 6H2O',
        explanation:
          'Dissolved ferric or aluminum ions hydrolyze and consume hydroxide base during titration, contributing to total acidity.',
      },
    ],
    apparatus: [
      { id: 'burette', name: 'Burette', capacityOrSpec: '50.00 mL Borosilicate Glass', role: 'Dispenses measured volumes of standard titrant accurately to 0.05 mL.' },
      { id: 'stand', name: 'Burette Stand & Clamp', capacityOrSpec: 'Cast Iron Base + Dual Clamp', role: 'Holds the burette vertically for parallax-free meniscus reading.' },
      { id: 'pipette', name: 'Volumetric Pipette', capacityOrSpec: '20 mL / 25 mL Class A', role: 'Transfers an exact aliquot of water sample into the conical flask.' },
      { id: 'pipette_filler', name: 'Pipette Filler Bulb', capacityOrSpec: '3-Valve Rubber Bulb', role: 'Safely draws water sample into the pipette without mouth pipetting.' },
      { id: 'conical_flask', name: 'Conical Flask (Erlenmeyer)', capacityOrSpec: '250 mL Borosilicate', role: 'Reaction vessel designed for vigorous swirling without splashing.' },
      { id: 'beaker', name: 'Glass Beaker', capacityOrSpec: '100 mL / 250 mL', role: 'Holds working water sample and titrant stock during rinsing/transfer.' },
      { id: 'funnel', name: 'Glass Funnel', capacityOrSpec: 'Short-Stem 50 mm', role: 'Assists safe filling of the burette without spillage.' },
      { id: 'wash_bottle', name: 'Distilled Water Wash Bottle', capacityOrSpec: '500 mL LDPE', role: 'Provides CO2-free distilled water for rinsing glassware and flask walls.' },
      { id: 'indicator_bottle', name: 'Indicator Dropper Bottle', capacityOrSpec: 'Phenolphthalein / Methyl Orange', role: 'Delivers 2–3 drops of acid-base indicator.' },
      { id: 'titrant_bottle', name: 'Standard Titrant Reagent Bottle', capacityOrSpec: 'Standard NaOH (or Configured)', role: 'Stores standardized alkaline titrant protected from atmospheric CO2.' },
    ],
    procedure: [
      'Verify the active protocol mode in the simulation panel (Conventional Standardized NaOH is selected by default; Instructor Na2CO3 mode requires protocol configuration).',
      'Rinse the burette with distilled water and then with a small quantity of the standard titrant. Clamp it vertically on the burette stand.',
      'Fill the burette with standard titrant using a funnel, remove air bubbles from the nozzle, and record the initial burette reading (0.00 mL or chosen start).',
      'Using a pipette and pipette filler, transfer a measured volume (Vs, e.g., 20 mL or 25 mL) of the given water sample into a clean 250 mL conical flask.',
      'Add 2–3 drops of phenolphthalein indicator (for total acidity to pH 8.3) or methyl orange (for mineral acidity if initial pH < 4.3).',
      'Titrate against the standard titrant with continuous gentle swirling of the conical flask.',
      'Near the endpoint, add titrant dropwise until a faint permanent pink colour persists for 30 seconds (phenolphthalein) or yellow appears (methyl orange).',
      'Record the final burette reading and compute the titrant volume consumed (V = Final - Initial).',
      'Repeat the titration to obtain at least two concordant readings (within ±0.20 mL) and calculate acidity in mg/L as CaCO3.',
    ],
    vivaQuestions: [
      { id: 'ac-1', category: 'Basic', question: 'What is meant by the acidity of water?', answer: 'Acidity of water is its quantitative capacity to neutralize a strong base (such as NaOH) to a designated pH endpoint.' },
      { id: 'ac-2', category: 'Basic', question: 'Name the common chemical species responsible for acidity in natural water.', answer: 'Dissolved carbon dioxide (H2CO3), strong mineral acids (H2SO4, HCl), weak organic acids, and hydrolyzable metal salts (Fe3+, Al3+).' },
      { id: 'ac-3', category: 'Basic', question: 'Why is acidity expressed in mg/L as CaCO3?', answer: 'Because water contains a mixture of acids rather than a single species, expressing acidity in CaCO3 equivalents (eq. wt. = 50 g/eq) gives a standardized basis for comparison.' },
      { id: 'ac-4', category: 'Intermediate', question: 'Distinguish between mineral acidity and total (phenolphthalein) acidity.', answer: 'Mineral acidity is due to strong mineral acids and is measured at the methyl orange endpoint (~pH 4.3). Total acidity includes both mineral acids and weak acids like dissolved CO2, measured at the phenolphthalein endpoint (~pH 8.3).' },
      { id: 'ac-5', category: 'Intermediate', question: 'Why is standard NaOH preferred over Na2CO3 for determining water acidity?', answer: 'NaOH is a strong monoacidic base giving a sharp endpoint at pH 8.3. Na2CO3 is a weak dibasic primary standard that creates carbonate buffering and is normally used to standardize acids, not titrate weak carbonic acid.' },
      { id: 'ac-6', category: 'Intermediate', question: 'At what pH does phenolphthalein change colour during an acidity titration?', answer: 'Phenolphthalein transitions from colourless to faint pink in the pH range 8.2–10.0, with pH 8.3 serving as the standard total acidity endpoint.' },
      { id: 'ac-7', category: 'Calculation', question: 'What is the equivalent weight of CaCO3 used in water analysis?', answer: '50 g/eq (half of its molar mass 100.086 g/mol, since Ca2+ has a valency of 2).' },
      { id: 'ac-8', category: 'Calculation', question: 'If 25 mL of water sample requires 12.5 mL of 0.02 N NaOH, calculate total acidity.', answer: 'Acidity = (12.5 × 0.02 × 50,000) / 25 = 500 mg/L as CaCO3.' },
      { id: 'ac-9', category: 'Calculation', question: 'Why does the formula multiply by 50,000 instead of 50?', answer: 'The equivalent weight of CaCO3 is 50 g/eq = 50,000 mg/eq. Converting sample volume from mL to L (×1000) and normality to mg/L cancels out to give the factor 50,000.' },
      { id: 'ac-10', category: 'Instrument', question: 'Why must the funnel be removed from the top of the burette before starting titration?', answer: 'Any residual droplets clinging to the funnel stem may fall into the burette during titration, causing false volume readings.' },
      { id: 'ac-11', category: 'Instrument', question: 'Which meniscus should be read for a clear colourless NaOH solution in a burette?', answer: 'The lower meniscus should be read at eye level to eliminate parallax error.' },
      { id: 'ac-12', category: 'Experimental Error', question: 'Why should standardized NaOH solution be protected from atmospheric exposure?', answer: 'NaOH absorbs atmospheric CO2 to form Na2CO3, decreasing its effective hydroxide normality and introducing carbonate error.' },
      { id: 'ac-13', category: 'Experimental Error', question: 'Why should excessive vigorous shaking be avoided when determining CO2 acidity?', answer: 'Vigorous agitation can cause dissolved CO2 gas to escape to the atmosphere, resulting in artificially low total acidity readings.' },
      { id: 'ac-14', category: 'Application', question: 'Why is acidity control important in boiler feed water and pipelines?', answer: 'Acidic water accelerates electrochemical corrosion of iron pipes, boiler tubes, and concrete structures, and leaches toxic heavy metals.' },
      { id: 'ac-15', category: 'Application', question: 'Can a water sample have both mineral acidity and CO2 acidity simultaneously?', answer: 'Yes. If initial sample pH is below 4.3, both strong mineral acids and dissolved CO2 contribute; mineral acidity is measured to pH 4.3 and total acidity to pH 8.3.' },
    ],
  },

  alkalinity: {
    id: 'alkalinity',
    number: 'Experiment 02',
    shortTitle: 'Alkalinity of Water',
    fullTitle: 'Determination of Type and Amount of Alkalinity in the Given Water Sample.',
    aim: 'To determine the types and amounts of alkalinity (OH-, CO3 2-, and HCO3-) present in the given water sample using standard acid titration.',
    description:
      'Determine hydroxide, carbonate, and bicarbonate alkalinity using standard acid titration and dual indicators.',
    estimatedTime: '40 mins',
    objectives: [
      'Understand the chemical basis of water alkalinity.',
      'Differentiate hydroxide (OH-), carbonate (CO3 2-), and bicarbonate (HCO3-) ions.',
      'Master dual-indicator titration using phenolphthalein (P) and methyl orange (T).',
      'Distinguish incremental volume from cumulative total acid volume.',
      'Apply the five P and T mathematical cases to quantify individual alkaline species.',
    ],
    introduction: [
      'Alkalinity of water is a measure of its acid-neutralizing capacity (ANC). It represents the sum of all titratable bases present in the water sample, primarily hydroxide ions (OH-), carbonate ions (CO3 2-), and bicarbonate ions (HCO3-).',
      'Because hydroxide and bicarbonate ions react together in solution to form carbonate ions (OH- + HCO3- → CO3 2- + H2O), hydroxide and bicarbonate alkalinities cannot coexist in significant amounts at equilibrium. Dual-endpoint acid titration using phenolphthalein and methyl orange indicators separates these species cleanly.',
    ],
    theorySections: [
      {
        heading: 'Principal Contributors to Alkalinity',
        body: 'In natural and treated waters, alkalinity arises chiefly from: (1) Hydroxide ions (OH-) from caustic dosing or lime softening, (2) Carbonate ions (CO3 2-) from mineral dissolution and softening reactions, and (3) Bicarbonate ions (HCO3-) from weathering of limestone/dolomite rocks in the presence of dissolved CO2.',
      },
      {
        heading: 'Two-Stage Neutralization & Endpoints',
        body: 'Phenolphthalein indicator changes from pink to colourless at pH ~8.3. At this point, all OH- is neutralized to H2O and all CO3 2- is half-neutralized to HCO3-. Adding methyl orange indicator next (which changes from yellow to salmon-orange/red at pH ~4.3) measures the remaining neutralization of all HCO3- (both original and formed from CO3 2-) to carbonic acid (H2CO3).',
      },
      {
        heading: 'Cumulative Volume vs. Incremental Volume',
        body: 'When continuing the titration on the same flask after adding methyl orange, the total alkalinity volume (VT) is the cumulative volume of standard acid consumed from the initial burette reading (0.00 or initial start) all the way to the methyl orange endpoint—NOT merely the incremental volume added between P and T.',
      },
      {
        heading: 'Scope & Assumptions of P/T Analysis',
        body: 'The conventional P and T relationship assumes the carbonate alkalinity system (OH-, CO3 2-, HCO3-) without significant interference from borates, silicates, phosphates, or organic weak bases. Invalid readings where P > T violate stoichiometry and must be rejected.',
      },
    ],
    reactions: [
      {
        title: 'Step 1: Neutralization of Hydroxide Ion (Completed before P endpoint)',
        equation: 'OH- + H+ → H2O',
        explanation: 'Strong base hydroxide ions react completely with standard acid before pH reaches 8.3.',
      },
      {
        title: 'Step 2: First-Stage Carbonate Neutralization (Completed at P endpoint, pH ~8.3)',
        equation: 'CO3 2- + H+ → HCO3-',
        explanation: 'Half of the carbonate equivalent is neutralized to bicarbonate at the phenolphthalein endpoint.',
      },
      {
        title: 'Step 3: Bicarbonate Neutralization (Completed at T endpoint, pH ~4.3)',
        equation: 'HCO3- + H+ → H2CO3   (H2CO3 ⇌ CO2 + H2O)',
        explanation: 'At the methyl orange endpoint, both original bicarbonate and the bicarbonate produced from carbonate are converted to carbonic acid.',
      },
    ],
    apparatus: [
      { id: 'burette', name: 'Burette', capacityOrSpec: '50.00 mL Borosilicate', role: 'Contains standard H2SO4 or HCl titrant.' },
      { id: 'stand', name: 'Burette Stand & Clamp', capacityOrSpec: 'Metal Retort Stand', role: 'Supports burette vertically during dual-stage titration.' },
      { id: 'pipette', name: 'Volumetric Pipette', capacityOrSpec: '20 mL / 25 mL', role: 'Measures exact volume of alkaline water sample.' },
      { id: 'conical_flask', name: 'Conical Flask', capacityOrSpec: '250 mL White-Base Viewing', role: 'Allows clear detection of pink-to-colourless and yellow-to-orange transitions.' },
      { id: 'phenolphthalein', name: 'Phenolphthalein Indicator', capacityOrSpec: '0.5% Alcoholic Dropper', role: 'Detects the first endpoint at pH ~8.3 (P reading).' },
      { id: 'methyl_orange', name: 'Methyl Orange Indicator', capacityOrSpec: '0.1% Aqueous Dropper', role: 'Detects the total alkalinity endpoint at pH ~4.3 (T reading).' },
      { id: 'titrant_bottle', name: 'Standard Acid Bottle', capacityOrSpec: '0.02 N H2SO4 / HCl', role: 'Supplies standardized strong acid titrant.' },
      { id: 'sample_bottle', name: 'Water Sample Bottle', capacityOrSpec: 'Closed Polypropylene/Glass', role: 'Preserves water sample from atmospheric CO2 absorption.' },
    ],
    procedure: [
      'Rinse and fill the burette with standard acid (e.g., 0.02 N H2SO4 or HCl) and record the initial burette reading.',
      'Pipette a measured volume (Vs, e.g., 20 mL or 25 mL) of water sample into a clean conical flask.',
      'Part A (Phenolphthalein Alkalinity): Add 2–3 drops of phenolphthalein indicator.',
      'If the solution stays colourless (pH < 8.3), record P volume = 0.00 mL immediately and proceed to Part B.',
      'If the solution turns pink, titrate against standard acid with gentle swirling until the pink colour just disappears. Record the burette reading as P reading (VP = P reading − Initial).',
      'Part B (Total Alkalinity): To the same flask, add 2–3 drops of methyl orange indicator; the solution turns yellow.',
      'Continue titrating with standard acid without resetting the burette until the yellow colour changes to salmon orange-red (pH ~4.3).',
      'Record the cumulative burette reading as Total reading (VT = Total reading − Initial).',
      'Calculate P and T alkalinities in mg/L as CaCO3 and identify the alkaline species using the 5-case P/T table.',
    ],
    vivaQuestions: [
      { id: 'alk-1', category: 'Basic', question: 'Define alkalinity of water.', answer: 'Alkalinity is the quantitative capacity of water to neutralize strong acids, mainly contributed by OH-, CO3 2-, and HCO3- ions.' },
      { id: 'alk-2', category: 'Basic', question: 'Why can OH- and HCO3- not coexist together in water?', answer: 'Because they react chemically to form carbonate ions and water: OH- + HCO3- → CO3 2- + H2O.' },
      { id: 'alk-3', category: 'Basic', question: 'What colour does phenolphthalein give in an alkaline sample with pH > 8.3?', answer: 'Pink to magenta colour; it becomes colourless below pH 8.2.' },
      { id: 'alk-4', category: 'Intermediate', question: 'What chemical species are neutralized up to the phenolphthalein endpoint (P)?', answer: 'All hydroxide ions (OH-) are completely neutralized, and all carbonate ions (CO3 2-) are half-neutralized to bicarbonate (HCO3-).' },
      { id: 'alk-5', category: 'Intermediate', question: 'What does P = 0 signify in water alkalinity analysis?', answer: 'It indicates that both OH- and CO3 2- are absent, and the total alkalinity T is entirely due to bicarbonate (HCO3-) ions.' },
      { id: 'alk-6', category: 'Intermediate', question: 'If P = T/2, which alkaline species is present?', answer: 'Only carbonate (CO3 2-) alkalinity is present, equal in magnitude to T.' },
      { id: 'alk-7', category: 'Calculation', question: 'Given P = 60 mg/L and T = 100 mg/L as CaCO3, find OH-, CO3 2-, and HCO3-.', answer: 'Here P > T/2 (60 > 50). Thus OH- = 2P − T = 20 mg/L, CO3 2- = 2(T − P) = 80 mg/L, and HCO3- = 0 mg/L as CaCO3.' },
      { id: 'alk-8', category: 'Calculation', question: 'Given VP = 4.0 mL and cumulative VT = 14.0 mL for 25 mL sample with 0.02 N acid, calculate P and T.', answer: 'P = (4.0 × 0.02 × 50,000)/25 = 160 mg/L; T = (14.0 × 0.02 × 50,000)/25 = 560 mg/L as CaCO3.' },
      { id: 'alk-9', category: 'Calculation', question: 'Why must cumulative volume VT be used rather than incremental volume (VT − VP) for Total Alkalinity?', answer: 'Total alkalinity represents the sum of all alkaline species neutralized from the beginning of titration to pH 4.3, which corresponds to the cumulative acid consumed.' },
      { id: 'alk-10', category: 'Instrument', question: 'Why is a white porcelain tile or white background placed beneath the conical flask?', answer: 'To sharply detect the subtle disappearance of faint pink and the yellow-to-salmon-orange colour transition at the methyl orange endpoint.' },
      { id: 'alk-11', category: 'Instrument', question: 'Which indicator changes colour at pH 3.1–4.4?', answer: 'Methyl orange (yellow above pH 4.4, orange-red below pH 3.1).' },
      { id: 'alk-12', category: 'Experimental Error', question: 'What happens if a student records P > T?', answer: 'It is physically impossible in a cumulative titration because every drop consumed before P is part of T; it indicates a reading error or non-cumulative volume mistake.' },
      { id: 'alk-13', category: 'Experimental Error', question: 'Why should an alkaline water sample not be left open to air for long before titration?', answer: 'Atmospheric CO2 dissolves into high-pH samples, converting OH- into CO3 2- and CO3 2- into HCO3-, altering the P/T ratio.' },
      { id: 'alk-14', category: 'Application', question: 'Why is alkalinity monitoring critical in high-pressure steam boilers?', answer: 'High hydroxide alkalinity causes caustic embrittlement of boiler steel, while carbonate decomposes at high temperature to release corrosive CO2 in steam lines.' },
      { id: 'alk-15', category: 'Application', question: 'How does alkalinity affect water coagulation with alum?', answer: 'Alum consumes natural alkalinity to form Al(OH)3 floc; insufficient alkalinity prevents proper coagulation and drops treated water pH.' },
    ],
  },

  hardness: {
    id: 'hardness',
    number: 'Experiment 03',
    shortTitle: 'Hardness of Water (EDTA)',
    fullTitle: 'Determination of Total Hardness of Water by EDTA Complexometric Method.',
    aim: 'To estimate the total hardness of the given water sample through complexometric titration using standard EDTA solution and Eriochrome Black T indicator.',
    description:
      'Estimate total hardness through complexometric titration using EDTA and Eriochrome Black T indicator.',
    estimatedTime: '35 mins',
    objectives: [
      'Understand total, temporary (carbonate), and permanent (non-carbonate) water hardness.',
      'Learn complexometric titration and hexadentate chelation by EDTA.',
      'Understand why NH4OH–NH4Cl buffer (pH ~10) is mandatory.',
      'Observe and explain the wine-red to clear blue Eriochrome Black T endpoint.',
      'Calculate total hardness accurately in mg/L as CaCO3 using molarity or normality.',
    ],
    introduction: [
      'Water hardness is the soap-consuming and scale-forming property of water caused primarily by dissolved divalent metal cations, chiefly calcium (Ca2+) and magnesium (Mg2+), with minor contributions from Fe2+, Mn2+, and Sr2+.',
      'The ethylenediaminetetraacetic acid (EDTA) complexometric method is the universal standard analytical technique for determining water hardness because EDTA forms highly stable, water-soluble 1:1 chelate complexes with Ca2+ and Mg2+ ions at pH 10.',
    ],
    theorySections: [
      {
        heading: 'Temporary vs. Permanent Hardness',
        body: 'Temporary (carbonate) hardness is caused by bicarbonates of calcium and magnesium [Ca(HCO3)2, Mg(HCO3)2] and can be removed by boiling, which precipitates insoluble CaCO3 and Mg(OH)2. Permanent (non-carbonate) hardness is caused by chlorides, sulfates, and nitrates (CaCl2, MgSO4) and requires chemical softening (lime-soda, zeolite, or ion exchange). Total Hardness = Temporary + Permanent Hardness.',
      },
      {
        heading: 'Role of EDTA as a Hexadentate Chelating Agent',
        body: 'Usually employed as its disodium salt (Na2H2EDTA·2H2O), EDTA donates six electron pairs (two nitrogen atoms and four carboxylate oxygen atoms) to wrap around a single Ca2+ or Mg2+ ion in a strict 1:1 molar stoichiometry, forming stable five-membered chelate rings.',
      },
      {
        heading: 'Why pH 10 Ammonia–Ammonium Chloride Buffer is Essential',
        body: 'Complexation of Ca2+ and Mg2+ with EDTA releases H+ ions, which would lower the pH, destabilize the metal-EDTA complex, and alter the colour of the Eriochrome Black T indicator. The NH4OH/NH4Cl buffer maintains pH at 10.0 ± 0.1, ensuring quantitative complexation and a sharp blue free-indicator form at the endpoint.',
      },
      {
        heading: 'Molarity vs. Normality in EDTA Calculations',
        body: 'Because EDTA reacts 1:1 on a molar basis with Ca2+ or Mg2+, 1 mole of EDTA corresponds to 1 mole of CaCO3 (100.086 g/mol = 100,086 mg/mol), which equals 2 equivalents of CaCO3 (50.0 g/eq). Thus, 1.00 mL of 0.01 M EDTA is equivalent to 1.00 mg of CaCO3. Do not confuse EDTA molarity with normality without applying N = 2M for hardness.',
      },
    ],
    reactions: [
      {
        title: 'Step 1: Indicator Complex Formation (Wine-Red Solution at pH 10)',
        equation: 'M2+ + EBT(blue) → [M–EBT](wine-red)   (where M2+ = Ca2+, Mg2+)',
        explanation:
          'Eriochrome Black T forms a weak wine-red complex with free Mg2+/Ca2+ ions prior to EDTA addition.',
      },
      {
        title: 'Step 2: EDTA Complexation of Free Metal Ions',
        equation: 'Ca2+ + H2Y2- → [CaY]2- + 2H+   |   Mg2+ + H2Y2- → [MgY]2- + 2H+',
        explanation:
          'Added EDTA preferentially binds free Ca2+ first (higher stability constant) and then free Mg2+ in 1:1 molar ratio.',
      },
      {
        title: 'Step 3: Endpoint Displacement (Wine-Red → Clear Blue)',
        equation: '[Mg–EBT](wine-red) + H2Y2- → [MgY]2- + EBT(clear blue) + 2H+',
        explanation:
          'At the equivalence point, the last trace of Mg2+ is stripped from [Mg–EBT] by EDTA because [Mg–EDTA] is much more stable than [Mg–EBT], liberating free blue EBT indicator.',
      },
    ],
    apparatus: [
      { id: 'burette', name: 'Burette', capacityOrSpec: '50.00 mL Borosilicate', role: 'Dispenses standard 0.01 M EDTA titrant.' },
      { id: 'stand', name: 'Burette Stand & Clamp', capacityOrSpec: 'Retort Stand', role: 'Supports the burette securely.' },
      { id: 'pipette', name: 'Volumetric Pipette', capacityOrSpec: '20 mL / 25 mL / 50 mL', role: 'Measures exact volume of hard water sample.' },
      { id: 'pipette_filler', name: 'Pipette Filler', capacityOrSpec: 'Rubber Bulb', role: 'Safe suction control for pipetting water samples.' },
      { id: 'conical_flask', name: 'Conical Flask', capacityOrSpec: '250 mL', role: 'Holds buffered water sample and EBT indicator during swirling.' },
      { id: 'cylinder', name: 'Measuring Cylinder', capacityOrSpec: '10 mL Graduated', role: 'Measures 2–5 mL of pH 10 NH4OH–NH4Cl buffer.' },
      { id: 'edta_bottle', name: 'Standard EDTA Bottle', capacityOrSpec: '0.01 M Na2EDTA Reagent', role: 'Stores standardized disodium EDTA titrant.' },
      { id: 'buffer_bottle', name: 'Buffer Solution Bottle', capacityOrSpec: 'NH4OH + NH4Cl (pH 10)', role: 'Maintains alkaline pH ~10 during titration.' },
      { id: 'ebt_bottle', name: 'EBT Indicator Bottle', capacityOrSpec: 'Eriochrome Black T', role: 'Produces wine-red metal complex and clear blue endpoint.' },
      { id: 'sample_bottle', name: 'Water Sample Bottle', capacityOrSpec: 'Test Water Sample', role: 'Contains dissolved Ca2+ and Mg2+ hardness ions.' },
    ],
    procedure: [
      'Rinse and fill the burette with standard EDTA solution (typically 0.01 M). Note the initial burette reading.',
      'Pipette a known volume (Vs, e.g., 20 mL or 25 mL) of the given water sample into a clean 250 mL conical flask.',
      'Add 2–5 mL of NH4OH–NH4Cl buffer solution (pH ~10) using a measuring cylinder.',
      'Add 2–3 drops of Eriochrome Black T (EBT) indicator. The solution turns wine-red due to formation of the [M–EBT] complex.',
      'Titrate slowly with standard EDTA solution while swirling the conical flask continuously.',
      'Observe the colour gradually shifting from wine-red toward purple-violet as the endpoint approaches.',
      'Add EDTA dropwise near the endpoint until the last reddish tinge vanishes and a clear sky-blue colour appears.',
      'Record the final burette reading and compute EDTA consumed (V_EDTA = Final − Initial).',
      'Repeat until concordant readings are obtained and calculate Total Hardness in mg/L as CaCO3.',
    ],
    vivaQuestions: [
      { id: 'hd-1', category: 'Basic', question: 'What is water hardness and which ions primarily cause it?', answer: 'Water hardness is its soap-consuming capacity caused mainly by dissolved Ca2+ and Mg2+ ions.' },
      { id: 'hd-2', category: 'Basic', question: 'Differentiate temporary and permanent hardness.', answer: 'Temporary hardness is caused by bicarbonates of Ca and Mg and is removed by boiling; permanent hardness is caused by chlorides and sulfates and cannot be removed by boiling.' },
      { id: 'hd-3', category: 'Basic', question: 'Expand EDTA and state its chemical role in hardness estimation.', answer: 'Ethylenediaminetetraacetic acid; it acts as a hexadentate chelating ligand forming stable 1:1 complexes with Ca2+ and Mg2+.' },
      { id: 'hd-4', category: 'Intermediate', question: 'Why is NH4OH–NH4Cl buffer added before titrating with EDTA?', answer: 'To maintain pH at ~10.0 so that EDTA complexation is quantitative, H+ ions released during titration do not drop the pH, and EBT exhibits a sharp wine-red to blue colour change.' },
      { id: 'hd-5', category: 'Intermediate', question: 'Why does the solution turn wine-red when EBT is added to hard water?', answer: 'EBT reacts with free Mg2+/Ca2+ ions at pH 10 to form a wine-red [M–EBT] complex.' },
      { id: 'hd-6', category: 'Intermediate', question: 'What causes the clear blue colour at the endpoint?', answer: 'When EDTA complexes all metal ions, it displaces EBT from [Mg–EBT], releasing free EBT indicator which is clear blue at pH 10.' },
      { id: 'hd-7', category: 'Calculation', question: 'What is 1 mL of 0.01 M EDTA equivalent to in mg of CaCO3?', answer: '1.00 mg of CaCO3 (1 mL × 0.01 mmol/mL × 100.086 mg/mmol ≈ 1.00 mg CaCO3).' },
      { id: 'hd-8', category: 'Calculation', question: 'If 25 mL of water sample consumes 18.5 mL of 0.01 M EDTA, calculate total hardness.', answer: 'Total Hardness = (18.5 × 0.01 × 100,086) / 25 = 740.64 mg/L as CaCO3.' },
      { id: 'hd-9', category: 'Calculation', question: 'Why must EDTA molarity (M) not be plugged directly into a normality formula without doubling?', answer: 'Because 1 mole of EDTA reacts with 1 mole of Ca2+ (which has 2 equivalents per mole), so N_EDTA = 2 × M_EDTA in hardness stoichiometry.' },
      { id: 'hd-10', category: 'Instrument', question: 'Why is a measuring cylinder used for buffer instead of a volumetric pipette?', answer: 'The buffer is added in excess solely to hold pH around 10 and does not enter the stoichiometric calculation, so approximate volume (2–5 mL) suffices.' },
      { id: 'hd-11', category: 'Instrument', question: 'How should the burette tip be prepared before recording initial reading?', answer: 'Ensure the burette stopcock nozzle is completely filled with EDTA solution with zero trapped air bubbles.' },
      { id: 'hd-12', category: 'Experimental Error', question: 'What happens if the student forgets to add the pH 10 buffer?', answer: 'The pH drops as H+ is liberated, EBT fails to give a clear wine-red to blue endpoint, and EDTA complexes incompletely.' },
      { id: 'hd-13', category: 'Experimental Error', question: 'Why does the colour change sluggishly if water contains only Ca2+ and no Mg2+?', answer: 'Ca–EBT is less stable than Mg–EBT, so a trace amount of Mg-EDTA is often added to commercial buffer/EDTA to ensure a sharp Mg–EBT endpoint.' },
      { id: 'hd-14', category: 'Application', question: 'Why is hard water undesirable in industrial boilers?', answer: 'Hardness salts precipitate as insulating CaCO3/Mg(OH)2 scale and sludge on heat-transfer tubes, lowering efficiency and risking boiler overheating or explosion.' },
      { id: 'hd-15', category: 'Application', question: 'How is water classified based on total hardness in mg/L as CaCO3?', answer: '0–60: Soft; 61–120: Moderately Hard; 121–180: Hard; >180 mg/L: Very Hard.' },
    ],
  },
};
