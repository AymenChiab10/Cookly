import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '@/components/atoms/AppText';
import { Badge } from '@/components/atoms/Badge';
import { Button } from '@/components/atoms/Button';
import { SectionHeading } from '@/components/molecules/SectionHeading';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAuthStore } from '@/domains/auth/useAuthStore';
import { useFavoritesStore } from '@/domains/recipes/useFavoritesStore';
import { useRecipesStore } from '@/domains/recipes/useRecipesStore';
import { useShoppingStore } from '@/domains/shopping/useShoppingStore';
import type { DiscoverStackParamList } from '@/navigation/navigators';
import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';
import { useTheme } from '@/theme/ThemeContext';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'RecipeDetail'>;
const categoryNames: Record<string, string> = { entree: 'Entrée', plat: 'Plat', dessert: 'Dessert', boisson: 'Boisson', snack: 'En-cas' };
export function RecipeDetailScreen({ route }: Props) {
 const { theme } = useTheme();
 const recipe = useRecipesStore(state => state.recipes.find(item => item.id === route.params.recipeId) ?? (state.selectedRecipe?.id === route.params.recipeId ? state.selectedRecipe : null));
 const loadById = useRecipesStore(state => state.loadById);
 const status = useRecipesStore(state => state.status);
 const error = useRecipesStore(state => state.error);
 const userId = useAuthStore(state => state.currentUserId);
 const isFavorite = useFavoritesStore(state => userId ? state.isFavorite(userId, route.params.recipeId) : false);
 const toggleFavorite = useFavoritesStore(state => state.toggleFavorite);
 const addRecipeIngredients = useShoppingStore(state => state.addRecipeIngredients);
 const [servings, setServings] = useState(2);
 const [added, setAdded] = useState(false);
 useEffect(() => { if (!recipe) loadById(route.params.recipeId); }, [loadById, recipe, route.params.recipeId]);
 useEffect(() => { if (recipe) setServings(recipe.servings); }, [recipe]);
 const ingredients = useMemo(() => recipe?.ingredients.map(item => ({ ...item, quantity: scaleQuantity(item.quantity, recipe.servings, servings) })) ?? [], [recipe, servings]);
 if (!recipe) return <AppLayout><View style={styles.center}>{status === 'loading' ? <ActivityIndicator color={theme.colors.primary} /> : <><AppText style={{ color: theme.colors.danger }}>{error ?? 'Recette introuvable.'}</AppText><Button title="Réessayer" onPress={() => loadById(route.params.recipeId)} /></>}</View></AppLayout>;
 return <AppLayout>
  <View style={[styles.hero, { backgroundColor: theme.colors.primary }]}><AppText style={styles.heroEmoji}>🍽️</AppText><Badge label={categoryNames[recipe.category] ?? recipe.category} /><AppText style={[styles.title, { color: theme.colors.surface }]}>{recipe.title}</AppText><AppText style={[styles.meta, { color: theme.colors.surface }]}>{recipe.durationMin} min · {recipe.difficulty}</AppText></View>
  <AppText muted style={styles.description}>{recipe.description ?? 'Une recette simple à préparer à la maison.'}</AppText>
  <View style={[styles.servings, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}><View><AppText style={styles.servingsTitle}>Nombre de personnes</AppText><AppText variant="caption" muted>Quantités adaptées automatiquement</AppText></View><View style={styles.stepper}><Pressable accessibilityRole="button" accessibilityLabel="Diminuer le nombre de personnes" disabled={servings <= 1} onPress={() => setServings(value => Math.max(1, value - 1))} style={[styles.stepButton, { borderColor: theme.colors.border }]}><AppText>−</AppText></Pressable><AppText style={styles.servingCount}>{servings}</AppText><Pressable accessibilityRole="button" accessibilityLabel="Augmenter le nombre de personnes" disabled={servings >= 8} onPress={() => setServings(value => Math.min(8, value + 1))} style={[styles.stepButton, { borderColor: theme.colors.border }]}><AppText>+</AppText></Pressable></View></View>
  <View style={styles.section}><SectionHeading title="Ingrédients" subtitle={`Pour ${servings} personne${servings > 1 ? 's' : ''}`} />{ingredients.map((item, index) => <View key={`${item.name}-${index}`} style={[styles.ingredient, { borderBottomColor: theme.colors.border }]}><AppText>{item.name}</AppText><AppText style={styles.quantity}>{formatQuantity(item.quantity)} {item.unit}</AppText></View>)}</View>
  <View style={styles.section}><SectionHeading title="Préparation" subtitle={`${recipe.steps.length} étapes`} />{recipe.steps.map((step, index) => <View key={`${recipe.id}-step-${index}`} style={styles.step}><View style={[styles.stepNumber, { backgroundColor: theme.colors.accent }]}><AppText style={[styles.numberText, { color: theme.colors.surface }]}>{index + 1}</AppText></View><AppText style={styles.stepBody}>{step}</AppText></View>)}</View>
  <View style={styles.actions}><Button title={isFavorite ? '♥ Retirer des favoris' : '♡ Ajouter aux favoris'} secondary onPress={() => { if (userId) toggleFavorite(userId, recipe.id); }} /><Button title={added ? 'Ajouté à la liste ✓' : 'Ajouter les ingrédients aux courses'} onPress={() => { if (userId) { addRecipeIngredients(userId, recipe.id, recipe.title, ingredients); setAdded(true); } }} /></View>
 </AppLayout>;
}
const styles = StyleSheet.create({ center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }, hero: { borderRadius: 26, padding: 22, gap: 10 }, heroEmoji: { fontSize: 42 }, title: { fontSize: 26, lineHeight: 32, fontWeight: '800' }, meta: { opacity: 0.86, textTransform: 'capitalize' }, description: { marginTop: 16 }, servings: { borderWidth: 1, borderRadius: 18, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 20 }, servingsTitle: { fontWeight: '800' }, stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 }, stepButton: { width: 36, height: 36, borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, servingCount: { minWidth: 20, textAlign: 'center', fontWeight: '800' }, section: { marginTop: 26 }, ingredient: { minHeight: 42, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }, quantity: { fontWeight: '700' }, step: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 16 }, stepNumber: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, numberText: { fontWeight: '800' }, stepBody: { flex: 1, paddingTop: 2 }, actions: { gap: 10, marginTop: 20, marginBottom: 20 }, });
