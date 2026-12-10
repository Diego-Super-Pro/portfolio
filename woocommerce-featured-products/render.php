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
			return '';
		}

		$filters .= sprintf( ' category="%s" cat_operator="IN"', implode( ',', array_unique( $slugs ) ) );
	}

	if ( ! empty( $attributes['onSale'] ) ) {
		$filters .= ' on_sale="true"';
	}

	$products = do_shortcode(
		sprintf( '[products visibility="featured" limit="%d" columns="%d" orderby="%s" order="%s"%s]',
			$limit, min( $columns, $limit ), $orderby, $order, $filters
		)
	);

	if ( '' === trim( $products ) ) {
		return '';
	}

	$heading = trim( $attributes['heading'] ?? '' );
	$title   = '' === $heading ? '' : '<h2>' . esc_html( $heading ) . '</h2>';

	return '<div ' . get_block_wrapper_attributes() . '>' . $title . $products . '</div>';
}
