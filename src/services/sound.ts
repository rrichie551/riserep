import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Platform } from 'react-native';

let player: AudioPlayer | null = null;

/** Keeps ringing inside the app while the mission runs (the system alarm stops when the app opens). */
export async function startAlarmLoop(): Promise<void> {
  if (Platform.OS === 'web' || player) return;
  try {
    await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' });
    player = createAudioPlayer(require('../../assets/sounds/rise.wav'));
    player.loop = true;
    player.volume = 1;
    player.play();
  } catch {
    player = null;
  }
}

export function setAlarmVolume(v: number) {
  if (player) player.volume = Math.max(0.15, Math.min(1, v));
}

export function stopAlarmLoop(): void {
  try {
    player?.pause();
    player?.remove();
  } catch {
    // ignore
  }
  player = null;
}
