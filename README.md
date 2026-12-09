# 🍳 Recipe Pro — Recipe Finder

A cross-platform **recipe discovery app** built with **React Native + Expo**. Search thousands of recipes, browse by meal category, apply dish/cuisine/health/diet filters, and view nutrition, ingredients, and cooking instructions — on Android, iOS, and the web.

![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

---

## ✨ Features

- 🔍 **Debounced live search** with instant suggestions (TheMealDB + built-in recipes)
- 🍱 **Browse by meal type** — breakfast, lunch, dinner, brunch, snack, tea time, dessert
- 🎛️ **Multi-select filters** — dish type, cuisine, health, and diet
- ♾️ **Pagination / Load More** for large result sets (Edamam)
- 🧠 **Offline-friendly fallback** — 20 built-in Indian recipes when APIs are unavailable
- 🥗 **Health & diet matching** using API labels + ingredient heuristics
- 🔥 **Trending & healthy sections** on the home screen
- 🧾 **Recipe details** — nutrition, cautions, diet, ingredients, instructions, source link
- 🎨 **Animations** with `react-native-animatable`
- 📱 **Cross-platform** — Android, iOS, and web via `react-native-web`
- 🌙 **Graceful degradation** — app stays usable without any API keys

---

## 📸 Screenshots

> Add your own screenshots here before publishing. Recommended structure:

| Home | Search + Filters | Recipe Details |
|---|---|---|
| `docs/screenshots/home.png` | `docs/screenshots/search.png` | `docs/screenshots/details.png` |

```md
<!-- Replace the paths below after adding images -->
![Home](docs/screenshots/home.png)
![Search](docs/screenshots/search.png)
![Details](docs/screenshots/details.png)
```

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native `0.88.1`, React `19.3.0` |
| Tooling / Build | Expo SDK `~58`, Metro, Babel |
| Navigation | React Navigation v7 (`@react-navigation/native`, `@react-navigation/stack`) |
| Networking | `axios`, native `fetch` |
| Animation | `react-native-animatable` |
| Web | `react-native-web` |
| Data sources | TheMealDB, Edamam Recipe API v2, built-in dataset |
| Quality | ESLint (`eslint-config-expo`), Prettier |

See **[ARCHITECTURE.md](ARCHITECTURE.md)** for the full design breakdown.

---

## 📚 Documentation

| Document | What's inside |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Layers, data flow, screens, caching, design decisions |
| [SECURITY.md](SECURITY.md) | Key handling, vulnerability reporting, audit commands |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Setup and contribution guidelines |
| [docs/PUBLISHING.md](docs/PUBLISHING.md) | Step-by-step GitHub publishing guide |
| [docs/screenshots/](docs/screenshots/) | How to add app screenshots |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js >= 22.11.0**
- npm (or bun/yarn)
- **Expo Go** app on your phone, or an Android emulator / iOS simulator
- Optional: Edamam developer account (free tier) for nutrition data

### 1. Install dependencies

```bash
cd ReciepeFinder
npm install
```

### 2. Configure environment (optional)

The app works without any keys. To enable **Edamam nutrition + verified health labels**:

```bash
cp .env.example .env.local
```

Then edit `.env.local`:

```env
EXPO_PUBLIC_EDAMAM_APP_ID=your_edamam_app_id
EXPO_PUBLIC_EDAMAM_APP_KEY=your_edamam_app_key
```

Get free credentials at <https://developer.edamam.com/>.

> ⚠️ `EXPO_PUBLIC_*` variables are bundled into the client app. Never use this pattern for sensitive production secrets — see **[SECURITY.md](SECURITY.md)**.

### 3. Run the app

```bash
npm start              # start Expo dev server
npm run android        # open on Android
npm run ios            # open on iOS
npm run web            # open in browser
```

### 4. Lint

```bash
npm run lint
```

---

## 📜 Available Scripts

| Script | What it does |
|---|---|
| `npm start` | Start the Expo dev server |
| `npm run android` | Start and open on Android |
| `npm run ios` | Start and open on iOS |
| `npm run web` | Start and open on web |
| `npm run lint` | Lint with ESLint (Expo config) |

---

## 📁 Project Structure

```
ReciepeFinder/
├── App.js                  # Root component → <AppNavigator />
├── index.js                # Expo entry point
├── app.json                # Expo app config
├── assets/                 # Icons, splash, food/search images
├── screens/
│   ├── Splash.js           # Splash screen
│   ├── Home.js             # Hero search, categories, trending, healthy
│   ├── search.js           # Search + filter modal + pagination
│   └── Details.js          # Recipe details, nutrition, tabs
├── src/
│   ├── AppNavigator.jsx    # Stack navigator (Splash → Home → Search → Details)
│   ├── api.js              # API adapters, caching, filtering, fallback
│   ├── key.js              # Base URLs, endpoints, environment keys
│   ├── data.js             # Filter option constants
│   └── indianRecipes.js    # 20 built-in recipes + fuzzy search
├── docs/                   # Publishing + screenshot guides
├── .github/workflows/      # CI (lint + expo-doctor)
├── ARCHITECTURE.md
├── SECURITY.md
├── CONTRIBUTING.md
└── LICENSE
```

---

## 🔌 Data Sources

| Provider | Used for | Requires key? |
|---|---|---|
| **TheMealDB** | Recipe search, categories, details, trending | ❌ No |
| **Edamam** | Nutrition, health/diet labels, pagination | ✅ Optional |
| **Built-in dataset** | Offline fallback + Indian recipes | ❌ No |
| **Spoonacular** | Scaffolded complex search (currently disabled) | ✅ Placeholder key |

All provider responses are normalized into a single recipe shape (`idMeal`, `strMeal`, `strMealThumb`, …) inside `src/api.js`, so screens never depend on a specific provider.

---

## 🔎 How Search Works

```
User types
   ↓ (250 ms debounce)
TheMealDB search  +  Local fuzzy search  +  Edamam (if configured)
   ↓
Normalize → Dedupe by idMeal → Optional detail hydration (max 8 parallel)
   ↓
Apply client-side filters (AND across groups, OR within group)
   ↓
Render results  |  On failure → built-in Indian recipes
```

---

## ⚠️ Known Limitations

- Recipe types/filters are heuristic when the provider does not expose labels.
- Nutrition for non-Edamam recipes is an **estimate** (clearly labeled "approx.").
- Spoonacular integration is scaffolded but disabled (placeholder key).
- No offline persistence or favourites yet (planned).
- API keys are client-side (`EXPO_PUBLIC_`) — fine for a demo, not for production.
- Lists use `ScrollView` + `.map()`; migrating to `FlatList`/`FlashList` is planned.

---

## 🔐 Security

Please read **[SECURITY.md](SECURITY.md)** for the security policy, key-handling guidance, and audit commands.

---

## 🗺️ Roadmap

- [ ] Migrate lists to `FlatList` / `FlashList` for virtualization
- [ ] Add TypeScript to the app
- [ ] Unit tests for API normalization, fuzzy search, and filters
- [ ] Favourites + offline persistence (`AsyncStorage` / `expo-sqlite`)
- [ ] Backend proxy for API keys
- [ ] `expo-image` for image caching
- [ ] Pull-to-refresh and richer skeletons
- [ ] Accessibility pass on every interactive element

---

## 👤 Author

**Parikshit Kumar**
- GitHub: [@your-github-username](https://github.com/your-github-username)
- Email: [parikshitnarayanji@gmail.com](mailto:parikshitnarayanji@gmail.com)

> Replace `your-github-username` with your actual GitHub username before publishing.

---

## 📄 License

Distributed under the **MIT License**. See **[LICENSE](LICENSE)**.
