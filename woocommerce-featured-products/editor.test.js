const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');
const path = require('node:path');

const metadata = require('./block.json');
const source = readFileSync(path.join(__dirname, 'editor.js'), 'utf8');

function loadEditor() {
	let registration;
	const wp = {
		element: { createElement: (type, props, ...children) => ({ type, props, children }), Fragment: 'fragment' },
		blocks: { registerBlockType: (name, settings) => { registration = { name, ...settings }; } },
		blockEditor: { InspectorControls: 'inspector', useBlockProps: () => ({}) },
		components: Object.fromEntries(['Button', 'Notice', 'PanelBody', 'RangeControl', 'SelectControl', 'Spinner', 'TextControl', 'ToggleControl'].map((name) => [name, name])),
		serverSideRender: { default: 'preview' },
		i18n: { __: (text) => text },
	};
	runInNewContext(source, { window: { wp } });
	return registration;
}

function find(node, predicate) {
	if (!node || typeof node !== 'object') return undefined;
	if (predicate(node)) return node;
	for (const child of node.children) {
		const match = find(child, predicate);
		if (match) return match;
	}
}

function render(attributes, changes = []) {
	const defaults = Object.fromEntries(Object.entries(metadata.attributes).map(([key, value]) => [key, value.default]));
	return loadEditor().edit({
		attributes: { ...defaults, ...attributes },
		setAttributes: (value) => changes.push(value),
	});
}

test('the editor registers the metadata name as a dynamic block', () => {
	const block = loadEditor();
	assert.equal(block.name, metadata.name);
	assert.equal(block.save(), null);
});

test('the preview receives the saved filter configuration', () => {
	const tree = render({ categories: ['shirts', 'hats'], categoryMatch: 'all' });
	const preview = find(tree, (node) => node.type === 'preview');
	assert.equal(preview.props.block, metadata.name);
	assert.equal(preview.props.attributes.categoryMatch, 'all');
	assert.equal(preview.props.httpMethod, 'POST');
});

test('category matching is configurable only when multiple categories are selected', () => {
	const changes = [];
	const selector = (node) => node.props?.label === 'Match selected categories';
	assert.equal(find(render({ categories: ['shirts'] }), selector), undefined);
	find(render({ categories: ['shirts', 'hats'] }, changes), selector).props.onChange('all');
	assert.equal(changes[0].categoryMatch, 'all');
});
