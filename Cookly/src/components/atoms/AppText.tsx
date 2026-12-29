import React from 'react';
import { StyleSheet, Text as NativeText, type TextProps as NativeTextProps } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';

type AppTextProps = NativeTextProps & { muted?: boolean; variant?: 'title' | 'body' | 'caption' };
export function AppText({ muted = false, variant = 'body', style, ...props }: AppTextProps) {
  const { theme } = useTheme();
  return <NativeText {...props} style={[styles[variant], { color: muted ? theme.colors.muted : theme.colors.text }, style]} />;
}
const styles = StyleSheet.create({ title: { fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.6 }, body: { fontSize: 16, lineHeight: 24 }, caption: { fontSize: 13, lineHeight: 19 }, });
