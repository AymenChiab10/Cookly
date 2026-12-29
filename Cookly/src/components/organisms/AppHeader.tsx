import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeContext';
export function AppHeader({ title, action }: { title: string; action?: React.ReactNode }) {
 const { theme } = useTheme();
 return <View style={[styles.header, { borderBottomColor: theme.colors.border }]}><AppText variant="caption" style={[styles.brand, { color: theme.colors.accent }]}>COOKLY</AppText><View style={styles.row}><AppText variant="title" style={styles.title}>{title}</AppText>{action}</View></View>;
}
const styles = StyleSheet.create({ header: { paddingHorizontal: 24, paddingTop: 14, paddingBottom: 18, borderBottomWidth: StyleSheet.hairlineWidth, gap: 8 }, row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, title: { fontSize: 26 }, brand: { fontWeight: '800', letterSpacing: 2 } });
