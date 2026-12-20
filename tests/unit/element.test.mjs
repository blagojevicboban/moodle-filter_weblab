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
 * Tests of the element inspector (amd/src/engine/element.js); it was tried in a browser page by hand.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {elementSource, cleanElement, ruleLine, MAX_RULES} from '../../amd/src/engine/element-lazy.js';
import {buildSrcdoc} from '../../amd/src/engine/sandbox-lazy.js';

test('the page source is ES5', () => {
    assert.ok(!/=>|\bconst\b|\blet\b|`/.test(elementSource()));
    // eslint-disable-next-line no-new-func
    assert.equal(typeof new Function(`${elementSource()}\nreturn elementTool;`)(), 'function');
});

test('the line of a rule is found in the CSS as written', () => {
    const css = '/* p { } */\nbody {\n    margin: 0;\n}\n\n.a>b,\n.c {\n    content: "p {";\n}\n' +
        '@media (min-width: 1px) {\n    p { color: red; }\n}\np { color: blue; }\n';
    assert.equal(ruleLine(css, 'body', 0), 2);
    assert.equal(ruleLine(css, '.a > b, .c', 0), 6);
    assert.equal(ruleLine(css, 'p', 0), 11);
    assert.equal(ruleLine(css, 'p', 1), 13);
    assert.equal(ruleLine(css, 'p', 2), 0);
    assert.equal(ruleLine('@import "x"; h1 { }', 'h1', 0), 1);
});

test('a report of the page is reduced to known fields', () => {
    assert.equal(cleanElement(null), null);
    assert.equal(cleanElement({}), null);
    const report = cleanElement({
        path: 'p', evil: 1,
        box: {margin: [1, '2', 'x'], content: [10.123456, null]},
        computed: [{property: 'display', value: 'block', evil: 2}],
        rules: [{origin: 'moodle', selector: 'p'}, {origin: 'style.css', selector: 'p', nth: '1',
            declarations: [{property: 'color', value: 'x'.repeat(500), active: 1}]}],
    });
    assert.deepEqual(report.box.margin, [1, 2, 0, 0]);
    assert.deepEqual(report.box.content, [10.12, 0]);
    assert.deepEqual(report.computed, [{property: 'display', value: 'block'}]);
    assert.equal(report.rules.length, 1);
    assert.equal(report.rules[0].nth, 1);
    assert.equal(report.rules[0].declarations[0].value.length, 200);
    assert.equal(report.rules[0].declarations[0].active, true);
    assert.equal(cleanElement({path: 'p', rules: Array(99).fill({origin: 'page'})}).rules.length, MAX_RULES);
});

test('the styles of the page say where they come from', () => {
    const html = buildSrcdoc({html: '', css: 'p {}', js: ''}, {token: 't', libStyles: ['b {}']});
    assert.ok(html.includes('<style data-weblab-file="library">b {}</style>'));
    assert.ok(html.includes('<style data-weblab-file="style.css">p {}</style>'));
});

test('every label of the panel has a string in every language', () => {
    const template = fs.readFileSync(new URL('../../templates/element.mustache', import.meta.url), 'utf8');
    const keys = [...template.matchAll(/\{\{#str\}\}(\w+), filter_weblab\{\{\/str\}\}/g)].map((m) => m[1]);
    assert.ok(keys.length > 8);
    for (const lang of ['en', 'sr_lt', 'sr_cr']) {
        const text = fs.readFileSync(new URL(`../../lang/${lang}/filter_weblab.php`, import.meta.url), 'utf8');
        [...keys, 'el_attribute', 'el_page', 'el_library', 'el_line'].forEach((key) => {
            assert.ok(text.includes(`$string['${key}']`), `${lang} ${key}`);
        });
    }
});
