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
 * Tests of the zip export.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crc32, makeZip, exportFiles} from '../../amd/src/engine/zip-lazy.js';

test('crc32 of the standard check string', () => {
    assert.equal(crc32(new TextEncoder().encode('123456789')), 0xCBF43926);
});

test('a simple exercise becomes a page with style.css and script.js', () => {
    const out = exportFiles({html: '<p>Hi</p>', css: 'p{color:red}', js: 'var a=1;'});
    assert.deepEqual(Object.keys(out), ['index.html', 'style.css', 'script.js']);
    assert.match(out['index.html'], /<link rel="stylesheet" href="style.css">/);
    assert.match(out['index.html'], /<p>Hi<\/p>/);
    assert.match(out['index.html'], /<script src="script.js"><\/script>/);
    assert.equal(out['style.css'], 'p{color:red}');
});

test('a site is exported as it is', () => {
    const site = {'index.html': 'a', 'about.html': 'b', 'css/x.css': 'c'};
    assert.deepEqual(exportFiles(site), site);
});

test('the archive has the signatures, the entries and the right sizes', () => {
    const zip = makeZip({'index.html': 'hello', 'dir/šđ.txt': 'x'}, new Date(2026, 11, 7, 10, 20, 30));
    const view = new DataView(zip.buffer);
    assert.equal(view.getUint32(0, true), 0x04034b50);
    const end = zip.length - 22;
    assert.equal(view.getUint32(end, true), 0x06054b50);
    assert.equal(view.getUint16(end + 10, true), 2);
    const centralAt = view.getUint32(end + 16, true);
    assert.equal(view.getUint32(centralAt, true), 0x02014b50);
    assert.equal(view.getUint32(centralAt + 20, true), 5);
    assert.equal(view.getUint32(centralAt + 16, true), crc32(new TextEncoder().encode('hello')));
    assert.equal(view.getUint32(view.getUint32(centralAt + 42, true), true), 0x04034b50);
});
