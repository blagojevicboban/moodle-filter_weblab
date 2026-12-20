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
 * Tests of the built-in presets and the library pack registry.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {PRESETS, CATEGORIES, getPreset} from '../../amd/src/presets.js';
import {PACKS, PACK_IDS, selectPacks, loadPacks} from '../../amd/src/packs.js';
import {normalise} from '../../amd/src/config.js';
import {presetTasks, presetOnly, translateTasks} from '../../amd/src/presettasks.js';
import {instrument} from '../../amd/src/engine/loopguard-lazy.js';
import {isSite} from '../../amd/src/engine/site.js';
import {transformJsx} from '../../amd/src/engine/jsx-lazy.js';

const acorn = createRequire(import.meta.url)('../../thirdparty/acorn/acorn.js');
// The React pack turns JSX into plain JavaScript before the script runs; so do the tests.
const sucrase = (() => {
    let module = null;
    globalThis.define = Object.assign((deps, factory) => {
        module = factory();
    }, {amd: true});
    createRequire(import.meta.url)('../../thirdparty/sucrase/sucrase.js');
    delete globalThis.define;
    return module;
})();
const plain = (preset, code) => ((preset.libs || []).includes('react') ? transformJsx(code, sucrase).code : code);
const root = new URL('../../', import.meta.url);
const langKeys = (lang) => new Set([...fs.readFileSync(new URL(`lang/${lang}/filter_weblab.php`, root), 'utf8')
    .matchAll(/\$string\['([^']+)'\]/g)].map((m) => m[1]));

test('seventy-four presets with unique ids in known categories', () => {
    assert.equal(PRESETS.length, 74);
    assert.equal(new Set(PRESETS.map((p) => p.id)).size, PRESETS.length);
    for (const p of PRESETS) {
        assert.ok(CATEGORIES.includes(p.category), p.id);
        assert.match(p.id, /^[a-z]+(_[a-z]+)+$/);
        const names = Object.keys(p.files);
        if (isSite(p.files)) {
            // The order of a site is the order the widget shows, so that task comments keep their numbers.
            assert.deepEqual(names, Object.keys(normalise({preset: p.id}).files), p.id);
            assert.ok(names.every((name) => typeof p.files[name] === 'string'), p.id);
        } else {
            assert.equal(typeof p.files.html, 'string');
            assert.equal(typeof p.files.css, 'string');
            assert.equal(typeof p.files.js, 'string');
        }
    }
    assert.equal(getPreset('nothing'), null);
});

test('every preset and category has a name in every shipped language', () => {
    for (const lang of ['en', 'sr_lt', 'sr_cr']) {
        const keys = langKeys(lang);
        for (const p of PRESETS) {
            assert.ok(keys.has(`preset_${p.id}`), `${lang} preset_${p.id}`);
            assert.ok(keys.has(`preset_${p.id}_desc`), `${lang} preset_${p.id}_desc`);
        }
        for (const c of CATEGORIES) {
            assert.ok(keys.has(`presetcat_${c}`), `${lang} presetcat_${c}`);
        }
    }
});

test('preset JavaScript parses and preset libraries exist', () => {
    for (const p of PRESETS) {
        Object.keys(p.files).filter((name) => name === 'js' || name.endsWith('.js')).forEach((name) => {
            if (p.files[name].trim()) {
                assert.equal(instrument(plain(p, p.files[name]), acorn).ok, true, `${p.id} ${name}`);
            }
        });
        for (const lib of p.libs || []) {
            assert.ok(PACKS[lib], `${p.id}: ${lib}`);
        }
    }
});

test('a configuration can start from a preset; given fields win', () => {
    const cfg = normalise({schema: 'weblab-v1', preset: 'libs_bootstrap_cards', viewport: 'tablet'});
    assert.equal(cfg.files.html, getPreset('libs_bootstrap_cards').files.html);
    assert.deepEqual(cfg.libs, ['bootstrap']);
    assert.equal(cfg.viewport, 'tablet');
    const media = normalise({preset: 'css_media', tabs: {css: 'readonly'}});
    assert.equal(media.viewport, 'mobile');
    assert.deepEqual(media.tabs, {html: 'readonly', css: 'readonly', js: 'hidden'});
    const own = normalise({preset: 'js_counter', files: {html: '<p>own</p>'}});
    assert.equal(own.files.html, '<p>own</p>');
    assert.equal(own.files.js, '');
    assert.equal(normalise({}).autorun, true);
    assert.equal(normalise({autorun: false}).autorun, false);
});

test('packs: selection by the site whitelist, files exist with licences', () => {
    assert.deepEqual(selectPacks(['bootstrap', 'jquery', 'jquery']), {allowed: ['jquery', 'bootstrap'], refused: []});
    assert.deepEqual(selectPacks(['Bootstrap', 'react'], ['jquery']), {allowed: [], refused: ['bootstrap', 'react']});
    assert.deepEqual(selectPacks(undefined), {allowed: [], refused: []});
    const xml = fs.readFileSync(new URL('thirdpartylibs.xml', root), 'utf8');
    for (const id of PACK_IDS) {
        for (const file of [...PACKS[id].styles, ...PACKS[id].scripts]) {
            const text = fs.readFileSync(new URL(`thirdparty/packs/${file}`, root), 'utf8');
            assert.doesNotMatch(text, /sourceMappingURL/, file);
        }
        assert.ok(fs.readdirSync(new URL(`thirdparty/packs/${id}/`, root)).some((f) => /^LICENSE/.test(f)), id);
        assert.ok(xml.includes(`<location>thirdparty/packs/${id}</location>`), id);
        assert.ok(xml.includes(`<version>${PACKS[id].version}</version>`), id);
    }
    const php = fs.readFileSync(new URL('classes/text_filter.php', root), 'utf8');
    for (const id of PACK_IDS) {
        assert.ok(php.includes(`'${id}' => '${PACKS[id].name} ${PACKS[id].version}'`), `text_filter LIBS ${id}`);
    }
});

test('packs: sources are read once and in registry order', async() => {
    globalThis.M = {cfg: {wwwroot: 'https://moodle.test'}};
    const seen = [];
    const fetchText = async(url) => {
        seen.push(url);
        return `/* ${url.split('/').pop()} */`;
    };
    const libs = await loadPacks(['jquery', 'bootstrap'], fetchText);
    assert.deepEqual(libs.styles, ['/* bootstrap.min.css */']);
    assert.deepEqual(libs.scripts, ['/* jquery.min.js */', '/* bootstrap.bundle.min.js */']);
    await loadPacks(['jquery'], fetchText);
    assert.equal(seen.length, 3);
    assert.ok(seen[0].startsWith('https://moodle.test/filter/weblab/thirdparty/packs/'));
});

const langStrings = (lang) => Object.fromEntries([...fs.readFileSync(new URL(`lang/${lang}/filter_weblab.php`, root), 'utf8')
    .matchAll(/^\$string\['([^']+)'\] = '((?:[^'\\]|\\.)*)';$/gm)].map((m) => [m[1], m[2].replace(/\\(.)/g, '$1')]));

test('every task comment has a string in every language, the English one equal to the comment', () => {
    const [en, lt, cr] = ['en', 'sr_lt', 'sr_cr'].map(langStrings);
    for (const p of PRESETS) {
        const tasks = presetTasks(p.id);
        assert.ok(tasks.length, p.id);
        for (const {key, text} of tasks) {
            assert.equal(en[key], text, key);
            assert.match(lt[key], /^Zadatak: /, key);
            assert.match(cr[key], /^Задатак: /, key);
        }
        // English changes nothing; a translation changes only the comments and keeps the code valid.
        assert.deepEqual(translateTasks(p.files, tasks.map((t) => en[t.key])), p.files, p.id);
        const files = translateTasks(p.files, tasks.map((t) => lt[t.key]));
        assert.equal(Object.values(files).join('').split('Zadatak: ').length - 1, tasks.length, p.id);
        assert.ok(!Object.values(files).join('').includes('Task:'), p.id);
        Object.keys(files).filter((name) => name === 'js' || name.endsWith('.js')).forEach((name) => {
            if (files[name].trim()) {
                assert.equal(instrument(plain(p, files[name]), acorn).ok, true, `${p.id} ${name}`);
            }
        });
    }
});

test('only an embed without files of its own is translated, and a text cannot end a comment', () => {
    assert.equal(presetOnly({preset: 'js_vat'}), 'js_vat');
    assert.equal(presetOnly({preset: 'js_vat', files: {html: ''}}), null);
    assert.equal(presetOnly({preset: 'nothing'}), null);
    const files = getPreset('css_boxmodel').files;
    assert.deepEqual(translateTasks(files, ['x */ body {}']), files);
    assert.deepEqual(translateTasks(files, []), files);
});
