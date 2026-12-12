// The full skill catalogue.
import number from './skills-number.js';
import ops from './skills-ops.js';
import fractions from './skills-fractions.js';
import decimals from './skills-decimals.js';
import measure from './skills-measure.js';
import more from './skills-more.js';

export const SKILLS = [...number, ...ops, ...fractions, ...decimals, ...measure, ...more];
export const STRANDS = [...new Set(SKILLS.map((s) => s.strand))];
export const skillById = (id) => SKILLS.find((s) => s.id === id);

// Make a problem for a skill at a level (0-based), avoiding recently seen questions.
export function makeProblem(skill, level, recent = []) {
  const lv = Math.max(0, Math.min(skill.levels.length - 1, level));
  let p;
  for (let i = 0; i < 12; i++) {
    p = skill.levels[lv].gen();
    if (!recent.includes(p.q)) break;
  }
  p.skill = skill.id; p.level = lv;
  return p;
}
