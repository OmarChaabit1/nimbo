import React, { useEffect, useMemo, useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { ALL_ORAL, UNITS } from '../content';
import { useProgress } from '../store';
import { useTheme } from '../theme';
import { Icon } from '../ui/Icon';
import { Bar, Btn, Card, IconBtn, Pill, Rich, T } from '../ui/kit';
import { Confetti } from '../ui/motion';
import { Nimbo } from '../ui/Nimbo';
import { Stars } from '../ui/Stars';

export type OralItem = { q: string; a: string; keys: string[]; key: string; unit: number; asked?: boolean };

export const unitOral = (n: number): OralItem[] => ALL_ORAL.filter((o) => o.unit === n);

export function randomOral(count: number): OralItem[] {
  const a = [...ALL_ORAL];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, count);
}

export function reviewOral(keys: string[]): OralItem[] {
  return ALL_ORAL.filter((o) => keys.includes(o.key));
}

export function OralScreen({ title, items, nodeId, onExit }: { title: string; items: OralItem[]; nodeId?: string; onExit: () => void }) {
  const t = useTheme();
  const { p, complete, setReview } = useProgress();
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [marks, setMarks] = useState<boolean[]>([]); // one per question, so a question can be answered again
  const known = marks.filter(Boolean).length;
  const [end, setEnd] = useState<{ stars: number; xp: number } | null>(null);
  const it = items[i];
  const total = useMemo(() => items.length, [items]);

  const answer = (knew: boolean) => {
    setReview(it.key, !knew);
    const all = [...marks];
    all[i] = knew;
    setMarks(all);
    if (i + 1 >= total) {
      const ratio = all.filter(Boolean).length / total;
      const stars = ratio >= 0.8 ? 3 : ratio >= 0.5 ? 2 : 1;
      let xp = 0;
      if (nodeId) {
        xp = p.done[nodeId] ? 5 : 10;
        complete(nodeId, stars, xp);
      }
      setEnd({ stars, xp });
    } else {
      setI(i + 1);
      setShown(false);
    }
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || end) return;
    const h = (e: KeyboardEvent) => {
      const ae = document.activeElement;
      if (e.key === 'Enter' && !shown && (!ae || ae === document.body)) setShown(true);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 6, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
        <IconBtn icon="x" label="Quitter l'oral" onPress={onExit} />
        <View style={{ flex: 1 }}>
          <Bar value={end ? 1 : i / total} />
        </View>
        <T v="label">{end ? '' : `${i + 1}/${total}`}</T>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60, maxWidth: 760, width: '100%', alignSelf: 'center', gap: 16 }}>
        {!end && it ? (
          <>
            <T v="label">{title}</T>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-end' }}>
              <Nimbo mood={shown ? 'happy' : 'prof'} size={92} />
              <View style={{ flex: 1 }}>
                <Card style={{ borderBottomLeftRadius: 4 }}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    <Pill label={UNITS[it.unit - 1].ch ?? ''} />
                    {it.asked ? <Pill icon="mic" label="Posée en cours" color={t.amber} bg={t.amberSoft} /> : null}
                  </View>
                  <View style={{ marginTop: 8 }}>
                    <Rich text={it.q} size={21} heading terms />
                  </View>
                </Card>
              </View>
            </View>
            {!shown ? (
              <>
                <Card style={{ backgroundColor: t.goodSoft, borderColor: t.good }}>
                  <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                    <Icon name="mic" size={26} color={t.good} />
                    <View style={{ flex: 1 }}>
                      <T v="label" color={t.good}>
                        Réponds à voix haute d’abord
                      </T>
                      <T v="small">Définition, exemple concret, puis une limite ou une nuance. Ensuite seulement, regarde la réponse modèle.</T>
                    </View>
                  </View>
                </Card>
                <Btn label="Voir la réponse modèle" icon="eye" onPress={() => setShown(true)} full />
              </>
            ) : (
              <>
                <Card>
                  <T v="label" style={{ marginBottom: 6 }}>
                    Réponse modèle
                  </T>
                  <Rich text={it.a} size={16} terms />
                </Card>
                <View style={{ gap: 8 }}>
                  <T v="label">Points à citer pour avoir la note</T>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {it.keys.map((k) => (
                      <Pill key={k} label={k} icon="check" color={t.good} bg={t.goodSoft} />
                    ))}
                  </View>
                </View>
                <T v="small">As-tu cité la plupart de ces points ?</T>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Btn label="À revoir" v="secondary" icon="refresh" onPress={() => answer(false)} full />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Btn label="Je savais" v="good" icon="check" onPress={() => answer(true)} full />
                  </View>
                </View>
              </>
            )}
            <Btn
              label={i > 0 ? 'Question précédente' : 'Retour'}
              v="secondary"
              icon="left"
              onPress={() => {
                if (!i) return onExit();
                setI(i - 1);
                setShown(true);
              }}
              full
            />
          </>
        ) : null}

        {end ? (
          <View style={{ alignItems: 'center', gap: 14, paddingTop: 10 }}>
            <Confetti />
            <Nimbo mood={end.stars >= 2 ? 'cheer' : 'think'} size={150} />
            <T v="h1" center>
              {known}/{total} maîtrisées
            </T>
            <Stars n={end.stars} size={38} />
            {end.xp ? (
              <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: t.amberSoft, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}>
                <Icon name="bolt" size={18} color={t.amber} fill={t.amber} />
                <T v="label" color={t.amber}>
                  +{end.xp} XP
                </T>
              </View>
            ) : null}
            <T center>{known === total ? 'Tu es prêt pour cette partie.' : "Les questions « à revoir » sont gardées : retrouve-les dans l'onglet Oral blanc."}</T>
            <View style={{ alignSelf: 'stretch', marginTop: 8 }}>
              <Btn label="Terminer" onPress={onExit} full />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
