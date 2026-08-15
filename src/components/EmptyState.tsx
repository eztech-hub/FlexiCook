import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChefHat } from 'lucide-react-native';
import { colors, radii, spacing, typography } from '@/ui/theme';
import { Button } from './Button';

type EmptyStateProps = { title: string; message: string; actionLabel?: string; onAction?: () => void };

export function EmptyState({ title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.icon}><ChefHat size={28} color={colors.herb} /></View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} style={styles.button} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: spacing.xxl, backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line },
  icon: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.herbSoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  title: { ...typography.heading, textAlign: 'center' },
  message: { ...typography.body, color: colors.inkMuted, textAlign: 'center', marginTop: spacing.sm, maxWidth: 360 },
  button: { marginTop: spacing.xl, minWidth: 180 },
});
