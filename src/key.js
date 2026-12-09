export const API_KEY = 'YOUR_SPOONACULAR_API_KEY';

export const EDAMAM_APP_ID = process.env.EXPO_PUBLIC_EDAMAM_APP_ID || '';
export const EDAMAM_APP_KEY = process.env.EXPO_PUBLIC_EDAMAM_APP_KEY || '';

export const API_BASE_URL = 'https://api.spoonacular.com';

export const THEMEALDB_BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

export const RECIPE_ENDPOINTS = {
  search: '/recipes/complexSearch',
  byId: '/recipes',
  autocomplete: '/recipes/autocomplete',
  random: '/recipes/random',
};

export const DEFAULT_PARAMS = {
  number: 20,
  addRecipeInformation: true,
  fillIngredients: true,
  instructionsRequired: true,
};