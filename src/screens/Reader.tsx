import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, View } from 'react-native';
import { ARTICLES, Article, videoId } from '../content/articles';
import { ficheFor } from '../content/fiches';
import { useTheme } from '../theme';
import type { Res, ResKind } from '../types';
import { Btn, Card, Cmd, IconBtn, Rich, T, focusRing } from '../ui/kit';
import { Nimbo } from '../ui/Nimbo';
import { Pane, canEmbed, embedNote } from '../ui/Pane';

export const KIND_NAME: Record<ResKind, string> = { video: 'Vidéo', doc: 'Documentation', qa: 'Question / réponse', reddit: 'Communauté Reddit', learn: 'Pratique et cours' };

type Mode = 'live' | 'text' | 'fiche';

function Origin({ url }: { url: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 2 }}>
      <T v="label">Adresse d’origine</T>
      <T v="small" color={t.inkSoft}>
        <T v="small" style={{ fontSize: 13 }}>
          {url}
        </T>
      </T>
    </View>
  );
}

function ArticleText({ a, onFull }: { a: Article; onFull?: () => void }) {
  const t = useTheme();
  return (
    <>
      <T v="h2">{a.title}</T>
      {a.lang === 'EN' ? <T v="small">Texte d’origine en anglais. L’onglet « L’essentiel » en donne l’idée en français.</T> : null}
      {a.parts.map((part) => (
        <View key={part.head} style={{ gap: 10, marginTop: 6 }}>
          <View style={{ borderLeftWidth: 4, borderLeftColor: t.primary, paddingLeft: 10 }}>
            <T v="h3">{part.head}</T>
            <T v="label">par {part.by}</T>
          </View>
          {part.blocks.map(([kind, text], i) =>
            kind === 'code' ? (
              <Cmd key={i} code={text} />
            ) : kind === 'h' ? (
              <T key={i} v="h3" style={{ marginTop: 8 }}>
                {text}
              </T>
            ) : kind === 'li' ? (
              <View key={i} style={{ flexDirection: 'row', gap: 10, paddingLeft: 4 }}>
                <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: t.primary, marginTop: 9 }} />
                <View style={{ flex: 1 }}>
                  <Rich text={text} />
                </View>
              </View>
            ) : kind === 'quote' ? (
              <View key={i} style={{ backgroundColor: t.surface2, borderRadius: 12, padding: 12 }}>
                <Rich text={text} size={15} />
              </View>
            ) : (
              <Rich key={i} text={text} />
            ),
          )}
          {part.cut ? <T v="small">Extrait : le texte continue sur la page d’origine.</T> : null}
        </View>
      ))}
      {onFull ? <Btn label="Voir la page complète ici" small v="secondary" onPress={onFull} /> : null}
      <Card pad={14} style={{ gap: 4, marginTop: 8 }}>
        <T v="label">
          {a.credit} · licence {a.license}
        </T>
        <T v="small">Texte repris avec mention de ses auteurs, mis en forme pour la lecture dans Nimbo. Licence : https://creativecommons.org/licenses/by-sa/{a.license.split(' ').pop()}/</T>
      </Card>
    </>
  );
}

export function ReaderScreen({ res, onExit, back = 'Retour aux sources' }: { res: Res; onExit: () => void; back?: string }) {
  const t = useTheme();
  const vid = videoId(res.u);
  const article = ARTICLES[res.u];
  const fiche = ficheFor(res);
  const embed = canEmbed(res);
  const views: { id: Mode; label: string }[] = [
    ...(embed ? [{ id: 'live' as const, label: vid ? 'Vidéo' : 'Page' }] : []),
    ...(article ? [{ id: 'text' as const, label: 'Article' }] : []),
    // a video added from the admin panel may come without a summary
    ...(fiche || !(vid && embed) ? [{ id: 'fiche' as const, label: 'L’essentiel' }] : []),
  ];
  const [view, setView] = useState<Mode>(vid && embed ? 'live' : article ? 'text' : embed ? 'live' : 'fiche');
  const [blocked, setBlocked] = useState(false);
  const pageBack = useRef<(() => boolean) | null>(null);

  // Android back: first inside the page, then out of the reader
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!pageBack.current?.()) onExit();
      return true;
    });
    return () => sub.remove();
  }, [onExit]);

  useEffect(() => {
    if (!blocked) return;
    const id = setTimeout(() => setBlocked(false), 2800);
    return () => clearTimeout(id);
  }, [blocked]);

  const column = { maxWidth: 760, width: '100%', alignSelf: 'center' } as const;
  const summary = (
    <Card style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Nimbo mood="prof" size={56} />
        <T v="h3" style={{ flex: 1 }}>
          L’essentiel sur ce sujet
        </T>
      </View>
      <Rich text={fiche || 'Ouvre la page pour lire ce sujet.'} size={16} />
      <T v="small">Résumé écrit pour Nimbo.</T>
    </Card>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={[column, { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingTop: 8 }]}>
        <IconBtn icon="left" label={back} onPress={onExit} color={t.ink} />
        <View style={{ flex: 1 }}>
          <T v="h3" numberOfLines={2}>
            {res.t}
          </T>
          <T v="small" numberOfLines={1}>
            {res.src} · {KIND_NAME[res.k]} · {res.lang}
          </T>
        </View>
      </View>

      <View style={[column, { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 8 }]} accessibilityRole="tablist">
        {views.map((v) => (
          <Pressable
            key={v.id}
            onPress={() => setView(v.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: view === v.id }}
            style={(s: any) => [{ flex: 1, minHeight: 44, borderRadius: 14, borderWidth: 2, borderColor: view === v.id ? t.primary : t.line, backgroundColor: view === v.id ? t.goodSoft : t.surface, alignItems: 'center', justifyContent: 'center' }, focusRing(s, t.primary)]}
          >
            <T v="label" color={view === v.id ? t.good : t.inkSoft}>
              {v.label}
            </T>
          </Pressable>
        ))}
      </View>

      {view === 'live' && vid ? (
        <ScrollView contentContainerStyle={[column, { paddingHorizontal: 16, paddingBottom: 40, gap: 14 }]}>
          <View style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: 14, overflow: 'hidden', backgroundColor: '#000' }}>
            <Pane url={res.u} videoId={vid} title={res.t} backRef={pageBack} />
          </View>
          {fiche ? summary : null}
          <Origin url={res.u} />
        </ScrollView>
      ) : null}

      {view === 'live' && !vid ? (
        <View style={{ flex: 1, width: '100%', maxWidth: 1100, alignSelf: 'center', borderTopWidth: 1, borderTopColor: t.line }}>
          <Pane url={res.u} title={res.t} backRef={pageBack} onBlocked={() => setBlocked(true)} />
        </View>
      ) : null}

      {view !== 'live' ? (
        <ScrollView contentContainerStyle={[column, { paddingHorizontal: 16, paddingBottom: 40, gap: 12 }]}>
          {view === 'text' && article ? <ArticleText a={article} onFull={embed && !vid ? () => setView('live') : undefined} /> : summary}
          {view === 'fiche' && !embed ? (
            <View style={{ backgroundColor: t.surface2, borderRadius: 14, padding: 14 }}>
              <T v="small" color={t.ink}>
                {embedNote()}
              </T>
            </View>
          ) : null}
          <Origin url={res.u} />
        </ScrollView>
      ) : null}

      {blocked ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: 16, right: 16, bottom: 18, alignItems: 'center' }}>
          <View style={{ backgroundColor: t.navyDeep, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12 }} accessibilityLiveRegion="polite">
            <T v="small" color="#fff">
              Ce lien mène vers un autre site : tu restes dans la source.
            </T>
          </View>
        </View>
      ) : null}
    </View>
  );
}
