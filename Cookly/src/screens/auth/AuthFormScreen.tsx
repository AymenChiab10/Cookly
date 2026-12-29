import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAuthStore } from '@/domains/auth/useAuthStore';
import { useTheme } from '@/theme/ThemeContext';

type AuthFormProps = { mode: 'signIn' | 'signUp'; onChangeMode: () => void };
export function AuthFormScreen({ mode, onChangeMode }: AuthFormProps) {
  const { theme } = useTheme();
  const register = useAuthStore(state => state.register);
  const signIn = useAuthStore(state => state.signIn);
  const status = useAuthStore(state => state.status);
  const error = useAuthStore(state => state.error);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const isSignUp = mode === 'signUp';

  async function submit() {
    if (isSignUp) {
      if (password !== confirmation) return;
      await register({ name, email, password });
    } else {
      await signIn(email, password);
    }
  }

  return <AppLayout><View style={styles.container}>
    <View style={[styles.logo, { backgroundColor: theme.colors.primary }]}><AppText style={styles.logoEmoji}>🥬</AppText></View>
    <AppText variant="title">{isSignUp ? 'Créer un compte' : 'Ravi de vous revoir'}</AppText>
    <AppText muted>{isSignUp ? 'Votre carnet de cuisine commence ici.' : 'Connectez-vous à votre espace Cookly.'}</AppText>
    {isSignUp ? <Input label="Nom" autoCapitalize="words" placeholder="Votre nom" value={name} onChangeText={setName} returnKeyType="next" /> : null}
    <Input label="Adresse e-mail" autoCapitalize="none" autoComplete="email" keyboardType="email-address" placeholder="nom@exemple.com" value={email} onChangeText={setEmail} returnKeyType="next" />
    <Input label="Mot de passe" autoCapitalize="none" autoComplete={isSignUp ? 'new-password' : 'current-password'} placeholder="Au moins 8 caractères" secureTextEntry={!showPassword} value={password} onChangeText={setPassword} returnKeyType={isSignUp ? 'next' : 'done'} onSubmitEditing={isSignUp ? undefined : submit} />
    {isSignUp ? <Input label="Confirmer le mot de passe" autoCapitalize="none" placeholder="Répétez le mot de passe" secureTextEntry={!showPassword} value={confirmation} onChangeText={setConfirmation} /> : null}
    <Pressable accessibilityRole="button" onPress={() => setShowPassword(value => !value)}><AppText style={[styles.passwordToggle, { color: theme.colors.accent }]}>{showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}</AppText></Pressable>
    {isSignUp && confirmation.length > 0 && password !== confirmation ? <AppText style={{ color: theme.colors.danger }}>Les mots de passe ne correspondent pas.</AppText> : null}
    {error ? <AppText accessibilityRole="alert" style={{ color: theme.colors.danger }}>{error}</AppText> : null}
    <Button title={status === 'loading' ? 'Patientez…' : isSignUp ? 'Créer mon compte' : 'Se connecter'} onPress={submit} disabled={status === 'loading' || (isSignUp && password !== confirmation)} />
    <Pressable accessibilityRole="button" onPress={onChangeMode} style={styles.switch}><AppText muted>{isSignUp ? 'Déjà inscrit ? ' : 'Nouveau sur Cookly ? '}<AppText style={[styles.modeAction, { color: theme.colors.accent }]}>{isSignUp ? 'Se connecter' : 'Créer un compte'}</AppText></AppText></Pressable>
  </View></AppLayout>;
}
const styles = StyleSheet.create({ container: { flex: 1, justifyContent: 'center', gap: 16, paddingVertical: 24 }, logo: { width: 60, height: 60, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }, logoEmoji: { fontSize: 30 }, switch: { alignItems: 'center', paddingVertical: 10 }, passwordToggle: { fontWeight: '700' }, modeAction: { fontWeight: '800' } });
