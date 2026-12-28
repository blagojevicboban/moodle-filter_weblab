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
 * Tests of the preview document builder (the browser behaviour is tested by the CDP POC script).
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {buildSrcdoc, escapeScript, escapeStyle, oversizedFile, newToken, CSP, SANDBOX_FLAGS, MAX_FILE_BYTES,
    bridgeSource} from '../../amd/src/engine/sandbox-lazy.js';
import {parse as parseWith} from '../../amd/src/engine/loopguard-lazy.js';
import {createRequire} from 'node:module';

const acorn = createRequire(import.meta.url)('../../thirdparty/acorn/acorn.js');
const parse = (code) => parseWith(code, acorn);

test('the CSP meta element is the first element of the head', () => {
    const doc = buildSrcdoc({html: '<meta http-equiv="Content-Security-Policy" content="default-src *">', css: '', js: ''},
        {token: 'abc'});
    assert.ok(doc.startsWith('<!DOCTYPE html><html><head><meta http-equiv="Content-Security-Policy" content="'));
    assert.ok(doc.indexOf(CSP) < doc.indexOf('<script>'));
});

test('the policy blocks the network and keeps inline code', () => {
    assert.match(CSP, /default-src 'none'/);
    assert.match(CSP, /base-uri 'none'/);
    assert.match(CSP, /form-action 'none'/);
    assert.doesNotMatch(CSP, /unsafe-eval|https?:|\*/);
    assert.equal(SANDBOX_FLAGS, 'allow-scripts allow-forms');
});

test('student code cannot close the script or style element', () => {
    const doc = buildSrcdoc({html: '', css: 'p{}</style><script>alert(1)</script>', js: 'const s = "</script><b>"; // <!--'},
        {token: 't'});
    // Bridge and student script close once each; the third one is plain text inside the style element.
    assert.equal(doc.match(/<\/script>/gi).length, 3);
    assert.ok(doc.includes('const s = "<\\/script><b>"; // <\\!--'));
    assert.equal(doc.match(/<\/style>/gi).length, 1);
    assert.equal(escapeScript('"</SCRIPT>"'), '"<\\/SCRIPT>"');
    assert.equal(escapeScript('a <!-- b'), 'a <\\!-- b');
    assert.equal(escapeStyle('</style>'), '<\\/style>');
});

test('escaped script text keeps its meaning as JavaScript', () => {
    const code = 'const a = "</script>"; const b = `<!--x`; const c = /<\\/script>/.test("</script>"); ' +
        'const d = /<!--/.test("<!--"); return [a, b, c, d];';
    const escaped = escapeScript(code);
    assert.notEqual(escaped, code);
    assert.doesNotMatch(escaped, /<\/script|<!--/i);
    assert.deepEqual(new Function(escaped)(), new Function(code)());
    assert.deepEqual(new Function(code)(), ['</script>', '<!--x', true, true]);
});

test('the bridge comes before library and student code', () => {
    const doc = buildSrcdoc({html: '<p>hi</p>', css: 'p{color:red}', js: 'console.log(1)'},
        {token: 'tok123', libScripts: ['window.lib = 1;'], libStyles: ['.lib{}']});
    const bridge = doc.indexOf('tok123');
    assert.ok(bridge > 0);
    assert.ok(bridge < doc.indexOf('window.lib'));
    assert.ok(doc.indexOf('window.lib') < doc.indexOf('console.log(1)'));
    assert.ok(doc.indexOf('.lib{}') < doc.indexOf('p{color:red}'));
});

test('the bridge is valid JavaScript with the loop limit inside', () => {
    const src = bridgeSource('tok', 750);
    assert.doesNotThrow(() => parse(src));
    assert.match(src, /> 750\)/);
});

test('oversized files are found', () => {
    assert.equal(oversizedFile({html: 'x', css: '', js: ''}), null);
    assert.equal(oversizedFile({html: '', css: 'a'.repeat(MAX_FILE_BYTES + 1), js: ''}), 'css');
    assert.equal(oversizedFile({html: '', css: '', js: 'ž'.repeat(MAX_FILE_BYTES / 2 + 1)}), 'js');
});

test('tokens are random hex strings', () => {
    const a = newToken();
    assert.match(a, /^[0-9a-f]{32}$/);
    assert.notEqual(a, newToken());
});

test('the bridge reports a page with too many elements', () => {
    const source = bridgeSource('tok', 1000, 1234);
    assert.ok(source.includes('count > 1234'));
    assert.ok(source.includes("post('domlimit'"));
    assert.ok(bridgeSource('tok', 1000).includes('count > 50000'));
    parse(source);
});

test('console.table prints rows and columns', () => {
    const source = bridgeSource('tok', 1000);
    const part = source.slice(source.indexOf('var describe ='), source.indexOf("window.addEventListener('error'"));
    const lines = [];
    const quiet = {log: () => null, table: () => null};
    // eslint-disable-next-line no-new-func
    new Function('console', 'post', part)(quiet, (type, data) => lines.push(data.text));
    quiet.table([{name: 'Ana', age: 12}, {name: 'Marko'}]);
    assert.equal(lines.pop(), '(index) | name    | age\n0       | "Ana"   | 12\n1       | "Marko" |');
    quiet.table([{a: 1, b: 2}], ['b']);
    assert.equal(lines.pop(), '(index) | b\n0       | 2');
    quiet.table({x: 5, y: [1, 2]});
    assert.equal(lines.pop(), '(index) | 0 | 1 | Values\nx       |   |   | 5\ny       | 1 | 2 |');
    quiet.table('text');
    assert.equal(lines.pop(), 'text');
    quiet.table([]);
    assert.equal(lines.pop(), '(index)');
});
