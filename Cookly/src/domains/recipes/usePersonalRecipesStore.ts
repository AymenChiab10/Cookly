import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Recipe } from '@/types/domain';
import { isRecipe } from '@/utils/guards';
import { zustandStorage } from '@/store/storage';

type RecipeDraft = Omit<Recipe, 'id'>;
export const EMPTY_PERSONAL_RECIPES: readonly Recipe[] = [];
type PersonalRecipesState = {
  byUser: Record<string, Recipe[]>;
  saveRecipe: (userId: string, draft: RecipeDraft, recipeId?: string) => string;
  deleteRecipe: (userId: string, recipeId: string) => void;
  getRecipes: (userId: string) => Recipe[];
  importRecipes: (userId: string, value: unknown) => { imported: number; skipped: number };
};
export function parseRecipeExport(value: string): Recipe[] {
  const parsed: unknown = JSON.parse(value);
  if (!Array.isArray(parsed)) throw new Error('Le fichier JSON doit contenir une liste de recettes.');
  const recipes = parsed.filter(isRecipe);
  if (recipes.length === 0) throw new Error('Aucune recette valide trouvée dans le JSON.');
  return recipes;
}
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
  importRecipes: (userId, value) => {
    if (!Array.isArray(value)) throw new Error('Le JSON doit contenir une liste de recettes.');
    const valid = value.filter(isRecipe);
    const skipped = value.length - valid.length;
    set(state => {
      const existing = state.byUser[userId] ?? [];
      const ids = new Set(existing.map(recipe => recipe.id));
      const imported = valid.map(recipe => ({ ...recipe, id: ids.has(recipe.id) ? `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` : recipe.id }));
      return { byUser: { ...state.byUser, [userId]: [...existing, ...imported] } };
    });
    return { imported: valid.length, skipped };
  },
}), { name: 'cookly.personal-recipes.v1', storage: zustandStorage }));
