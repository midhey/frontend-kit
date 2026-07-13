# Quality gates

`npm run check` is the CI-ready local quality gate. It runs:

1. Oxlint for JavaScript and TypeScript.
2. Stylelint with the maintained standard SCSS configuration.
3. The token boundary check across root and WordPress SCSS.
4. Node.js tests for font, image, file, and token behavior.
5. TypeScript type checking for browser entries, root/WordPress Vite configs, and framework presets.

Raw HEX, RGB/RGBA, and HSL/HSLA literals are allowed only below `src/styles/foundation/tokens/` and `src/styles/themes/`. The checker scans both `src/styles/` and `integrations/`, parsing SCSS declarations and at-rule parameters so selector text and comments do not produce false positives.
