import { create } from 'zustand';
import type { Category, Recipe } from '@/types/domain';
import { recipeRepository, setRecipeErrorSimulation } from '@/repositories/recipeRepository';

type LoadStatus = 'idle' | 'loading' | 'success' | 'error';
type RecipesState = {
  recipes: Recipe[];
  selectedRecipe: Recipe | null;
  status: LoadStatus;
  error: string | null;
  errorSimulationEnabled: boolean;
  loadAll: () => Promise<void>;
  loadById: (id: string) => Promise<Recipe | null>;
  loadByCategory: (category: Category) => Promise<Recipe[]>;
  search: (text: string) => Promise<Recipe[]>;
  loadRandom: () => Promise<Recipe | null>;
  retry: () => Promise<void>;
  setErrorSimulation: (enabled: boolean) => void;
};

export const useRecipesStore = create<RecipesState>((set, get) => ({
  recipes: [],
  selectedRecipe: null,
  status: 'idle',
  error: null,
  errorSimulationEnabled: false,
  loadAll: async () => {
    set({ status: 'loading', error: null });
    try {
      const recipes = await recipeRepository.getAll();
      set({ recipes, status: 'success', error: null });
    } catch (error) {
      set({ status: 'error', error: error instanceof Error ? error.message : 'Chargement des recettes impossible.' });
    }
  },
  loadById: async id => {
    set({ status: 'loading', error: null });
    try {
      const recipe = await recipeRepository.getById(id);
      set({ selectedRecipe: recipe, status: 'success', error: null });
      return recipe;
    } catch (error) {
      set({ status: 'error', error: error instanceof Error ? error.message : 'Chargement de la recette impossible.' });
      return null;
    }
  },
  loadByCategory: async category => {
    set({ status: 'loading', error: null });
    try {
      const recipes = await recipeRepository.getByCategory(category);
      set({ recipes, status: 'success', error: null });
      return recipes;
    } catch (error) {
      set({ status: 'error', error: error instanceof Error ? error.message : 'Chargement de la catégorie impossible.' });
      return [];
    }
  },
  search: async text => {
    set({ status: 'loading', error: null });
    try {
      const recipes = await recipeRepository.search(text);
      set({ recipes, status: 'success', error: null });
      return recipes;
    } catch (error) {
      set({ status: 'error', error: error instanceof Error ? error.message : 'Recherche impossible.' });
      return [];
    }
  },
  loadRandom: async () => {
    set({ status: 'loading', error: null });
    try {
      const recipe = await recipeRepository.getRandom();
      set({ selectedRecipe: recipe, status: 'success', error: null });
      return recipe;
    } catch (error) {
      set({ status: 'error', error: error instanceof Error ? error.message : 'Chargement de la recette impossible.' });
      return null;
    }
  },
  retry: async () => {
    if (get().selectedRecipe) await get().loadById(get().selectedRecipe?.id ?? '');
    else await get().loadAll();
  },
  setErrorSimulation: enabled => {
    setRecipeErrorSimulation(enabled);
    set({ errorSimulationEnabled: enabled });
  },
}));
