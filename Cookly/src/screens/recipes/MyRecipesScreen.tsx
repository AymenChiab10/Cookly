import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, Share, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '@/components/atoms/AppText';
import { Button } from '@/components/atoms/Button';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { SectionHeading } from '@/components/molecules/SectionHeading';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAuthStore } from '@/domains/auth/useAuthStore';
import { EMPTY_FAVORITES, useFavoritesStore } from '@/domains/recipes/useFavoritesStore';
import { EMPTY_PERSONAL_RECIPES, usePersonalRecipesStore } from '@/domains/recipes/usePersonalRecipesStore';
import { useRecipesStore } from '@/domains/recipes/useRecipesStore';
import type { Recipe, Category } from '@/types/domain';
import type { RecipesStackParamList } from '@/navigation/navigators';
import { useTheme } from '@/theme/ThemeContext';

const categoryLabels: Record<Category, string> = { entree: 'Entrée', plat: 'Plat', dessert: 'Dessert', boisson: 'Boisson', snack: 'En-cas' };
type ListProps = NativeStackScreenProps<RecipesStackParamList, 'MyRecipes'>;
export function MyRecipesScreen({ navigation }: ListProps) {
 const { theme } = useTheme();
 const userId = useAuthStore(state => state.currentUserId);
 const favoriteIds = useFavoritesStore(state => userId ? state.byUser[userId] ?? EMPTY_FAVORITES : EMPTY_FAVORITES);
 const personal = usePersonalRecipesStore(state => userId ? state.byUser[userId] ?? EMPTY_PERSONAL_RECIPES : EMPTY_PERSONAL_RECIPES);
 const catalog = useRecipesStore(state => state.recipes);
 const [segment, setSegment] = useState<'favorites' | 'created'>('favorites');
 const recipes = useMemo(() => segment === 'created' ? personal : favoriteIds.map(id => personal.find(item => item.id === id) ?? catalog.find(item => item.id === id)).filter((recipe): recipe is Recipe => recipe !== undefined), [catalog, favoriteIds, personal, segment]);
 return <AppLayout scroll={false}><View style={styles.top}><SectionHeading title="Mes recettes" subtitle="Vos idées et vos favoris" /><Pressable accessibilityRole="button" onPress={() => navigation.navigate('RecipeForm', undefined)} style={[styles.add, { backgroundColor: theme.colors.primary }]}><AppText style={[styles.addText, { color: theme.colors.surface }]}>＋</AppText></Pressable></View>
  <View style={styles.segments}>{(['favorites', 'created'] as const).map(item => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: segment === item }} onPress={() => setSegment(item)} style={[styles.segment, { backgroundColor: segment === item ? theme.colors.primary : theme.colors.surface, borderColor: theme.colors.border }]}><AppText style={[styles.segmentLabel, { color: segment === item ? theme.colors.surface : theme.colors.text }]}>{item === 'favorites' ? 'Favoris' : 'Créées par moi'}</AppText></Pressable>)}</View>
  {recipes.length === 0 ? <View style={styles.empty}><AppText style={styles.emoji}>{segment === 'favorites' ? '♡' : '🍳'}</AppText><AppText style={styles.emptyTitle}>{segment === 'favorites' ? 'Pas encore de favori' : 'Aucune recette personnelle'}</AppText><AppText muted>{segment === 'favorites' ? 'Ajoutez des recettes à vos favoris depuis leur fiche.' : 'Créez votre première recette Cookly.'}</AppText>{segment === 'created' ? <Button title="Créer une recette" onPress={() => navigation.navigate('RecipeForm', undefined)} /> : null}</View> : <FlatList style={styles.flatList} data={recipes} keyExtractor={item => item.id} contentContainerStyle={styles.list} renderItem={({ item }) => <Pressable onPress={() => navigation.navigate('OwnedRecipeDetail', { recipeId: item.id })}><RecipeCard title={item.title} category={categoryLabels[item.category]} duration={`${item.durationMin} min · ${item.difficulty}`} /></Pressable>} />}
 </AppLayout>;
}

type DetailProps = NativeStackScreenProps<RecipesStackParamList, 'OwnedRecipeDetail'>;
export function OwnedRecipeDetailScreen({ route, navigation }: DetailProps) {
 const [showQr, setShowQr] = useState(false);
 const userId = useAuthStore(state => state.currentUserId);
 const recipe = usePersonalRecipesStore(state => state.byUser[userId ?? '']?.find(item => item.id === route.params.recipeId));
 const deleteRecipe = usePersonalRecipesStore(state => state.deleteRecipe);
 const favorite = useFavoritesStore(state => userId ? state.isFavorite(userId, route.params.recipeId) : false);
 const toggleFavorite = useFavoritesStore(state => state.toggleFavorite);
 if (!recipe) return <AppLayout><View style={styles.empty}><AppText variant="title">Recette introuvable</AppText><AppText muted>Cette recette personnelle a peut-être été supprimée.</AppText></View></AppLayout>;
 const currentRecipe = recipe;
 function confirmDelete() {
  Alert.alert('Supprimer la recette ?', `« ${currentRecipe.title} » sera supprimée de vos recettes.`, [
   { text: 'Annuler', style: 'cancel' },
   { text: 'Supprimer', style: 'destructive', onPress: () => { if (userId) { deleteRecipe(userId, currentRecipe.id); if (favorite) toggleFavorite(userId, currentRecipe.id); } navigation.goBack(); } },
  ]);
 }
 return <AppLayout><View style={styles.detail}><AppText variant="title">{currentRecipe.title}</AppText><AppText muted>{categoryLabels[currentRecipe.category]} · {currentRecipe.durationMin} min · {currentRecipe.difficulty}</AppText>{currentRecipe.description ? <AppText>{currentRecipe.description}</AppText> : null}{currentRecipe.image ? <AppText muted>Photo sélectionnée : {currentRecipe.image}</AppText> : null}<AppText style={styles.subheading}>Ingrédients · {currentRecipe.servings} personnes</AppText>{currentRecipe.ingredients.map((item, index) => <AppText key={`${item.name}-${index}`}>• {item.quantity} {item.unit} {item.name}</AppText>)}<AppText style={styles.subheading}>Préparation</AppText>{currentRecipe.steps.map((step, index) => <AppText key={`step-${index}`}>{index + 1}. {step}</AppText>)}<Button title="Partager le QR code" secondary onPress={() => setShowQr(value => !value)} />{showQr ? <View style={styles.qr}><QRCode value={`cookly://recipe/${currentRecipe.id}`} size={190} /><AppText variant="caption" muted>cookly://recipe/{currentRecipe.id}</AppText></View> : null}<Button title="Partager la recette" secondary onPress={() => Share.share({ message: `${currentRecipe.title}\n\ncookly://recipe/${currentRecipe.id}` })} /><Button title="Modifier la recette" onPress={() => navigation.navigate('RecipeForm', { recipeId: currentRecipe.id })} /><Button title={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'} secondary onPress={() => { if (userId) toggleFavorite(userId, currentRecipe.id); }} /><Button title="Supprimer la recette" secondary onPress={confirmDelete} /></View></AppLayout>;
}
const styles = StyleSheet.create({ flatList: { flex: 1 }, top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, add: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }, addText: { fontSize: 26 }, segments: { flexDirection: 'row', gap: 8, marginBottom: 18 }, segment: { flex: 1, alignItems: 'center', borderWidth: 1, borderRadius: 14, paddingVertical: 11 }, segmentLabel: { fontWeight: '700' }, empty: { flex: 1, minHeight: 280, alignItems: 'center', justifyContent: 'center', gap: 12 }, emoji: { fontSize: 42 }, emptyTitle: { fontSize: 20, fontWeight: '800' }, list: { gap: 12, paddingBottom: 20 }, detail: { gap: 12, paddingBottom: 24 }, qr: { alignItems: 'center', gap: 12, padding: 20 }, subheading: { fontWeight: '800', fontSize: 18, marginTop: 10 }, });
