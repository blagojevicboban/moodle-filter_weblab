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
 * Tests of the zip import.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deflateRawSync} from 'node:zlib';
import {makeZip, crc32} from '../../amd/src/engine/zip-lazy.js';
import {readSite} from '../../amd/src/engine/zipread-lazy.js';

const enc = new TextEncoder();

/** A zip with deflated entries; sizes may be set wrong on purpose. */
const deflated = (files, lieSize = null) => {
    const parts = [];
    const central = [];
    let offset = 0;
    for (const [name, text] of Object.entries(files)) {
        const raw = enc.encode(text);
        const packed = deflateRawSync(raw);
        const n = enc.encode(name);
        const local = new DataView(new ArrayBuffer(30));
        local.setUint32(0, 0x04034b50, true);
        local.setUint16(4, 20, true);
        local.setUint16(8, 8, true);
        local.setUint32(14, crc32(raw), true);
        local.setUint32(18, packed.length, true);
        local.setUint32(22, lieSize ?? raw.length, true);
        local.setUint16(26, n.length, true);
        const head = new DataView(new ArrayBuffer(46));
        head.setUint32(0, 0x02014b50, true);
        head.setUint16(10, 8, true);
        head.setUint32(20, packed.length, true);
        head.setUint32(24, lieSize ?? raw.length, true);
        head.setUint16(28, n.length, true);
        head.setUint32(42, offset, true);
        parts.push(new Uint8Array(local.buffer), n, packed);
        central.push(new Uint8Array(head.buffer), n);
        offset += 30 + n.length + packed.length;
    }
    const size = central.reduce((s, b) => s + b.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, Object.keys(files).length, true);
    end.setUint16(10, Object.keys(files).length, true);
    end.setUint32(12, size, true);
    end.setUint32(16, offset, true);
    const all = [...parts, ...central, new Uint8Array(end.buffer)];
    const out = new Uint8Array(all.reduce((s, b) => s + b.length, 0));
    let at = 0;
    all.forEach((b) => {
        out.set(b, at);
        at += b.length;
    });
    return out;
};

test('a zip written by the export is read back', async() => {
    const site = {'index.html': '<p>škola</p>', 'css/style.css': 'p{}', 'js/app.js': 'var a;'};
    const got = await readSite(makeZip(site));
    assert.equal(got.error, '');
    assert.deepEqual(got.files, site);
    assert.deepEqual(got.skipped, []);
});

test('deflated entries are read', async() => {
    const got = await readSite(deflated({'index.html': '<p>x</p>'.repeat(50), 'a.css': 'b{}'}));
    assert.equal(got.error, '');
    assert.equal(got.files['index.html'], '<p>x</p>'.repeat(50));
});

test('one folder around the site is removed', async() => {
    const got = await readSite(makeZip({'mysite/index.html': 'a', 'mysite/css/s.css': 'b'}));
    assert.deepEqual(Object.keys(got.files).sort(), ['css/s.css', 'index.html']);
});

test('files that a site cannot hold are skipped and listed', async() => {
    const got = await readSite(makeZip({'index.html': 'a', 'logo.png': new Uint8Array([137, 80, 78, 71, 255, 254]),
        'notes.txt': 'x', '../evil.js': 'x', 'bin.js': new Uint8Array([255, 254, 253])}));
    assert.deepEqual(Object.keys(got.files), ['index.html']);
    assert.deepEqual(got.skipped.sort(), ['../evil.js', 'bin.js', 'logo.png', 'notes.txt']);
});

test('without index.html it is an error', async() => {
    assert.equal((await readSite(makeZip({'about.html': 'a'}))).error, 'nohome');
});

test('not a zip', async() => {
    assert.equal((await readSite(enc.encode('hello world, this is not a zip file at all'))).error, 'notzip');
});

test('a bomb that lies about its size is stopped', async() => {
    const got = await readSite(deflated({'index.html': 'a', 'big.js': 'A'.repeat(3 * 1024 * 1024)}, 100));
    assert.deepEqual(Object.keys(got.files), ['index.html']);
    assert.deepEqual(got.skipped, ['big.js']);
});

test('at most 30 files', async() => {
    const files = {'index.html': 'a'};
    for (let i = 0; i < 40; i++) {
        files[`p${i}.html`] = 'x';
    }
    const got = await readSite(makeZip(files));
    assert.equal(Object.keys(got.files).length, 30);
    assert.equal(got.skipped.length, 11);
});

test('media files are read only when asked, within the media limits', async() => {
    const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
    const zip = makeZip({'index.html': 'a', 'img/dot.png': png, 'clip.webm': new Uint8Array(300 * 1024), 'x.exe': png});
    const plain = await readSite(zip);
    assert.deepEqual(plain.media, {});
    assert.ok(plain.skipped.includes('img/dot.png'));
    const got = await readSite(zip, {media: true});
    assert.deepEqual(Object.keys(got.media), ['img/dot.png']);
    assert.equal(got.media['img/dot.png'].data, 'data:image/png;base64,' + Buffer.from(png).toString('base64'));
    assert.equal(got.media['img/dot.png'].source, '');
    assert.deepEqual(got.skipped.sort(), ['clip.webm', 'x.exe']);
});
