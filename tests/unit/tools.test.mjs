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
 * Tests of the preview tools (amd/src/engine/tools.js); their behaviour in a page is tested by devtools/cdp-weblab.mjs.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {contrastRatio, toolsSource, A11Y_RULES} from '../../amd/src/engine/tools-lazy.js';
import {bridgeSource} from '../../amd/src/engine/sandbox-lazy.js';

test('contrast ratio follows WCAG 2', () => {
    assert.equal(Math.round(contrastRatio([0, 0, 0], [255, 255, 255]) * 100) / 100, 21);
    assert.equal(contrastRatio([255, 255, 255], [255, 255, 255]), 1);
    // #767676 on white is the lightest grey that passes 4.5:1.
    assert.ok(contrastRatio([118, 118, 118], [255, 255, 255]) >= 4.5);
    assert.ok(contrastRatio([119, 119, 119], [255, 255, 255]) < 4.5);
});

test('the tools source is valid ES5 that defines inspect, a11y, grid and element', () => {
    // eslint-disable-next-line no-new-func
    const tools = new Function('post', `${toolsSource()}\nreturn tools;`)(() => null);
    assert.deepEqual(Object.keys(tools).sort(), ['a11y', 'element', 'grid', 'inspect']);
    assert.ok(!/=>|\bconst\b|\blet\b|`/.test(toolsSource()), 'no ES2015 syntax in the page script');
});

test('the bridge contains the tools and answers tool messages only with the token', () => {
    const source = bridgeSource('tok', 1000);
    assert.ok(source.includes('var tools = (function()'));
    assert.ok(source.includes("e.data.type === 'tool'"));
    assert.ok(source.includes('e.data.weblab !== token'));
});

test('every accessibility rule has a message in every language', () => {
    ['en', 'sr_lt', 'sr_cr'].forEach((lang) => {
        const text = fs.readFileSync(new URL(`../../lang/${lang}/filter_weblab.php`, import.meta.url), 'utf8');
        A11Y_RULES.forEach((rule) => assert.ok(text.includes(`$string['a11y_${rule}']`), `${lang} a11y_${rule}`));
    });
});

test('reported problems are reduced to known rules and plain values', async() => {
    const {cleanIssues} = await import('../../amd/src/engine/sandbox-lazy.js');
    assert.deepEqual(cleanIssues([{rule: 'contrast', element: 'p', extra: {ratio: '2.5', min: 4.5, evil: 1}},
        {rule: 'eval', element: 'x'}, null]), [{rule: 'contrast', element: 'p', extra: {ratio: 2.5, min: 4.5, from: 0, to: 0}}]);
    assert.deepEqual(cleanIssues('nope'), []);
    assert.equal(cleanIssues(Array(80).fill({rule: 'img_alt', element: 'img'})).length, 50);
});
