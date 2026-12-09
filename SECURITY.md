# Security Policy — Recipe Pro (Recipe Finder)

## Supported Versions

| Version | Supported |
|---|---|
| `1.0.x` (current) | ✅ |
| `< 1.0` | ❌ |

---

## Reporting a Vulnerability

If you find a security issue, please **do not open a public issue**.

Instead, email the maintainer at:

> **parikshitnarayanji@gmail.com**

Include:
- A description of the issue
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

You can expect an acknowledgement within **48 hours** and a status update within **7 days**.

---

## Secrets & Environment Variables

### The client-side key problem

This app uses Expo's `EXPO_PUBLIC_*` variables:

```env
EXPO_PUBLIC_EDAMAM_APP_ID=...
EXPO_PUBLIC_EDAMAM_APP_KEY=...
```

> ⚠️ **`EXPO_PUBLIC_*` values are embedded into the JavaScript bundle.** Anyone who downloads the app or the web build can extract them. They are **not** secret in the traditional sense.

This is acceptable for a **demo / portfolio app** on a free API tier, but it is **not** acceptable for a production app with paid or sensitive credentials.

### Recommended production approach

```
Mobile app
   ↓ (no API key)
Your backend / serverless function  ← stores Edamam key server-side
   ↓
Edamam API
```

Benefits:
- Keys never reach the client
- Central rate limiting
- Response caching
- Easier key rotation

### Rules

1. **Never commit** `.env`, `.env.local`, or any file containing real keys.
2. Use `.env.example` (already provided) to document required variables.
3. If a key is ever committed or leaked, **rotate it immediately** in the provider dashboard.
4. Keep `src/key.js` free of real secrets (it currently uses placeholders / env lookups).
5. Do not paste keys into issues, PRs, screenshots, or chat.

`.gitignore` ignores `.env` and `.env.*` (except `.env.example`).

---

## Third-Party Services & Data

| Service | Data sent | Notes |
|---|---|---|
| TheMealDB | Search terms | Public, no key |
| Edamam | Search terms + diet/health filters | Optional key |
| Unsplash | Image requests (no user data) | Public CDN |
| Spoonacular | None (disabled) | Placeholder key |

- The app does **not** collect accounts, passwords, or personal data.
- No analytics, no tracking, no advertising SDKs.
- No user data is stored on a server (the app has no backend).
- All state is in-memory and resets when the app closes.

---

## Input Handling

- User input is only used as API query parameters or in local string matching.
- No SQL, shell, `eval`, or dynamic code execution is used.
- External links are opened with `Linking.openURL` inside a `try/catch` with an `Alert` fallback.
- Edamam pagination URLs are validated against the expected **origin and path** before being followed (prevents redirecting requests to arbitrary hosts).

---

## Dependency Audit

Run these before releases and periodically:

```bash
# Node dependency vulnerabilities
npm audit

# Attempt automatic fixes (review the diff first)
npm audit fix

# Expo dependency / config health
npx expo-doctor

# Check SDK-compatible package versions
npx expo install --check

# Lint
npm run lint
```

### Recommended automation

- Enable **GitHub Dependabot** alerts and security updates.
- Add **secret scanning** / push protection in the GitHub repository settings.
- Add a CI workflow that runs `npm ci`, `npm audit --audit-level=high`, `npm run lint`, and `npx expo-doctor`.

---

## Known Security Limitations

| Limitation | Risk | Mitigation |
|---|---|---|
| API keys in client bundle | Medium | Backend proxy; free-tier keys only |
| No backend / auth | Low | No user data to protect yet |
| Heuristic nutrition/filters | Low (correctness, not security) | Label estimates clearly; add disclaimers |
| No certificate pinning | Low | Default OS TLS is sufficient for this app |
| No rate limiting in-app | Low | Debounce + cache; add server-side limits with proxy |

---

## Secure Development Checklist

- [ ] `.env` / `.env.local` are **not** tracked by git
- [ ] No real secrets in source, commits, or build output
- [ ] `npm audit` shows no high/critical issues
- [ ] `npx expo-doctor` passes
- [ ] `npm run lint` passes
- [ ] Dependencies are pinned to SDK-compatible versions (`npx expo install`)
- [ ] External links are opened safely
- [ ] Provider API keys are rotated if exposed

---

## Disclaimer

This app provides recipe and nutrition information for **informational purposes only**. Nutrition values for non-Edamam recipes are estimates, and health/diet matching is heuristic. Always verify ingredients and consult a qualified professional for medical or allergy-related dietary decisions.
