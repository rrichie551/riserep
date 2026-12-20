import type { StyleProp, ViewStyle } from 'react-native';

import type { RawPose } from '../../../src/core/pose';

export type PoseEvent = { points: RawPose; t: number };

export type PoseCameraViewProps = {
  active: boolean;
  facing?: 'front' | 'back';
  maxFps?: number;
  onPose?: (event: { nativeEvent: PoseEvent }) => void;
  onCameraError?: (event: { nativeEvent: { message: string } }) => void;
  style?: StyleProp<ViewStyle>;
  /** Web previews only: which illustrated scene stands in for the camera */
  demoScene?: 'pushups' | 'squats' | 'jacks';
};
