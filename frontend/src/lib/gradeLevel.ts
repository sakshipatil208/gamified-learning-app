export type GradeTier = 'FOUNDATION' | 'EARLY' | 'PRIMARY' | 'MIDDLE' | 'SECONDARY';

export interface TierMeta {
  id: GradeTier;
  label: string;
  grades: string;
  badgeColor: string;
}

export const TIER_META: Record<GradeTier, TierMeta> = {
  FOUNDATION: { id: 'FOUNDATION', label: 'Little Stars', grades: 'Nursery–UKG', badgeColor: 'bg-pink-400/25 text-pink-100 border-pink-300/40' },
  EARLY: { id: 'EARLY', label: 'Young Builders', grades: 'Class 1–2', badgeColor: 'bg-amber-400/25 text-amber-100 border-amber-300/40' },
  PRIMARY: { id: 'PRIMARY', label: 'Junior Explorers', grades: 'Class 3–5', badgeColor: 'bg-emerald-400/25 text-emerald-100 border-emerald-300/40' },
  MIDDLE: { id: 'MIDDLE', label: 'Science Rangers', grades: 'Class 6–8', badgeColor: 'bg-sky-400/25 text-sky-100 border-sky-300/40' },
  SECONDARY: { id: 'SECONDARY', label: 'Board Champions', grades: 'Class 9–10', badgeColor: 'bg-fuchsia-400/25 text-fuchsia-100 border-fuchsia-300/40' },
};

export function detectGradeTier(className?: string, classStage?: string): GradeTier {
  const s = (classStage || '').toUpperCase();
  if (s.includes('NURSERY')) return 'FOUNDATION';
  if (s.includes('PRIMARY_1_2')) return 'EARLY';
  if (s.includes('PRIMARY_3_5')) return 'PRIMARY';
  if (s.includes('MIDDLE')) return 'MIDDLE';
  if (s.includes('SECONDARY')) return 'SECONDARY';

  const n = (className || '').toLowerCase();
  if (n.includes('nursery') || n.includes('lkg') || n.includes('ukg')) return 'FOUNDATION';
  const match = n.match(/\d+/);
  const grade = match ? parseInt(match[0], 10) : 5;
  if (grade <= 2) return 'EARLY';
  if (grade <= 5) return 'PRIMARY';
  if (grade <= 8) return 'MIDDLE';
  return 'SECONDARY';
}

export function generateMathQuestion(tier: GradeTier): { prompt: string; ans: number; opts: number[] } {
  let prompt = '';
  let ans = 0;

  if (tier === 'FOUNDATION') {
    const a = Math.floor(Math.random() * 5) + 1;
    const b = Math.floor(Math.random() * 4) + 1;
    ans = a + b;
    prompt = `${a} + ${b} = ?`;
  } else if (tier === 'EARLY') {
    const add = Math.random() > 0.4;
    if (add) {
      const a = Math.floor(Math.random() * 12) + 3;
      const b = Math.floor(Math.random() * 8) + 2;
      ans = a + b; prompt = `${a} + ${b} = ?`;
    } else {
      const a = Math.floor(Math.random() * 10) + 8;
      const b = Math.floor(Math.random() * 7) + 1;
      ans = a - b; prompt = `${a} − ${b} = ?`;
    }
  } else if (tier === 'PRIMARY') {
    const a = Math.floor(Math.random() * 9) + 3;
    const b = Math.floor(Math.random() * 8) + 2;
    if (Math.random() > 0.4) { ans = a * b; prompt = `${a} × ${b} = ?`; }
    else { ans = a * 10 + b; prompt = `${a * 10} + ${b} = ?`; }
  } else if (tier === 'MIDDLE') {
    const pick = Math.random();
    if (pick < 0.35) {
      const a = Math.floor(Math.random() * 9) + 4;
      ans = a * a; prompt = `${a}² = ?`;
    } else if (pick < 0.7) {
      const a = Math.floor(Math.random() * 12) - 8;
      const b = Math.floor(Math.random() * 10) + 2;
      ans = a + b; prompt = `(${a}) + ${b} = ?`;
    } else {
      const a = Math.floor(Math.random() * 12) + 6;
      const b = Math.floor(Math.random() * 8) + 3;
      ans = a * b; prompt = `${a} × ${b} = ?`;
    }
  } else {
    // SECONDARY (Class 9–10): quick algebra, roots, and powers
    const pick = Math.random();
    if (pick < 0.4) {
      const x = Math.floor(Math.random() * 6) + 2;
      const m = Math.floor(Math.random() * 4) + 2;
      const c = Math.floor(Math.random() * 7) + 1;
      ans = m * x + c;
      prompt = `If x=${x}, ${m}x + ${c} = ?`;
    } else if (pick < 0.75) {
      const n = Math.floor(Math.random() * 10) + 4;
      ans = n;
      prompt = `√${n * n} = ?`;
    } else {
      const x = Math.floor(Math.random() * 6) + 2;
      ans = 2 * x * x;
      prompt = `If x=${x}, 2x² = ?`;
    }
  }

  const opts = new Set<number>([ans]);
  while (opts.size < 4) opts.add(ans + Math.floor(Math.random() * 11) - 5 || ans + 2);
  return { prompt, ans, opts: Array.from(opts).sort(() => Math.random() - 0.5) };
}

export const SCRAMBLE_BY_TIER: Record<GradeTier, { word: string; hint: string }[]> = {
  FOUNDATION: [
    { word: 'CAT', hint: 'A cute pet that says meow' },
    { word: 'SUN', hint: 'Bright yellow star in the daytime sky' },
    { word: 'DOG', hint: 'Friendly pet that barks' },
    { word: 'CUP', hint: 'You drink milk from this' },
  ],
  EARLY: [
    { word: 'APPLE', hint: 'Red crunchy fruit starting with A' },
    { word: 'WATER', hint: 'We drink this to stay healthy' },
    { word: 'CLOUD', hint: 'Fluffy white shape floating in the sky' },
    { word: 'PLANT', hint: 'Green living thing that grows in soil' },
  ],
  PRIMARY: [
    { word: 'FRACTION', hint: 'Equal part of a whole like 3/4' },
    { word: 'PLANET', hint: 'Orbits a star in our solar system' },
    { word: 'OXYGEN', hint: 'Gas plants release during photosynthesis' },
    { word: 'GRAVITY', hint: 'Force that pulls objects toward Earth' },
  ],
  MIDDLE: [
    { word: 'ALGORITHM', hint: 'Step-by-step instructions to solve a problem' },
    { word: 'CHLOROPHYLL', hint: 'Green pigment found in plant leaves' },
    { word: 'PRESSURE', hint: 'Force divided by area (P = F / A)' },
    { word: 'MOLECULE', hint: 'Two or more atoms bonded together' },
  ],
  SECONDARY: [
    { word: 'DISCRIMINANT', hint: 'b² − 4ac for a quadratic equation' },
    { word: 'RESISTANCE', hint: 'Opposition to electric current (Ohms)' },
    { word: 'CHROMOSOME', hint: 'DNA structure inside a cell nucleus' },
    { word: 'TRIGONOMETRY', hint: 'Study of triangles, sine, cosine & tangent' },
  ],
};

export const MYSTERY_BY_TIER: Record<GradeTier, { title: string; clue: string; opts: string[]; ans: string; hint: string }[]> = {
  FOUNDATION: [
    { title: 'Case #1: Count the Stars', clue: 'You see 2 stars ⭐ and 1 more star appears. How many stars now?', opts: ['2', '3', '4', '1'], ans: '3', hint: 'Count 2, then 1 more!' },
    { title: 'Case #2: Shape Clue', clue: 'Which shape is round like a ball with zero corners?', opts: ['Circle', 'Square', 'Triangle', 'Box'], ans: 'Circle', hint: 'No straight sides!' },
  ],
  EARLY: [
    { title: 'Case #1: Toy Store Change', clue: 'You have 10 coins and buy a pencil for 4 coins. How many coins are left?', opts: ['6', '5', '7', '14'], ans: '6', hint: 'Compute 10 − 4!' },
    { title: 'Case #2: Skip Count', clue: 'Complete the pattern: 2, 4, 6, 8, ___', opts: ['9', '10', '12', '7'], ans: '10', hint: 'Add 2 each time!' },
  ],
  PRIMARY: [
    { title: 'Case #1: The Missing Slice', clue: 'A cake had 8 equal slices. Aarav ate 3 and Meera ate 2. What fraction is LEFT?', opts: ['3/8', '5/8', '2/8', '1/8'], ans: '3/8', hint: '8 − 3 − 2 = 3!' },
    { title: 'Case #2: Red Planet Clue', clue: 'Which planet in our solar system is called the Red Planet?', opts: ['Mars', 'Venus', 'Jupiter', 'Mercury'], ans: 'Mars', hint: '4th planet from the Sun!' },
  ],
  MIDDLE: [
    { title: 'Case #1: Secret Power Code', clue: 'Find the next number: 2, 4, 8, 16, ___', opts: ['24', '30', '32', '20'], ans: '32', hint: 'Each term doubles (2ⁿ)!' },
    { title: 'Case #2: Force Formula', clue: 'A 4 kg box accelerates at 3 m/s². What is the net force F?', opts: ['12 N', '7 N', '1.3 N', '24 N'], ans: '12 N', hint: 'Use F = m × a!' },
  ],
  SECONDARY: [
    { title: 'Case #1: Ohm’s Law Circuit', clue: 'A 24 V battery connects to a 6 Ω resistor. What current I flows?', opts: ['4 A', '18 A', '144 A', '0.25 A'], ans: '4 A', hint: 'Use I = V / R!' },
    { title: 'Case #2: Quadratic Roots', clue: 'For x² − 6x + 9 = 0, what is the discriminant D = b² − 4ac?', opts: ['0', '36', '18', '-9'], ans: '0', hint: '(−6)² − 4(1)(9) = 36 − 36!' },
  ],
};
