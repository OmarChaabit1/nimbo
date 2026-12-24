import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import { APP_NAME } from '../brand';
import { PATH, UNITS } from '../content';
import { currentNode, level, streak, unlocked, useProgress } from '../store';
import { F, unitColor, useTheme } from '../theme';
import type { PathNode } from '../types';
import { Art } from '../ui/Art';
import { Icon, IconName } from '../ui/Icon';
import { Bar, Btn, T, focusRing, shade } from '../ui/kit';
import { usePulse } from '../ui/motion';
import { Nimbo } from '../ui/Nimbo';
import { Stars } from '../ui/Stars';
import { DailyCard } from './Review';

const OFFSETS = [0, 46, 66, 46, 0, -46, -66, -46];
const ICON: Record<PathNode['kind'], IconName> = { lesson: 'book', oral: 'mic', review: 'trophy' };

function NodeButton({ node, idx, state, color, stars, onPress }: { node: PathNode; idx: number; state: 'done' | 'current' | 'open' | 'locked'; color: string; stars: number; onPress: () => void }) {
  const t = useTheme();
  const pulse = usePulse();
  const size = 76;
  const bg = state === 'locked' ? t.locked : color;
  const edge = state === 'locked' ? t.lockedDeep : shade(color);
  return (
    <View style={{ alignItems: 'center', transform: [{ translateX: OFFSETS[idx % OFFSETS.length] }], marginVertical: 10 }}>
      {state === 'current' ? (
        <View style={{ marginBottom: 8, backgroundColor: t.surface, borderWidth: 2, borderColor: color, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 }}>
          <T v="label" color={color === t.surface ? t.ink : t.primary}>
            COMMENCER
          </T>
        </View>
      ) : null}
      <View style={{ width: size + 24, height: size + 24, alignItems: 'center', justifyContent: 'center' }}>
        {state === 'current' ? (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              width: size + 12,
              height: size + 12,
              borderRadius: (size + 12) / 2,
              borderWidth: 4,
              borderColor: color,
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.28] }) }],
            }}
          />
        ) : null}
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`${node.label}, ${state === 'done' ? `terminé, ${stars} étoiles` : state === 'locked' ? 'verrouillé' : 'à faire'}`}
          style={(s: any) => [
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: bg,
              borderBottomWidth: s.pressed ? 2 : 8,
              borderBottomColor: edge,
              marginTop: s.pressed ? 6 : 0,
              alignItems: 'center',
              justifyContent: 'center',
            },
            focusRing(s, t.primary),
          ]}
        >
          {state === 'locked' ? <Icon name="lock" size={30} color={t.inkSoft} /> : state === 'done' ? <Icon name="check" size={36} color="#fff" stroke={3.5} /> : <Icon name={ICON[node.kind]} size={34} color="#fff" />}
        </Pressable>
      </View>
      {/* the name is tappable too; screen readers and keyboards use the round button above */}
      <Pressable onPress={onPress} {...({ tabIndex: -1, 'aria-hidden': true } as any)} style={{ maxWidth: 190, alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingBottom: 4 }}>
        <T v="label" center color={state === 'locked' ? t.inkSoft : t.ink}>
          {node.label}
        </T>
        {state === 'done' ? <Stars n={stars} size={16} /> : null}
      </Pressable>
    </View>
  );
}

const TIPS = [
  "Dis la réponse à voix haute avant de regarder : c'est ce que le prof te demandera.",
  'Pour chaque notion, prépare un exemple concret. Un exemple vaut dix définitions.',
  'Une réponse orale solide : définition, exemple, limite ou nuance.',
  "Tu ne comprends pas un terme ? Ouvre l'onglet Glossaire, il donne le mot en français et en anglais.",
  "Fais un petit effort chaque jour : 10 minutes par jour battent 2 heures la veille de l'examen.",
  'Relie chaque notion à tes TP : VirtualBox, Docker, Swarm. Le prof adore ça.',
  "Ne t'excuse pas de ne pas savoir : dis ce que tu sais, puis raisonne à voix haute.",
];

export function tipOfDay(): string {
  const d = new Date();
  const day = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
  return TIPS[day % TIPS.length];
}

/** Where the path was left, so that closing a lesson comes back to the same place. */
let place = 0;

export function PathScreen({ wide, onOpen, onDaily, jump }: { wide: boolean; onOpen: (n: PathNode) => void; onDaily: () => void; jump: { unit: number; n: number } | null }) {
  const t = useTheme();
  const { p } = useProgress();
  const scroll = useRef<any>(null);
  const ys = useRef<Record<number, number>>({});
  const goBackTo = useRef(place);
  const [msg, setMsg] = useState<string | null>(null);
  const cur = currentNode(p);
  const st = streak(p.days);

  useEffect(() => {
    if (jump && ys.current[jump.unit] !== undefined) scroll.current?.scrollTo({ y: Math.max(0, ys.current[jump.unit] - 8), animated: true });
  }, [jump]);

  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(() => setMsg(null), 2600);
    return () => clearTimeout(id);
  }, [msg]);

  const open = (n: PathNode) => {
    if (!unlocked(p, n.id)) {
      setMsg('Termine d\'abord l\'étape précédente. (Le mode libre du profil débloque tout.)');
      return;
    }
    onOpen(n);
  };

  const doneCount = PATH.filter((n) => p.done[n.id]).length;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        ref={scroll}
        contentContainerStyle={{ paddingBottom: 60 }}
        scrollEventThrottle={32}
        onScroll={(e) => {
          // a closed path still sends one last event on the web, with no height
          if (!goBackTo.current && e.nativeEvent.layoutMeasurement.height) place = e.nativeEvent.contentOffset.y;
        }}
        onContentSizeChange={(_, h) => {
          if (!goBackTo.current || h < goBackTo.current) return;
          scroll.current?.scrollTo({ y: goBackTo.current, animated: false });
          goBackTo.current = 0;
        }}
      >
        <View style={{ maxWidth: 760, width: '100%', alignSelf: 'center' }}>
          {/* hero */}
          <View style={{ backgroundColor: t.hero, borderRadius: wide ? 24 : 0, marginTop: wide ? 8 : 0, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 14, overflow: 'hidden' }}>
            <Nimbo mood={cur ? 'happy' : 'cheer'} size={wide ? 120 : 96} />
            <View style={{ flex: 1, gap: 8 }}>
              <T v="h2" color={t.onHero}>
                {cur ? (doneCount === 0 ? `Bienvenue dans ${APP_NAME}` : st > 1 ? `${st} jours de suite, continue !` : 'Content de te revoir') : 'Parcours terminé !'}
              </T>
              <T v="small" color={t.heroSoft}>
                {cur ? `Prochaine étape : ${cur.label}` : "Tu as tout fini. Refais l'Oral blanc pour t'entraîner."}
              </T>
              {cur ? <Btn label={doneCount === 0 ? 'Commencer' : 'Continuer'} onPress={() => open(cur)} icon="play" /> : null}
              <View style={{ marginTop: 4 }}>
                <Bar value={doneCount / PATH.length} color="#7ff0e4" track="rgba(255,255,255,0.18)" height={10} />
                <T v="label" color={t.heroSoft} style={{ marginTop: 4 }}>
                  {doneCount}/{PATH.length} étapes · niveau {level(p.xp)}
                </T>
              </View>
            </View>
          </View>

          <DailyCard onStart={onDaily} style={{ marginTop: 14, marginHorizontal: wide ? 0 : 12 }} />

          {/* units */}
          {UNITS.map((u) => {
            const nodes = PATH.filter((n) => n.unit === u.n);
            const color = unitColor(u.n);
            const doneIn = nodes.filter((n) => p.done[n.id]).length;
            return (
              <View key={u.id} onLayout={(e) => (ys.current[u.n] = e.nativeEvent.layout.y)} style={{ marginTop: 22 }}>
                <View style={{ marginHorizontal: wide ? 0 : 12, borderRadius: 22, backgroundColor: color, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 6, borderBottomColor: shade(color), overflow: 'hidden' }}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <T v="label" color="rgba(255,255,255,0.85)">
                      {u.ch} · {doneIn}/{nodes.length}
                    </T>
                    <T v="h2" color="#fff">
                      {u.title}
                    </T>
                    <T v="small" color="rgba(255,255,255,0.88)">
                      {u.tag}
                    </T>
                  </View>
                  <Art k={u.art} size={wide ? 124 : 100} />
                </View>
                <View style={{ alignItems: 'center', paddingTop: 10 }}>
                  {nodes.map((n, k) => {
                    const done = !!p.done[n.id];
                    const state = done ? 'done' : cur?.id === n.id ? 'current' : unlocked(p, n.id) ? 'open' : 'locked';
                    return <NodeButton key={n.id} node={n} idx={k} state={state} color={color} stars={p.done[n.id]?.s ?? 0} onPress={() => open(n)} />;
                  })}
                </View>
              </View>
            );
          })}

          <View style={{ alignItems: 'center', gap: 8, marginTop: 30, paddingHorizontal: 20 }}>
            <Nimbo mood="prof" size={90} />
            <T v="small" center>
              Fin du parcours. Les sources de chaque chapitre sont dans l’onglet Sources.
            </T>
          </View>
        </View>
      </ScrollView>
      {msg ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: 16, right: 16, bottom: 18, alignItems: 'center' }}>
          <View style={{ backgroundColor: t.navyDeep, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, maxWidth: 460 }} accessibilityLiveRegion="polite">
            <T v="small" color="#fff" style={{ fontFamily: F.body }}>
              {msg}
            </T>
          </View>
        </View>
      ) : null}
    </View>
  );
}
