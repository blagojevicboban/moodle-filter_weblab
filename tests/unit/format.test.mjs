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
 * Unit tests for the HTML/CSS/JS code formatter.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {formatCode} from '../../amd/src/engine/format-lazy.js';

test('formats nested HTML and preserves void tags and pre blocks', () => {
    const input = '<div>\n<p>Hello</p>\n<img src="a.png" alt="a">\n<pre>\n  keep  me\n</pre>\n</div>';
    const expected = '<div>\n    <p>Hello</p>\n    <img src="a.png" alt="a">\n    <pre>\n  keep  me\n    </pre>\n</div>';
    assert.equal(formatCode(input, 'html'), expected);
});

test('formats CSS rules cleanly', () => {
    const input = '.grid {\ndisplay: grid;\ngap: 16px;\n}';
    const expected = '.grid {\n    display: grid;\n    gap: 16px;\n}';
    assert.equal(formatCode(input, 'css'), expected);
});

test('formats JS while ignoring braces inside strings and comments', () => {
    const input = 'function greet() {\n// {\nconst s = "}}";\nif (true) {\nreturn s;\n}\n}';
    const expected = 'function greet() {\n    // {\n    const s = "}}";\n    if (true) {\n        return s;\n    }\n}';
    assert.equal(formatCode(input, 'js'), expected);
});

test('preserves multiline template literals in JS', () => {
    const input = 'const x = `line1\n  line2`;\nfunction a() {\nreturn x;\n}';
    const expected = 'const x = `line1\n  line2`;\nfunction a() {\n    return x;\n}';
    assert.equal(formatCode(input, 'js'), expected);
});
