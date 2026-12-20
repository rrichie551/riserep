import * as React from 'react';
import Svg, { Circle, Defs, Line, LinearGradient, Rect, Stop } from 'react-native-svg';

/**
 * Illustration used only in web previews and store screenshots, standing in for the live
 * camera: a person mid-rep with the detected joints drawn on top, like the real app shows.
 */
type P = [number, number];
const SCENES: Record<string, Record<string, P>> = {
  pushups: {
    head: [7, 38.5], shoulder: [11.5, 41.5], elbow: [11, 47], wrist: [13, 52], hip: [28, 44], knee: [36, 47.5], ankle: [44, 51],
  },
  squats: {
    head: [25, 19], shoulder: [25, 26], elbow: [19, 31], wrist: [15.5, 32], hip: [27.5, 40], knee: [19, 45], ankle: [23, 53],
  },
  jacks: {
    head: [25, 17], shoulder: [25, 24], elbow: [18, 19], wrist: [15, 12], hip: [25, 39], knee: [20.5, 46], ankle: [16.5, 53],
  },
};
const BONES: [string, string][] = [
  ['shoulder', 'elbow'], ['elbow', 'wrist'], ['shoulder', 'hip'], ['hip', 'knee'], ['knee', 'ankle'],
];

export function DemoScene({ scene }: { scene: string }) {
  const s = SCENES[scene] ?? SCENES.pushups;
  const mirror = scene === 'jacks';
  const pts = Object.entries(s).flatMap(([k, [x, y]]) => (mirror && k !== 'head' && k !== 'shoulder' && k !== 'hip' ? [[k, x, y], [`r${k}`, 50 - x, y]] : [[k, x, y]])) as [string, number, number][];
  const get = (k: string) => pts.find((p) => p[0] === k)!;
  const bones = mirror ? [...BONES, ...BONES.map(([a, b]) => [a.startsWith('shoulder') || a === 'hip' ? a : `r${a}`, `r${b}`] as [string, string])] : BONES;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 50 100" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="room" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#2b2f45" />
          <Stop offset="0.535" stopColor="#3a3346" />
          <Stop offset="0.535" stopColor="#4a3a36" />
          <Stop offset="1" stopColor="#2e2622" />
        </LinearGradient>
        <LinearGradient id="window" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFB547" stopOpacity="0.55" />
          <Stop offset="1" stopColor="#FF6B2C" stopOpacity="0.25" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="50" height="100" fill="url(#room)" />
      <Rect x="33" y="8" width="12" height="17" rx="0.8" fill="url(#window)" />
      {/* body */}
      {bones.map(([a, b], i) => {
        const pa = get(a);
        const pb = get(b);
        return pa && pb ? <Line key={`b${i}`} x1={pa[1]} y1={pa[2]} x2={pb[1]} y2={pb[2]} stroke="#11141f" strokeWidth={4} strokeLinecap="round" /> : null;
      })}
      <Circle cx={s.head[0]} cy={s.head[1]} r={3} fill="#11141f" />
      {/* skeleton overlay */}
      {bones.map(([a, b], i) => {
        const pa = get(a);
        const pb = get(b);
        return pa && pb ? <Line key={`s${i}`} x1={pa[1]} y1={pa[2]} x2={pb[1]} y2={pb[2]} stroke="#FF6B2C" strokeOpacity={0.9} strokeWidth={0.6} /> : null;
      })}
      {pts.filter((p) => p[0] !== 'head').map(([k, x, y]) => (
        <Circle key={k} cx={x} cy={y} r={1} fill="#FFB547" stroke="#0B1020" strokeWidth={0.3} />
      ))}
    </Svg>
  );
}

export function ScanScene() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 50 100" preserveAspectRatio="xMidYMid slice">
      <Rect x="0" y="0" width="50" height="100" fill="#cfd6df" />
      <Rect x="7" y="14" width="36" height="34" rx="2" fill="#9fb3c3" stroke="#e9eef2" strokeWidth={1} />
      <Rect x="0" y="52" width="50" height="48" fill="#eef1f4" />
      <Rect x="17" y="24" width="16" height="16" fill="#ffffff" />
      {Array.from({ length: 49 }).map((_, i) => {
        const x = i % 7;
        const y = Math.floor(i / 7);
        const on = (x * 7 + y * 3 + x * y) % 3 === 0 || (x < 2 && y < 2) || (x > 4 && y < 2) || (x < 2 && y > 4);
        return on ? <Rect key={i} x={18 + x * 2} y={25 + y * 2} width={2} height={2} fill="#0B1020" /> : null;
      })}
      {[[13, 20, 1, 1], [37, 20, -1, 1], [13, 44, 1, -1], [37, 44, -1, -1]].map(([x, y, dx, dy], i) => (
        <React.Fragment key={i}>
          <Line x1={x} y1={y} x2={x + dx * 4} y2={y} stroke="#FF6B2C" strokeWidth={1} strokeLinecap="round" />
          <Line x1={x} y1={y} x2={x} y2={y + dy * 4} stroke="#FF6B2C" strokeWidth={1} strokeLinecap="round" />
        </React.Fragment>
      ))}
    </Svg>
  );
}
