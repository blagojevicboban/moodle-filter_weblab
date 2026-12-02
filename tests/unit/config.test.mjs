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
 * Tests of the weblab-v1 configuration parser.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {parseConfig, normalise} from '../../amd/src/config.js';

test('a full configuration is kept', () => {
    const cfg = parseConfig(JSON.stringify({
        schema: 'weblab-v1',
        files: {html: '<p>x</p>', css: 'p{}', js: ''},
        tabs: {html: 'readonly', css: 'editable', js: 'hidden'},
        viewport: 'mobile',
        libs: ['jquery'],
        assertions: [{type: 'dom_exists', selector: 'p'}],
    }));
    assert.equal(cfg.files.html, '<p>x</p>');
    assert.deepEqual(cfg.tabs, {html: 'readonly', css: 'editable', js: 'hidden'});
    assert.equal(cfg.viewport, 'mobile');
    assert.deepEqual(cfg.libs, ['jquery']);
    assert.equal(cfg.assertions.length, 1);
});

test('missing and wrong fields get defaults', () => {
    const cfg = normalise({files: {html: 5, css: 'a'}, tabs: {js: 'secret'}, viewport: 'tv', libs: [1, 'x']});
    assert.deepEqual(cfg.files, {html: '', css: 'a', js: ''});
    assert.deepEqual(cfg.tabs, {html: 'editable', css: 'editable', js: 'editable'});
    assert.equal(cfg.viewport, 'desktop');
    assert.deepEqual(cfg.libs, ['x']);
    assert.deepEqual(normalise(null).assertions, []);
});

test('not a weblab-v1 configuration', () => {
    assert.equal(parseConfig(''), null);
    assert.equal(parseConfig('{'), null);
    assert.equal(parseConfig('{"schema":"logiclab-v1"}'), null);
    assert.equal(parseConfig(null), null);
});
