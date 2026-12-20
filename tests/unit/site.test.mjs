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
 * Tests of sites of several files: paths, links, assembly of a page and the configuration.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {isSite, validPath, siteFiles, fromClassic, siteOversize, resolvePath, findFile, composePage,
    MAX_SITE_FILES, MAX_SITE_FILE_BYTES} from '../../amd/src/engine/site.js';
import {normalise} from '../../amd/src/config.js';
import {Sandbox, bridgeSource, buildSrcdoc, styleElement, CSP, SANDBOX_FLAGS} from '../../amd/src/engine/sandbox-lazy.js';
import {groupProbes} from '../../amd/src/engine/probe.js';
import {cleanElement} from '../../amd/src/engine/element-lazy.js';

const acorn = createRequire(import.meta.url)('../../thirdparty/acorn/acorn.js');
const build = {style: (path, css, media) => styleElement(path, css, media), script: (path) => `[${path}]`};

test('paths of a site', () => {
    for (const path of ['index.html', 'css/style.css', 'html/sub/a-b_2.html', 'js/jquery.min.js']) {
        assert.ok(validPath(path), path);
    }
    for (const path of ['', 'a', '../a.html', '/a.html', 'a/../b.html', '.hidden.html', 'a b.html', 'x.png', 'a//b.js',
        '__proto__', `${'a'.repeat(101)}.html`]) {
        assert.ok(!validPath(path), path);
    }
    assert.ok(isSite({'index.html': ''}));
    assert.ok(!isSite({html: '', css: '', js: ''}));
    assert.ok(!isSite(null));
});

test('the files of a site are reduced to valid ones with index.html first', () => {
    const files = siteFiles({'js/a.js': 'x', 'b.css': 'y', '../c.html': 'z', 'd.html': 5});
    assert.deepEqual(Object.keys(files), ['index.html', 'b.css', 'js/a.js']);
    const many = {};
    for (let i = 0; i < 50; i++) {
        many[`p${i}.html`] = '';
    }
    assert.equal(Object.keys(siteFiles(many)).length, MAX_SITE_FILES);
    assert.deepEqual(Object.keys(fromClassic({html: 'a'})), ['index.html', 'style.css', 'script.js']);
});

test('a site has limits per file and as a whole', () => {
    assert.equal(siteOversize({'index.html': 'a'}), null);
    assert.deepEqual(siteOversize({'index.html': 'a'.repeat(MAX_SITE_FILE_BYTES + 1)}), {file: 'index.html'});
    const big = {};
    for (let i = 0; i < 5; i++) {
        big[`p${i}.html`] = 'a'.repeat(MAX_SITE_FILE_BYTES);
    }
    assert.deepEqual(siteOversize(big), {file: null});
});

test('links are resolved from the folder of the page and never leave the site', () => {
    const path = (from, href) => resolvePath(from, href).path;
    assert.equal(path('index.html', 'html/a.html'), 'html/a.html');
    assert.equal(path('html/a.html', 'b.html'), 'html/b.html');
    assert.equal(path('html/a.html', './b.html?x=1'), 'html/b.html');
    assert.equal(path('html/a.html', '../index.html'), 'index.html');
    assert.equal(path('html/a.html', '/css/style.css'), 'css/style.css');
    assert.equal(path('html/a.html', '..'), 'index.html');
    assert.equal(path('index.html', 'html/'), 'html/index.html');
    assert.equal(path('index.html', 'html%2Fa.html'), 'html/a.html');
    assert.equal(path('index.html', '../a.html'), null);
    assert.deepEqual(resolvePath('html/a.html', '#top'), {external: false, path: 'html/a.html', hash: 'top'});
    for (const href of ['http://example.com', 'HTTPS://x', '//x/y', 'mailto:a@b.c', 'data:text/html,x']) {
        assert.ok(resolvePath('index.html', href).external, href);
    }
    // A name from the preview is only looked up among the files.
    for (const href of ['constructor', '__proto__', 'toString']) {
        assert.equal(findFile({'index.html': ''}, 'index.html', href).found, false, href);
    }
});

test('a page gets its linked styles and scripts written into it', () => {
    const files = {
        'index.html': '',
        'html/a.html': '<link rel="stylesheet" href="../css/a.css" media="print">\n' +
            '<!-- <script src="no.js"></script> -->\n<script defer src="../js/late.js"></script>\n' +
            '<script src="../js/a.js"></script><p>x</p><link rel="stylesheet" href="no.css">' +
            '<script src="https://example.com/x.js"></script>',
        'css/a.css': 'p {}',
        'js/a.js': '1',
        'js/late.js': '2',
        'style.css': 's {}',
        'script.js': '3',
    };
    const page = composePage(files, 'html/a.html', 'auto', build);
    assert.equal(page.html, '<style data-weblab-file="css/a.css" media="print">p {}</style>\n' +
        '<!-- <script src="no.js"></script> -->\n\n[js/a.js]<p>x</p><script src="https://example.com/x.js"></script>' +
        '[js/late.js]');
    assert.deepEqual(page.missing, ['no.css']);
    assert.deepEqual(page.external, ['https://example.com/x.js']);
    assert.equal(page.autoStyle, 'style.css');
    assert.equal(page.autoScript, 'script.js');
    const manual = composePage(files, 'html/a.html', 'manual', build);
    assert.equal(manual.autoStyle, null);
    assert.equal(manual.autoScript, null);
    const linked = composePage({'index.html': '<link rel="stylesheet" href="style.css">', 'style.css': 'a{}'},
        'index.html', 'auto', build);
    assert.equal(linked.autoStyle, null);
});

test('a configuration of a site keeps its modes and link mode; three files stay as they were', () => {
    const cfg = normalise({schema: 'weblab-v1', files: {'index.html': 'a', 'css/x.css': 'b'},
        tabs: {'css/x.css': 'readonly', html: 'hidden'}, linkmode: 'manual'});
    assert.deepEqual(cfg.tabs, {'index.html': 'editable', 'css/x.css': 'readonly'});
    assert.equal(cfg.linkmode, 'manual');
    assert.equal(normalise({files: {'index.html': ''}, linkmode: 'x'}).linkmode, 'auto');
    const classic = normalise({files: {html: 'a'}});
    assert.deepEqual(classic.files, {html: 'a', css: '', js: ''});
    assert.ok(!('linkmode' in classic));
});

test('a run of a site composes the page, guards its scripts and keeps sandbox and policy', async() => {
    const events = [];
    const target = {onEvent: (e) => events.push(e), guardLoops: true, loadParser: async() => acorn};
    const sandbox = Object.assign(Object.create(Sandbox.prototype), {options: target, runs: 1});
    const page = await sandbox.preparePage({
        'index.html': '<script src="a.js"></script><script src="bad.js"></script><img src="x"><link rel=stylesheet href=n.css>',
        'a.js': 'while (true) { "$&</script>"; }',
        'bad.js': 'let = ;',
        'script.js': 'for (;;) {}',
    }, {page: 'index.html', hash: 'x', linkmode: 'auto'}, 1);
    assert.match(page.files.html, /^<script>[^]*while \(true\) \{if \(__weblabLoop[^]*"\$&<\\\/script>"/);
    assert.match(page.files.html, /<\/script><script><\/script><img/);
    assert.match(page.files.js, /__weblabLoop/);
    assert.equal(page.styleName, null);
    assert.deepEqual(page.links, {hash: 'x', search: ''});
    assert.deepEqual(events.map((e) => [e.type, e.file || e.href]), [['syntax', 'bad.js'], ['nofile', 'n.css']]);
    const doc = buildSrcdoc(page.files, {token: 't', links: page.links, styleName: page.styleName});
    assert.ok(doc.startsWith(`<!DOCTYPE html><html><head><meta http-equiv="Content-Security-Policy" content="${CSP}">`));
    assert.ok(!doc.includes('data-weblab-file="style.css"'));
    assert.equal(SANDBOX_FLAGS, 'allow-scripts allow-forms');
});

test('only the bridge of a site handles links, and it is valid JavaScript', () => {
    assert.ok(!bridgeSource('t', 1000).includes("post('link'"));
    const source = bridgeSource('t', 1000, 100, {hash: 'a"</b>'});
    assert.ok(source.includes("post('link'"));
    acorn.parse(source, {ecmaVersion: 5});
});

test('probes of a site are grouped by page; the inspector accepts its style sheets', () => {
    const groups = groupProbes({0: {type: 'dom'}, 1: {type: 'dom', file: 'html/a.html'}, 2: {type: 'dom', file: 'html/a.html'}});
    assert.deepEqual(groups.map((g) => [g.page, g.items.length]), [[undefined, 1], ['html/a.html', 2]]);
    const report = cleanElement({path: 'p', rules: [{origin: 'css/a.css', declarations: []}, {origin: '../x.css',
        declarations: []}]});
    assert.deepEqual(report.rules.map((r) => r.origin), ['css/a.css']);
});
