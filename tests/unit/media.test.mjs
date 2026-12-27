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
 * Tests of the media files and the allowed hosts.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
    mediaType, normaliseMedia, inlineMedia, inlineCss, cleanHosts, hostSources, dataBytes, dataToBytes, MAX_MEDIA_FILES,
    MAX_MEDIA_BYTES, mediaShimSource, isPluginFileUrl, resolveMediaBlobs,
} from '../../amd/src/engine/media-lazy.js';
import {normalise} from '../../amd/src/config.js';
import {buildCsp, CSP} from '../../amd/src/engine/sandbox-lazy.js';
import {exportFiles, makeZip} from '../../amd/src/engine/zip-lazy.js';

const PNG = 'data:image/png;base64,iVBORw0KGgo=';
const WAV = 'data:audio/wav;base64,UklGRg==';

test('the type follows the extension; svg and scripts are not media', () => {
    assert.equal(mediaType('img/a.PNG'), 'image/png');
    assert.equal(mediaType('v.webm'), 'video/webm');
    assert.equal(mediaType('x.svg'), null);
    assert.equal(mediaType('x.html'), null);
    assert.equal(mediaType('../x.png'), null);
    assert.equal(mediaType(5), null);
});

test('only valid entries stay: the data URI must be base64 of the type of the extension', () => {
    const media = normaliseMedia({
        'img/a.png': {data: PNG, source: 'me'},
        'img/b.png': {data: WAV},
        'c.gif': {data: 'http://example.org/c.gif'},
        'd.png': {data: 'data:image/png;base64,@@@@'},
        'e.png': 'text',
        'x.svg': {data: 'data:image/svg+xml;base64,AAAA'},
    });
    assert.deepEqual(Object.keys(media), ['img/a.png']);
    assert.equal(media['img/a.png'].source, 'me');
    assert.equal(normaliseMedia(null) instanceof Object, true);
});

test('limits: number of files, size of a file', () => {
    const many = {};
    for (let i = 0; i < MAX_MEDIA_FILES + 5; i++) {
        many[`f${String(i).padStart(2, '0')}.png`] = {data: PNG};
    }
    assert.equal(Object.keys(normaliseMedia(many)).length, MAX_MEDIA_FILES);
    const big = 'data:image/png;base64,' + 'A'.repeat(Math.ceil(MAX_MEDIA_BYTES * 4 / 3) + 8);
    assert.deepEqual(normaliseMedia({'big.png': {data: big}}), {});
    assert.equal(dataBytes(PNG), 8);
    assert.deepEqual([...dataToBytes(PNG)].slice(0, 4), [0x89, 0x50, 0x4e, 0x47]);
});

test('references in src, poster and url() are replaced, relative to the file that holds them', () => {
    const media = normaliseMedia({'img/a.png': {data: PNG}, 'audio/h.wav': {data: WAV}});
    const html = '<img src="img/a.png" alt=""><audio src="audio/h.wav"></audio><img src="img/none.png">' +
        '<img src="https://x.org/a.png"><div style="background:url(img/a.png)"></div>';
    const out = inlineMedia(html, 'index.html', media);
    assert.ok(out.includes(`src="${PNG}"`));
    assert.ok(out.includes(`src="${WAV}"`));
    assert.ok(out.includes('src="img/none.png"'));
    assert.ok(out.includes('src="https://x.org/a.png"'));
    assert.ok(out.includes(`url("${PNG}")`));
    assert.equal(inlineCss('a{background:url("../img/a.png")}', 'css/style.css', media), `a{background:url("${PNG}")}`);
    assert.equal(inlineCss('a{background:url(../../a.png)}', 'css/style.css', media), 'a{background:url(../../a.png)}');
    assert.equal(inlineMedia(html, 'index.html', {}), html);
});

test('hosts: one clean host per entry, only names with a dot, no schemes or paths', () => {
    assert.deepEqual(cleanHosts(['upload.wikimedia.org', 'WWW.YouTube-NoCookie.com', '*.example.org'].join(String.fromCharCode(10))),
        ['upload.wikimedia.org', 'www.youtube-nocookie.com', '*.example.org']);
    assert.deepEqual(cleanHosts(['https://a.org', 'localhost', 'a.org/path', '"; script-src *'].join(String.fromCharCode(10))), []);
    assert.equal(hostSources(['a.org', '*.b.org']), 'https://a.org https://*.b.org');
});

test('the policy is closed without hosts and opens only img, media and frames with them', () => {
    assert.equal(buildCsp([]), CSP);
    const csp = buildCsp(['a.org']);
    assert.ok(csp.includes('img-src data: blob: https://a.org;'));
    assert.ok(csp.includes('media-src data: blob: https://a.org;'));
    assert.ok(csp.endsWith('; frame-src https://a.org'));
    assert.ok(csp.includes("default-src 'none'") && csp.includes("form-action 'none'"));
    assert.ok(!/(script|connect|style)-src[^;]*a\.org/.test(csp));
});

test('the configuration keeps valid media and drops the rest', () => {
    const cfg = normalise({schema: 'weblab-v1', files: {html: '', css: '', js: ''},
        media: {'a.png': {data: PNG, source: 's'}, 'b.png': {data: 'nope'}}});
    assert.deepEqual(Object.keys(cfg.media), ['a.png']);
    assert.equal(normalise({schema: 'weblab-v1'}).media, undefined);
});

test('the zip has the media as binary files', () => {
    const files = exportFiles({html: '<img src="img/a.png">', css: '', js: ''}, 'T', {'img/a.png': {data: PNG}});
    assert.ok(files['img/a.png'] instanceof Uint8Array);
    const zip = makeZip(files);
    assert.ok(zip.length > 100);
    const site = exportFiles({'index.html': 'x', 'a.css': ''}, 'T', {'img/a.png': {data: PNG}});
    assert.deepEqual(Object.keys(site).sort(), ['a.css', 'img/a.png', 'index.html']);
});

test('the media shim is empty without media and valid JavaScript with them', () => {
    assert.equal(mediaShimSource({}), '');
    const source = mediaShimSource({'img/a.png': {data: 'data:image/png;base64,AAAA', source: ''}}, 'pages/x.html');
    assert.doesNotThrow(() => new Function(source));
    assert.ok(source.includes('"img/a.png"') && source.includes('"pages"'));
    assert.ok(!source.includes('</script'));
});

test('Moodle pluginfile.php media URLs are accepted, external URLs rejected, and resolved to blob: URIs', async() => {
    const root = 'https://moodle.example.com';
    assert.equal(isPluginFileUrl('/pluginfile.php/12/mod_page/content/1/demo.mp4'), true);
    assert.equal(isPluginFileUrl(`${root}/pluginfile.php/12/mod_page/content/1/demo.mp4`, root), true);
    assert.equal(isPluginFileUrl('https://evil.example.org/pluginfile.php/1/a.mp4', root), false);
    assert.equal(isPluginFileUrl('https://moodle.example.com/other.mp4', root), false);

    const media = normaliseMedia({
        'video/demo.mp4': {url: `${root}/pluginfile.php/12/mod_page/content/1/demo.mp4`, source: 'Course'},
        'video/bad.mp4': {url: 'https://evil.example.org/demo.mp4', source: ''},
    }, root);
    assert.deepEqual(Object.keys(media), ['video/demo.mp4']);

    const cache = new Map();
    const resolved = await resolveMediaBlobs(media, cache, async() => new Blob(['abc'], {type: 'video/mp4'}));
    assert.ok(resolved['video/demo.mp4'].data.startsWith('blob:'));
    cache.forEach((u) => URL.revokeObjectURL(u));
});
