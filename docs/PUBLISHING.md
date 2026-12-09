# Publishing Guide — Putting Recipe Pro on GitHub

This guide walks you through publishing this app as a standalone GitHub repository.

> **TL;DR:** `ReciepeFinder/` is currently a folder inside a larger repo (`ReactNativeProj`). To publish only this app, copy it to its own folder, initialize git there, and push.

---

## 0. Pre-flight checks (do this first)

```bash
cd ReciepeFinder
npm run lint
```

Make sure:
- [ ] No real secrets in the repo. Real keys belong only in `.env.local` (git-ignored).
- [ ] `.env.local` is **not** tracked.
- [ ] `node_modules/`, `.expo/`, `dist/` are not tracked.
- [ ] `README.md`, `ARCHITECTURE.md`, `SECURITY.md`, `LICENSE` look good.

Check what git would stage:

```bash
git status --short
git check-ignore -v .env.local node_modules dist .expo
```

Search for accidental secrets:

```bash
git grep -n -i "app_key\|api_key\|secret\|password" -- . ':!package-lock.json'
```

---

## 1. Publish as a standalone repository (recommended)

### Windows (PowerShell)

```powershell
# 1. Copy the app out of the parent repo (avoids nested git issues)
Copy-Item -Recurse -Force "C:\Users\HP\ReactNativeProj\ReciepeFinder" "C:\Users\HP\recipe-finder"

# 2. Go to the new folder
cd C:\Users\HP\recipe-finder

# 3. Initialize git
git init
git add .
git status          # confirm node_modules / .expo / dist / .env.local are NOT listed
git commit -m "Initial commit: Recipe Pro - React Native recipe finder"
git branch -M main
```

### Create the empty repo on GitHub

1. Open <https://github.com/new>
2. Repository name: **`recipe-finder`**
3. Visibility: **Public**
4. Do **not** initialize with README / .gitignore / license (we already have them)
5. Click **Create repository**

### Push

```bash
git remote add origin https://github.com/<your-github-username>/recipe-finder.git
git push -u origin main
```

Replace `<your-github-username>` with your GitHub username.

If you use SSH instead of HTTPS:

```bash
git remote add origin git@github.com:<your-github-username>/recipe-finder.git
git push -u origin main
```

---

## 2. Alternative: publish the whole monorepo

If you want to show `ReciepeFinder/`, `Navigation/`, and the playground together:

```bash
cd C:\Users\HP\ReactNativeProj
git add .
git commit -m "Add React Native projects"
git branch -M main
git remote add origin https://github.com/<your-github-username>/<repo-name>.git
git push -u origin main
```

Then add a root `README.md` that links to each sub-project.

---

## 3. Post-publish checklist on GitHub

- [ ] Repo **About** description: "Cross-platform recipe finder built with React Native + Expo"
- [ ] Add topics: `react-native`, `expo`, `recipe-app`, `javascript`, `edamam`, `themealdb`, `react-navigation`
- [ ] Add 2–3 screenshots to `docs/screenshots/` and embed them in `README.md`
- [ ] Replace the GitHub username placeholder in `README.md`
- [ ] Enable **Settings → Code security → Dependabot alerts**
- [ ] Enable **Secret scanning** and **Push protection**
- [ ] Pin the repo on your GitHub profile
- [ ] Add the repo link to your resume/LinkedIn

---

## 4. Updating later

```bash
git add .
git commit -m "Describe your change"
git push
```

---

## 5. Common problems

| Problem | Fix |
|---|---|
| `src refspec main does not match any` | You haven't committed yet: `git add . && git commit -m "init"` |
| `remote origin already exists` | `git remote set-url origin <url>` |
| `! [rejected] main -> main (fetch first)` | `git pull --rebase origin main` then `git push` |
| `node_modules` got committed | Remove it: `git rm -r --cached node_modules`, keep it in `.gitignore`, commit |
| `.env.local` got committed | Rotate the keys immediately, then `git rm --cached .env.local` and commit |
| Line-ending warnings on Windows | Optional: `git config --global core.autocrlf true` |
