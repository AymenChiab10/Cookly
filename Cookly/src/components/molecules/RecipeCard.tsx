import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { Badge } from '@/components/atoms/Badge';
import { useTheme } from '@/theme/ThemeContext';
export function RecipeCard({ title, category, duration }: { title: string; category: string; duration: string }) {
 const { theme } = useTheme();
 return <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}><Badge label={category} /><AppText style={styles.title}>{title}</AppText><AppText muted>{duration}</AppText></View>;
}
const styles = StyleSheet.create({ card: { borderRadius: 20, padding: 18, borderWidth: 1, gap: 10 }, title: { fontWeight: '700', fontSize: 17 }, });
