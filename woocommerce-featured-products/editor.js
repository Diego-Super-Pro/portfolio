(function (wp) {
	'use strict';

	const { createElement: el, Fragment, useEffect, useState } = wp.element;
	const { InspectorControls, useBlockProps } = wp.blockEditor;
	const { Button, Notice, PanelBody, RangeControl, SelectControl, Spinner, TextControl, ToggleControl } = wp.components;
	const { __ } = wp.i18n;
	const ServerSideRender = wp.serverSideRender.default || wp.serverSideRender;
	const domain = 'portfolio-featured-products';
	const blockName = 'portfolio/featured-products';

	function CategoryPicker({ selected, onChange }) {
		const [search, setSearch] = useState('');
		const [results, setResults] = useState([]);
		const [status, setStatus] = useState('loading');

		useEffect(() => {
			const controller = new AbortController();
			const timer = setTimeout(async () => {
				try {
					const categories = await wp.apiFetch({
						path: '/wc/store/v1/products/categories?per_page=20&hide_empty=false&search=' + encodeURIComponent(search),
						signal: controller.signal,
					});
					if (!controller.signal.aborted) {
						setResults(categories);
						setStatus('ready');
					}
				} catch (error) {
					if (!controller.signal.aborted) {
						setStatus('error');
					}
				}
			}, 300);

			return () => {
				clearTimeout(timer);
				controller.abort();
			};
		}, [search]);

		return el(
			Fragment,
			null,
			el(TextControl, {
				label: __('Search product categories', domain),
				help: __('With no selection, all categories are included.', domain),
				value: search,
				onChange: (value) => {
					setSearch(value);
					setStatus('loading');
				},
			}),
			status === 'loading' && el(Spinner),
			status === 'error' && el(Notice, { status: 'error', isDismissible: false },
				__('Could not load WooCommerce categories. Try another search or check the store connection.', domain)),
			status === 'ready' && el(SelectControl, {
				label: __('Add category', domain),
				value: '',
				options: [
					{ label: results.length ? __('Choose a category', domain) : __('No categories found', domain), value: '' },
					...results.filter(({ slug }) => !selected.includes(slug)).map(({ name, slug }) => ({ label: name, value: slug })),
				],
				onChange: (slug) => {
					if (slug && selected.length < 20) {
						onChange([...selected, slug]);
					}
				},
				disabled: selected.length >= 20,
			}),
			selected.length > 0 && el('ul', null, selected.map((slug) =>
				el('li', { key: slug }, slug, ' ', el(Button, {
					variant: 'tertiary',
					onClick: () => onChange(selected.filter((value) => value !== slug)),
					'aria-label': __('Remove category:', domain) + ' ' + slug,
				}, __('Remove', domain)))
			))
		);
	}

	function Edit({ attributes, setAttributes }) {
		const { category, categories, categoryMatch, columns, emptyMessage, heading, limit, sort, onSale } = attributes;
		const selected = categories.length ? categories : (category ? [category] : []);

		return el(Fragment, null,
			el(InspectorControls, null,
				el(PanelBody, { title: __('Product filters', domain) },
					el(CategoryPicker, {
						selected,
						onChange: (values) => setAttributes({ categories: values, category: '' }),
					}),
					selected.length > 1 && el(SelectControl, {
						label: __('Match selected categories', domain),
						value: categoryMatch,
						options: [
							{ label: __('Any selected category', domain), value: 'any' },
							{ label: __('All selected categories', domain), value: 'all' },
						],
						onChange: (value) => setAttributes({ categoryMatch: value }),
					}),
					el(ToggleControl, {
						label: __('Only products on sale', domain),
						checked: onSale,
						onChange: (value) => setAttributes({ onSale: value }),
					}),
					el(SelectControl, {
						label: __('Sort by', domain),
						value: sort,
						options: [
							{ label: __('Newest', domain), value: 'newest' },
							{ label: __('Price: low to high', domain), value: 'price-low' },
							{ label: __('Price: high to low', domain), value: 'price-high' },
							{ label: __('Most popular', domain), value: 'popular' },
						],
						onChange: (value) => setAttributes({ sort: value }),
					})
				),
				el(PanelBody, { title: __('Layout', domain) },
					el(TextControl, {
						label: __('Optional heading', domain),
						value: heading,
						onChange: (value) => setAttributes({ heading: value }),
					}),
					el(TextControl, {
						label: __('Message when filters return no products', domain),
						value: emptyMessage,
						onChange: (value) => setAttributes({ emptyMessage: value }),
					}),
					el(RangeControl, {
						label: __('Maximum products', domain), min: 1, max: 12,
						value: limit, onChange: (value) => setAttributes({ limit: value ?? 4 }),
					}),
					el(RangeControl, {
						label: __('Columns', domain), min: 1, max: 6,
						value: columns, onChange: (value) => setAttributes({ columns: value ?? 4 }),
					})
				)
			),
			el('div', useBlockProps(), el(ServerSideRender, {
				block: blockName,
				attributes,
				httpMethod: 'POST',
			}))
		);
	}

	wp.blocks.registerBlockType(blockName, { edit: Edit, save: () => null });
})(window.wp);
