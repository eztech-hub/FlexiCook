import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Check } from 'lucide-react-native';
import { colors, radii, spacing, typography } from '@/ui/theme';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  showCheck?: boolean;
};

export function Chip({ label, selected = false, onPress, showCheck = false }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        selected && styles.selected,
        pressed && onPress && styles.pressed,
      ]}
    >
      {selected && showCheck ? <Check size={14} color={colors.surface} strokeWidth={3} /> : null}
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 38,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  selected: { backgroundColor: colors.herb, borderColor: colors.herb },
  label: { ...typography.label, color: colors.inkMuted },
  selectedLabel: { color: colors.surface },
  pressed: { opacity: 0.72 },
});
