import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Ingredient, ShoppingItem } from '@/types/domain';
import { zustandStorage } from '@/store/storage';

type ShoppingState = {
  items: ShoppingItem[];
  addRecipeIngredients: (userId: string, recipeId: string, recipeTitle: string, ingredients: Ingredient[]) => number;
  toggleItem: (userId: string, itemId: string) => void;
  removeChecked: (userId: string) => void;
  clearUserList: (userId: string) => void;
  getUserItems: (userId: string) => ShoppingItem[];
  getProgress: (userId: string) => { checked: number; total: number };
};
export const useShoppingStore = create<ShoppingState>()(persist((set, get) => ({
  items: [],
  addRecipeIngredients: (userId, recipeId, recipeTitle, ingredients) => {
    const current = get().items;
    const newIngredients = ingredients.filter(ingredient => !current.some(item =>
      item.userId === userId && item.recipeId === recipeId &&
      item.ingredient.name.trim().toLocaleLowerCase('fr') === ingredient.name.trim().toLocaleLowerCase('fr') &&
      item.ingredient.unit.trim().toLocaleLowerCase('fr') === ingredient.unit.trim().toLocaleLowerCase('fr'),
    ));
    if (newIngredients.length === 0) return 0;
    set(state => ({ items: [...state.items, ...newIngredients.map((ingredient, index): ShoppingItem => ({
      id: `${recipeId}-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 5)}`,
      userId, recipeId, recipeTitle, ingredient, checked: false,
    }))] }));
    return newIngredients.length;
  },
  toggleItem: (userId, itemId) => set(state => ({ items: state.items.map(item => item.userId === userId && item.id === itemId ? { ...item, checked: !item.checked } : item) })),
  removeChecked: userId => set(state => ({ items: state.items.filter(item => item.userId !== userId || !item.checked) })),
  clearUserList: userId => set(state => ({ items: state.items.filter(item => item.userId !== userId) })),
  getUserItems: userId => get().items.filter(item => item.userId === userId),
  getProgress: userId => {
    const items = get().items.filter(item => item.userId === userId);
    return { checked: items.filter(item => item.checked).length, total: items.length };
  },
}), { name: 'cookly.shopping.v1', storage: zustandStorage }));
