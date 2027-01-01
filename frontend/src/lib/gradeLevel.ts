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

/**
 * Guarantees a fresh, non-repeating task index from a pool of size `total`.
 * Tracks seen indices in localStorage so tasks never repeat until every item
 * in the pool has been played, and never repeats the previous item back-to-back.
 */
export function pickNextNonRepeating(poolKey: string, total: number, currentIdx = -1): number {
  if (total <= 1) return 0;
  const storageKey = `lumiland_seen_${poolKey}`;
  let seen: number[] = [];
  try { seen = JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch { seen = []; }
  seen = seen.filter((i) => i >= 0 && i < total);

  let remaining = Array.from({ length: total }, (_, i) => i).filter((i) => !seen.includes(i) && i !== currentIdx);
  if (remaining.length === 0) {
    seen = currentIdx >= 0 ? [currentIdx] : [];
    remaining = Array.from({ length: total }, (_, i) => i).filter((i) => i !== currentIdx);
  }
  const picked = remaining[Math.floor(Math.random() * remaining.length)];
  seen.push(picked);
  try { localStorage.setItem(storageKey, JSON.stringify(seen)); } catch { /* ignore */ }
  return picked;
}

export function generateMathQuestion(tier: GradeTier, lastPrompt?: string): { prompt: string; ans: number; opts: number[] } {
  let prompt = '';
  let ans = 0;

  for (let tries = 0; tries < 8; tries++) {
    if (tier === 'FOUNDATION') {
      const a = Math.floor(Math.random() * 5) + 1;
      const b = Math.floor(Math.random() * 4) + 1;
      ans = a + b;
      prompt = `${a} + ${b} = ?`;
    } else if (tier === 'EARLY') {
      if (Math.random() > 0.4) {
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
      const r = Math.random();
      if (r < 0.45) { ans = a * b; prompt = `${a} × ${b} = ?`; }
      else if (r < 0.75) { ans = a; prompt = `${a * b} ÷ ${b} = ?`; }
      else { ans = a * 10 + b; prompt = `${a * 10} + ${b} = ?`; }
    } else if (tier === 'MIDDLE') {
      const r = Math.random();
      if (r < 0.35) {
        const a = Math.floor(Math.random() * 10) + 4;
        ans = a * a; prompt = `${a}² = ?`;
      } else if (r < 0.7) {
        const a = Math.floor(Math.random() * 14) - 9;
        const b = Math.floor(Math.random() * 11) + 2;
        ans = a + b; prompt = `(${a}) + ${b} = ?`;
      } else {
        const a = Math.floor(Math.random() * 12) + 6;
        const b = Math.floor(Math.random() * 9) + 3;
        ans = a * b; prompt = `${a} × ${b} = ?`;
      }
    } else {
      const r = Math.random();
      if (r < 0.4) {
        const x = Math.floor(Math.random() * 7) + 2;
        const m = Math.floor(Math.random() * 4) + 2;
        const c = Math.floor(Math.random() * 9) + 1;
        ans = m * x + c;
        prompt = `If x=${x}, ${m}x + ${c} = ?`;
      } else if (r < 0.72) {
        const n = Math.floor(Math.random() * 12) + 4;
        ans = n;
        prompt = `√${n * n} = ?`;
      } else {
        const x = Math.floor(Math.random() * 6) + 2;
        ans = 2 * x * x;
        prompt = `If x=${x}, 2x² = ?`;
      }
    }
    if (prompt !== lastPrompt) break;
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
    { word: 'HAT', hint: 'You wear this on your head' },
    { word: 'BUS', hint: 'Big yellow ride to school' },
    { word: 'PEN', hint: 'You write and draw with this' },
    { word: 'BEE', hint: 'Tiny striped bug that makes honey' },
  ],
  EARLY: [
    { word: 'APPLE', hint: 'Red crunchy fruit starting with A' },
    { word: 'WATER', hint: 'We drink this to stay healthy' },
    { word: 'CLOUD', hint: 'Fluffy white shape floating in the sky' },
    { word: 'PLANT', hint: 'Green living thing that grows in soil' },
    { word: 'SMILE', hint: 'A happy curve on your face' },
    { word: 'RIVER', hint: 'Flowing stream of fresh water' },
    { word: 'TIGER', hint: 'Big striped wild cat' },
    { word: 'MANGO', hint: 'Sweet yellow summer king of fruits' },
  ],
  PRIMARY: [
    { word: 'FRACTION', hint: 'Equal part of a whole like 3/4' },
    { word: 'PLANET', hint: 'Orbits a star in our solar system' },
    { word: 'OXYGEN', hint: 'Gas plants release during photosynthesis' },
    { word: 'GRAVITY', hint: 'Force that pulls objects toward Earth' },
    { word: 'HABITAT', hint: 'Natural home of an animal or plant' },
    { word: 'COMPASS', hint: 'Tool that always points North' },
    { word: 'VOLCANO', hint: 'Mountain that erupts with hot lava' },
    { word: 'ECOSYSTEM', hint: 'Community of living things and environment' },
  ],
  MIDDLE: [
    { word: 'ALGORITHM', hint: 'Step-by-step instructions to solve a problem' },
    { word: 'CHLOROPHYLL', hint: 'Green pigment found in plant leaves' },
    { word: 'PRESSURE', hint: 'Force divided by area (P = F / A)' },
    { word: 'MOLECULE', hint: 'Two or more atoms bonded together' },
    { word: 'INTEGERS', hint: 'Negative, zero, and positive whole numbers' },
    { word: 'FRICTION', hint: 'Force that opposes sliding motion' },
    { word: 'NUCLEUS', hint: 'Control center inside a living cell' },
    { word: 'ELECTRON', hint: 'Negatively charged atomic particle' },
  ],
  SECONDARY: [
    { word: 'DISCRIMINANT', hint: 'b² − 4ac for a quadratic equation' },
    { word: 'RESISTANCE', hint: 'Opposition to electric current (Ohms)' },
    { word: 'CHROMOSOME', hint: 'DNA structure inside a cell nucleus' },
    { word: 'TRIGONOMETRY', hint: 'Study of triangles, sine, cosine & tangent' },
    { word: 'CATALYST', hint: 'Speeds up a chemical reaction without being used up' },
    { word: 'GENETICS', hint: 'Science of heredity and DNA traits' },
    { word: 'VELOCITY', hint: 'Speed together with direction' },
    { word: 'ISOTOPE', hint: 'Same element atoms with different neutron counts' },
  ],
};

export const MYSTERY_BY_TIER: Record<GradeTier, { title: string; clue: string; opts: string[]; ans: string; hint: string }[]> = {
  FOUNDATION: [
    { title: 'Count the Stars', clue: 'You see 2 stars ⭐ and 1 more star appears. How many stars now?', opts: ['2', '3', '4', '1'], ans: '3', hint: 'Count 2, then 1 more!' },
    { title: 'Shape Clue', clue: 'Which shape is round like a ball with zero corners?', opts: ['Circle', 'Square', 'Triangle', 'Box'], ans: 'Circle', hint: 'No straight sides!' },
    { title: 'Colour Mix', clue: 'Which colour is the daytime sky when there are no clouds?', opts: ['Blue', 'Green', 'Brown', 'Black'], ans: 'Blue', hint: 'Look up on a sunny day!' },
    { title: 'Apple Basket', clue: 'A basket had 4 apples. You ate 1 apple. How many left?', opts: ['3', '5', '2', '4'], ans: '3', hint: 'Take 1 away from 4!' },
    { title: 'Animal Sound', clue: 'Which animal says "Moo" on the farm?', opts: ['Cow', 'Cat', 'Duck', 'Dog'], ans: 'Cow', hint: 'Gives us fresh milk!' },
    { title: 'Triangle Sides', clue: 'How many corners does a triangle have?', opts: ['3', '4', '2', '5'], ans: '3', hint: 'Tri means three!' },
  ],
  EARLY: [
    { title: 'Toy Store Change', clue: 'You have 10 coins and buy a pencil for 4 coins. How many left?', opts: ['6', '5', '7', '14'], ans: '6', hint: 'Compute 10 − 4!' },
    { title: 'Skip Count', clue: 'Complete the pattern: 2, 4, 6, 8, ___', opts: ['9', '10', '12', '7'], ans: '10', hint: 'Add 2 each time!' },
    { title: 'Plant Secret', clue: 'Which part of a plant drinks water from the soil?', opts: ['Roots', 'Leaves', 'Flower', 'Fruit'], ans: 'Roots', hint: 'They grow underground!' },
    { title: 'Clock Check', clue: 'How many hours are in one full day?', opts: ['24', '12', '10', '60'], ans: '24', hint: 'Two trips around the clock!' },
    { title: 'Equal Groups', clue: '3 plates with 2 cookies each makes how many cookies?', opts: ['6', '5', '8', '4'], ans: '6', hint: 'Add 2 + 2 + 2!' },
    { title: 'Even Number', clue: 'Which number is an even number?', opts: ['8', '7', '9', '5'], ans: '8', hint: 'Can be split into two equal halves!' },
  ],
  PRIMARY: [
    { title: 'The Missing Slice', clue: 'A cake had 8 equal slices. Aarav ate 3 and Meera ate 2. What fraction is LEFT?', opts: ['3/8', '5/8', '2/8', '1/8'], ans: '3/8', hint: '8 − 3 − 2 = 3!' },
    { title: 'Red Planet Clue', clue: 'Which planet in our solar system is called the Red Planet?', opts: ['Mars', 'Venus', 'Jupiter', 'Mercury'], ans: 'Mars', hint: '4th planet from the Sun!' },
    { title: 'Green Leaf Clue', clue: 'Which pigment gives leaves their green color?', opts: ['Chlorophyll', 'Melanin', 'Starch', 'Protein'], ans: 'Chlorophyll', hint: 'Traps sunlight!' },
    { title: 'Perimeter Puzzle', clue: 'A square garden has sides of 5 m. What is its perimeter?', opts: ['20 m', '25 m', '10 m', '15 m'], ans: '20 m', hint: 'Add all 4 sides: 5+5+5+5!' },
    { title: 'Boiling Point', clue: 'At what temperature does pure water boil?', opts: ['100°C', '0°C', '50°C', '75°C'], ans: '100°C', hint: 'Freezing is 0°C, boiling is highest!' },
    { title: 'Angle Match', clue: 'What is the measure of a right angle?', opts: ['90°', '45°', '180°', '60°'], ans: '90°', hint: 'Corner of a notebook!' },
  ],
  MIDDLE: [
    { title: 'Secret Power Code', clue: 'Find the next number: 2, 4, 8, 16, ___', opts: ['24', '30', '32', '20'], ans: '32', hint: 'Each term doubles (2ⁿ)!' },
    { title: 'Force Formula', clue: 'A 4 kg box accelerates at 3 m/s². What is the net force F?', opts: ['12 N', '7 N', '1.3 N', '24 N'], ans: '12 N', hint: 'Use F = m × a!' },
    { title: 'Integer Clash', clue: 'Which integer is greater: −3 or −9?', opts: ['-3', '-9', 'Equal', '0'], ans: '-3', hint: 'Farther right on the number line!' },
    { title: 'Cell Command', clue: 'Which organelle acts as the control center of a cell?', opts: ['Nucleus', 'Cell Wall', 'Vacuole', 'Ribosome'], ans: 'Nucleus', hint: 'Holds genetic instructions!' },
    { title: 'Pressure Check', clue: 'Force of 50 N acts on area 10 m². What is Pressure?', opts: ['5 Pa', '500 Pa', '60 Pa', '40 Pa'], ans: '5 Pa', hint: 'P = F / A!' },
    { title: 'Triangle Angles', clue: 'Sum of the three interior angles of any triangle is?', opts: ['180°', '360°', '90°', '270°'], ans: '180°', hint: 'A straight angle!' },
  ],
  SECONDARY: [
    { title: 'Ohm’s Law Circuit', clue: 'A 24 V battery connects to a 6 Ω resistor. What current I flows?', opts: ['4 A', '18 A', '144 A', '0.25 A'], ans: '4 A', hint: 'Use I = V / R!' },
    { title: 'Quadratic Roots', clue: 'For x² − 6x + 9 = 0, what is the discriminant D = b² − 4ac?', opts: ['0', '36', '18', '-9'], ans: '0', hint: '(−6)² − 4(1)(9) = 36 − 36!' },
    { title: 'Chemical Balance', clue: 'In 2H₂ + O₂ → 2H₂O, how many Hydrogen atoms are on each side?', opts: ['4', '2', '6', '1'], ans: '4', hint: 'Multiply 2 × 2!' },
    { title: 'Power Check', clue: 'If V = 12 V and I = 3 A, what is electric power P = V × I?', opts: ['36 W', '4 W', '15 W', '9 W'], ans: '36 W', hint: 'Multiply voltage by current!' },
    { title: 'Trig Identity', clue: 'What is sin²θ + cos²θ always equal to?', opts: ['1', '0', '2', 'tan θ'], ans: '1', hint: 'Fundamental Pythagorean identity!' },
    { title: 'Conservation Law', clue: 'Which law requires balancing chemical equations?', opts: ['Conservation of Mass', 'Ohm’s Law', 'Hooke’s Law', 'Boyle’s Law'], ans: 'Conservation of Mass', hint: 'Atoms are neither created nor destroyed!' },
  ],
};

export const SPEAKING_BY_TIER: Record<GradeTier, string[]> = {
  FOUNDATION: [
    'Name 3 red fruits you love to eat!',
    'Tell us about your favorite toy in 2 sentences.',
    'What sound does your favorite animal make?',
    'Describe a sunny day at the park.',
  ],
  EARLY: [
    'Tell a short story about a friendly cloud.',
    'How do you help your parents at home?',
    'Describe your favorite colour and where you see it.',
    'What makes a good friend at school?',
  ],
  PRIMARY: [
    'Describe your favorite planet and why you would visit it.',
    'Explain how saving pocket money helps you reach a goal.',
    'Share one invention you wish existed to help Earth.',
    'Why are trees called the lungs of our planet?',
  ],
  MIDDLE: [
    'Explain Newton’s laws using a sport you play.',
    'How can algorithms make daily school life easier?',
    'Argue for solar energy vs. coal power in 3 points.',
    'Describe how a microscope changed biology forever.',
  ],
  SECONDARY: [
    'Pitch a sustainable startup idea solving a local problem.',
    'Explain how Ohm’s Law keeps home electronics safe.',
    'Discuss the ethical future of Artificial Intelligence in schools.',
    'How does understanding genetics help modern medicine?',
  ],
};
