import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';

type ButtonProps = { title: string; onPress: () => void; secondary?: boolean; disabled?: boolean };
export function Button({ title, onPress, secondary = false, disabled = false }: ButtonProps) {
  const { theme } = useTheme();
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, { backgroundColor: secondary ? theme.colors.surface : theme.colors.primary, borderColor: secondary ? theme.colors.border : theme.colors.primary }, pressed && styles.pressed, disabled && styles.disabled]}>
    <Text style={[styles.label, { color: secondary ? theme.colors.text : theme.colors.surface }]}>{title}</Text>
  </Pressable>;
}
const styles = StyleSheet.create({ button: { minHeight: 54, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 }, label: { fontSize: 15, fontWeight: '700', letterSpacing: 0.1 }, pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] }, disabled: { opacity: 0.5 }, });
