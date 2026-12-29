import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Recipe } from '@/types/domain';
import { zustandStorage } from '@/store/storage';

type RecipeDraft = Omit<Recipe, 'id'>;
type PersonalRecipesState = {
  byUser: Record<string, Recipe[]>;
  saveRecipe: (userId: string, draft: RecipeDraft, recipeId?: string) => string;
  deleteRecipe: (userId: string, recipeId: string) => void;
  getRecipes: (userId: string) => Recipe[];
};
export const usePersonalRecipesStore = create<PersonalRecipesState>()(persist((set, get) => ({
  byUser: {},
  saveRecipe: (userId, draft, recipeId) => {
    const id = recipeId ?? `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    set(state => {
      const recipes = state.byUser[userId] ?? [];
      const nextRecipe: Recipe = { ...draft, id };
      const exists = recipes.some(recipe => recipe.id === id);
      return { byUser: { ...state.byUser, [userId]: exists ? recipes.map(recipe => recipe.id === id ? nextRecipe : recipe) : [...recipes, nextRecipe] } };
    });
    return id;
  },
  deleteRecipe: (userId, recipeId) => set(state => ({ byUser: { ...state.byUser, [userId]: (state.byUser[userId] ?? []).filter(recipe => recipe.id !== recipeId) } })),
  getRecipes: userId => get().byUser[userId] ?? [],
}), { name: 'cookly.personal-recipes.v1', storage: zustandStorage }));
