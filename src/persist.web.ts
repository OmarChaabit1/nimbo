// Web: localStorage when the browser allows it (memory otherwise), plus the
// viewer's own private copy in the artifact database when the page runs on claude.ai.
import type { Remote } from './persist.types';

const KEY = 'nimbo:v1';
let memory: string | null = null;

export async function loadLocal(): Promise<unknown> {
  let s: string | null = memory;
  try {
    s = window.localStorage.getItem(KEY) ?? memory;
  } catch {
    // Sandboxed frames can refuse storage.
  }
  try {
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}

export async function saveLocal(p: unknown): Promise<void> {
  memory = JSON.stringify(p);
  try {
    window.localStorage.setItem(KEY, memory);
  } catch {
    // Kept in memory only.
  }
}

function timeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

export async function connectRemote(): Promise<Remote | null> {
  const c = (window as any).claude;
  if (!c || typeof c.use !== 'function') return null;
  let db: any;
  let user: any;
  try {
    [db, user] = await Promise.all([c.use('db'), c.use('user')]);
  } catch {
    return null;
  }
  if (!db || !user) return null;
  let id: string | null = null;
  try {
    id = await user.id();
  } catch {
    return null;
  }
  if (!id) return null;

  // data/users/<id>/ is private to this viewer, even from the page's owner.
  const ref = db.doc(`data/users/${id}/progress`);
  let inflight = false;
  let pending: string | null = null;
  let last: string | null = null;

  const pump = async () => {
    if (inflight || pending === null) return;
    const body = pending;
    pending = null;
    if (body === last) return;
    inflight = true;
    try {
      await ref.set(JSON.parse(body));
      last = body;
    } catch {
      // A refused or failed write: the local copy still has everything.
    } finally {
      inflight = false;
      if (pending !== null) void pump();
    }
  };

  return {
    async load() {
      const snap = await timeout<any>(ref.get(), 10000);
      if (!snap.exists) return null;
      const data = { ...snap.data() };
      last = JSON.stringify(data);
      return data;
    },
    save(p) {
      pending = JSON.stringify(p);
      void pump();
    },
  };
}
