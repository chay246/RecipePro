import axios from 'axios';
import {
  API_KEY,
  API_BASE_URL,
  RECIPE_ENDPOINTS,
  DEFAULT_PARAMS,
  EDAMAM_APP_ID,
  EDAMAM_APP_KEY,
  THEMEALDB_BASE_URL,
} from './key';
import {
  findIndianRecipes,
  getIndianRecipesForMealType,
  indianHealthyRecipes,
} from './indianRecipes';

const EDAMAM_RECIPE_URL = 'https://api.edamam.com/api/recipes/v2';
const indianMealCache = new Map();
const healthRecipeCache = new Map();

export function isEdamamConfigured() {
  return Boolean(EDAMAM_APP_ID && EDAMAM_APP_KEY);
}

function normalizeEdamamRecipe(hit, region = 'Indian') {
  const recipe = hit?.recipe;
  if (!recipe?.label || !recipe?.uri || !recipe?.image) return null;

  const normalized = {
    idMeal: `edamam-${encodeURIComponent(recipe.uri)}`,
    isEdamam: true,
    strMeal: recipe.label,
    strMealThumb: recipe.image,
    strCategory: recipe.dishType?.[0] || recipe.mealType?.[0] || 'Recipe',
    strArea: recipe.cuisineType?.[0] || region,
    cuisineType: recipe.cuisineType || [],
    dishType: recipe.dishType || [],
    healthLabels: recipe.healthLabels || [],
    dietLabels: recipe.dietLabels || [],
    strTags: [...(recipe.healthLabels || []), ...(recipe.dietLabels || [])].join(', '),
    strInstructions: `Full cooking instructions are available from ${recipe.source || 'the recipe source'}.`,
    sourceUrl: recipe.url,
    recipeSource: recipe.source,
    calories: recipe.calories,
    totalWeight: recipe.totalWeight,
  };

  (recipe.ingredientLines || []).slice(0, 20).forEach((line, index) => {
    normalized[`strIngredient${index + 1}`] = line;
    normalized[`strMeasure${index + 1}`] = '';
  });

  return normalized;
}

async function requestEdamamRecipePage(options = {}, nextPageUrl) {
  if (!isEdamamConfigured()) {
    throw new Error('Edamam credentials are not configured.');
  }

  let url = nextPageUrl;
  if (url) {
    const requestedUrl = new URL(url);
    const endpointUrl = new URL(EDAMAM_RECIPE_URL);
    if (requestedUrl.origin !== endpointUrl.origin || requestedUrl.pathname !== endpointUrl.pathname) {
      throw new Error('Edamam returned an invalid pagination URL.');
    }
  } else {
    const {
      query,
      cuisineType,
      health = [],
      diet = [],
      mealType,
      dishType,
      limit = 100,
    } = options;
    const params = new URLSearchParams({
      type: 'public',
      app_id: EDAMAM_APP_ID,
      app_key: EDAMAM_APP_KEY,
      q: query || 'Indian',
      from: '0',
      to: String(limit),
    });

    if (cuisineType) params.append('cuisineType', cuisineType);
    if (mealType) params.append('mealType', mealType);
    if (dishType) params.append('dishType', dishType);
    health.forEach((label) => params.append('health', label));
    diet.forEach((label) => params.append('diet', label));
    url = `${EDAMAM_RECIPE_URL}?${params.toString()}`;
  }

  const { data } = await axios.get(url, {
    timeout: 15000,
  });
  const fallbackArea = options.cuisineType || 'International';

  return {
    recipes: (data?.hits || [])
      .map((hit) => normalizeEdamamRecipe(hit, fallbackArea))
      .filter(Boolean),
    nextPageUrl: data?._links?.next?.href || null,
  };
}

export async function searchEdamamRecipes(options = {}) {
  const page = await requestEdamamRecipePage(options);
  return page.recipes;
}

function formatFilterValue(value) {
  return value
    .split(/[\s-]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export async function searchRecipesWithFilters(
  query = '',
  filters = {},
  mealType = '',
  nextPageUrl,
) {
  const typedQuery = query.trim();
  const selectedFilters = {
    dishType: [],
    cuisine: [],
    health: [],
    diet: [],
    ...filters,
  };
  const localCandidates = getIndianRecipesForMealType(mealType || 'all');
  const localMatchIds = typedQuery
    ? new Set(findIndianRecipes(typedQuery).map((recipe) => recipe.idMeal))
    : null;
  const localMatches = localCandidates.filter((recipe) => (
    !localMatchIds || localMatchIds.has(recipe.idMeal)
  ));
  const hasFilters = Object.values(selectedFilters).some((values) => values.length > 0);

  if (
    !isEdamamConfigured()
    || (!typedQuery && !hasFilters && !mealType)
    || (typedQuery.length < 3 && !hasFilters && !mealType)
  ) {
    return { recipes: localMatches, nextPageUrl: null };
  }

  const supportedHealth = new Set([
    'alcohol-free',
    'celery-free',
    'crustacean-free',
    'dairy-free',
    'egg-free',
    'fish-free',
    'fodmap-free',
    'gluten-free',
    'kidney-friendly',
    'kosher',
    'low-potassium',
    'lupine-free',
    'mollusk-free',
    'mustard-free',
    'no-oil-added',
    'peanut-free',
    'pescatarian',
    'pork-free',
    'red-meat-free',
    'sesame-free',
    'shellfish-free',
    'soy-free',
    'sulfite-free',
    'tree-nut-free',
    'wheat-free',
    'vegetarian',
    'vegan',
    'sugar-conscious',
    'paleo',
    'whole30',
  ]);
  const supportedDiet = new Set([
    'low-carb',
    'low-fat',
    'low-sodium',
    'high-protein',
    'high-fiber',
    'balanced',
    'low-sugar',
    'moderate-carb',
  ]);
  const hasMultipleHealthOptions = selectedFilters.health.length > 1;
  const hasMultipleDietOptions = selectedFilters.diet.length > 1;
  const healthFilters = hasMultipleHealthOptions ? [] : selectedFilters.health;
  const dietFilters = hasMultipleDietOptions ? [] : selectedFilters.diet;
  const healthValues = [];
  const dietValues = [];
  const addApiFilter = (value) => {
    const normalized = value.replace(/\s+/g, '-');
    if (normalized === 'ketogenic') healthValues.push('keto-friendly');
    else if (normalized === 'low-fodmap') healthValues.push('fodmap-free');
    else if (supportedHealth.has(normalized)) healthValues.push(normalized);
    else if (supportedDiet.has(normalized)) dietValues.push(normalized);
  };
  healthFilters.forEach(addApiFilter);
  dietFilters.forEach(addApiFilter);

  return requestEdamamRecipePage({
    query: typedQuery || 'food',
    cuisineType: selectedFilters.cuisine.length === 1
      ? formatFilterValue(selectedFilters.cuisine[0])
      : undefined,
    dishType: selectedFilters.dishType.length === 1
      ? formatFilterValue(selectedFilters.dishType[0])
      : undefined,
    health: [...new Set(healthValues)],
    diet: [...new Set(dietValues)],
    mealType: mealType && mealType !== 'all'
      ? formatFilterValue(mealType)
      : undefined,
  }, nextPageUrl);
}

function buildQuery(params) {
  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => {
      const encodedValue = Array.isArray(value) ? value.join(',') : value;
      return `${encodeURIComponent(key)}=${encodeURIComponent(encodedValue)}`;
    })
    .join('&');
  return query ? `?${query}` : '';
}

async function request(endpoint, params = {}) {
  const query = buildQuery({ apiKey: API_KEY, ...params });
  const url = `${API_BASE_URL}${endpoint}${query}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || `Recipe API error (${response.status})`);
  }

  return data;
}

export async function searchRecipes({
  query = '',
  dishType = '',
  health = [],
  cuisine = '',
  diet = '',
  mealType = '',
  maxReadyTime,
  sort = 'popularity',
  number = DEFAULT_PARAMS.number,
  offset = 0,
} = {}) {
  const params = {
    ...DEFAULT_PARAMS,
    query: query || undefined,
    type: dishType || undefined,
    diet: diet || undefined,
    cuisine: cuisine || undefined,
    mealType: mealType || undefined,
    intolerances: health.length ? health : undefined,
    maxReadyTime: maxReadyTime || undefined,
    sort: sort || undefined,
    number,
    offset,
  };

  return request(RECIPE_ENDPOINTS.search, params);
}

export async function getRecipeById(id) {
  return request(`${RECIPE_ENDPOINTS.byId}/${id}`, {
    addRecipeInformation: true,
  });
}

export async function autocompleteRecipes(query, number = 10) {
  return request(RECIPE_ENDPOINTS.autocomplete, { query, number });
}

export async function getRandomRecipes(number = 10) {
  return request(RECIPE_ENDPOINTS.random, { number });
}

export async function getTrendingRecipes(searchTerm = 'ice') {
  const { data } = await axios.get(`${THEMEALDB_BASE_URL}/search.php`, {
    params: { s: searchTerm },
    timeout: 10000,
  });

  return Array.isArray(data?.meals) ? data.meals : [];
}

export async function searchMeals(query = '') {
  const { data } = await axios.get(`${THEMEALDB_BASE_URL}/search.php`, {
    params: { s: query },
    timeout: 10000,
  });

  return Array.isArray(data?.meals) ? data.meals : [];
}

export async function getMealById(id) {
  if (!id) return null;

  const { data } = await axios.get(`${THEMEALDB_BASE_URL}/lookup.php`, {
    params: { i: id },
    timeout: 10000,
  });

  return Array.isArray(data?.meals) ? data.meals[0] || null : null;
}

export async function getMealsByCategory(category) {
  if (!category) return [];

  const { data } = await axios.get(`${THEMEALDB_BASE_URL}/filter.php`, {
    params: { c: category },
    timeout: 10000,
  });

  return Array.isArray(data?.meals) ? data.meals : [];
}

async function getEdamamIndianMealsForFilter(filterId) {
  if (!isEdamamConfigured()) return [];
  if (indianMealCache.has(filterId)) return indianMealCache.get(filterId);

  const searchTermsByFilter = {
    all: ['dal', 'rice', 'dosa', 'paneer', 'chicken', 'kheer'],
    breakfast: ['paratha', 'dosa', 'idli', 'chilla', 'poha'],
    lunch: ['dal', 'rice', 'chole', 'rajma', 'paneer'],
    dinner: ['biryani', 'roti', 'dal', 'paneer', 'vegetable'],
    brunch: ['paratha', 'dosa', 'idli', 'chilla'],
    snack: ['vada', 'pakora', 'samosa', 'chilla'],
    teatime: ['vada', 'pakora', 'samosa', 'chilla'],
    dessert: ['kheer', 'halwa', 'gulab jamun'],
  };
  const mealTypesByFilter = {
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    dinner: 'Dinner',
    brunch: 'Brunch',
    snack: 'Snack',
    teatime: 'Teatime',
  };
  const searchTerms = searchTermsByFilter[filterId] || searchTermsByFilter.all;
  const resultSets = await Promise.all(
    searchTerms.map((term) => searchEdamamRecipes({
      query: term,
      cuisineType: 'Indian',
      mealType: mealTypesByFilter[filterId],
      limit: 100,
    })),
  );
  const recipesById = new Map();
  resultSets.flat().forEach((recipe) => recipesById.set(recipe.idMeal, recipe));
  const recipes = [...recipesById.values()];

  indianMealCache.set(filterId, recipes);
  return recipes;
}

export async function getMealsForFilter(filterId) {
  const categoriesByFilter = {
    all: ['Chicken', 'Seafood', 'Vegetarian', 'Dessert'],
    lunch: ['Seafood', 'Chicken', 'Vegetarian'],
    dinner: ['Beef', 'Chicken', 'Lamb', 'Seafood'],
    brunch: ['Vegetarian', 'Dessert', 'Side'],
    snack: ['Side', 'Starter', 'Dessert'],
    teatime: ['Dessert', 'Side', 'Starter'],
    dessert: ['Dessert'],
  };
  const searchTermsByFilter = {
    breakfast: ['egg', 'pancake', 'omelette'],
  };

  const categories = categoriesByFilter[filterId];
  const searchTerms = searchTermsByFilter[filterId];
  const [apiResults, edamamIndianMeals] = await Promise.all([
    Promise.all([
      ...(categories || []).map((category) => getMealsByCategory(category)),
      ...(searchTerms || []).map((term) => searchMeals(term)),
    ]),
    getEdamamIndianMealsForFilter(filterId),
  ]);
  const mealsById = new Map(
    getIndianRecipesForMealType(filterId).map((recipe) => [recipe.idMeal, recipe]),
  );

  [...apiResults.flat(), ...edamamIndianMeals].forEach((meal) => {
    if (meal?.idMeal && meal?.strMealThumb) mealsById.set(meal.idMeal, meal);
  });

  return [...mealsById.values()];
}

export async function getHealthSuggestions(condition = 'none', diet = 'any') {
  if (isEdamamConfigured()) {
    const healthLabels = {
      diabetes: 'sugar-conscious',
      highBloodPressure: 'low-sodium',
      heartHealth: 'DASH',
      glutenFree: 'gluten-free',
      dairyFree: 'dairy-free',
    };
    const selectedHealth = (Array.isArray(condition) ? condition : [condition])
      .map((selected) => healthLabels[selected])
      .filter(Boolean);

    if (diet === 'vegetarian' || diet === 'vegan') selectedHealth.push(diet);

    const cacheKey = `${diet}:${selectedHealth.slice().sort().join(',')}`;
    if (healthRecipeCache.has(cacheKey)) return healthRecipeCache.get(cacheKey);

    const searchTermsByDiet = {
      indian: ['dal', 'rice', 'lentil', 'chickpea', 'vegetable', 'paneer'],
      vegan: ['vegetable', 'lentil', 'tofu', 'salad'],
      vegetarian: ['vegetable', 'lentil', 'egg', 'cheese'],
      any: ['chicken', 'vegetable', 'salad', 'fish'],
    };
    const searchTerms = searchTermsByDiet[diet] || searchTermsByDiet.any;
    const resultSets = await Promise.all(
      searchTerms.map((term) => searchEdamamRecipes({
        query: term,
        cuisineType: diet === 'indian' ? 'Indian' : undefined,
        health: selectedHealth,
        limit: 100,
      })),
    );
    const recipesById = new Map();
    resultSets.flat().forEach((recipe) => recipesById.set(recipe.idMeal, recipe));
    const recipes = [...recipesById.values()];
    healthRecipeCache.set(cacheKey, recipes);
    return recipes;
  }

  const categories = diet === 'indian'
    ? []
    : diet === 'vegan'
    ? ['Vegan']
    : diet === 'vegetarian'
      ? ['Vegetarian']
      : ['Seafood', 'Vegetarian', 'Chicken'];
  const categoryResults = diet === 'indian'
    ? []
    : await Promise.all(categories.map((category) => getMealsByCategory(category)));
  const mealsById = new Map();
  categoryResults.forEach((meals) => {
    meals.forEach((meal) => {
      if (meal?.idMeal && meal?.strMealThumb) mealsById.set(meal.idMeal, meal);
    });
  });

  if (diet === 'indian') {
    indianHealthyRecipes.forEach((recipe) => mealsById.set(recipe.idMeal, recipe));
  }

  if (diet === 'indian') {
    return filterHealthRecipes([...mealsById.values()], condition, diet);
  }

  const candidates = [...mealsById.values()].slice(0, 15);
  const detailResults = await Promise.allSettled(
    candidates.map((meal) => getMealById(meal.idMeal)),
  );
  const recipes = detailResults
    .filter((result) => result.status === 'fulfilled' && result.value)
    .map((result) => result.value);

  if (!recipes.length && detailResults.some((result) => result.status === 'rejected')) {
    throw new Error('Unable to load recipe details for health suggestions.');
  }

  return filterHealthRecipes(recipes, condition, diet);
}

function filterHealthRecipes(recipes, condition, diet) {
  const conditionExclusions = {
    diabetes: ['sugar', 'honey', 'syrup', 'molasses', 'jam', 'sweetened'],
    highBloodPressure: ['salt', 'soy sauce', 'stock cube', 'bouillon', 'bacon', 'ham'],
    heartHealth: ['butter', 'cream', 'ghee', 'paneer', 'lard', 'bacon', 'sausage'],
    glutenFree: ['wheat', 'flour', 'bread', 'pasta', 'barley', 'semolina'],
    dairyFree: ['milk', 'cheese', 'butter', 'cream', 'yogurt', 'paneer'],
  };
  const meatIngredients = ['beef', 'chicken', 'pork', 'lamb', 'fish', 'salmon', 'tuna', 'shrimp', 'prawn', 'bacon', 'ham'];
  const animalProducts = [...meatIngredients, 'egg', 'milk', 'cheese', 'butter', 'cream', 'yogurt', 'honey'];
  const conditions = Array.isArray(condition)
    ? condition
    : condition && condition !== 'none'
      ? [condition]
      : [];

  return recipes.filter((recipe) => {
    const ingredients = Array.from({ length: 20 }, (_, index) => recipe[`strIngredient${index + 1}`])
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    const exclusions = conditions.flatMap((selected) => conditionExclusions[selected] || []);

    if (exclusions.some((item) => ingredients.includes(item))) return false;
    if (diet === 'vegetarian' && meatIngredients.some((item) => ingredients.includes(item))) return false;
    if (diet === 'vegan' && animalProducts.some((item) => ingredients.includes(item))) return false;
    return true;
  }).slice(0, 12);
}
