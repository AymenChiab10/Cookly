import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeContext';
export function Badge({ label }: { label: string }) {
  const { theme } = useTheme();
  return <View style={[styles.badge, { backgroundColor: theme.colors.accent + '20' }]}><AppText variant="caption" style={[styles.label, { color: theme.colors.accent }]}>{label}</AppText></View>;
}
const styles = StyleSheet.create({ badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 }, label: { fontWeight: '700' } });
