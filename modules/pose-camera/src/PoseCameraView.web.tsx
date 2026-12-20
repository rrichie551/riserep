import * as React from 'react';
import { Text, View } from 'react-native';

import { PoseCameraViewProps } from './PoseCamera.types';

/** Web preview stand-in: a dark camera area. Real pose detection only runs on iOS/Android. */
export default function PoseCameraView(props: PoseCameraViewProps) {
  return (
    <View style={[{ backgroundColor: '#141a2e', alignItems: 'center', justifyContent: 'center' }, props.style]}>
      {props.demoLabel ? <Text style={{ color: '#ffffff66', fontSize: 14 }}>{props.demoLabel}</Text> : null}
    </View>
  );
}
