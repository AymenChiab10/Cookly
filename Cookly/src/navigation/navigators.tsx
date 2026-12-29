import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PlaceholderScreen } from '@/screens/PlaceholderScreen';
import { SignInScreen, SignUpScreen, WelcomeScreen } from '@/screens/auth/AuthScreens';
import { DiscoverScreen } from '@/screens/discover/DiscoverScreen';
import { CategoryScreen } from '@/screens/discover/CategoryScreen';

type RecipeDetailProps = { route: { params: { recipeId: string } } };
function RecipeDetailPlaceholder({ route }: RecipeDetailProps) { return <PlaceholderScreen title="Détail de recette" description={`La recette ${route.params.recipeId} sera affichée dans l’étape suivante.`} />; }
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

export function DiscoverNavigator() { return <Discover.Navigator><Discover.Screen name="DiscoverHome" component={DiscoverScreen} options={{ headerShown: false }} /><Discover.Screen name="Category" component={CategoryScreen} options={{ title: 'Catégorie' }} /><Discover.Screen name="RecipeDetail" component={RecipeDetailPlaceholder} options={{ title: 'Recette' }} /></Discover.Navigator>; }
export function RecipesNavigator() { return <Recipes.Navigator><Recipes.Screen name="MyRecipes" options={{ title: 'Mes recettes' }}>{() => <PlaceholderScreen title="Mes recettes" description="Retrouvez vos favoris et les recettes que vous créez." />}</Recipes.Screen><Recipes.Screen name="RecipeForm" options={{ title: 'Éditer une recette' }}>{() => <PlaceholderScreen title="Nouvelle recette" description="Votre formulaire de recette sera disponible ici." />}</Recipes.Screen><Recipes.Screen name="OwnedRecipeDetail" options={{ title: 'Recette' }}>{() => <PlaceholderScreen title="Votre recette" description="Consultez et modifiez votre recette personnelle." />}</Recipes.Screen></Recipes.Navigator>; }
export function JournalNavigator() { return <Journal.Navigator><Journal.Screen name="JournalHome" options={{ title: 'Carnet' }}>{() => <PlaceholderScreen title="Carnet de cuisine" description="Gardez une trace de vos plats réalisés et de vos progrès." />}</Journal.Screen><Journal.Screen name="NewJournalEntry" options={{ title: 'Nouvelle réalisation' }}>{() => <PlaceholderScreen title="Ajouter une réalisation" description="Choisissez une recette, une photo, une note et un commentaire." />}</Journal.Screen><Journal.Screen name="JournalDetail" options={{ title: 'Réalisation' }}>{() => <PlaceholderScreen title="Détail de réalisation" description="Vos photos et notes de cuisine seront conservées ici." />}</Journal.Screen></Journal.Navigator>; }
export function AuthNavigator() { return <Auth.Navigator screenOptions={{ headerShown: false }}><Auth.Screen name="Welcome" component={WelcomeScreen} /><Auth.Screen name="SignIn" component={SignInScreen} /><Auth.Screen name="SignUp" component={SignUpScreen} /></Auth.Navigator>; }
