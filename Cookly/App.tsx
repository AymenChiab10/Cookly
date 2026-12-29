import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { StatusBar } from 'react-native';
import { RootNavigator } from '@/navigation/RootNavigator';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';
import { install } from 'react-native-quick-crypto';

install();

function AppContent() {
 const { theme } = useTheme();
 const navigationTheme = theme.mode === 'dark' ? DarkTheme : DefaultTheme;
 return <><StatusBar barStyle={theme.mode === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={theme.colors.background} /><NavigationContainer theme={{ ...navigationTheme, colors: { ...navigationTheme.colors, background: theme.colors.background, card: theme.colors.surface, text: theme.colors.text, border: theme.colors.border, primary: theme.colors.primary } }}><RootNavigator /></NavigationContainer></>;
}
export default function App() { return <ThemeProvider><AppContent /></ThemeProvider>; }
