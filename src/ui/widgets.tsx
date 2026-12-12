import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { Widget } from '../types';
import { F, useTheme } from '../theme';
import { Btn, Card, focusRing, T } from './kit';

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={(s: any) => [
        { minHeight: 44, paddingHorizontal: 14, borderRadius: 14, borderWidth: 2, borderColor: on ? t.primary : t.line, backgroundColor: on ? t.goodSoft : t.surface, alignItems: 'center', justifyContent: 'center' },
        focusRing(s, t.primary),
      ]}
    >
      <T v="label" color={on ? t.good : t.inkSoft}>
        {label}
      </T>
    </Pressable>
  );
}

// ---------- who manages what ----------
const LAYERS = ['Application', 'Données', 'Runtime', 'Middleware', "Système d'exploitation", 'Virtualisation', 'Serveurs', 'Stockage', 'Réseau'];
const MODELS: { id: string; label: string; you: number; note: string }[] = [
  { id: 'site', label: 'Sur site', you: 9, note: "Tu achètes et gères tout, du câble réseau à l'application." },
  { id: 'iaas', label: 'IaaS', you: 5, note: "Le fournisseur s'arrête à la virtualisation. L'OS et tout ce qui est au-dessus : c'est toi." },
  { id: 'paas', label: 'PaaS', you: 2, note: 'Tu apportes ton application et tes données. La plateforme gère le reste.' },
  { id: 'saas', label: 'SaaS', you: 1, note: 'Le logiciel est fini. Il te reste tes données, tes comptes et leurs droits.' },
];

function Stack() {
  const t = useTheme();
  const [m, setM] = useState('iaas');
  const model = MODELS.find((x) => x.id === m)!;
  // Application and Données are the top two layers; SaaS keeps only Données.
  const yours = (i: number) => (m === 'saas' ? i === 1 : i < model.you);
  return (
    <Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {MODELS.map((x) => (
          <Chip key={x.id} label={x.label} on={m === x.id} onPress={() => setM(x.id)} />
        ))}
      </View>
      <View style={{ gap: 5 }}>
        {LAYERS.map((l, i) => (
          <View key={l} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 36, borderRadius: 10, paddingHorizontal: 12, backgroundColor: yours(i) ? t.primary : t.navy, justifyContent: 'space-between' }}>
            <T v="label" color="#fff">
              {l}
            </T>
            <T v="label" color="rgba(255,255,255,0.85)">
              {yours(i) ? 'Toi' : 'Fournisseur'}
            </T>
          </View>
        ))}
      </View>
      <T v="small" style={{ marginTop: 12 }}>
        {model.note}
      </T>
    </Card>
  );
}

// ---------- VM or container ----------
function Block({ label, bg, fg = '#fff' }: { label: string; bg: string; fg?: string }) {
  return (
    <View style={{ minHeight: 32, borderRadius: 8, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
      <T v="label" color={fg} center>
        {label}
      </T>
    </View>
  );
}

function VmVsContainer() {
  const t = useTheme();
  const col = (title: string, rows: React.ReactNode, foot: string) => (
    <View style={{ flex: 1, minWidth: 240, gap: 6 }}>
      <T v="h3">{title}</T>
      <View style={{ gap: 5 }}>{rows}</View>
      <T v="small">{foot}</T>
    </View>
  );
  const three = (inner: (i: number) => React.ReactNode) => (
    <View style={{ flexDirection: 'row', gap: 5 }}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={{ flex: 1, gap: 3 }}>
          {inner(i)}
        </View>
      ))}
    </View>
  );
  return (
    <Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18 }}>
        {col(
          'Machines virtuelles',
          <>
            {three(() => (
              <>
                <Block label="App" bg={t.primary} />
                <Block label="Libs" bg={t.navy} />
                <Block label="OS invité" bg={t.bad} />
              </>
            ))}
            <Block label="Hyperviseur" bg={t.navyDeep} />
            <Block label="Matériel" bg={t.inkSoft} />
          </>,
          'Chaque VM embarque un OS complet : des Go, démarrage en minutes.',
        )}
        {col(
          'Conteneurs',
          <>
            {three(() => (
              <>
                <Block label="App" bg={t.primary} />
                <Block label="Libs" bg={t.navy} />
              </>
            ))}
            <Block label="Docker" bg={t.navyDeep} />
            <Block label="OS hôte (un seul noyau)" bg={t.bad} />
            <Block label="Matériel" bg={t.inkSoft} />
          </>,
          "Ils partagent le noyau de l'hôte : des Mo, démarrage en secondes.",
        )}
      </View>
    </Card>
  );
}

// ---------- the user's cluster ----------
const NODES = [
  { id: 'master', role: 'manager' },
  { id: 'worker-1', role: 'worker' },
  { id: 'worker-2', role: 'worker' },
];

function Cluster() {
  const t = useTheme();
  const [rep, setRep] = useState(3);
  const [down, setDown] = useState<string | null>(null);
  const alive = NODES.filter((n) => n.id !== down);
  const placed: Record<string, number> = {};
  NODES.forEach((n) => (placed[n.id] = 0));
  for (let i = 0; i < rep; i++) placed[alive[i % alive.length].id]++;
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
        <T v="label">Réplicas du service web</T>
        <Btn label="−" small v="secondary" onPress={() => setRep((r) => Math.max(1, r - 1))} a11y="Moins de réplicas" />
        <T v="h3">{rep}</T>
        <Btn label="+" small v="secondary" onPress={() => setRep((r) => Math.min(6, r + 1))} a11y="Plus de réplicas" />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {NODES.map((n) => {
          const dead = n.id === down;
          const canFail = n.role === 'worker';
          return (
            <Pressable
              key={n.id}
              disabled={!canFail}
              onPress={() => setDown(dead ? null : n.id)}
              accessibilityRole="button"
              accessibilityLabel={`${n.id}, ${n.role}${dead ? ', en panne' : ''}${canFail ? '. Touche pour simuler une panne.' : ''}`}
              style={(s: any) => [{ flex: 1, minWidth: 130, borderRadius: 16, borderWidth: 2, borderColor: dead ? t.bad : t.line, backgroundColor: dead ? t.badSoft : t.surface2, padding: 10, gap: 8 }, focusRing(s, t.primary)]}
            >
              <T v="label" color={dead ? t.bad : t.ink}>
                {n.id} · {n.role === 'manager' ? 'manager' : 'worker'}
              </T>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, minHeight: 28 }}>
                {dead ? (
                  <T v="label" color={t.bad}>
                    en panne
                  </T>
                ) : (
                  Array.from({ length: placed[n.id] }).map((_, i) => <View key={i} style={{ width: 26, height: 26, borderRadius: 6, backgroundColor: t.primary }} />)
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
      <T v="small" style={{ marginTop: 12 }}>
        {down ? `${down} est tombé : l'orchestrateur relance ses conteneurs sur les ${alive.length} nœuds restants. Retouche-le pour le rallumer.` : 'Touche un worker pour simuler une panne et regarde les conteneurs bouger.'}
      </T>
    </Card>
  );
}

// ---------- SLA calculator ----------
const SLAS = [99, 99.9, 99.95, 99.99, 99.999];

export function fmtDown(sec: number): string {
  if (sec >= 86400) {
    const d = Math.floor(sec / 86400);
    const h = Math.round((sec % 86400) / 3600);
    return h === 24 ? `${d + 1} j` : `${d} j ${h} h`;
  }
  if (sec >= 3600) {
    let h = Math.floor(sec / 3600);
    let m = Math.round((sec % 3600) / 60);
    if (m === 60) {
      h++;
      m = 0;
    }
    return `${h} h ${m} min`;
  }
  if (sec >= 60) return `${Math.floor(sec / 60)} min ${Math.round(sec % 60)} s`;
  return `${sec.toFixed(1)} s`;
}

function Sla() {
  const t = useTheme();
  const [a, setA] = useState(99.9);
  const lost = 1 - a / 100;
  const rows: [string, number][] = [
    ['par an', lost * 365 * 86400],
    ['par mois', lost * 30 * 86400],
    ['par jour', lost * 86400],
  ];
  return (
    <Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {SLAS.map((x) => (
          <Chip key={x} label={`${String(x).replace('.', ',')} %`} on={a === x} onPress={() => setA(x)} />
        ))}
      </View>
      {rows.map(([l, s]) => (
        <View key={l} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderTopWidth: 1, borderTopColor: t.line }}>
          <T v="small">Panne autorisée {l}</T>
          <T v="h3" style={{ fontFamily: F.head }}>
            {fmtDown(s)}
          </T>
        </View>
      ))}
    </Card>
  );
}

// ---------- what happens when you type a URL ----------
const URL_STEPS = [
  { t: '1. Le DNS', d: "Le navigateur demande : « quelle est l'adresse IP de exemple.com ? ». Réponse : 203.0.113.7 (une adresse d'exemple). Protocole : surtout UDP, port 53." },
  { t: '2. La connexion TCP', d: 'Poignée de main en trois temps (SYN, SYN-ACK, ACK) avec 203.0.113.7 sur le port 443. Maintenant, un canal fiable existe.' },
  { t: '3. Le chiffrement TLS', d: 'Le serveur montre son certificat, les deux côtés se mettent d\'accord sur une clé secrète. Tout ce qui suit est chiffré : c\'est le S de HTTPS.' },
  { t: '4. La requête HTTP', d: 'Le navigateur envoie : GET / avec des en-têtes (hôte, langue, cookies).' },
  { t: '5. La réponse', d: 'Le serveur répond « 200 OK » avec le HTML. Si la page n\'existe pas : 404. Si le serveur plante : 500.' },
  { t: '6. L\'affichage', d: 'Le navigateur lit le HTML, demande aussi le CSS, les images et le JavaScript (de nouvelles requêtes), puis dessine la page.' },
];

function UrlSteps() {
  const t = useTheme();
  const [i, setI] = useState(0);
  const s = URL_STEPS[i];
  return (
    <Card>
      <View style={{ flexDirection: 'row', gap: 6, marginBottom: 12 }}>
        {URL_STEPS.map((_, k) => (
          <View key={k} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: k <= i ? t.primary : t.surface2 }} />
        ))}
      </View>
      <T v="h3">{s.t}</T>
      <T style={{ marginTop: 6 }}>{s.d}</T>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
        <Btn label="Précédent" small v="secondary" disabled={i === 0} onPress={() => setI(i - 1)} />
        <Btn label="Suivant" small disabled={i === URL_STEPS.length - 1} onPress={() => setI(i + 1)} />
      </View>
    </Card>
  );
}

// ---------- architecture schema ----------
const ARCH = [
  { n: 'Interface utilisateur', side: 'front', d: 'Front-end : le navigateur ou l\'appli mobile. Ce que l\'usager voit et touche.' },
  { n: 'Internet', side: 'link', d: 'Le pont entre le client et le fournisseur.' },
  { n: 'Application', side: 'back', d: 'Le logiciel ou la plateforme auquel on accède.' },
  { n: 'Service', side: 'back', d: 'Ce que le back-end rend comme service : stockage, bases de données, création et test d\'applications.' },
  { n: 'Runtime cloud', side: 'back', d: 'L\'environnement d\'exécution, par exemple Docker.' },
  { n: 'Stockage', side: 'back', d: 'Là où les données vivent : objet, bloc, fichier.' },
  { n: 'Infrastructure', side: 'back', d: 'Serveurs, réseau, disques et hyperviseur, qui crée les VMs à la demande.' },
];

function SideBar({ label, color }: { label: string; color: string }) {
  return (
    <View style={{ width: 34, borderRadius: 12, backgroundColor: color, alignItems: 'center', justifyContent: 'center', overflow: 'visible' }}>
      <T v="label" color="#fff" style={{ width: 240, textAlign: 'center', transform: [{ rotate: '-90deg' }] }}>
        {label}
      </T>
    </View>
  );
}

function Arch() {
  const t = useTheme();
  const [sel, setSel] = useState(2);
  return (
    <Card>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <SideBar label="Gestion" color={t.navy} />
        <View style={{ flex: 1, gap: 6 }}>
          {ARCH.map((a, i) => (
            <Pressable
              key={a.n}
              onPress={() => setSel(i)}
              accessibilityRole="button"
              accessibilityState={{ selected: sel === i }}
              style={(s: any) => [
                { minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, backgroundColor: sel === i ? t.primary : a.side === 'back' ? t.surface2 : t.goodSoft, borderWidth: 2, borderColor: sel === i ? t.primaryDeep : 'transparent' },
                focusRing(s, t.primary),
              ]}
            >
              <T v="label" color={sel === i ? t.onPrimary : t.ink} center>
                {a.n}
              </T>
            </Pressable>
          ))}
        </View>
        <SideBar label="Sécurité" color={t.bad} />
      </View>
      <T v="small" style={{ marginTop: 12 }}>
        {ARCH[sel].d}
      </T>
    </Card>
  );
}

export function WidgetView({ w }: { w: Widget }) {
  switch (w) {
    case 'stack':
      return <Stack />;
    case 'vm':
      return <VmVsContainer />;
    case 'cluster':
      return <Cluster />;
    case 'sla':
      return <Sla />;
    case 'url':
      return <UrlSteps />;
    case 'arch':
      return <Arch />;
  }
}
