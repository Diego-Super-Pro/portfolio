<?php
/**
 * Plugin Name: Featured Products for WooCommerce
 * Description: A Gutenberg block that displays featured WooCommerce products.
 * Version: 1.1.0
 * Requires at least: 6.5
 * Requires PHP: 7.4
 * Requires Plugins: woocommerce
 * License: GPL-2.0-or-later
 * Text Domain: portfolio-featured-products
 */

defined( 'ABSPATH' ) || exit;

require_once __DIR__ . '/render.php';

add_action( 'init', 'portfolio_featured_products_register' );

function portfolio_featured_products_register() {
	wp_register_script(
		'portfolio-featured-products-editor',
		plugins_url( 'editor.js', __FILE__ ),
		array( 'wp-api-fetch', 'wp-blocks', 'wp-block-editor', 'wp-components', 'wp-element', 'wp-i18n', 'wp-server-side-render' ),
		'1.1.0',
		true
	);

	register_block_type(
		__DIR__,
		array( 'render_callback' => 'portfolio_featured_products_render' )
	);
}
