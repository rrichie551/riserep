import * as React from 'react';
import { View } from 'react-native';

import { DemoScene } from './DemoScene';
import { PoseCameraViewProps } from './PoseCamera.types';

/** Web preview stand-in for the camera. Real pose detection only runs on iOS/Android. */
export default function PoseCameraView(props: PoseCameraViewProps) {
  return (
    <View style={[{ backgroundColor: '#141a2e', overflow: 'hidden' }, props.style]}>
      <DemoScene scene={props.demoScene ?? 'pushups'} />
    </View>
  );
}
