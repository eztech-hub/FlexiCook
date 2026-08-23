import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { ExternalLink, Link2, Trash2 } from 'lucide-react-native';
import type { SavedPost } from '@/domain/savedPost';
import { colors, radii, shadow, spacing, typography } from '@/ui/theme';

const platformLabels: Record<SavedPost['platform'], string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  web: 'Web',
};

export function SavedPostCard({ post, onRemove }: { post: SavedPost; onRemove: () => void }) {
  const [thumbnailFailed, setThumbnailFailed] = useState(false);
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const platform = platformLabels[post.platform];
  const hostname = new URL(post.url).hostname.replace(/^www\./, '');

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Open ${post.title} on ${platform}`}
        onPress={() => void Linking.openURL(post.url)}
        style={({ pressed }) => [styles.openAction, pressed && styles.pressed]}
      >
        <View style={styles.thumbnailWrap}>
          <View style={styles.thumbnailFallback}><Link2 size={28} color={colors.herb} /></View>
          {post.thumbnailUrl && !thumbnailFailed ? (
            <Image
              source={{ uri: post.thumbnailUrl }}
              accessibilityLabel={`Preview for ${post.title}`}
              style={styles.thumbnail}
              contentFit="cover"
              transition={180}
              onError={() => setThumbnailFailed(true)}
            />
          ) : null}
        </View>
        <View style={styles.body}>
          <Text style={styles.platform}>{platform}</Text>
          <Text style={styles.title} numberOfLines={2}>{post.title}</Text>
          {post.creator ? <Text style={styles.creator} numberOfLines={1}>{post.creator}</Text> : null}
          {post.description ? <Text style={styles.description} numberOfLines={2}>{post.description}</Text> : null}
          <View style={styles.destination}><ExternalLink size={14} color={colors.accent} /><Text style={styles.hostname} numberOfLines={1}>{hostname}</Text></View>
        </View>
      </Pressable>
      {confirmingRemove ? (
        <View style={styles.confirmRemove}>
          <Text style={styles.confirmLabel}>Remove?</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Cancel removing saved post" onPress={() => setConfirmingRemove(false)} style={styles.confirmAction}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={`Confirm removing ${post.title}`} onPress={onRemove} style={[styles.confirmAction, styles.confirmDelete]}>
            <Text style={styles.deleteText}>Delete</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${post.title} from saved posts`}
          hitSlop={8}
          onPress={() => setConfirmingRemove(true)}
          style={styles.removeButton}
        >
          <Trash2 size={18} color={colors.danger} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 138, backgroundColor: colors.surface, borderRadius: radii.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.line, ...shadow },
  openAction: { flex: 1, flexDirection: 'row' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  thumbnailWrap: { position: 'relative', width: 138, minHeight: 138, backgroundColor: colors.herbSoft },
  thumbnailFallback: { position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' },
  thumbnail: { position: 'absolute', inset: 0, backgroundColor: colors.surfaceMuted },
  body: { flex: 1, padding: spacing.lg, paddingRight: 54 },
  platform: { ...typography.label, color: colors.accent, textTransform: 'uppercase', fontSize: 11, marginBottom: 5 },
  title: { ...typography.heading, fontSize: 18, lineHeight: 23 },
  creator: { ...typography.small, color: colors.herb, marginTop: spacing.xs },
  description: { ...typography.small, marginTop: spacing.sm },
  destination: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: spacing.sm },
  hostname: { ...typography.small, color: colors.accent, flex: 1 },
  removeButton: { position: 'absolute', top: spacing.md, right: spacing.md, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.95)', alignItems: 'center', justifyContent: 'center' },
  confirmRemove: { position: 'absolute', top: spacing.sm, right: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, padding: spacing.xs, paddingLeft: spacing.sm, borderRadius: radii.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, ...shadow },
  confirmLabel: { ...typography.small, color: colors.ink },
  confirmAction: { minHeight: 34, paddingHorizontal: spacing.sm, borderRadius: radii.sm, alignItems: 'center', justifyContent: 'center' },
  confirmDelete: { backgroundColor: '#F9E8E6' },
  cancelText: { ...typography.label, color: colors.inkMuted, fontSize: 12 },
  deleteText: { ...typography.label, color: colors.danger, fontSize: 12 },
});
