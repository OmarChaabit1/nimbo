// Short ways to write questions, so the lesson files stay readable.
import type { Ex } from '../types';

export const mcq = (q: string, o: string[], a: number, why: string): Ex => ({ k: 'mcq', q, o, a, why });
export const tf = (q: string, a: boolean, why: string): Ex => ({ k: 'tf', q, a, why });
export const match = (q: string, pairs: [string, string][], why: string): Ex => ({ k: 'match', q, pairs, why });
export const order = (q: string, steps: string[], why: string): Ex => ({ k: 'order', q, steps, why });
export const table = (q: string, cols: string[], rows: [string, number][], why: string): Ex => ({ k: 'table', q, cols, rows, why });
