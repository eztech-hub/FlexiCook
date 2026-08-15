import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ChefHat, Gauge, Ruler, Sparkles } from 'lucide-react-native';
import type { SkillLevel, UnitSystem } from '@/domain/recipe';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Screen } from '@/components/Screen';
import { useApp } from '@/state/AppProvider';
import { colors, radii, spacing, typography } from '@/ui/theme';

const skillOptions: { value: SkillLevel; title: string; detail: string }[] = [
  { value: 'beginner', title: 'Beginner', detail: 'Show technique help when it’s useful' },
  { value: 'comfortable', title: 'Comfortable', detail: 'Keep steps clear and concise' },
  { value: 'experienced', title: 'Experienced', detail: 'Show the shortest useful directions' },
];
const interests = ['Quick dinners', 'High protein', 'Korean', 'Italian', 'Vegetarian', 'Baking', 'One-pan', 'Seafood'];

export default function OnboardingScreen() {
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [skillLevel, setSkillLevel] = useState<SkillLevel>('beginner');
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('us');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  const finish = () => {
    completeOnboarding(skillLevel, unitSystem, selectedInterests);
    router.replace('/(tabs)');
  };

  return (
    <Screen scroll={false} safeBottom contentStyle={styles.screen}>
      <View style={styles.progressRow}>{[0, 1, 2, 3].map((value) => <View key={value} style={[styles.progress, value <= step && styles.progressActive]} />)}</View>
      {step === 0 ? (
        <View style={styles.center}>
          <View style={styles.logo}><ChefHat size={38} color={colors.surface} /></View>
          <Text style={styles.brand}>FlexiCook</Text>
          <Text style={styles.headline}>Recipes that adapt to you.</Text>
          <Text style={styles.copy}>Tell us what you have. We’ll make the quantities, substitutions, and instructions work together.</Text>
          <View style={styles.demoRow}><Sparkles size={18} color={colors.accent} /><Text style={styles.demoText}>No prompts. No ratio math. Just cook.</Text></View>
        </View>
      ) : null}
      {step === 1 ? (
        <View style={styles.panel}>
          <View style={styles.stepIcon}><Gauge size={25} color={colors.herb} /></View>
          <Text style={styles.title}>How comfortable are you cooking?</Text>
          <Text style={styles.copyLeft}>We’ll tune the amount of guidance. You can change this anytime.</Text>
          <View style={styles.optionList}>{skillOptions.map((option) => (
            <Pressable key={option.value} accessibilityRole="radio" accessibilityState={{ checked: skillLevel === option.value }} onPress={() => setSkillLevel(option.value)} style={[styles.option, skillLevel === option.value && styles.optionSelected]}>
              <View style={styles.optionCopy}><Text style={styles.optionTitle}>{option.title}</Text><Text style={styles.optionDetail}>{option.detail}</Text></View>
              <View style={[styles.radio, skillLevel === option.value && styles.radioSelected]}>{skillLevel === option.value ? <View style={styles.radioDot} /> : null}</View>
            </Pressable>
          ))}</View>
        </View>
      ) : null}
      {step === 2 ? (
        <View style={styles.panel}>
          <View style={styles.stepIcon}><Ruler size={25} color={colors.herb} /></View>
          <Text style={styles.title}>What measurements do you use?</Text>
          <Text style={styles.copyLeft}>FlexiCook converts compatible measurements safely—never guessing weight from volume.</Text>
          <View style={styles.measureRow}>
            <Pressable onPress={() => setUnitSystem('us')} style={[styles.measureCard, unitSystem === 'us' && styles.optionSelected]}><Text style={styles.measureTitle}>US</Text><Text style={styles.optionDetail}>cups · tbsp · oz · lb</Text></Pressable>
            <Pressable onPress={() => setUnitSystem('metric')} style={[styles.measureCard, unitSystem === 'metric' && styles.optionSelected]}><Text style={styles.measureTitle}>Metric</Text><Text style={styles.optionDetail}>ml · L · g · kg</Text></Pressable>
          </View>
        </View>
      ) : null}
      {step === 3 ? (
        <View style={styles.panel}>
          <View style={styles.stepIcon}><Sparkles size={25} color={colors.herb} /></View>
          <Text style={styles.title}>What do you like cooking?</Text>
          <Text style={styles.copyLeft}>Optional—choose a few to shape discovery.</Text>
          <View style={styles.chips}>{interests.map((interest) => <Chip key={interest} label={interest} showCheck selected={selectedInterests.includes(interest)} onPress={() => setSelectedInterests((current) => current.includes(interest) ? current.filter((item) => item !== interest) : [...current, interest])} />)}</View>
        </View>
      ) : null}
      <View style={styles.footer}>
        {step > 0 ? <Button label="Back" variant="quiet" onPress={() => setStep((value) => value - 1)} style={styles.backButton} /> : null}
        <Button label={step === 3 ? 'Start cooking' : 'Continue'} onPress={() => step === 3 ? finish() : setStep((value) => value + 1)} style={styles.continueButton} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { padding: spacing.xl },
  progressRow: { flexDirection: 'row', gap: spacing.sm, paddingTop: spacing.sm },
  progress: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.line },
  progressActive: { backgroundColor: colors.accent },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
  logo: { width: 76, height: 76, borderRadius: 26, backgroundColor: colors.herb, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xl },
  brand: { ...typography.display, color: colors.herb },
  headline: { ...typography.title, textAlign: 'center', marginTop: spacing.sm },
  copy: { ...typography.body, color: colors.inkMuted, textAlign: 'center', marginTop: spacing.md, maxWidth: 420 },
  demoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.accentSoft, borderRadius: radii.pill, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, marginTop: spacing.xxl },
  demoText: { ...typography.label, color: colors.accent },
  panel: { flex: 1, paddingTop: spacing.xxxl },
  stepIcon: { width: 52, height: 52, borderRadius: 18, backgroundColor: colors.herbSoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xl },
  title: typography.display,
  copyLeft: { ...typography.body, color: colors.inkMuted, marginTop: spacing.md, maxWidth: 480 },
  optionList: { gap: spacing.md, marginTop: spacing.xxl },
  option: { minHeight: 78, borderRadius: radii.md, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', padding: spacing.lg },
  optionSelected: { borderColor: colors.herb, backgroundColor: colors.herbSoft },
  optionCopy: { flex: 1 },
  optionTitle: typography.heading,
  optionDetail: { ...typography.small, marginTop: 3 },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: colors.herb },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.herb },
  measureRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xxl },
  measureCard: { flex: 1, minHeight: 132, borderRadius: radii.lg, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface, padding: spacing.xl, justifyContent: 'center' },
  measureTitle: { ...typography.title, color: colors.herb, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xxl },
  footer: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  backButton: { minWidth: 84 },
  continueButton: { flex: 1 },
});
