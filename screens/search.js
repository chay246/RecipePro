import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  cuisineFilters,
  dietFilters,
  dishFilters,
  healthFilters,
} from '../src/data';
import {
  getMealById,
  getMealsForFilter,
  isEdamamConfigured,
  searchRecipesWithFilters,
  searchMeals,
} from '../src/api';
import {
  findIndianRecipes,
  getIndianRecipesForMealType,
} from '../src/indianRecipes';

const EMPTY_FILTERS = {
  dishType: [],
  cuisine: [],
  health: [],
  diet: [],
};

const FILTER_SECTIONS = [
  { id: 'dishType', title: 'Dish Type', options: dishFilters },
  { id: 'cuisine', title: 'Cuisines', options: cuisineFilters },
  { id: 'health', title: 'Health', options: healthFilters },
  { id: 'diet', title: 'Diet', options: dietFilters },
];

function copyFilters(filters) {
  return Object.fromEntries(
    Object.entries(filters).map(([group, values]) => [group, [...values]]),
  );
}

function normalizeFilterText(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function hasAnyIngredient(ingredientText, ingredients) {
  const searchableText = ` ${ingredientText} `;
  return ingredients.some((ingredient) => {
    const term = normalizeFilterText(ingredient);
    return searchableText.includes(` ${term} `)
      || (!term.endsWith('s') && searchableText.includes(` ${term}s `));
  });
}

function matchesFilterValue(values, searchValue) {
  return values.some((value) => normalizeFilterText(value) === searchValue);
}

function recipeMatchesFilter(recipe, group, value) {
  const searchValue = normalizeFilterText(value);
  const ingredients = Array.from({ length: 20 }, (_, index) => (
    recipe[`strIngredient${index + 1}`] || ''
  )).filter(Boolean);
  const labels = group === 'health'
    ? recipe.healthLabels || []
    : group === 'diet'
      ? recipe.dietLabels || []
      : [];
  const labelAliases = {
    ketogenic: ['ketogenic', 'keto-friendly'],
    'low fodmap': ['low-fodmap', 'fodmap-free'],
  };
  const matchingLabels = labelAliases[searchValue] || [searchValue];
  const ingredientText = normalizeFilterText(ingredients.join(' '));
  const areas = [
    recipe.strArea,
    ...(recipe.cuisineType || []),
  ].filter(Boolean).map(normalizeFilterText);
  const dishes = [
    recipe.strCategory,
    ...(recipe.dishType || []),
  ].filter(Boolean);

  if (group === 'cuisine') {
    return areas.some((area) => (
      area === searchValue
      || (searchValue === 'indian' && area.endsWith(' indian'))
    ));
  }
  if (group === 'dishType') {
    const dishAliases = {
      'main course': ['main course', 'beef', 'chicken', 'lamb', 'miscellaneous', 'pasta', 'pork', 'seafood', 'vegetarian'],
      appetizer: ['appetizer', 'starter'],
      starter: ['starter', 'appetizer'],
      'side dish': ['side dish', 'side'],
      dessert: ['dessert', 'desserts'],
      salad: ['salad', 'salads'],
      cereals: ['cereal', 'cereals'],
      soup: ['soup', 'soups'],
      snack: ['snack', 'snacks'],
      pancake: ['pancake', 'pancakes'],
      sandwiches: ['sandwich', 'sandwiches'],
      fingerfood: ['fingerfood', 'finger food'],
      'condiments and sauces': ['condiments and sauces', 'condiment', 'condiments', 'sauce', 'sauces'],
      sauce: ['sauce', 'sauces'],
      'biscuits and cookies': ['biscuits and cookies', 'biscuit', 'biscuits', 'cookie', 'cookies'],
      'alcohol cocktail': ['alcohol cocktail', 'cocktail'],
      beverage: ['beverage', 'beverages'],
      drink: ['drink', 'drinks'],
    };
    const matchingDishes = dishAliases[searchValue] || [searchValue];
    if (dishes.some((dish) => matchesFilterValue(matchingDishes, normalizeFilterText(dish)))) {
      return true;
    }
    return false;
  }
  if (labels.some((label) => matchesFilterValue(matchingLabels, label))) return true;

  const meatIngredients = [
    'beef', 'chicken', 'pork', 'lamb', 'fish', 'salmon', 'tuna', 'shrimp',
    'prawn', 'bacon', 'ham', 'sausage', 'mutton', 'turkey', 'duck',
  ];
  const landMeatIngredients = [
    'beef', 'chicken', 'pork', 'lamb', 'bacon', 'ham', 'sausage',
    'mutton', 'turkey', 'duck',
  ];
  const animalIngredients = [
    ...meatIngredients, 'egg', 'milk', 'cheese', 'butter', 'cream',
    'yogurt', 'paneer', 'honey', 'ghee', 'whey',
  ];
  if (!ingredients.length) return false;

  if (searchValue === 'vegetarian') {
    return !hasAnyIngredient(ingredientText, meatIngredients);
  }
  if (searchValue === 'vegan') {
    return !hasAnyIngredient(ingredientText, animalIngredients);
  }
  if (searchValue === 'pescatarian') {
    return !hasAnyIngredient(ingredientText, landMeatIngredients);
  }
  if (searchValue === 'gluten free') {
    return !hasAnyIngredient(ingredientText, [
      'wheat', 'flour', 'bread', 'pasta', 'barley', 'semolina', 'rye', 'couscous',
    ]);
  }
  if (searchValue === 'wheat free') {
    return !hasAnyIngredient(ingredientText, ['wheat', 'wheat flour', 'semolina']);
  }
  if (searchValue === 'dairy free') {
    return !hasAnyIngredient(ingredientText, [
      'milk', 'cheese', 'butter', 'cream', 'yogurt', 'paneer', 'ghee', 'whey',
    ]);
  }
  const ingredientExclusions = {
    'egg free': ['egg', 'eggs', 'mayonnaise'],
    'fish free': ['fish', 'salmon', 'tuna', 'anchovy'],
    'pork free': ['pork', 'bacon', 'ham', 'sausage'],
    'red meat free': ['beef', 'lamb', 'mutton', 'pork'],
    'peanut free': ['peanut'],
    'tree nut free': ['almond', 'cashew', 'walnut', 'pecan', 'pistachio', 'hazelnut'],
    'soy free': ['soy', 'soya', 'tofu'],
    'sesame free': ['sesame', 'tahini'],
    'alcohol free': ['wine', 'beer', 'rum', 'vodka', 'whiskey', 'brandy', 'liqueur'],
    'no oil added': ['oil', 'ghee', 'butter'],
    'celery free': ['celery'],
    'mustard free': ['mustard'],
    'lupine free': ['lupine'],
    'shellfish free': ['shrimp', 'prawn', 'crab', 'lobster', 'mussel', 'oyster', 'clam'],
    'crustacean free': ['shrimp', 'prawn', 'crab', 'lobster'],
    'mollusk free': ['mussel', 'oyster', 'clam', 'squid', 'octopus'],
  };
  if (ingredientExclusions[searchValue]) {
    return !hasAnyIngredient(ingredientText, ingredientExclusions[searchValue]);
  }

  const proteinSources = [
    'chicken', 'beef', 'lamb', 'fish', 'egg', 'paneer', 'tofu', 'lentil',
    'dal', 'chickpea', 'bean', 'yogurt', 'shrimp', 'prawn',
  ];
  const fiberSources = [
    'lentil', 'dal', 'chickpea', 'bean', 'oat', 'whole grain', 'brown rice',
    'spinach', 'broccoli', 'carrot', 'pea',
  ];
  const starchyIngredients = [
    'rice', 'wheat', 'flour', 'bread', 'pasta', 'noodle', 'potato', 'corn',
    'oat', 'barley', 'semolina', 'sugar', 'honey', 'syrup', 'lentil', 'bean',
    'chickpea',
  ];
  const addedFatIngredients = ['oil', 'butter', 'ghee', 'cream', 'lard'];
  const highSodiumIngredients = [
    'salt', 'soy sauce', 'fish sauce', 'stock cube', 'bouillon', 'pickle',
    'bacon', 'ham', 'sausage',
  ];
  const addedSugarIngredients = ['sugar', 'honey', 'syrup', 'molasses', 'treacle'];
  const hasProteinSource = hasAnyIngredient(ingredientText, proteinSources);
  const hasFiberSource = hasAnyIngredient(ingredientText, fiberSources);

  if (searchValue === 'high protein') return hasProteinSource;
  if (searchValue === 'high fiber') return hasFiberSource;
  if (searchValue === 'low carb' || searchValue === 'ketogenic') {
    return !hasAnyIngredient(ingredientText, starchyIngredients);
  }
  if (searchValue === 'low fat') {
    return !hasAnyIngredient(ingredientText, addedFatIngredients);
  }
  if (searchValue === 'low sodium') {
    return !hasAnyIngredient(ingredientText, highSodiumIngredients);
  }
  if (searchValue === 'low sugar' || searchValue === 'sugar conscious') {
    return !hasAnyIngredient(ingredientText, addedSugarIngredients);
  }
  if (searchValue === 'moderate carb') {
    return hasAnyIngredient(ingredientText, ['rice', 'wheat', 'oat', 'potato'])
      && !hasAnyIngredient(ingredientText, addedSugarIngredients);
  }
  if (searchValue === 'balanced') {
    return hasProteinSource
      && hasFiberSource
      && hasAnyIngredient(ingredientText, ['rice', 'wheat', 'oat', 'potato']);
  }
  if (searchValue === 'paleo' || searchValue === 'whole30') {
    return !hasAnyIngredient(ingredientText, [
      'wheat', 'rice', 'oat', 'barley', 'corn', 'lentil', 'bean', 'chickpea',
      'milk', 'cheese', 'yogurt', 'sugar', 'honey', 'syrup',
    ]);
  }

  return false;
}

function recipeMatchesFilters(recipe, filters) {
  return FILTER_SECTIONS.every(({ id }) => (
    filters[id].length === 0
    || filters[id].some((value) => recipeMatchesFilter(recipe, id, value))
  ));
}

function isRenderableRecipe(recipe) {
  return Boolean(
    recipe
    && typeof recipe === 'object'
    && recipe.idMeal
    && typeof recipe.strMeal === 'string'
    && typeof recipe.strMealThumb === 'string',
  );
}

function uniqueRecipes(recipes) {
  const recipesById = new Map();
  recipes.filter(isRenderableRecipe).forEach((recipe) => {
    recipesById.set(String(recipe.idMeal), recipe);
  });
  return [...recipesById.values()];
}

async function loadRecipeDetailsForFilters(recipes, detailsCache) {
  const unique = uniqueRecipes(recipes);
  const incompleteRecipes = unique.filter((recipe) => (
    !recipe.isLocal
    && !recipe.isEdamam
    && !Array.from({ length: 20 }, (_, index) => recipe[`strIngredient${index + 1}`])
      .some(Boolean)
  ));
  let nextIndex = 0;
  let detailsUnavailable = false;
  const workerCount = Math.min(8, incompleteRecipes.length);

  await Promise.all(Array.from({ length: workerCount }, async () => {
    while (nextIndex < incompleteRecipes.length) {
      const recipe = incompleteRecipes[nextIndex];
      nextIndex += 1;
      const recipeId = String(recipe.idMeal);
      if (detailsCache.has(recipeId)) continue;

      try {
        const details = await getMealById(recipe.idMeal);
        if (isRenderableRecipe(details)) detailsCache.set(recipeId, details);
        else detailsUnavailable = true;
      } catch {
        detailsUnavailable = true;
      }
    }
  }));

  return {
    recipes: unique.map((recipe) => detailsCache.get(String(recipe.idMeal)) || recipe),
    detailsUnavailable,
  };
}

const Search = () => {
  const { height: windowHeight } = useWindowDimensions();
  const navigation = useNavigation();
  const route = useRoute();
  const initialQuery = route.params?.query || '';
  const initialFilterId = route.params?.filterId || '';
  const filterRecipeCache = useRef(new Map());
  const recipeDetailsCache = useRef(new Map());
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [draftFilters, setDraftFilters] = useState(() => copyFilters(EMPTY_FILTERS));
  const [appliedFilters, setAppliedFilters] = useState(() => copyFilters(EMPTY_FILTERS));
  const [query, setQuery] = useState(initialQuery);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [nextPageUrl, setNextPageUrl] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const activeFilterCount = Object.values(appliedFilters)
    .reduce((count, values) => count + values.length, 0);

  const openFilters = () => {
    setDraftFilters(copyFilters(appliedFilters));
    setIsFilterModalVisible(true);
  };

  const toggleDraftFilter = (group, value) => {
    setDraftFilters((current) => ({
      ...current,
      [group]: value === ''
        ? []
        : current[group].includes(value)
          ? current[group].filter((selected) => selected !== value)
          : [...current[group], value],
    }));
  };

  const applyDraftFilters = () => {
    setAppliedFilters(copyFilters(draftFilters));
    setIsFilterModalVisible(false);
  };

  const fetchCatalogPage = async (...args) => {
    try {
      return await searchRecipesWithFilters(...args);
    } catch {
      setNotice('The global recipe catalog is unavailable right now; showing public and built-in results.');
      return { recipes: [], nextPageUrl: null };
    }
  };

  const runSearch = async (searchQuery = query) => {
    setLoading(true);
    setNextPageUrl(null);
    setError('');
    setNotice('');

    try {
      let results;
      if (initialFilterId) {
        if (!filterRecipeCache.current.has(initialFilterId)) {
          filterRecipeCache.current.set(
            initialFilterId,
            await getMealsForFilter(initialFilterId),
          );
        }
        results = filterRecipeCache.current.get(initialFilterId);
        const catalogPage = await fetchCatalogPage(
          searchQuery,
          appliedFilters,
          initialFilterId,
        );
        results = uniqueRecipes([...results, ...catalogPage.recipes]);
        setNextPageUrl(catalogPage.nextPageUrl);
      } else if (searchQuery.trim() || activeFilterCount > 0) {
        const [mealResults, catalogPage] = await Promise.all([
          searchQuery.trim()
            ? searchMeals(searchQuery.trim())
            : getMealsForFilter('all'),
          fetchCatalogPage(searchQuery, appliedFilters, 'all'),
        ]);
        results = uniqueRecipes([...mealResults, ...catalogPage.recipes]);
        setNextPageUrl(catalogPage.nextPageUrl);
      } else {
        results = [];
      }

      if (activeFilterCount > 0) {
        const hydrated = await loadRecipeDetailsForFilters(
          results,
          recipeDetailsCache.current,
        );
        results = hydrated.recipes;
        if (hydrated.detailsUnavailable) {
          setNotice('Some recipe details could not be loaded, so filter matches may be incomplete.');
        }
      }

      const prefix = searchQuery.trim().toLowerCase();
      if (initialFilterId && prefix) {
        const fuzzyMatches = new Set(findIndianRecipes(prefix).map((recipe) => recipe.idMeal));
        results = results.filter((recipe) => (
          recipe?.strMeal?.toLowerCase().startsWith(prefix)
          || fuzzyMatches.has(recipe.idMeal)
        ));
      }
      results = uniqueRecipes(results)
        .filter((recipe) => recipeMatchesFilters(recipe, appliedFilters));
      setRecipes(results);
    } catch {
      const localMeals = initialFilterId
        ? getIndianRecipesForMealType(initialFilterId)
        : findIndianRecipes(searchQuery.trim());
      const localMatchIds = new Set(localMeals.map((recipe) => recipe.idMeal));
      const localMatches = searchQuery.trim()
        ? findIndianRecipes(searchQuery.trim()).filter((recipe) => (
          !initialFilterId || localMatchIds.has(recipe.idMeal)
        ))
        : localMeals;
      setRecipes(localMatches.filter((recipe) => recipeMatchesFilters(recipe, appliedFilters)));
      if (localMatches.length) {
        setNotice('Online search is unavailable; showing matching built-in Indian recipes.');
      } else {
        setError('No recipes could be loaded right now.');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadMoreRecipes = async () => {
    if (!nextPageUrl || isLoadingMore) return;

    setIsLoadingMore(true);
    setNotice('');
    try {
      const page = await searchRecipesWithFilters(
        query,
        appliedFilters,
        initialFilterId || 'all',
        nextPageUrl,
      );
      let nextRecipes = uniqueRecipes(page.recipes).filter((recipe) => (
        recipeMatchesFilters(recipe, appliedFilters)
      ));
      const prefix = query.trim().toLowerCase();
      if (initialFilterId && prefix) {
        const fuzzyMatches = new Set(findIndianRecipes(prefix).map((recipe) => recipe.idMeal));
        nextRecipes = nextRecipes.filter((recipe) => (
          recipe.strMeal.toLowerCase().startsWith(prefix)
          || fuzzyMatches.has(recipe.idMeal)
        ));
      }

      setRecipes((current) => {
        return uniqueRecipes([...current, ...nextRecipes]);
      });
      setNextPageUrl(page.nextPageUrl);
    } catch {
      setNotice('Could not load more recipes. Please try again.');
    } finally {
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    if (!query.trim() && !initialFilterId && activeFilterCount === 0) {
      setRecipes([]);
      setNextPageUrl(null);
      return undefined;
    }

    const timer = setTimeout(() => {
      runSearch(query);
    }, query.trim() ? 250 : 0);

    return () => clearTimeout(timer);
  }, [query, initialFilterId, appliedFilters, activeFilterCount]);

  return (
    <ScrollView
      style={[
        styles.container,
        Platform.OS === 'web'
          ? { height: windowHeight, flexGrow: 0, flexShrink: 0 }
          : styles.nativeContainer,
      ]}
      contentContainerStyle={styles.screenContent}
      showsVerticalScrollIndicator
    >
      <View style={styles.header}>
        <Animatable.View animation="slideInLeft" duration={550}>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Animatable.Text animation="fadeIn" duration={500} style={styles.backText}>{'<'}</Animatable.Text>
          </TouchableOpacity>
        </Animatable.View>
        <Animatable.Text animation="slideInRight" duration={550} style={styles.title}>Search Recipes</Animatable.Text>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => runSearch()}
          placeholder="Search for a recipe"
          placeholderTextColor="#8c8c8c"
          style={styles.input}
          returnKeyType="search"
        />
        <Pressable accessibilityRole="button" onPress={() => runSearch()} style={styles.button}>
          <Text style={styles.buttonText}>Search</Text>
        </Pressable>
      </View>

      <View style={styles.filterActionRow}>
        <Text style={styles.filterOptionalText}>Filters are optional</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open recipe filters"
          onPress={openFilters}
          style={styles.filterOpenButton}
        >
          <Text style={styles.filterOpenButtonText}>
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </Text>
        </Pressable>
      </View>
      {!isEdamamConfigured() ? (
        <Text style={styles.catalogNotice}>
          Without Edamam credentials, nutrition matches are estimated from listed ingredients. Verify recipes before using them for a medical diet.
        </Text>
      ) : null}

      {loading ? (
        <Text style={styles.message}>Loading recipes...</Text>
      ) : error ? (
        <Text style={styles.message}>{error}</Text>
      ) : (
        <View style={styles.results}>
          {notice ? <Text style={styles.message}>{notice}</Text> : null}
          {uniqueRecipes(recipes).map((recipe) => (
            <Animatable.View key={recipe.idMeal} animation="slideInUp" duration={550}>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate(
                  'Details',
                  recipe.isLocal || recipe.isEdamam
                    ? { recipeId: recipe.idMeal, recipe }
                    : { recipeId: recipe.idMeal },
                )}
                style={styles.card}
              >
                <Animatable.Image animation="fadeIn" duration={700} source={{ uri: recipe.strMealThumb }} style={styles.image} />
                <View style={styles.cardText}>
                  <Animatable.Text animation="slideInRight" duration={500} style={styles.mealName} numberOfLines={2}>{recipe.strMeal}</Animatable.Text>
                  {recipe.strCategory ? <Animatable.Text animation="fadeIn" duration={600} style={styles.category}>{recipe.strCategory}</Animatable.Text> : null}
                </View>
              </Pressable>
            </Animatable.View>
          ))}
          {!loading && recipes.length === 0 ? (
            <Text style={styles.message}>
              {query.trim() || activeFilterCount > 0
                ? 'No recipes match this search and its filters. Try changing a filter or adding Edamam credentials for verified nutrition labels.'
                : 'Enter a meal name or apply filters to search.'}
            </Text>
          ) : null}
          {nextPageUrl ? (
            <TouchableOpacity
              accessibilityRole="button"
              onPress={loadMoreRecipes}
              style={styles.loadMoreButton}
            >
              <Text style={styles.loadMoreButtonText}>
                {isLoadingMore ? 'Loading more recipes...' : 'Load More Recipes'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      )}

      <Modal
        visible={isFilterModalVisible}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setIsFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close filters"
            onPress={() => setIsFilterModalVisible(false)}
            style={styles.modalBackdrop}
          />
          <View style={[styles.filterSheet, { maxHeight: Math.min(windowHeight * 0.84, 650) }]}>
            <View style={styles.filterSheetHeader}>
              <Text style={styles.filterSheetTitle}>Filters</Text>
              <View style={styles.filterHeaderActions}>
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => setDraftFilters(copyFilters(EMPTY_FILTERS))}
                  style={styles.clearFiltersButton}
                >
                  <Text style={styles.clearFiltersText}>Clear</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Close filters"
                  onPress={() => setIsFilterModalVisible(false)}
                  style={styles.closeFiltersButton}
                >
                  <Text style={styles.closeFiltersText}>×</Text>
                </TouchableOpacity>
              </View>
            </View>

            <ScrollView
              style={styles.filterSections}
              contentContainerStyle={styles.filterSectionsContent}
              showsVerticalScrollIndicator
              keyboardShouldPersistTaps="handled"
            >
              {FILTER_SECTIONS.map(({ id, title, options }) => (
                <View key={id} style={styles.filterSection}>
                  <Text style={styles.filterSectionTitle}>{title}</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterChips}
                  >
                    {options.map((option) => {
                      const selected = option.value === ''
                        ? draftFilters[id].length === 0
                        : draftFilters[id].includes(option.value);

                      return (
                        <TouchableOpacity
                          key={option.id}
                          accessibilityRole="button"
                          accessibilityState={{ selected }}
                          onPress={() => toggleDraftFilter(id, option.value)}
                          style={[styles.filterChip, selected && styles.selectedFilterChip]}
                        >
                          <Text style={[styles.filterChipText, selected && styles.selectedFilterChipText]}>
                            {option.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>
              ))}
            </ScrollView>

            <TouchableOpacity
              accessibilityRole="button"
              onPress={applyDraftFilters}
              style={styles.applyFiltersButton}
            >
              <Text style={styles.applyFiltersButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

export default Search;

const styles = StyleSheet.create({
  container: { backgroundColor: '#fffaf4' },
  nativeContainer: { flex: 1 },
  screenContent: { flexGrow: 0, flexShrink: 0, paddingTop: 20 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 14 },
  backButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', marginRight: 10 },
  backText: { fontSize: 24, color: '#4a3423', marginTop: -3 },
  title: { fontSize: 21, fontWeight: '800', color: '#2c2118' },
  searchRow: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 10 },
  filterActionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 16, marginBottom: 12 },
  filterOptionalText: { color: '#887d73', fontSize: 12 },
  filterOpenButton: { paddingHorizontal: 15, paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: '#e87525', backgroundColor: '#fff' },
  filterOpenButtonText: { color: '#c45d19', fontSize: 13, fontWeight: '800' },
  catalogNotice: { marginHorizontal: 16, marginBottom: 8, color: '#887d73', fontSize: 11, lineHeight: 16 },
  input: { flex: 1, height: 48, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eadfd3', paddingHorizontal: 12, color: '#333' },
  button: { height: 48, marginLeft: 8, paddingHorizontal: 14, borderRadius: 12, backgroundColor: '#e87525', alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#fff', fontWeight: '800' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.45)' },
  filterSheet: { width: '100%', maxWidth: 560, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 20, borderTopLeftRadius: 18, borderTopRightRadius: 18, backgroundColor: '#fff' },
  filterSheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#f0e9e2' },
  filterSheetTitle: { color: '#2c2118', fontSize: 17, fontWeight: '800' },
  filterHeaderActions: { flexDirection: 'row', alignItems: 'center' },
  clearFiltersButton: { marginRight: 10, paddingHorizontal: 8, paddingVertical: 5 },
  clearFiltersText: { color: '#9a6642', fontSize: 13, fontWeight: '700' },
  closeFiltersButton: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  closeFiltersText: { color: '#493b30', fontSize: 25, lineHeight: 28 },
  filterSections: { flexShrink: 1 },
  filterSectionsContent: { paddingTop: 2, paddingBottom: 8 },
  filterSection: { marginTop: 12 },
  filterSectionTitle: { color: '#332a22', fontSize: 13, fontWeight: '800', marginBottom: 7 },
  filterChips: { flexDirection: 'row', paddingBottom: 2 },
  filterChip: { paddingHorizontal: 11, paddingVertical: 8, marginRight: 8, borderRadius: 5, borderWidth: 1, borderColor: '#d8d1ca', backgroundColor: '#fff' },
  selectedFilterChip: { borderColor: '#e87525', backgroundColor: '#fff2e8' },
  filterChipText: { color: '#645b52', fontSize: 11, fontWeight: '600' },
  selectedFilterChipText: { color: '#b65315', fontWeight: '800' },
  applyFiltersButton: { height: 46, marginTop: 8, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e87525' },
  applyFiltersButtonText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  results: { paddingHorizontal: 16, paddingBottom: 20 },
  card: { height: 110, flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden', marginBottom: 10, borderWidth: 1, borderColor: '#eee2d5' },
  image: { width: 110, height: 110 },
  cardText: { flex: 1, justifyContent: 'center', paddingHorizontal: 12 },
  mealName: { color: '#2c2118', fontSize: 16, fontWeight: '800' },
  category: { color: '#9a6642', marginTop: 6, fontSize: 12 },
  loadMoreButton: { height: 46, marginTop: 6, marginBottom: 10, borderRadius: 10, backgroundColor: '#e87525', alignItems: 'center', justifyContent: 'center' },
  loadMoreButtonText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  message: { textAlign: 'center', color: '#887d73', marginTop: 30, paddingHorizontal: 20 },
});