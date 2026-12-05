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
 * Measurements for the browser checks of qtype_weblab.
 *
 * A probe says what to measure, never the expected value: a computed style, the number of grid tracks, the return
 * value of a function, the number of elements after clicks and input, the colour of a canvas pixel, or the number of
 * calls of a canvas method. The page runs in a hidden sandbox at the
 * width of the probe; a script after the student code measures and reports the values, and the server compares them.
 *
 * @module     filter_weblab/engine/probe
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {isSite} from './site';
import {Sandbox} from './sandbox';
import {canvasRecorderSource} from './canvas';

/** Width of the hidden frame for each viewport. */
export const WIDTHS = {desktop: 1200, tablet: 768, mobile: 375};

/** Time one hidden page may take to report. */
export const PROBE_TIMEOUT_MS = 5000;

const NAME = /^[A-Za-z_$][\w$]*$/;

/**
 * Group the probes into pages: per viewport one page for styles and functions, one page per interaction (clicks change
 * the page, so every interaction starts from a fresh one).
 *
 * @param {Object} probes probes by check index
 * A probe of a site names its page in file (default index.html).
 *
 * @returns {Array<{viewport: string, page: (string|undefined), items: Array<{index: string, probe: Object}>}>}
 */
export const groupProbes = (probes) => {
    const groups = [];
    const shared = {};
    Object.keys(probes || {}).forEach((index) => {
        const probe = probes[index];
        const viewport = WIDTHS[probe.viewport] ? probe.viewport : 'desktop';
        const page = typeof probe.file === 'string' && probe.file ? {page: probe.file} : {};
        const key = `${viewport} ${page.page || ''}`;
        if (probe.type === 'js_interaction') {
            groups.push(Object.assign({viewport, items: [{index, probe}]}, page));
        } else {
            if (!shared[key]) {
                shared[key] = Object.assign({viewport, items: []}, page);
                groups.push(shared[key]);
            }
            shared[key].items.push({index, probe});
        }
    });
    return groups;
};

/**
 * The script that measures a group of probes inside the page and reports {index: {value} or {value, error}}.
 *
 * @param {Array<{index: string, probe: Object}>} items
 * @returns {string} JavaScript source
 */
export const probeScript = (items) => {
    // The recorded calls are read first: reading a pixel is a call of the canvas too.
    const order = (probe) => (probe.type === 'canvas_calls' ? 0 : 1);
    const direct = items.filter(({probe}) => probe.type !== 'js_interaction').sort((a, b) => order(a.probe) - order(b.probe));
    const calls = direct.map(({index, probe}) => {
        const key = JSON.stringify(String(index));
        if (probe.type === 'js_function') {
            if (!NAME.test(probe.name)) {
                return `out[${key}] = {value: null, error: 'bad name'};`;
            }
            // A top-level const or let is not a property of window, but a later script sees it by its name.
            return `try { out[${key}] = {value: typeof ${probe.name} === 'function' ? ` +
                `clean(${probe.name}.apply(null, ${JSON.stringify(probe.args || [])})) : null` +
                `}; if (typeof ${probe.name} !== 'function') { out[${key}].error = ${JSON.stringify(probe.name)} + ` +
                `' is not a function'; } } catch (e) { out[${key}] = {value: null, error: String(e && e.message || e)}; }`;
        }
        return `out[${key}] = measure(${JSON.stringify(probe)});`;
    }).join('\n');
    return `(function() {
'use strict';
var report = window.__weblabReport;
var out = {};
var clean = function(v) {
    try { return v === undefined ? null : JSON.parse(JSON.stringify(v)); } catch (e) { return String(v); }
};
var tracks = function(value) {
    var text = String(value).replace(/\\[[^\\]]*\\]/g, ' ').trim();
    return text === '' || text === 'none' ? 0 : text.split(/\\s+(?![^(]*\\))/).length;
};
var style = function(probe) {
    var el = document.querySelector(probe.selector);
    if (!el) { return {value: null, error: 'no element ' + probe.selector}; }
    var value = getComputedStyle(el).getPropertyValue(probe.property).trim();
    return {value: probe.type === 'css_computed_count' ? tracks(value) : value};
};
var pixel = function(probe) {
    var el = document.querySelector(probe.selector);
    if (!el || !el.getContext) { return {value: null, error: 'no canvas ' + probe.selector}; }
    var context = el.getContext('2d');
    if (!context) { return {value: null, error: 'no 2d context ' + probe.selector}; }
    return {value: Array.prototype.slice.call(context.getImageData(probe.x, probe.y, 1, 1).data)};
};
var recorded = function(probe) {
    if (!window.__weblabCanvas) { return {value: null, error: 'no recorder'}; }
    return {value: window.__weblabCanvas(probe.method)};
};
var measure = function(probe) {
    try {
        if (probe.type === 'css_computed' || probe.type === 'css_computed_count') { return style(probe); }
        if (probe.type === 'canvas_pixel') { return pixel(probe); }
        if (probe.type === 'canvas_calls') { return recorded(probe); }
        return {value: null, error: 'unknown probe'};
    } catch (e) {
        return {value: null, error: String(e && e.message || e)};
    }
};
var interact = function(probe, done) {
    try {
        probe.actions.forEach(function(action) {
            var el = document.querySelector(action.selector);
            if (!el) { throw new Error('no element ' + action.selector); }
            if (action.type === 'input') {
                el.value = action.value;
                el.dispatchEvent(new Event('input', {bubbles: true}));
                el.dispatchEvent(new Event('change', {bubbles: true}));
            } else {
                el.click();
            }
        });
    } catch (e) {
        done({value: null, error: String(e && e.message || e)});
        return;
    }
    setTimeout(function() { done({value: document.querySelectorAll(probe.selector).length}); }, 150);
};
var run = function() {
    var items = ${JSON.stringify(items.filter(({probe}) => probe.type === 'js_interaction'))};
    ${calls}
    if (items.length) {
        interact(items[0].probe, function(result) { out[items[0].index] = result; report(out); });
    } else {
        report(out);
    }
};
var later = function() { setTimeout(run, 50); };
if (document.readyState === 'complete') { later(); } else { window.addEventListener('load', later); }
})();`;
};

/**
 * Measure every probe.
 *
 * @param {Object} files the response: {html, css, js} or the map of paths of a site
 * @param {Object} probes probes by check index (from the server)
 * @param {Object} [libs] {scripts, styles} library sources, and linkmode of a site
 * @param {Object} [options]
 * @param {HTMLElement} [options.host] where the hidden frames go (default: document.body)
 * @param {number} [options.timeoutMs]
 * @returns {Promise<Object>} measurements by check index; a page that did not report gives {value: null, error}
 */
export const runProbes = async(files, probes, libs = {}, options = {}) => {
    const results = {};
    for (const group of groupProbes(probes)) {
        const measured = await measureGroup(files, group, libs, options);
        Object.assign(results, measured);
    }
    return results;
};

/**
 * Run one page and wait for its report.
 *
 * @param {Object} files
 * @param {{viewport: string, items: Array}} group
 * @param {Object} libs
 * @param {Object} options
 * @returns {Promise<Object>}
 */
const measureGroup = (files, group, libs, options) => new Promise((resolve) => {
    const holder = document.createElement('div');
    holder.setAttribute('aria-hidden', 'true');
    holder.style.cssText = `position: absolute; left: -10000px; top: 0; width: ${WIDTHS[group.viewport]}px; ` +
        'height: 800px; overflow: hidden; visibility: hidden;';
    (options.host || document.body).appendChild(holder);
    let sandbox = null;
    let timer = null;
    const finish = (data, error) => {
        clearTimeout(timer);
        const out = {};
        group.items.forEach(({index}) => {
            out[index] = data && data[index] && typeof data[index] === 'object' ? data[index] : {value: null, error};
        });
        if (sandbox) {
            sandbox.destroy();
        }
        holder.remove();
        resolve(out);
    };
    sandbox = new Sandbox(holder, {
        onEvent: (event) => {
            if (event.type === 'report') {
                finish(event.data, '');
            } else if (event.type === 'hang' || event.type === 'navigation' || event.type === 'domlimit' ||
                    event.type === 'toolarge') {
                finish(null, event.type);
            }
        },
    });
    timer = setTimeout(() => finish(null, 'timeout'), options.timeoutMs || PROBE_TIMEOUT_MS);
    const extra = {after: probeScript(group.items)};
    if (group.items.some(({probe}) => probe.type === 'canvas_calls')) {
        extra.before = canvasRecorderSource();
    }
    extra.site = {page: group.page, linkmode: libs.linkmode};
    if (group.page && isSite(files) && !Object.prototype.hasOwnProperty.call(files, group.page)) {
        finish(null, 'nofile');
        return;
    }
    sandbox.run(files, Object.assign({}, libs, extra)).catch(() => finish(null, 'error'));
});
