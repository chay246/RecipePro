# Architecture — Recipe Pro (Recipe Finder)

This document explains **how the app is built**, **why** it is built this way, and **where to change things**. It is intended for reviewers, interviewers, and future contributors.

---

## 1. Overview

Recipe Pro is a cross-platform recipe discovery app built with **React Native + Expo**. It aggregates recipes from three sources — TheMealDB, Edamam, and a built-in dataset — normalizes them into **one common recipe model**, and renders them through a four-screen stack.

**Core architectural idea:** the UI never talks to an API directly. A dedicated service layer (`src/api.js`) handles networking, normalization, caching, filtering, and fallback. This keeps screens simple and makes providers interchangeable.

---

## 2. High-Level Layers

```
┌───────────────────────────────────────────────────────────────┐
│                         UI LAYER                              │
│  screens/Splash.js  screens/Home.js                           │
│  screens/search.js  screens/Details.js                        │
│  React state + hooks + Animatable + StyleSheet                │
└───────────────────────┬───────────────────────────────────────┘
                        │ async function calls
┌───────────────────────▼───────────────────────────────────────┐
│                    SERVICE / DATA LAYER                       │
│  src/api.js                                                   │
│   • Provider adapters (TheMealDB / Edamam / Spoonacular)      │
│   • normalizeEdamamRecipe() → common shape                    │
│   • In-memory caches (Map)                                    │
│   • Filter translation + client-side matching                 │
│   • Graceful fallback to src/indianRecipes.js                 │
└───────┬───────────────┬───────────────┬───────────────────────┘
        │               │               │
        ▼               ▼               ▼
   TheMealDB        Edamam         Local dataset
   (free API)       (nutrition)    (20 recipes)
```

---

## 3. Application Bootstrap

```
index.js
  └─ registerRootComponent(App)          // Expo entry
      └─ App.js
          └─ <AppNavigator />
              └─ NavigationContainer
                  └─ Stack.Navigator
                      ├─ Splash
                      ├─ Home
                      ├─ Search
                      └─ Details
```

- All screens set `headerShown: false` and draw their own headers.
- Splash uses `navigation.replace('Home')` so it is removed from the back stack.

---

## 4. Navigation

| From → To | Params | Why |
|---|---|---|
| Splash → Home | — (`replace`) | Remove splash from history |
| Home → Search | `{ query }` | Pass typed search text |
| Home → Search | `{ query: '', filterId }` | Category card tapped |
| Home/Search → Details | `{ recipeId, recipe? }` | `recipe` avoids a refetch for local/Edamam items |

`src/AppNavigator.jsx` creates a single native stack with React Navigation v7.

---

## 5. Screen Responsibilities

### Splash — `screens/Splash.js`
- Branding + animation (`react-native-animatable`).
- 1.2 s timer → `navigation.replace('Home')`, timer cleaned up on unmount.

### Home — `screens/Home.js`
- Hero banner + search box.
- Debounced (250 ms) live suggestions from TheMealDB + local fuzzy search.
- 8-category carousel from `src/data.js`.
- Trending recipes with one automatic retry.
- Healthy recipes from TheMealDB "Seafood" category.

### Search — `screens/search.js`
- Query + 4 filter groups: **dish type, cuisine, health, diet**.
- Draft filters inside a modal; applied only on "Apply Filters".
- Merges local + TheMealDB + Edamam results and dedupes by `idMeal`.
- Hydrates missing ingredient data with a **worker pool of 8**.
- Applies client-side filter matching (`AND` across groups, `OR` within a group).
- Supports "Load More" via Edamam's `_links.next.href`.
- Falls back to built-in recipes on total failure.

### Details — `screens/Details.js`
- Uses a passed recipe object when available, otherwise fetches by id.
- Shows nutrition (real for Edamam, estimated otherwise), tags, tabs
  (Health, Cautions, Ingredients, Diet, Meal Type, Cuisines, Dish Type),
  ingredients, instructions, and an external source link.

---

## 6. Data Flow (Search Example)

```
User types query
      │
      ▼
useEffect (debounce 250 ms)
      │
      ▼
runSearch()
      │
      ├── searchMeals(query)                     → TheMealDB
      ├── searchRecipesWithFilters(query, ...)   → local + Edamam
      │
      ▼
uniqueRecipes()  (dedupe by idMeal via Map)
      │
      ▼
loadRecipeDetailsForFilters()  (worker pool, max 8)
      │
      ▼
recipeMatchesFilters()  (client-side heuristic filter)
      │
      ▼
setRecipes()  → React re-render
```

On any thrown error → local Indian recipes are shown with a notice.

---

## 7. The Normalization (Adapter) Pattern

Different APIs return different shapes. The app maps **everything** to a TheMealDB-like object so the UI has one contract:

```js
// Edamam → common shape
{
  idMeal: `edamam-${encodeURIComponent(recipe.uri)}`,
  isEdamam: true,
  strMeal: recipe.label,
  strMealThumb: recipe.image,
  strCategory: recipe.dishType?.[0] || recipe.mealType?.[0] || 'Recipe',
  strArea: recipe.cuisineType?.[0] || region,
  strTags: [...healthLabels, ...dietLabels].join(', '),
  strInstructions: 'Full instructions available from <source>.',
  sourceUrl, recipeSource, calories, totalWeight,
  strIngredient1..N, strMeasure1..N
}
```

**Benefit:** adding/replacing a provider only touches `src/api.js`; screens stay unchanged.

---

## 8. Caching

| Cache | Scope | Key | Purpose |
|---|---|---|---|
| `indianMealCache` | Module (app lifetime) | `filterId` | Edamam Indian results per category |
| `healthRecipeCache` | Module | `diet:labels` | Health suggestion results |
| `filterRecipeCache` | `useRef` in Search | `filterId` | Category results |
| `recipeDetailsCache` | `useRef` in Search | `recipeId` | Hydrated recipe details |

`useRef` is used instead of state so cache writes do not trigger re-renders.

---

## 9. Filtering Strategy

Filters are applied in **two layers**:

1. **Server-side (Edamam):** health/diet labels are whitelisted and translated
   (`ketogenic → keto-friendly`, `low-fodmap → fodmap-free`).
2. **Client-side (all providers):** ingredient-keyword heuristics for
   vegetarian, vegan, pescatarian, gluten-free, dairy-free, nut-free,
   low-carb, high-protein, low-sodium, etc.

Semantics: **`AND` across filter groups, `OR` within a group.** For example,
`(Cuisine: Indian OR Italian) AND (Health: Vegan OR Gluten-Free)`.

Multiple values in the same group are intentionally **not** sent to Edamam
(which would AND them); they are resolved client-side instead.

---

## 10. Error Handling & Resilience

| Failure | Behaviour |
|---|---|
| Edamam not configured | Use TheMealDB + local recipes; show nutrition disclaimer |
| Edamam request fails | Catch, show notice, continue with other sources |
| All search sources fail | Show built-in Indian recipes |
| Trending fails/empty | Retry once after 1.2 s, then show retry button |
| Recipe details fail | "Recipe details are unavailable." |
| Image missing | Recipe filtered out |
| Unmounted async | `ignore` flag guard in every effect |
| Slow network | axios timeouts (10–15 s) |

---

## 11. Performance Techniques

- Parallel requests with `Promise.all`.
- Bounded concurrency (8) for detail hydration.
- Debounced input (250 ms).
- `Map`-based deduplication and caching.
- Skip refetch by passing the full recipe to Details.
- Conditional loading/error states and skeleton placeholders.
- `slice()` limits on suggestion/health lists.

**Known performance debt:**
- `ScrollView + .map()` instead of `FlatList`/`FlashList` (no virtualization).
- No `React.memo` / `useMemo` / `useCallback` on heavy computations.
- No image caching library.
- No request cancellation (`AbortController`).

---

## 12. Folder Structure

```
ReciepeFinder/
├── App.js                  # Root component
├── index.js                # Expo entry
├── app.json                # Expo config
├── assets/                 # Static images/icons
├── screens/                # UI screens (4)
└── src/
    ├── AppNavigator.jsx    # Navigation wiring
    ├── api.js              # Service layer (the core)
    ├── key.js              # Config: URLs, endpoints, env keys
    ├── data.js             # Filter constants
    └── indianRecipes.js    # Local dataset + fuzzy search
```

---

## 13. Key Design Decisions & Tradeoffs

| Decision | Why | Tradeoff |
|---|---|---|
| Single service layer (`api.js`) | One place for networking/normalization | Large file (~515 lines) |
| Normalize all providers to one shape | UI independent of providers | Mapping code + data loss risk |
| Local dataset fallback | App works without keys / offline-ish | Bundled data can become stale |
| React Navigation stack | Simple, well-known, flexible | `AGENTS.md` suggests Expo Router |
| Local component state | Appropriate for app size | No global cache/favourites |
| `EXPO_PUBLIC_` env keys | Simple setup | Keys visible in the bundle |
| Client-side filter heuristics | Works for providers without labels | False positives possible |

---

## 14. Extension Points

- **Add a provider:** implement a fetch + normalize function in `api.js`, merge into `searchRecipesWithFilters` / `getMealsForFilter`.
- **Add a filter:** extend `src/data.js` and the matching logic in `screens/search.js`.
- **Add a screen:** register it in `src/AppNavigator.jsx`.
- **Add persistence:** introduce `AsyncStorage`/`expo-sqlite` or React Query.
- **Add global state:** introduce Context/Zustand and move caches/favourites there.

---

## 15. Future Architecture

Recommended evolution for production scale:

```
UI (React Native)
   ↓
Data-fetching layer (React Query / TanStack Query)
   ↓
Backend proxy (serverless)  ← keeps API keys secret, rate limiting, caching
   ↓
TheMealDB / Edamam / Spoonacular
```

Plus: `FlatList`/`FlashList`, `expo-image`, TypeScript, tests, and an error boundary.
