# Featured Products for WooCommerce

A standalone WordPress plugin that adds the **Featured Products** Gutenberg block. Its React editor controls set a category slug and a product limit. PHP delegates product queries and templates to WooCommerce's built-in products shortcode.

## Install and try it

1. Copy this entire directory into `wp-content/plugins/` on a WordPress 6.5+ installation running PHP 7.4+.
2. Activate WooCommerce and Featured Products for WooCommerce.
3. Create published products in two categories. Mark at least one product in each category as featured and leave one product unfeatured.
4. Add the **Featured Products** block to a page. Leave the category empty to see featured products from both categories, then enter a category slug and check the preview and published page.
5. Set the maximum to 1 and verify that at most one product appears. Enter an unknown slug and verify that the block renders no products.

The editor uses WordPress-provided JavaScript packages and requires no build step. This sample was built with AI assistance.
