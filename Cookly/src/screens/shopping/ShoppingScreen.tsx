import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { Button } from '@/components/atoms/Button';
import { SectionHeading } from '@/components/molecules/SectionHeading';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAuthStore } from '@/domains/auth/useAuthStore';
import { useShoppingStore } from '@/domains/shopping/useShoppingStore';
import { useTheme } from '@/theme/ThemeContext';

export function ShoppingScreen() {
 const { theme } = useTheme();
 const userId = useAuthStore(state => state.currentUserId);
 const allItems = useShoppingStore(state => state.items);
 const toggleItem = useShoppingStore(state => state.toggleItem);
 const removeChecked = useShoppingStore(state => state.removeChecked);
 const clearUserList = useShoppingStore(state => state.clearUserList);
 const items = allItems.filter(item => item.userId === userId);
 const checkedCount = items.filter(item => item.checked).length;
 if (!userId) return null;
 return <AppLayout><SectionHeading title="Liste de courses" subtitle={`${checkedCount} / ${items.length} articles achetés`} />
  {items.length === 0 ? <View style={styles.empty}><AppText style={styles.emoji}>🧺</AppText><AppText style={styles.emptyTitle}>Votre liste est vide</AppText><AppText muted>Ajoutez les ingrédients d’une recette pour préparer vos courses.</AppText></View> : <>
   {[...new Set(items.map(item => item.recipeId))].map(recipeId => {
    const group = items.filter(item => item.recipeId === recipeId);
    const first = group[0];
    if (!first) return null;
    return <View key={recipeId} style={styles.group}><AppText style={styles.recipeTitle}>{first.recipeTitle}</AppText>{group.map(item => <Pressable key={item.id} onPress={() => toggleItem(userId, item.id)} style={[styles.row, { borderBottomColor: theme.colors.border }]}><View style={[styles.checkbox, { borderColor: item.checked ? theme.colors.accent : theme.colors.border, backgroundColor: item.checked ? theme.colors.accent : theme.colors.surface }]}>{item.checked ? <AppText style={{ color: theme.colors.surface }}>✓</AppText> : null}</View><AppText style={[styles.ingredient, item.checked && styles.checked]}>{item.ingredient.name}</AppText><AppText muted>{item.ingredient.quantity} {item.ingredient.unit}</AppText></Pressable>)}</View>;
   })}
   <View style={styles.actions}><Button title="Supprimer les articles cochés" secondary onPress={() => removeChecked(userId)} disabled={checkedCount === 0} /><Button title="Vider la liste" secondary onPress={() => clearUserList(userId)} /></View>
  </>}
 </AppLayout>;
}
const styles = StyleSheet.create({ empty: { flex: 1, minHeight: 300, alignItems: 'center', justifyContent: 'center', gap: 10 }, emoji: { fontSize: 46 }, emptyTitle: { fontSize: 20, fontWeight: '800' }, group: { marginBottom: 22 }, recipeTitle: { fontWeight: '800', fontSize: 17, marginBottom: 8 }, row: { minHeight: 48, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', gap: 10 }, checkbox: { width: 22, height: 22, borderWidth: 1.5, borderRadius: 7, alignItems: 'center', justifyContent: 'center' }, ingredient: { flex: 1 }, checked: { textDecorationLine: 'line-through', opacity: 0.6 }, actions: { gap: 10, marginTop: 18, marginBottom: 18 }, });
