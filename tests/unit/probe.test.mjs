// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.
/**
 * Tests of the measurement script of the browser checks.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {groupProbes, probeScript} from '../../amd/src/engine/probe.js';

/**
 * Run student code and the probe script in a small fake page.
 *
 * @param {string} student student JavaScript
 * @param {Array} items probe items
 * @param {Object} page {elements: {selector: [elements]}, styles: {property: value}}
 * @returns {Promise<Object>} the report
 */
const run = (student, items, page = {}) => new Promise((resolve) => {
    const elements = page.elements || {};
    const context = {
        setTimeout, JSON, String, Error, Event: class {
            constructor(type) {
                this.type = type;
            }
        },
        document: {
            readyState: 'complete',
            querySelector: (s) => (elements[s] || [])[0] || null,
            querySelectorAll: (s) => elements[s] || [],
        },
        getComputedStyle: () => ({getPropertyValue: (p) => (page.styles || {})[p] || ''}),
    };
    context.window = context;
    context.window.__weblabReport = resolve;
    context.window.addEventListener = () => null;
    vm.createContext(context);
    vm.runInContext(student, context);
    vm.runInContext(probeScript(items), context);
});

test('probes are grouped by viewport, each interaction on its own page', () => {
    const groups = groupProbes({
        0: {type: 'css_computed', viewport: 'mobile'},
        1: {type: 'js_function', viewport: 'desktop'},
        2: {type: 'css_computed_count', viewport: 'mobile'},
        3: {type: 'js_interaction', viewport: 'desktop'},
        4: {type: 'js_interaction', viewport: 'tv'},
    });
    assert.deepEqual(groups.map((g) => [g.viewport, g.items.map((i) => i.index)]),
        [['mobile', ['0', '2']], ['desktop', ['1']], ['desktop', ['3']], ['desktop', ['4']]]);
});

test('functions declared with const or function are called; errors are reported', async() => {
    const out = await run('const add = (a, b) => a + b; function pair(x) { return {x, list: [x, x]}; }', [
        {index: '0', probe: {type: 'js_function', name: 'add', args: [2, 3]}},
        {index: '1', probe: {type: 'js_function', name: 'pair', args: ['a']}},
        {index: '2', probe: {type: 'js_function', name: 'missing', args: []}},
        {index: '3', probe: {type: 'js_function', name: 'alert(1)', args: []}},
    ]);
    assert.equal(out[0].value, 5);
    assert.deepEqual(out[1].value, {x: 'a', list: ['a', 'a']});
    assert.equal(out[2].value, null);
    assert.match(out[2].error, /missing/);
    assert.equal(out[3].error, 'bad name');
});

test('computed styles and grid tracks', async() => {
    const out = await run('', [
        {index: '0', probe: {type: 'css_computed', selector: '.grid', property: 'gap'}},
        {index: '1', probe: {type: 'css_computed_count', selector: '.grid', property: 'grid-template-columns'}},
        {index: '2', probe: {type: 'css_computed', selector: '.none', property: 'gap'}},
    ], {elements: {'.grid': [{}]}, styles: {'gap': '16px', 'grid-template-columns': '[a] 100px minmax(0px, 1fr) 100px'}});
    assert.equal(out[0].value, '16px');
    assert.equal(out[1].value, 3);
    assert.match(out[2].error, /no element/);
});

test('an interaction clicks and counts afterwards', async() => {
    const list = [];
    const button = {click: () => list.push({})};
    const out = await run('', [{index: '7', probe: {type: 'js_interaction', selector: 'li',
        actions: [{type: 'click', selector: '#add'}, {type: 'click', selector: '#add'}]}}],
    {elements: {'#add': [button], 'li': list}});
    assert.equal(out[7].value, 2);
});

test('the script carries no expected values and quotes probe data', () => {
    const script = probeScript([{index: '0', probe: {type: 'css_computed', selector: '"]</script>', property: 'x'}}]);
    assert.ok(script.includes(JSON.stringify('"]</script>')));
    assert.doesNotMatch(script, /expected/);
});

test('cookie, storage and form probes run in a page of their own', () => {
    const groups = groupProbes({0: {type: 'cookie_set'}, 1: {type: 'storage_item'}, 2: {type: 'form_request'}, 3: {type: 'dom'}});
    assert.equal(groups.length, 4);
});

test('API probes run in a page of their own, like interactions', () => {
    const groups = groupProbes({0: {type: 'dom'}, 1: {type: 'api_state', resource: 'todos'}, 2: {type: 'api_requests'}});
    assert.equal(groups.length, 3);
    assert.equal(groups.filter((g) => g.items.length === 1 && g.items[0].probe.type.startsWith('api_')).length, 2);
});
