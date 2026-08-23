import React, { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronLeft, Database, Download, Upload } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { useApp } from '@/state/AppProvider';
import { colors, radii, spacing, typography } from '@/ui/theme';

export default function LocalDataScreen() {
  const { state, exportLocalData, importLocalData } = useApp();
  const backup = useMemo(() => exportLocalData(), [exportLocalData]);
  const [restoreValue, setRestoreValue] = useState('');
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();

  const downloadBackup = () => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      setMessage('Select and copy the backup JSON below.');
      return;
    }
    const blob = new Blob([backup], { type: 'application/json' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `flexicook-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
    setMessage('Backup downloaded.');
    setError(undefined);
  };

  const restoreBackup = () => {
    const result = importLocalData(restoreValue);
    if (result.error) {
      setError(result.error);
      setMessage(undefined);
      return;
    }
    setError(undefined);
    setMessage('Backup restored locally.');
    setRestoreValue('');
  };

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close local data tools" onPress={() => router.back()} style={styles.back}>
          <ChevronLeft size={24} color={colors.ink} />
        </Pressable>
        <View><Text style={styles.eyebrow}>LOCAL EDITION</Text><Text style={styles.title}>Your data, in your hands</Text></View>
      </View>

      <View style={styles.notice}>
        <Database size={23} color={colors.herb} />
        <View style={styles.noticeCopy}>
          <Text style={styles.noticeTitle}>Stored only in this browser</Text>
          <Text style={styles.noticeText}>{state.importedRecipes.length} imported recipes, {state.savedPosts.length} saved posts, {Object.keys(state.versions).length} adapted recipes, and {state.collections.length} collections are included.</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Export a backup</Text>
      <Text style={styles.help}>The file contains structured recipes, original versions, adaptations, saved recipes, saved post links and previews, collections, and preferences.</Text>
      <TextInput accessibilityLabel="FlexiCook backup JSON" value={backup} editable={false} multiline selectTextOnFocus style={styles.backupBox} />
      <Button label="Download backup file" icon={<Download size={18} color={colors.surface} />} onPress={downloadBackup} style={styles.button} />

      <Text style={styles.sectionTitle}>Restore a backup</Text>
      <Text style={styles.help}>Paste a FlexiCook local backup. It is fully validated before replacing the data in this browser.</Text>
      <TextInput accessibilityLabel="Backup JSON to restore" value={restoreValue} onChangeText={setRestoreValue} multiline placeholder="Paste backup JSON here…" placeholderTextColor={colors.inkMuted} style={styles.restoreBox} />
      <Button label="Validate & restore" variant="secondary" icon={<Upload size={18} color={colors.herb} />} disabled={!restoreValue.trim()} onPress={restoreBackup} style={styles.button} />
      {message ? <Text accessibilityRole="alert" style={styles.success}>{message}</Text> : null}
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { ...typography.label, color: colors.accent, fontSize: 10 },
  title: typography.title,
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, backgroundColor: colors.herbSoft, borderRadius: radii.lg, padding: spacing.lg, marginTop: spacing.xl },
  noticeCopy: { flex: 1 },
  noticeTitle: { ...typography.label, color: colors.herb },
  noticeText: { ...typography.small, color: colors.herb, marginTop: 3 },
  sectionTitle: { ...typography.title, marginTop: spacing.xxl },
  help: { ...typography.small, marginTop: spacing.sm },
  backupBox: { ...typography.small, minHeight: 150, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.md, textAlignVertical: 'top' },
  restoreBox: { ...typography.body, minHeight: 170, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.md, textAlignVertical: 'top' },
  button: { marginTop: spacing.md },
  success: { ...typography.small, color: colors.herb, marginTop: spacing.md },
  error: { ...typography.small, color: colors.danger, marginTop: spacing.md },
});
