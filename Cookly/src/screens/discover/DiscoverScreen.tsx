import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '@/components/atoms/AppText';
import { Badge } from '@/components/atoms/Badge';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { SectionHeading } from '@/components/molecules/SectionHeading';
import { AppLayout } from '@/components/templates/AppLayout';
import { useRecipesStore } from '@/domains/recipes/useRecipesStore';
import { RECIPE_CATEGORIES, type Category, type Difficulty, type Recipe } from '@/types/domain';
import { useTheme } from '@/theme/ThemeContext';
import type { DiscoverStackParamList } from '@/navigation/navigators';

const categoryLabels: Record<Category, string> = { entree: 'Entrées', plat: 'Plats', dessert: 'Desserts', boisson: 'Boissons', snack: 'En-cas' };
const difficulties: Array<Difficulty | 'tous'> = ['tous', 'facile', 'moyen', 'difficile'];
type Props = NativeStackScreenProps<DiscoverStackParamList, 'DiscoverHome'>;

export function DiscoverScreen({ navigation }: Props) {
 const { theme } = useTheme();
 const recipes = useRecipesStore(state => state.recipes);
 const status = useRecipesStore(state => state.status);
 const error = useRecipesStore(state => state.error);
 const errorSimulationEnabled = useRecipesStore(state => state.errorSimulationEnabled);
 const loadAll = useRecipesStore(state => state.loadAll);
 const loadRandom = useRecipesStore(state => state.loadRandom);
 const search = useRecipesStore(state => state.search);
 const retry = useRecipesStore(state => state.retry);
 const [query, setQuery] = useState('');
 const [difficulty, setDifficulty] = useState<Difficulty | 'tous'>('tous');
 const [maxDuration, setMaxDuration] = useState<number | null>(null);
 const [featured, setFeatured] = useState<Recipe | null>(null);

 useEffect(() => { loadAll(); loadRandom().then(setFeatured); }, [loadAll, loadRandom]);
 useEffect(() => {
  const timer = setTimeout(() => { search(query); }, 400);
  return () => clearTimeout(timer);
 }, [query, search]);

 const visibleRecipes = useMemo(() => recipes.filter(recipe =>
  (difficulty === 'tous' || recipe.difficulty === difficulty) &&
  (maxDuration === null || recipe.durationMin <= maxDuration),
 ), [recipes, difficulty, maxDuration]);
 const isSearchingOrFiltered = query.trim().length > 0 || difficulty !== 'tous' || maxDuration !== null;
 const openRecipe = useCallback((recipe: Recipe) => navigation.navigate('RecipeDetail', { recipeId: recipe.id }), [navigation]);

 return <AppLayout>
  <View style={styles.top}><View><AppText variant="caption" style={[styles.brand, { color: theme.colors.accent }]}>COOKLY · BONJOUR</AppText><AppText variant="title">Qu’est-ce qu’on cuisine ?</AppText></View><Pressable accessibilityRole="button" accessibilityLabel="Ouvrir le profil" onPress={() => navigation.getParent()?.getParent()?.navigate('Profile' as never)} style={[styles.avatar, { backgroundColor: theme.colors.primary }]}><AppText style={[styles.avatarText, { color: theme.colors.surface }]}>☺</AppText></Pressable></View>
  <Input label="Rechercher par recette ou ingrédient" placeholder="Ex. lentilles, pâtes…" value={query} onChangeText={setQuery} returnKeyType="search" />
  {!isSearchingOrFiltered && featured ? <Pressable onPress={() => openRecipe(featured)} style={[styles.feature, { backgroundColor: theme.colors.primary }]}><View style={styles.featureTop}><Badge label="RECETTE DU JOUR" /><Pressable accessibilityRole="button" onPress={event => { event.stopPropagation(); loadRandom().then(setFeatured); }}><AppText style={[styles.another, { color: theme.colors.surface }]}>Une autre ↻</AppText></Pressable></View><AppText style={[styles.featureTitle, { color: theme.colors.surface }]}>{featured.title}</AppText><AppText style={[styles.featureMeta, { color: theme.colors.surface }]}>{featured.durationMin} min · {categoryLabels[featured.category]}</AppText></Pressable> : null}
  <View style={styles.section}><SectionHeading title="Catégories" subtitle="Choisissez une envie" /><FlatList horizontal showsHorizontalScrollIndicator={false} data={RECIPE_CATEGORIES} keyExtractor={item => item} contentContainerStyle={styles.categories} renderItem={({ item }) => <Pressable onPress={() => navigation.navigate('Category', { categoryId: item })} style={[styles.category, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}><AppText>{categoryLabels[item]}</AppText></Pressable>} /></View>
  <View style={styles.filters}><AppText variant="caption" style={styles.filterLabel}>Difficulté</AppText><FlatList horizontal showsHorizontalScrollIndicator={false} data={difficulties} keyExtractor={item => item} contentContainerStyle={styles.filterOptions} renderItem={({ item }) => <Pressable accessibilityRole="button" accessibilityState={{ selected: difficulty === item }} onPress={() => setDifficulty(item)} style={[styles.chip, { borderColor: theme.colors.border, backgroundColor: difficulty === item ? theme.colors.primary : theme.colors.surface }]}><AppText variant="caption" style={{ color: difficulty === item ? theme.colors.surface : theme.colors.text }}>{item === 'tous' ? 'Toutes' : item}</AppText></Pressable>} /></View>
  <View style={styles.durationRow}><AppText variant="caption" style={styles.filterLabel}>Durée maximale</AppText>{[null, 20, 30].map(value => <Pressable key={value ?? 'all'} onPress={() => setMaxDuration(value)} style={[styles.chip, { borderColor: theme.colors.border, backgroundColor: maxDuration === value ? theme.colors.primary : theme.colors.surface }]}><AppText variant="caption" style={{ color: maxDuration === value ? theme.colors.surface : theme.colors.text }}>{value === null ? 'Tout' : `${value} min`}</AppText></Pressable>)}</View>
  <View style={styles.resultsHeader}><SectionHeading title={isSearchingOrFiltered ? 'Résultats' : 'Toutes les recettes'} subtitle={`${visibleRecipes.length} recette${visibleRecipes.length === 1 ? '' : 's'}`} /></View>
  {status === 'loading' && visibleRecipes.length === 0 ? <View style={styles.message}><ActivityIndicator color={theme.colors.primary} /><AppText muted>Recherche des recettes…</AppText></View> : null}
  {status === 'error' ? <View style={styles.message}><AppText style={{ color: theme.colors.danger }}>{error ?? 'Une erreur est survenue.'}</AppText><Button title="Réessayer" secondary onPress={() => { retry(); loadRandom().then(setFeatured); }} /></View> : null}
  {status !== 'error' && visibleRecipes.length === 0 && status !== 'loading' ? <View style={styles.message}><AppText muted>Aucune recette ne correspond à ces critères.</AppText><Button title="Effacer les filtres" secondary onPress={() => { setQuery(''); setDifficulty('tous'); setMaxDuration(null); }} /></View> : null}
  {status !== 'error' ? <FlatList data={visibleRecipes} keyExtractor={item => item.id} scrollEnabled={false} contentContainerStyle={styles.list} renderItem={({ item }) => <Pressable onPress={() => openRecipe(item)}><RecipeCard title={item.title} category={categoryLabels[item.category]} duration={`${item.durationMin} min · ${item.difficulty}`} /></Pressable>} /> : null}
  {errorSimulationEnabled ? <AppText variant="caption" muted style={styles.simulation}>Simulation d’erreurs active : environ 1 requête sur 3 échoue.</AppText> : null}
 </AppLayout>;
}
const styles = StyleSheet.create({ top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 }, brand: { fontWeight: '800', letterSpacing: 1.5, marginBottom: 6 }, avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }, avatarText: { fontSize: 24 }, feature: { borderRadius: 24, padding: 20, gap: 10, marginTop: 20 }, featureTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, another: { fontSize: 13, fontWeight: '700' }, featureTitle: { fontSize: 23, fontWeight: '800' }, featureMeta: { opacity: 0.86 }, section: { marginTop: 24 }, categories: { gap: 8, paddingBottom: 4 }, category: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 }, filters: { marginTop: 20, gap: 9 }, filterLabel: { fontWeight: '800' }, filterOptions: { gap: 8 }, chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 }, durationRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 14 }, resultsHeader: { marginTop: 24, marginBottom: -8 }, list: { gap: 12 }, message: { alignItems: 'center', gap: 14, padding: 20 }, simulation: { textAlign: 'center', marginTop: 16 }, });


