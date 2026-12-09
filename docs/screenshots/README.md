# Screenshots

Add app screenshots here and reference them from the main `README.md`.

Recommended files:

| File | Screen | Suggested size |
|---|---|---|
| `home.png` | Home / hero search + categories | 1080 × 2340 |
| `search.png` | Search + filter modal | 1080 × 2340 |
| `details.png` | Recipe details + nutrition | 1080 × 2340 |

## How to capture

**Option A — Android emulator / physical device**

1. Run the app: `npm run android`
2. Take a screenshot:
   - Emulator: camera icon in the sidebar, or `adb exec-out screencap -p > home.png`
   - Phone: Power + Volume Down
3. Copy the image into this folder.

**Option B — iOS simulator**

```bash
npm run ios
# then: Cmd + S in the simulator (saves to Desktop)
```

**Option C — Web build (fastest)**

```bash
npm run web
```

Use your browser's device toolbar (responsive mode) at a phone resolution, then take a screenshot.

## Tips

- Use consistent device size and light theme.
- Crop out status bars if they look noisy.
- Keep file sizes small (PNG, ideally under 500 KB each).
- Do not include personal notifications or keys in screenshots.
