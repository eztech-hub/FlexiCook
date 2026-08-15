import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { colors, radii, spacing, typography } from '@/ui/theme';

type SearchBarProps = { value: string; onChangeText: (value: string) => void; placeholder?: string };

export function SearchBar({ value, onChangeText, placeholder = 'Search recipes, ingredients, cuisines...' }: SearchBarProps) {
  return (
    <View style={styles.container}>
      <Search size={20} color={colors.inkMuted} />
      <TextInput
        accessibilityLabel="Search recipes"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.inkMuted}
        autoCapitalize="none"
        returnKeyType="search"
        style={styles.input}
      />
      {value ? <X size={19} color={colors.inkMuted} onPress={() => onChangeText('')} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 54, borderRadius: radii.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, gap: spacing.md },
  input: { ...typography.body, flex: 1, paddingVertical: spacing.md },
});
