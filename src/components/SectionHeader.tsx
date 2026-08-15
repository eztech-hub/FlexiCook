import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { spacing, typography } from '@/ui/theme';

export function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.lg },
  title: typography.heading,
  subtitle: { ...typography.small, marginTop: 3 },
});
