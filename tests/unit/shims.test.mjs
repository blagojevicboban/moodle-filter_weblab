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
 * Tests of the dialog, storage and form shims (the part that runs in Node; the shims in a page: devtools/cdp-weblab.mjs).
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanStorage, cleanRequest, cleanSeed, shimsSource, LIMITS} from '../../amd/src/engine/shims-lazy.js';
import {bridgeSource, buildSrcdoc} from '../../amd/src/engine/sandbox-lazy.js';

test('the shims are valid JavaScript and only part of the bridge when asked for', () => {
    const shims = {ok: 'OK', cancel: 'Cancel', seed: {}};
    assert.doesNotThrow(() => new Function(bridgeSource('t', 1000, 50000, null, shims)));
    assert.ok(!bridgeSource('t', 1000).includes('QuotaExceededError'));
    assert.ok(bridgeSource('t', 1000, 50000, null, shims).includes('QuotaExceededError'));
    assert.ok(!buildSrcdoc({html: '', css: '', js: ''}, {token: 't'}).includes('alertdialog'));
});

test('labels and seed cannot break out of the script', () => {
    const source = shimsSource({ok: '"</script><b>', cancel: 'x', seed: {local: {a: '</script>'}}});
    assert.doesNotThrow(() => new Function(source.replace(/post\(/g, 'void(')));
    const doc = buildSrcdoc({html: '', css: '', js: ''}, {token: 't', shims: {ok: '</script><i>', cancel: 'c', seed: {}}});
    assert.equal(doc.split('<script>').length, doc.split('</script>').length);
});

test('storage reported by a page is reduced to plain values', () => {
    const data = cleanStorage({
        cookies: [{name: 'theme', value: 'dark', expires: 'x', path: '/a'}, null, {name: 'n', value: 1, expires: 1000}],
        local: {a: 1, __proto__x: 2},
        session: 'no',
    });
    assert.deepEqual(data.cookies, [
        {name: 'theme', value: 'dark', expires: 0, path: '/a'},
        {name: 'n', value: '1', expires: 1000, path: '/'},
    ]);
    assert.equal(data.local.a, '1');
    assert.deepEqual(Object.keys(data.session), []);
    assert.deepEqual(cleanStorage(null), {cookies: [], local: Object.create(null), session: Object.create(null)});
});

test('storage is limited', () => {
    const cookies = Array.from({length: 80}, (v, i) => ({name: `c${i}`, value: 'x'}));
    assert.equal(cleanStorage({cookies}).cookies.length, LIMITS.cookies);
    const local = {};
    for (let i = 0; i < 300; i++) {
        local[`k${i}`] = 'v';
    }
    assert.equal(Object.keys(cleanStorage({local}).local).length, LIMITS.items);
    const big = cleanStorage({local: {a: 'x'.repeat(60000), b: 'x'.repeat(60000)}}).local;
    assert.deepEqual(Object.keys(big), ['a']);
    assert.equal(Object.getPrototypeOf(cleanSeed({local: {'__proto__': 'x'}}).local), null);
});

test('a GET form puts its data into the address, a POST form into the body', () => {
    const get = cleanRequest({method: 'GET', action: 'search.html', enctype: '', fields: [['q', 'web design'], ['x', 'a&b']]});
    assert.equal(get.method, 'GET');
    assert.equal(get.url, 'search.html?q=web+design&x=a%26b');
    assert.equal(get.body, '');
    const post = cleanRequest({method: 'post', action: '/save?id=1', enctype: 'multipart/form-data', fields: [['a', 'č']]});
    assert.equal(post.method, 'POST');
    assert.equal(post.url, '/save');
    assert.equal(post.body, 'a=%C4%8D');
    assert.equal(post.enctype, 'multipart/form-data');
});

test('a request without an action or fields is still shown', () => {
    const request = cleanRequest({method: '', action: '', fields: 'no'});
    assert.deepEqual([request.method, request.url, request.fields], ['GET', '/', []]);
    assert.equal(cleanRequest(null), null);
    assert.equal(cleanRequest({fields: [['a'.repeat(500), 'b'.repeat(5000)]]}).fields[0][1].length, LIMITS.valueChars);
});

test('POST form data is exposed safely on the target site page via __weblabPost', () => {
    const post = {body: 'name=Ana', fields: [['name', '</script>Ana']]};
    const bridge = bridgeSource('t', 1000, 50000, {hash: '', search: '', post});
    assert.doesNotThrow(() => new Function(bridge));
    assert.ok(bridge.includes('window.__weblabPost = {"body":"name=Ana"'));
    assert.ok(!bridge.includes('</script>Ana'));
});
