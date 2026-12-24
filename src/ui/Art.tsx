import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { ArtKey } from '../types';

const W = '#ffffff';
const SOFT = 'rgba(255,255,255,0.28)';
const SOFTER = 'rgba(255,255,255,0.14)';
const MINT = '#7ff0e4';

/** One small illustration per unit, drawn for a coloured banner. */
export function Art({ k, size = 120 }: { k: ArtKey; size?: number }) {
  return (
    <Svg width={size} height={(size * 90) / 120} viewBox="0 0 120 90" aria-hidden>
      {SCENES[k]}
    </Svg>
  );
}

const line = { stroke: W, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

const SCENES: Record<ArtKey, React.ReactNode> = {
  // two machines talking through the network
  net: (
    <G>
      <Path d="M30 52 L60 24 L90 52" {...line} strokeDasharray="2 7" />
      <Path d="M30 58 H90" {...line} strokeDasharray="2 7" />
      <Rect x={8} y={44} width={30} height={22} rx={4} fill={SOFT} stroke={W} strokeWidth={3} />
      <Path d="M4 72 h38" {...line} />
      <Rect x={82} y={30} width={28} height={46} rx={4} fill={SOFT} stroke={W} strokeWidth={3} />
      <Path d="M88 42 h16 M88 52 h16 M88 62 h8" {...line} strokeWidth={2.5} />
      <Circle cx={95} cy={64} r={0} />
      <Circle cx={60} cy={24} r={11} fill={W} />
      <Path d="M54 24 h12 M60 18 q-5 6 0 12 M60 18 q5 6 0 12" stroke="#0a9a91" strokeWidth={2} fill="none" />
      <Circle cx={50} cy={58} r={3.5} fill={MINT} />
      <Circle cx={72} cy={58} r={3.5} fill={MINT} />
    </G>
  ),
  // the cloud with services and arrows
  cloud: (
    <G>
      <G fill={W}>
        <Circle cx={42} cy={40} r={16} />
        <Circle cx={62} cy={32} r={20} />
        <Circle cx={82} cy={42} r={15} />
        <Rect x={30} y={40} width={64} height={18} rx={9} />
      </G>
      <Path d="M40 70 v-8 M40 62 l-4 4 M40 62 l4 4" {...line} />
      <Path d="M62 62 v8 M62 70 l-4 -4 M62 70 l4 -4" {...line} />
      <Path d="M84 70 v-8 M84 62 l-4 4 M84 62 l4 4" {...line} />
      <Rect x={20} y={74} width={18} height={9} rx={3} fill={SOFT} />
      <Rect x={52} y={74} width={18} height={9} rx={3} fill={MINT} />
      <Rect x={82} y={74} width={18} height={9} rx={3} fill={SOFT} />
    </G>
  ),
  // layers with side bars
  arch: (
    <G>
      <Rect x={6} y={10} width={9} height={70} rx={4.5} fill={MINT} />
      <Rect x={105} y={10} width={9} height={70} rx={4.5} fill={MINT} />
      <Rect x={24} y={12} width={72} height={14} rx={5} fill={W} />
      <Rect x={24} y={31} width={72} height={14} rx={5} fill={SOFT} stroke={W} strokeWidth={2.5} />
      <Rect x={24} y={50} width={72} height={14} rx={5} fill={SOFT} stroke={W} strokeWidth={2.5} />
      <Rect x={24} y={69} width={72} height={14} rx={5} fill={W} />
      <Circle cx={34} cy={19} r={3} fill="#0a9a91" />
      <Circle cx={34} cy={76} r={3} fill="#0a9a91" />
    </G>
  ),
  // a host with three VMs
  vm: (
    <G>
      <Rect x={8} y={8} width={104} height={72} rx={8} fill={SOFTER} stroke={W} strokeWidth={3} />
      <Rect x={16} y={16} width={26} height={30} rx={4} fill={W} />
      <Rect x={47} y={16} width={26} height={30} rx={4} fill={W} />
      <Rect x={78} y={16} width={26} height={30} rx={4} fill={MINT} />
      <Path d="M21 24 h16 M21 31 h10 M52 24 h16 M52 31 h10 M83 24 h16 M83 31 h10" stroke="#0a7a74" strokeWidth={2.5} strokeLinecap="round" />
      <Rect x={16} y={54} width={88} height={16} rx={5} fill={SOFT} />
      <Path d="M24 62 h18 M50 62 h10" stroke={W} strokeWidth={3} strokeLinecap="round" />
    </G>
  ),
  // a ship carrying containers
  ship: (
    <G>
      <Rect x={22} y={32} width={20} height={14} rx={2} fill={W} />
      <Rect x={44} y={32} width={20} height={14} rx={2} fill={MINT} />
      <Rect x={66} y={32} width={20} height={14} rx={2} fill={W} />
      <Rect x={33} y={17} width={20} height={14} rx={2} fill={MINT} />
      <Rect x={55} y={17} width={20} height={14} rx={2} fill={W} />
      <Rect x={90} y={26} width={14} height={20} rx={2} fill={SOFT} stroke={W} strokeWidth={2.5} />
      <Path d="M10 50 H110 L98 72 H24 Z" fill={W} />
      <Path d="M0 80 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke={MINT} strokeWidth={3} strokeLinecap="round" fill="none" />
    </G>
  ),
  // shield with a check
  shield: (
    <G>
      <Path d="M60 6 L98 18 V44 C98 64 82 78 60 86 C38 78 22 64 22 44 V18 Z" fill={SOFT} stroke={W} strokeWidth={3.5} strokeLinejoin="round" />
      <Path d="M60 16 L88 25 V44 C88 58 76 69 60 76 Z" fill={W} />
      <Path d="M46 44 l10 10 l20 -22" stroke="#0a9a91" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </G>
  ),
  // a code window
  code: (
    <G>
      <Rect x={8} y={10} width={104} height={70} rx={8} fill={SOFTER} stroke={W} strokeWidth={3} />
      <Path d="M8 28 H112" stroke={W} strokeWidth={3} />
      <Circle cx={20} cy={19} r={2.8} fill={W} />
      <Circle cx={30} cy={19} r={2.8} fill={W} />
      <Circle cx={40} cy={19} r={2.8} fill={MINT} />
      <Path d="M40 44 l-12 10 l12 10" {...line} strokeWidth={4.5} />
      <Path d="M80 44 l12 10 l-12 10" {...line} strokeWidth={4.5} />
      <Path d="M65 40 l-10 28" stroke={MINT} strokeWidth={4.5} strokeLinecap="round" />
    </G>
  ),
  // database cylinders
  db: (
    <G>
      <Path d="M24 20 v50 c0 8 16 14 36 14 s36 -6 36 -14 V20" fill={SOFT} stroke={W} strokeWidth={3} />
      <Ellipse cx={60} cy={20} rx={36} ry={12} fill={W} />
      <Path d="M24 38 c0 8 16 14 36 14 s36 -6 36 -14" stroke={W} strokeWidth={3} fill="none" />
      <Path d="M24 54 c0 8 16 14 36 14 s36 -6 36 -14" stroke={W} strokeWidth={3} fill="none" />
      <Circle cx={82} cy={44} r={3} fill={MINT} />
      <Circle cx={82} cy={60} r={3} fill={MINT} />
    </G>
  ),
  // a gauge
  gauge: (
    <G>
      <Path d="M12 74 A48 48 0 0 1 108 74" stroke={SOFT} strokeWidth={12} strokeLinecap="round" fill="none" />
      <Path d="M12 74 A48 48 0 0 1 88 35" stroke={MINT} strokeWidth={12} strokeLinecap="round" fill="none" />
      <Path d="M60 74 L84 44" stroke={W} strokeWidth={5} strokeLinecap="round" />
      <Circle cx={60} cy={74} r={8} fill={W} />
      <Path d="M24 80 h72" stroke={SOFT} strokeWidth={3} strokeLinecap="round" />
    </G>
  ),
  // a trophy
  trophy: (
    <G>
      <Path d="M36 12 H84 V38 C84 52 74 60 60 60 C46 60 36 52 36 38 Z" fill={W} />
      <Path d="M36 20 H22 C22 36 28 42 38 44 M84 20 H98 C98 36 92 42 82 44" stroke={W} strokeWidth={4} strokeLinecap="round" fill="none" />
      <Path d="M60 60 V72" stroke={W} strokeWidth={5} />
      <Rect x={40} y={72} width={40} height={10} rx={4} fill={W} />
      <Path d="M60 22 l4 8.5 l9 1.2 l-6.6 6.2 l1.8 9 l-8.2 -4.5 l-8.2 4.5 l1.8 -9 l-6.6 -6.2 l9 -1.2 z" fill="#0a9a91" />
    </G>
  ),
  // service layers, the top one highlighted
  stack: (
    <G>
      <Path d="M60 8 L104 26 L60 44 L16 26 Z" fill={MINT} stroke={W} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M16 42 L60 60 L104 42" {...line} strokeWidth={4} />
      <Path d="M16 58 L60 76 L104 58" {...line} strokeWidth={4} />
      <Path d="M60 18 V34 M52 26 H68" stroke="#0a7a74" strokeWidth={4} strokeLinecap="round" />
    </G>
  ),
  // an event that starts a function
  bolt: (
    <G>
      <Circle cx={18} cy={45} r={9} fill={W} />
      <Path d="M30 45 H44" {...line} strokeDasharray="2 7" />
      <Rect x={48} y={12} width={62} height={66} rx={12} fill={SOFT} stroke={W} strokeWidth={3} />
      <Path d="M84 20 L64 48 H78 L72 70 L94 40 H80 Z" fill={MINT} stroke={W} strokeWidth={2.5} strokeLinejoin="round" />
    </G>
  ),
  // devices, a local node, the cloud
  edge: (
    <G>
      <Path d="M44 30 a12 12 0 0 1 3 -23 a16 16 0 0 1 29 4 a10 10 0 0 1 0 19 z" fill={W} />
      <Path d="M60 32 V44 M50 58 L24 70 M60 58 V70 M70 58 L96 70" {...line} strokeDasharray="2 6" />
      <Rect x={42} y={44} width={36} height={14} rx={5} fill={MINT} />
      <Circle cx={22} cy={76} r={7} fill={SOFT} stroke={W} strokeWidth={3} />
      <Circle cx={60} cy={76} r={7} fill={SOFT} stroke={W} strokeWidth={3} />
      <Circle cx={98} cy={76} r={7} fill={SOFT} stroke={W} strokeWidth={3} />
    </G>
  ),
  // three offers side by side, with a price tag
  market: (
    <G>
      <Rect x={10} y={34} width={28} height={46} rx={6} fill={SOFT} stroke={W} strokeWidth={3} />
      <Rect x={46} y={14} width={28} height={66} rx={6} fill={W} />
      <Rect x={82} y={44} width={28} height={36} rx={6} fill={SOFT} stroke={W} strokeWidth={3} />
      <Path d="M18 48 h12 M18 58 h8 M90 58 h12" {...line} />
      <Circle cx={60} cy={36} r={8} fill={MINT} />
      <Path d="M53 56 h14 M53 66 h14" stroke="#0a7a74" strokeWidth={3} strokeLinecap="round" />
    </G>
  ),
  // one entrance, several servers, one more on the way
  scale: (
    <G>
      <Circle cx={18} cy={45} r={11} fill={W} />
      <Path d="M30 40 L58 20 M31 45 H58 M30 50 L58 70" {...line} />
      <Rect x={62} y={10} width={46} height={18} rx={5} fill={W} />
      <Rect x={62} y={36} width={46} height={18} rx={5} fill={W} />
      <Rect x={62} y={62} width={46} height={18} rx={5} fill="none" stroke={MINT} strokeWidth={3} strokeDasharray="5 5" />
      <Circle cx={71} cy={19} r={3} fill="#0a9a91" />
      <Circle cx={71} cy={45} r={3} fill="#0a9a91" />
      <Path d="M85 66 v10 M80 71 h10" stroke={MINT} strokeWidth={3} strokeLinecap="round" />
    </G>
  ),
};
