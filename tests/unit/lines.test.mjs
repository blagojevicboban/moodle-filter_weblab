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
 * Tests of the lines reported for errors, and of the watchdog in a tab whose timers the browser holds back.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {buildPreview, locateLine, Sandbox} from '../../amd/src/engine/sandbox-lazy.js';

const acorn = createRequire(import.meta.url)('../../thirdparty/acorn/acorn.js');

/**
 * A sandbox with a stand-in for the document; the frame it made last is in frames.
 *
 * @param {Object} t test context
 * @param {Object} [options]
 * @returns {Object} {sandbox, events, frames, page (the stand-in document)}
 */
const setup = (t, options = {}) => {
    const events = [];
    const frames = [];
    const page = {hidden: false, createElement: () => {
        const frame = {setAttribute: () => null, addEventListener: () => null, remove: () => null,
            contentWindow: {postMessage: () => null}};
        frames.push(frame);
        return frame;
    }};
    const before = [globalThis.document, globalThis.window];
    globalThis.document = page;
    globalThis.window = {addEventListener: () => null, removeEventListener: () => null};
    t.after(() => {
        [globalThis.document, globalThis.window] = before;
    });
    const sandbox = new Sandbox({appendChild: () => null}, Object.assign({onEvent: (e) => events.push(e),
        loadParser: async() => acorn}, options));
    return {sandbox, events, frames, page};
};

/**
 * The line of the preview document that contains a text.
 *
 * @param {string} doc
 * @param {string} text
 * @returns {number}
 */
const lineOf = (doc, text) => doc.slice(0, doc.lastIndexOf(text)).split('\n').length;

test('the lines of the HTML and the script are those of the document', () => {
    const {srcdoc, htmlLine, jsLine} = buildPreview({html: '<p>\nfirst</p>', css: 'p {\n}', js: 'a();\nboom();'},
        {token: 't', libScripts: ['lib1\nlib2']});
    assert.equal(lineOf(srcdoc, 'first</p>'), htmlLine + 1);
    assert.equal(lineOf(srcdoc, 'boom();'), jsLine + 1);
    assert.ok(lineOf(srcdoc, 'lib1') > htmlLine + 1, 'a library does not share a line with the HTML');
});

test('an error is reported on the line of the student file', async(t) => {
    const {sandbox, events, frames} = setup(t);
    await sandbox.run({html: '<p>1</p>\n<script>\ninlineBoom();\n</script>', css: 'p {}', js: '// one\nwhile (x) {\n  y();\n}\nboom();'});
    const doc = frames.at(-1).srcdoc;
    assert.deepEqual(locateLine(sandbox.lines, lineOf(doc, 'boom();')), {line: 5, file: undefined});
    assert.deepEqual(locateLine(sandbox.lines, lineOf(doc, 'inlineBoom();')), {line: 3, file: 'html'});
    assert.deepEqual(locateLine(sandbox.lines, 2), {line: 0, file: undefined}, 'the bridge is not student code');
    sandbox.iframe.contentWindow = {};
    sandbox.receive({source: sandbox.iframe.contentWindow, data: {weblab: sandbox.token, type: 'error',
        data: {message: 'x', line: lineOf(doc, 'boom();'), column: 1}}});
    assert.equal(events.at(-1).line, 5);
    sandbox.stop();
});

test('in a site the error has the file of the script', async(t) => {
    const {sandbox, frames} = setup(t);
    await sandbox.run({
        'index.html': '<!DOCTYPE html>\n<html><head><link rel="stylesheet" href="s.css"></head>\n<body>\n' +
            '<script>\ninlineBoom();\n</script>\n<script src="js/a.js"></script>\n<script src="js/b.js"></script>\n</body></html>',
        's.css': 'p {\n  color: red;\n}\n', 'js/a.js': '// a\n// a\naBoom();\n', 'js/b.js': 'let b;\nbBoom();\n',
    }, {site: {page: 'index.html', linkmode: 'manual'}});
    const doc = frames.at(-1).srcdoc;
    const at = (text) => locateLine(sandbox.lines, lineOf(doc, text));
    assert.deepEqual(at('inlineBoom();'), {line: 5, file: 'index.html'});
    assert.deepEqual(at('aBoom();'), {line: 3, file: 'js/a.js'});
    assert.deepEqual(at('bBoom();'), {line: 2, file: 'js/b.js'});
    sandbox.stop();
});

test('the watchdog removes a silent page, but not one whose timers were held back', async(t) => {
    t.mock.timers.enable({apis: ['setInterval', 'Date']});
    const {sandbox, events, page} = setup(t);
    const files = {html: '<p>1</p>', css: '', js: ''};
    // The mocked clock jumps to the end of a tick() at once, so go one interval at a time.
    const wait = (ms) => {
        for (let i = 0; i < ms; i += 400) {
            t.mock.timers.tick(400);
        }
    };
    const hung = () => events.some((e) => e.type === 'hang');
    // A hidden tab: ticks come, no answers.
    await sandbox.run(files);
    page.hidden = true;
    wait(60000);
    assert.equal(hung(), false);
    // Back in the tab, the page answers the next ping; then it hangs.
    page.hidden = false;
    wait(400);
    sandbox.lastPong();
    wait(1600);
    assert.equal(hung(), false);
    wait(1200);
    assert.equal(hung(), true);
    // A computer that slept: the clock jumps between two ticks.
    events.length = 0;
    await sandbox.run(files);
    t.mock.timers.tick(3600000);
    assert.equal(hung(), false);
    // It is awake and still silent, so it hangs.
    wait(2400);
    assert.equal(hung(), true);
    sandbox.stop();
});

test('the names in the template do not meet the styles of the assignment module', () => {
    const template = fs.readFileSync(new URL('../../templates/viewer.mustache', import.meta.url), 'utf8');
    // mod_assign styles [data-region="resizer"] and others on all its pages.
    assert.doesNotMatch(template, /data-region="(resizer|grade|review|assignment|user|popout|configure)[a-z-]*"/);
});
