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
 * What the sandbox takes away from a page and this module gives back inside it: dialogs, cookies, storage and forms.
 *
 * The preview has an opaque origin and no allow-modals, so alert(), confirm() and prompt() do nothing, document.cookie and
 * localStorage throw, and a form cannot be sent. The bridge of the page therefore carries shims:
 * - alert/confirm/prompt show a dialog inside the page (in a closed shadow root, so page CSS cannot change it). A script
 *   cannot wait for a dialog, so alert() returns at once, and confirm() and prompt() return a Promise of the answer
 *   (use await); a console line says so once.
 * - document.cookie, localStorage and sessionStorage work in memory. The parent keeps the last copy and passes it to the
 *   next run, so the data survives a click on Run (not a reload of the Moodle page).
 * - a form that is submitted and not stopped by the page is not sent; the parent shows the request it would make.
 * Everything the page reports is untrusted and cleaned here before it is shown.
 *
 * @module     filter_weblab/engine/shims-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** Limits of the stored data. */
export const LIMITS = {cookies: 50, cookieBytes: 4096, items: 100, storageBytes: 100000, fields: 100, valueChars: 2000};

/** Kinds of dialog. */
export const DIALOGS = ['alert', 'confirm', 'prompt'];

const text = (value, max = LIMITS.valueChars) => String(value === undefined || value === null ? '' : value).slice(0, max);

/**
 * A map of strings with a limited number of keys and size.
 *
 * @param {*} map
 * @returns {Object} plain object (null prototype)
 */
const cleanMap = (map) => {
    const result = Object.create(null);
    let size = 0;
    if (!map || typeof map !== 'object') {
        return result;
    }
    for (const key of Object.keys(map).filter((name) => name !== '__proto__').slice(0, LIMITS.items)) {
        const value = text(map[key], LIMITS.storageBytes);
        size += key.length + value.length;
        if (size > LIMITS.storageBytes) {
            break;
        }
        result[text(key, 200)] = value;
    }
    return result;
};

/**
 * The cookies and storage a page reported, reduced to plain values.
 *
 * @param {*} data
 * @returns {{cookies: Array<{name: string, value: string, expires: number, path: string}>, local: Object, session: Object}}
 *     expires is a time in ms, 0 for a cookie of the session
 */
export const cleanStorage = (data) => {
    const source = data && typeof data === 'object' ? data : {};
    const cookies = (Array.isArray(source.cookies) ? source.cookies : []).slice(0, LIMITS.cookies)
        .filter((cookie) => cookie && typeof cookie === 'object').map((cookie) => ({
            name: text(cookie.name, 200),
            value: text(cookie.value, LIMITS.cookieBytes),
            expires: Number.isFinite(Number(cookie.expires)) && Number(cookie.expires) > 0 ? Number(cookie.expires) : 0,
            path: text(cookie.path || '/', 200),
        }));
    return {cookies, local: cleanMap(source.local), session: cleanMap(source.session)};
};

/**
 * The request a submitted form would make.
 *
 * @param {*} data {method, action, enctype, fields: [[name, value]], submitter}
 * @returns {{method: string, action: string, enctype: string, fields: string[][], query: string, url: string,
 *     body: string}|null}
 */
export const cleanRequest = (data) => {
    if (!data || typeof data !== 'object') {
        return null;
    }
    const method = String(data.method).toLowerCase() === 'post' ? 'POST' : 'GET';
    const enctype = ['multipart/form-data', 'text/plain'].includes(String(data.enctype)) ? String(data.enctype) :
        'application/x-www-form-urlencoded';
    const fields = (Array.isArray(data.fields) ? data.fields : []).slice(0, LIMITS.fields)
        .filter((pair) => Array.isArray(pair)).map((pair) => [text(pair[0], 200), text(pair[1])]);
    const action = text(data.action, 500);
    const query = fields.map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(value)}`).join('&')
        .replace(/%20/g, '+');
    const base = action.replace(/[?#].*$/, '');
    return {
        method,
        action,
        enctype,
        fields,
        query,
        url: method === 'GET' && query ? `${base || '/'}?${query}` : base || '/',
        body: method === 'POST' ? query : '',
    };
};

/**
 * The data a page starts with, checked before it is put into the bridge.
 *
 * @param {*} seed
 * @returns {{cookies: Array, local: Object, session: Object}}
 */
export const cleanSeed = (seed) => {
    const clean = cleanStorage(seed);
    return {cookies: clean.cookies, local: clean.local, session: clean.session};
};

/**
 * The part of the bridge with the shims.
 *
 * @param {{ok: string, cancel: string, seed: Object}} options labels of the dialog buttons and the data to start with
 * @returns {string} ES5 source that uses post() of the bridge
 */
export const shimsSource = (options) => {
    const seed = cleanSeed(options.seed);
    return `var shims = {ok: ${JSON.stringify(text(options.ok, 50))}, cancel: ${JSON.stringify(text(options.cancel, 50))},
    seed: ${JSON.stringify(seed)}, limits: ${JSON.stringify(LIMITS)}};
(function() {
    var asked = false;
    var queue = [];
    var open = false;
    var host = null;
    var shadow = null;
    var hasOwn = Object.prototype.hasOwnProperty;
    var css = '.back{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;' +
        'justify-content:center;z-index:2147483647;font:16px/1.4 system-ui,sans-serif}' +
        '.box{background:#fff;color:#212529;border-radius:6px;padding:16px;min-width:240px;max-width:90%;' +
        'box-shadow:0 4px 24px rgba(0,0,0,.4)}.msg{margin:0 0 12px;white-space:pre-wrap;word-break:break-word}' +
        'input{width:100%;box-sizing:border-box;margin:0 0 12px;padding:6px;font:inherit}' +
        '.row{display:flex;gap:8px;justify-content:flex-end}' +
        'button{font:inherit;padding:6px 14px;border:1px solid #6c757d;border-radius:4px;background:#f8f9fa;cursor:pointer}' +
        'button.ok{background:#0f6cbf;border-color:#0f6cbf;color:#fff}';
    var say = function(kind, message) {
        post('dialog', {kind: kind, text: String(message).slice(0, 500), first: !asked && kind !== 'alert'});
        if (kind !== 'alert') { asked = true; }
    };
    var show = function() {
        if (open || !queue.length) { return; }
        open = true;
        var item = queue.shift();
        if (!host) {
            host = document.createElement('div');
            shadow = host.attachShadow({mode: 'closed'});
        }
        var style = document.createElement('style');
        style.textContent = css;
        var back = document.createElement('div');
        back.className = 'back';
        var box = document.createElement('div');
        box.className = 'box';
        box.setAttribute('role', item.kind === 'alert' ? 'alertdialog' : 'dialog');
        box.setAttribute('aria-modal', 'true');
        var msg = document.createElement('p');
        msg.className = 'msg';
        msg.textContent = item.message;
        box.appendChild(msg);
        var input = null;
        if (item.kind === 'prompt') {
            input = document.createElement('input');
            input.type = 'text';
            input.value = item.value;
            input.setAttribute('aria-label', item.message);
            box.appendChild(input);
        }
        var row = document.createElement('div');
        row.className = 'row';
        var keys = function(e) {
            if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); finish(false); }
            if (e.key === 'Enter') { e.preventDefault(); finish(shadow.activeElement !== cancel); }
        };
        var finish = function(accepted) {
            window.removeEventListener('keydown', keys, true);
            host.remove();
            shadow.replaceChildren();
            open = false;
            item.done(item.kind === 'prompt' ? (accepted ? input.value : null) : accepted);
            show();
        };
        var cancel = null;
        var ok = document.createElement('button');
        ok.type = 'button';
        ok.className = 'ok';
        ok.textContent = shims.ok;
        ok.addEventListener('click', function() { finish(true); });
        if (item.kind !== 'alert') {
            cancel = document.createElement('button');
            cancel.type = 'button';
            cancel.textContent = shims.cancel;
            cancel.addEventListener('click', function() { finish(false); });
            row.appendChild(cancel);
        }
        row.appendChild(ok);
        box.appendChild(row);
        back.appendChild(box);
        window.addEventListener('keydown', keys, true);
        shadow.appendChild(style);
        shadow.appendChild(back);
        (document.body || document.documentElement).appendChild(host);
        (input || ok).focus();
    };
    var ask = function(kind, message, value) {
        say(kind, message);
        return new Promise(function(resolve) {
            queue.push({kind: kind, message: String(message === undefined ? '' : message), value: value || '', done: resolve});
            show();
        });
    };
    var define = function(name, value) {
        Object.defineProperty(window, name, {value: value, writable: true, configurable: true, enumerable: true});
    };
    define('alert', function(message) { ask('alert', message); });
    define('confirm', function(message) { return ask('confirm', message); });
    define('prompt', function(message, value) { return ask('prompt', message, value === undefined ? '' : String(value)); });

    var jar = [];
    var data = {local: Object.create(null), session: Object.create(null)};
    Object.keys(shims.seed.local).forEach(function(k) { data.local[k] = shims.seed.local[k]; });
    Object.keys(shims.seed.session).forEach(function(k) { data.session[k] = shims.seed.session[k]; });
    shims.seed.cookies.forEach(function(c) { jar.push(c); });
    var scheduled = false;
    var live = function() {
        var now = Date.now();
        jar = jar.filter(function(c) { return !c.expires || c.expires > now; });
        return jar;
    };
    var copy = function(map) {
        var out = Object.create(null);
        Object.keys(map).forEach(function(k) { out[k] = map[k]; });
        return out;
    };
    var report = function() {
        if (scheduled) { return; }
        scheduled = true;
        setTimeout(function() {
            scheduled = false;
            post('storage', {cookies: live().slice(), local: copy(data.local), session: copy(data.session)});
        }, 30);
    };
    var setCookie = function(line) {
        var parts = String(line).split(';');
        var first = parts.shift();
        var at = first.indexOf('=');
        var cookie = {name: at < 0 ? '' : first.slice(0, at).trim(), value: at < 0 ? first.trim() : first.slice(at + 1).trim(),
            expires: 0, path: '/'};
        var drop = false;
        parts.forEach(function(part) {
            var eq = part.indexOf('=');
            var key = (eq < 0 ? part : part.slice(0, eq)).trim().toLowerCase();
            var val = eq < 0 ? '' : part.slice(eq + 1).trim();
            if (key === 'path' && val) {
                cookie.path = val;
            } else if (key === 'expires') {
                var time = Date.parse(val);
                if (!isNaN(time)) {
                    cookie.expires = time;
                    if (time <= Date.now()) { drop = true; }
                }
            } else if (key === 'max-age') {
                var seconds = parseInt(val, 10);
                if (!isNaN(seconds)) {
                    cookie.expires = Date.now() + seconds * 1000;
                    drop = seconds <= 0;
                }
            }
        });
        if (cookie.name.length + cookie.value.length > shims.limits.cookieBytes) { return; }
        jar = live().filter(function(c) { return !(c.name === cookie.name && c.path === cookie.path); });
        if (!drop && jar.length < shims.limits.cookies) { jar.push(cookie); }
        report();
    };
    try {
        Object.defineProperty(document, 'cookie', {
            configurable: true,
            get: function() {
                return live().map(function(c) { return c.name ? c.name + '=' + c.value : c.value; }).join('; ');
            },
            set: setCookie
        });
    } catch (e) { /* keep the browser's own */ }

    var size = function(map) {
        var total = 0;
        Object.keys(map).forEach(function(k) { total += k.length + map[k].length; });
        return total;
    };
    var makeStorage = function(map) {
        var api = {
            getItem: function(k) { k = String(k); return hasOwn.call(map, k) ? map[k] : null; },
            setItem: function(k, v) {
                k = String(k);
                v = String(v);
                var had = hasOwn.call(map, k) ? map[k] : null;
                var count = Object.keys(map).length + (had === null ? 1 : 0);
                if (count > shims.limits.items || size(map) - (had === null ? 0 : k.length + had.length) + k.length + v.length >
                    shims.limits.storageBytes) {
                    throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
                }
                map[k] = v;
                report();
            },
            removeItem: function(k) { delete map[String(k)]; report(); },
            clear: function() { Object.keys(map).forEach(function(k) { delete map[k]; }); report(); },
            key: function(n) { var keys = Object.keys(map); return n >= 0 && n < keys.length ? keys[n] : null; }
        };
        return new Proxy(api, {
            get: function(t, k) {
                if (k === 'length') { return Object.keys(map).length; }
                if (typeof k === 'string' && hasOwn.call(map, k)) { return map[k]; }
                return t[k];
            },
            set: function(t, k, v) { if (typeof k === 'string') { api.setItem(k, v); } return true; },
            deleteProperty: function(t, k) { if (typeof k === 'string') { api.removeItem(k); } return true; },
            has: function(t, k) { return typeof k === 'string' && (hasOwn.call(map, k) || k in t); },
            ownKeys: function() { return Object.keys(map); },
            getOwnPropertyDescriptor: function(t, k) {
                return typeof k === 'string' && hasOwn.call(map, k) ?
                    {value: map[k], writable: true, enumerable: true, configurable: true} : undefined;
            }
        });
    };
    var local = makeStorage(data.local);
    var session = makeStorage(data.session);
    [['localStorage', local], ['sessionStorage', session]].forEach(function(pair) {
        try {
            Object.defineProperty(window, pair[0], {configurable: true, enumerable: true, get: function() { return pair[1]; }});
        } catch (e) { /* keep the browser's own */ }
    });

    // A form that the page does not handle is not sent: the parent shows the request it would make.
    window.addEventListener('submit', function(e) {
        if (e.defaultPrevented || !e.target || e.target.tagName !== 'FORM') { return; }
        var form = e.target;
        var submitter = e.submitter || null;
        var attr = function(name) {
            return submitter && submitter.hasAttribute('form' + name) ? submitter.getAttribute('form' + name) :
                form.getAttribute(name);
        };
        var method = String(attr('method') || 'get').toLowerCase();
        if (method === 'dialog') { return; }
        e.preventDefault();
        var fields = [];
        try {
            new FormData(form, submitter).forEach(function(value, name) {
                fields.push([name, typeof value === 'string' ? value : value.name]);
            });
        } catch (err) { /* not a form */ }
        var request = {method: method, action: attr('action') || '', enctype: attr('enctype') || form.enctype || '',
            fields: fields.slice(0, shims.limits.fields)};
        // The checks of a question read the forms the page tried to send.
        window.__weblabRequests = (window.__weblabRequests || []).concat([request]).slice(-20);
        post('request', request);
    });
})();`;
};
