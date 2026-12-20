import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '../theme';

export type IconName =
  | 'alarm' | 'flame' | 'settings' | 'check' | 'back' | 'chevron' | 'close' | 'plus' | 'lock' | 'scan'
  | 'shuffle' | 'pushup' | 'squat' | 'jack' | 'share' | 'spark' | 'shield' | 'moon' | 'target' | 'book'
  | 'briefcase' | 'dumbbell' | 'bolt' | 'sprout' | 'bell' | 'camera';

/** Hand-drawn line icons, 24px grid, round caps. */
export function Icon({ name, size = 22, color = colors.text, strokeWidth = 1.7 }: { name: IconName; size?: number; color?: string; strokeWidth?: number }) {
  const p = { stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const body = (() => {
    switch (name) {
      case 'alarm':
        return (<><Circle cx={12} cy={13} r={7} {...p} /><Path d="M12 9.5V13l2.2 1.6M5 4.5 3 6.5M19 4.5l2 2" {...p} /></>);
      case 'flame':
        return <Path d="M12 21c3.6 0 6-2.4 6-5.6 0-3.9-3.3-5.6-3.9-9.4-2.4 1.5-3.6 3.5-3.6 5.6-1.2-.6-1.9-1.8-2-2.9C7 10 6 11.9 6 15.4 6 18.6 8.4 21 12 21Z" {...p} />;
      case 'settings':
        return (<><Circle cx={12} cy={12} r={3} {...p} /><Path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6" {...p} /></>);
      case 'check':
        return <Path d="m5 12.5 4.2 4.2L19 7" {...p} />;
      case 'back':
        return <Path d="M15 5 8 12l7 7" {...p} />;
      case 'chevron':
        return <Path d="m9 5 7 7-7 7" {...p} />;
      case 'close':
        return <Path d="M6 6l12 12M18 6 6 18" {...p} />;
      case 'plus':
        return <Path d="M12 5v14M5 12h14" {...p} />;
      case 'lock':
        return (<><Rect x={5} y={10.5} width={14} height={10} rx={2.5} {...p} /><Path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" {...p} /></>);
      case 'scan':
        return <Path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M8 12h8" {...p} />;
      case 'shuffle':
        return <Path d="M4 7h3.5c4.5 0 4.5 10 9 10H20M4 17h3.5c1.6 0 2.6-1.3 3.4-3M20 7h-3.5c-1.6 0-2.6 1.3-3.4 3M17.5 4.5 20 7l-2.5 2.5M17.5 14.5 20 17l-2.5 2.5" {...p} />;
      case 'pushup':
        return (<><Circle cx={5.5} cy={10} r={1.6} {...p} /><Path d="M7.5 11.5 20 14M9 12l-.6 4.5M8.4 16.5h1.8M20 14v3" {...p} /></>);
      case 'squat':
        return (<><Circle cx={12} cy={4.8} r={1.6} {...p} /><Path d="M12 7v5.5l-3.5 2.5 2 4.5M12 12.5l3.5 2.5-1.5 4.5M12 9l-4.5 1.5M12 9l4.5 1.5" {...p} /></>);
      case 'jack':
        return (<><Circle cx={12} cy={4.8} r={1.6} {...p} /><Path d="M12 7v6.5M12 9 7 4.5M12 9l5-4.5M12 13.5 8 20M12 13.5l4 6.5" {...p} /></>);
      case 'share':
        return <Path d="M12 15V4M8 7.5 12 4l4 3.5M6 11.5v7A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5v-7" {...p} />;
      case 'spark':
        return <Path d="M12 3.5c.6 4.2 2.3 6 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.5 5.9-2.3 6.5-6.5ZM18.5 16.5c.2 1.4.8 2 2.2 2.2-1.4.2-2 .8-2.2 2.2-.2-1.4-.8-2-2.2-2.2 1.4-.2 2-.8 2.2-2.2Z" {...p} />;
      case 'shield':
        return <Path d="M12 3.5 5 6v5.5c0 4.3 2.9 7.7 7 9 4.1-1.3 7-4.7 7-9V6l-7-2.5ZM9 12l2.2 2.2L15.5 10" {...p} />;
      case 'moon':
        return <Path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" {...p} />;
      case 'target':
        return (<><Circle cx={12} cy={12} r={8} {...p} /><Circle cx={12} cy={12} r={3.5} {...p} /></>);
      case 'book':
        return <Path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5v-13ZM12 6v13" {...p} />;
      case 'briefcase':
        return (<><Rect x={3.5} y={7.5} width={17} height={12} rx={2.5} {...p} /><Path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17" {...p} /></>);
      case 'dumbbell':
        return <Path d="M7 8v8M4.5 10v4M17 8v8M19.5 10v4M7 12h10" {...p} />;
      case 'bolt':
        return <Path d="M13 3.5 6 13.5h5.5L10.5 20.5l7.5-10h-5.5l.5-7Z" {...p} />;
      case 'sprout':
        return <Path d="M12 20.5V11M12 11c0-3.5-2.5-6-6.5-6 0 3.5 2.5 6 6.5 6ZM12 13.5c0-3 2.2-5.5 6.5-5.5 0 3-2.2 5.5-6.5 5.5Z" {...p} />;
      case 'bell':
        return <Path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5l1.5-1.5ZM10 20.5h4" {...p} />;
      case 'camera':
        return (<><Rect x={3.5} y={6.5} width={17} height={13} rx={3} {...p} /><Circle cx={12} cy={13} r={3.5} {...p} /><Path d="M9 6.5l1.2-2h3.6l1.2 2" {...p} /></>);
    }
  })();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {body}
    </Svg>
  );
}

/** The RiseRep mark: a sun rising under an upward rep chevron. */
export function SunMark({ size = 96 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path d="M22 72 A28 28 0 0 1 78 72 Z" fill={colors.accent} />
      <Rect x={14} y={72} width={72} height={3.4} rx={1.7} fill={colors.cream} />
      <Path d="M37 44 L50 31 L63 44" stroke={colors.cream} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}
