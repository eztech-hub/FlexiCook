import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronLeft, ExternalLink, Images } from 'lucide-react-native';

import { Screen } from '@/components/Screen';
import { recipePhotoCredits } from '@/data/recipePhotoCredits';
import { colors, radii, spacing, typography } from '@/ui/theme';

export default function PhotoCreditsScreen() {
  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close photo credits" onPress={() => router.back()} style={styles.back}>
          <ChevronLeft size={24} color={colors.ink} />
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.eyebrow}>OPENLY LICENSED PHOTOGRAPHY</Text>
          <Text style={styles.title}>Recipe photo credits</Text>
        </View>
      </View>

      <View style={styles.notice}>
        <Images size={23} color={colors.herb} />
        <Text style={styles.noticeText}>These 150 photographs come from Wikimedia Commons. Tap any credit to view its original file page, creator, and license details.</Text>
      </View>

      <View style={styles.list}>
        {recipePhotoCredits.map((credit) => (
          <Pressable
            key={credit.recipeId}
            accessibilityRole="link"
            accessibilityLabel={`Photo credit for ${credit.recipeTitle}`}
            onPress={() => void Linking.openURL(credit.sourceFileUrl)}
            style={({ pressed }) => [styles.credit, pressed && styles.pressed]}
          >
            <View style={styles.creditCopy}>
              <Text style={styles.recipeTitle}>{credit.recipeTitle}</Text>
              <Text style={styles.creator}>{credit.creator}</Text>
              <Text style={styles.license}>{credit.license}</Text>
            </View>
            <ExternalLink size={18} color={colors.accent} />
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  headerCopy: { flex: 1 },
  eyebrow: { ...typography.label, color: colors.accent, fontSize: 10 },
  title: typography.title,
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, backgroundColor: colors.herbSoft, borderRadius: radii.lg, padding: spacing.lg, marginTop: spacing.xl },
  noticeText: { ...typography.small, color: colors.herb, flex: 1 },
  list: { gap: spacing.sm, marginTop: spacing.xl },
  credit: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: spacing.md },
  creditCopy: { flex: 1 },
  recipeTitle: typography.heading,
  creator: { ...typography.small, color: colors.inkMuted, marginTop: 2 },
  license: { ...typography.label, color: colors.accent, marginTop: spacing.xs, fontSize: 11 },
  pressed: { opacity: 0.65 },
});
