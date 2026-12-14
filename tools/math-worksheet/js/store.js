// Saved settings, profiles and progress (kept in this browser only).
import { setRegion, REGIONS } from './util.js';

const KEY = 'math-practice-lab.v1';
const AVATARS = ['🦊', '🐼', '🦁', '🐸', '🦄', '🐙', '🐯', '🐨', '🦉', '🚀'];
const uid = () => Math.random().toString(36).slice(2, 9);
export const DAY = 86400000;

const guessRegion = () => {
  const l = (navigator.language || '').toLowerCase();
  return l.endsWith('-in') ? 'in' : l.endsWith('-sg') ? 'sg' : 'us';
};
const fresh = () => {
  const id = uid();
  return { settings: { region: guessRegion() }, profiles: [{ id, name: 'Explorer', avatar: '🦊' }], active: id, progress: {}, sheet: null };
};

let mem = null;
export let state = fresh();

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const s = JSON.parse(raw); if (s && s.profiles && s.profiles.length) state = { ...fresh(), ...s }; }
  } catch { if (mem) state = mem; }
  if (!REGIONS[state.settings.region]) state.settings.region = 'us';
  if (!state.profiles.find((p) => p.id === state.active)) state.active = state.profiles[0].id;
  setRegion(state.settings.region);
}
export function save() {
  mem = state;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable: keep in memory */ }
}

// Backup and restore of everything saved in this browser.
export const exportState = () => JSON.stringify({ app: 'math-practice-lab', version: 2, saved: new Date().toISOString(), state }, null, 1);
export function importState(text) {
  const data = JSON.parse(text);
  const s = data && data.app === 'math-practice-lab' ? data.state : data;
  if (!s || !Array.isArray(s.profiles) || !s.profiles.length || typeof s.progress !== 'object') throw new Error('This file is not a Math Practice Lab backup.');
  state = { ...fresh(), ...s };
  save(); load();
}

export const profile = () => state.profiles.find((p) => p.id === state.active);
export const setActive = (id) => { state.active = id; save(); };
export function addProfile(name) {
  const p = { id: uid(), name: name.trim().slice(0, 20) || 'Explorer', avatar: AVATARS[state.profiles.length % AVATARS.length] };
  state.profiles.push(p); state.active = p.id; save();
  return p;
}
export function renameProfile(id, name) { const p = state.profiles.find((x) => x.id === id); if (p && name.trim()) { p.name = name.trim().slice(0, 20); save(); } }

// Per-child stores. Each lives in state[name][profileId].
const BUCKETS = ['progress', 'facts', 'log', 'mistakes', 'bests', 'badges', 'assign'];
export function bucket(name, init = () => ({})) {
  const all = (state[name] ||= {});
  return (all[state.active] ||= init());
}
export function removeProfile(id) {
  if (state.profiles.length < 2) return;
  state.profiles = state.profiles.filter((p) => p.id !== id);
  for (const b of BUCKETS) if (state[b]) delete state[b][id];
  if (state.active === id) state.active = state.profiles[0].id;
  save();
}
export function resetProgress() { for (const b of BUCKETS) if (state[b]) delete state[b][state.active]; save(); }
export function setRegionKey(k) { state.settings.region = k; setRegion(k); save(); }

const blankRec = () => ({ level: 0, earned: 0, streak: 0, miss: 0, att: 0, cor: 0, mastered: null, last: null, recent: [], topAtt: 0 });
export function rec(skillId) {
  const all = bucket('progress');
  const r = (all[skillId] ||= blankRec());
  r.earned ??= r.mastered ? 99 : r.level; // records saved before levels were tracked as earned
  return r;
}
export const peek = (skillId) => (state.progress?.[state.active] || {})[skillId] || null;
export const earned = (r) => (r ? (r.earned ?? r.level) : 0);

// ---------------------------------------------------------------- daily log
export const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export function logAnswer(correct, ms) {
  const d = (bucket('log')[dayKey()] ||= { q: 0, ok: 0, ms: 0, fl: 0 });
  d.q++; if (correct) d.ok++; d.ms += Math.min(ms || 0, 90000);
}
export function logFluent() { const d = (bucket('log')[dayKey()] ||= { q: 0, ok: 0, ms: 0, fl: 0 }); d.fl = (d.fl || 0) + 1; }
// Days in a row with some practice, counting today or ending yesterday.
export function dayStreak() {
  const log = bucket('log');
  let n = 0, t = Date.now();
  if (!log[dayKey(t)]?.q) t -= DAY;
  while (log[dayKey(t)]?.q) { n++; t -= DAY; }
  return n;
}

// ---------------------------------------------------------------- levels and mastery
export const STREAK_TO_LEVEL_UP = 3;
export const STREAK_TO_MASTER = 5;
export const MIN_TOP_ANSWERS = 8;
export const REVIEW_DAYS = [7, 30, 90];
export const reviewDue = (r) => !!(r && r.mastered && r.rv && r.rv.due <= Date.now());

// Update a skill record after an answer.
// Returns 'levelup' | 'leveldown' | 'mastered' | 'toplevel' | 'reviewpass' | 'reviewfail' | null.
// `canMaster` lets fact skills hold back the star until enough facts are secure.
export function record(skill, correct, assisted, { ms = 0, canMaster = true } = {}) {
  const r = rec(skill.id), top = skill.levels.length - 1, now = Date.now();
  let event = null;
  r.att++; r.last = now;
  r.recent.push(correct ? 1 : 0); if (r.recent.length > 20) r.recent.shift();
  logAnswer(correct, ms);
  if (correct) r.cor++;

  // A mastered skill that is due for a check: three questions at the top level decide.
  if (reviewDue(r) && r.level === top) {
    r.rv.n = (r.rv.n || 0) + 1; r.rv.ok = (r.rv.ok || 0) + (correct && !assisted ? 1 : 0);
    if (r.rv.n >= 3) {
      if (r.rv.ok >= 2) { const step = Math.min(r.rv.step + 1, REVIEW_DAYS.length - 1); r.rv = { step, due: now + REVIEW_DAYS[step] * DAY, passed: (r.rv.passed || 0) + 1 }; event = 'reviewpass'; }
      else { r.mastered = null; r.rv = null; r.level = Math.max(0, top - 1); r.earned = Math.min(r.earned, r.level); r.streak = 0; r.miss = 0; r.topAtt = 0; event = 'reviewfail'; }
    }
    save(); return event;
  }

  if (r.level === top) r.topAtt = (r.topAtt || 0) + 1;
  if (correct) {
    r.miss = 0;
    if (!assisted) r.streak++;
    if (r.level < top && r.streak >= STREAK_TO_LEVEL_UP) { r.level++; r.earned = Math.max(r.earned, r.level); r.streak = 0; event = 'levelup'; }
    else if (r.level === top && r.streak >= STREAK_TO_MASTER) {
      r.streak = 0;
      if (!r.mastered) {
        if (canMaster && r.topAtt >= MIN_TOP_ANSWERS) { r.mastered = now; r.earned = skill.levels.length; r.rv = { step: 0, due: now + REVIEW_DAYS[0] * DAY, passed: 0 }; event = 'mastered'; }
        else event = 'toplevel';
      }
    }
  } else {
    r.streak = 0; r.miss++;
    if (r.miss >= 2 && r.level > 0) { r.level--; r.miss = 0; event = 'leveldown'; }
  }
  save();
  return event;
}
export function setLevel(skill, level) { const r = rec(skill.id); r.level = Math.max(0, Math.min(skill.levels.length - 1, level)); r.streak = 0; r.miss = 0; save(); }

// ---------------------------------------------------------------- mistake notebook
// Plain copies of missed questions, so they can be tried again later.
export function addMistake(p) {
  const list = bucket('mistakes', () => []);
  if (list.some((m) => m.q === p.q && m.skill === p.skill)) return;
  list.unshift({ id: uid(), at: Date.now(), skill: p.skill, level: p.level, q: p.q, ans: p.ans, steps: p.steps, tip: p.tip, visual: p.visual || null, stack: p.stack || null, answerText: p.answerText ?? null, fact: p.fact || null, tries: 0 });
  if (list.length > 60) list.length = 60;
}
export const mistakes = () => bucket('mistakes', () => []);
export function fixMistake(id) { const list = mistakes(); const i = list.findIndex((m) => m.id === id); if (i >= 0) list.splice(i, 1); (state.fixed ||= {})[state.active] = (state.fixed[state.active] || 0) + 1; save(); }

// ---------------------------------------------------------------- personal bests (sprints)
export function addBest(key, score) {
  const all = bucket('bests'), list = (all[key] ||= []);
  const prev = list.length ? Math.max(...list.map((x) => x.s)) : 0;
  list.push({ d: Date.now(), s: score }); if (list.length > 30) list.shift();
  save();
  return { best: Math.max(prev, score), isBest: score > prev && score > 0, prev };
}
export const bests = (key) => bucket('bests')[key] || [];

// ---------------------------------------------------------------- assignments
export const assignments = () => bucket('assign', () => []);
export function addAssignment(a) { assignments().push({ id: uid(), at: Date.now(), done: 0, right: 0, ...a }); save(); }
export function removeAssignment(id) { const l = assignments(); const i = l.findIndex((a) => a.id === id); if (i >= 0) l.splice(i, 1); save(); }
