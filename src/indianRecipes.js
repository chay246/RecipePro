function createRecipe(id, name, region, category, image, ingredients, instructions) {
  const recipe = {
    idMeal: id,
    isLocal: true,
    strMeal: name,
    strMealThumb: image,
    strCategory: category,
    strArea: region === 'Indian' ? 'Indian' : `${region} Indian`,
    strTags: region === 'Indian' ? 'Indian' : `Indian, ${region} Indian`,
    strInstructions: instructions,
  };

  ingredients.forEach(([ingredient, measure], index) => {
    const number = index + 1;
    recipe[`strIngredient${number}`] = ingredient;
    recipe[`strMeasure${number}`] = measure;
  });

  return recipe;
}

const northIndianRecipes = [
  createRecipe(
    'local-north-aloo-paratha',
    'Aloo Paratha',
    'North',
    'Breakfast',
    'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=80',
    [['Potatoes', '2'], ['Wheat flour', '2 cups'], ['Green chilli', '1'], ['Cumin', '1 tsp'], ['Ghee', '2 tbsp']],
    'Mash boiled potatoes with chopped green chilli and cumin. Stuff the mixture into wheat dough, roll into flatbreads, and cook on a hot pan with ghee until golden on both sides.',
  ),
  createRecipe(
    'local-north-chole-bhature',
    'Chole Bhature',
    'North',
    'Main Course',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
    [['Chickpeas', '2 cups'], ['Onion', '1'], ['Tomato', '2'], ['Chole masala', '2 tbsp'], ['Wheat flour', '2 cups']],
    'Cook soaked chickpeas until tender. Make a spiced onion and tomato masala, simmer the chickpeas in it, and serve with bhature cooked from fermented wheat dough.',
  ),
  createRecipe(
    'local-north-paneer-butter-masala',
    'Paneer Butter Masala',
    'North',
    'Main Course',
    'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80',
    [['Paneer', '300 g'], ['Tomato', '3'], ['Butter', '2 tbsp'], ['Cream', '1/4 cup'], ['Garam masala', '1 tsp']],
    'Cook tomatoes with spices and blend into a smooth sauce. Simmer with butter and cream, add paneer cubes, and cook gently until coated and warmed through.',
  ),
  createRecipe(
    'local-north-rajma-chawal',
    'Rajma Chawal',
    'North',
    'Main Course',
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80',
    [['Kidney beans', '2 cups'], ['Onion', '1'], ['Tomato', '2'], ['Garam masala', '1 tsp'], ['Rice', '2 cups']],
    'Pressure-cook soaked kidney beans until soft. Simmer them in an onion, tomato, and spice masala until thick. Serve hot with steamed rice.',
  ),
];

const southIndianRecipes = [
  createRecipe(
    'local-south-masala-dosa',
    'Masala Dosa',
    'South',
    'Breakfast',
    'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=80',
    [['Dosa batter', '2 cups'], ['Potatoes', '3'], ['Onion', '1'], ['Mustard seeds', '1 tsp'], ['Curry leaves', '8']],
    'Prepare a potato filling with onion, mustard seeds, and curry leaves. Spread dosa batter thinly on a hot griddle, cook until crisp, add the filling, and fold.',
  ),
  createRecipe(
    'local-south-idli-sambar',
    'Idli Sambar',
    'South',
    'Breakfast',
    'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=80',
    [['Idli batter', '2 cups'], ['Toor dal', '1 cup'], ['Tomato', '2'], ['Tamarind', '1 tbsp'], ['Sambar powder', '2 tbsp']],
    'Steam idli batter in moulds until fluffy. Cook toor dal with vegetables, tamarind, and sambar powder. Serve the warm idlis with sambar.',
  ),
  createRecipe(
    'local-south-medu-vada',
    'Medu Vada',
    'South',
    'Snack',
    'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=900&q=80',
    [['Urad dal', '2 cups'], ['Green chilli', '1'], ['Ginger', '1 tsp'], ['Curry leaves', '8'], ['Oil', 'for frying']],
    'Soak and grind urad dal into a thick fluffy batter. Mix in chilli, ginger, and curry leaves. Shape into rings and fry until crisp and golden.',
  ),
  createRecipe(
    'local-south-lemon-rice',
    'Lemon Rice',
    'South',
    'Main Course',
    'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=900&q=80',
    [['Cooked rice', '3 cups'], ['Lemon', '1'], ['Mustard seeds', '1 tsp'], ['Peanuts', '1/4 cup'], ['Turmeric', '1/2 tsp']],
    'Temper mustard seeds, peanuts, curry leaves, and turmeric in oil. Fold in cooked rice and finish with fresh lemon juice. Serve warm.',
  ),
];

export const indianHealthyRecipes = [
  createRecipe(
    'local-indian-moong-dal',
    'Moong Dal',
    'Indian',
    'Main Course',
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80',
    [['Moong dal', '1 cup'], ['Tomato', '1'], ['Turmeric', '1/2 tsp'], ['Cumin', '1 tsp'], ['Ginger', '1 tsp'], ['Salt', 'to taste']],
    'Rinse and simmer moong dal with turmeric until soft. Temper cumin, ginger, and tomato, stir into the dal, and simmer until creamy. Adjust seasoning to your dietary needs.',
  ),
  createRecipe(
    'local-indian-masoor-dal',
    'Masoor Dal',
    'Indian',
    'Main Course',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
    [['Red lentils', '1 cup'], ['Tomato', '1'], ['Turmeric', '1/2 tsp'], ['Cumin', '1 tsp'], ['Coriander', '1 tbsp'], ['Salt', 'to taste']],
    'Rinse red lentils and simmer with turmeric and water until tender. Add cooked tomato, cumin, and coriander; simmer until the dal reaches the desired consistency.',
  ),
  createRecipe(
    'local-indian-moong-masoor-dal',
    'Moong Masoor Dal',
    'Indian',
    'Main Course',
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80',
    [['Moong dal', '1/2 cup'], ['Masoor dal', '1/2 cup'], ['Tomato', '1'], ['Turmeric', '1/2 tsp'], ['Cumin', '1 tsp'], ['Salt', 'to taste']],
    'Rinse moong and masoor dal, then simmer with turmeric until soft. Add tomato and cumin tempering and cook until creamy. Adjust seasoning to your dietary needs.',
  ),
  createRecipe(
    'local-indian-cucumber-raita',
    'Cucumber Raita',
    'Indian',
    'Side',
    'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=900&q=80',
    [['Plain yogurt', '1 cup'], ['Cucumber', '1'], ['Cumin', '1/2 tsp'], ['Mint', '1 tbsp'], ['Black pepper', 'to taste'], ['Salt', 'to taste']],
    'Grate or finely chop cucumber and mix with plain yogurt, cumin, mint, and black pepper. Chill before serving. Choose unsweetened yogurt and adjust seasoning to your dietary needs.',
  ),
  createRecipe(
    'local-indian-moong-dal-chilla',
    'Moong Dal Chilla',
    'Indian',
    'Breakfast',
    'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=80',
    [['Moong dal', '1 cup'], ['Ginger', '1 tsp'], ['Green chilli', '1'], ['Coriander', '2 tbsp'], ['Oil', '1 tsp']],
    'Soak and blend moong dal with ginger and green chilli into a pourable batter. Stir in coriander and cook thin pancakes on a lightly oiled pan until golden on both sides.',
  ),
  createRecipe(
    'local-indian-vegetable-khichdi',
    'Vegetable Khichdi',
    'Indian',
    'Main Course',
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80',
    [['Moong dal', '1/2 cup'], ['Rice', '1/2 cup'], ['Carrot', '1'], ['Peas', '1/2 cup'], ['Turmeric', '1/2 tsp'], ['Salt', 'to taste']],
    'Rinse rice and moong dal. Simmer together with chopped vegetables and turmeric until soft and porridge-like. Adjust seasoning to your dietary needs.',
  ),
  createRecipe(
    'local-indian-besan-chilla',
    'Besan Chilla',
    'Indian',
    'Breakfast',
    'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=80',
    [['Chickpea flour', '1 cup'], ['Tomato', '1'], ['Onion', '1/2'], ['Coriander', '2 tbsp'], ['Cumin', '1/2 tsp'], ['Salt', 'to taste']],
    'Whisk chickpea flour with water and cumin to make a smooth batter. Mix in finely chopped tomato, onion, and coriander. Cook thin pancakes on a lightly oiled pan.',
  ),
  createRecipe(
    'local-indian-sprouts-salad',
    'Moong Sprouts Salad',
    'Indian',
    'Side',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80',
    [['Moong sprouts', '2 cups'], ['Cucumber', '1'], ['Tomato', '1'], ['Lemon', '1'], ['Coriander', '2 tbsp']],
    'Steam sprouts briefly if desired. Toss with diced cucumber and tomato, lemon juice, and coriander. Serve fresh and season to your needs.',
  ),
  createRecipe(
    'local-indian-baingan-bharta',
    'Baingan Bharta',
    'Indian',
    'Main Course',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
    [['Eggplant', '1 large'], ['Tomato', '2'], ['Onion', '1'], ['Cumin', '1 tsp'], ['Coriander', '2 tbsp']],
    'Roast eggplant until tender, peel, and mash. Cook onion and tomato with cumin, fold in the eggplant, and finish with coriander.',
  ),
  createRecipe(
    'local-indian-lauki-chana-dal',
    'Lauki Chana Dal',
    'Indian',
    'Main Course',
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80',
    [['Chana dal', '1 cup'], ['Bottle gourd', '2 cups'], ['Tomato', '1'], ['Turmeric', '1/2 tsp'], ['Cumin', '1 tsp']],
    'Simmer soaked chana dal with diced bottle gourd and turmeric until tender. Add tomato and cumin tempering and cook until the flavours combine.',
  ),
  createRecipe(
    'local-indian-palak-paneer',
    'Palak Paneer',
    'Indian',
    'Main Course',
    'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80',
    [['Spinach', '4 cups'], ['Paneer', '200 g'], ['Tomato', '1'], ['Ginger', '1 tsp'], ['Cumin', '1 tsp'], ['Salt', 'to taste']],
    'Blanch spinach and blend into a puree. Cook tomato with ginger and cumin, add spinach and paneer cubes, and simmer gently until warmed through.',
  ),
];

export const indianDessertRecipes = [
  createRecipe(
    'local-indian-kheer',
    'Rice Kheer',
    'Indian',
    'Dessert',
    'https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?auto=format&fit=crop&w=900&q=80',
    [['Rice', '1/4 cup'], ['Milk', '1 litre'], ['Sugar', '1/3 cup'], ['Cardamom', '1/2 tsp'], ['Almonds', '2 tbsp']],
    'Simmer rinsed rice in milk, stirring often, until soft and creamy. Add sugar and cardamom, cook until dissolved, then garnish with almonds and chill or serve warm.',
  ),
];

export function getIndianRegionalMeals(region) {
  return region === 'south' ? southIndianRecipes : northIndianRecipes;
}

export function getIndianRecipesForMealType(filterId) {
  const allRecipes = [
    ...northIndianRecipes,
    ...southIndianRecipes,
    ...indianHealthyRecipes,
    ...indianDessertRecipes,
  ];
  const categoriesByMealType = {
    all: null,
    indian: null,
    breakfast: ['Breakfast'],
    lunch: ['Main Course', 'Side'],
    dinner: ['Main Course', 'Side'],
    brunch: ['Breakfast', 'Main Course', 'Side'],
    snack: ['Snack', 'Side', 'Breakfast'],
    teatime: ['Snack', 'Side', 'Breakfast'],
    dessert: ['Dessert'],
  };
  const categories = categoriesByMealType[filterId];

  return categories
    ? allRecipes.filter((recipe) => categories.includes(recipe.strCategory))
    : categories === null
      ? allRecipes
      : [];
}

function editDistance(left, right) {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);

  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    let diagonal = previous[0];
    previous[0] = leftIndex;

    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      const above = previous[rightIndex];
      previous[rightIndex] = Math.min(
        previous[rightIndex] + 1,
        previous[rightIndex - 1] + 1,
        diagonal + (left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1),
      );
      diagonal = above;
    }
  }

  return previous[right.length];
}

export function findIndianRecipes(query) {
  const searchWords = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!searchWords.length) return [];

  return getIndianRecipesForMealType('all').filter((recipe) => {
    const recipeWords = `${recipe.strMeal} ${Array.from({ length: 20 }, (_, index) => (
      recipe[`strIngredient${index + 1}`] || ''
    )).join(' ')}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean);

    return searchWords.every((searchWord) => recipeWords.some((recipeWord) => (
      recipeWord.startsWith(searchWord)
      || (
        searchWord.length >= 4
        && Math.abs(recipeWord.length - searchWord.length) <= 1
        && editDistance(searchWord, recipeWord) <= 2
      )
    )));
  });
}
