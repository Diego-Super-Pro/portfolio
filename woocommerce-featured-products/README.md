# Featured Products for WooCommerce

A standalone Gutenberg block for curating featured WooCommerce products. The React inspector searches WooCommerce categories with debounced requests and cancels stale searches. Editors can select multiple categories, filter offers, change the product order, and configure the heading, item limit, and grid columns. The preview and public page share the same PHP renderer.

## Try it

1. Copy this directory into `wp-content/plugins/` on WordPress 6.5+ with PHP 7.4+ and an active WooCommerce installation that provides the Store API.
2. Activate Featured Products for WooCommerce. Create featured and regular products across two categories, with different prices and at least one active sale.
3. Insert **Featured Products** in Gutenberg. Search and select both categories. Remove one and verify that the preview and public page show featured products only in the remaining category.
4. Toggle **Only products on sale**, compare both price sort orders, and change the heading, limit and columns. Save and reopen the editor to verify that settings persist.
5. Try a search with no results and verify that an existing selection can still be removed. If a saved block uses the original category field, its category remains active until the selection changes.

The editor uses WordPress-provided React packages and requires no build step. WooCommerce handles storefront visibility, queries, and product templates. This sample was built with AI assistance.

## Automated checks

Run `node --test editor.test.js` in this directory. The tests cover dynamic registration, preview attributes, and multi-category editor controls. For storefront acceptance, also switch between matching any or all categories and test the empty-results message with a category containing no featured products.
