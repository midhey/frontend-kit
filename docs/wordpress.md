# WordPress integration

The optional WordPress mode builds the Vanilla TypeScript entry into `dist/wordpress/`. It does not add WordPress assumptions to foundation, DOM utilities, or framework presets.

## Requirements

- WordPress 6.5 or newer, for `wp_enqueue_script_module()`.
- A theme template containing `<div id="app"></div>` for the reference application.
- Node.js and npm versions supported by the root project.

## Production

Run:

```sh
npm run build:wordpress
```

The command clears only `dist/wordpress/`, updates the integration's ignored asset staging directory through the manifest-backed shared CLI tools, then creates:

```text
dist/wordpress/
├── manifest.json
├── assets/
├── fonts/       # when font sources exist
└── images/      # when image sources exist
```

Copy this directory to `assets/frontend/` in the WordPress theme. Copy `integrations/wordpress/php/vite.php` into the theme and require it from `functions.php`:

```php
require_once get_theme_file_path('inc/vite.php');
```

The helper recursively reads CSS for the entry and its static imports, then enqueues the hashed CSS and JavaScript module declared by `manifest.json`. Override these constants before requiring the helper if the deployment paths differ:

```php
define('FRONTEND_KIT_VITE_BUILD_PATH', get_theme_file_path('assets/frontend'));
define('FRONTEND_KIT_VITE_BUILD_URI', get_theme_file_uri('assets/frontend'));
define('FRONTEND_KIT_VITE_ENTRY', 'integrations/wordpress/main.ts');
```

## Development server

Start Vite:

```sh
FRONTEND_KIT_WORDPRESS_ORIGIN=http://localhost:8080 npm run dev:wordpress
```

Before requiring the PHP helper in a local theme, define the matching server URL:

```php
define('FRONTEND_KIT_VITE_DEV_SERVER', 'http://localhost:5173');
require_once get_theme_file_path('inc/vite.php');
```

The helper enqueues `/@vite/client` and `/integrations/wordpress/main.ts` as WordPress script modules. Set `FRONTEND_KIT_VITE_ORIGIN` when a different Vite host or port is required:

```sh
FRONTEND_KIT_VITE_ORIGIN=http://127.0.0.1:5174 \
FRONTEND_KIT_WORDPRESS_ORIGIN=http://example.test \
npm run dev:wordpress
```

Do not enable `FRONTEND_KIT_VITE_DEV_SERVER` in production.

The Vanilla build uses `dist/vanilla/`, so running `npm run build` after this command does not remove the WordPress manifest or hashed assets.
