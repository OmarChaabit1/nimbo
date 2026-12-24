export type Ex =
  | { k: 'mcq'; q: string; o: string[]; a: number; why: string }
  | { k: 'tf'; q: string; a: boolean; why: string }
  | { k: 'match'; q: string; pairs: [string, string][]; why: string }
  | { k: 'order'; q: string; steps: string[]; why: string }
  | { k: 'table'; q: string; cols: string[]; rows: [string, number][]; why: string }; // tick the right column of each row

export type Widget = 'stack' | 'vm' | 'cluster' | 'sla' | 'url' | 'arch';

export type Card = {
  t: string; // title
  b: string; // body, supports **bold** and `code`
  en?: string; // English terms
  ex?: string; // example
  note?: string; // link to the course notes
  cmd?: string; // commands or code
  w?: Widget; // interactive explainer
  tb?: { h: string[]; r: string[][] }; // comparison table: header, then rows
  plus?: string; // goes further than the course
};

// `id` names the stage in saved progress: never reuse or change one.
export type Lesson = { id?: string; title: string; ref?: string; expert?: boolean; cards: Card[]; quiz: Ex[] };
export type Oral = { q: string; a: string; keys: string[]; key?: string; asked?: boolean }; // asked: a question put to the class

export type ResKind = 'doc' | 'video' | 'qa' | 'reddit' | 'learn';
export type Res = { k: ResKind; t: string; u: string; src: string; lang: 'FR' | 'EN' | 'AR'; note?: string; words?: string[] };

export type ArtKey = 'net' | 'cloud' | 'arch' | 'vm' | 'ship' | 'shield' | 'code' | 'db' | 'gauge' | 'trophy' | 'stack' | 'bolt' | 'edge' | 'market' | 'scale';

export type Unit = {
  id: string;
  n: number;
  ch?: string; // chapter of the course
  title: string;
  tag: string;
  art: ArtKey;
  lessons: Lesson[];
  oral: Oral[];
  res: Res[];
};

export type NodeKind = 'lesson' | 'oral' | 'review';
export type PathNode = { id: string; unit: number; kind: NodeKind; lesson?: number; label: string };
