# Framework presets

React TypeScript and Vue TypeScript are isolated npm workspaces under `presets/`. Their package manifests own all framework dependencies; the base `frontend-kit` package remains framework-agnostic.

Both presets:

- import the shared `src/styles/main.scss` entry instead of copying foundation, tokens, themes, or demo styles;
- expose the shared root `public/` directory through Vite;
- delegate fonts and images to the root `npm run assets` command;
- use the official Vite framework plugin;
- have independent `dev`, `typecheck`, `build`, and `preview` scripts.

From the repository root:

```sh
npm run dev --workspace @frontend-kit/react-ts
npm run dev --workspace @frontend-kit/vue-ts
npm run check:presets
npm run build:presets
```

The root `npm run check` includes type checking for both workspaces. Framework hooks, components, and adapters belong inside their preset and must not be moved into `src/lib` or `src/styles/foundation`.
