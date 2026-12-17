# rels-scripts

Shared toolchain scripts for RELS repositories.

This package provides the common development, test, lint, formatting, build, and dev-server
behavior used by projects such as `rels-lib` and `rels-web`.

## Requirements

- Node.js `>=20`
- Package manager: `pnpm`

## What it provides

- `rels-scripts start`, `rels-scripts dev`, or `rels-scripts serve`
  - Vite development server by default
- `rels-scripts build`
  - production build pipeline
- `rels-scripts test`
  - repo test runner
- `rels-scripts lint`
  - repo lint runner
- `rels-scripts format`
  - repo formatting runner
- `rels-scripts commit-msg`
  - conventional commit validation
- `rels-scripts init`
  - local repo bootstrap for Husky/editor setup

## Common consumer usage

Typical consuming repo scripts look like:

```json
{
  "scripts": {
    "start": "rels-scripts start",
    "build": "rels-scripts build",
    "test": "rels-scripts test",
    "lint": "rels-scripts lint",
    "format": "rels-scripts format",
    "prepare": "rels-scripts init"
  }
}
```

## Dev server behavior

The webpack development server is configured for RELS-style local development:

- HTTPS is enabled
- static assets can be served from `public/`
- `node_modules/rels-assets/assets` is served when present
- history API fallback is enabled for app routes

### HMR

Hot Module Replacement is now opt-in.

Default behavior:

- `hot: false`
- `liveReload: true`

Opt in with:

```bash
RELS_HMR=true rels-scripts start
```

This exists because some consumers were loading the webpack dev client with HMR effectively
disabled, which created browser console noise without any real development benefit.

## Bundler Selection

`rels-scripts` supports both **Vite** (default) and **webpack** as a compatibility bundler.

### Using Vite (default)

```bash
npm run dev
npm run build
```

For production builds, Vite uses the app's root `index.html` and its module
scripts. If that file is absent, `rels-scripts build` uses `public/index.html`
as a Webpack-style template and injects `src/index.js` in memory. No duplicate
HTML or source edits are needed. Use a root entry if you supply your own module
script. The fallback is build-only; it does not change the dev server or emit
Webpack's `asset-manifest.json`.

### Using webpack compatibility mode

```bash
BUNDLER=webpack npm start
BUNDLER=webpack npm run build
```

Vite is now the default. Existing consumers can force webpack temporarily with
`BUNDLER=webpack` while they complete migration.

### Vite-specific features

- Faster cold start in development (2-3x improvement)
- Faster HMR when `RELS_HMR=true` (5-10x improvement)
- Native ESM support
- Better tree-shaking in production

### Webpack vs Vite compatibility

Both bundlers support:
- HTTPS dev server
- Environment variables from `.env` files (RELS_* prefix)
- SVG as React components
- CSS/SCSS modules
- Public folder serving
- Service workers (optional)
- Semantic versioning integration
- Handlebars templates
- rels-assets serving
- Proxy support

For migration guidance and troubleshooting, see [docs/VITE_MIGRATION.md](docs/VITE_MIGRATION.md).

## Local verification

Run the rels-scripts smoke tests:

```bash
npm test
```

Useful local commands:

```bash
npm test
npm run lint
npm run format
```

## Releasing

Consumers install rels-scripts from git tags (`#vX.Y.Z`). Keep `package.json`
`version` equal to the tag:

1. Set `"version": "X.Y.Z"` in `package.json` in the release commit.
2. Tag that commit `vX.Y.Z` and push the tag.

CI fails a pushed `v*` tag whose name does not match `package.json`.

This matters for consumers. Several rels-\* packages depend on rels-scripts at
different tags, and pnpm's hoisted linker (`node-linker=hoisted`) treats copies
with the same `name@version` as one package. While every tag said `1.0.0`, a
consumer could silently run an older rels-scripts than the tag it pinned.

## Notes for consumers

- Git-hosted consumers should avoid relying on package-level `prepare` scripts for heavyweight setup.
- If a consumer needs repo bootstrap, prefer an explicit local script such as `setup` or `init`.
- If local asset URLs fall through to SPA HTML, check that the consuming repo has populated
  `node_modules/rels-assets/assets`.

## Further reference

See [docs/MODERNIZATION_NOTES.md](/Users/joeyw/public_html/rels-scripts/docs/MODERNIZATION_NOTES.md)
for recent improvements, known seams, and next modernization work.
