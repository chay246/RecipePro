import React, { useEffect, useState } from 'react';
import {
  Image,
  ImageBackground,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { useNavigation } from '@react-navigation/native';
import { mealFilters } from '../src/data';
import {
  getMealsByCategory,
  getTrendingRecipes,
  searchMeals,
} from '../src/api';
import { findIndianRecipes } from '../src/indianRecipes';

const Home = () => {
  const { height: windowHeight } = useWindowDimensions();
  const heroHeight = Math.min(320, Math.max(240, windowHeight * 0.38));
  const navigation = useNavigation();
  const [selectedMeal, setSelectedMeal] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [trendingRecipes, setTrendingRecipes] = useState([]);
  const [isTrendingLoading, setIsTrendingLoading] = useState(true);
  const [trendingError, setTrendingError] = useState('');
  const [trendingRequestKey, setTrendingRequestKey] = useState(0);
  const [suggestions, setSuggestions] = useState([]);
  const [healthyRecipes, setHealthyRecipes] = useState([]);
  const [isHealthyLoading, setIsHealthyLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    let retryTimer;

    setTrendingRecipes([]);
    setIsTrendingLoading(true);
    setTrendingError('');

    const fetchTrending = (attempt = 0) => {
      getTrendingRecipes()
        .then((recipes) => {
          if (ignore) return;

          const list = Array.isArray(recipes)
            ? recipes.filter((recipe) => recipe?.strMealThumb)
            : [];

          if (list.length === 0 && attempt < 1) {
            retryTimer = setTimeout(() => fetchTrending(attempt + 1), 1200);
            return;
          }

          setTrendingRecipes(list);
          setIsTrendingLoading(false);
        })
        .catch((error) => {
          if (ignore) return;

          if (attempt < 1) {
            retryTimer = setTimeout(() => fetchTrending(attempt + 1), 1200);
            return;
          }

          console.warn('Trending recipes failed:', error?.message || error);
          setTrendingRecipes([]);
          setTrendingError('Trending recipes are unavailable right now.');
          setIsTrendingLoading(false);
        });
    };

    fetchTrending();

    return () => {
      ignore = true;
      clearTimeout(retryTimer);
    };
  }, [trendingRequestKey]);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!query) {
      setSuggestions([]);
      return undefined;
    }

    let ignore = false;
    const timer = setTimeout(() => {
      searchMeals(query)
        .then((recipes) => {
          if (ignore) return;

          const prefix = query.toLowerCase();
          const suggestionsById = new Map(
            recipes
              .filter((recipe) => recipe?.strMeal?.toLowerCase().startsWith(prefix))
              .map((recipe) => [recipe.idMeal, recipe]),
          );
          findIndianRecipes(query).forEach((recipe) => {
            suggestionsById.set(recipe.idMeal, recipe);
          });
          setSuggestions(
            [...suggestionsById.values()]
              .slice(0, 6),
          );
        })
        .catch(() => {
          if (!ignore) setSuggestions(findIndianRecipes(query).slice(0, 6));
        });
    }, 250);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  useEffect(() => {
    let ignore = false;
    setIsHealthyLoading(true);

    getMealsByCategory('Seafood')
      .then((recipes) => {
        if (!ignore) {
          setHealthyRecipes(recipes.filter((recipe) => recipe?.strMealThumb).slice(0, 10));
          setIsHealthyLoading(false);
        }
      })
      .catch(() => {
        if (!ignore) {
          setHealthyRecipes([]);
          setIsHealthyLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

    const openSearch = () => {
      navigation.navigate('Search', { query: searchQuery.trim() });
    };

    const openCategory = (meal) => {
      setSelectedMeal(meal.id);
      navigation.navigate('Search', {
        query: '',
        filterId: meal.id,
      });
    };

  return (
    <ScrollView
      style={[
        styles.container,
        Platform.OS === 'web'
          ? { height: windowHeight, flexGrow: 0, flexShrink: 0 }
          : styles.nativeContainer,
      ]}
      contentContainerStyle={styles.homeContent}
      showsVerticalScrollIndicator
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
      bounces
    >
      <StatusBar barStyle="light-content" backgroundColor="#382315" />

      <Animatable.View
        animation="slideInUp"
        duration={700}
        style={[styles.hero, { height: heroHeight }]}
      >
        <ImageBackground
          source={require('../assets/food.png')}
          imageStyle={styles.banner}
          resizeMode="cover"
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.heroOverlay}>
          <Animatable.Text animation="fadeInUp" duration={700} delay={150} style={styles.title}>
            Discover Recipes from Around the World
          </Animatable.Text>

          <Animatable.View animation="fadeInUp" duration={700} delay={250} style={styles.searchBox}>
            <Image
              source={require('../assets/search.png')}
              style={styles.searchIcon}
            />
            <TextInput
              placeholder="Search Recipe here..."
              placeholderTextColor="#8c8c8c"
              style={styles.searchInput}
              underlineColorAndroid="transparent"
              returnKeyType="search"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={openSearch}
            />
            {searchQuery.length > 0 ? (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Search recipes"
                onPress={openSearch}
                style={styles.searchButton}
              >
                <Text style={styles.searchButtonText}>Search</Text>
              </TouchableOpacity>
            ) : null}
            {suggestions.length > 0 ? (
              <View style={styles.suggestionList}>
                {suggestions.map((recipe) => (
                  <TouchableOpacity
                    key={recipe.idMeal}
                    accessibilityRole="button"
                    onPress={() => {
                      setSearchQuery(recipe.strMeal);
                      setSuggestions([]);
                      navigation.navigate(
                        'Details',
                        recipe.isLocal
                          ? { recipeId: recipe.idMeal, recipe }
                          : { recipeId: recipe.idMeal },
                      );
                    }}
                    style={styles.suggestionItem}
                  >
                    <Image
                      source={{ uri: recipe.strMealThumb }}
                      style={styles.suggestionImage}
                    />
                    <Text style={styles.suggestionText} numberOfLines={1}>
                      {recipe.strMeal}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}
          </Animatable.View>
        </View>
      </Animatable.View>

      <Animatable.View animation="fadeInUp" duration={750} delay={120} style={styles.categoryArea}>
        <View pointerEvents="none" style={styles.sectionBackdrop} />

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>What are you craving?</Text>
            <Text style={styles.sectionSubtitle}>Browse meals by category</Text>
          </View>
          <Text style={styles.categoryCount}>{mealFilters.length} categories</Text>
        </View>

        <View style={styles.categoryCarousel}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
            contentContainerStyle={styles.grid}
          >
            {mealFilters.map((meal) => {
              const isSelected = selectedMeal === meal.id;

              return (
                <Animatable.View key={meal.id} animation="fadeInRight" duration={450}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => openCategory(meal)}
                    style={[styles.categoryCard, isSelected && styles.selectedCard]}
                  >
                    <Image source={meal.image} style={styles.categoryImage} />
                    <View style={styles.cardShade} />
                    <View style={styles.mealIcon}>
                      <Text style={styles.mealEmoji}>{meal.icon}</Text>
                    </View>
                    <Text style={styles.mealLabel}>{meal.label}</Text>
                  </Pressable>
                </Animatable.View>
              );
            })}
          </ScrollView>
        </View>

        <View   style={styles.trendingArea}>
          <View  style={styles.sectionHeading}>
            <View>
              <Text style={styles.sectionTitle}>Trendy Recipes</Text>
              <Text style={styles.sectionSubtitle}>Popular picks for you</Text>
            </View>
            <Text style={styles.categoryCount}>
              {trendingRecipes.length > 0 ? `${trendingRecipes.length} recipes` : ''}
            </Text>
          </View>

          {isTrendingLoading ? (
            <View style={styles.trendingLoadingRow}>
              {[0, 1, 2].map((key) => (
                <View key={key} style={styles.trendingSkeleton} />
              ))}
            </View>
          ) : trendingError ? (
            <View style={styles.trendingErrorBox}>
              <Text style={styles.trendingMessage}>{trendingError}</Text>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setTrendingRequestKey((key) => key + 1)}
                style={styles.trendingRetry}
              >
                <Text style={styles.trendingRetryText}>Try again</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ScrollView
              horizontal
              nestedScrollEnabled
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trendingGrid}
            >
              {trendingRecipes.map((recipe) => (
                <Animatable.View key={recipe.idMeal} animation="fadeInRight" duration={500}>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`View ${recipe.strMeal}`}
                    onPress={() => navigation.navigate('Details', { recipeId: recipe.idMeal })}
                    style={styles.trendingCard}
                  >
                    <Image
                      source={{ uri: `${recipe.strMealThumb}/medium` }}
                      style={styles.trendingImage}
                      resizeMode="cover"
                    />
                    <View style={styles.trendingShade} />
                    {recipe.strCategory ? (
                      <Text style={styles.trendingBadge}>{recipe.strCategory}</Text>
                    ) : null}
                    <Text style={styles.trendingLabel} numberOfLines={2}>
                      {recipe.strMeal}
                    </Text>
                  </TouchableOpacity>
                </Animatable.View>
              ))}
            </ScrollView>
          )}
        </View>

        <View style={styles.healthyArea}>
          <View style={styles.sectionHeading}>
            <View>
              <Text style={styles.sectionTitle}>Healthy Recipes</Text>
              <Text style={styles.sectionSubtitle}>Light seafood picks</Text>
            </View>
          </View>

          {isHealthyLoading ? (
            <Text style={styles.trendingMessage}>Loading healthy recipes...</Text>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trendingGrid}
            >
              {healthyRecipes.map((recipe) => (
                <Animatable.View key={recipe.idMeal} animation="fadeInRight" duration={500}>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`View ${recipe.strMeal}`}
                    onPress={() => navigation.navigate('Details', { recipeId: recipe.idMeal })}
                    style={styles.trendingCard}
                  >
                    <Image
                      source={{ uri: `${recipe.strMealThumb}/medium` }}
                      style={styles.trendingImage}
                      resizeMode="cover"
                    />
                    <View style={styles.trendingShade} />
                    <Text style={styles.trendingLabel} numberOfLines={2}>
                      {recipe.strMeal}
                    </Text>
                  </TouchableOpacity>
                </Animatable.View>
              ))}
            </ScrollView>
          )}
        </View>
      </Animatable.View>
    </ScrollView>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
  },
  nativeContainer: { flex: 1 },
  homeContent: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  hero: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#382315',
  },
  banner: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 20,
    backgroundColor: 'rgba(24, 15, 8, 0.48)',
    zIndex: 1,
  },
  title: {
    color: '#fff',
    fontSize: 26,
    fontWeight: 'bold',
    lineHeight: 32,
    textAlign: 'center',
    marginBottom: 18,
  },
  searchBox: {
    width: '100%',
    height: 50,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#f1e4d8',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    position: 'relative',
    zIndex: 20,
    elevation: 10,
  },
  suggestionList: {
    position: 'absolute',
    top: 54,
    left: 0,
    right: 0,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#eadfd3',
    zIndex: 30,
    elevation: 8,
  },
  suggestionItem: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f2ece5',
  },
  suggestionImage: {
    width: 36,
    height: 36,
    borderRadius: 8,
  },
  suggestionText: {
    flex: 1,
    marginLeft: 9,
    color: '#2c2118',
    fontSize: 13,
    fontWeight: '700',
  },
  searchIcon: {
    width: 23,
    height: 23,
    resizeMode: 'contain',
  },
  searchInput: {
    flex: 1,
    height: 44,
    marginLeft: 10,
    paddingVertical: 0,
    paddingHorizontal: 0,
    fontSize: 15,
    color: '#333',
    backgroundColor: 'transparent',
    textAlignVertical: 'center',
    borderWidth: 0,
  },
  searchButton: {
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#e87525',
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  searchButton: {
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#e87525',
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  categoryArea: {
    paddingTop: 12,
    paddingHorizontal: 14,
  },
  sectionBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(246, 237, 226, 0.72)',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    color: '#2c2118',
    fontSize: 17,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: '#887d73',
    fontSize: 11,
    marginTop: 2,
  },
  categoryCount: {
    color: '#a15a24',
    fontSize: 10,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    paddingBottom: 0,
  },
  categoryCarousel: {
    height: 64,
    flexShrink: 0,
  },
  categoryScroll: {
    flex: 1,
  },
  categoryCard: {
    width: 145,
    height: 64,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 0,
    marginRight: 10,
    backgroundColor: '#d8c5b2',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedCard: {
    borderColor: '#f28a36',
  },
  categoryImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  cardShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(22, 16, 11, 0.28)',
  },
  mealIcon: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
  },
  mealEmoji: {
    fontSize: 15,
  },
  mealLabel: {
    position: 'absolute',
    left: 9,
    bottom: 10,
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
    textShadowColor: 'rgba(0, 0, 0, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  trendingArea: {
    marginTop: 0,
  },
  healthyArea: {
    marginTop: 2,
  },
  trendingGrid: {
    flexDirection: 'row',
    paddingBottom: 2,
  },
  trendingCard: {
    width: 150,
    height: 118,
    borderRadius: 14,
    overflow: 'hidden',
    marginRight: 10,
    backgroundColor: '#d8c5b2',
  },
  trendingImage: {
    width: '100%',
    height: '100%',
  },
  trendingShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(22, 16, 11, 0.34)',
  },
  trendingBadge: {
    position: 'absolute',
    top: 7,
    right: 7,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    color: '#2c2118',
    fontSize: 10,
    fontWeight: '700',
  },
  trendingLabel: {
    position: 'absolute',
    left: 9,
    right: 9,
    bottom: 10,
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
    textShadowColor: 'rgba(0, 0, 0, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  trendingMessage: {
    color: '#887d73',
    fontSize: 12,
    paddingVertical: 18,
  },
  trendingLoadingRow: {
    flexDirection: 'row',
    paddingVertical: 4,
  },
  trendingSkeleton: {
    width: 150,
    height: 118,
    borderRadius: 14,
    marginRight: 10,
    backgroundColor: '#e7dccf',
  },
  trendingErrorBox: {
    paddingVertical: 4,
  },
  trendingRetry: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#e87525',
  },
  trendingRetryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
});
