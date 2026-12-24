import React, { useEffect, useMemo, useState, useContext } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { UNITS } from '../content';
import { useProgress } from '../store';
import { unitColor, useTheme } from '../theme';
import type { Card as CardT, Ex, PathNode } from '../types';
import { Icon } from '../ui/Icon';
import { Bar, Btn, Cmd, IconBtn, Pill, Rich, T, TermLinks, focusRing } from '../ui/kit';
import { Confetti } from '../ui/motion';
import { Nimbo } from '../ui/Nimbo';
import { Stars } from '../ui/Stars';
import { WidgetView } from '../ui/widgets';

function Callout({ icon, label, text, bg, fg }: { icon: 'bulb' | 'book' | 'learn' | 'star'; label: string; text: string; bg: string; fg: string }) {
  return (
    <View style={{ borderRadius: 14, backgroundColor: bg, padding: 14, gap: 4, borderLeftWidth: 4, borderLeftColor: fg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name={icon} size={16} color={fg} />
        <T v="label" color={fg}>
          {label}
        </T>
      </View>
      <Rich text={text} size={15} terms />
    </View>
  );
}

/** A comparison table. When it is wider than the phone, it slides sideways and says so. */
function Table({ h, r }: { h: string[]; r: string[][] }) {
  const t = useTheme();
  const [room, setRoom] = useState(0);
  // every column is at least as wide as its longest word, so no word is cut in two
  const widths = h.map((_, i) => Math.max(104, ...[h, ...r].flatMap((row) => row[i].replace(/[*`]/g, '').split(/\s/)).map((w) => w.length * 7.8 + 18)));
  const slides = room > 0 && widths.reduce((a, b) => a + b, 0) > room;
  const cell = (text: string, i: number, head: boolean) => (
    <View key={i} style={{ flexGrow: 1, flexBasis: widths[i], width: widths[i], paddingHorizontal: 8, paddingVertical: 9, justifyContent: 'center' }}>
      {head || i === 0 ? (
        <T v="label" color={head ? '#fff' : t.ink}>
          {text}
        </T>
      ) : (
        <Rich text={text} size={14} />
      )}
    </View>
  );
  return (
    <View style={{ gap: 6 }} onLayout={(e) => setRoom(e.nativeEvent.layout.width)}>
      <ScrollView horizontal contentContainerStyle={{ flexGrow: 1 }} style={{ borderRadius: 14, borderWidth: 1, borderColor: t.line }}>
        <View style={{ flexGrow: 1 }}>
          <View style={{ flexDirection: 'row', backgroundColor: t.navy }}>{h.map((x, i) => cell(x, i, true))}</View>
          {r.map((row, k) => (
            <View key={k} style={{ flexDirection: 'row', backgroundColor: k % 2 ? t.surface2 : t.surface }}>
              {row.map((x, i) => cell(x, i, false))}
            </View>
          ))}
        </View>
      </ScrollView>
      {slides ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-end' }}>
          <T v="small">Fais glisser le tableau : {h.length} colonnes</T>
          <Icon name="right" size={16} color={t.inkSoft} />
        </View>
      ) : null}
    </View>
  );
}

function CardView({ c }: { c: CardT }) {
  const t = useTheme();
  return (
    <View style={{ gap: 14 }}>
      <T v="h2">{c.t}</T>
      <Rich text={c.b} size={17} terms />
      {c.w ? <WidgetView w={c.w} /> : null}
      {c.tb ? <Table h={c.tb.h} r={c.tb.r} /> : null}
      {c.cmd ? <Cmd code={c.cmd} /> : null}
      {c.ex ? <Callout icon="bulb" label="Exemple" text={c.ex} bg={t.goodSoft} fg={t.good} /> : null}
      {c.note ? <Callout icon="book" label="Dans le cours" text={c.note} bg={t.surface2} fg={t.navy === '#003a6c' ? t.navy : t.heroSoft} /> : null}
      {c.plus ? <Callout icon="star" label="Niveau expert" text={c.plus} bg={t.amberSoft} fg={t.amber} /> : null}
      {c.en ? <Callout icon="learn" label="En anglais" text={c.en} bg={t.surface} fg={t.inkSoft} /> : null}
    </View>
  );
}

function shuffled(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let tries = 0; tries < 8; tries++) {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (n < 2 || a.some((v, i) => v !== i)) break;
  }
  return a;
}

const PAIR_COLORS = ['#2f72c4', '#0a9a91', '#c24a1c', '#5b6f87'];

function Choice({ label, on, state, onPress, hint }: { label: string; on: boolean; state?: 'good' | 'bad' | null; onPress: () => void; hint?: string }) {
  const t = useTheme();
  const border = state === 'good' ? t.good : state === 'bad' ? t.bad : on ? t.primary : t.line;
  const bg = state === 'good' ? t.goodSoft : state === 'bad' ? t.badSoft : on ? t.goodSoft : t.surface;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={(s: any) => [{ minHeight: 52, borderRadius: 16, borderWidth: 2, borderBottomWidth: 4, borderColor: border, backgroundColor: bg, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 10 }, focusRing(s, t.primary)]}
    >
      {hint ? (
        <View style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: t.line, alignItems: 'center', justifyContent: 'center' }}>
          <T v="label">{hint}</T>
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Rich text={label} size={16} />
      </View>
    </Pressable>
  );
}

export function ExerciseView({ ex, onDone, paused }: { ex: Ex; onDone: (ok: boolean) => void; paused?: boolean }) {
  const links = useContext(TermLinks);
  const t = useTheme();
  const [sel, setSel] = useState<number | null>(null);
  const [pairs, setPairs] = useState<Record<number, number>>({});
  const [left, setLeft] = useState<number | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [ticks, setTicks] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState<boolean | null>(null);
  const n = ex.k === 'match' ? ex.pairs.length : ex.k === 'order' ? ex.steps.length : 0;
  const perm = useMemo(() => (n ? shuffled(n) : []), [n]);

  const canCheck = ex.k === 'match' ? Object.keys(pairs).length === n : ex.k === 'order' ? picked.length === n : ex.k === 'table' ? Object.keys(ticks).length === ex.rows.length : sel !== null;

  const check = () => {
    if (checked !== null || !canCheck) return;
    let ok = false;
    if (ex.k === 'mcq') ok = sel === ex.a;
    else if (ex.k === 'tf') ok = (sel === 0) === ex.a;
    else if (ex.k === 'match') ok = ex.pairs.every((_, i) => perm[pairs[i]] === i);
    else if (ex.k === 'table') ok = ex.rows.every(([, col], i) => ticks[i] === col);
    else ok = picked.every((j, k) => perm[j] === k);
    setChecked(ok);
  };

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const h = (e: KeyboardEvent) => {
      const ae = document.activeElement;
      if (links?.busy || paused) return; // a source or a card is open above the question
      if (ae && ae !== document.body) return; // a focused button handles Enter itself
      if (e.key === 'Enter') {
        if (checked === null) check();
        else onDone(checked);
      } else if (checked === null && (ex.k === 'mcq' || ex.k === 'tf')) {
        const i = Number(e.key) - 1;
        const max = ex.k === 'mcq' ? ex.o.length : 2;
        if (i >= 0 && i < max) setSel(i);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  const correctText =
    ex.k === 'mcq' ? ex.o[ex.a] : ex.k === 'tf' ? (ex.a ? 'Vrai' : 'Faux') : ex.k === 'match' ? ex.pairs.map((p) => `${p[0]} → ${p[1]}`).join('\n') : ex.k === 'table' ? ex.rows.map(([l, col]) => `${l} → ${ex.cols[col]}`).join('\n') : ex.steps.map((s, i) => `${i + 1}. ${s}`).join('\n');

  const body = () => {
    if (ex.k === 'mcq')
      return (
        <View style={{ gap: 10 }}>
          {ex.o.map((o, i) => (
            <Choice key={i} label={o} hint={String(i + 1)} on={sel === i} state={checked === null ? null : i === ex.a ? 'good' : sel === i ? 'bad' : null} onPress={() => checked === null && setSel(i)} />
          ))}
        </View>
      );
    if (ex.k === 'tf')
      return (
        <View style={{ gap: 10 }}>
          {['Vrai', 'Faux'].map((o, i) => (
            <Choice key={o} label={o} hint={String(i + 1)} on={sel === i} state={checked === null ? null : (i === 0) === ex.a ? 'good' : sel === i ? 'bad' : null} onPress={() => checked === null && setSel(i)} />
          ))}
        </View>
      );
    if (ex.k === 'match') {
      const usedBy = (j: number) => Object.keys(pairs).find((l) => pairs[Number(l)] === j);
      return (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1, gap: 8 }}>
            {ex.pairs.map((p, i) => {
              const j = pairs[i];
              const c = j !== undefined ? PAIR_COLORS[i % 4] : t.line;
              const res = checked === null ? null : perm[j] === i ? 'good' : 'bad';
              return (
                <Pressable
                  key={i}
                  onPress={() => checked === null && setLeft(left === i ? null : i)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: left === i }}
                  style={(s: any) => [{ minHeight: 56, borderRadius: 14, borderWidth: 3, borderColor: res === 'good' ? t.good : res === 'bad' ? t.bad : left === i ? t.primary : c, backgroundColor: left === i ? t.goodSoft : t.surface, padding: 10, justifyContent: 'center' }, focusRing(s, t.primary)]}
                >
                  <T v="small" color={t.ink}>
                    {p[0]}
                  </T>
                </Pressable>
              );
            })}
          </View>
          <View style={{ flex: 1, gap: 8 }}>
            {perm.map((orig, j) => {
              const l = usedBy(j);
              const c = l !== undefined ? PAIR_COLORS[Number(l) % 4] : t.line;
              return (
                <Pressable
                  key={j}
                  onPress={() => {
                    if (checked !== null) return;
                    if (left !== null) {
                      setPairs((cur) => {
                        const next = { ...cur };
                        for (const k of Object.keys(next)) if (next[Number(k)] === j) delete next[Number(k)];
                        next[left] = j;
                        return next;
                      });
                      setLeft(null);
                    } else if (l !== undefined) {
                      setLeft(Number(l));
                    }
                  }}
                  accessibilityRole="button"
                  style={(s: any) => [{ minHeight: 56, borderRadius: 14, borderWidth: 3, borderColor: c, backgroundColor: t.surface, padding: 10, justifyContent: 'center' }, focusRing(s, t.primary)]}
                >
                  <T v="small" color={t.ink}>
                    {ex.pairs[orig][1]}
                  </T>
                </Pressable>
              );
            })}
          </View>
        </View>
      );
    }
    if (ex.k === 'table')
      return (
        <View style={{ gap: 10 }}>
          {ex.rows.map(([label, col], i) => (
            <View key={i} accessibilityRole="radiogroup" accessibilityLabel={label} style={{ borderRadius: 16, borderWidth: 1, borderColor: t.line, backgroundColor: t.surface, padding: 12, gap: 8 }}>
              <Rich text={label} size={15} />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {ex.cols.map((name, j) => {
                  const on = ticks[i] === j;
                  const res = checked === null ? null : j === col ? 'good' : on ? 'bad' : null;
                  return (
                    <Pressable
                      key={j}
                      onPress={() => checked === null && setTicks((cur) => ({ ...cur, [i]: j }))}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: on }}
                      accessibilityLabel={`${label} : ${name}`}
                      style={(s: any) => [{ flexGrow: 1, minHeight: 44, paddingHorizontal: 12, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center', borderColor: res === 'good' ? t.good : res === 'bad' ? t.bad : on ? t.primary : t.line, backgroundColor: res === 'good' ? t.goodSoft : res === 'bad' ? t.badSoft : on ? t.goodSoft : t.surface }, focusRing(s, t.primary)]}
                    >
                      <T v="label" color={res === 'good' ? t.good : res === 'bad' ? t.bad : on ? t.good : t.ink}>
                        {name}
                      </T>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      );
    return (
      <View style={{ gap: 8 }}>
        {perm.map((orig, j) => {
          const pos = picked.indexOf(j);
          const res = checked === null || pos < 0 ? null : perm[j] === pos ? 'good' : 'bad';
          return (
            <Pressable
              key={j}
              onPress={() => {
                if (checked !== null) return;
                setPicked((cur) => (cur.includes(j) ? cur.filter((x) => x !== j) : [...cur, j]));
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: pos >= 0 }}
              style={(s: any) => [{ minHeight: 52, borderRadius: 14, borderWidth: 2, borderBottomWidth: 4, borderColor: res === 'good' ? t.good : res === 'bad' ? t.bad : pos >= 0 ? t.primary : t.line, backgroundColor: res === 'good' ? t.goodSoft : res === 'bad' ? t.badSoft : pos >= 0 ? t.goodSoft : t.surface, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 10 }, focusRing(s, t.primary)]}
            >
              <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: pos >= 0 ? t.primary : t.surface2, alignItems: 'center', justifyContent: 'center' }}>
                <T v="label" color={pos >= 0 ? t.onPrimary : t.inkSoft}>
                  {pos >= 0 ? String(pos + 1) : ''}
                </T>
              </View>
              <View style={{ flex: 1 }}>
                <Rich text={(ex as Extract<Ex, { k: 'order' }>).steps[orig]} size={15} />
              </View>
            </Pressable>
          );
        })}
      </View>
    );
  };

  const hint = ex.k === 'match' ? 'Touche un élément à gauche, puis son correspondant à droite.' : ex.k === 'order' ? 'Touche les étapes dans le bon ordre. Retouche une étape pour la retirer.' : ex.k === 'table' ? 'Pour chaque ligne, choisis la bonne colonne.' : null;

  return (
    <View style={{ gap: 16 }}>
      <Rich text={ex.q} size={21} heading terms />
      {hint ? <T v="small">{hint}</T> : null}
      {body()}
      {checked === null ? (
        <Btn label="Vérifier" onPress={check} disabled={!canCheck} full />
      ) : (
        <View accessibilityLiveRegion="polite" style={{ borderRadius: 18, padding: 16, gap: 10, backgroundColor: checked ? t.goodSoft : t.badSoft }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name={checked ? 'check' : 'x'} size={24} color={checked ? t.good : t.bad} stroke={3} />
            <T v="h3" color={checked ? t.good : t.bad}>
              {checked ? 'Bien joué !' : 'Pas tout à fait'}
            </T>
          </View>
          {!checked ? <Rich text={`**Bonne réponse :**\n${correctText}`} terms /> : null}
          <Rich text={ex.why} terms />
          <Btn label="Continuer" v={checked ? 'good' : 'danger'} onPress={() => onDone(checked)} full />
        </View>
      )}
    </View>
  );
}

export function LessonScreen({ node, onExit, onOpenRes }: { node: PathNode; onExit: () => void; onOpenRes: (unit: number) => void }) {
  const t = useTheme();
  const unit = UNITS[node.unit - 1];
  const lesson = unit.lessons[node.lesson ?? 0];
  const color = unitColor(unit.n);
  const { p, complete, answers, schedule } = useProgress();

  const [phase, setPhase] = useState<'cards' | 'quiz' | 'end'>('cards');
  const [ci, setCi] = useState(0);
  const [started, setStarted] = useState(false); // the quiz stays in place while a card is read again
  const [queue, setQueue] = useState<number[]>(() => lesson.quiz.map((_, i) => i));
  const [qi, setQi] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [missed, setMissed] = useState<number[]>([]);
  const [solved, setSolved] = useState(0);
  const [result, setResult] = useState<{ stars: number; xp: number } | null>(null);
  const nCards = lesson.cards.length;
  const total = nCards + lesson.quiz.length;

  const toQuiz = () => {
    setStarted(true);
    setPhase('quiz');
  };

  const progress = phase === 'cards' ? ci / total : phase === 'quiz' ? (nCards + solved) / total : 1;

  const onDone = (ok: boolean) => {
    if (ok) {
      const s = solved + 1;
      setSolved(s);
      if (qi + 1 >= queue.length) {
        const first = !p.done[node.id];
        const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
        const xp = first ? 10 + (mistakes === 0 ? 5 : 0) : 5;
        complete(node.id, stars, xp);
        answers(s + mistakes, s);
        schedule(Object.fromEntries(missed.map((i) => [`${node.id}#${i}`, false])));
        setResult({ stars, xp });
        setPhase('end');
      } else setQi(qi + 1);
    } else {
      setMistakes(mistakes + 1);
      setMissed((cur) => (cur.includes(queue[qi]) ? cur : [...cur, queue[qi]]));
      setQueue([...queue, queue[qi]]); // the question comes back at the end
      setQi(qi + 1);
    }
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || phase === 'quiz') return;
    const h = (e: KeyboardEvent) => {
      const ae = document.activeElement;
      if (e.key !== 'Enter' || (ae && ae !== document.body)) return;
      if (phase !== 'cards') onExit();
      else if (ci + 1 >= nCards) toQuiz();
      else setCi(ci + 1);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 6, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
        <IconBtn icon="x" label="Quitter la leçon" onPress={onExit} />
        <View style={{ flex: 1 }}>
          <Bar value={progress} color={color} />
        </View>
        <T v="label">{phase === 'quiz' ? `${Math.min(solved + 1, lesson.quiz.length)}/${lesson.quiz.length}` : phase === 'cards' ? `${ci + 1}/${nCards}` : ''}</T>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60, maxWidth: 760, width: '100%', alignSelf: 'center', gap: 18 }} keyboardShouldPersistTaps="handled">
        {phase === 'cards' ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 8, alignSelf: 'stretch', borderRadius: 4, backgroundColor: color }} />
              <View style={{ flex: 1, gap: 4 }}>
                <T v="label">
                  {unit.ch} · {lesson.title}
                </T>
                {lesson.ref || lesson.expert ? (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {lesson.ref ? <Pill icon="book" label={lesson.ref} /> : null}
                    {lesson.expert ? <Pill icon="star" label="Plus loin que le cours" color={t.amber} bg={t.amberSoft} /> : null}
                  </View>
                ) : null}
              </View>
            </View>
            <CardView key={ci} c={lesson.cards[ci]} />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
              <Btn label="Retour" v="secondary" icon="left" a11y={ci > 0 ? 'Retour à la carte précédente' : 'Retour au parcours'} onPress={() => (ci > 0 ? setCi(ci - 1) : onExit())} />
              <View style={{ flex: 1 }}>
                <Btn label={ci + 1 < nCards ? 'Continuer' : started ? 'Reprendre le quiz' : 'Passer au quiz'} onPress={() => (ci + 1 >= nCards ? toQuiz() : setCi(ci + 1))} full icon={ci + 1 >= nCards ? 'bolt' : undefined} />
              </View>
            </View>
            {started && ci + 1 < nCards ? <Btn label="Reprendre le quiz" v="secondary" icon="bolt" onPress={toQuiz} full /> : null}
          </>
        ) : null}

        {started && phase !== 'end' ? (
          <View style={phase === 'quiz' ? { gap: 18 } : { display: 'none' }}>
            <ExerciseView key={`${qi}-${queue[qi]}`} ex={lesson.quiz[queue[qi]]} onDone={onDone} paused={phase !== 'quiz'} />
            <Btn label="Relire le cours" v="secondary" icon="left" onPress={() => setPhase('cards')} full />
          </View>
        ) : null}

        {phase === 'end' && result ? (
          <View style={{ alignItems: 'center', gap: 14, paddingTop: 10 }}>
            <Confetti />
            <Nimbo mood="cheer" size={150} />
            <T v="h1" center>
              Étape terminée !
            </T>
            <Stars n={result.stars} size={38} />
            <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: t.amberSoft, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}>
                <Icon name="bolt" size={18} color={t.amber} fill={t.amber} />
                <T v="label" color={t.amber}>
                  +{result.xp} XP
                </T>
              </View>
              <View style={{ backgroundColor: t.surface2, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}>
                <T v="label">{mistakes === 0 ? 'Sans aucune erreur' : `${mistakes} erreur${mistakes > 1 ? 's' : ''}, corrigée${mistakes > 1 ? 's' : ''}`}</T>
              </View>
            </View>
            <T center>
              {mistakes === 0 ? 'Parfait. Tu peux passer à la suite.' : "Les erreurs sont normales. Ces questions reviendront demain, puis dans 3 et 7 jours, dans ta révision du jour."}
            </T>
            <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 8 }}>
              <Btn label="Continuer" onPress={onExit} full />
              <Btn label="Sources de cette unité" v="secondary" icon="learn" onPress={() => onOpenRes(unit.n)} full />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
