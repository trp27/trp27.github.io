// Badges for steady daily practice. Earned badges are kept with the date.
import { bucket, peek, dayStreak, save, mistakes, state } from './store.js';
import { SKILLS, skillFacts, skillById } from './skills.js';
import { factRec, stage } from './facts.js';

const totalQ = () => Object.values(bucket('log')).reduce((n, d) => n + d.q, 0);
const fluentIn = (keys) => keys.length && keys.every((k) => ['fluent', 'retained'].includes(stage(factRec(k))));
const ttLevel = (lv) => skillById('times-tables').facts(lv);
const bestSprint = () => Math.max(0, ...Object.values(bucket('bests')).flat().map((x) => x.s));

export const BADGES = [
  ['first10', '🌱', 'First steps', 'Answer 10 questions', () => totalQ() >= 10],
  ['q100', '💯', 'Hundred club', 'Answer 100 questions', () => totalQ() >= 100],
  ['q1000', '🏔️', 'Mountain climber', 'Answer 1,000 questions', () => totalQ() >= 1000],
  ['streak3', '🔥', 'On a roll', 'Practise 3 days in a row', () => dayStreak() >= 3],
  ['streak7', '📅', 'Week warrior', 'Practise 7 days in a row', () => dayStreak() >= 7],
  ['streak30', '🏆', 'Habit hero', 'Practise 30 days in a row', () => dayStreak() >= 30],
  ['star1', '⭐', 'First star', 'Master a skill', () => SKILLS.some((s) => peek(s.id)?.mastered)],
  ['star5', '🌟', 'Star collector', 'Master 5 skills', () => SKILLS.filter((s) => peek(s.id)?.mastered).length >= 5],
  ['tt1', '✋', 'Easy tables', 'Make ×2, ×5 and ×10 fluent', () => fluentIn(ttLevel(0))],
  ['ttall', '🧠', 'Table master', 'Make every times table fact fluent', () => fluentIn(skillFacts(skillById('times-tables')))],
  ['sprint20', '⚡', 'Speedster', 'Score 20 in a 60-second sprint', () => bestSprint() >= 20],
  ['sprint40', '🚀', 'Rocket', 'Score 40 in a 60-second sprint', () => bestSprint() >= 40],
  ['fix10', '🔧', 'Mistake fixer', 'Fix 10 questions from the mistake notebook', () => (state.fixed?.[state.active] || 0) >= 10],
  ['review1', '🔁', 'Still got it', 'Pass a review check on a mastered skill', () => SKILLS.some((s) => peek(s.id)?.rv?.passed)],
];

// Returns badges earned for the first time.
export function checkBadges() {
  const got = bucket('badges'), fresh = [];
  for (const [id, icon, name, , test] of BADGES) { try { if (!got[id] && test()) { got[id] = Date.now(); fresh.push({ id, icon, name }); } } catch { /* ignore */ } }
  if (fresh.length) save();
  return fresh;
}
export const earnedBadges = () => bucket('badges');
export const badgeBanner = (list) => list.map((b) => `<div class="banner badge">🏅 New badge: <b>${b.icon} ${b.name}</b></div>`).join('');
