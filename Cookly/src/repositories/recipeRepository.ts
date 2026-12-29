import rawRecipes from '@/domains/recipes/recipes.json';
import type { Category, Recipe } from '@/types/domain';
import { isRecipeCatalog } from '@/utils/guards';

export class RecipeNotFoundError extends Error {
  readonly recipeId: string;
  constructor(recipeId: string) {
    super(`Aucune recette ne correspond à l’identifiant « ${recipeId} ».`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
  }
}

export class RecipeCatalogError extends Error {
  constructor(message = 'Le catalogue de recettes local est invalide.') {
    super(message);
    this.name = 'RecipeCatalogError';
  }
}

export class SimulatedRepositoryError extends Error {
  constructor() {
    super('Erreur simulée du repository. Réessayez la requête.');
    this.name = 'SimulatedRepositoryError';
  }
}

let simulateErrors = false;
let requestCount = 0;

export function setRecipeErrorSimulation(enabled: boolean): void {
  simulateErrors = enabled;
  requestCount = 0;
}

function getCatalog(): Recipe[] {
  const value: unknown = rawRecipes;
  if (!isRecipeCatalog(value)) throw new RecipeCatalogError();
  return value;
}

function delay(): Promise<void> {
  const duration = 300 + Math.floor(Math.random() * 501);
  return new Promise(resolve => setTimeout(resolve, duration));
}

async function run<T>(operation: () => T): Promise<T> {
  await delay();
  if (simulateErrors) {
    requestCount += 1;
    if (requestCount % 3 === 0) throw new SimulatedRepositoryError();
  }
  return operation();
}

export const recipeRepository = {
  getAll(): Promise<Recipe[]> {
    return run(() => getCatalog());
  },
  getById(id: string): Promise<Recipe> {
    return run(() => {
      const recipe = getCatalog().find(item => item.id === id);
      if (!recipe) throw new RecipeNotFoundError(id);
      return recipe;
    });
  },
  getByCategory(category: Category): Promise<Recipe[]> {
    return run(() => getCatalog().filter(recipe => recipe.category === category));
  },
  search(text: string): Promise<Recipe[]> {
    const query = text.trim().toLocaleLowerCase('fr');
    return run(() => {
      if (!query) return getCatalog();
      return getCatalog().filter(recipe =>
        recipe.title.toLocaleLowerCase('fr').includes(query) ||
        recipe.ingredients.some(ingredient => ingredient.name.toLocaleLowerCase('fr').includes(query)),
      );
    });
  },
  getRandom(): Promise<Recipe> {
    return run(() => {
      const recipes = getCatalog();
      const index = Math.floor(Math.random() * recipes.length);
      const recipe = recipes[index];
      if (!recipe) throw new RecipeCatalogError('Le catalogue est vide.');
      return recipe;
    });
  },
};

