import React, { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '@/components/atoms/AppText';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAuthStore } from '@/domains/auth/useAuthStore';
import { EMPTY_JOURNAL_ENTRIES, useJournalStore } from '@/domains/journal/useJournalStore';
import { EMPTY_PERSONAL_RECIPES, usePersonalRecipesStore } from '@/domains/recipes/usePersonalRecipesStore';
import { useRecipesStore } from '@/domains/recipes/useRecipesStore';
import type { JournalEntry } from '@/types/domain';
import type { JournalStackParamList } from '@/navigation/navigators';
import { chooseRecipePhoto } from '@/utils/recipePhoto';
import { useTheme } from '@/theme/ThemeContext';

const dateText = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const isoDate = (date: Date) => date.toISOString().slice(0, 10);
function RatingPicker({ value, onChange }: { value: JournalEntry['rating']; onChange: (rating: JournalEntry['rating']) => void }) {
 const { theme } = useTheme();
 return <View style={styles.ratingRow}>{([1, 2, 3, 4, 5] as const).map(rating => <Pressable key={rating} accessibilityRole="button" accessibilityLabel={`${rating} sur 5 étoiles`} accessibilityState={{ selected: value === rating }} onPress={() => onChange(rating)}><AppText style={[styles.star, { color: rating <= value ? theme.colors.accent : theme.colors.border }]}>★</AppText></Pressable>)}</View>;
}

type ListProps = NativeStackScreenProps<JournalStackParamList, 'JournalHome'>;
export function JournalScreen({ navigation }: ListProps) {
 const { theme } = useTheme();
 const userId = useAuthStore(state => state.currentUserId);
 const allEntries = useJournalStore(state => state.entries);
 const entries = useMemo(() => userId
  ? allEntries.filter(entry => entry.userId === userId).sort((a, b) => b.cookedAt.localeCompare(a.cookedAt))
  : EMPTY_JOURNAL_ENTRIES, [allEntries, userId]);
 const recipes = useRecipesStore(state => state.recipes);
 const personal = usePersonalRecipesStore(state => userId ? state.byUser[userId] ?? EMPTY_PERSONAL_RECIPES : EMPTY_PERSONAL_RECIPES);
 const recipeNames = useMemo(() => new Map([...recipes, ...personal].map(recipe => [recipe.id, recipe.title])), [personal, recipes]);
 return <AppLayout><View style={styles.top}><View><AppText variant="title">Carnet de cuisine</AppText><AppText muted>Vos plats et vos souvenirs</AppText></View><Pressable accessibilityRole="button" onPress={() => navigation.navigate('NewJournalEntry', undefined)} style={[styles.add, { backgroundColor: theme.colors.primary }]}><AppText style={[styles.addText, { color: theme.colors.surface }]}>＋</AppText></Pressable></View>
  {entries.length === 0 ? <View style={styles.empty}><AppText style={styles.emoji}>📖</AppText><AppText style={styles.emptyTitle}>Votre carnet est vide</AppText><AppText muted>Notez votre prochaine réalisation culinaire.</AppText><Button title="Ajouter un plat réalisé" onPress={() => navigation.navigate('NewJournalEntry', undefined)} /></View> : entries.map(entry => <Pressable key={entry.id} onPress={() => navigation.navigate('JournalDetail', { entryId: entry.id })} style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
   {entry.photoUri ? <Image source={{ uri: entry.photoUri }} style={styles.thumbnail} /> : <View style={[styles.thumbnail, styles.photoFallback, { backgroundColor: theme.colors.accent + '22' }]}><AppText style={styles.photoEmoji}>🍽️</AppText></View>}
   <View style={styles.cardInfo}><AppText style={styles.cardTitle}>{entry.recipeTitle ?? recipeNames.get(entry.recipeId) ?? 'Recette supprimée'}</AppText><AppText muted variant="caption">{dateText(entry.cookedAt)}</AppText><AppText style={[styles.stars, { color: theme.colors.accent }]}>{'★'.repeat(entry.rating)}{'☆'.repeat(5 - entry.rating)}</AppText></View>
  </Pressable>)}
 </AppLayout>;
}

type FormProps = NativeStackScreenProps<JournalStackParamList, 'NewJournalEntry'>;
export function JournalFormScreen({ route, navigation }: FormProps) {
 const { theme } = useTheme();
 const userId = useAuthStore(state => state.currentUserId);
 const catalog = useRecipesStore(state => state.recipes);
 const personal = usePersonalRecipesStore(state => userId ? state.byUser[userId] ?? EMPTY_PERSONAL_RECIPES : EMPTY_PERSONAL_RECIPES);
 const addEntry = useJournalStore(state => state.addEntry);
 const recipes = useMemo(() => [...catalog, ...personal], [catalog, personal]);
 const [selectedId, setSelectedId] = useState(route.params?.recipeId ?? recipes[0]?.id ?? '');
 const [cookedAt, setCookedAt] = useState(isoDate(new Date()));
 const [rating, setRating] = useState<JournalEntry['rating']>(5);
 const [comment, setComment] = useState('');
 const [photoUri, setPhotoUri] = useState<string | undefined>();
 const [error, setError] = useState<string | null>(null);
 const selected = recipes.find(recipe => recipe.id === selectedId);
 function save() {
  if (!userId) return setError('Connectez-vous pour ajouter une réalisation.');
  if (!selected) return setError('Sélectionnez une recette.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cookedAt) || Number.isNaN(new Date(`${cookedAt}T12:00:00`).getTime())) return setError('Saisissez une date valide au format AAAA-MM-JJ.');
  const id = addEntry({ userId, recipeId: selected.id, recipeTitle: selected.title, cookedAt, rating, comment: comment.trim(), ...(photoUri ? { photoUri } : {}) });
  navigation.replace('JournalDetail', { entryId: id });
 }
 return <AppLayout><View style={styles.form}><AppText variant="title">Ajouter une réalisation</AppText><AppText muted>Choisissez une recette pour commencer votre souvenir.</AppText><Button title="Scanner un QR code" secondary onPress={() => navigation.navigate('ScanRecipe')} />
  <AppText style={styles.label}>Recette</AppText>{recipes.map(recipe => <Pressable key={recipe.id} accessibilityRole="button" accessibilityState={{ selected: selectedId === recipe.id }} onPress={() => setSelectedId(recipe.id)} style={[styles.recipeChoice, { borderColor: theme.colors.border, backgroundColor: selectedId === recipe.id ? theme.colors.accent + '22' : theme.colors.surface }]}><AppText>{selectedId === recipe.id ? '● ' : '○ '}{recipe.title}</AppText></Pressable>)}
  <Input label="Date de réalisation (AAAA-MM-JJ)" value={cookedAt} onChangeText={setCookedAt} placeholder="2026-12-29" />
  <AppText style={styles.label}>Votre note</AppText><RatingPicker value={rating} onChange={setRating} />
  <Input label="Commentaire personnel" multiline numberOfLines={4} textAlignVertical="top" value={comment} onChangeText={setComment} placeholder="Qu’avez-vous pensé de ce plat ?" />
  {photoUri ? <Image source={{ uri: photoUri }} style={styles.photo} resizeMode="cover" /> : null}
  <View style={styles.actions}><Button title="Choisir dans la galerie" secondary onPress={() => chooseRecipePhoto('library').then(uri => { if (uri) setPhotoUri(uri); })} /><Button title="Prendre une photo" secondary onPress={() => chooseRecipePhoto('camera').then(uri => { if (uri) setPhotoUri(uri); })} /></View>
  {error ? <AppText accessibilityRole="alert" style={{ color: theme.colors.danger }}>{error}</AppText> : null}<Button title="Enregistrer dans mon carnet" onPress={save} />
 </View></AppLayout>;
}

type DetailProps = NativeStackScreenProps<JournalStackParamList, 'JournalDetail'>;
export function JournalDetailScreen({ route, navigation }: DetailProps) {
 const { theme } = useTheme();
 const userId = useAuthStore(state => state.currentUserId);
 const entry = useJournalStore(state => state.entries.find(item => item.userId === userId && item.id === route.params.entryId));
 const deleteEntry = useJournalStore(state => state.deleteEntry);
 if (!entry) return <AppLayout><View style={styles.empty}><AppText variant="title">Réalisation introuvable</AppText><AppText muted>Cette entrée n’est plus disponible.</AppText></View></AppLayout>;
 return <AppLayout><View style={styles.detail}>{entry.photoUri ? <Image source={{ uri: entry.photoUri }} style={styles.photo} resizeMode="cover" /> : null}<AppText variant="title">{entry.recipeTitle ?? entry.recipeId}</AppText><AppText muted>{dateText(entry.cookedAt)}</AppText><AppText style={[styles.stars, { color: theme.colors.accent }]}>{'★'.repeat(entry.rating)}{'☆'.repeat(5 - entry.rating)}</AppText><AppText>{entry.comment || 'Aucun commentaire.'}</AppText><Button title="Supprimer cette réalisation" secondary onPress={() => { deleteEntry(entry.userId, entry.id); navigation.goBack(); }} /></View></AppLayout>;
}
const styles = StyleSheet.create({ top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }, add: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }, addText: { fontSize: 26 }, empty: { flex: 1, minHeight: 300, justifyContent: 'center', alignItems: 'center', gap: 10 }, emoji: { fontSize: 46 }, emptyTitle: { fontSize: 20, fontWeight: '800' }, card: { borderRadius: 18, borderWidth: 1, padding: 10, flexDirection: 'row', gap: 12, marginBottom: 12 }, thumbnail: { width: 78, height: 78, borderRadius: 13 }, photoFallback: { alignItems: 'center', justifyContent: 'center' }, photoEmoji: { fontSize: 30 }, cardInfo: { flex: 1, justifyContent: 'center', gap: 4 }, cardTitle: { fontSize: 16, fontWeight: '800' }, stars: { fontSize: 18, letterSpacing: 1 }, form: { gap: 14, paddingBottom: 30 }, label: { fontWeight: '800', marginTop: 8 }, recipeChoice: { borderWidth: 1, borderRadius: 12, padding: 12 }, ratingRow: { flexDirection: 'row', gap: 12 }, star: { fontSize: 34 }, photo: { height: 220, borderRadius: 18 }, actions: { gap: 9 }, detail: { gap: 12, paddingBottom: 24 }, });

