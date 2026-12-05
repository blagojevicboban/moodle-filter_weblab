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
 * The page runs in an iframe with sandbox="allow-scripts" only (opaque origin: no Moodle cookies, DOM or storage) and a
 * Content-Security-Policy meta element as the first element of its head (no network). A bridge script, injected before
 * any student code, forwards console output and errors to the parent with postMessage and a one-time token, answers
 * the parent's watchdog pings, and stops instrumented loops that run too long (see engine/loopguard).
 *
 * @module     filter_weblab/engine/sandbox
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {instrument} from './loopguard';
import {toolsSource, A11Y_RULES, A11Y_MAX} from './tools';
import {loadParser} from './parser';
import {cleanElement} from './element';

/** The policy of every preview page. default-src 'none' also covers connect-src, frame-src, worker-src and object-src. */
export const CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; " +
    "media-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'";

/** Sandbox flags of the preview iframe: scripts only, never allow-same-origin, popups, forms, modals or top navigation. */
export const SANDBOX_FLAGS = 'allow-scripts';

/** Largest accepted size of one file (HTML, CSS or JS) in bytes. */
export const MAX_FILE_BYTES = 256 * 1024;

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
 * The bridge that runs inside the preview before any student code.
 *
 * @param {string} token one-time token of this run
 * @param {number} loopLimitMs time a single loop may run
 * @param {number} [maxNodes] largest number of elements the page may have
 * @returns {string} JavaScript source
 */
export const bridgeSource = (token, loopLimitMs, maxNodes = DEFAULTS.maxNodes) => `(function() {
'use strict';
var token = ${JSON.stringify(token)};
var target = window.parent;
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
window.addEventListener('error', function(e) {
    post('error', {message: String(e.message || 'Error'), line: e.lineno || 0, column: e.colno || 0});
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
 * @returns {string} the srcdoc value
 */
export const buildSrcdoc = (files, options) => {
    const loopLimitMs = options.loopLimitMs ?? DEFAULTS.loopLimitMs;
    // The inspector tells by this attribute where a rule comes from.
    const style = (file, css) => `<style data-weblab-file="${file}">${escapeStyle(css)}</style>`;
    const libStyles = (options.libStyles || []).map((css) => style('library', css)).join('');
    const libScripts = (options.libScripts || []).map((js) => `<script>${escapeScript(js)}</script>`).join('');
    const js = files.js ? `<script>${escapeScript(files.js)}</script>` : '';
    // The CSP meta element must be the first element: nothing the student writes can come before it. The bridge
    // follows at once, so it runs before any library or student script.
    return '<!DOCTYPE html><html><head>' +
        `<meta http-equiv="Content-Security-Policy" content="${CSP}">` +
        '<meta http-equiv="x-dns-prefetch-control" content="off">' +
        `<script>${escapeScript(bridgeSource(options.token, loopLimitMs, options.maxNodes ?? DEFAULTS.maxNodes))}</script>` +
        (options.beforeScript ? `<script>${escapeScript(options.beforeScript)}</script>` : '') +
        '<meta name="viewport" content="width=device-width, initial-scale=1">' +
        libStyles +
        style('style.css', files.css || '') +
        '</head><body>' +
        (files.html || '') +
        libScripts +
        js +
        (options.afterScript ? `<script>${escapeScript(options.afterScript)}</script>` : '') +
        '</body></html>';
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

/**
 * One preview frame inside a container. Every run replaces the iframe with a new one and a new token.
 *
 * Events passed to onEvent: {type: 'console', level, text}, {type: 'error', message, line, column},
 * {type: 'syntax', message, line, column}, {type: 'loop', line}, {type: 'hang'}, {type: 'navigation'},
 * {type: 'toolarge', file}, {type: 'domlimit', count}, {type: 'report', data}, {type: 'ready'},
 * {type: 'a11y', issues: [{rule, element, extra}]}, {type: 'canvas', count} (canvases under the grid),
 * {type: 'element', report} (the element picked by the inspector, see engine/element).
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
        this.options = Object.assign({guardLoops: true, title: '', loadParser}, DEFAULTS, options);
        this.runs = 0;
        this.iframe = null;
        this.token = null;
        this.timer = null;
        this.listener = (e) => this.receive(e);
        window.addEventListener('message', this.listener);
    }

    /**
     * Run the files in a fresh iframe.
     *
     * @param {{html: string, css: string, js: string}} files
     * @param {Object} [libs] {scripts: string[], styles: string[], before: string (script before everything else),
     *     after: string (script after the student JS)}
     * @returns {Promise<boolean>} false when the files were not run (too large, or a newer run started meanwhile)
     */
    async run(files, libs = {}) {
        this.stop();
        const id = ++this.runs;
        const big = oversizedFile(files);
        if (big) {
            this.emit({type: 'toolarge', file: big});
            return false;
        }
        let js = files.js || '';
        if (js.trim() !== '' && this.options.guardLoops) {
            const acorn = await this.options.loadParser();
            if (id !== this.runs) {
                return false;
            }
            const result = instrument(js, acorn);
            if (!result.ok) {
                // Show the page without its script and report the syntax error, like a browser would.
                this.emit(Object.assign({type: 'syntax'}, result.error));
                js = '';
            } else {
                js = result.code;
            }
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
        iframe.srcdoc = buildSrcdoc({html: files.html || '', css: files.css || '', js}, {
            token: this.token,
            loopLimitMs: this.options.loopLimitMs,
            maxNodes: this.options.maxNodes,
            libScripts: libs.scripts,
            libStyles: libs.styles,
            beforeScript: libs.before,
            afterScript: libs.after,
        });
        this.iframe = iframe;
        this.container.appendChild(iframe);
        this.watch();
        return true;
    }

    /**
     * Ping the page; when it has not answered for hangMs, remove it (this also ends its renderer process
     * when the browser isolates the sandboxed frame).
     */
    watch() {
        let n = 0;
        let lastPong = Date.now();
        this.lastPong = () => {
            lastPong = Date.now();
        };
        this.timer = setInterval(() => {
            if (!this.iframe) {
                return;
            }
            if (Date.now() - lastPong > this.options.hangMs) {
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
                this.emit({type: 'error', message: String(payload.message), line: Number(payload.line) || 0,
                    column: Number(payload.column) || 0});
                break;
            case 'loop':
                this.emit({type: 'loop', line: Number(payload.line) || 0});
                break;
            case 'report':
                this.emit({type: 'report', data: payload});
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
            case 'canvas':
                this.emit({type: 'canvas', count: Number(payload.count) || 0});
                break;
            case 'ready':
                this.ready = true;
                this.emit({type: 'ready'});
                break;
            default:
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
