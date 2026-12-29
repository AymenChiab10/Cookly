import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '@/components/atoms/AppText';
import { Button } from '@/components/atoms/Button';
import { AppLayout } from '@/components/templates/AppLayout';
import { AuthFormScreen } from '@/screens/auth/AuthFormScreen';
import { useTheme } from '@/theme/ThemeContext';
import type { AuthStackParamList } from '@/navigation/navigators';

type Props = NativeStackScreenProps<AuthStackParamList>;
export function WelcomeScreen({ navigation }: Props) {
 const { theme } = useTheme();
 return <AppLayout><View style={styles.welcome}>
  <View style={[styles.hero, { backgroundColor: theme.colors.primary }]}>
   <View style={styles.heroTop}><AppText style={[styles.brand, { color: theme.colors.surface }]}>COOKLY</AppText><AppText style={[styles.heroMark, { color: theme.colors.surface }]}>✳</AppText></View>
   <View style={styles.plate}><AppText style={styles.heroEmoji}>🥗</AppText></View>
   <AppText style={[styles.tagline, { color: theme.colors.surface }]}>La cuisine du quotidien,
plus simple.</AppText>
   <AppText variant="caption" style={[styles.heroCaption, { color: theme.colors.surface }]}>RECETTES · COURSES · CARNET</AppText>
  </View>
  <View style={styles.intro}><AppText variant="title">Vos idées prennent vie.</AppText><AppText muted>Choisissez une recette, organisez vos courses et gardez le souvenir de ce que vous avez cuisiné.</AppText></View>
  <View style={styles.features}>
   <View style={[styles.feature, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}><AppText style={styles.featureIcon}>⌕</AppText><View style={styles.featureCopy}><AppText style={styles.featureTitle}>Trouvez l’inspiration</AppText><AppText variant="caption" muted>Des recettes à votre rythme.</AppText></View></View>
   <View style={[styles.feature, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}><AppText style={styles.featureIcon}>✓</AppText><View style={styles.featureCopy}><AppText style={styles.featureTitle}>Gardez le fil</AppText><AppText variant="caption" muted>Courses et recettes au même endroit.</AppText></View></View>
  </View>
  <View style={styles.actions}><Button title="Créer mon espace" onPress={() => navigation.navigate('SignUp')} /><Button title="J’ai déjà un compte" secondary onPress={() => navigation.navigate('SignIn')} /></View>
 </View></AppLayout>;
}
export function SignInScreen({ navigation }: Props) { return <AuthFormScreen mode="signIn" onChangeMode={() => navigation.navigate('SignUp')} />; }
export function SignUpScreen({ navigation }: Props) { return <AuthFormScreen mode="signUp" onChangeMode={() => navigation.navigate('SignIn')} />; }
const styles = StyleSheet.create({ welcome: { flex: 1, justifyContent: 'center', gap: 20, paddingVertical: 16 }, hero: { minHeight: 320, borderRadius: 30, padding: 24, justifyContent: 'space-between', overflow: 'hidden' }, heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, brand: { fontWeight: '900', fontSize: 16, letterSpacing: 4 }, heroMark: { fontSize: 27, opacity: 0.75 }, plate: { width: 104, height: 104, borderRadius: 52, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF24', borderWidth: 1, borderColor: '#FFFFFF50' }, heroEmoji: { fontSize: 58 }, tagline: { fontSize: 30, lineHeight: 36, fontWeight: '800', letterSpacing: -0.6 }, heroCaption: { fontWeight: '700', letterSpacing: 1.4, opacity: 0.82 }, intro: { gap: 8 }, features: { flexDirection: 'row', gap: 10 }, feature: { flex: 1, minHeight: 96, borderWidth: 1, borderRadius: 18, padding: 12, gap: 5 }, featureIcon: { fontSize: 20, fontWeight: '800' }, featureCopy: { gap: 3 }, featureTitle: { fontSize: 13, fontWeight: '800' }, actions: { gap: 10, marginTop: 2 }, });
