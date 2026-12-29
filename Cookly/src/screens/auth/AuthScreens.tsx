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
  <View style={[styles.hero, { backgroundColor: theme.colors.primary }]}><AppText style={styles.heroEmoji}>🥗</AppText><AppText style={[styles.brand, { color: theme.colors.surface }]}>COOKLY</AppText><AppText style={[styles.tagline, { color: theme.colors.surface }]}>Cook smarter. Eat better.</AppText></View>
  <AppText variant="title">Bien manger, simplement.</AppText><AppText muted>Des recettes accessibles, vos courses organisées et vos réussites réunies au même endroit.</AppText>
  <View style={styles.actions}><Button title="Créer un compte" onPress={() => navigation.navigate('SignUp')} /><Button title="J’ai déjà un compte" secondary onPress={() => navigation.navigate('SignIn')} /></View>
 </View></AppLayout>;
}
export function SignInScreen({ navigation }: Props) { return <AuthFormScreen mode="signIn" onChangeMode={() => navigation.navigate('SignUp')} />; }
export function SignUpScreen({ navigation }: Props) { return <AuthFormScreen mode="signUp" onChangeMode={() => navigation.navigate('SignIn')} />; }
const styles = StyleSheet.create({ welcome: { flex: 1, justifyContent: 'center', gap: 20, paddingVertical: 20 }, hero: { minHeight: 230, borderRadius: 30, justifyContent: 'center', alignItems: 'center', gap: 10 }, heroEmoji: { fontSize: 56 }, brand: { fontWeight: '900', fontSize: 28, letterSpacing: 5 }, tagline: { fontSize: 15, fontWeight: '600' }, actions: { gap: 12, marginTop: 10 }, });

