import React from 'react';
import { ActivityIndicator, StyleSheet, Switch, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { useAuthStore } from '@/domains/auth/useAuthStore';
import { useRecipesStore } from '@/domains/recipes/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthNavigator, DiscoverNavigator, JournalNavigator, RecipesNavigator, type AppTabParamList, type RootStackParamList } from './navigators';
import { Button } from '@/components/atoms/Button';
import { AppLayout } from '@/components/templates/AppLayout';
import { ShoppingScreen } from '@/screens/shopping/ShoppingScreen';
import { useJournalStore } from '@/domains/journal/useJournalStore';
import { useFavoritesStore } from '@/domains/recipes/useFavoritesStore';
import { usePersonalRecipesStore } from '@/domains/recipes/usePersonalRecipesStore';

const Tabs = createBottomTabNavigator<AppTabParamList>();
const Root = createNativeStackNavigator<RootStackParamList>();
function TabIcon({ symbol, color }: { symbol: string; color: string }) { return <AppText style={[styles.icon, { color }]}>{symbol}</AppText>; }
const styles = StyleSheet.create({ icon: { fontSize: 24, lineHeight: 26 }, profileContent: { gap: 16 }, stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, stat: { width: '47%', borderRadius: 16, padding: 14, gap: 4, backgroundColor: '#A3B18A22' }, statValue: { fontSize: 20, fontWeight: '800' }, profileSettingText: { flex: 1 }, profileSetting: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }, splash: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 } });
function ProfileScreen() {
 const { theme } = useTheme();
 const user = useAuthStore(state => state.currentUser);
 const signOut = useAuthStore(state => state.signOut);
 const errorSimulationEnabled = useRecipesStore(state => state.errorSimulationEnabled);
 const setErrorSimulation = useRecipesStore(state => state.setErrorSimulation);
 const journalStats = useJournalStore(state => user ? state.getStats(user.id) : { count: 0, averageRating: 0 });
 const favorites = useFavoritesStore(state => user ? (state.byUser[user.id] ?? []).length : 0);
 const personalCount = usePersonalRecipesStore(state => user ? (state.byUser[user.id] ?? []).length : 0);
 return <AppLayout><View style={styles.profileContent}><AppText variant="title">Mon profil</AppText><AppText>{user?.name ?? 'Utilisateur Cookly'}</AppText><AppText muted>{user?.email ?? ''}</AppText><View style={styles.stats}><Stat label="Favoris" value={String(favorites)} /><Stat label="Recettes créées" value={String(personalCount)} /><Stat label="Plats réalisés" value={String(journalStats.count)} /><Stat label="Note moyenne" value={journalStats.count ? `${journalStats.averageRating.toFixed(1)} / 5` : '—'} /></View><View style={[styles.profileSetting, { borderColor: theme.colors.border }]}><View style={styles.profileSettingText}><AppText>Simuler des erreurs</AppText><AppText variant="caption" muted>Environ une requête sur trois échoue.</AppText></View><Switch value={errorSimulationEnabled} onValueChange={setErrorSimulation} trackColor={{ false: theme.colors.border, true: theme.colors.accent }} /></View><Button title="Se déconnecter" secondary onPress={signOut} /></View></AppLayout>;
}
function Stat({ label, value }: { label: string; value: string }) { return <View style={styles.stat}><AppText style={styles.statValue}>{value}</AppText><AppText variant="caption" muted>{label}</AppText></View>; }
function MainTabs() {
 const { theme } = useTheme();
 return <Tabs.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: theme.colors.primary, tabBarInactiveTintColor: theme.colors.muted, tabBarStyle: { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border, height: 64, paddingBottom: 8, paddingTop: 6 }, tabBarLabelStyle: { fontSize: 11, fontWeight: '700' } }}>
  <Tabs.Screen name="DiscoverTab" component={DiscoverNavigator} options={{ title: 'Découvrir', tabBarIcon: discoverIcon }} />
  <Tabs.Screen name="RecipesTab" component={RecipesNavigator} options={{ title: 'Mes recettes', tabBarIcon: recipesIcon }} />
  <Tabs.Screen name="ShoppingTab" component={ShoppingScreen} options={{ title: 'Courses', tabBarIcon: shoppingIcon }} />
  <Tabs.Screen name="JournalTab" component={JournalNavigator} options={{ title: 'Carnet', tabBarIcon: journalIcon }} />
 </Tabs.Navigator>;
}
const discoverIcon = ({ color }: { color: string }) => <TabIcon symbol="⌕" color={color} />;
const recipesIcon = ({ color }: { color: string }) => <TabIcon symbol="♡" color={color} />;
const shoppingIcon = ({ color }: { color: string }) => <TabIcon symbol="▤" color={color} />;
const journalIcon = ({ color }: { color: string }) => <TabIcon symbol="✎" color={color} />;

export function RootNavigator() {
 const { theme } = useTheme();
 const hydrated = useAuthStore(state => state.hydrated);
 const userId = useAuthStore(state => state.currentUserId);
 if (!hydrated) return <View style={[styles.splash, { backgroundColor: theme.colors.background }]}><ActivityIndicator size="large" color={theme.colors.primary} /><AppText muted>Préparation de votre espace Cookly…</AppText></View>;
 return <Root.Navigator screenOptions={{ headerStyle: { backgroundColor: theme.colors.surface }, headerTintColor: theme.colors.text, contentStyle: { backgroundColor: theme.colors.background } }}>
  {userId ? <><Root.Screen name="Main" component={MainTabs} options={{ headerShown: false }} /><Root.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} /></> : <Root.Screen name="Auth" component={AuthNavigator} options={{ headerShown: false }} />}
 </Root.Navigator>;
}



