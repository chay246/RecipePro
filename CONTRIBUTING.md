# Contributing

Thanks for your interest in Recipe Pro!

## Getting started

```bash
npm install
npm start          # or: npm run android / npm run ios / npm run web
```

Optional: copy `.env.example` to `.env.local` and add your Edamam credentials.

## Before opening a pull request

```bash
npm run lint
```

Also check that the app still runs on at least one platform, and that you did not commit any secrets or `.env` files.

## Guidelines

- Keep changes focused and describe them clearly in the PR.
- Follow the existing folder structure and style patterns.
- Put networking/normalization logic in `src/api.js`, not in screens.
- Add a comment when a heuristic or fallback is not obvious.
- Do not commit API keys, `.env.local`, or build output.

## Reporting bugs

Open an issue with:
- Steps to reproduce
- Expected vs actual behaviour
- Platform (Android / iOS / web) and version
- Screenshots or logs if possible

For security issues, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.
