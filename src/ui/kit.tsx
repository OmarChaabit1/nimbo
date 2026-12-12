import React, { createContext, useContext } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleProp, Text, TextStyle, View, ViewStyle } from 'react-native';
import { splitTerms } from '../content/terms';
import { F, useTheme } from '../theme';
import { Icon, IconName } from './Icon';

type TV = 'h1' | 'h2' | 'h3' | 'body' | 'small' | 'label';

export function T({ v = 'body', color, style, children, numberOfLines, center }: { v?: TV; color?: string; style?: StyleProp<TextStyle>; children: React.ReactNode; numberOfLines?: number; center?: boolean }) {
  const t = useTheme();
  const base: TextStyle =
    v === 'h1'
      ? { fontSize: 26, lineHeight: 32, fontWeight: '700', fontFamily: F.head }
      : v === 'h2'
        ? { fontSize: 21, lineHeight: 27, fontWeight: '700', fontFamily: F.head }
        : v === 'h3'
          ? { fontSize: 17, lineHeight: 23, fontWeight: '600', fontFamily: F.head }
          : v === 'small'
            ? { fontSize: 14, lineHeight: 20, fontFamily: F.body }
            : v === 'label'
              ? { fontSize: 13, lineHeight: 18, fontWeight: '600', fontFamily: F.body }
              : { fontSize: 16, lineHeight: 24, fontFamily: F.body };
  return (
    <Text
      numberOfLines={numberOfLines}
      accessibilityRole={v === 'h1' || v === 'h2' ? 'header' : undefined}
      style={[base, { color: color ?? (v === 'small' || v === 'label' ? t.inkSoft : t.ink) }, center && { textAlign: 'center' }, style]}
    >
      {children}
    </Text>
  );
}

/** Set by the app: opens the source of a touched word. `busy` while that source is shown. */
export const TermLinks = createContext<{ open: (word: string) => void; busy: boolean } | null>(null);

/** Renders **bold** and `code` inside a sentence. With `terms`, course words link to sources. */
export function Rich({ text, color, size = 16, heading, terms }: { text: string; color?: string; size?: number; heading?: boolean; terms?: boolean }) {
  const t = useTheme();
  const links = useContext(TermLinks);
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  const used = new Set<string>();
  const linked = (s: string) =>
    !terms || !links
      ? s
      : splitTerms(s, used).map((p, i) =>
          typeof p === 'string' ? (
            p
          ) : (
            <Text key={i} onPress={() => links.open(p.word)} accessibilityRole="link" style={{ color: t.good, textDecorationLine: 'underline' }}>
              {p.word}
            </Text>
          ),
        );
  return (
    <Text accessibilityRole={heading ? 'header' : undefined} style={{ fontSize: size, lineHeight: size * (heading ? 1.35 : 1.55), color: color ?? t.ink, fontFamily: heading ? F.head : F.body, fontWeight: heading ? '700' : '400' }}>
      {parts.map((s, i) =>
        s.startsWith('**') ? (
          <Text key={i} style={{ fontWeight: '700' }}>
            {linked(s.slice(2, -2))}
          </Text>
        ) : s.startsWith('`') ? (
          <Text key={i} style={{ fontFamily: F.mono, fontSize: size - 1, backgroundColor: t.surface2, color: t.ink }}>
            {' '}
            {s.slice(1, -1)}{' '}
          </Text>
        ) : (
          <React.Fragment key={i}>{linked(s)}</React.Fragment>
        ),
      )}
    </Text>
  );
}

type BV = 'primary' | 'secondary' | 'ghost' | 'danger' | 'good' | 'navy';

export function Btn({ label, onPress, v = 'primary', icon, disabled, full, small, color, a11y }: { label: string; onPress: () => void; v?: BV; icon?: IconName; disabled?: boolean; full?: boolean; small?: boolean; color?: string; a11y?: string }) {
  const t = useTheme();
  const map: Record<BV, [string, string, string]> = {
    primary: [color ?? t.primary, color ? shade(color) : t.primaryDeep, t.onPrimary],
    good: [t.good, shade(t.good), t.mode === 'dark' ? '#03161f' : '#fff'],
    danger: [t.bad, shade(t.bad), t.mode === 'dark' ? '#1a0b05' : '#fff'],
    navy: [t.navy, t.navyDeep, '#fff'],
    secondary: [t.surface, t.line, t.ink],
    ghost: ['transparent', 'transparent', t.primary],
  };
  const [bg, edge, fg] = disabled ? [t.locked, t.lockedDeep, t.inkSoft] : map[v];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      accessibilityState={{ disabled: !!disabled }}
      style={(s: any) => [
        {
          minHeight: small ? 44 : 52,
          paddingHorizontal: small ? 14 : 22,
          borderRadius: 16,
          backgroundColor: bg,
          borderWidth: v === 'secondary' ? 2 : 0,
          borderColor: t.line,
          borderBottomWidth: v === 'ghost' ? 0 : s.pressed ? 2 : 5,
          borderBottomColor: edge,
          marginTop: s.pressed && v !== 'ghost' ? 3 : 0,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          alignSelf: full ? 'stretch' : 'flex-start',
          opacity: s.hovered && !disabled ? 0.93 : 1,
        },
        focusRing(s, t.primary),
      ]}
    >
      {icon ? <Icon name={icon} size={20} color={fg} /> : null}
      <Text style={{ color: fg, fontSize: small ? 15 : 17, fontWeight: '700', fontFamily: F.head }}>{label}</Text>
    </Pressable>
  );
}

export function focusRing(s: any, color: string): ViewStyle | null {
  return s?.focused && Platform.OS === 'web' ? ({ outlineColor: color, outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 2 } as any) : null;
}

export function shade(hex: string, k = 0.72) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k);
  const g = Math.round(((n >> 8) & 255) * k);
  const b = Math.round((n & 255) * k);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export function Card({ children, style, pad = 18 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; pad?: number }) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: t.surface,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: t.line,
          padding: pad,
          shadowColor: '#062456',
          shadowOpacity: t.mode === 'dark' ? 0 : 0.07,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
          elevation: 2,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Bar({ value, color, height = 14, track }: { value: number; color?: string; height?: number; track?: string }) {
  const t = useTheme();
  const v = Math.max(0, Math.min(1, value));
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track ?? t.surface2, overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(v * 100) }}>
      <View style={{ width: `${v * 100}%`, height: '100%', borderRadius: height, backgroundColor: color ?? t.primary }}>
        {v > 0.06 ? <View style={{ position: 'absolute', top: 3, left: 8, right: 8, height: Math.max(2, height / 4), borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.35)' }} /> : null}
      </View>
    </View>
  );
}

export function Cmd({ code }: { code: string }) {
  const t = useTheme();
  return (
    <ScrollView horizontal style={{ borderRadius: 14, backgroundColor: t.mode === 'dark' ? '#03101f' : '#062456' }} contentContainerStyle={{ padding: 14 }}>
      <Text selectable style={{ fontFamily: F.mono, fontSize: 14, lineHeight: 21, color: '#d6f5f1' }}>
        {code.split('\n').map((line, i) => {
          const c = line.indexOf('#');
          return (
            <Text key={i}>
              {c >= 0 ? (
                <>
                  {line.slice(0, c)}
                  <Text style={{ color: '#7fa3c4' }}>{line.slice(c)}</Text>
                </>
              ) : (
                line
              )}
              {'\n'}
            </Text>
          );
        })}
      </Text>
    </ScrollView>
  );
}

export function Pill({ label, color, bg, icon }: { label: string; color?: string; bg?: string; icon?: IconName }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: bg ?? t.surface2, alignSelf: 'flex-start' }}>
      {icon ? <Icon name={icon} size={14} color={color ?? t.inkSoft} /> : null}
      <Text style={{ color: color ?? t.inkSoft, fontSize: 13, fontWeight: '600', fontFamily: F.body }}>{label}</Text>
    </View>
  );
}

/** A link that opens in a new tab on the web and in the browser on Android. */
export function ExtLink({ url, children, style, label }: { url: string; children: React.ReactNode; style?: any; label: string }) {
  const t = useTheme();
  if (Platform.OS === 'web') {
    return (
      <Pressable
        // react-native-web renders an <a> when href is set
        {...({ href: url, hrefAttrs: { target: '_blank', rel: 'noopener noreferrer' } } as any)}
        accessibilityRole="link"
        accessibilityLabel={label}
        style={(s: any) => [style, s.hovered && { backgroundColor: t.surface2 }, focusRing(s, t.primary), { textDecorationLine: 'none' } as any]}
      >
        {children}
      </Pressable>
    );
  }
  return (
    <Pressable onPress={() => Linking.openURL(url)} accessibilityRole="link" accessibilityLabel={label} style={(s) => [style, s.pressed && { backgroundColor: t.surface2 }]}>
      {children}
    </Pressable>
  );
}

export function IconBtn({ icon, onPress, label, color, size = 24 }: { icon: IconName; onPress: () => void; label: string; color?: string; size?: number }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={(s: any) => [{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: s.hovered || s.pressed ? t.surface2 : 'transparent' }, focusRing(s, t.primary)]}
    >
      <Icon name={icon} size={size} color={color ?? t.inkSoft} />
    </Pressable>
  );
}
