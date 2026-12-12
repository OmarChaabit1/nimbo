import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View } from 'react-native';

const webQuery = () => (Platform.OS === 'web' && typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null);

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => webQuery()?.matches ?? false);
  useEffect(() => {
    const m = webQuery();
    if (m) {
      const f = (e: MediaQueryListEvent) => setReduced(e.matches);
      m.addEventListener?.('change', f);
      return () => m.removeEventListener?.('change', f);
    }
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => alive && setReduced(v));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

const COLORS = ['#0aa198', '#038190', '#2f72c4', '#7ff0e4', '#003a6c', '#d95926'];

function makePieces(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    x: Math.random() * 100,
    drift: (Math.random() - 0.5) * 80,
    delay: Math.random() * 350,
    dur: 1400 + Math.random() * 900,
    color: COLORS[i % COLORS.length],
    w: 6 + Math.random() * 6,
    h: 8 + Math.random() * 8,
    v: new Animated.Value(0),
  }));
}

/** A short burst of confetti; nothing at all when the user prefers reduced motion. */
export function Confetti({ count = 26 }: { count?: number }) {
  const reduced = useReducedMotion();
  const [pieces] = useState(() => makePieces(count));

  useEffect(() => {
    if (reduced) return;
    const anims = pieces.map((p) => Animated.timing(p.v, { toValue: 1, duration: p.dur, delay: p.delay, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== 'web' }));
    Animated.parallel(anims).start();
    return () => anims.forEach((a) => a.stop());
  }, [reduced, pieces]);

  if (reduced) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 420, overflow: 'hidden' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {pieces.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: `${p.x}%`,
            top: -20,
            width: p.w,
            height: p.h,
            borderRadius: 2,
            backgroundColor: p.color,
            opacity: p.v.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              { translateY: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, 400] }) },
              { translateX: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] }) },
              { rotate: p.v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${360 + p.drift * 4}deg`] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}

/** Gentle pulsing ring for the current stage. */
export function usePulse(): Animated.Value {
  const reduced = useReducedMotion();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) {
      v.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduced, v]);
  return v;
}
