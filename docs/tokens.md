# Tokens

Tokens are CSS custom properties so themes can change at runtime without recompiling component or application styles.

- Primitive tokens contain raw palette, spacing, radius, timing, and sizing values. Application styles should not consume palette primitives directly.
- Semantic tokens describe roles such as background, surface, text, border, action, focus, success, warning, and danger. These are the default choice for application styles.
- Component tokens should be introduced only for a real component need that semantic roles cannot express.

The default values live in `src/styles/foundation/tokens/`. Theme overrides live in `src/styles/themes/`. The demo night theme changes only semantic values; its application selectors remain unchanged.

Sass variables are reserved for compile-time configuration and calculations, including content width, gutters, breakpoints, and the root size used by `rem()`.
