import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

export type Mood = 'happy' | 'think' | 'cheer' | 'oops' | 'prof';

const INK = '#062456';
const MINT = '#0aa198';

/** Nimbo, the cloud that guides the learner. */
export function Nimbo({ mood = 'happy', size = 96 }: { mood?: Mood; size?: number }) {
  const h = (size * 100) / 120;
  return (
    <Svg width={size} height={h} viewBox="0 0 120 100" aria-hidden>
      {/* soft ground shadow */}
      <Rect x={30} y={90} width={60} height={5} rx={2.5} fill="rgba(6,36,86,0.18)" />
      {/* body */}
      <G stroke={INK} strokeWidth={3} strokeLinejoin="round" fill="#ffffff">
        <Circle cx={38} cy={64} r={22} />
        <Circle cx={64} cy={48} r={27} />
        <Circle cx={88} cy={64} r={21} />
        <Rect x={30} y={62} width={66} height={26} rx={13} />
      </G>
      {/* cover the inner outlines so the cloud reads as one shape */}
      <G fill="#ffffff">
        <Circle cx={38} cy={64} r={20} />
        <Circle cx={64} cy={48} r={25} />
        <Circle cx={88} cy={64} r={19} />
        <Rect x={32} y={64} width={62} height={22} rx={11} />
      </G>
      {/* cheeks */}
      <Circle cx={47} cy={70} r={5} fill={MINT} opacity={0.28} />
      <Circle cx={81} cy={70} r={5} fill={MINT} opacity={0.28} />
      <Face mood={mood} />
      {mood === 'prof' ? (
        <G>
          <Path d="M36 30 L64 18 L92 30 L64 42 Z" fill={INK} />
          <Path d="M48 36 v10 c0 4 32 4 32 0 v-10" fill="#0b3a7a" />
          <Path d="M92 30 v14" stroke={MINT} strokeWidth={3} strokeLinecap="round" />
          <Circle cx={92} cy={46} r={3.5} fill={MINT} />
        </G>
      ) : null}
      {mood === 'cheer' ? (
        <G stroke={MINT} strokeWidth={3} strokeLinecap="round">
          <Path d="M20 30 l-6 -6 M16 42 h-8 M104 30 l6 -6 M108 42 h8 M64 12 v-8" />
        </G>
      ) : null}
      {mood === 'think' ? (
        <G fill="#ffffff" stroke={INK} strokeWidth={2}>
          <Circle cx={100} cy={30} r={3} />
          <Circle cx={108} cy={20} r={4.5} />
          <Circle cx={114} cy={7} r={6} />
        </G>
      ) : null}
      {mood === 'oops' ? <Path d="M102 36 c-5 8 -5 12 0 14 c5 -2 5 -6 0 -14z" fill="#6ec3f5" stroke={INK} strokeWidth={2} /> : null}
    </Svg>
  );
}

function Face({ mood }: { mood: Mood }) {
  const eye = (cx: number) => <Circle cx={cx} cy={58} r={4.6} fill={INK} />;
  const spark = (cx: number) => <Circle cx={cx + 1.6} cy={56.4} r={1.5} fill="#fff" />;
  switch (mood) {
    case 'cheer':
      return (
        <G stroke={INK} strokeWidth={3.2} strokeLinecap="round" fill="none">
          <Path d="M48 61 q5 -8 10 0" />
          <Path d="M70 61 q5 -8 10 0" />
          <Path d="M55 68 q9 12 18 0 z" fill={INK} />
        </G>
      );
    case 'think':
      return (
        <G>
          {eye(53)}
          {eye(77)}
          {spark(53)}
          {spark(77)}
          <Path d="M70 48 q7 -5 14 -1" stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />
          <Path d="M58 72 q6 -3 12 0" stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />
        </G>
      );
    case 'oops':
      return (
        <G>
          {eye(53)}
          {eye(77)}
          <Path d="M46 49 l12 3 M84 49 l-12 3" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <Path d="M56 74 q4 -5 8 0 t8 0" stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />
        </G>
      );
    case 'prof':
      return (
        <G>
          {eye(53)}
          {eye(77)}
          {spark(53)}
          {spark(77)}
          <G stroke={INK} strokeWidth={2.6} fill="none">
            <Circle cx={53} cy={58} r={8.5} />
            <Circle cx={77} cy={58} r={8.5} />
            <Path d="M61.5 58 h6" />
          </G>
          <Path d="M57 71 q8 7 16 0" stroke={INK} strokeWidth={3.2} strokeLinecap="round" fill="none" />
        </G>
      );
    default:
      return (
        <G>
          {eye(53)}
          {eye(77)}
          {spark(53)}
          {spark(77)}
          <Path d="M57 69 q8 8 16 0" stroke={INK} strokeWidth={3.2} strokeLinecap="round" fill="none" />
        </G>
      );
  }
}
