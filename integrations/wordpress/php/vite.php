<?php
/**
 * Optional Vite asset loader for a WordPress theme.
 *
 * Requires WordPress 6.5+ for wp_enqueue_script_module().
 */

declare(strict_types=1);

if (!defined('ABSPATH')) {
	exit;
}

if (!defined('FRONTEND_KIT_VITE_BUILD_PATH')) {
	define('FRONTEND_KIT_VITE_BUILD_PATH', get_theme_file_path('assets/frontend'));
}

if (!defined('FRONTEND_KIT_VITE_BUILD_URI')) {
	define('FRONTEND_KIT_VITE_BUILD_URI', get_theme_file_uri('assets/frontend'));
}

if (!defined('FRONTEND_KIT_VITE_ENTRY')) {
	define('FRONTEND_KIT_VITE_ENTRY', 'integrations/wordpress/main.ts');
}

/**
 * Join a base URI and a Vite manifest path.
 */
function frontend_kit_vite_uri(string $base_uri, string $file): string {
	return untrailingslashit($base_uri) . '/' . ltrim($file, '/');
}

/**
 * Collect CSS for an entry and all of its static imports.
 *
 * @param array<string, array<string, mixed>> $manifest Vite manifest.
 * @return list<string>
 */
function frontend_kit_vite_css(array $manifest, string $entry_key): array {
	$seen_chunks = array();
	$seen_css    = array();
	$css         = array();

	$append_css = static function (array $chunk) use (&$seen_css, &$css): void {
		foreach (($chunk['css'] ?? array()) as $css_file) {
			if (is_string($css_file) && !isset($seen_css[$css_file])) {
				$seen_css[$css_file] = true;
				$css[]               = $css_file;
			}
		}
	};

	if (!isset($manifest[$entry_key]) || !is_array($manifest[$entry_key])) {
		return $css;
	}

	$seen_chunks[$entry_key] = true;
	$append_css($manifest[$entry_key]);

	$walk_imports = static function (string $key) use (&$walk_imports, &$seen_chunks, $append_css, $manifest): void {
		if (isset($seen_chunks[$key]) || !isset($manifest[$key]) || !is_array($manifest[$key])) {
			return;
		}

		$seen_chunks[$key] = true;
		$chunk             = $manifest[$key];

		foreach (($chunk['imports'] ?? array()) as $import_key) {
			if (is_string($import_key)) {
				$walk_imports($import_key);
			}
		}

		$append_css($chunk);
	};

	foreach (($manifest[$entry_key]['imports'] ?? array()) as $import_key) {
		if (is_string($import_key)) {
			$walk_imports($import_key);
		}
	}

	return $css;
}

/**
 * Read and decode the production Vite manifest.
 *
 * @return array<string, array<string, mixed>>|null
 */
function frontend_kit_vite_manifest(): ?array {
	$manifest_path = untrailingslashit((string) FRONTEND_KIT_VITE_BUILD_PATH) . '/manifest.json';
	if (!is_readable($manifest_path)) {
		trigger_error('Frontend Kit: Vite manifest not found at ' . $manifest_path, E_USER_WARNING);
		return null;
	}

	$contents = file_get_contents($manifest_path);
	$manifest = is_string($contents) ? json_decode($contents, true) : null;
	if (!is_array($manifest) || JSON_ERROR_NONE !== json_last_error()) {
		trigger_error('Frontend Kit: invalid Vite manifest at ' . $manifest_path, E_USER_WARNING);
		return null;
	}

	return $manifest;
}

/**
 * Enqueue Vite dev modules or production manifest assets.
 */
function frontend_kit_enqueue_vite_assets(): void {
	if (!function_exists('wp_enqueue_script_module')) {
		trigger_error('Frontend Kit requires WordPress 6.5+ for script modules.', E_USER_WARNING);
		return;
	}

	$dev_server = defined('FRONTEND_KIT_VITE_DEV_SERVER')
		? untrailingslashit((string) FRONTEND_KIT_VITE_DEV_SERVER)
		: '';

	if ('' !== $dev_server) {
		wp_enqueue_script_module('frontend-kit-vite-client', $dev_server . '/@vite/client', array(), null);
		wp_enqueue_script_module(
			'frontend-kit-app',
			$dev_server . '/integrations/wordpress/main.ts',
			array(),
			null
		);
		return;
	}

	$manifest = frontend_kit_vite_manifest();
	$entry_key = (string) FRONTEND_KIT_VITE_ENTRY;
	if (null === $manifest || !isset($manifest[$entry_key]) || !is_array($manifest[$entry_key])) {
		trigger_error('Frontend Kit: entry not found in Vite manifest: ' . $entry_key, E_USER_WARNING);
		return;
	}

	foreach (frontend_kit_vite_css($manifest, $entry_key) as $index => $css_file) {
		wp_enqueue_style(
			'frontend-kit-' . (string) $index,
			frontend_kit_vite_uri((string) FRONTEND_KIT_VITE_BUILD_URI, $css_file),
			array(),
			null
		);
	}

	$entry_file = $manifest[$entry_key]['file'] ?? null;
	if (!is_string($entry_file)) {
		trigger_error('Frontend Kit: entry file missing in Vite manifest.', E_USER_WARNING);
		return;
	}

	wp_enqueue_script_module(
		'frontend-kit-app',
		frontend_kit_vite_uri((string) FRONTEND_KIT_VITE_BUILD_URI, $entry_file),
		array(),
		null
	);
}

add_action('wp_enqueue_scripts', 'frontend_kit_enqueue_vite_assets');
