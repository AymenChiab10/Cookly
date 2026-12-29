import React from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';

type InputProps = TextInputProps & { label: string };
export function Input({ label, style, ...props }: InputProps) {
  const { theme } = useTheme();
  return <TextInput accessibilityLabel={label} placeholderTextColor={theme.colors.muted} {...props} style={[styles.input, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, color: theme.colors.text }, style]} />;
}
const styles = StyleSheet.create({ input: { minHeight: 52, borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, fontSize: 16 }, });
