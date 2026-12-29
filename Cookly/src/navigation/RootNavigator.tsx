import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppText } from '@/components/atoms/AppText';
import { PlaceholderScreen } from '@/screens/PlaceholderScreen';
import { useTheme } from '@/theme/ThemeContext';
import { AuthNavigator, DiscoverNavigator, JournalNavigator, RecipesNavigator, type AppTabParamList, type RootStackParamList } from './navigators';

const Tabs = createBottomTabNavigator<AppTabParamList>();
const Root = createNativeStackNavigator<RootStackParamList>();

function TabIcon({ symbol, color }: { symbol: string; color: string }) {
 return <AppText style={[styles.icon, { color }]}>{symbol}</AppText>;
}
const styles = { icon: { fontSize: 24, lineHeight: 26 } } as const;

function ShoppingScreen() {
 return <PlaceholderScreen title="Liste de courses" description="Vos ingrédients sélectionnés seront rassemblés ici." />;
}
function ProfileScreen() {
 return <PlaceholderScreen title="Profil" description="Préférences, statistiques et session Cookly." />;
}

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
 return <Root.Navigator screenOptions={{ headerStyle: { backgroundColor: theme.colors.surface }, headerTintColor: theme.colors.text, contentStyle: { backgroundColor: theme.colors.background } }}>
  <Root.Screen name="Auth" component={AuthNavigator} options={{ headerShown: false }} />
  <Root.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
  <Root.Screen name="Profile" component={ProfileScreen} />
 </Root.Navigator>;
}
