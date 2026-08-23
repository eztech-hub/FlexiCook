import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { BookmarkPlus, ClipboardPaste, FileImage, Link2, PenLine, ShieldCheck } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { runtimeConfig } from '@/config/runtime';
import { createRecipeImportService } from '@/services/import/createRecipeImportService';
import { setImportDraft } from '@/services/import/importDraftStore';
import { LocalPostPreviewService } from '@/services/posts/LocalPostPreviewService';
import { useApp } from '@/state/AppProvider';
import { colors, radii, spacing, typography } from '@/ui/theme';

type ImportMode = 'url' | 'text' | 'image';

const exampleText = `Weeknight Lemon Pasta
Ingredients
12 oz spaghetti
2 tbsp olive oil
3 cloves garlic, sliced
1 lemon
1/2 cup parmesan
Instructions
Boil the pasta until just tender.
Warm the oil and garlic in a skillet.
Toss with pasta, lemon, and parmesan.`;

export default function ImportScreen() {
  const service = useMemo(() => createRecipeImportService(), []);
  const postPreviewService = useMemo(() => new LocalPostPreviewService(), []);
  const { savePost } = useApp();
  const [mode, setMode] = useState<ImportMode>('url');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [fallbackText, setFallbackText] = useState('');
  const [loadingAction, setLoadingAction] = useState<'recipe' | 'post'>();
  const [error, setError] = useState<string>();
  const [localService, setLocalService] = useState<'checking' | 'ready' | 'offline'>('checking');

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    fetch(`${runtimeConfig.localImportEndpoint}/health`, { signal: controller.signal })
      .then((response) => { if (active) setLocalService(response.ok ? 'ready' : 'offline'); })
      .catch(() => { if (active) setLocalService('offline'); })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  const submit = async () => {
    setLoadingAction('recipe');
    setError(undefined);
    try {
      const preview = mode === 'url' ? await service.fromUrl(url, fallbackText || undefined) : await service.fromText(text);
      setImportDraft(preview.recipe, preview.warnings);
      router.push('/import-review');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The recipe could not be imported.');
    } finally {
      setLoadingAction(undefined);
    }
  };

  const saveLink = async () => {
    setLoadingAction('post');
    setError(undefined);
    try {
      const result = await postPreviewService.fromUrl(url);
      savePost(result.post);
      router.push({
        pathname: '/(tabs)/saved',
        params: {
          mode: 'posts',
          notice: result.warning ?? 'Post saved with its public preview.',
        },
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The post could not be saved.');
    } finally {
      setLoadingAction(undefined);
    }
  };

  return (
    <Screen contentStyle={styles.screen}>
      <Text style={styles.title}>Bring any recipe</Text>
      <Text style={styles.subtitle}>We’ll turn it into a structured recipe you can adapt.</Text>
      <View style={styles.modeGrid}>
        <ImportModeButton icon={<Link2 size={22} color={colors.herb} />} title="URL" active={mode === 'url'} onPress={() => { setMode('url'); setError(undefined); }} />
        <ImportModeButton icon={<ClipboardPaste size={22} color={colors.herb} />} title="Text" active={mode === 'text'} onPress={() => { setMode('text'); setError(undefined); }} />
        <ImportModeButton icon={<FileImage size={22} color={colors.herb} />} title="Screenshot" active={mode === 'image'} onPress={() => { setMode('image'); setError(undefined); }} />
        <ImportModeButton icon={<PenLine size={22} color={colors.herb} />} title="Create" onPress={() => router.push('/manual-recipe')} />
      </View>

      {mode === 'url' ? (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Save a post or import a recipe</Text>
          <View style={styles.serviceRow}><View style={[styles.serviceDot, localService === 'ready' ? styles.serviceReady : localService === 'offline' ? styles.serviceOffline : undefined]} /><Text style={styles.serviceText}>{localService === 'ready' ? 'Local link previews and recipe extraction ready' : localService === 'offline' ? 'Local link service offline · links can still be saved' : 'Checking local link service…'}</Text></View>
          <TextInput accessibilityLabel="Post or recipe URL" value={url} onChangeText={setUrl} autoCapitalize="none" keyboardType="url" placeholder="https://instagram.com/p/..." placeholderTextColor={colors.inkMuted} style={styles.input} />
          <Text style={styles.help}>Save a public post with its available thumbnail and reopen it anytime from Saved → Posts.</Text>
          <Button label="Save post" icon={<BookmarkPlus size={19} color={colors.surface} />} loading={loadingAction === 'post'} disabled={!url.trim() || loadingAction === 'recipe'} onPress={() => void saveLink()} style={styles.button} />
          <Text style={styles.recipeDivider}>OR STRUCTURE IT AS A RECIPE</Text>
          <Text style={styles.help}>Recipe websites are read when they expose Recipe JSON-LD. Social links can use pasted caption or recipe text below.</Text>
          <View style={styles.fallbackBox}><Text style={styles.fallbackTitle}>Caption or recipe text (optional fallback)</Text><TextInput accessibilityLabel="Recipe caption fallback" value={fallbackText} onChangeText={setFallbackText} multiline placeholder="Paste the caption if the source blocks extraction..." placeholderTextColor={colors.inkMuted} style={styles.textAreaSmall} /></View>
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <Button label="Import recipe & review" variant="secondary" loading={loadingAction === 'recipe'} disabled={!url.trim() || loadingAction === 'post'} onPress={() => void submit()} style={styles.button} />
        </View>
      ) : null}

      {mode === 'text' ? (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Paste recipe text</Text>
          <Text style={styles.help}>Include Ingredients and Instructions headings. You’ll review the structured result before saving.</Text>
          <TextInput accessibilityLabel="Recipe text" value={text} onChangeText={setText} multiline textAlignVertical="top" placeholder={exampleText} placeholderTextColor={colors.inkMuted} style={styles.textArea} />
          <Pressable accessibilityRole="button" onPress={() => setText(exampleText)}><Text style={styles.exampleLink}>Use an example recipe</Text></Pressable>
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <Button label="Structure recipe" loading={loadingAction === 'recipe'} disabled={!text.trim()} onPress={() => void submit()} style={styles.button} />
        </View>
      ) : null}

      {mode === 'image' ? (
        <View style={styles.formCard}>
          <View style={styles.imageIcon}><FileImage size={34} color={colors.accent} /></View>
          <Text style={[styles.formTitle, styles.centerText]}>Screenshot import is provider-ready</Text>
          <Text style={[styles.help, styles.centerText]}>Screenshot understanding requires an optional local vision model. The rules-only edition keeps images private by asking you to paste the visible text.</Text>
          <Button label="Paste visible text instead" onPress={() => setMode('text')} style={styles.button} />
        </View>
      ) : null}

      <View style={styles.trustRow}><ShieldCheck size={20} color={colors.herb} /><Text style={styles.trustText}>Processing mode: {runtimeConfig.aiProvider === 'ollama' ? `local Ollama · ${runtimeConfig.ollamaModel}` : 'deterministic local rules'}. Original attribution stays attached and every import requires review.</Text></View>
    </Screen>
  );
}

function ImportModeButton({ icon, title, active = false, onPress }: { icon: React.ReactNode; title: string; active?: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress} style={({ pressed }) => [styles.modeButton, active && styles.modeActive, pressed && styles.pressed]}>{icon}<Text style={styles.modeLabel}>{title}</Text></Pressable>;
}

const styles = StyleSheet.create({
  screen: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  title: typography.display,
  subtitle: { ...typography.body, color: colors.inkMuted, marginTop: spacing.sm },
  modeGrid: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xl },
  modeButton: { flex: 1, minHeight: 78, backgroundColor: colors.surface, borderRadius: radii.md, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  modeActive: { borderColor: colors.herb, backgroundColor: colors.herbSoft },
  modeLabel: typography.label,
  pressed: { opacity: 0.65 },
  formCard: { backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, padding: spacing.lg, marginTop: spacing.xl },
  formTitle: typography.heading,
  help: { ...typography.small, marginTop: spacing.sm },
  serviceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  serviceDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.line },
  serviceReady: { backgroundColor: colors.herb },
  serviceOffline: { backgroundColor: colors.gold },
  serviceText: { ...typography.small, flex: 1 },
  input: { ...typography.body, minHeight: 54, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.background, borderRadius: radii.md, paddingHorizontal: spacing.lg, marginTop: spacing.lg },
  fallbackBox: { marginTop: spacing.lg },
  recipeDivider: { ...typography.label, color: colors.inkMuted, fontSize: 10, marginTop: spacing.xl, marginBottom: spacing.xs, letterSpacing: 0.8 },
  fallbackTitle: typography.label,
  textAreaSmall: { ...typography.body, minHeight: 96, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.background, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.sm, textAlignVertical: 'top' },
  textArea: { ...typography.body, minHeight: 260, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.background, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.lg, textAlignVertical: 'top' },
  exampleLink: { ...typography.label, color: colors.accent, marginTop: spacing.md },
  error: { ...typography.small, color: colors.danger, marginTop: spacing.md },
  button: { marginTop: spacing.lg },
  imageIcon: { width: 70, height: 70, borderRadius: 24, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  centerText: { textAlign: 'center' },
  trustRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, marginTop: spacing.xl, paddingHorizontal: spacing.sm },
  trustText: { ...typography.small, flex: 1 },
});
