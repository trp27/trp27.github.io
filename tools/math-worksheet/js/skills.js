// The full skill catalogue.
import number from './skills-number.js';
import ops from './skills-ops.js';
import fractions from './skills-fractions.js';
import decimals from './skills-decimals.js';
import measure from './skills-measure.js';
import more from './skills-more.js';
import extra from './skills-extra.js';
import mental from './skills-mental.js';
import { R } from './util.js';
import { US_GRADES } from './curriculum.js';

export const SKILLS = [...number, ...ops, ...fractions, ...decimals, ...measure, ...more, ...extra, ...mental];
export const STRANDS = [...new Set(SKILLS.map((s) => s.strand))];
export const skillById = (id) => SKILLS.find((s) => s.id === id);

// American words for the USA track.
const US_WORDS = [
  // [ ] are "brackets" in the US and ( ) are "parentheses"; elsewhere both are brackets.
  [/(round |square |Nested )?([Bb])rackets/g, (m, kind, b) => (kind === 'square ' ? 'brackets' : kind === 'Nested ' ? 'Nested parentheses and brackets' : (b === 'B' ? 'Parentheses' : 'parentheses'))],
  [/Cuboids/g, 'Rectangular prisms'], [/cuboids/g, 'rectangular prisms'], [/Cuboid/g, 'Rectangular prism'], [/cuboid/g, 'rectangular prism'],
  [/thirds and quarters/g, 'thirds and fourths'], [/one quarter/g, 'one fourth'],
  [/Coins and notes/g, 'Coins and bills'], [/coins or notes/g, 'coins or bills'],
];
export const terms = (s) => (R().key === 'us' && typeof s === 'string' ? US_WORDS.reduce((t, [re, w]) => t.replace(re, w), s) : s);

// Set names and grade spans for the chosen curriculum. Call after the region changes.
export function localise() {
  for (const s of SKILLS) {
    s.base ||= { name: s.name, grades: s.grades, levels: s.levels.map((l) => l.name) };
    s.name = terms(s.base.name);
    s.levels.forEach((l, i) => { l.name = terms(s.base.levels[i]); });
    s.grades = R().key === 'us' && US_GRADES[s.id] ? US_GRADES[s.id] : s.base.grades;
  }
}

// Fact skills (times tables, division facts, number bonds) list their facts per level.
export const levelFacts = (skill, lv) => (skill.facts ? skill.facts(lv) : []);
export const skillFacts = (skill) => (skill.facts ? [...new Set(skill.levels.flatMap((_, i) => skill.facts(i)))] : []);
export const FACT_SKILLS = () => SKILLS.filter((s) => s.facts);

// Search: every word must appear somewhere in the skill's name, strand, levels or keywords.
export function matches(s, q) {
  const hay = `${s.name} ${s.strand} ${s.keywords || ''} ${s.levels.map((l) => l.name).join(' ')}`.toLowerCase();
  return q.toLowerCase().split(/[^a-z0-9×÷%]+/).filter(Boolean).every((w) => hay.includes(w) || (w.length > 3 && w.endsWith('s') && hay.includes(w.slice(0, -1))) || (w.length > 4 && hay.includes(w.slice(0, -3))));
}

const usTerms = (p) => { if (R().key === 'us') { p.q = terms(p.q); p.tip = terms(p.tip); p.steps = p.steps.map(terms); if (p.diagnose) { const d = p.diagnose; p.diagnose = (u) => terms(d(u)); } } return p; };

// Make a problem for a skill at a level (0-based), avoiding recently seen questions.
// With `fact`, fact skills build that exact fact instead of a random one.
export function makeProblem(skill, level, recent = [], fact = null) {
  const lv = Math.max(0, Math.min(skill.levels.length - 1, level));
  let p;
  if (fact && skill.make) { p = skill.make(fact); p.fact = fact; }
  else {
    for (let i = 0; i < 30; i++) {
      p = skill.levels[lv].gen();
      if (!recent.includes(p.q)) break;
    }
  }
  usTerms(p);
  p.skill = skill.id; p.level = lv;
  return p;
}
