import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Modal, StyleSheet, Switch, TextInput, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator, type NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { AuthNavigator, DiscoverNavigator, JournalNavigator, RecipesNavigator, type AppTabParamList, type RootStackParamList } from './navigators';
import { ShoppingScreen } from '@/screens/shopping/ShoppingScreen';
import { LandingScreen } from '@/screens/LandingScreen';
import { keepLocalCopy, pick, types } from '@react-native-documents/picker';
import RNFS from 'react-native-fs';
import ShareNative from 'react-native-share';
import { AppText } from '@/components/atoms/AppText';
import { Button } from '@/components/atoms/Button';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAuthStore } from '@/domains/auth/useAuthStore';
import { useJournalStore } from '@/domains/journal/useJournalStore';
import { EMPTY_FAVORITES, useFavoritesStore } from '@/domains/recipes/useFavoritesStore';
import { EMPTY_PERSONAL_RECIPES, usePersonalRecipesStore } from '@/domains/recipes/usePersonalRecipesStore';
import { useRecipesStore } from '@/domains/recipes/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import { isRecipe } from '@/utils/guards';

const styles = StyleSheet.create({
 icon: { fontSize: 24, lineHeight: 26 },
 profileContent: { gap: 20 },
 profileHero: { minHeight: 128, flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20, borderRadius: 26 },
 profileAvatar: { width: 68, height: 68, alignItems: 'center', justifyContent: 'center', borderRadius: 34, backgroundColor: '#F5F3ED' },
 profileAvatarText: { fontSize: 28, fontWeight: '900' },
 profileHeroCopy: { flex: 1, gap: 4 },
 profileName: { fontSize: 23, fontWeight: '800' },
 profileSection: { gap: 10, marginTop: 4 },
 profileSectionTitle: { fontSize: 19, fontWeight: '800' },
 stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
 stat: { width: '47%', borderRadius: 18, padding: 15, gap: 5, borderWidth: 1, backgroundColor: '#A3B18A22' },
 statValue: { fontSize: 20, fontWeight: '800' },
 profileSettingText: { flex: 1 },
 profileSetting: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: 15, borderRadius: 18, borderWidth: 1 },
 modalBackdrop: { flex: 1, justifyContent: 'flex-end', padding: 14, backgroundColor: '#0008' },
 modalCard: { borderRadius: 26, padding: 20, gap: 12, marginBottom: 14 },
 jsonInput: { minHeight: 150, maxHeight: 280, borderWidth: 1, borderRadius: 14, padding: 12, textAlignVertical: 'top' },
 splash: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
});

const Tabs = createBottomTabNavigator<AppTabParamList>();
const Root = createNativeStackNavigator<RootStackParamList>();
function TabIcon({ symbol, color }: { symbol: string; color: string }) { return <AppText style={[styles.icon, { color }]}>{symbol}</AppText>; }

function ProfileScreen() {
 const { theme, toggleTheme } = useTheme();
 const user = useAuthStore(state => state.currentUser);
 const userId = user?.id;
 const signOut = useAuthStore(state => state.signOut);
 const errorSimulationEnabled = useRecipesStore(state => state.errorSimulationEnabled);
 const setErrorSimulation = useRecipesStore(state => state.setErrorSimulation);
 const journalEntries = useJournalStore(state => state.entries);
 const journalStats = useMemo(() => {
  const entries = userId ? journalEntries.filter(entry => entry.userId === userId) : [];
  return {
   count: entries.length,
   averageRating: entries.length ? entries.reduce((sum, entry) => sum + entry.rating, 0) / entries.length : 0,
  };
 }, [journalEntries, userId]);
 const favorites = useFavoritesStore(state => user ? (state.byUser[user.id] ?? EMPTY_FAVORITES).length : 0);
 const personalRecipes = usePersonalRecipesStore(state => user ? state.byUser[user.id] ?? EMPTY_PERSONAL_RECIPES : EMPTY_PERSONAL_RECIPES);
 const importRecipes = usePersonalRecipesStore(state => state.importRecipes);
 const [importVisible, setImportVisible] = useState(false);
 const [importText, setImportText] = useState('');
 const [importMessage, setImportMessage] = useState<string | null>(null);
 const [busy, setBusy] = useState(false);

 async function exportRecipes() {
  if (!user || personalRecipes.length === 0) return;
  setBusy(true);
  try {
   const directory = `${RNFS.DocumentDirectoryPath}/cookly-exports`;
   await RNFS.mkdir(directory);
   const fileName = `cookly-recettes-${new Date().toISOString().slice(0, 10)}.json`;
   const filePath = `${directory}/${fileName}`;
   await RNFS.writeFile(filePath, JSON.stringify(personalRecipes, null, 2), 'utf8');
   await ShareNative.open({ url: `file://${filePath}`, type: 'application/json', filename: fileName, title: 'Exporter mes recettes Cookly', failOnCancel: false });
  } catch (error) {
   Alert.alert('Export impossible', error instanceof Error ? error.message : 'Le fichier JSON n’a pas pu être créé.');
  } finally { setBusy(false); }
 }

 function importJson(json: string) {
  if (!user) return;
  try {
   const parsed: unknown = JSON.parse(json);
   if (!Array.isArray(parsed)) throw new Error('Le JSON doit contenir un tableau de recettes.');
   const validRecipes = parsed.filter(isRecipe);
   const result = importRecipes(user.id, parsed);
   setImportMessage(`${result.imported} recette(s) importée(s), ${parsed.length - validRecipes.length} ignorée(s).`);
   setImportText('');
  } catch (error) {
   setImportMessage(error instanceof Error ? error.message : 'Le fichier JSON est invalide.');
  }
 }

 async function importFromFile() {
  setBusy(true);
  try {
   const [document] = await pick({ type: [types.json], mode: 'import' });
   if (!document) return;
   const [localFile] = await keepLocalCopy({ files: [{ uri: document.uri, fileName: document.name ?? `cookly-import-${Date.now()}.json` }], destination: 'cachesDirectory' });
   if (localFile?.status !== 'success' || !localFile.localUri) throw new Error('Le fichier sélectionné n’a pas pu être lu.');
   const content = await RNFS.readFile(localFile.localUri, 'utf8');
   importJson(content);
  } catch (error) {
   const message = error instanceof Error ? error.message : 'La sélection du fichier a échoué.';
   if (!message.toLowerCase().includes('cancel')) Alert.alert('Import impossible', message);
  } finally { setBusy(false); }
 }

 return <><AppLayout><View style={styles.profileContent}>
  <View style={[styles.profileHero, { backgroundColor: theme.colors.primary }]}><View style={styles.profileAvatar}><AppText style={[styles.profileAvatarText, { color: theme.colors.primary }]}>{user?.name?.charAt(0).toUpperCase() ?? 'C'}</AppText></View><View style={styles.profileHeroCopy}><AppText variant="caption" style={{ color: theme.colors.surface }}>VOTRE ESPACE COOKLY</AppText><AppText style={[styles.profileName, { color: theme.colors.surface }]}>{user?.name ?? 'Utilisateur Cookly'}</AppText><AppText variant="caption" style={{ color: theme.colors.surface }}>{user?.email ?? ''}</AppText></View></View>
  <View style={styles.stats}><Stat label="Favoris" value={String(favorites)} /><Stat label="Recettes créées" value={String(personalRecipes.length)} /><Stat label="Plats réalisés" value={String(journalStats.count)} /><Stat label="Note moyenne" value={journalStats.count ? `${journalStats.averageRating.toFixed(1)} / 5` : '—'} /></View>
  <View style={styles.profileSection}><AppText style={styles.profileSectionTitle}>Préférences</AppText>
   <View style={[styles.profileSetting, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}><View style={styles.profileSettingText}><AppText>Thème sombre</AppText><AppText variant="caption" muted>Adapter Cookly à votre lumière.</AppText></View><Switch value={theme.mode === 'dark'} onValueChange={toggleTheme} trackColor={{ false: theme.colors.border, true: theme.colors.accent }} /></View>
   <View style={[styles.profileSetting, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}><View style={styles.profileSettingText}><AppText>Simuler des erreurs</AppText><AppText variant="caption" muted>Outil de test du chargement des recettes.</AppText></View><Switch value={errorSimulationEnabled} onValueChange={setErrorSimulation} trackColor={{ false: theme.colors.border, true: theme.colors.accent }} /></View>
  </View>
  <View style={styles.profileSection}><AppText style={styles.profileSectionTitle}>Vos données</AppText><AppText variant="caption" muted>Gardez une copie de vos recettes ou restaurez un export Cookly.</AppText>
   <Button title={busy ? 'Préparation…' : 'Exporter mes recettes JSON'} secondary onPress={exportRecipes} disabled={busy || personalRecipes.length === 0} />
   <Button title="Importer un fichier JSON" secondary onPress={() => { setImportMessage(null); setImportVisible(true); }} disabled={busy} />
  </View>
  <Button title="Se déconnecter" secondary onPress={signOut} />
 </View></AppLayout>
 <Modal visible={importVisible} transparent animationType="slide" onRequestClose={() => setImportVisible(false)}><View style={styles.modalBackdrop}><View style={[styles.modalCard, { backgroundColor: theme.colors.surface }]}><AppText variant="title">Importer des recettes</AppText><AppText muted>Choisissez un export Cookly ou collez un tableau JSON.</AppText><Button title="Choisir un fichier JSON" onPress={importFromFile} disabled={busy} />{busy ? <ActivityIndicator color={theme.colors.primary} /> : null}<TextInput accessibilityLabel="Contenu JSON à importer" multiline value={importText} onChangeText={setImportText} placeholder="[{ ... }]" placeholderTextColor={theme.colors.muted} style={[styles.jsonInput, { color: theme.colors.text, borderColor: theme.colors.border }]} />{importMessage ? <AppText accessibilityRole="alert" style={{ color: theme.colors.accent }}>{importMessage}</AppText> : null}<Button title="Importer le texte JSON" onPress={() => importJson(importText)} disabled={importText.trim().length === 0 || busy} /><Button title="Fermer" secondary onPress={() => setImportVisible(false)} /></View></View></Modal>
 </>;
}
function Stat({ label, value }: { label: string; value: string }) { const { theme } = useTheme(); return <View style={[styles.stat, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}><AppText style={styles.statValue}>{value}</AppText><AppText variant="caption" muted>{label}</AppText></View>; }
function MainTabs() {
 const { theme } = useTheme();
 return <Tabs.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: theme.colors.primary, tabBarInactiveTintColor: theme.colors.muted, tabBarStyle: { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border, height: 70, paddingBottom: 10, paddingTop: 8, elevation: 12 }, tabBarLabelStyle: { fontSize: 11, fontWeight: '700' } }}>
  <Tabs.Screen name="DiscoverTab" component={DiscoverNavigator} options={{ title: 'Découvrir', tabBarIcon: discoverIcon }} />
  <Tabs.Screen name="RecipesTab" component={RecipesNavigator} options={{ title: 'Mes recettes', tabBarIcon: recipesIcon }} />
  <Tabs.Screen name="ShoppingTab" component={ShoppingScreen} options={{ title: 'Courses', tabBarIcon: shoppingIcon }} />
  <Tabs.Screen name="JournalTab" component={JournalNavigator} options={{ title: 'Carnet', tabBarIcon: journalIcon }} />
 </Tabs.Navigator>;
}
const discoverIcon = ({ color }: { color: string }) => <TabIcon symbol={String.fromCharCode(0x25CE)} color={color} />;
const recipesIcon = ({ color }: { color: string }) => <TabIcon symbol={String.fromCharCode(0x2661)} color={color} />;
const shoppingIcon = ({ color }: { color: string }) => <TabIcon symbol={String.fromCharCode(0x25A4)} color={color} />;
const journalIcon = ({ color }: { color: string }) => <TabIcon symbol={String.fromCharCode(0x270E)} color={color} />;
export function RootNavigator() {
 const { theme } = useTheme();
 const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
 const hydrated = useAuthStore(state => state.hydrated);
 const userId = useAuthStore(state => state.currentUserId);
 const previousUserId = useRef(userId);
 useEffect(() => {
  if (previousUserId.current === userId) return;
  previousUserId.current = userId;
  navigation.reset({ index: 0, routes: [{ name: userId ? 'Main' : 'Landing' }] });
 }, [navigation, userId]);
 if (!hydrated) return <View style={[styles.splash, { backgroundColor: theme.colors.background }]}><ActivityIndicator size="large" color={theme.colors.primary} /><AppText muted>Préparation de votre espace Cookly…</AppText></View>;
 return <Root.Navigator initialRouteName="Landing" screenOptions={{ headerStyle: { backgroundColor: theme.colors.surface }, headerTintColor: theme.colors.text, contentStyle: { backgroundColor: theme.colors.background } }}>
  <Root.Screen name="Landing" component={LandingScreen} options={{ headerShown: false }} />
  <Root.Screen name="Auth" component={AuthNavigator} options={{ headerShown: false }} />
  <Root.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
  <Root.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
 </Root.Navigator>;
}