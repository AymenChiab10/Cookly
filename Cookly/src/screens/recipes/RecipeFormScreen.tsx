import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '@/components/atoms/AppText';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAuthStore } from '@/domains/auth/useAuthStore';
import { usePersonalRecipesStore } from '@/domains/recipes/usePersonalRecipesStore';
import { useRecipesStore } from '@/domains/recipes/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types/domain';
import { DIFFICULTIES, RECIPE_CATEGORIES, type Category, type Difficulty, type Ingredient } from '@/types/domain';
import type { RecipesStackParamList } from '@/navigation/navigators';
import { chooseRecipePhoto } from '@/utils/recipePhoto';

type Props = NativeStackScreenProps<RecipesStackParamList, 'RecipeForm'>;
type IngredientDraft = { name: string; quantity: string; unit: string };
const categoryLabels: Record<Category, string> = { entree: 'Entrée', plat: 'Plat', dessert: 'Dessert', boisson: 'Boisson', snack: 'En-cas' };
export function RecipeFormScreen({ route, navigation }: Props) {
 const { theme } = useTheme();
 const userId = useAuthStore(state => state.currentUserId);
 const allPersonal = usePersonalRecipesStore(state => state.byUser);
 const saveRecipe = usePersonalRecipesStore(state => state.saveRecipe);
 const existing = route.params?.recipeId ? (allPersonal[userId ?? ''] ?? []).find(recipe => recipe.id === route.params?.recipeId) : undefined;
 const [title, setTitle] = useState(existing?.title ?? '');
 const [description, setDescription] = useState(existing?.description ?? '');
 const [category, setCategory] = useState<Category>(existing?.category ?? 'plat');
 const [difficulty, setDifficulty] = useState<Difficulty>(existing?.difficulty ?? 'facile');
 const [duration, setDuration] = useState(String(existing?.durationMin ?? 20));
 const [servings, setServings] = useState(String(existing?.servings ?? 2));
 const [ingredients, setIngredients] = useState<IngredientDraft[]>(existing?.ingredients.map(item => ({ ...item, quantity: String(item.quantity) })) ?? [{ name: '', quantity: '', unit: 'g' }]);
 const [steps, setSteps] = useState<string[]>(existing?.steps ?? ['']);
 const [photoUri, setPhotoUri] = useState(existing?.image);
 const [error, setError] = useState<string | null>(null);

 function save() {
  const cleanIngredients: Ingredient[] = ingredients.map(item => ({ name: item.name.trim(), quantity: Number(item.quantity), unit: item.unit.trim() })).filter(item => item.name && item.unit && Number.isFinite(item.quantity) && item.quantity > 0);
  const cleanSteps = steps.map(step => step.trim()).filter(Boolean);
  const durationNumber = Number(duration);
  const servingsNumber = Number(servings);
  if (!title.trim()) return setError('Le titre est obligatoire.');
  if (!Number.isFinite(durationNumber) || durationNumber <= 0) return setError('La durée doit être un nombre positif.');
  if (!Number.isInteger(servingsNumber) || servingsNumber < 1 || servingsNumber > 8) return setError('Le nombre de personnes doit être compris entre 1 et 8.');
  if (cleanIngredients.length === 0) return setError('Ajoutez au moins un ingrédient avec une quantité positive et une unité.');
  if (cleanIngredients.length !== ingredients.length) return setError('Chaque ingrédient doit avoir un nom, une quantité positive et une unité.');
  if (cleanSteps.length === 0) return setError('Ajoutez au moins une étape de préparation.');
  if (!userId) return setError('Connectez-vous pour enregistrer une recette.');
  const draft: Omit<Recipe, 'id'> = { title: title.trim(), description: description.trim(), category, difficulty, durationMin: durationNumber, servings: servingsNumber, image: photoUri, ingredients: cleanIngredients, steps: cleanSteps };
  const id = saveRecipe(userId, draft, route.params?.recipeId);
  useRecipesStore.setState(state => ({ recipes: state.recipes.some(recipe => recipe.id === id) ? state.recipes.map(recipe => recipe.id === id ? { ...draft, id } : recipe) : state.recipes }));
  setError(null);
  navigation.replace('OwnedRecipeDetail', { recipeId: id });
 }

 return <AppLayout><View style={styles.form}>
  <AppText variant="title">{existing ? 'Modifier la recette' : 'Créer une recette'}</AppText>
  <Input label="Titre" placeholder="Ex. Curry de légumes" value={title} onChangeText={setTitle} />
  <Input label="Description" placeholder="Quelques mots sur votre recette" value={description} onChangeText={setDescription} multiline />
  <AppText style={styles.label}>Catégorie</AppText><View style={styles.wrap}>{RECIPE_CATEGORIES.map(item => <Pressable key={item} onPress={() => setCategory(item)} style={[styles.chip, { borderColor: theme.colors.border, backgroundColor: category === item ? theme.colors.primary : theme.colors.surface }]}><AppText variant="caption" style={{ color: category === item ? theme.colors.surface : theme.colors.text }}>{categoryLabels[item]}</AppText></Pressable>)}</View>
  <AppText style={styles.label}>Difficulté</AppText><View style={styles.wrap}>{DIFFICULTIES.map(item => <Pressable key={item} onPress={() => setDifficulty(item)} style={[styles.chip, { borderColor: theme.colors.border, backgroundColor: difficulty === item ? theme.colors.primary : theme.colors.surface }]}><AppText variant="caption" style={{ color: difficulty === item ? theme.colors.surface : theme.colors.text }}>{item}</AppText></Pressable>)}</View>
  <View style={styles.row}><View style={styles.flex}><Input label="Durée en minutes" keyboardType="numeric" value={duration} onChangeText={setDuration} /></View><View style={styles.flex}><Input label="Personnes" keyboardType="numeric" value={servings} onChangeText={setServings} /></View></View>
  <View style={styles.heading}><AppText style={styles.label}>Ingrédients</AppText><Pressable onPress={() => setIngredients(value => [...value, { name: '', quantity: '', unit: 'g' }])}><AppText style={{ color: theme.colors.accent }}>+ Ajouter</AppText></Pressable></View>
  {ingredients.map((item, index) => <View key={`ingredient-${index}`} style={styles.ingredientRow}><View style={styles.ingredientName}><Input label={`Nom ingrédient ${index + 1}`} placeholder="Ingrédient" value={item.name} onChangeText={value => setIngredients(list => list.map((current, row) => row === index ? { ...current, name: value } : current))} /></View><View style={styles.quantity}><Input label={`Quantité ingrédient ${index + 1}`} keyboardType="decimal-pad" placeholder="Qté" value={item.quantity} onChangeText={value => setIngredients(list => list.map((current, row) => row === index ? { ...current, quantity: value.replace(',', '.') } : current))} /></View><View style={styles.unit}><Input label={`Unité ingrédient ${index + 1}`} placeholder="g" value={item.unit} onChangeText={value => setIngredients(list => list.map((current, row) => row === index ? { ...current, unit: value } : current))} /></View><Pressable accessibilityRole="button" accessibilityLabel="Supprimer l’ingrédient" disabled={ingredients.length === 1} onPress={() => setIngredients(list => list.filter((_, row) => row !== index))}><AppText style={{ color: theme.colors.danger }}>×</AppText></Pressable></View>)}
  <View style={styles.heading}><AppText style={styles.label}>Étapes</AppText><Pressable onPress={() => setSteps(value => [...value, ''])}><AppText style={{ color: theme.colors.accent }}>+ Ajouter</AppText></Pressable></View>
  {steps.map((step, index) => <View key={`step-${index}`} style={styles.stepRow}><Input label={`Étape ${index + 1}`} placeholder={`Étape ${index + 1}`} value={step} onChangeText={value => setSteps(list => list.map((current, row) => row === index ? value : current))} multiline /><Pressable accessibilityRole="button" accessibilityLabel="Supprimer l’étape" disabled={steps.length === 1} onPress={() => setSteps(list => list.filter((_, row) => row !== index))}><AppText style={{ color: theme.colors.danger }}>×</AppText></Pressable></View>)}
  {photoUri ? <Image source={{ uri: photoUri }} style={styles.photo} resizeMode="cover" /> : null}
  <View style={styles.row}><Button title="Galerie" secondary onPress={() => chooseRecipePhoto('library').then(uri => { if (uri) setPhotoUri(uri); })} /><Button title="Caméra" secondary onPress={() => chooseRecipePhoto('camera').then(uri => { if (uri) setPhotoUri(uri); })} /></View>
  {error ? <AppText accessibilityRole="alert" style={{ color: theme.colors.danger }}>{error}</AppText> : null}
  <Button title="Enregistrer la recette" onPress={save} />
 </View></AppLayout>;
}
const styles = StyleSheet.create({ form: { gap: 14, paddingBottom: 28 }, label: { fontWeight: '800' }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 }, row: { flexDirection: 'row', alignItems: 'center', gap: 10 }, flex: { flex: 1 }, heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }, ingredientRow: { flexDirection: 'row', alignItems: 'center', gap: 6 }, ingredientName: { flex: 1 }, quantity: { width: 72 }, unit: { width: 64 }, stepRow: { flexDirection: 'row', alignItems: 'center', gap: 8 }, photo: { height: 190, borderRadius: 18 }, });




