import React from 'react';
import type { NavigatorScreenParams } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SignInScreen, SignUpScreen, WelcomeScreen } from '@/screens/auth/AuthScreens';
import { DiscoverScreen } from '@/screens/discover/DiscoverScreen';
import { CategoryScreen } from '@/screens/discover/CategoryScreen';
import { RecipeDetailScreen } from '@/screens/discover/RecipeDetailScreen';
import { MyRecipesScreen, OwnedRecipeDetailScreen } from '@/screens/recipes/MyRecipesScreen';
import { RecipeFormScreen } from '@/screens/recipes/RecipeFormScreen';
import { JournalDetailScreen, JournalFormScreen, JournalScreen } from '@/screens/journal/JournalScreens';
import { ScanRecipeScreen } from '@/screens/journal/ScanRecipeScreen';

export type DiscoverStackParamList = { DiscoverHome: undefined; Category: { categoryId: string }; RecipeDetail: { recipeId: string } };
export type RecipesStackParamList = { MyRecipes: undefined; RecipeForm: { recipeId?: string } | undefined; OwnedRecipeDetail: { recipeId: string } };
export type JournalStackParamList = { JournalHome: undefined; NewJournalEntry: { recipeId?: string } | undefined; JournalDetail: { entryId: string }; ScanRecipe: undefined };
export type AppTabParamList = { DiscoverTab: undefined; RecipesTab: undefined; ShoppingTab: undefined; JournalTab: undefined };
export type AuthStackParamList = { Welcome: undefined; SignIn: undefined; SignUp: undefined };
export type RootStackParamList = { Landing: undefined; Auth: NavigatorScreenParams<AuthStackParamList> | undefined; Main: undefined; Profile: undefined };

const Discover = createNativeStackNavigator<DiscoverStackParamList>();
const Recipes = createNativeStackNavigator<RecipesStackParamList>();
const Journal = createNativeStackNavigator<JournalStackParamList>();
const Auth = createNativeStackNavigator<AuthStackParamList>();

export function DiscoverNavigator() { return <Discover.Navigator><Discover.Screen name="DiscoverHome" component={DiscoverScreen} options={{ headerShown: false }} /><Discover.Screen name="Category" component={CategoryScreen} options={{ title: 'Catégorie' }} /><Discover.Screen name="RecipeDetail" component={RecipeDetailScreen} options={{ title: 'Recette' }} /></Discover.Navigator>; }
export function RecipesNavigator() { return <Recipes.Navigator><Recipes.Screen name="MyRecipes" component={MyRecipesScreen} options={{ title: 'Mes recettes', headerShown: false }} /><Recipes.Screen name="RecipeForm" component={RecipeFormScreen} options={{ title: 'Éditer une recette' }} /><Recipes.Screen name="OwnedRecipeDetail" component={OwnedRecipeDetailScreen} options={{ title: 'Ma recette' }} /></Recipes.Navigator>; }
export function JournalNavigator() { return <Journal.Navigator><Journal.Screen name="JournalHome" component={JournalScreen} options={{ title: 'Carnet', headerShown: false }} /><Journal.Screen name="NewJournalEntry" component={JournalFormScreen} options={{ title: 'Nouvelle réalisation' }} /><Journal.Screen name="JournalDetail" component={JournalDetailScreen} options={{ title: 'Réalisation' }} /><Journal.Screen name="ScanRecipe" component={ScanRecipeScreen} options={{ title: 'Scanner un QR code', presentation: 'modal' }} /></Journal.Navigator>; }
export function AuthNavigator() { return <Auth.Navigator screenOptions={{ headerShown: false }}><Auth.Screen name="Welcome" component={WelcomeScreen} /><Auth.Screen name="SignIn" component={SignInScreen} /><Auth.Screen name="SignUp" component={SignUpScreen} /></Auth.Navigator>; }

