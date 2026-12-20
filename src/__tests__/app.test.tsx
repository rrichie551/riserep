import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import App from '../../App';
import WakeAlarm from '../../modules/wake-alarm';
import { newAlarm } from '../core/alarms';
import { Home } from '../screens/Home';
import { Mission } from '../screens/Mission';
import { Paywall } from '../screens/Paywall';
import { __setMockPro } from '../services/purchases';
import { StoreProvider } from '../store';
import { pushupPose, ramp } from './poseFixtures';

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };
const wrap = (ui: React.ReactElement, initial?: object) => (
  <SafeAreaProvider initialMetrics={metrics}>
    <StoreProvider initial={initial as never}>{ui}</StoreProvider>
  </SafeAreaProvider>
);

beforeEach(() => {
  __setMockPro(false);
  jest.clearAllMocks();
});

describe('first launch', () => {
  it('walks through onboarding into the paywall and starts a trial', async () => {
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <App />
      </SafeAreaProvider>,
    );
    await screen.findByText('Your snooze button just got fired.');
    // welcome, snooze, goal, time, fitness, mission, plan
    for (let i = 0; i < 7; i++) await fireEvent.press(screen.getByTestId('onb-next'));
    expect(screen.getByText('Try it before tomorrow')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('onb-skip'));
    expect(screen.getByText('Two quick permissions')).toBeTruthy();
    await (fireEvent.press(screen.getByTestId('onb-allow')));
    expect(WakeAlarm!.requestAuthorization).toHaveBeenCalled();
    await screen.findByText('Up on the first alarm. Every morning.');
    expect(screen.getByText('Start 3-day free trial')).toBeTruthy();
    expect(screen.getByText('Try 3 free mornings first')).toBeTruthy();
    await (fireEvent.press(screen.getByTestId('paywall-cta')));
    // Home with the alarm from the quiz (6:30 AM default), armed with AlarmKit
    await screen.findByTestId('next-time');
    expect(screen.getByTestId('next-time')).toHaveTextContent('6:30 AM');
    await waitFor(() => expect(WakeAlarm!.scheduleAlarm).toHaveBeenCalledWith(expect.objectContaining({ hour: 6, minute: 30 })));
  });
});

describe('paywall', () => {
  it('closes in one tap with no second offer', async () => {
    const onClose = jest.fn();
    await render(wrap(<Paywall onDone={jest.fn()} onClose={onClose} />));
    await screen.findByText('$29.99');
    await fireEvent.press(screen.getByTestId('paywall-close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('offers lifetime as a plain one-time option', async () => {
    await render(wrap(<Paywall onDone={jest.fn()} onClose={jest.fn()} />));
    await screen.findByText('$59.99');
    await fireEvent.press(screen.getByTestId('plan-lifetime'));
    expect(screen.getByTestId('paywall-cta')).toHaveTextContent('Buy once');
    expect(screen.getByText('$59.99 once. No subscription.')).toBeTruthy();
  });

  it('switches to the monthly plan with no trial', async () => {
    await render(wrap(<Paywall onDone={jest.fn()} onClose={jest.fn()} />));
    await screen.findByText('$7.99');
    await fireEvent.press(screen.getByTestId('plan-monthly'));
    expect(screen.getByTestId('paywall-cta')).toHaveTextContent('Subscribe');
    expect(screen.getByText(/Save 69%/)).toBeTruthy();
  });
});

describe('home', () => {
  const alarms = [newAlarm({ id: 'a1', hour: 6, minute: 30, days: [] })];
  const wake = (i: number) => ({ date: `2026-12-1${i}`, alarmId: 'a1', scheduledAt: 0, completedAt: 1, mission: 'pushups', reps: 10 });
  it('lets free users keep alarms on for their first mornings', async () => {
    await render(wrap(<Home onEdit={jest.fn()} onNew={jest.fn()} onSettings={jest.fn()} onPaywall={jest.fn()} now={new Date(2026, 11, 21, 5, 0)} />, { alarms, logs: [wake(1)], isPro: false }));
    expect(screen.getByTestId('next-time')).toHaveTextContent('6:30 AM');
    expect(screen.getByText(/2 of 3 free mornings left/)).toBeTruthy();
  });
  it('pauses alarms after the free mornings and asks once, calmly', async () => {
    const onPaywall = jest.fn();
    await render(wrap(<Home onEdit={jest.fn()} onNew={jest.fn()} onSettings={jest.fn()} onPaywall={onPaywall} now={new Date(2026, 11, 21, 5, 0)} />, { alarms, logs: [wake(1), wake(2), wake(3)], isPro: false }));
    expect(screen.getByText('Paused')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('toggle-a1'));
    expect(onPaywall).toHaveBeenCalled();
  });
  it('shows the next alarm and countdown for Pro users', async () => {
    await render(wrap(<Home onEdit={jest.fn()} onNew={jest.fn()} onSettings={jest.fn()} onPaywall={jest.fn()} now={new Date(2026, 11, 21, 5, 0)} />, { alarms, isPro: true }));
    expect(screen.getByTestId('next-time')).toHaveTextContent('6:30 AM');
    expect(screen.getByText(/in 1 h 30 min/)).toBeTruthy();
  });
});

describe('mission', () => {
  it('completes after the target push-ups from camera poses', async () => {
    const onComplete = jest.fn();
    await render(wrap(<Mission mission={{ type: 'pushups', reps: 3 }} ringing onComplete={onComplete} />, { isPro: true }));
    const frames = [pushupPose(170), pushupPose(170)];
    for (let r = 0; r < 3; r++) {
      frames.push(...ramp(170, 80, 8).map((a) => pushupPose(a)));
      frames.push(...ramp(80, 170, 8).map((a) => pushupPose(a)));
    }
    const toRaw = (p: ReturnType<typeof pushupPose>) =>
      Object.fromEntries(Object.entries(p).map(([k, v]) => [k, [v!.x, v!.y, v!.score]]));
    for (let i = 0; i < frames.length; i++) {
      await act(async () => {
        (global as never as { __lastPoseProps: { onPose: (e: object) => void } }).__lastPoseProps.onPose({
          nativeEvent: { points: toRaw(frames[i]), t: i * 70 },
        });
      });
    }
    expect(onComplete).toHaveBeenCalledWith({ type: 'pushups', reps: 3 });
  });

  it('hides cancel while a real alarm is ringing', async () => {
    await render(wrap(<Mission mission={{ type: 'squats', reps: 5 }} ringing onComplete={jest.fn()} onCancel={jest.fn()} />));
    expect(screen.queryByTestId('mission-cancel')).toBeNull();
    expect(screen.getByTestId('mission-switch')).toBeTruthy();
  });

  it('only stops a scan mission on the registered code', async () => {
    const onComplete = jest.fn();
    await render(wrap(<Mission mission={{ type: 'scan', reps: 0, scanCode: 'riserep-stop-1' }} ringing onComplete={onComplete} />));
    const cam = screen.getByTestId('camera-view');
    await (fireEvent(cam, 'onBarcodeScanned', { data: 'something-else' }));
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.getByText(/different code/)).toBeTruthy();
    await (fireEvent(cam, 'onBarcodeScanned', { data: 'RISEREP-STOP-1' }));
    expect(onComplete).toHaveBeenCalledWith({ type: 'scan', reps: 1 });
  });
});
