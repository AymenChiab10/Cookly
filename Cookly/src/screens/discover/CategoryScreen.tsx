import React, { useEffect } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '@/components/atoms/AppText';
import { Button } from '@/components/atoms/Button';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { SectionHeading } from '@/components/molecules/SectionHeading';
import { AppLayout } from '@/components/templates/AppLayout';
import { useRecipesStore } from '@/domains/recipes/useRecipesStore';
import type { DiscoverStackParamList } from '@/navigation/navigators';
import { RECIPE_CATEGORIES, type Category, type Recipe } from '@/types/domain';
import { useTheme } from '@/theme/ThemeContext';

const labels: Record<Category, string> = { entree: 'Entrées', plat: 'Plats', dessert: 'Desserts', boisson: 'Boissons', snack: 'En-cas' };
type Props = NativeStackScreenProps<DiscoverStackParamList, 'Category'>;
export function CategoryScreen({ route, navigation }: Props) {
 const { theme } = useTheme();
 const category = RECIPE_CATEGORIES.find(item => item === route.params.categoryId);
 const recipes = useRecipesStore(state => state.recipes);
 const status = useRecipesStore(state => state.status);
 const error = useRecipesStore(state => state.error);
 const loadByCategory = useRecipesStore(state => state.loadByCategory);
 useEffect(() => { if (category) loadByCategory(category); }, [category, loadByCategory]);
 const open = (recipe: Recipe) => navigation.navigate('RecipeDetail', { recipeId: recipe.id });
 return <AppLayout scroll={false}><SectionHeading title={category ? labels[category] : 'Catégorie inconnue'} subtitle="Des idées pour cuisiner selon vos envies" />
  {status === 'loading' ? <View style={styles.message}><ActivityIndicator color={theme.colors.primary} /><AppText muted>Chargement…</AppText></View> : null}
  {status === 'error' ? <View style={styles.message}><AppText style={{ color: theme.colors.danger }}>{error ?? 'Chargement impossible.'}</AppText><Button title="Réessayer" secondary onPress={() => { if (category) loadByCategory(category); }} /></View> : null}
  {status === 'success' && recipes.length === 0 ? <AppText muted>Aucune recette dans cette catégorie.</AppText> : null}
  {status === 'success' ? <FlatList style={styles.flatList} data={recipes} keyExtractor={item => item.id} contentContainerStyle={styles.list} renderItem={({ item }) => <Pressable onPress={() => open(item)}><RecipeCard title={item.title} category={labels[item.category]} duration={`${item.durationMin} min · ${item.difficulty}`} /></Pressable>} /> : null}
 </AppLayout>;
}
const styles = StyleSheet.create({ flatList: { flex: 1 }, message: { alignItems: 'center', gap: 14, padding: 20 }, list: { gap: 12 } });
