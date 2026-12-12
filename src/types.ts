export type Ex =
  | { k: 'mcq'; q: string; o: string[]; a: number; why: string }
  | { k: 'tf'; q: string; a: boolean; why: string }
  | { k: 'match'; q: string; pairs: [string, string][]; why: string }
  | { k: 'order'; q: string; steps: string[]; why: string };

export type Widget = 'stack' | 'vm' | 'cluster' | 'sla' | 'url' | 'arch';

export type Card = {
  t: string; // title
  b: string; // body, supports **bold** and `code`
  en?: string; // English terms
  ex?: string; // example
  note?: string; // link to the course notes
  cmd?: string; // commands or code
  w?: Widget; // interactive explainer
};

export type Lesson = { title: string; cards: Card[]; quiz: Ex[] };
export type Oral = { q: string; a: string; keys: string[] };

export type ResKind = 'doc' | 'video' | 'qa' | 'reddit' | 'learn';
export type Res = { k: ResKind; t: string; u: string; src: string; lang: 'FR' | 'EN' | 'AR'; note?: string; words?: string[] };

export type ArtKey = 'net' | 'cloud' | 'arch' | 'vm' | 'ship' | 'shield' | 'code' | 'db' | 'gauge' | 'trophy';

export type Unit = {
  id: string;
  n: number;
  title: string;
  tag: string;
  art: ArtKey;
  lessons: Lesson[];
  oral: Oral[];
  res: Res[];
};

export type NodeKind = 'lesson' | 'oral' | 'review';
export type PathNode = { id: string; unit: number; kind: NodeKind; lesson?: number; label: string };
