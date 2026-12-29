import React, { useMemo } from 'react';
import { Alert, SectionList, StyleSheet, View } from 'react-native';
import type { SectionListData } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { Button } from '@/components/atoms/Button';
import { SectionHeading } from '@/components/molecules/SectionHeading';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAuthStore } from '@/domains/auth/useAuthStore';
import { useShoppingStore } from '@/domains/shopping/useShoppingStore';
import type { ShoppingItem } from '@/types/domain';
import { useTheme } from '@/theme/ThemeContext';

type ShoppingSection = SectionListData<ShoppingItem, { title: string; recipeId: string }>;
export function ShoppingScreen() {
 const userId = useAuthStore(state => state.currentUserId);
 const allItems = useShoppingStore(state => state.items);
 const toggleItem = useShoppingStore(state => state.toggleItem);
 const removeChecked = useShoppingStore(state => state.removeChecked);
 const clearUserList = useShoppingStore(state => state.clearUserList);
 const items = useMemo(() => allItems.filter(item => item.userId === userId), [allItems, userId]);
 const progress = useMemo(() => ({
  checked: items.filter(item => item.checked).length,
  total: items.length,
 }), [items]);
 const sections = useMemo<ShoppingSection[]>(() => {
  const grouped = new Map<string, ShoppingItem[]>();
  items.forEach(item => grouped.set(item.recipeId, [...(grouped.get(item.recipeId) ?? []), item]));
  return [...grouped.entries()].map(([recipeId, data]) => ({ recipeId, title: data[0]?.recipeTitle ?? 'Recette', data }));
 }, [items]);
 if (!userId) return null;
 const clearWithConfirmation = () => Alert.alert('Vider la liste ?', 'Tous les articles de votre liste seront supprimés.', [
  { text: 'Annuler', style: 'cancel' },
  { text: 'Tout vider', style: 'destructive', onPress: () => clearUserList(userId) },
 ]);
 return <AppLayout scroll={false}><View style={styles.content}>
  <SectionHeading title="Liste de courses" subtitle={`${progress.checked} / ${progress.total} articles achetés`} />
  {progress.total === 0 ? <View style={styles.empty}><AppText style={styles.emoji}>🧺</AppText><AppText style={styles.emptyTitle}>Votre liste est vide</AppText><AppText muted>Ajoutez les ingrédients d’une recette pour préparer vos courses.</AppText></View> : <>
   <SectionList sections={sections} keyExtractor={item => item.id} stickySectionHeadersEnabled={false} contentContainerStyle={styles.list} renderSectionHeader={({ section }) => <AppText style={styles.recipeTitle}>{section.title}</AppText>} renderItem={({ item }) => <ButtonRow item={item} onToggle={() => toggleItem(userId, item.id)} />} />
   <View style={styles.actions}><Button title="Supprimer les articles cochés" secondary onPress={() => removeChecked(userId)} disabled={progress.checked === 0} /><Button title="Vider la liste" secondary onPress={clearWithConfirmation} /></View>
  </>}
 </View></AppLayout>;
}
function ButtonRow({ item, onToggle }: { item: ShoppingItem; onToggle: () => void }) {
 const { theme } = useTheme();
 return <View style={[styles.row, { borderBottomColor: theme.colors.border }]}><Button title={item.checked ? '✓' : ' '} secondary onPress={onToggle} /><AppText style={[styles.ingredient, item.checked && styles.checked]}>{item.ingredient.name}</AppText><AppText muted>{item.ingredient.quantity} {item.ingredient.unit}</AppText></View>;
}
const styles = StyleSheet.create({ content: { flex: 1, paddingBottom: 10 }, empty: { flex: 1, minHeight: 300, alignItems: 'center', justifyContent: 'center', gap: 10 }, emoji: { fontSize: 46 }, emptyTitle: { fontSize: 20, fontWeight: '800' }, list: { paddingBottom: 12 }, recipeTitle: { fontWeight: '800', fontSize: 17, marginTop: 14, marginBottom: 8 }, row: { minHeight: 54, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', gap: 10 }, ingredient: { flex: 1 }, checked: { textDecorationLine: 'line-through', opacity: 0.6 }, actions: { gap: 10, paddingVertical: 8 }, });


