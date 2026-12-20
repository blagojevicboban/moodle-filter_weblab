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
 * Unit tests of the JSX transform of the React pack.
 *
 * @module     filter_weblab/tests/jsx
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {transformJsx} from '../../amd/src/engine/jsx-lazy.js';
import {loadPacks} from '../../amd/src/packs.js';

const sucrase = (() => {
    let module = null;
    globalThis.define = Object.assign((deps, factory) => {
        module = factory();
    }, {amd: true});
    createRequire(import.meta.url)('../../thirdparty/sucrase/sucrase.js');
    delete globalThis.define;
    return module;
})();

test('JSX becomes React.createElement and the lines stay where they were', () => {
    const code = ['const a = 1;', '', 'const x = <div className="a">{a}<B /></div>;', 'const y = <>hi</>;', 'console.log(x, y);'].join('\n');
    const result = transformJsx(code, sucrase);
    assert.equal(result.ok, true);
    assert.match(result.code, /React\.createElement\('div'/);
    assert.match(result.code, /React\.createElement\(React\.Fragment/);
    assert.equal(result.code.split('\n').length, code.split('\n').length);
    assert.equal(result.code.split('\n')[4], 'console.log(x, y);');
});

test('plain JavaScript passes through and a JSX mistake gives a line and a message', () => {
    assert.equal(transformJsx('let a = 1;', sucrase).code.trim(), 'let a = 1;');
    const bad = transformJsx('let a = 1;\nconst x = <div>;', sucrase);
    assert.equal(bad.ok, false);
    assert.equal(bad.error.line, 2);
    assert.ok(bad.error.column > 0);
    assert.doesNotMatch(bad.error.message, /\(\d+:\d+\)$/);
});

test('only the react pack asks for the JSX transform', async() => {
    globalThis.M = {cfg: {wwwroot: 'https://moodle.test'}};
    const fetchText = async() => '';
    assert.equal((await loadPacks(['react'], fetchText)).jsx, true);
    assert.equal((await loadPacks(['jquery', 'bootstrap'], fetchText)).jsx, false);
});
