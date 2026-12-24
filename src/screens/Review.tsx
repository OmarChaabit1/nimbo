// "Révision du jour": missed quiz questions come back after 1, 3 and 7 days, mixed with a few
// questions of the finished lessons.
import React, { useState } from 'react';
import { ScrollView, View, ViewStyle } from 'react-native';
import { QUESTIONS, UNITS } from '../content';
import { Progress, STEPS, dueToday, useProgress } from '../store';
import { useTheme } from '../theme';
import { Icon } from '../ui/Icon';
import { Bar, Btn, Card, IconBtn, Pill, T } from '../ui/kit';
import { Confetti } from '../ui/motion';
import { Nimbo } from '../ui/Nimbo';
import { ExerciseView } from './Lesson';

const SIZE = 10;

/** Today's missed questions first, then random ones from finished lessons up to ten. */
export function dailyKeys(p: Progress): string[] {
  const due = dueToday(p).filter((k) => QUESTIONS[k]).slice(0, SIZE * 2);
  const rest = Object.keys(QUESTIONS).filter((k) => !p.due[k] && p.done[QUESTIONS[k].node.id]);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [...due, ...rest.slice(0, Math.max(0, SIZE - due.length))];
}

const some = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

export function DailyCard({ onStart, style }: { onStart: () => void; style?: ViewStyle }) {
  const t = useTheme();
  const { p } = useProgress();
  const started = Object.keys(QUESTIONS).some((k) => p.done[QUESTIONS[k].node.id]);
  if (!started) return null;
  const due = dueToday(p).filter((k) => QUESTIONS[k]).length;
  const later = Object.keys(p.due).filter((k) => QUESTIONS[k]).length - due;
  return (
    <Card style={{ gap: 10, ...style }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: due ? t.amberSoft : t.goodSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="refresh" size={24} color={due ? t.amber : t.good} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <T v="h3">Révision du jour</T>
          <T v="small">
            {due ? `${some(due, 'erreur à revoir', 'erreurs à revoir')} aujourd’hui.` : 'Aucune erreur à revoir aujourd’hui : 10 questions au hasard des leçons finies.'}
            {later ? ` ${some(later, 'autre revient', 'autres reviennent')} plus tard.` : ''}
          </T>
        </View>
      </View>
      <Btn label="Réviser 10 minutes" v={due ? 'primary' : 'secondary'} icon="bolt" onPress={onStart} full />
    </Card>
  );
}

export function ReviewScreen({ onExit }: { onExit: () => void }) {
  const t = useTheme();
  const { p, schedule, answers } = useProgress();
  const [keys] = useState(() => dailyKeys(p));
  const [queue, setQueue] = useState(keys);
  const [at, setAt] = useState(0);
  const [results, setResults] = useState<Record<string, boolean>>({}); // the first answer counts
  const [end, setEnd] = useState<{ right: number; xp: number } | null>(null);
  const key = queue[at];
  const item = QUESTIONS[key];

  const onDone = (ok: boolean) => {
    const all = key in results ? results : { ...results, [key]: ok };
    const next = ok ? queue : [...queue, key]; // asked again at the end, until it is right
    setResults(all);
    setQueue(next);
    if (at + 1 < next.length) {
      setAt(at + 1);
      return;
    }
    const right = Object.values(all).filter(Boolean).length;
    const xp = 5 + right;
    schedule(all, xp);
    answers(next.length, keys.length);
    setEnd({ right, xp });
  };

  const back = end ? keys.length - end.right : 0;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 6, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
        <IconBtn icon="x" label="Quitter la révision" onPress={onExit} />
        <View style={{ flex: 1 }}>
          <Bar value={end ? 1 : at / queue.length} />
        </View>
        <T v="label">{end ? '' : `${at + 1}/${queue.length}`}</T>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60, maxWidth: 760, width: '100%', alignSelf: 'center', gap: 18 }} keyboardShouldPersistTaps="handled">
        {!end && item ? (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              <Pill label={`${UNITS[item.node.unit - 1].ch} · ${item.node.label}`} />
              {p.due[key] ? <Pill icon="refresh" label="Déjà ratée" color={t.amber} bg={t.amberSoft} /> : null}
            </View>
            <ExerciseView key={`${at}-${key}`} ex={item.ex} onDone={onDone} />
          </>
        ) : null}
        {end ? (
          <View style={{ alignItems: 'center', gap: 14, paddingTop: 10 }}>
            <Confetti />
            <Nimbo mood="cheer" size={150} />
            <T v="h1" center>
              Révision terminée !
            </T>
            <Pill icon="bolt" label={`+${end.xp} XP`} color={t.amber} bg={t.amberSoft} />
            <T center>
              {end.right}/{keys.length} justes du premier coup. {back ? `${some(back, 'question revient', 'questions reviennent')} demain, puis dans ${STEPS[1]} et ${STEPS[2]} jours.` : 'Rien à revoir demain pour ces questions.'}
            </T>
            <View style={{ alignSelf: 'stretch', marginTop: 8 }}>
              <Btn label="Terminer" onPress={onExit} full />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
