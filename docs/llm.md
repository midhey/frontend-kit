# LLM contribution guide

Start by reading the root `AGENTS.md`. Before changing styles, inspect the token files and public foundation entry point.

Prefer this pattern:

```scss
@use "../foundation" as foundation;

.notice {
  padding: foundation.rem(16);
  color: var(--color-text);
  background: var(--color-surface);
  border: 0.0625rem solid var(--color-border);
}
```

Do not deep-import `foundation/tools` or place a raw color in application styles. If a theme needs another value, name it for its semantic role rather than its appearance. Keep generated files untouched and finish material work by running `npm run check` and `npm run build`.
