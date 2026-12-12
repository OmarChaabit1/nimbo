import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { PATH } from './content';
import { connectRemote, loadLocal, saveLocal } from './persist';
import type { Remote } from './persist.types';
import { hotData, hotSnapshot } from './hot';

export type Progress = {
  v: 1;
  done: Record<string, { s: number; at: number }>; // node id -> stars (1..3)
  xp: number;
  days: Record<string, number>; // YYYY-MM-DD -> xp earned that day
  review: string[]; // oral question keys "u3:1" to practise again
  answered: number;
  correct: number;
  free: boolean; // every stage unlocked
};

export const EMPTY: Progress = { v: 1, done: {}, xp: 0, days: {}, review: [], answered: 0, correct: 0, free: false };

export type Sync = 'local' | 'loading' | 'synced' | 'offline';

function valid(x: any): x is Progress {
  return x && typeof x === 'object' && x.v === 1 && typeof x.done === 'object' && typeof x.xp === 'number';
}

function normalize(x: any): Progress {
  return { ...EMPTY, ...x, done: { ...(x.done || {}) }, days: { ...(x.days || {}) }, review: Array.isArray(x.review) ? [...x.review] : [] };
}

/** Combines two copies without losing anything either one earned. */
export function merge(a: Progress, b: Progress): Progress {
  const done = { ...a.done };
  for (const [k, v] of Object.entries(b.done)) if (!done[k] || done[k].s < v.s) done[k] = v;
  const days = { ...a.days };
  for (const [k, v] of Object.entries(b.days)) days[k] = Math.max(days[k] || 0, v);
  return {
    v: 1,
    done,
    days,
    xp: Math.max(a.xp, b.xp),
    review: Array.from(new Set([...a.review, ...b.review])),
    answered: Math.max(a.answered, b.answered),
    correct: Math.max(a.correct, b.correct),
    free: a.free || b.free,
  };
}

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function streak(days: Record<string, number>): number {
  const d = new Date();
  if (!days[today(d)]) d.setDate(d.getDate() - 1); // today not played yet: the streak is still alive
  let n = 0;
  while (days[today(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const level = (xp: number) => Math.floor(xp / 120) + 1;
export const levelProgress = (xp: number) => (xp % 120) / 120;

export function unlocked(p: Progress, id: string): boolean {
  if (p.free) return true;
  const i = PATH.findIndex((n) => n.id === id);
  return i <= 0 || !!p.done[PATH[i - 1].id];
}

export function currentNode(p: Progress) {
  return PATH.find((n) => !p.done[n.id]) ?? null;
}

type Api = {
  p: Progress;
  sync: Sync;
  complete(id: string, stars: number, xp: number): void;
  answers(answered: number, correct: number): void;
  setReview(key: string, again: boolean): void;
  setFree(v: boolean): void;
  reset(): void;
};

const Ctx = createContext<Api>(null as unknown as Api);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const hot = hotData();
  const [p, setP] = useState<Progress>(() => (valid(hot?.p) ? normalize(hot.p) : EMPTY));
  const [sync, setSync] = useState<Sync>('loading');
  const remote = useRef<Remote | null>(null);
  const ready = useRef(false); // nothing is saved before the stored copies have been read
  const pRef = useRef(p);
  useEffect(() => {
    pRef.current = p;
  }, [p]);

  useEffect(() => hotSnapshot(() => ({ p: pRef.current })), []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const local = await loadLocal();
      if (!alive) return;
      if (valid(local)) setP((cur) => merge(cur, normalize(local)));
      ready.current = true;
      setSync('local');
      const r = await connectRemote();
      if (!alive || !r) return;
      setSync('loading');
      try {
        const stored = await r.load();
        if (!alive) return;
        remote.current = r;
        if (valid(stored)) setP((cur) => merge(cur, normalize(stored)));
        setSync('synced');
        // Push the merged copy once, only if it differs from what was stored.
        setTimeout(() => r.save(pRef.current), 0);
      } catch {
        if (alive) setSync('offline'); // unknown remote state: never overwrite it
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!ready.current) return;
    void saveLocal(p);
    remote.current?.save(p);
  }, [p]);

  const complete = useCallback((id: string, stars: number, xp: number) => {
    setP((cur) => {
      const prev = cur.done[id];
      const d = today();
      return {
        ...cur,
        done: { ...cur.done, [id]: { s: Math.max(stars, prev?.s ?? 0), at: Date.now() } },
        xp: cur.xp + xp,
        days: { ...cur.days, [d]: (cur.days[d] || 0) + xp },
      };
    });
  }, []);

  const answers = useCallback((answered: number, correct: number) => {
    setP((cur) => ({ ...cur, answered: cur.answered + answered, correct: cur.correct + correct }));
  }, []);

  const setReview = useCallback((key: string, again: boolean) => {
    setP((cur) => {
      const has = cur.review.includes(key);
      if (again === has) return cur;
      return { ...cur, review: again ? [...cur.review, key] : cur.review.filter((k) => k !== key) };
    });
  }, []);

  const setFree = useCallback((v: boolean) => setP((cur) => ({ ...cur, free: v })), []);
  const reset = useCallback(() => setP({ ...EMPTY }), []);

  const api = useMemo(() => ({ p, sync, complete, answers, setReview, setFree, reset }), [p, sync, complete, answers, setReview, setFree, reset]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export const useProgress = () => useContext(Ctx);
