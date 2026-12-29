import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { Badge } from '@/components/atoms/Badge';
import { useTheme } from '@/theme/ThemeContext';
export function RecipeCard({ title, category, duration }: { title: string; category: string; duration: string }) {
 const { theme } = useTheme();
 return <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}><View style={styles.top}><Badge label={category} /><AppText variant="caption" muted>RECETTE</AppText></View><AppText style={styles.title}>{title}</AppText><View style={[styles.divider, { backgroundColor: theme.colors.border }]} /><AppText variant="caption" muted>{duration}</AppText></View>;
}
const styles = StyleSheet.create({ card: { borderRadius: 22, padding: 18, borderWidth: 1, gap: 11 }, top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, title: { fontWeight: '700', fontSize: 17, lineHeight: 23 }, divider: { height: StyleSheet.hairlineWidth }, });
