import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeContext';
export function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  const { theme } = useTheme();
  return <View style={styles.wrap}><AppText variant="title">{title}</AppText>{subtitle ? <AppText muted style={{ color: theme.colors.muted }}>{subtitle}</AppText> : null}</View>;
}
const styles = StyleSheet.create({ wrap: { gap: 6, marginBottom: 20 }, });
