import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  StatusBar,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { useNavigation, useRoute } from '@react-navigation/native';
import { getMealById } from '../src/api';

const Details = () => {
  const { height: windowHeight } = useWindowDimensions();
  const safeTop = Platform.OS === 'android'
    ? (StatusBar.currentHeight || 24)
    : Platform.OS === 'ios' ? 44 : 0;
  const navigation = useNavigation();
  const route = useRoute();
  const recipeId = route.params?.recipeId;
  const localRecipe = route.params?.recipe;
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Health');

  useEffect(() => {
    let ignore = false;
    setActiveTab('Health');
    if (localRecipe) {
      setRecipe(localRecipe);
      setLoading(false);
      return () => {
        ignore = true;
      };
    }

    setLoading(true);

    getMealById(recipeId)
      .then((meal) => {
        if (!ignore) setRecipe(meal);
      })
      .catch(() => {
        if (!ignore) setRecipe(null);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [recipeId, localRecipe]);

  const ingredientText = recipe
    ? Array.from({ length: 20 }, (_, index) => index + 1)
        .map((index) => recipe[`strIngredient${index}`])
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
    : '';

  const vegetarianWords = [
    'beef', 'chicken', 'pork', 'lamb', 'fish', 'salmon', 'tuna', 'prawns',
    'shrimp', 'bacon', 'ham', 'sausage', 'duck', 'turkey', 'mutton', 'anchovy',
  ];
  const isVegetarian = recipe
    ? !vegetarianWords.some((word) => ingredientText.includes(word))
    : false;

  const category = recipe?.strCategory || 'Main Dish';
  const cuisine = recipe?.strArea || 'International';
  const tags = recipe?.strTags
    ? recipe.strTags.split(',').map((tag) => tag.trim()).filter(Boolean)
    : [];

  const ingredients = recipe
    ? Array.from({ length: 20 }, (_, index) => index + 1)
        .map((index) => {
          const ingredient = recipe[`strIngredient${index}`];
          const measure = recipe[`strMeasure${index}`];
          return ingredient ? `${measure?.trim() || ''} ${ingredient}`.trim() : null;
        })
        .filter(Boolean)
    : [];

  const cautionWords = [
    { word: 'peanut', label: 'Peanut allergy caution' },
    { word: 'almond', label: 'Nut allergy caution' },
    { word: 'cashew', label: 'Nut allergy caution' },
    { word: 'walnut', label: 'Nut allergy caution' },
    { word: 'milk', label: 'Dairy caution' },
    { word: 'cream', label: 'Dairy caution' },
    { word: 'cheese', label: 'Dairy caution' },
    { word: 'butter', label: 'Dairy caution' },
    { word: 'egg', label: 'Egg allergy caution' },
    { word: 'flour', label: 'Gluten caution' },
    { word: 'bread', label: 'Gluten caution' },
    { word: 'soy', label: 'Soy allergy caution' },
  ];
  const cautions = [
    ...new Set(
      cautionWords
        .filter(({ word }) => ingredientText.includes(word))
        .map(({ label }) => label),
    ),
  ];

  const health = [];
  if (isVegetarian) health.push('Vegetarian');
  if (!/beef|pork|bacon|sausage/.test(ingredientText)) health.push('Lean Option');
  if (/vegetable|spinach|broccoli|carrot|lettuce|tomato/.test(ingredientText)) {
    health.push('Vegetable-rich');
  }
  if (!health.length) health.push('Balanced');

  const tabContent = {
    Health: health,
    Cautions: cautions.length ? cautions : ['No common caution detected'],
    Ingredients: ingredients,
    Diet: isVegetarian
      ? ['Vegetarian', 'Plant-friendly']
      : ['Non-Vegetarian', 'Protein-rich'],
    'Meal Type': ['Dessert', 'Side', 'Breakfast', 'Main Course'].includes(category)
      ? [category]
      : ['Main Course'],
    Cuisines: [cuisine],
    'Dish Type': [category],
  };

  const tabs = ['Health', 'Cautions', 'Ingredients', 'Diet', 'Meal Type', 'Cuisines', 'Dish Type'];
  const estimatedCalories = recipe
    ? recipe.isEdamam
      ? Number.isFinite(recipe.calories) ? Math.round(recipe.calories) : '—'
      : 120 + ingredients.length * 95
    : 0;
  const estimatedWeight = recipe
    ? recipe.isEdamam
      ? Number.isFinite(recipe.totalWeight) ? Math.round(recipe.totalWeight) : '—'
      : 180 + ingredients.length * 42
    : 0;
  const openRecipeSource = async () => {
    try {
      await Linking.openURL(recipe.sourceUrl);
    } catch {
      Alert.alert('Unable to open recipe', 'Please try opening the recipe source again.');
    }
  };

  return (
    <ScrollView
      style={[
        styles.container,
        Platform.OS === 'web'
          ? { height: windowHeight, flexGrow: 0, flexShrink: 0 }
          : styles.nativeContainer,
      ]}
      contentContainerStyle={[styles.content, { paddingTop: safeTop + 8 }]}
      showsVerticalScrollIndicator
    >
      <View style={[styles.header, { top: safeTop + 12 }]}>
        <Animatable.View animation="slideInLeft" duration={550}>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.goBack()} style={styles.backButton}>
            <Animatable.Text animation="fadeIn" duration={700} style={styles.backText}>{'<'}</Animatable.Text>
          </TouchableOpacity>
        </Animatable.View>
      </View>
      {loading ? (
        <Text style={styles.message}>Loading recipe...</Text>
      ) : !recipe ? (
        <Text style={styles.message}>Recipe details are unavailable.</Text>
      ) : (
        <View>
          <View style={styles.imageFrame}>
            <Animatable.Image
              animation="slideInUp"
              duration={700}
              source={{ uri: recipe.strMealThumb }}
              style={styles.image}
            />
          </View>
          <Animatable.Text animation="slideInUp" duration={650} delay={100} style={styles.title}>{recipe.strMeal}</Animatable.Text>
          {recipe.strCategory ? (
            <Animatable.Text animation="fadeIn" duration={700} delay={180} style={styles.meta}>
              {recipe.strCategory} • {recipe.strArea}
            </Animatable.Text>
          ) : null}

          <Animatable.View animation="slideInUp" duration={700} delay={220} style={styles.nutritionRow}>
            <View style={styles.nutritionCard}>
              <Text style={styles.nutritionValue}>{estimatedCalories}</Text>
              <Text style={styles.nutritionLabel}>Calories</Text>
              <Text style={styles.nutritionUnit}>
                {recipe.isEdamam ? 'kcal recipe total' : 'kcal approx.'}
              </Text>
            </View>
            <View style={styles.nutritionCard}>
              <Text style={styles.nutritionValue}>{estimatedWeight}</Text>
              <Text style={styles.nutritionLabel}>Weight</Text>
              <Text style={styles.nutritionUnit}>
                {recipe.isEdamam ? 'grams recipe total' : 'grams approx.'}
              </Text>
            </View>
          </Animatable.View>

          {tags.length > 0 ? (
            <View style={styles.tagsRow}>
              {tags.slice(0, 4).map((tag) => (
                <View key={tag} style={styles.tagChip}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsRow}
          >
            {tabs.map((tab) => (
              <Animatable.View key={tab} animation="slideInRight" duration={500}>
                <TouchableOpacity
                  accessibilityRole="tab"
                  accessibilityState={{ selected: activeTab === tab }}
                  onPress={() => setActiveTab(tab)}
                  style={[styles.tabChip, activeTab === tab && styles.activeTabChip]}
                >
                  <Animatable.Text animation="fadeIn" duration={500} style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                    {tab}
                  </Animatable.Text>
                </TouchableOpacity>
              </Animatable.View>
            ))}
          </ScrollView>

          <Animatable.View animation="slideInUp" duration={500} style={styles.infoPanel}>
            {tabContent[activeTab].map((value) => (
              <Animatable.View key={value} animation="fadeIn" duration={450} style={styles.infoChip}>
                <Animatable.Text animation="slideInUp" duration={400} style={styles.infoText}>{value}</Animatable.Text>
              </Animatable.View>
            ))}
          </Animatable.View>

          <Animatable.Text animation="slideInUp" duration={600} style={styles.sectionTitle}>Ingredients</Animatable.Text>
          {Array.from({ length: 20 }, (_, index) => index + 1).map((index) => {
            const ingredient = recipe[`strIngredient${index}`];
            const measure = recipe[`strMeasure${index}`];
            return ingredient ? (
              <Animatable.Text key={index} animation="fadeIn" duration={500} style={styles.bodyText}>• {measure?.trim()} {ingredient}</Animatable.Text>
            ) : null;
          })}
          <Animatable.Text animation="slideInUp" duration={600} style={styles.sectionTitle}>Instructions</Animatable.Text>
          <Animatable.Text animation="fadeIn" duration={700} style={styles.bodyText}>{recipe.strInstructions}</Animatable.Text>
          {recipe.sourceUrl ? (
            <TouchableOpacity
              accessibilityRole="link"
              onPress={openRecipeSource}
              style={styles.sourceButton}
            >
              <Text style={styles.sourceButtonText}>
                Open full recipe{recipe.recipeSource ? ` from ${recipe.recipeSource}` : ''}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      )}
    </ScrollView>
  );
};

export default Details;

const styles = StyleSheet.create({
  container: { backgroundColor: '#fffaf4' },
  nativeContainer: { flex: 1 },
  header: { position: 'absolute', zIndex: 2, top: 16, left: 16 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.95)', alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 24, color: '#4a3423', marginTop: -3 },
  content: { paddingBottom: 30 },
  imageFrame: { marginHorizontal: 12, borderRadius: 18, borderWidth: 2, borderColor: '#eadfd3', overflow: 'hidden', backgroundColor: '#f5eee5' },
  image: { width: '100%', height: 260 },
  title: { marginTop: 16, marginHorizontal: 16, color: '#2c2118', fontSize: 24, fontWeight: '800' },
  meta: { marginHorizontal: 16, marginTop: 6, color: '#9a6642' },
  nutritionRow: { flexDirection: 'row', marginHorizontal: 16, marginTop: 14 },
  nutritionCard: { flex: 1, marginRight: 8, alignItems: 'center', paddingVertical: 10, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eadfd3' },
  nutritionValue: { color: '#e87525', fontSize: 21, fontWeight: '800' },
  nutritionLabel: { color: '#3f3429', fontSize: 12, fontWeight: '800', marginTop: 2 },
  nutritionUnit: { color: '#9b8e82', fontSize: 9, marginTop: 2 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 16, marginTop: 10 },
  tagChip: { marginRight: 6, marginBottom: 6, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 12, backgroundColor: '#edf6ea' },
  tagText: { color: '#55734d', fontSize: 11, fontWeight: '700' },
  tabsRow: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8 },
  tabChip: { height: 38, marginRight: 8, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1, borderColor: '#ded1c2', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  activeTabChip: { backgroundColor: '#e87525', borderColor: '#e87525' },
  tabText: { color: '#6d5f53', fontSize: 13, fontWeight: '700' },
  activeTabText: { color: '#fff' },
  infoPanel: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 16, marginTop: 2, padding: 10, borderRadius: 12, backgroundColor: '#f5eee5' },
  infoChip: { marginRight: 7, marginBottom: 4, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8, backgroundColor: '#fff' },
  infoText: { color: '#4b3a2b', fontSize: 13, fontWeight: '700' },
  sectionTitle: { marginTop: 20, marginHorizontal: 16, color: '#2c2118', fontSize: 18, fontWeight: '800' },
  bodyText: { marginHorizontal: 16, marginTop: 8, color: '#51483f', fontSize: 14, lineHeight: 22 },
  sourceButton: { marginHorizontal: 16, marginTop: 14, padding: 12, borderRadius: 10, backgroundColor: '#e87525', alignItems: 'center' },
  sourceButtonText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  message: { textAlign: 'center', color: '#887d73', marginTop: 100 },
});