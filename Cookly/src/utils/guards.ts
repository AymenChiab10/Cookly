import type { Category, Difficulty, Ingredient, Recipe } from '@/types/domain';
import { DIFFICULTIES, RECIPE_CATEGORIES } from '@/types/domain';

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && RECIPE_CATEGORIES.some(item => item === value);
}

export function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === 'string' && DIFFICULTIES.some(item => item === value);
}

export function isIngredient(value: unknown): value is Ingredient {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.name === 'string' && item.name.trim().length > 0 &&
    typeof item.quantity === 'number' && Number.isFinite(item.quantity) && item.quantity > 0 &&
    typeof item.unit === 'string' && item.unit.trim().length > 0;
}

export function isRecipe(value: unknown): value is Recipe {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && item.id.length > 0 &&
    typeof item.title === 'string' && item.title.trim().length > 0 &&
    isCategory(item.category) && isDifficulty(item.difficulty) &&
    typeof item.durationMin === 'number' && Number.isFinite(item.durationMin) && item.durationMin > 0 &&
    typeof item.servings === 'number' && Number.isFinite(item.servings) && item.servings > 0 &&
    Array.isArray(item.ingredients) && item.ingredients.length > 0 && item.ingredients.every(isIngredient) &&
    Array.isArray(item.steps) && item.steps.length > 0 && item.steps.every(step => typeof step === 'string' && step.trim().length > 0) &&
    (item.description === undefined || typeof item.description === 'string') &&
    (item.image === undefined || typeof item.image === 'string');
}

export function isRecipeCatalog(value: unknown): value is Recipe[] {
  if (!Array.isArray(value) || !value.every(isRecipe)) return false;
  const ids = new Set(value.map(recipe => recipe.id));
  const categories = new Set(value.map(recipe => recipe.category));
  return ids.size === value.length && value.length >= 20 && categories.size >= 5;
}
