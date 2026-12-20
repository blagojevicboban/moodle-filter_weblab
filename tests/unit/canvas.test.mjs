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
 * Tests of the canvas helpers (amd/src/engine/canvas.js) and of the canvas probes.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {gridStep, canvasGridSource, canvasRecorderSource} from '../../amd/src/engine/canvas-lazy.js';
import {probeScript} from '../../amd/src/engine/probe.js';
import {buildSrcdoc} from '../../amd/src/engine/sandbox-lazy.js';

test('the grid has about eight lines along the longer side', () => {
    assert.equal(gridStep(100), 10);
    assert.equal(gridStep(320), 50);
    assert.equal(gridStep(800), 100);
    assert.equal(gridStep(100000), 1000);
});

test('the page sources are ES5', () => {
    for (const source of [canvasGridSource(), canvasRecorderSource()]) {
        assert.ok(!/=>|\bconst\b|\blet\b|`/.test(source));
        assert.doesNotThrow(() => new vm.Script(source));
    }
});

test('the recorder counts calls and the probe reads counts before pixels', async() => {
    class Context {
        arc() {
            return 'arc';
        }

        getImageData(x, y) {
            return {data: [x, y, 3, 255]};
        }
    }
    const context = new Context();
    const canvas = {getContext: () => context};
    const out = await new Promise((resolve) => {
        const page = {
            setTimeout, JSON, String, Array, Object,
            document: {readyState: 'complete', currentScript: null, querySelector: (s) => (s === 'canvas' ? canvas : null)},
            CanvasRenderingContext2D: Context,
        };
        page.window = page;
        page.__weblabReport = resolve;
        vm.createContext(page);
        vm.runInContext(canvasRecorderSource(), page);
        context.arc();
        context.arc();
        vm.runInContext(probeScript([
            {index: '0', probe: {type: 'canvas_pixel', selector: 'canvas', x: 5, y: 6}},
            {index: '1', probe: {type: 'canvas_calls', method: 'getImageData'}},
            {index: '2', probe: {type: 'canvas_calls', method: 'arc'}},
            {index: '3', probe: {type: 'canvas_pixel', selector: '#none', x: 0, y: 0}},
        ]), page);
    });
    assert.deepEqual(Array.from(out[0].value), [5, 6, 3, 255]);
    assert.equal(out[1].value, 0);
    assert.equal(out[2].value, 2);
    assert.match(out[3].error, /no canvas/);
});

test('the script of the checks comes before the libraries and the student code', () => {
    const html = buildSrcdoc({html: '<p>student</p>', css: '', js: ''}, {token: 't', beforeScript: 'var recorder = 1;',
        libScripts: ['var lib = 1;']});
    assert.ok(html.indexOf('var recorder') < html.indexOf('<p>student</p>'));
    assert.ok(html.indexOf('var recorder') < html.indexOf('var lib'));
    assert.ok(html.indexOf('Content-Security-Policy') < html.indexOf('var recorder'));
});
