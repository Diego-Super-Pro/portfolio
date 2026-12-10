<?php
defined( 'ABSPATH' ) || exit;

function portfolio_featured_products_render( $attributes ) {
	if ( ! shortcode_exists( 'products' ) ) {
		return '';
	}

	$limit   = max( 1, min( 12, (int) ( $attributes['limit'] ?? 4 ) ) );
	$columns = max( 1, min( 6, (int) ( $attributes['columns'] ?? 4 ) ) );
	$sorts   = array(
		'newest'     => array( 'date', 'DESC' ),
		'price-low'  => array( 'price', 'ASC' ),
		'price-high' => array( 'price', 'DESC' ),
		'popular'    => array( 'popularity', 'DESC' ),
	);
	list( $orderby, $order ) = $sorts[ $attributes['sort'] ?? 'newest' ] ?? $sorts['newest'];

	$categories = $attributes['categories'] ?? array();
	if ( empty( $categories ) && ! empty( $attributes['category'] ) ) {
		$categories = array( $attributes['category'] );
	}

	$filters = '';
	$operator = ( $attributes['categoryMatch'] ?? 'any' ) === 'all' ? 'AND' : 'IN';
	if ( ! empty( $categories ) ) {
		$slugs = array();
		foreach ( array_slice( $categories, 0, 20 ) as $category ) {
			if ( ! is_string( $category ) ) {
				continue;
			}

			$slug = sanitize_title( $category );
			if ( '' !== $slug && get_term_by( 'slug', $slug, 'product_cat' ) ) {
				$slugs[] = $slug;
			}
		}

		if ( empty( $slugs ) ) {
			return portfolio_featured_products_empty( $attributes );
		}

		$filters .= sprintf( ' category="%s" cat_operator="%s"', implode( ',', array_unique( $slugs ) ), $operator );
	}

	if ( ! empty( $attributes['onSale'] ) ) {
		$filters .= ' on_sale="true"';
	}

	$shortcode = sprintf(
		'[products visibility="featured" limit="%d" columns="%d" orderby="%s" order="%s"%s]',
		$limit, min( $columns, $limit ), $orderby, $order, $filters
	);

	$has_products = null;
	$remember_results = static function ( $results ) use ( &$has_products ) {
		if ( null === $has_products ) {
			$has_products = ! empty( $results->ids );
		}

		return $results;
	};

	add_filter( 'woocommerce_shortcode_products_query_results', $remember_results, PHP_INT_MAX );
	try {
		$products = do_shortcode( $shortcode );
	} finally {
		remove_filter( 'woocommerce_shortcode_products_query_results', $remember_results, PHP_INT_MAX );
	}

	if ( false === $has_products || '' === trim( $products ) ) {
		return portfolio_featured_products_empty( $attributes );
	}

	$heading = trim( $attributes['heading'] ?? '' );
	$title   = '' === $heading ? '' : '<h2>' . esc_html( $heading ) . '</h2>';

	return '<div ' . get_block_wrapper_attributes() . '>' . $title . $products . '</div>';
}

function portfolio_featured_products_empty( $attributes ) {
	$message = trim( $attributes['emptyMessage'] ?? '' );
	if ( '' === $message ) {
		return '';
	}

	return '<div ' . get_block_wrapper_attributes() . '><p>' . esc_html( $message ) . '</p></div>';
}
