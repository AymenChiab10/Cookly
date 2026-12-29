import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { zustandStorage } from '@/store/storage';

type FavoritesState = {
  byUser: Record<string, string[]>;
  toggleFavorite: (userId: string, recipeId: string) => void;
  isFavorite: (userId: string, recipeId: string) => boolean;
  getFavoriteIds: (userId: string) => string[];
};
export const EMPTY_FAVORITES: readonly string[] = [];
export const useFavoritesStore = create<FavoritesState>()(persist((set, get) => ({
  byUser: {},
  toggleFavorite: (userId, recipeId) => set(state => {
    const current = state.byUser[userId] ?? [];
    const next = current.includes(recipeId) ? current.filter(id => id !== recipeId) : [...current, recipeId];
    return { byUser: { ...state.byUser, [userId]: next } };
  }),
  isFavorite: (userId, recipeId) => (get().byUser[userId] ?? []).includes(recipeId),
  getFavoriteIds: userId => get().byUser[userId] ?? [],
}), { name: 'cookly.favorites.v1', storage: zustandStorage }));

