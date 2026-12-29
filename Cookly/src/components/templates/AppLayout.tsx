import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import type { PropsWithChildren } from 'react';
import { useTheme } from '@/theme/ThemeContext';
export function AppLayout({ children, scroll = true }: PropsWithChildren<{ scroll?: boolean }>) {
 const { theme } = useTheme();
 const content = <View style={styles.content}>{children}</View>;
 return <KeyboardAvoidingView style={[styles.root, { backgroundColor: theme.colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>{scroll ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>{content}</ScrollView> : content}</KeyboardAvoidingView>;
}
const styles = StyleSheet.create({ root: { flex: 1 }, scroll: { flexGrow: 1 }, content: { flex: 1, paddingHorizontal: 24, paddingVertical: 24 }, });
