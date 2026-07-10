# Style system

The style system has two deliberately separate entry points.

`src/styles/foundation/_index.scss` is the public Sass API. It forwards compile-time configuration, functions, and mixins and emits no CSS. Component styles consume it with `@use "../foundation" as foundation` (using the appropriate relative path) and call namespaced members such as `foundation.rem(16)`.

`src/styles/foundation/preset.scss` emits the default token set, reset, base rules, accessibility helpers, and the supported `.container` utility. Application `main.scss` composes that preset with a selected theme and application styles.

Foundation code is framework-agnostic. Framework components, product selectors, product copy, and brand values belong outside `foundation/`.

## Adding styles

1. Reuse an existing semantic custom property.
2. If no semantic role fits, add the smallest reusable role to the semantic token layer.
3. Add a component token only when semantic tokens cannot express the component cleanly.
4. Keep raw colors in token or theme files.
5. Cover focus-visible, disabled, and reduced-motion behavior where relevant.
