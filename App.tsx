import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { APP_NAME } from './src/brand';
import { PATH, UNITS, chapterMark } from './src/content';
import { startLive } from './src/content/live';
import { sourceFor } from './src/content/terms';
import { AdminScreen } from './src/screens/Admin';
import { LessonScreen } from './src/screens/Lesson';
import { OralItem, OralScreen, randomOral, reviewOral, unitOral } from './src/screens/Oral';
import { PathScreen, tipOfDay } from './src/screens/PathScreen';
import { ReaderScreen } from './src/screens/Reader';
import { ReviewScreen } from './src/screens/Review';
import { GlossaryScreen, MockScreen, ProfileScreen, ResourcesScreen } from './src/screens/Tabs';
import { ProgressProvider, currentNode, level, levelProgress, streak, useProgress } from './src/store';
import { ThemeProvider, unitColor, useTheme } from './src/theme';
import type { PathNode, Res } from './src/types';
import { Icon, IconName } from './src/ui/Icon';
import { Bar, Card, T, TermLinks, focusRing } from './src/ui/kit';
import { Nimbo } from './src/ui/Nimbo';
import { useBrowserBack } from './src/useBrowserBack';

type Tab = 'path' | 'mock' | 'res' | 'gloss' | 'me';
type Route = { k: 'home' } | { k: 'lesson'; node: PathNode } | { k: 'daily' } | { k: 'oral'; title: string; items: OralItem[]; nodeId?: string };

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'path', label: 'Parcours', icon: 'path' },
  { id: 'mock', label: 'Oral blanc', icon: 'mic' },
  { id: 'res', label: 'Sources', icon: 'learn' },
  { id: 'gloss', label: 'Glossaire', icon: 'book' },
  { id: 'me', label: 'Profil', icon: 'user' },
];

function webTag(name: string) {
  // <claude-share>, <claude-comment> and <claude-people> are drawn by the host page when it offers them.
  return Platform.OS === 'web' ? React.createElement(name as any, { key: name, style: { '--claude-height': '40px', '--claude-radius': '12px' } }) : null;
}

function TopBar() {
  const t = useTheme();
  const { p } = useProgress();
  const ins = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: ins.top, backgroundColor: t.surface, borderBottomWidth: 1, borderBottomColor: t.line }}>
      <View style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 6, flexWrap: 'wrap' }}>
        <Nimbo mood="happy" size={44} />
        <T v="h3" style={{ flexShrink: 1 }}>
          {APP_NAME}
        </T>
        <View style={{ flex: 1 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: t.amberSoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 }} accessible accessibilityLabel={`Série de ${streak(p.days)} jours`}>
          <Icon name="flame" size={17} color={t.amber} fill={t.amber} />
          <T v="label" color={t.amber}>
            {streak(p.days)}
          </T>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: t.amberSoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 }} accessible accessibilityLabel={`${p.xp} points d'expérience`}>
          <Icon name="bolt" size={17} color={t.amber} fill={t.amber} />
          <T v="label" color={t.amber}>
            {p.xp}
          </T>
        </View>
        {Platform.OS === 'web' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {webTag('claude-people')}
            {webTag('claude-comment')}
            {webTag('claude-share')}
          </View>
        ) : null}
      </View>
    </View>
  );
}

function NavItem({ tab, on, onPress, wide }: { tab: (typeof TABS)[number]; on: boolean; onPress: () => void; wide: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: on }}
      accessibilityLabel={tab.label}
      style={(s: any) => [
        wide
          ? { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 14, borderRadius: 14, backgroundColor: on ? t.goodSoft : s.hovered ? t.surface2 : 'transparent', borderWidth: on ? 2 : 0, borderColor: t.primary }
          : { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 2 },
        focusRing(s, t.primary),
      ]}
    >
      <Icon name={tab.icon} size={24} color={on ? t.primary : t.inkSoft} stroke={on ? 2.4 : 2} />
      <T v="label" color={on ? t.primary : t.inkSoft} style={{ fontSize: wide ? 15 : 12 }}>
        {tab.label}
      </T>
    </Pressable>
  );
}

function Stages({ onJump }: { onJump: (unit: number) => void }) {
  const t = useTheme();
  const { p } = useProgress();
  const cur = currentNode(p);
  return (
    <View style={{ gap: 2 }}>
      <T v="label" style={{ paddingHorizontal: 14, marginBottom: 6 }}>
        Les étapes
      </T>
      {UNITS.map((u) => {
        const nodes = PATH.filter((n) => n.unit === u.n);
        const done = nodes.every((n) => p.done[n.id]);
        const active = cur?.unit === u.n;
        return (
          <Pressable
            key={u.id}
            onPress={() => onJump(u.n)}
            accessibilityRole="button"
            accessibilityLabel={`${u.ch}, ${u.title}${done ? ', terminée' : active ? ', en cours' : ''}`}
            style={(s: any) => [{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40, paddingHorizontal: 14, borderRadius: 12, backgroundColor: active ? t.goodSoft : s.hovered ? t.surface2 : 'transparent' }, focusRing(s, t.primary)]}
          >
            <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? unitColor(u.n) : active ? t.primary : 'transparent', borderWidth: done || active ? 0 : 2, borderColor: t.line }}>
              {done ? (
                <Icon name="check" size={14} color="#fff" stroke={3.5} />
              ) : (
                <T v="label" color={active ? t.onPrimary : t.inkSoft} style={{ fontSize: 12, lineHeight: 14 }}>
                  {chapterMark(u)}
                </T>
              )}
            </View>
            <T v="small" color={active || done ? t.ink : t.inkSoft} style={{ flex: 1, fontWeight: active ? '700' : '500' }} numberOfLines={1}>
              {u.title}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

function Side() {
  const t = useTheme();
  const { p } = useProgress();
  return (
    <View style={{ width: 300, gap: 14, paddingTop: 12 }}>
      <Card>
        <T v="label">Ta progression</T>
        <T v="h2" style={{ marginTop: 4 }}>
          Niveau {level(p.xp)}
        </T>
        <View style={{ marginVertical: 8 }}>
          <Bar value={levelProgress(p.xp)} />
        </View>
        <T v="small">
          {p.xp} XP · série de {streak(p.days)} jour{streak(p.days) > 1 ? 's' : ''}
        </T>
      </Card>
      <Card style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Nimbo mood="think" size={64} />
          <T v="label" color={t.good}>
            Astuce du jour
          </T>
        </View>
        <T v="small" color={t.ink}>
          {tipOfDay()}
        </T>
      </Card>
    </View>
  );
}

function Shell() {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const ins = useSafeAreaInsets();
  const wide = width >= 900;
  const huge = width >= 1240;
  const { p } = useProgress();
  const [tab, setTab] = useState<Tab>('path');
  const [route, setRoute] = useState<Route>({ k: 'home' });
  const [resUnit, setResUnit] = useState(0);
  const [jump, setJump] = useState<{ unit: number; n: number } | null>(null);
  // the source being read, shown above the tabs so the list keeps its place
  const [reading, setReading] = useState<Res | null>(null);
  const closeReader = useCallback(() => setReading(null), []);
  // words touched inside a lesson or an oral open their source on top of it
  const links = useMemo(
    () => ({
      open: (word: string) => {
        const r = sourceFor(word);
        if (r) setReading(r);
      },
      busy: !!reading,
    }),
    [reading],
  );

  const open = useCallback((node: PathNode) => {
    if (node.kind === 'lesson') setRoute({ k: 'lesson', node });
    else if (node.kind === 'oral') setRoute({ k: 'oral', title: `L'oral du prof · ${UNITS[node.unit - 1].title}`, items: unitOral(node.unit), nodeId: node.id });
    else setRoute({ k: 'oral', title: 'Oral blanc final', items: randomOral(10), nodeId: node.id });
  }, []);

  const home = useCallback(() => setRoute({ k: 'home' }), []);
  const daily = useCallback(() => setRoute({ k: 'daily' }), []);

  // Back closes the source being read, then the lesson, then the tab.
  const depth = (reading ? 1 : 0) + (route.k !== 'home' ? 1 : 0) + (tab !== 'path' ? 1 : 0);
  const up = useCallback(() => {
    if (reading) setReading(null);
    else if (route.k !== 'home') setRoute({ k: 'home' });
    else setTab('path');
  }, [route, reading]);
  useBrowserBack(depth, up);

  useEffect(() => {
    if (Platform.OS !== 'android' || reading) return; // the reader handles back itself
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!depth) return false;
      up();
      return true;
    });
    return () => sub.remove();
  }, [depth, up, reading]);

  const bar = <StatusBar style={t.mode === 'dark' ? 'light' : 'dark'} />;

  /** A screen, with the source being read laid over it: the screen keeps its place. */
  const withReader = (screen: React.ReactNode, back?: string) => (
    <TermLinks.Provider value={links}>
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        {bar}
        <View
          style={[{ flex: 1 }, reading && Platform.OS === 'web' ? ({ visibility: 'hidden' } as any) : null]}
          accessibilityElementsHidden={!!reading}
          importantForAccessibility={reading ? 'no-hide-descendants' : 'auto'}
        >
          {screen}
        </View>
        {reading ? (
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: t.bg, paddingTop: ins.top, paddingBottom: ins.bottom }}>
            <ReaderScreen key={reading.u} res={reading} onExit={closeReader} back={back} />
          </View>
        ) : null}
      </View>
    </TermLinks.Provider>
  );

  if (route.k === 'lesson') {
    return withReader(
      <View style={{ flex: 1, paddingTop: ins.top, paddingBottom: ins.bottom }}>
        <LessonScreen
          key={route.node.id}
          node={route.node}
          onExit={home}
          onOpenRes={(u) => {
            setResUnit(u);
            setTab('res');
            home();
          }}
        />
      </View>,
      'Retour à la leçon',
    );
  }
  if (route.k === 'oral') {
    return withReader(
      <View style={{ flex: 1, paddingTop: ins.top, paddingBottom: ins.bottom }}>
        <OralScreen key={route.title + route.items.length} title={route.title} items={route.items} nodeId={route.nodeId} onExit={home} />
      </View>,
      'Retour à l’oral',
    );
  }

  if (route.k === 'daily') {
    return withReader(
      <View style={{ flex: 1, paddingTop: ins.top, paddingBottom: ins.bottom }}>
        <ReviewScreen onExit={home} />
      </View>,
      'Retour à la révision',
    );
  }

  const content = (
    <View style={{ flex: 1 }}>
      {tab === 'path' ? <PathScreen wide={wide} onOpen={open} onDaily={daily} jump={jump} /> : null}
      {tab === 'mock' ? (
        <MockScreen
          onDaily={daily}
          onRandom={() => setRoute({ k: 'oral', title: 'Oral blanc', items: randomOral(10) })}
          onReview={() => setRoute({ k: 'oral', title: 'Mes questions à revoir', items: reviewOral(p.review) })}
        />
      ) : null}
      {tab === 'res' ? <ResourcesScreen unit={resUnit} setUnit={setResUnit} onOpen={setReading} /> : null}
      {tab === 'gloss' ? <GlossaryScreen /> : null}
      {tab === 'me' ? <ProfileScreen /> : null}
    </View>
  );

  return withReader(
    <View style={{ flex: 1 }}>
      <TopBar />
      {wide ? (
        <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 20, paddingHorizontal: 16 }}>
          <ScrollView style={{ width: 250, flexGrow: 0 }} contentContainerStyle={{ paddingVertical: 14, gap: 18 }}>
            <View accessibilityRole="tablist" style={{ gap: 4 }}>
              {TABS.map((x) => (
                <NavItem key={x.id} tab={x} wide on={tab === x.id} onPress={() => setTab(x.id)} />
              ))}
            </View>
            <Stages
              onJump={(u) => {
                setTab('path');
                setJump((j) => ({ unit: u, n: (j?.n ?? 0) + 1 }));
              }}
            />
          </ScrollView>
          <View style={{ flex: 1, maxWidth: 780 }}>{content}</View>
          {huge && tab === 'path' ? <Side /> : null}
        </View>
      ) : (
        <>
          <View style={{ flex: 1 }}>{content}</View>
          <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: t.surface, borderTopWidth: 1, borderTopColor: t.line, paddingBottom: ins.bottom }}>
            {TABS.map((x) => (
              <NavItem key={x.id} tab={x} wide={false} on={tab === x.id} onPress={() => setTab(x.id)} />
            ))}
          </View>
        </>
      )}
    </View>,
  );
}

// The website opened with #admin shows the admin panel instead of the course.
const ADMIN = Platform.OS === 'web' && typeof window !== 'undefined' && window.location.hash === '#admin';

export default function App() {
  useEffect(() => {
    void startLive();
  }, []);
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        {ADMIN ? (
          <AdminScreen />
        ) : (
          <ProgressProvider>
            <Shell />
          </ProgressProvider>
        )}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
