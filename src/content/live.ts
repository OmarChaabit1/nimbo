// Videos chosen in the admin panel (web, #admin). The panel publishes them to a file in the
// public repository; every copy of the app reads it, so no new release is needed.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { LIVE_URL } from '../brand';
import type { Res } from '../types';
import { UNITS } from './index';

export type LiveVideo = { id: string; t: string; src: string; lang: Res['lang']; note?: string; words?: string[] };
export type LiveUnit = { added: LiveVideo[]; hidden: string[] };
export type Live = { v: 1; units: Record<string, LiveUnit> };

export const EMPTY: Live = { v: 1, units: {} };
const KEY = 'nimbo:live';

/** The lists shipped with the app, kept untouched so changes can be applied again. */
export const BUILT_IN: Record<string, Res[]> = Object.fromEntries(UNITS.map((u) => [u.id, u.res]));
export const videoUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

const text = (x: unknown, max: number) => (typeof x === 'string' ? x.trim().slice(0, max) : '');

/** Keeps only well-formed entries: the file comes from the network. */
export function clean(data: unknown): Live {
  const out: Live = { v: 1, units: {} };
  const units = (data as Live | null)?.units;
  for (const u of UNITS) {
    const x = units?.[u.id];
    if (!x) continue;
    const added = (Array.isArray(x.added) ? x.added : [])
      .filter((v) => /^[\w-]{11}$/.test(v?.id) && text(v.t, 200))
      .map((v) => ({
        id: v.id,
        t: text(v.t, 200),
        src: text(v.src, 80) || 'YouTube',
        lang: (['FR', 'AR', 'EN'] as const).find((l) => l === v.lang) ?? 'FR',
        ...(text(v.note, 800) ? { note: text(v.note, 800) } : null),
        ...(Array.isArray(v.words) && v.words.length ? { words: v.words.map((w) => text(w, 40)).filter((w) => w.length > 1).slice(0, 12) } : null),
      }));
    const hidden = (Array.isArray(x.hidden) ? x.hidden : []).filter((h) => typeof h === 'string' && h.startsWith('https://www.youtube.com/'));
    if (added.length || hidden.length) out.units[u.id] = { added, hidden };
  }
  return out;
}

/** The teacher's videos come first among the videos of a unit; hidden ones disappear. */
export function merge(base: Res[], o?: LiveUnit): Res[] {
  if (!o) return base;
  const added: Res[] = o.added.map((v) => ({ k: 'video', t: v.t, u: videoUrl(v.id), src: v.src, lang: v.lang, note: v.note, words: v.words }));
  const gone = new Set([...o.hidden, ...added.map((r) => r.u)]);
  const rest = base.filter((r) => !gone.has(r.u));
  const at = rest.findIndex((r) => r.k === 'video');
  return at < 0 ? [...rest, ...added] : [...rest.slice(0, at), ...added, ...rest.slice(at)];
}

let version = 0;
const listeners = new Set<() => void>();

export function apply(live: Live) {
  for (const u of UNITS) u.res = merge(BUILT_IN[u.id], live.units[u.id]);
  version++;
  listeners.forEach((f) => f());
}

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
};
/** Re-renders a screen when the lists change. */
export const useLiveVersion = () => useSyncExternalStore(subscribe, () => version, () => version);

/** The published file, or null when it cannot be read right now. */
async function download(): Promise<Live | null> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 8000);
  try {
    const r = await fetch(LIVE_URL, { signal: stop.signal, cache: 'no-cache' });
    if (r.status === 404) return EMPTY; // nothing published yet
    return r.ok ? clean(await r.json()) : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Last known lists at once, then the published ones. Offline keeps the last known. */
export async function startLive() {
  try {
    const saved = await AsyncStorage.getItem(KEY);
    if (saved) apply(clean(JSON.parse(saved)));
  } catch {
    // No storage: only the download below.
  }
  const live = await download();
  if (!live) return;
  apply(live);
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(live));
  } catch {
    // Kept for this session only.
  }
}
