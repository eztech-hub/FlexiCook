import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { ChevronLeft, Clock3, Pause, Play, X } from 'lucide-react-native';
import { formatIngredientAmount } from '@/engine/formatMeasurement';
import { renderInstructionText } from '@/engine/renderInstruction';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { useApp } from '@/state/AppProvider';
import { colors, radii, spacing, typography } from '@/ui/theme';

const formatTimer = (seconds: number): string => `${Math.floor(seconds / 60)}:${`${seconds % 60}`.padStart(2, '0')}`;

export default function CookModeScreen() {
  useKeepAwake('flexicook-cook-mode', { suppressDeactivateWarnings: true });
  const params = useLocalSearchParams<{ id: string }>();
  const recipeId = Array.isArray(params.id) ? params.id[0] : params.id;
  const { getRecipe, getVersion, state } = useApp();
  const recipe = getRecipe(recipeId);
  const version = getVersion(recipeId);
  const steps = useMemo(() => recipe ? [...recipe.instructions].sort((a, b) => a.order - b.order) : [], [recipe]);
  const [stepIndex, setStepIndex] = useState(0);
  const [remaining, setRemaining] = useState(steps[0]?.durationSeconds ?? 0);
  const [timerRunning, setTimerRunning] = useState(false);
  const step = steps[stepIndex];
  const effectiveSkill = version?.history[version.history.length - 1]?.constraints?.skillLevel ?? state.preferences.skillLevel;

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setRemaining((current) => {
        if (current <= 1) {
          setTimerRunning(false);
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  if (!recipe || !step) {
    return <Screen contentStyle={styles.notFound}><EmptyState title="Cook mode unavailable" message="This recipe doesn’t have structured instructions yet." actionLabel="Go back" onAction={() => router.back()} /></Screen>;
  }

  const referenced = (step.ingredientRefs ?? []).map((id) => recipe.ingredients.find((ingredient) => ingredient.id === id)).filter((ingredient) => ingredient !== undefined);
  const isLast = stepIndex === steps.length - 1;
  const goToStep = (index: number) => {
    const nextIndex = Math.max(0, Math.min(steps.length - 1, index));
    setStepIndex(nextIndex);
    setRemaining(steps[nextIndex]?.durationSeconds ?? 0);
    setTimerRunning(false);
  };

  return (
    <Screen scroll={false} safeBottom contentStyle={styles.screen}>
      <View style={styles.topBar}>
        <View><Text style={styles.recipeTitle} numberOfLines={1}>{recipe.title}</Text><Text style={styles.stepLabel}>Step {stepIndex + 1} of {steps.length}</Text></View>
        <Pressable accessibilityRole="button" accessibilityLabel="Exit cook mode" onPress={() => router.back()} style={styles.close}><X size={23} color={colors.ink} /></Pressable>
      </View>
      <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${((stepIndex + 1) / steps.length) * 100}%` }]} /></View>
      <View style={styles.body}>
        {referenced.length ? (
          <View style={styles.ingredientsBlock}>
            <Text style={styles.addLabel}>YOU’LL USE</Text>
            {referenced.map((ingredient) => <View key={ingredient.id} style={styles.ingredientLine}><Text style={styles.ingredientAmount}>{formatIngredientAmount(ingredient, state.preferences.unitSystem)}</Text><Text style={styles.ingredientName}>{ingredient.name}</Text></View>)}
          </View>
        ) : null}
        <Text style={styles.instruction}>{renderInstructionText(recipe, step, effectiveSkill, state.preferences.unitSystem)}</Text>
        {step.technique ? <View style={styles.tip}><Text style={styles.tipLabel}>{step.technique}</Text><Text style={styles.tipText}>Look for the visual cue in the step—timing is a guide, not a test.</Text></View> : null}
        {step.durationSeconds ? (
          <View style={styles.timerCard}>
            <View style={styles.timerCopy}><Clock3 size={22} color={colors.accent} /><View><Text style={styles.timerTime}>{formatTimer(remaining)}</Text><Text style={styles.timerLabel}>{remaining === 0 ? 'Timer complete' : timerRunning ? 'Timer running' : `${Math.ceil(step.durationSeconds / 60)} minute timer`}</Text></View></View>
            <Pressable accessibilityRole="button" accessibilityLabel={timerRunning ? 'Pause timer' : remaining === 0 ? 'Restart timer' : 'Start timer'} onPress={() => { if (remaining === 0) setRemaining(step.durationSeconds ?? 0); setTimerRunning((running) => !running); }} style={styles.timerButton}>{timerRunning ? <Pause size={22} color={colors.surface} fill={colors.surface} /> : <Play size={22} color={colors.surface} fill={colors.surface} />}</Pressable>
          </View>
        ) : null}
      </View>
      <View style={styles.footer}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous step" disabled={stepIndex === 0} onPress={() => goToStep(stepIndex - 1)} style={[styles.navButton, stepIndex === 0 && styles.disabled]}><ChevronLeft size={25} color={colors.ink} /><Text style={styles.navLabel}>Previous</Text></Pressable>
        <Button label={isLast ? 'Finish' : 'Next step'} onPress={() => isLast ? router.back() : goToStep(stepIndex + 1)} style={styles.nextButton} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: spacing.xl },
  notFound: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: spacing.sm, paddingBottom: spacing.lg },
  recipeTitle: { ...typography.label, maxWidth: 270 },
  stepLabel: { ...typography.small, marginTop: 2 },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  progressTrack: { height: 5, borderRadius: 3, backgroundColor: colors.line },
  progressFill: { height: 5, borderRadius: 3, backgroundColor: colors.accent },
  body: { flex: 1, justifyContent: 'center', paddingVertical: spacing.xl },
  ingredientsBlock: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.line, marginBottom: spacing.xl },
  addLabel: { ...typography.label, color: colors.accent, fontSize: 10, marginBottom: spacing.sm },
  ingredientLine: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm, paddingVertical: 3 },
  ingredientAmount: { ...typography.heading, color: colors.herb },
  ingredientName: { ...typography.body, textTransform: 'capitalize' },
  instruction: { ...typography.display, fontSize: 30, lineHeight: 39 },
  tip: { borderLeftWidth: 3, borderLeftColor: colors.herb, paddingLeft: spacing.md, marginTop: spacing.xl },
  tipLabel: { ...typography.label, color: colors.herb, textTransform: 'capitalize' },
  tipText: { ...typography.small, marginTop: 3 },
  timerCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.accentSoft, borderRadius: radii.lg, padding: spacing.lg, marginTop: spacing.xxl },
  timerCopy: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  timerTime: { ...typography.title, color: colors.accent },
  timerLabel: { ...typography.small, color: colors.accent },
  timerButton: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg },
  navButton: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 2 },
  navLabel: typography.label,
  disabled: { opacity: 0.3 },
  nextButton: { flex: 1 },
});
