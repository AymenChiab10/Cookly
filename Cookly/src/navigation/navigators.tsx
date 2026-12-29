import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PlaceholderScreen } from '@/screens/PlaceholderScreen';

export type DiscoverStackParamList = { DiscoverHome: undefined; Category: { categoryId: string }; RecipeDetail: { recipeId: string } };
export type RecipesStackParamList = { MyRecipes: undefined; RecipeForm: { recipeId?: string } | undefined; OwnedRecipeDetail: { recipeId: string } };
export type JournalStackParamList = { JournalHome: undefined; NewJournalEntry: { recipeId?: string } | undefined; JournalDetail: { entryId: string } };
export type AppTabParamList = { DiscoverTab: undefined; RecipesTab: undefined; ShoppingTab: undefined; JournalTab: undefined };
export type AuthStackParamList = { Welcome: undefined; SignIn: undefined; SignUp: undefined };
export type RootStackParamList = { Auth: undefined; Main: undefined; Profile: undefined };

const Discover = createNativeStackNavigator<DiscoverStackParamList>();
const Recipes = createNativeStackNavigator<RecipesStackParamList>();
const Journal = createNativeStackNavigator<JournalStackParamList>();
const Auth = createNativeStackNavigator<AuthStackParamList>();

export function DiscoverNavigator() { return <Discover.Navigator><Discover.Screen name="DiscoverHome" options={{ title: 'Découvrir' }}>{() => <PlaceholderScreen title="Découvrir" description="Explorez des idées de recettes simples, accessibles et adaptées à votre quotidien." />}</Discover.Screen><Discover.Screen name="Category" options={{ title: 'Catégorie' }}>{() => <PlaceholderScreen title="Catégorie" description="Les recettes de cette catégorie apparaîtront ici." />}</Discover.Screen><Discover.Screen name="RecipeDetail" options={{ title: 'Recette' }}>{() => <PlaceholderScreen title="Détail recette" description="Ingrédients, étapes et portions seront disponibles ici." />}</Discover.Screen></Discover.Navigator>; }
export function RecipesNavigator() { return <Recipes.Navigator><Recipes.Screen name="MyRecipes" options={{ title: 'Mes recettes' }}>{() => <PlaceholderScreen title="Mes recettes" description="Retrouvez vos favoris et les recettes que vous créez." />}</Recipes.Screen><Recipes.Screen name="RecipeForm" options={{ title: 'Éditer une recette' }}>{() => <PlaceholderScreen title="Nouvelle recette" description="Votre formulaire de recette sera disponible ici." />}</Recipes.Screen><Recipes.Screen name="OwnedRecipeDetail" options={{ title: 'Recette' }}>{() => <PlaceholderScreen title="Votre recette" description="Consultez et modifiez votre recette personnelle." />}</Recipes.Screen></Recipes.Navigator>; }
export function JournalNavigator() { return <Journal.Navigator><Journal.Screen name="JournalHome" options={{ title: 'Carnet' }}>{() => <PlaceholderScreen title="Carnet de cuisine" description="Gardez une trace de vos plats réalisés et de vos progrès." />}</Journal.Screen><Journal.Screen name="NewJournalEntry" options={{ title: 'Nouvelle réalisation' }}>{() => <PlaceholderScreen title="Ajouter une réalisation" description="Choisissez une recette, une photo, une note et un commentaire." />}</Journal.Screen><Journal.Screen name="JournalDetail" options={{ title: 'Réalisation' }}>{() => <PlaceholderScreen title="Détail de réalisation" description="Vos photos et notes de cuisine seront conservées ici." />}</Journal.Screen></Journal.Navigator>; }
export function AuthNavigator() { return <Auth.Navigator screenOptions={{ headerShown: false }}><Auth.Screen name="Welcome">{() => <PlaceholderScreen title="Bienvenue chez Cookly" description="Des recettes, des courses et un carnet de cuisine réunis au même endroit." />}</Auth.Screen><Auth.Screen name="SignIn">{() => <PlaceholderScreen title="Connexion" description="Connectez-vous à votre espace de cuisine." />}</Auth.Screen><Auth.Screen name="SignUp">{() => <PlaceholderScreen title="Créer un compte" description="Créez votre profil local Cookly." />}</Auth.Screen></Auth.Navigator>; }
