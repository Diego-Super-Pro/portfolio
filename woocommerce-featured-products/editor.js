(function (wp) {
	'use strict';

	const { createElement: el, Fragment } = wp.element;
	const { InspectorControls, useBlockProps } = wp.blockEditor;
	const { PanelBody, RangeControl, TextControl } = wp.components;
	const { __ } = wp.i18n;
	const ServerSideRender = wp.serverSideRender.default || wp.serverSideRender;
	const domain = 'portfolio-featured-products';
	const blockName = 'portfolio/featured-products';

	wp.blocks.registerBlockType(blockName, {
		edit({ attributes, setAttributes }) {
			return el(
				Fragment,
				null,
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: __('Product settings', domain) },
						el(TextControl, {
							label: __('Product category slug', domain),
							help: __('Leave empty to include all categories.', domain),
							value: attributes.category,
							onChange: (category) => setAttributes({ category }),
						}),
						el(RangeControl, {
							label: __('Maximum products', domain),
							min: 1,
							max: 12,
							value: attributes.limit,
							onChange: (limit) => setAttributes({ limit: limit ?? 4 }),
						})
					)
				),
				el('div', useBlockProps(), el(ServerSideRender, { block: blockName, attributes }))
			);
		},
		save() {
			return null;
		},
	});
})(window.wp);
