import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Ingredient, ShoppingItem } from '@/types/domain';
import { zustandStorage } from '@/store/storage';

type ShoppingState = {
  items: ShoppingItem[];
  addRecipeIngredients: (userId: string, recipeId: string, recipeTitle: string, ingredients: Ingredient[]) => void;
  toggleItem: (userId: string, itemId: string) => void;
  removeChecked: (userId: string) => void;
  clearUserList: (userId: string) => void;
  getUserItems: (userId: string) => ShoppingItem[];
};
export const useShoppingStore = create<ShoppingState>()(persist((set, get) => ({
  items: [],
  addRecipeIngredients: (userId, recipeId, recipeTitle, ingredients) => set(state => ({
    items: [...state.items, ...ingredients.map((ingredient, index): ShoppingItem => ({
      id: `${recipeId}-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 5)}`,
      userId, recipeId, recipeTitle, ingredient, checked: false,
    }))],
  })),
  toggleItem: (userId, itemId) => set(state => ({ items: state.items.map(item => item.userId === userId && item.id === itemId ? { ...item, checked: !item.checked } : item) })),
  removeChecked: userId => set(state => ({ items: state.items.filter(item => item.userId !== userId || !item.checked) })),
  clearUserList: userId => set(state => ({ items: state.items.filter(item => item.userId !== userId) })),
  getUserItems: userId => get().items.filter(item => item.userId === userId),
}), { name: 'cookly.shopping.v1', storage: zustandStorage }));

