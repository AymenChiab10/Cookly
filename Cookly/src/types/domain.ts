export const RECIPE_CATEGORIES = ['entree', 'plat', 'dessert', 'boisson', 'snack'] as const;
export type Category = (typeof RECIPE_CATEGORIES)[number];

export const DIFFICULTIES = ['facile', 'moyen', 'difficile'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export type Ingredient = {
  name: string;
  quantity: number;
  unit: string;
};

export type Recipe = {
  id: string;
  title: string;
  description?: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: number;
  servings: number;
  image?: string;
  ingredients: Ingredient[];
  steps: string[];
};

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
};

export type ShoppingItem = {
  id: string;
  userId: string;
  recipeId: string;
  recipeTitle: string;
  ingredient: Ingredient;
  checked: boolean;
};

export type JournalEntry = {
  id: string;
  userId: string;
  recipeId: string;
  recipeTitle: string;
  cookedAt: string;
  photoUri?: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
};
