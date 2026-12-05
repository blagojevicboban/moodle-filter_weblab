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
 * Tests of the HTML check. The cases in tests/fixtures/html-check.json are shared with qtype_weblab.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkHtml, problemRange, HTML_RULES, HTML_MAX} from '../../amd/src/engine/htmlcheck.js';
import {PRESETS} from '../../amd/src/presets.js';

const read = (path) => fs.readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('the shared cases give the recorded problems', () => {
    const cases = JSON.parse(read('tests/fixtures/html-check.json'));
    assert.ok(cases.length >= 25);
    for (const c of cases) {
        assert.deepEqual(checkHtml(c.html), c.problems, c.html);
    }
    const found = new Set(cases.flatMap((c) => c.problems.map((p) => p.rule)));
    assert.deepEqual([...found].sort(), [...HTML_RULES].sort());
});

test('wrong nesting is reported once, with the line of the element that stays open', () => {
    assert.deepEqual(checkHtml('<div>\n<b><i>x</b></i>\n</div>'), [{rule: 'misnested', line: 2, tag: 'i', other: 'b'}]);
});

test('the number of problems is limited', () => {
    assert.equal(checkHtml('</b>'.repeat(200)).length, HTML_MAX);
});

test('the built-in exercises have no HTML problems', () => {
    for (const p of PRESETS) {
        assert.deepEqual(checkHtml(p.files.html), [], p.id);
    }
});

test('every rule has a message in every language', () => {
    for (const lang of ['en', 'sr_lt', 'sr_cr']) {
        const text = read(`lang/${lang}/filter_weblab.php`);
        HTML_RULES.forEach((rule) => assert.ok(text.includes(`$string['html_${rule}']`), `${lang} html_${rule}`));
    }
});

test('every problem is found in the text for underlining', () => {
    const places = (html) => checkHtml(html).map((p) => {
        const {from, to} = problemRange(html, p);
        return [p.rule, html.slice(from, to)];
    });
    assert.deepEqual(places('<ul>\n  <li><b>x</li></b>\n</ul>\n<div class="a">'),
        [['misnested', '<b>'], ['unclosed', '<div class="a">']]);
    assert.deepEqual(places('<br></br> </span>'), [['void_end', '</br>'], ['stray_end', '</span>']]);
    assert.deepEqual(places('<i id="a"></i><b data-id="a" id="a"></b>'), [['duplicate_id', 'id="a"']]);
    assert.deepEqual(places('<a href="1" title="t" href="2">x</a>'), [['duplicate_attr', 'href']]);
    assert.deepEqual(places('<p><div>x</div></p>'), [['p_block', '<div>']]);
    assert.deepEqual(places('<div />\n<!-- open'), [['self_closing', '<div />'], ['comment', '<!-- open']]);
    assert.deepEqual(places('  <html>\n</html>'), [['doctype', '<html>'], ['charset', '<html>'], ['lang', '<html>']]);
    const cases = JSON.parse(read('tests/fixtures/html-check.json'));
    cases.forEach(({html}) => checkHtml(html).forEach((p) => {
        const {from, to} = problemRange(html, p);
        assert.ok(from >= 0 && from < to && to <= html.length, `${p.rule} in ${html}`);
    }));
});
