<?php
defined( 'ABSPATH' ) || exit;

function portfolio_featured_products_render( $attributes ) {
	if ( ! shortcode_exists( 'products' ) ) {
		return '';
	}

	$limit    = max( 1, min( 12, (int) ( $attributes['limit'] ?? 4 ) ) );
	$category = sanitize_title( $attributes['category'] ?? '' );
	$filter   = '';

	if ( '' !== $category ) {
		$term = get_term_by( 'slug', $category, 'product_cat' );
		if ( ! $term ) {
			return '';
		}

		$filter = sprintf( ' category="%s"', $category );
	}

	$products = do_shortcode(
		sprintf( '[products visibility="featured" limit="%d" columns="%d"%s]', $limit, min( 4, $limit ), $filter )
	);

	if ( '' === trim( $products ) ) {
		return '';
	}

	return '<div ' . get_block_wrapper_attributes() . '>' . $products . '</div>';
}
