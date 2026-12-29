import React from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeContext';

type InputProps = TextInputProps & { label: string };
export function Input({ label, style, ...props }: InputProps) {
  const { theme } = useTheme();
  return <View style={styles.wrap}><AppText variant="caption" style={styles.label}>{label}</AppText><TextInput accessibilityLabel={label} placeholderTextColor={theme.colors.muted} {...props} style={[styles.input, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, color: theme.colors.text }, style]} /></View>;
}
const styles = StyleSheet.create({ wrap: { gap: 7 }, label: { fontWeight: '700' }, input: { minHeight: 52, borderWidth: 1, borderRadius: 15, paddingHorizontal: 16, fontSize: 16 }, });
