// Android / iOS: the source is shown inside the app, never handed to Chrome or Safari.
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTheme } from '../theme';
import type { Res } from '../types';
import { Btn, T } from './kit';
import type { PaneProps } from './pane.types';

// YouTube requires apps to identify themselves with https://<bundle id> as the referrer.
const APP_ORIGIN = 'https://app.nimbo.learn';

// A native web view can show any page: the framing rules of websites only matter on the web.
export const canEmbed: (r: Res) => boolean = () => true;
export const embedNote = () => '';

/** The last two labels of the host name: docs.aws.amazon.com -> amazon.com. */
const site = (url: string) => (url.match(/^https?:\/\/([^/?#:]+)/i)?.[1] ?? '').toLowerCase().split('.').slice(-2).join('.');

const player = (id: string) =>
  `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#000">` +
  `<iframe src="https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0" style="position:fixed;top:0;left:0;width:100%;height:100%;border:0" ` +
  `allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>`;

export function Pane({ url, videoId, onBlocked, backRef }: PaneProps) {
  const t = useTheme();
  const web = useRef<WebView<object>>(null);
  const canGoBack = useRef(false);
  const loaded = useRef(false);
  const [failed, setFailed] = useState(false);
  const [round, setRound] = useState(0);
  // Android's WebView cannot draw PDF files: show the publication's own web page instead.
  const address = Platform.OS === 'android' && url.endsWith('.pdf') ? 'https://csrc.nist.gov/pubs/sp/800/145/final' : url;
  const home = useRef(site(address));

  useEffect(() => {
    if (!backRef) return;
    backRef.current = () => {
      if (!canGoBack.current) return false;
      web.current?.goBack();
      return true;
    };
    return () => {
      backRef.current = null;
    };
  }, [backRef]);

  if (failed)
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 }}>
        <T v="h3" center>
          La page ne charge pas
        </T>
        <T v="small" center>
          Vérifie ta connexion. « L’essentiel » reste lisible sans Internet.
        </T>
        <Btn
          label="Réessayer"
          small
          onPress={() => {
            loaded.current = false;
            setFailed(false);
            setRound(round + 1);
          }}
        />
      </View>
    );

  return (
    <WebView<object>
      key={round}
      ref={web}
      source={videoId ? { html: player(videoId), baseUrl: APP_ORIGIN } : { uri: address }}
      style={{ flex: 1, backgroundColor: videoId ? '#000' : t.surface }}
      // Every navigation is checked here, so nothing can be handed to another app.
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={(req: { url: string; isTopFrame?: boolean }) => {
        if (req.isTopFrame === false) return true;
        if (req.url.startsWith('about:') || req.url.startsWith(APP_ORIGIN)) return true;
        if (!/^https?:/i.test(req.url)) return false;
        const to = site(req.url);
        if (to === home.current || (home.current === 'youtube.com' && (to === 'youtube-nocookie.com' || to === 'google.com'))) return true;
        // a redirect while the first page is still loading is the source moving, not a tap
        if (!loaded.current) {
          home.current = to;
          return true;
        }
        onBlocked?.();
        return false;
      }}
      onLoadEnd={() => (loaded.current = true)}
      setSupportMultipleWindows={false}
      onNavigationStateChange={(n) => (canGoBack.current = n.canGoBack)}
      onError={() => setFailed(true)}
      startInLoadingState
      renderLoading={() => (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={t.primary} />
        </View>
      )}
      allowsFullscreenVideo
      allowsInlineMediaPlayback
      allowsBackForwardNavigationGestures
    />
  );
}
