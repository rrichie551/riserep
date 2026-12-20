import React, { useMemo, useState } from 'react';
import { View } from 'react-native';

import { newAlarm, MissionType } from '../core/alarms';
import { buildPlan, QuizAnswers } from '../core/onboarding';
import { requestAlarmPermissions } from '../services/alarmService';
import { useStore } from '../store';
import { colors } from '../theme';
import { TimePicker } from '../components/TimePicker';
import { Button, Card, Option, Screen, T } from '../components/ui';

type Step = 'welcome' | 'snooze' | 'goal' | 'time' | 'fitness' | 'mission' | 'plan' | 'try' | 'permissions';
const STEPS: Step[] = ['welcome', 'snooze', 'goal', 'time', 'fitness', 'mission', 'plan', 'try', 'permissions'];

export function Onboarding({ onTryMission, onFinish, initialStep }: { onTryMission: (m: MissionType) => void; onFinish: () => void; initialStep?: Step }) {
  const { upsertAlarm, updateSettings } = useStore();
  const [i, setI] = useState(initialStep ? STEPS.indexOf(initialStep) : 0);
  const [a, setA] = useState<QuizAnswers>({
    snoozeHabit: 'daily',
    wakeHour: 6,
    wakeMinute: 30,
    goal: 'discipline',
    fitness: 'regular',
    mission: 'pushups',
  });
  const [asking, setAsking] = useState(false);
  const plan = useMemo(() => buildPlan(a), [a]);
  const step = STEPS[i];
  const next = () => setI((n) => Math.min(STEPS.length - 1, n + 1));
  const set = <K extends keyof QuizAnswers>(k: K, v: QuizAnswers[K]) => setA((x) => ({ ...x, [k]: v }));

  const finish = async () => {
    setAsking(true);
    try {
      await requestAlarmPermissions();
    } finally {
      setAsking(false);
    }
    upsertAlarm(
      newAlarm({
        hour: a.wakeHour,
        minute: a.wakeMinute,
        label: 'Rise and win',
        mission: { type: plan.mission, reps: plan.reps || 10 },
      }),
    );
    updateSettings({ onboarded: true, quiz: a });
    onFinish();
  };

  const footer =
    step === 'permissions' ? (
      <Button title="Allow and continue" onPress={finish} loading={asking} testID="onb-allow" />
    ) : step === 'try' ? (
      <View style={{ gap: 10 }}>
        <Button title="Try 3 reps now" onPress={() => onTryMission(plan.mission === 'scan' ? 'pushups' : plan.mission)} testID="onb-try" />
        <Button title="Skip for now" variant="ghost" onPress={next} testID="onb-skip" />
      </View>
    ) : (
      <Button title={step === 'welcome' ? "Let's go" : step === 'plan' ? 'Looks good' : 'Continue'} onPress={next} testID="onb-next" />
    );

  return (
    <Screen footer={footer}>
      <View style={{ flexDirection: 'row', gap: 4, marginVertical: 14 }}>
        {STEPS.map((s, n) => (
          <View key={s} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: n <= i ? colors.orange : colors.border }} />
        ))}
      </View>
      {step === 'welcome' && (
        <View style={{ gap: 16, marginTop: 30 }}>
          <T size={64} align="center">
            ⏰💪
          </T>
          <T size={38} weight="800" align="center">
            Your snooze button just got fired.
          </T>
          <T size={18} color={colors.textDim} align="center">
            RiseRep is a real alarm that only stops when you do push-ups, squats or jumping jacks on camera.
          </T>
          <Card style={{ marginTop: 10 }}>
            <T size={15} color={colors.textDim} align="center">
              Reps are counted on your phone. No video is ever uploaded or saved.
            </T>
          </Card>
        </View>
      )}
      {step === 'snooze' && (
        <Q title="How often do you hit snooze?">
          <Option emoji="😇" title="Almost never" selected={a.snoozeHabit === 'never'} onPress={() => set('snoozeHabit', 'never')} />
          <Option emoji="😅" title="Some mornings" selected={a.snoozeHabit === 'sometimes'} onPress={() => set('snoozeHabit', 'sometimes')} />
          <Option emoji="😴" title="Every morning" selected={a.snoozeHabit === 'daily'} onPress={() => set('snoozeHabit', 'daily')} />
          <Option emoji="🧟" title="Five times, minimum" selected={a.snoozeHabit === 'many'} onPress={() => set('snoozeHabit', 'many')} />
        </Q>
      )}
      {step === 'goal' && (
        <Q title="What do you want your mornings for?">
          <Option emoji="🏋️" title="Gym before work" selected={a.goal === 'gym'} onPress={() => set('goal', 'gym')} />
          <Option emoji="📚" title="Study time" selected={a.goal === 'study'} onPress={() => set('goal', 'study')} />
          <Option emoji="💼" title="A calm start to work" selected={a.goal === 'work'} onPress={() => set('goal', 'work')} />
          <Option emoji="🔥" title="Discipline, every day" selected={a.goal === 'discipline'} onPress={() => set('goal', 'discipline')} />
        </Q>
      )}
      {step === 'time' && (
        <Q title="When do you want to be up?">
          <View style={{ marginTop: 20 }}>
            <TimePicker hour={a.wakeHour} minute={a.wakeMinute} onChange={(h, m) => setA((x) => ({ ...x, wakeHour: h, wakeMinute: m }))} />
          </View>
        </Q>
      )}
      {step === 'fitness' && (
        <Q title="How fit are you right now?" sub="We'll set your rep count. You can change it any time.">
          <Option emoji="🌱" title="Just starting" subtitle="Easy reps to get moving" selected={a.fitness === 'beginner'} onPress={() => set('fitness', 'beginner')} />
          <Option emoji="⚡" title="I work out sometimes" selected={a.fitness === 'regular'} onPress={() => set('fitness', 'regular')} />
          <Option emoji="🦾" title="Bring it on" subtitle="More reps, more awake" selected={a.fitness === 'athlete'} onPress={() => set('fitness', 'athlete')} />
        </Q>
      )}
      {step === 'mission' && (
        <Q title="Pick your wake-up mission">
          <Option emoji="💪" title="Push-ups" subtitle="The classic" selected={a.mission === 'pushups'} onPress={() => set('mission', 'pushups')} />
          <Option emoji="🦵" title="Squats" subtitle="Easy on the wrists" selected={a.mission === 'squats'} onPress={() => set('mission', 'squats')} />
          <Option emoji="⭐" title="Jumping jacks" subtitle="Gets your heart going" selected={a.mission === 'jacks'} onPress={() => set('mission', 'jacks')} />
          <Option emoji="🎲" title="Random" subtitle="A different one every day" selected={a.mission === 'random'} onPress={() => set('mission', 'random')} />
          <Option emoji="📷" title="Scan to stop" subtitle="Walk to the bathroom and scan a code" selected={a.mission === 'scan'} onPress={() => set('mission', 'scan')} />
        </Q>
      )}
      {step === 'plan' && (
        <View style={{ gap: 14, marginTop: 10 }}>
          <T size={30} weight="800">
            Your RiseRep plan
          </T>
          <T size={18} color={colors.textDim}>
            {plan.headline}
          </T>
          <Card style={{ gap: 12 }}>
            <Row label="Mission" value={plan.mission === 'scan' ? 'Scan to stop' : `${plan.reps} ${label(plan.mission)}`} />
            <Row label="Snooze" value="Gone" />
            <Row label="Time back each week" value={`about ${plan.hoursBackPerWeek} h`} />
          </Card>
          <T size={14} color={colors.textMuted}>
            Based on your answers about snoozing on weekdays.
          </T>
        </View>
      )}
      {step === 'try' && (
        <View style={{ gap: 16, marginTop: 30 }}>
          <T size={56} align="center">
            📱
          </T>
          <T size={30} weight="800" align="center">
            Try it before tomorrow
          </T>
          <T size={17} color={colors.textDim} align="center">
            Lean your phone against something on the floor, step back until your whole body is in view, and do 3 reps.
          </T>
        </View>
      )}
      {step === 'permissions' && (
        <View style={{ gap: 14, marginTop: 20 }}>
          <T size={30} weight="800">
            Two quick permissions
          </T>
          <Card style={{ gap: 6 }}>
            <T size={17} weight="700">
              ⏰ Alarms and notifications
            </T>
            <T size={15} color={colors.textDim}>
              So RiseRep can ring like your built-in alarm, even in silent mode.
            </T>
          </Card>
          <Card style={{ gap: 6 }}>
            <T size={17} weight="700">
              📷 Camera
            </T>
            <T size={15} color={colors.textDim}>
              Asked when your first mission starts. Reps are counted on your phone and nothing is recorded.
            </T>
          </Card>
        </View>
      )}
    </Screen>
  );
}

function label(m: MissionType) {
  return m === 'pushups' ? 'push-ups' : m === 'squats' ? 'squats' : m === 'jacks' ? 'jumping jacks' : 'mixed reps';
}

function Q({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8, marginTop: 10 }}>
      <T size={30} weight="800">
        {title}
      </T>
      {sub ? (
        <T size={16} color={colors.textDim}>
          {sub}
        </T>
      ) : null}
      <View style={{ marginTop: 12 }}>{children}</View>
    </View>
  );
}

function Row({ label: l, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
      <T size={16} color={colors.textDim}>
        {l}
      </T>
      <T size={16} weight="700" style={{ flexShrink: 1 }} align="right">
        {value}
      </T>
    </View>
  );
}
