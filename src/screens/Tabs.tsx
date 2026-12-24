import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { PRIVACY_URL } from '../brand';
import { useLiveVersion } from '../content/live';
import { GLOSSARY, PATH, UNITS } from '../content';
import { level, levelProgress, streak, useProgress } from '../store';
import { F, unitColor, useTheme } from '../theme';
import type { Res, ResKind } from '../types';
import { Icon, IconName } from '../ui/Icon';
import { Bar, Btn, Card, ExtLink, Pill, T, focusRing } from '../ui/kit';
import { Nimbo } from '../ui/Nimbo';
import { KIND_NAME } from './Reader';
import { DailyCard } from './Review';

function Page({ children, title, sub }: { children: React.ReactNode; title: string; sub?: string }) {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60, maxWidth: 760, width: '100%', alignSelf: 'center', gap: 14 }} keyboardShouldPersistTaps="handled">
      <View style={{ gap: 2, marginTop: 4 }}>
        <T v="h1">{title}</T>
        {sub ? <T v="small">{sub}</T> : null}
      </View>
      {children}
    </ScrollView>
  );
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={(s: any) => [{ minHeight: 44, paddingHorizontal: 14, borderRadius: 14, borderWidth: 2, borderColor: on ? t.primary : t.line, backgroundColor: on ? t.goodSoft : t.surface, alignItems: 'center', justifyContent: 'center' }, focusRing(s, t.primary)]}
    >
      <T v="label" color={on ? t.good : t.inkSoft}>
        {label}
      </T>
    </Pressable>
  );
}

// ---------------- Sources ----------------
const KIND: { k: ResKind | 'all'; label: string; icon: IconName }[] = [
  { k: 'all', label: 'Tout', icon: 'layers' },
  { k: 'video', label: 'Vidéos', icon: 'play' },
  { k: 'doc', label: 'Docs', icon: 'doc' },
  { k: 'qa', label: 'Stack Overflow', icon: 'qa' },
  { k: 'reddit', label: 'Reddit', icon: 'forum' },
  { k: 'learn', label: 'Pratique', icon: 'learn' },
];
const KIND_ICON = Object.fromEntries(KIND.map((x) => [x.k, x.icon])) as Record<string, IconName>;

export function ResourcesScreen({ unit, setUnit, onOpen }: { unit: number; setUnit: (n: number) => void; onOpen: (r: Res) => void }) {
  const t = useTheme();
  const [kind, setKind] = useState<ResKind | 'all'>('all');
  useLiveVersion(); // the admin's videos can arrive after the first render
  const units = unit === 0 ? UNITS : [UNITS[unit - 1]];
  const count = units.reduce((a, u) => a + u.res.filter((r) => kind === 'all' || r.k === kind).length, 0);
  return (
    <Page title="Sources" sub="Docs officielles, vidéos, Stack Overflow, Reddit. Tout se lit et se regarde ici, sans quitter Nimbo.">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Chip label="Toutes les unités" on={unit === 0} onPress={() => setUnit(0)} />
        {UNITS.map((u) => (
          <Chip key={u.id} label={u.title} on={unit === u.n} onPress={() => setUnit(u.n)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {KIND.map((x) => (
          <Chip key={x.k} label={x.label} on={kind === x.k} onPress={() => setKind(x.k)} />
        ))}
      </ScrollView>
      <T v="label">{count} ressources</T>
      {units.map((u) => {
        const list = u.res.filter((r) => kind === 'all' || r.k === kind);
        if (!list.length) return null;
        return (
          <View key={u.id} style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
              <View style={{ width: 8, height: 22, borderRadius: 4, backgroundColor: unitColor(u.n) }} />
              <T v="h3">
                {u.ch} · {u.title}
              </T>
            </View>
            {list.map((r, i) => (
              <Pressable
                key={r.u + i}
                onPress={() => onOpen(r)}
                accessibilityRole="button"
                accessibilityLabel={`${r.t}, ${KIND_NAME[r.k]}, ${r.src}. S'ouvre dans Nimbo.`}
                style={(s: any) => [{ borderRadius: 16, borderWidth: 1, borderColor: t.line, backgroundColor: s.pressed || s.hovered ? t.surface2 : t.surface, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 }, focusRing(s, t.primary)]}
              >
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: t.goodSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={KIND_ICON[r.k]} size={22} color={t.good} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <T v="body" style={{ fontWeight: '600', fontSize: 15, lineHeight: 21 }}>
                    {r.t}
                  </T>
                  <T v="small">
                    {r.src} · {KIND_NAME[r.k]} · {r.lang}
                  </T>
                </View>
                <Icon name="right" size={18} color={t.inkSoft} />
              </Pressable>
            ))}
          </View>
        );
      })}
    </Page>
  );
}

// ---------------- Glossaire ----------------
const HOME = Object.fromEntries(UNITS.map((u) => [u.id, u]));

export function GlossaryScreen() {
  const t = useTheme();
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return GLOSSARY.filter((g) => !s || `${g.fr} ${g.en} ${g.d}`.toLowerCase().includes(s)).sort((a, b) => a.fr.localeCompare(b.fr, 'fr'));
  }, [q]);
  return (
    <Page title="Glossaire" sub="Le mot en français, en anglais, et ce qu'il veut dire. Pratique avant l'oral.">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 2, borderColor: t.line, borderRadius: 16, backgroundColor: t.surface, paddingHorizontal: 14 }}>
        <Icon name="search" size={20} color={t.inkSoft} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Chercher un mot : hyperviseur, SLA…"
          placeholderTextColor={t.inkSoft}
          accessibilityLabel="Chercher dans le glossaire"
          style={[{ flex: 1, minHeight: 50, fontSize: 16, color: t.ink, fontFamily: F.body }, Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null]}
        />
      </View>
      <T v="label">{list.length} termes</T>
      {list.map((g) => (
        <Card key={g.fr + g.en} pad={14} style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <T v="h3">{g.fr}</T>
            <Pill label={g.en} />
          </View>
          <T v="body" style={{ fontSize: 15, lineHeight: 22 }}>
            {g.d}
          </T>
          <T v="label" color={unitColor(HOME[g.u].n)}>
            {HOME[g.u].ch} · {HOME[g.u].title}
          </T>
        </Card>
      ))}
      {list.length === 0 ? <T center>Aucun terme ne correspond. Essaie un autre mot.</T> : null}
    </Page>
  );
}

// ---------------- Oral blanc ----------------
export function MockScreen({ onRandom, onReview, onDaily }: { onRandom: () => void; onReview: () => void; onDaily: () => void }) {
  const t = useTheme();
  const { p } = useProgress();
  const n = p.review.length;
  return (
    <Page title="Oral blanc" sub="L'entraînement le plus proche du vrai oral.">
      <DailyCard onStart={onDaily} />
      <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Nimbo mood="prof" size={88} />
        <View style={{ flex: 1, gap: 8 }}>
          <T v="h3">10 questions au hasard</T>
          <T v="small">Tirées de toutes les unités. Réponds à voix haute, puis compare avec la réponse modèle.</T>
          <Btn label="Commencer" icon="mic" onPress={onRandom} />
        </View>
      </Card>
      <Card style={{ gap: 8 }}>
        <T v="h3">Mes questions à revoir</T>
        <T v="small">{n ? `${n} question${n > 1 ? 's' : ''} marquée${n > 1 ? 's' : ''} « à revoir ».` : 'Quand tu choisis « À revoir » après une réponse, la question arrive ici.'}</T>
        <Btn label="Revoir maintenant" v="secondary" icon="refresh" disabled={!n} onPress={onReview} />
      </Card>
      <Card style={{ gap: 10 }}>
        <T v="h3">Comment répondre à un prof</T>
        {[
          ['1', 'Définis en une phrase.', 'Même simple : « Un conteneur est une application isolée avec ses dépendances. »'],
          ['2', 'Donne un exemple vécu.', 'VirtualBox, Docker, Swarm : cite ce que tu as installé toi-même.'],
          ['3', 'Compare ou nuance.', '« Contrairement à une VM, il partage le noyau de l’hôte. »'],
          ['4', "Si tu ne sais pas, raisonne à voix haute.", 'Le prof note la logique, pas seulement le mot juste.'],
        ].map(([k, a, b]) => (
          <View key={k} style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center' }}>
              <T v="label" color={t.onPrimary}>
                {k}
              </T>
            </View>
            <View style={{ flex: 1 }}>
              <T v="body" style={{ fontWeight: '600' }}>
                {a}
              </T>
              <T v="small">{b}</T>
            </View>
          </View>
        ))}
      </Card>
    </Page>
  );
}

// ---------------- Profil ----------------
export function ProfileScreen() {
  const t = useTheme();
  const { p, sync, setFree, reset } = useProgress();
  const [confirm, setConfirm] = useState(false);
  const acc = p.answered ? Math.round((p.correct / p.answered) * 100) : 0;
  const done = PATH.filter((n) => p.done[n.id]).length;
  const stars = Object.values(p.done).reduce((a, d) => a + d.s, 0);
  const syncText: Record<string, string> = {
    local: 'Ta progression est enregistrée sur cet appareil.',
    loading: 'Connexion à ta sauvegarde…',
    synced: 'Ta progression est enregistrée sur ton compte : tu la retrouves sur tous tes appareils.',
    offline: "La sauvegarde du compte n'a pas répondu. Ta progression reste sur cet appareil.",
  };
  const stat = (icon: IconName, v: string, l: string, c: string) => (
    <View style={{ flex: 1, minWidth: 140, borderRadius: 18, borderWidth: 1, borderColor: t.line, backgroundColor: t.surface, padding: 14, gap: 4 }}>
      <Icon name={icon} size={24} color={c} fill={icon === 'flame' || icon === 'bolt' || icon === 'star' ? c : 'none'} />
      <T v="h2">{v}</T>
      <T v="small">{l}</T>
    </View>
  );
  return (
    <Page title="Profil">
      <Card style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Nimbo mood="happy" size={80} />
          <View style={{ flex: 1, gap: 4 }}>
            <T v="h2">Niveau {level(p.xp)}</T>
            <T v="small">{p.xp} XP au total</T>
            <Bar value={levelProgress(p.xp)} height={12} />
          </View>
        </View>
      </Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {stat('flame', `${streak(p.days)} j`, 'Série en cours', t.amber)}
        {stat('check', `${done}/${PATH.length}`, 'Étapes terminées', t.good)}
        {stat('star', String(stars), 'Étoiles gagnées', t.amber)}
        {stat('bulb', p.answered ? `${acc} %` : '—', 'Bonnes réponses', t.primary)}
      </View>
      <Card style={{ gap: 6 }}>
        <T v="h3">Sauvegarde</T>
        <T v="small">{syncText[sync]}</T>
      </Card>
      <Card style={{ gap: 10 }}>
        <T v="h3">Mode libre</T>
        <T v="small">Débloque toutes les étapes pour réviser dans l’ordre que tu veux. Ta progression reste enregistrée.</T>
        <Btn label={p.free ? 'Désactiver le mode libre' : 'Activer le mode libre'} v="secondary" onPress={() => setFree(!p.free)} />
      </Card>
      <Card style={{ gap: 10 }}>
        <T v="h3">Recommencer à zéro</T>
        {!confirm ? (
          <Btn label="Effacer ma progression" v="secondary" onPress={() => setConfirm(true)} />
        ) : (
          <>
            <T v="small" color={t.bad}>
              Cela efface tes XP, tes étoiles et ta série. Tu es sûr ?
            </T>
            <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
              <Btn
                label="Oui, tout effacer"
                v="danger"
                onPress={() => {
                  reset();
                  setConfirm(false);
                }}
              />
              <Btn label="Annuler" v="secondary" onPress={() => setConfirm(false)} />
            </View>
          </>
        )}
      </Card>
      <Card style={{ gap: 8 }}>
        <T v="h3">Confidentialité</T>
        <T v="small">
          Aucun compte à créer, aucune publicité, aucun outil de suivi. Sur téléphone, ta progression reste sur ton appareil. Sur le web, elle reste dans ton navigateur (et dans ton espace privé si tu es connecté à claude.ai). Les sources s’affichent dans Nimbo ; les vidéos et pages de sites tiers (YouTube, Reddit…) s’y chargent avec leurs propres règles et cookies.
        </T>
        {PRIVACY_URL ? (
          <ExtLink url={PRIVACY_URL} label="Lire la politique de confidentialité" style={{ minHeight: 44, justifyContent: 'center', borderRadius: 10 }}>
            <T v="label" color={t.primary}>
              Lire la politique complète
            </T>
          </ExtLink>
        ) : null}
      </Card>
    </Page>
  );
}
