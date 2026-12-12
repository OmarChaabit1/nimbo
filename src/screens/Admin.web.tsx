// Admin panel (open the site with #admin): choose the videos students see.
// Saving writes one file in the app's repository with the admin's own GitHub key. The key
// stays in this browser and is only ever sent to api.github.com.
import { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { LIVE_PATH, LIVE_REPO } from '../brand';
import { UNITS } from '../content';
import { videoId } from '../content/articles';
import { BUILT_IN, Live, LiveUnit, LiveVideo, clean, videoUrl } from '../content/live';
import { useTheme } from '../theme';
import { Btn, Card, ExtLink, T } from '../ui/kit';
import { Nimbo } from '../ui/Nimbo';
import { Pane } from '../ui/Pane';
import { Chip } from './Tabs';

const API = `https://api.github.com/repos/${LIVE_REPO}/contents/${LIVE_PATH}`;
const TOKEN = 'nimbo:admin-token';
const LANGS = [
  ['FR', 'Français'],
  ['AR', 'Arabe / darija'],
  ['EN', 'Anglais'],
] as const;

const stored = () => {
  try {
    return window.localStorage.getItem(TOKEN) ?? '';
  } catch {
    return '';
  }
};
const headers = (token: string) => ({ Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' });
const b64 = (s: string) => btoa(Array.from(new TextEncoder().encode(s), (c) => String.fromCharCode(c)).join(''));
const unb64 = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

/** The file as it is in the repository now, with the version number GitHub wants back. */
async function read(token: string): Promise<{ live: Live; sha?: string }> {
  const r = await fetch(`${API}?ref=main`, { headers: headers(token), cache: 'no-store' });
  if (r.status === 404) return { live: clean(null) };
  if (r.status === 401) throw new Error('Clé refusée par GitHub.');
  if (!r.ok) throw new Error(`GitHub a répondu ${r.status}.`);
  const file = await r.json();
  return { live: clean(JSON.parse(unb64(file.content))), sha: file.sha };
}

/** Accepts every usual form of a YouTube link. */
const linkId = (s: string) => videoId(s) ?? s.match(/(?:youtu\.be\/|shorts\/|embed\/|live\/|[?&]v=)([\w-]{11})/)?.[1];

function Field({ value, onChange, label, secret, tall }: { value: string; onChange: (s: string) => void; label: string; secret?: boolean; tall?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ gap: 4 }}>
      <T v="small">{label}</T>
      <TextInput
        value={value}
        onChangeText={onChange}
        secureTextEntry={secret}
        multiline={tall}
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel={label}
        style={{ minHeight: tall ? 76 : 46, borderWidth: 2, borderColor: t.line, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, color: t.ink, backgroundColor: t.surface, fontSize: 15 }}
      />
    </View>
  );
}

export function AdminScreen() {
  const t = useTheme();
  const [token, setToken] = useState(stored);
  const [draft, setDraft] = useState<Live | null>(null); // null until connected
  const [saved, setSaved] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [n, setN] = useState(1);
  const [link, setLink] = useState('');
  const [found, setFound] = useState<LiveVideo | null>(null);
  const [words, setWords] = useState(''); // course words that open this video

  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    setMessage('');
    try {
      await job();
    } catch (e) {
      setMessage((e as Error).message || 'Pas de connexion.');
    } finally {
      setBusy(false);
    }
  };

  const connect = () =>
    run(async () => {
      const { live } = await read(token.trim());
      window.localStorage.setItem(TOKEN, token.trim());
      setDraft(live);
      setSaved(JSON.stringify(live));
    });

  const publish = () =>
    run(async () => {
      if (!draft) return;
      const { sha } = await read(token.trim());
      const body = clean(draft);
      const r = await fetch(API, {
        method: 'PUT',
        headers: headers(token.trim()),
        body: JSON.stringify({ message: 'Update the videos from the admin panel', content: b64(JSON.stringify(body, null, 2) + '\n'), branch: 'main', sha }),
      });
      if (!r.ok) throw new Error(r.status === 403 || r.status === 404 ? 'Cette clé n’a pas le droit d’écrire (Contents : Read and write).' : `GitHub a répondu ${r.status}.`);
      setDraft(body);
      setSaved(JSON.stringify(body));
      setMessage('Publié. Les étudiants le voient à la prochaine ouverture de l’app (environ 5 minutes).');
    });

  const forget = () => {
    window.localStorage.removeItem(TOKEN);
    setToken('');
    setDraft(null);
    setMessage('');
  };

  const unit = UNITS[n - 1];
  const mine: LiveUnit = draft?.units[unit.id] ?? { added: [], hidden: [] };
  const change = (next: Partial<LiveUnit>) => setDraft((d) => d && { v: 1, units: { ...d.units, [unit.id]: { ...mine, ...next } } });

  const search = () =>
    run(async () => {
      const id = linkId(link.trim());
      if (!id) throw new Error('Colle un lien de vidéo YouTube.');
      const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(videoUrl(id))}`);
      if (r.status === 401 || r.status === 403) throw new Error('Cette vidéo interdit la lecture dans une application. Choisis-en une autre.');
      if (!r.ok) throw new Error('Vidéo introuvable.');
      const info = await r.json();
      edit(mine.added.find((v) => v.id === id) ?? { id, t: info.title, src: info.author_name, lang: 'FR', note: '' });
    });

  const edit = (v: LiveVideo) => {
    setFound(v);
    setWords(v.words?.join(', ') ?? '');
  };

  const add = () => {
    if (!found) return;
    const url = videoUrl(found.id);
    const video = { ...found, words: words.split(',').map((w) => w.trim()).filter(Boolean) };
    const there = mine.added.some((v) => v.id === found.id);
    change({ added: there ? mine.added.map((v) => (v.id === found.id ? video : v)) : [...mine.added, video], hidden: mine.hidden.filter((h) => h !== url) });
    setFound(null);
    setLink('');
  };

  const move = (i: number, by: number) => {
    const list = [...mine.added];
    const [v] = list.splice(i, 1);
    list.splice(i + by, 0, v);
    change({ added: list });
  };

  const builtIn = BUILT_IN[unit.id].filter((r) => r.k === 'video' && videoId(r.u));
  const dirty = draft !== null && JSON.stringify(clean(draft)) !== saved;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ width: '100%', maxWidth: 760, alignSelf: 'center', padding: 16, paddingBottom: 60, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Nimbo mood="prof" size={56} />
        <View style={{ flex: 1 }}>
          <T v="h2">Admin · Vidéos</T>
          <T v="small">Ce que tes étudiants regardent dans Nimbo.</T>
        </View>
        {draft ? <Btn label="Oublier la clé" v="secondary" small onPress={forget} /> : null}
      </View>

      {message ? (
        <Card pad={14}>
          <T v="body">{message}</T>
        </Card>
      ) : null}

      {!draft ? (
        <Card style={{ gap: 10 }}>
          <T v="h3">Connexion</T>
          <T v="small">Crée une clé GitHub (une seule fois) : « Only select repositories » → nimbo, puis Permissions → Contents → Read and write.</T>
          <ExtLink url="https://github.com/settings/personal-access-tokens/new" label="Créer la clé sur GitHub">
            <T v="label" color={t.good}>
              Créer la clé sur GitHub ↗
            </T>
          </ExtLink>
          <Field label="Ta clé GitHub" value={token} onChange={setToken} secret />
          <Btn label="Se connecter" onPress={connect} disabled={busy || !token.trim()} full />
        </Card>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {UNITS.map((u) => (
              <Chip
                key={u.id}
                label={`${u.n}. ${u.title}`}
                on={n === u.n}
                onPress={() => {
                  setN(u.n);
                  setFound(null);
                }}
              />
            ))}
          </ScrollView>

          <Card style={{ gap: 10 }}>
            <T v="h3">Ajouter une vidéo à l’unité {n}</T>
            <Field label="Lien YouTube" value={link} onChange={setLink} />
            <Btn label="Chercher" v="secondary" onPress={search} disabled={busy || !link.trim()} full />
            {found ? (
              <View style={{ gap: 10 }}>
                <View style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: 14, overflow: 'hidden', backgroundColor: '#000' }}>
                  <Pane url={videoUrl(found.id)} videoId={found.id} title={found.t} />
                </View>
                <Field label="Titre" value={found.t} onChange={(s) => setFound({ ...found, t: s })} />
                <Field label="Chaîne" value={found.src} onChange={(s) => setFound({ ...found, src: s })} />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {LANGS.map(([code, name]) => (
                    <Chip key={code} label={name} on={found.lang === code} onPress={() => setFound({ ...found, lang: code })} />
                  ))}
                </View>
                <Field label="Résumé pour les étudiants (facultatif)" value={found.note ?? ''} onChange={(s) => setFound({ ...found, note: s })} tall />
                <Field label="Mots qui ouvrent cette vidéo, séparés par des virgules (ex. : NAT, serveur)" value={words} onChange={setWords} />
                <Btn label={mine.added.some((v) => v.id === found.id) ? 'Enregistrer' : 'Ajouter cette vidéo'} onPress={add} disabled={!found.t.trim()} full />
              </View>
            ) : null}
          </Card>

          <Card style={{ gap: 10 }}>
            <T v="h3">Tes vidéos ({mine.added.length})</T>
            {mine.added.length === 0 ? <T v="small">Aucune pour le moment. Les tiennes s’affichent en premier.</T> : null}
            {mine.added.map((v, i) => (
              <View key={v.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Pressable style={{ flex: 1 }} onPress={() => edit(v)} accessibilityRole="button" accessibilityLabel={`Modifier ${v.t}`}>
                  <T v="body">{v.t}</T>
                  <T v="small">
                    {v.src} · {v.lang}
                    {v.words?.length ? ` · mots : ${v.words.join(', ')}` : ''}
                  </T>
                </Pressable>
                <Btn label="↑" a11y={`Monter ${v.t}`} v="secondary" small disabled={i === 0} onPress={() => move(i, -1)} />
                <Btn label="↓" a11y={`Descendre ${v.t}`} v="secondary" small disabled={i === mine.added.length - 1} onPress={() => move(i, 1)} />
                <Btn label="Retirer" a11y={`Retirer ${v.t}`} v="secondary" small onPress={() => change({ added: mine.added.filter((x) => x.id !== v.id) })} />
              </View>
            ))}
          </Card>

          <Card style={{ gap: 10 }}>
            <T v="h3">Vidéos déjà dans l’app ({builtIn.length})</T>
            {builtIn.map((r) => {
              const off = mine.hidden.includes(r.u);
              return (
                <View key={r.u} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ flex: 1, opacity: off ? 0.45 : 1 }}>
                    <T v="body">{r.t}</T>
                    <T v="small">
                      {r.src} · {r.lang}
                      {off ? ' · masquée' : ''}
                    </T>
                  </View>
                  <Btn label={off ? 'Réafficher' : 'Masquer'} a11y={`${off ? 'Réafficher' : 'Masquer'} ${r.t}`} v="secondary" small onPress={() => change({ hidden: off ? mine.hidden.filter((h) => h !== r.u) : [...mine.hidden, r.u] })} />
                </View>
              );
            })}
            {builtIn.length > 1 ? (
              <Btn label="Masquer toutes les vidéos en anglais" v="secondary" onPress={() => change({ hidden: [...new Set([...mine.hidden, ...builtIn.filter((r) => r.lang === 'EN').map((r) => r.u)])] })} full />
            ) : null}
          </Card>

          <Btn label={dirty ? 'Publier les changements' : 'Rien à publier'} onPress={publish} disabled={busy || !dirty} full />
        </>
      )}
    </ScrollView>
  );
}
