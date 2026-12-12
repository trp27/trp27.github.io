// Saved settings, profiles and progress (kept in this browser only).
import { setRegion, REGIONS } from './util.js';

const KEY = 'math-practice-lab.v1';
const AVATARS = ['🦊', '🐼', '🦁', '🐸', '🦄', '🐙', '🐯', '🐨', '🦉', '🚀'];
const uid = () => Math.random().toString(36).slice(2, 9);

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

export const profile = () => state.profiles.find((p) => p.id === state.active);
export const setActive = (id) => { state.active = id; save(); };
export function addProfile(name) {
  const p = { id: uid(), name: name.trim().slice(0, 20) || 'Explorer', avatar: AVATARS[state.profiles.length % AVATARS.length] };
  state.profiles.push(p); state.active = p.id; save();
  return p;
}
export function renameProfile(id, name) { const p = state.profiles.find((x) => x.id === id); if (p && name.trim()) { p.name = name.trim().slice(0, 20); save(); } }
export function removeProfile(id) {
  if (state.profiles.length < 2) return;
  state.profiles = state.profiles.filter((p) => p.id !== id); delete state.progress[id];
  if (state.active === id) state.active = state.profiles[0].id;
  save();
}
export function setRegionKey(k) { state.settings.region = k; setRegion(k); save(); }

const blankRec = () => ({ level: 0, streak: 0, miss: 0, att: 0, cor: 0, mastered: null, last: null, recent: [] });
export function rec(skillId) {
  const all = (state.progress[state.active] ||= {});
  return (all[skillId] ||= blankRec());
}
export const peek = (skillId) => (state.progress[state.active] || {})[skillId] || null;
export function resetProgress() { state.progress[state.active] = {}; save(); }

export const STREAK_TO_LEVEL_UP = 3;

// Update a skill record after an answer. Returns an event: 'levelup' | 'leveldown' | 'mastered' | null
export function record(skill, correct, assisted) {
  const r = rec(skill.id), top = skill.levels.length - 1;
  let event = null;
  r.att++; r.last = Date.now();
  r.recent.push(correct ? 1 : 0); if (r.recent.length > 20) r.recent.shift();
  if (correct) {
    r.cor++; r.miss = 0;
    if (!assisted) r.streak++;
    if (r.streak >= STREAK_TO_LEVEL_UP) {
      if (r.level < top) { r.level++; r.streak = 0; event = 'levelup'; }
      else { r.streak = 0; if (!r.mastered) { r.mastered = Date.now(); event = 'mastered'; } }
    }
  } else {
    r.streak = 0; r.miss++;
    if (r.miss >= 2) {
      r.mastered = null;
      if (r.level > 0) { r.level--; r.miss = 0; event = 'leveldown'; }
    }
  }
  save();
  return event;
}
export function setLevel(skill, level) { const r = rec(skill.id); r.level = Math.max(0, Math.min(skill.levels.length - 1, level)); r.streak = 0; r.miss = 0; save(); }
