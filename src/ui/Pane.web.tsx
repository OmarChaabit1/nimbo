// Web: a frame inside the app, for players and for the sites that allow it.
import React from 'react';
import { View } from 'react-native';
import { FRAMEABLE, videoId as videoIdOf } from '../content/articles';
import type { Res } from '../types';
import type { PaneProps } from './pane.types';

// The claude.ai page sandbox does not let a page load other sites at all.
const sandboxed = () => typeof window !== 'undefined' && !!(window as any).claude;

export const canEmbed = (r: Res) => !sandboxed() && (!!videoIdOf(r.u) || FRAMEABLE.has(r.u));

export const embedNote = () =>
  sandboxed()
    ? 'La page claude.ai ne peut pas afficher d’autres sites. Dans l’application mobile et sur le site web de Nimbo, les vidéos et les pages s’ouvrent ici.'
    : 'Ce site refuse d’être affiché à l’intérieur d’un autre site web. Dans l’application mobile, la page s’ouvre ici.';

export function Pane({ url, videoId, title }: PaneProps) {
  const frame = React.createElement('iframe', {
    src: videoId ? `https://www.youtube-nocookie.com/embed/${videoId}?rel=0` : url,
    title,
    referrerPolicy: 'strict-origin-when-cross-origin',
    // no popups and no top navigation: a framed page cannot take the reader out of Nimbo
    sandbox: videoId ? 'allow-scripts allow-same-origin allow-presentation' : 'allow-scripts allow-same-origin allow-forms',
    ...(videoId ? { allow: 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen', allowFullScreen: true } : null),
    style: { border: 0, width: '100%', height: '100%', background: videoId ? '#000' : '#fff' },
  });
  return <View style={{ flex: 1 }}>{frame}</View>;
}
