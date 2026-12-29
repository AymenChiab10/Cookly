import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '@/components/atoms/AppText';
import { Button } from '@/components/atoms/Button';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAuthStore } from '@/domains/auth/useAuthStore';
import { useTheme } from '@/theme/ThemeContext';
import type { RootStackParamList } from '@/navigation/navigators';

type Props = NativeStackScreenProps<RootStackParamList, 'Landing'>;
export function LandingScreen({ navigation }: Props) {
 const { theme } = useTheme();
 const user = useAuthStore(state => state.currentUser);
 return <AppLayout><View style={styles.page}>
  <View style={styles.brandRow}><View style={[styles.brandMark, { backgroundColor: theme.colors.primary }]}><AppText style={[styles.brandGlyph, { color: theme.colors.surface }]}>C</AppText></View><View style={styles.brandCopy}><AppText style={styles.brand}>COOKLY</AppText><AppText variant="caption" muted>RECETTES · COURSES · CARNET</AppText></View></View>
  <View style={[styles.hero, { backgroundColor: theme.colors.primary }]}><View style={styles.heroTop}><AppText variant="caption" style={[styles.eyebrow, { color: theme.colors.surface }]}>VOTRE COMPAGNON CUISINE</AppText><AppText style={[styles.spark, { color: theme.colors.surface }]}>✳</AppText></View><View style={styles.plate}><AppText style={styles.heroEmoji}>🥗</AppText></View><AppText style={[styles.headline, { color: theme.colors.surface }]}>Bien manger,
simplement.</AppText><AppText style={[styles.description, { color: theme.colors.surface }]}>Les bonnes idées, les courses prêtes et vos recettes réunies.</AppText></View>
  <View style={styles.features}><View style={[styles.feature, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}><AppText style={styles.featureMark}>⌕</AppText><AppText style={styles.featureTitle}>À découvrir</AppText><AppText variant="caption" muted>Des recettes selon vos envies.</AppText></View><View style={[styles.feature, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}><AppText style={styles.featureMark}>✓</AppText><AppText style={styles.featureTitle}>À organiser</AppText><AppText variant="caption" muted>Vos courses sans rien oublier.</AppText></View></View>
  {user ? <View style={styles.actions}><AppText muted>Bon retour, {user.name}.</AppText><Button title="Entrer dans Cookly" onPress={() => navigation.navigate('Main')} /></View> : <View style={styles.actions}><Button title="Créer mon espace" onPress={() => navigation.navigate('Auth', { screen: 'SignUp' })} /><Pressable accessibilityRole="button" onPress={() => navigation.navigate('Auth', { screen: 'SignIn' })} style={styles.signIn}><AppText muted>Déjà un compte ? </AppText><AppText style={[styles.signInText, { color: theme.colors.accent }]}>Se connecter</AppText></Pressable></View>}
 </View></AppLayout>;
}
const styles = StyleSheet.create({ page: { flex: 1, justifyContent: 'center', gap: 20, paddingVertical: 10 }, brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 }, brandMark: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, brandGlyph: { fontSize: 20, fontWeight: '900' }, brand: { fontSize: 14, fontWeight: '900', letterSpacing: 2.6 }, brandCopy: { gap: 1 }, hero: { minHeight: 350, justifyContent: 'space-between', padding: 23, borderRadius: 30, overflow: 'hidden' }, heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, eyebrow: { fontWeight: '700', letterSpacing: 1.3, opacity: 0.85 }, spark: { fontSize: 24 }, plate: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF24', borderWidth: 1, borderColor: '#FFFFFF55' }, heroEmoji: { fontSize: 54 }, headline: { fontSize: 34, lineHeight: 39, fontWeight: '900', letterSpacing: -0.8 }, description: { fontSize: 15, lineHeight: 22, opacity: 0.85, maxWidth: 280 }, features: { flexDirection: 'row', gap: 10 }, feature: { flex: 1, minHeight: 105, padding: 13, borderRadius: 18, borderWidth: 1, gap: 3 }, featureMark: { fontSize: 18, fontWeight: '800' }, featureTitle: { fontSize: 14, fontWeight: '800' }, actions: { gap: 12 }, signIn: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }, signInText: { fontWeight: '800' }, });
