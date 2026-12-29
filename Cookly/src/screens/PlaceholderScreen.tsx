import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { SectionHeading } from '@/components/molecules/SectionHeading';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTheme } from '@/theme/ThemeContext';

export function PlaceholderScreen({ title, description }: { title: string; description: string }) {
  const { theme } = useTheme();
  return <AppLayout><SectionHeading title={title} subtitle="COOKLY · CUISINE AU QUOTIDIEN" /><View style={[styles.panel, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}><AppText style={styles.emoji}>🍲</AppText><AppText style={styles.panelTitle}>Votre cuisine, mieux organisée.</AppText><AppText muted>{description}</AppText></View></AppLayout>;
}
const styles = StyleSheet.create({ panel: { borderRadius: 24, borderWidth: 1, padding: 24, gap: 12 }, emoji: { fontSize: 42 }, panelTitle: { fontSize: 20, fontWeight: '800' }, });
