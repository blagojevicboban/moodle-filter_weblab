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
 * Isolated preview of student HTML, CSS and JavaScript.
 *
 * The page runs in an iframe with sandbox="allow-scripts allow-forms" only (opaque origin: no Moodle cookies, DOM or storage) and a
 * Content-Security-Policy meta element as the first element of its head (no network). A bridge script, injected before
 * any student code, forwards console output and errors to the parent with postMessage and a one-time token, answers
 * the parent's watchdog pings, and stops instrumented loops that run too long (see engine/loopguard).
 *
 * @module     filter_weblab/engine/sandbox-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {instrument} from './loopguard-lazy';
import {toolsSource, A11Y_RULES, A11Y_MAX} from './tools-lazy';
import {loadParser} from './parser-lazy';
import {loadJsx, transformJsx} from './jsx-lazy';
import {cleanElement} from './element-lazy';
import {shimsSource, cleanStorage, cleanRequest, DIALOGS} from './shims-lazy';
import {apiSource, cleanApiLog} from './api-lazy';
import {isSite, composePage, siteOversize, HOME} from './site';
import {inlineMedia, inlineCss, hostSources, mediaShimSource} from './media-lazy';

/** The policy of every preview page. default-src 'none' also covers connect-src, frame-src, worker-src and object-src. */
export const CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; " +
    "media-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'";

/**
 * The policy with the hosts the admin allows for images, media and frames (none by default). A pack that compiles templates
 * in the page (Vue) also gets 'unsafe-eval' for scripts: the page has no network and an opaque origin, so this adds nothing
 * the student code cannot already do with inline scripts.
 *
 * @param {string[]} [hosts] clean hosts (see engine/media cleanHosts)
 * @param {boolean} [allowEval] allow new Function() in the page
 * @returns {string}
 */
export const buildCsp = (hosts = [], allowEval = false) => {
    const base = allowEval ? CSP.replace("script-src 'unsafe-inline'", "script-src 'unsafe-inline' 'unsafe-eval'") : CSP;
    if (!hosts.length) {
        return base;
    }
    const list = hostSources(hosts);
    return base.replace('img-src data: blob:', `img-src data: blob: ${list}`)
        .replace('media-src data: blob:', `media-src data: blob: ${list}`) + `; frame-src ${list}`;
};

/**
 * Sandbox flags of the preview iframe: scripts, and forms (without allow-forms the browser never fires the submit event, so
 * the request of a form could not be shown). Never allow-same-origin, popups, modals or top navigation. A form cannot reach
 * anything: the policy has form-action 'none' and the bridge cancels the submit event (see engine/shims).
 */
export const SANDBOX_FLAGS = 'allow-scripts allow-forms';

/** Largest accepted size of one file (HTML, CSS or JS) in bytes. */
export const MAX_FILE_BYTES = 256 * 1024;

/** A tick of the watchdog that comes later than this many intervals was held back by the browser. */
const LATE_TICKS = 3;

/** Default limits: a single loop may run this long, the page must answer a watchdog ping this fast. */
export const DEFAULTS = {loopLimitMs: 1000, hangMs: 2000, pingMs: 400, maxNodes: 50000};

/**
 * Make text safe inside an inline script element: it must not close the element or open an HTML comment.
 * "<\/" and "<\!" mean the same as "</" and "<!" inside JavaScript strings, template literals and regular expressions.
 *
 * @param {string} code
 * @returns {string}
 */
export const escapeScript = (code) => String(code).replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');

/**
 * Make text safe inside an inline style element ("\/" is "/" in CSS).
 *
 * @param {string} css
 * @returns {string}
 */
export const escapeStyle = (css) => String(css).replace(/<\/(style)/gi, '<\\/$1');

/**
 * A number from a message of the page, 0 when it is not one.
 *
 * @param {*} value
 * @returns {number}
 */
const count = (value) => Number(value) || 0;

/**
 * Byte length of a string in UTF-8.
 *
 * @param {string} text
 * @returns {number}
 */
const byteLength = (text) => (typeof TextEncoder === 'undefined' ? text.length : new TextEncoder().encode(text).length);

/**
 * A random one-time token for one run.
 *
 * @returns {string}
 */
export const newToken = () => {
    const bytes = new Uint8Array(16);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
        crypto.getRandomValues(bytes);
    } else {
        for (let i = 0; i < bytes.length; i++) {
            bytes[i] = Math.floor(Math.random() * 256);
        }
    }
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
};

/**
 * The part of the bridge of a site: a click on a link asks the widget for the other page, "#name" scrolls.
 *
 * @param {string} hash the part of the address after "#" the page was opened with
 * @returns {string} ES5 source that uses post() of the bridge
 */
const linkSource = (hash) => `var scrollToName = function(name) {
    try { name = decodeURIComponent(name); } catch (e) { /* as written */ }
    var el = name ? (document.getElementById(name) || document.getElementsByName(name)[0]) : null;
    if (el) {
        window.scrollTo(0, el.getBoundingClientRect().top + window.pageYOffset);
    } else if (name === '' || name === 'top') {
        window.scrollTo(0, 0);
    }
};
window.addEventListener('click', function(e) {
    if (e.defaultPrevented || e.button !== 0 || !e.target || !e.target.closest) { return; }
    var link = e.target.closest('a[href], area[href]');
    if (!link) { return; }
    var href = String(link.getAttribute('href')).trim();
    if (/^javascript:/i.test(href)) { return; }
    e.preventDefault();
    if (href.charAt(0) === '#') {
        scrollToName(href.slice(1));
    } else {
        post('link', {href: href.slice(0, 500)});
    }
});
${hash ? `document.addEventListener('DOMContentLoaded', function() { scrollToName(${JSON.stringify(String(hash))}); });` : ''}`;

/**
 * A page of one file: a click on a link that stays in the page ("#name", "#/route") sets the hash. Left to the browser,
 * the click would load the srcdoc again, which looks like a navigation. The hash events and scrolling work as usual,
 * so a router of a single page application can follow location.hash.
 */
const HASH_LINKS = `window.addEventListener('click', function(e) {
    if (e.defaultPrevented || e.button !== 0 || !e.target || !e.target.closest) { return; }
    var link = e.target.closest('a[href], area[href]');
    if (!link || String(link.getAttribute('href')).trim().charAt(0) !== '#') { return; }
    e.preventDefault();
    try { location.hash = String(link.getAttribute('href')).trim(); } catch (err) { /* about:srcdoc refuses */ }
});`;

/**
 * The bridge that runs inside the preview before any student code.
 *
 * @param {string} token one-time token of this run
 * @param {number} loopLimitMs time a single loop may run
 * @param {number} [maxNodes] largest number of elements the page may have
 * @param {{hash: string, search: string, post: ?Object}|null} [links] handle the links of a site (null: leave them to the browser);
 *     search is the query a GET form sent, post is the body and fields a POST form sent
 * @param {{ok: string, cancel: string, seed: Object}|null} [shims] dialogs, cookies, storage and forms (see engine/shims)
 * @param {Object|null} [api] the fake REST API of the exercise (normalised, see engine/api)
 * @returns {string} JavaScript source
 */
export const bridgeSource = (token, loopLimitMs, maxNodes = DEFAULTS.maxNodes, links = null, shims = null,
    api = null) => `(function() {
'use strict';
var token = ${JSON.stringify(token)};
var target = window.parent;
window.__weblabSearch = ${JSON.stringify(links && links.search ? String(links.search) : '').replace(/</g, '\\u003c')};
window.__weblabPost = ${JSON.stringify(links && links.post ? links.post : null).replace(/</g, '\\u003c')};
var post = function(type, data) {
    try { target.postMessage({weblab: token, type: type, data: data}, '*'); } catch (e) { /* closed */ }
};
var describe = function(value, depth) {
    try {
        if (value === undefined) { return 'undefined'; }
        if (typeof value === 'string') { return depth ? JSON.stringify(value) : value; }
        if (typeof value === 'function') { return 'function ' + (value.name || '') + '()'; }
        if (value instanceof Error) { return value.name + ': ' + value.message; }
        if (typeof Element !== 'undefined' && value instanceof Element) {
            return '<' + value.tagName.toLowerCase() + (value.id ? '#' + value.id : '') + '>';
        }
        if (value && typeof value === 'object') {
            if ((depth || 0) > 2) { return Array.isArray(value) ? '[...]' : '{...}'; }
            if (Array.isArray(value)) {
                return '[' + value.slice(0, 50).map(function(v) { return describe(v, (depth || 0) + 1); }).join(', ') + ']';
            }
            return '{' + Object.keys(value).slice(0, 50).map(function(k) {
                return k + ': ' + describe(value[k], (depth || 0) + 1);
            }).join(', ') + '}';
        }
        return String(value);
    } catch (e) {
        return '?';
    }
};
['log', 'info', 'warn', 'error', 'debug'].forEach(function(level) {
    var original = console[level];
    console[level] = function() {
        var text = Array.prototype.map.call(arguments, function(a) { return describe(a, 0); }).join(' ');
        post('console', {level: level, text: text.slice(0, 10000)});
        if (original) { original.apply(console, arguments); }
    };
});
// console.table: rows and columns as text; the console of the exercise has a monospace font.
var tableText = function(data, only) {
    var columns = [];
    var hasValue = false;
    var isRow = function(row) { return !!row && typeof row === 'object'; };
    var cell = function(value) { return describe(value, 1).slice(0, 40); };
    var keys = Object.keys(data).slice(0, 100);
    keys.forEach(function(key) {
        if (!isRow(data[key])) { hasValue = true; return; }
        Object.keys(data[key]).forEach(function(name) {
            if (columns.indexOf(name) < 0 && columns.length < 20) { columns.push(name); }
        });
    });
    if (Array.isArray(only)) { columns = only.map(String); hasValue = false; }
    var lines = [['(index)'].concat(columns, hasValue ? ['Values'] : [])].concat(keys.map(function(key) {
        var row = data[key];
        return [key].concat(columns.map(function(name) {
            return isRow(row) && name in row ? cell(row[name]) : '';
        }), hasValue ? [isRow(row) ? '' : cell(row)] : []);
    }));
    var widths = lines[0].map(function(name, i) {
        return Math.max.apply(null, lines.map(function(line) { return line[i].length; }));
    });
    return lines.map(function(line) {
        return line.map(function(text, i) {
            return text + new Array(widths[i] - text.length + 1).join(' ');
        }).join(' | ').replace(/ +$/, '');
    }).join('\\n');
};
var originalTable = console.table;
console.table = function(data, only) {
    var text;
    try {
        text = data && typeof data === 'object' ? tableText(data, only) : describe(data, 0);
    } catch (e) {
        text = describe(data, 0);
    }
    post('console', {level: 'log', text: text.slice(0, 10000)});
    if (originalTable) { originalTable.apply(console, arguments); }
};
window.addEventListener('error', function(e) {
    post('error', {message: String(e.message || 'Error'), line: e.lineno || 0, column: e.colno || 0});
});
document.addEventListener('securitypolicyviolation', function(e) {
    var blocked = String(e.blockedURI || '');
    if (/^https?:/i.test(blocked)) {
        post('blocked', {url: blocked.slice(0, 300)});
    }
});
window.addEventListener('unhandledrejection', function(e) {
    post('error', {message: 'Uncaught (in promise) ' + describe(e.reason, 0), line: 0, column: 0});
});
var nodes = function() { return document.getElementsByTagName('*').length; };
var tooBig = false;
var checkNodes = function() {
    var count = nodes();
    if (!tooBig && count > ${Number(maxNodes)}) {
        tooBig = true;
        post('domlimit', {count: count});
    }
};
${toolsSource()}
${links ? linkSource(links.hash) : HASH_LINKS}
${shims ? shimsSource(shims) : ''}
${api ? apiSource(api) : ''}
window.addEventListener('message', function(e) {
    if (e.source !== target || !e.data || e.data.weblab !== token) { return; }
    if (e.data.type === 'ping') {
        post('pong', {n: e.data.n});
        checkNodes();
    } else if (e.data.type === 'tool' && Object.prototype.hasOwnProperty.call(tools, e.data.name)) {
        try { tools[e.data.name](e.data.args); } catch (err) { post('error', {message: String(err), line: 0, column: 0}); }
    }
});
var now = performance.now.bind(performance);
var stopped = false;
var lock = function(name, value) {
    Object.defineProperty(window, name, {value: value, writable: false, configurable: false, enumerable: false});
};
lock('__weblabNow', now);
lock('__weblabLoop', function(start, line) {
    if (stopped) { return true; }
    if (now() - start > ${Number(loopLimitMs)}) {
        stopped = true;
        post('loop', {line: line});
        return true;
    }
    return false;
});
lock('__weblabReport', function(data) { post('report', data); });
document.addEventListener('DOMContentLoaded', function() { post('ready', {}); checkNodes(); });
if (document.currentScript) { document.currentScript.remove(); }
})();`;

/**
 * A style element of the preview. The inspector tells by its attribute where a rule comes from.
 *
 * @param {string} file name of the source
 * @param {string} css
 * @param {string|null} [media]
 * @returns {string}
 */
export const styleElement = (file, css, media = null) => {
    const attribute = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    return `<style data-weblab-file="${attribute(file)}"${media ? ` media="${attribute(media)}"` : ''}>` +
        `${escapeStyle(css)}</style>`;
};

/**
 * Number of line breaks in a text.
 *
 * @param {string} text
 * @returns {number}
 */
const breaks = (text) => String(text).split('\n').length - 1;

/**
 * Find the student's line for a line of the preview document (the browser counts the bridge and the packs too).
 *
 * @param {Array<{from: number, count: number, line: number, file: (string|undefined)}>} map places of the student code:
 *     first line in the document, number of lines, the line of the file it stands for, the file
 * @param {number} line line of the document
 * @returns {{line: number, file: (string|undefined)}} line 0 when the line is not student code
 */
export const locateLine = (map, line) => {
    const place = map.find((p) => line >= p.from && line < p.from + p.count);
    return place ? {line: line - place.from + place.line, file: place.file} : {line: 0, file: undefined};
};

/**
 * Assemble the preview document.
 *
 * @param {{html: string, css: string, js: string}} files student files; js must already be instrumented
 * @param {Object} options
 * @param {string} options.token one-time token
 * @param {number} [options.loopLimitMs]
 * @param {number} [options.maxNodes]
 * @param {string[]} [options.libScripts] library sources (inline JS) to load before the student JS
 * @param {string[]} [options.libStyles] library styles to load before the student CSS
 * @param {string} [options.beforeScript] script that runs right after the bridge (recorder of the checks)
 * @param {string} [options.afterScript] script that runs after the student JS (measurements of the checks)
 * @param {{hash: string}} [options.links] handle the links of a site
 * @param {{ok: string, cancel: string, seed: Object}} [options.shims] dialogs, cookies, storage and forms
 * @param {string[]} [options.hosts] hosts allowed for images, media and frames
 * @param {boolean} [options.allowEval] the page may compile templates (a pack with eval: true)
 * @param {string} [options.mediaShim] script that swaps the media paths written by the JavaScript (engine/media)
 * @param {Object} [options.api] the fake REST API (normalised, see engine/api)
 * @param {string} [options.styleName] path of files.css in a site (default style.css); null leaves the style out
 * @returns {string} the srcdoc value
 */
export const buildSrcdoc = (files, options) => buildPreview(files, options).srcdoc;

/**
 * The preview document and where the student code is in it. The options are those of buildSrcdoc().
 *
 * @param {{html: string, css: string, js: string}} files
 * @param {Object} options
 * @returns {{srcdoc: string, htmlLine: number, jsLine: number}} the lines are 1-based lines of the document
 */
export const buildPreview = (files, options) => {
    const loopLimitMs = options.loopLimitMs ?? DEFAULTS.loopLimitMs;
    const style = styleElement;
    const styleName = options.styleName === undefined ? 'style.css' : options.styleName;
    const libStyles = (options.libStyles || []).map((css) => style('library', css)).join('');
    // Every script starts on a line of its own, so that a line of the document belongs to one of them only.
    const libScripts = (options.libScripts || []).map((js) => `<script>\n${escapeScript(js)}</script>`).join('');
    const js = files.js ? `<script>\n${escapeScript(files.js)}</script>` : '';
    // The CSP meta element must be the first element: nothing the student writes can come before it. The bridge
    // follows at once, so it runs before any library or student script.
    const head = '<!DOCTYPE html><html><head>' +
        `<meta http-equiv="Content-Security-Policy" content="${buildCsp(options.hosts, options.allowEval)}">` +
        '<meta http-equiv="x-dns-prefetch-control" content="off">' +
        `<script>${escapeScript(bridgeSource(options.token, loopLimitMs, options.maxNodes ?? DEFAULTS.maxNodes,
            options.links, options.shims, options.api))}</script>` +
        (options.mediaShim ? `<script>${escapeScript(options.mediaShim)}</script>` : '') +
        (options.beforeScript ? `<script>${escapeScript(options.beforeScript)}</script>` : '') +
        '<meta name="viewport" content="width=device-width, initial-scale=1">' +
        libStyles +
        (styleName === null ? '' : style(styleName, files.css || '')) +
        '</head><body>';
    const body = (files.html || '') + libScripts;
    const htmlLine = breaks(head) + 1;
    const srcdoc = head + body + js +
        (options.afterScript ? `<script>${escapeScript(options.afterScript)}</script>` : '') +
        '</body></html>';
    return {srcdoc, htmlLine, jsLine: htmlLine + breaks(body) + 1};
};

/**
 * Check the sizes of the files.
 *
 * @param {{html: string, css: string, js: string}} files
 * @param {number} [max]
 * @returns {string|null} name of the first file that is too large
 */
export const oversizedFile = (files, max = MAX_FILE_BYTES) => {
    for (const name of ['html', 'css', 'js']) {
        if (byteLength(files[name] || '') > max) {
            return name;
        }
    }
    return null;
};

/**
 * The accessibility problems a page reported, reduced to known rules and plain values (the page is not trusted).
 *
 * @param {*} issues
 * @returns {Array<{rule: string, element: string, extra: Object|null}>}
 */
export const cleanIssues = (issues) => (Array.isArray(issues) ? issues : []).slice(0, A11Y_MAX)
    .filter((i) => i && A11Y_RULES.includes(i.rule)).map((i) => ({
        rule: i.rule,
        element: String(i.element).slice(0, 300),
        extra: i.extra && typeof i.extra === 'object' ? {
            ratio: Number(i.extra.ratio) || 0,
            min: Number(i.extra.min) || 0,
            from: Number(i.extra.from) || 0,
            to: Number(i.extra.to) || 0,
        } : null,
    }));

/** Messages of the preview that are passed on with one plain value. */
const PLAIN_EVENTS = {
    canvas: (payload) => ({count: Number(payload.count) || 0}),
    link: (payload) => ({href: String(payload.href).slice(0, 500)}),
    dialog: (payload) => ({kind: DIALOGS.includes(payload.kind) ? payload.kind : 'alert', text: String(payload.text).slice(0, 500),
        first: payload.first === true}),
    storage: (payload) => cleanStorage(payload),
    api: (payload) => {
        const entry = cleanApiLog(payload);
        return entry ? {entry} : null;
    },
    request: (payload) => {
        const request = cleanRequest(payload);
        return request ? {request} : null;
    },
};

/**
 * What the first line of a script of a site page is in the files of the student.
 *
 * @param {{path: (string|undefined), code: (string|undefined)}} entry a linked script, or the code of an inline one
 * @param {string} page path of the page
 * @param {string} source the HTML of the page
 * @returns {{file: string, line: number}}
 */
const sourceOf = (entry, page, source) => {
    if (entry.path) {
        return {file: entry.path, line: 1};
    }
    const at = source.indexOf(entry.code);
    return {file: page, line: breaks(source.slice(0, Math.max(at, 0))) + 1};
};

/**
 * One preview frame inside a container. Every run replaces the iframe with a new one and a new token.
 *
 * Events passed to onEvent: {type: 'console', level, text}, {type: 'error', message, line, column, file}
 * (the line in the file of the student, 0 when it is not in their code; no file for script.js), {type: 'syntax', message,
 * line, column}, {type: 'loop', line}, {type: 'hang'}, {type: 'navigation'},
 * {type: 'toolarge', file}, {type: 'domlimit', count}, {type: 'report', data}, {type: 'ready'},
 * {type: 'a11y', issues: [{rule, element, extra}]}, {type: 'canvas', count} (canvases under the grid),
 * {type: 'element', report} (the element picked by the inspector, see engine/element), {type: 'dialog', kind, text, first}
 * (alert, confirm or prompt; first is true for the first confirm or prompt of a run), {type: 'storage', cookies, local,
 * session} (the data of the page changed), {type: 'request', request} (a form was submitted, see engine/shims) and
 * {type: 'api', entry} (a request to the fake REST API, see engine/api).
 *
 * A site (a map of paths, see engine/site) also gives {type: 'link', href} (a link was clicked), {type: 'nofile',
 * href} (a linked file does not exist), {type: 'external', href} (a file from the network is not loaded); 'syntax'
 * then has the path of the script as file, and 'toolarge' has file null when the whole site is too large.
 */
export class Sandbox {
    /**
     * @param {HTMLElement} container element that holds the iframe
     * @param {Object} options
     * @param {Function} options.onEvent receives the events listed above
     * @param {string} [options.title] accessible title of the iframe
     * @param {boolean} [options.guardLoops=true] instrument loops (the POC turns it off to measure the watchdog alone)
     * @param {number} [options.loopLimitMs]
     * @param {number} [options.hangMs]
     * @param {number} [options.pingMs]
     * @param {number} [options.maxNodes] the page is removed when it has more elements
     * @param {Function} [options.loadParser] returns a promise of the Acorn module (default: engine/parser)
     */
    constructor(container, options) {
        this.container = container;
        this.options = Object.assign({guardLoops: true, title: '', loadParser, loadJsx}, DEFAULTS, options);
        this.runs = 0;
        this.iframe = null;
        this.token = null;
        this.timer = null;
        this.lines = [];
        this.listener = (e) => this.receive(e);
        window.addEventListener('message', this.listener);
    }

    /**
     * Run the files in a fresh iframe.
     *
     * @param {Object} files {html, css, js} or the map of paths of a site
     * @param {Object} [libs] {scripts: string[], styles: string[], before: string (script before everything else),
     *     after: string (script after the student JS), site: {page, hash, linkmode} (the page of a site to run),
     *     media: the media of the exercise (see engine/media), hosts: hosts allowed for images, media and frames,
     *     shims: {ok, cancel, seed} (dialogs, cookies and storage inside the page, see engine/shims),
     *     api: the fake REST API of the exercise (see engine/api), jsx: true to transform JSX in the student JavaScript}
     * @returns {Promise<boolean>} false when the files were not run (too large, or a newer run started meanwhile)
     */
    async run(files, libs = {}) {
        this.stop();
        const id = ++this.runs;
        this.jsx = Boolean(libs.jsx);
        const media = libs.media || {};
        const page = isSite(files) ? await this.preparePage(files, libs.site || {}, id, media) :
            await this.prepareFiles(files, id);
        if (!page) {
            return false;
        }
        if (!isSite(files)) {
            page.files.html = inlineMedia(page.files.html, HOME, media);
            page.files.css = inlineCss(page.files.css, 'style.css', media);
        } else {
            page.files.html = inlineMedia(page.files.html, (libs.site || {}).page || HOME, media);
            page.files.css = inlineCss(page.files.css, page.styleName || 'style.css', media);
        }
        this.token = newToken();
        const iframe = document.createElement('iframe');
        iframe.setAttribute('sandbox', SANDBOX_FLAGS);
        iframe.setAttribute('referrerpolicy', 'no-referrer');
        iframe.setAttribute('allow', '');
        iframe.className = 'weblab-frame';
        if (this.options.title) {
            iframe.setAttribute('title', this.options.title);
        }
        // Navigation away from the srcdoc (location, meta refresh, a link) cannot be prevented: the sandbox only blocks
        // top navigation. Detect it and remove the frame. Our own document always sends "ready" (DOMContentLoaded)
        // before its load event; a page that navigates while it is being parsed never does.
        let loads = 0;
        this.ready = false;
        const navigated = () => {
            if (this.iframe === iframe) {
                this.stop();
                this.emit({type: 'navigation'});
            }
        };
        iframe.addEventListener('load', () => {
            loads++;
            if (loads > 1) {
                navigated();
            } else {
                setTimeout(() => {
                    if (!this.ready) {
                        navigated();
                    }
                }, 300);
            }
        });
        const built = buildPreview(page.files, {
            links: page.links,
            styleName: page.styleName,
            token: this.token,
            loopLimitMs: this.options.loopLimitMs,
            maxNodes: this.options.maxNodes,
            libScripts: libs.scripts,
            libStyles: libs.styles,
            beforeScript: libs.before,
            afterScript: libs.after,
            shims: libs.shims,
            api: libs.api,
            hosts: libs.hosts,
            allowEval: Boolean(libs.eval),
            mediaShim: mediaShimSource(media, isSite(files) ? (libs.site || {}).page || HOME : HOME),
        });
        iframe.srcdoc = built.srcdoc;
        // The scripts inside the HTML come first: they lie within its lines.
        this.lines = (page.places || []).map((place) => Object.assign({}, place, {from: built.htmlLine + place.from}));
        if (page.files.js) {
            this.lines.push({from: built.jsLine, count: breaks(page.files.js) + 1, line: 1, file: page.jsFile});
        }
        if (!isSite(files)) {
            this.lines.push({from: built.htmlLine, count: breaks(page.files.html) + 1, line: 1, file: 'html'});
        }
        this.iframe = iframe;
        this.container.appendChild(iframe);
        this.watch();
        return true;
    }

    /**
     * Add loop protection to a script.
     *
     * @param {string} js
     * @param {number} id run this belongs to
     * @param {string} [file] path of the script in a site
     * @returns {Promise<string|null>} the script ('' after a reported syntax error), null when a newer run started
     */
    async guard(js, id, file) {
        if (js.trim() === '') {
            return js;
        }
        if (this.jsx) {
            const sucrase = await this.options.loadJsx();
            if (id !== this.runs) {
                return null;
            }
            const done = transformJsx(js, sucrase);
            if (!done.ok) {
                this.emit(Object.assign({type: 'syntax'}, done.error, file ? {file} : {}));
                return '';
            }
            js = done.code;
        }
        if (!this.options.guardLoops) {
            return js;
        }
        const acorn = await this.options.loadParser();
        if (id !== this.runs) {
            return null;
        }
        const result = instrument(js, acorn);
        if (!result.ok) {
            // Show the page without its script and report the syntax error, like a browser would.
            this.emit(Object.assign({type: 'syntax'}, result.error, file ? {file} : {}));
            return '';
        }
        return result.code;
    }

    /**
     * The three files, ready for buildSrcdoc().
     *
     * @param {{html: string, css: string, js: string}} files
     * @param {number} id
     * @returns {Promise<Object|null>} {files}, or null when the files are not run
     */
    async prepareFiles(files, id) {
        const big = oversizedFile(files);
        if (big) {
            this.emit({type: 'toolarge', file: big});
            return null;
        }
        const js = await this.guard(files.js || '', id);
        return js === null ? null : {files: {html: files.html || '', css: files.css || '', js}};
    }

    /**
     * One page of a site, ready for buildSrcdoc().
     *
     * @param {Object} files the site
     * @param {{page: string, hash: string, linkmode: string}} site
     * @param {number} id
     * @param {Object} [media] the media of the exercise
     * @returns {Promise<Object|null>} {files, links, styleName}, or null when the page is not run
     */
    async preparePage(files, site, id, media = {}) {
        const big = siteOversize(files);
        if (big) {
            this.emit({type: 'toolarge', file: big.file});
            return null;
        }
        const page = site.page || HOME;
        const scripts = [];
        // The page is composed with placeholders first: adding loop protection has to wait for the parser.
        const mark = `weblab-script-${newToken()}-`;
        const composed = composePage(files, page, site.linkmode, {
            style: (path, css, query) => styleElement(path, inlineCss(css, path, media), query),
            script: (path) => `${mark}${scripts.push({path}) - 1};`,
            inline: (code) => `${mark}${scripts.push({code}) - 1};`,
        });
        let html = composed.html;
        const places = [];
        for (let i = 0; i < scripts.length; i++) {
            const entry = scripts[i];
            const js = await this.guard(entry.path ? String(files[entry.path]) : entry.code, id, entry.path);
            if (js === null) {
                return null;
            }
            const start = html.indexOf(`${mark}${i};`);
            if (start >= 0) {
                const from = breaks(html.slice(0, start));
                // A script put in front of others moves them down.
                places.filter((place) => place.from > from).forEach((place) => {
                    place.from += breaks(js);
                });
                places.push(Object.assign({from, count: breaks(js) + 1}, sourceOf(entry, page, String(files[page] ?? ''))));
            }
            html = html.replace(`${mark}${i};`, () => entry.path ? `<script>${escapeScript(js)}</script>` : escapeScript(js));
        }
        let js = '';
        if (composed.autoScript) {
            js = await this.guard(String(files[composed.autoScript]), id, composed.autoScript);
        }
        if (js === null || id !== this.runs) {
            return null;
        }
        composed.missing.forEach((href) => this.emit({type: 'nofile', href}));
        composed.external.forEach((href) => this.emit({type: 'external', href}));
        return {
            files: {html, css: composed.autoStyle ? String(files[composed.autoStyle]) : '', js},
            links: Object.assign({hash: site.hash || '', search: site.search || ''}, site.post ? {post: site.post} : {}),
            styleName: composed.autoStyle,
            places,
            jsFile: composed.autoScript || undefined,
        };
    }

    /**
     * Ping the page; when it has not answered for hangMs, remove it (this also ends its renderer process
     * when the browser isolates the sandboxed frame).
     */
    watch() {
        let n = 0;
        let lastPong = Date.now();
        let lastTick = Date.now();
        this.lastPong = () => {
            lastPong = Date.now();
        };
        this.timer = setInterval(() => {
            if (!this.iframe) {
                return;
            }
            // The browser slows down or stops the timers of a tab in the background and of a sleeping computer. The page
            // then had no ping to answer, so its silence says nothing: start counting again.
            const now = Date.now();
            const late = now - lastTick > this.options.pingMs * LATE_TICKS;
            lastTick = now;
            if (late || document.hidden) {
                lastPong = now;
            }
            if (now - lastPong > this.options.hangMs) {
                this.stop();
                this.emit({type: 'hang'});
                return;
            }
            try {
                this.iframe.contentWindow.postMessage({weblab: this.token, type: 'ping', n: ++n}, '*');
            } catch (e) {
                // The frame is gone.
            }
        }, this.options.pingMs);
    }

    /**
     * Whether a message comes from the current page: the origin of a sandboxed frame is "null", so check the sender
     * window and the token instead.
     *
     * @param {MessageEvent} e
     * @returns {boolean}
     */
    isOwn(e) {
        const data = e.data;
        return !!this.iframe && e.source === this.iframe.contentWindow && !!data && typeof data === 'object' &&
            data.weblab === this.token && typeof data.type === 'string';
    }

    /**
     * Handle a message from the preview.
     *
     * @param {MessageEvent} e
     */
    receive(e) {
        if (!this.isOwn(e)) {
            return;
        }
        const data = e.data;
        if (data.type === 'pong') {
            this.lastPong();
            return;
        }
        const payload = data.data && typeof data.data === 'object' ? data.data : {};
        switch (data.type) {
            case 'console':
                this.emit({type: 'console', level: String(payload.level), text: String(payload.text)});
                break;
            case 'error':
                this.emit(Object.assign({type: 'error', message: String(payload.message), column: count(payload.column)},
                    locateLine(this.lines, count(payload.line))));
                break;
            case 'loop':
                this.emit({type: 'loop', line: Number(payload.line) || 0});
                break;
            case 'report':
                this.emit({type: 'report', data: payload});
                break;
            case 'blocked':
                this.emit({type: 'blocked', url: String(payload.url).slice(0, 300)});
                break;
            case 'domlimit':
                // A DOM bomb slows every later run in the shared renderer process: remove the page.
                this.stop();
                this.emit({type: 'domlimit', count: Number(payload.count) || 0});
                break;
            case 'a11y':
                this.emit({type: 'a11y', issues: cleanIssues(payload.issues)});
                break;
            case 'element': {
                const report = cleanElement(payload);
                if (report) {
                    this.emit({type: 'element', report});
                }
                break;
            }
            case 'ready':
                this.ready = true;
                this.emit({type: 'ready'});
                break;
            default:
                if (Object.prototype.hasOwnProperty.call(PLAIN_EVENTS, data.type)) {
                    const fields = PLAIN_EVENTS[data.type](payload);
                    if (fields) {
                        this.emit(Object.assign({type: data.type}, fields));
                    }
                }
                break;
        }
    }

    /**
     * Start a tool inside the current page (see engine/tools): 'inspect', 'grid' or 'element' with {on: boolean}
     * ('element' also with {move: 'parent'|'child'|'prev'|'next'}), or 'a11y'.
     *
     * @param {string} name
     * @param {Object} [args]
     * @returns {boolean} false when there is no page
     */
    tool(name, args = {}) {
        if (!this.iframe || !this.ready) {
            return false;
        }
        try {
            this.iframe.contentWindow.postMessage({weblab: this.token, type: 'tool', name, args}, '*');
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Pass an event to the owner.
     *
     * @param {Object} event
     */
    emit(event) {
        if (typeof this.options.onEvent === 'function') {
            this.options.onEvent(event);
        }
    }

    /**
     * Remove the current iframe and stop the watchdog.
     */
    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        if (this.iframe) {
            this.iframe.remove();
            this.iframe = null;
        }
        this.token = null;
    }

    /**
     * Stop and stop listening.
     */
    destroy() {
        this.runs++;
        this.stop();
        window.removeEventListener('message', this.listener);
    }
}
