// Keeps state across in-place page updates on claude.ai. Elsewhere these are no-ops.
let data: any = null;

export function setHotData(d: any) {
  data = d && typeof d === 'object' ? d : null;
}

export const hotData = () => data;

const getters: (() => Record<string, unknown>)[] = [];
let registered = false;

/** Adds a piece of state to the snapshot; returns a function that removes it. */
export function hotSnapshot(get: () => Record<string, unknown>) {
  getters.push(get);
  const hot = typeof window !== 'undefined' ? (window as any).claude?.hot : undefined;
  if (!registered && hot?.snapshot) {
    registered = true;
    hot.snapshot(() => Object.assign({}, ...getters.map((g) => g())));
  }
  return () => {
    const i = getters.indexOf(get);
    if (i >= 0) getters.splice(i, 1);
  };
}
