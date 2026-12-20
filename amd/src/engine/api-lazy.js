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
 * A fake REST API for the preview, like json-server.
 *
 * The preview may not reach the network (the policy of the page has no connect-src). When the exercise has an "api" in its
 * configuration, fetch() and XMLHttpRequest calls to /api/... are answered inside the page from data in memory:
 *   GET /api/todos, GET /api/todos/3, POST, PUT, PATCH, DELETE, filters (?done=true, _gte, _lte, _ne, q), _sort, _order,
 *   _limit and _page, statuses 200, 201, 204, 400, 401, 403, 404, 405 and 409, and a delay to see the asynchronous order.
 * With "auth.users" there is POST /api/login (a token), GET /api/me, and "auth.rules" say who may use a method of a resource.
 * The data start again on every run, like a server that was restarted. Nothing leaves the page.
 *
 * The code that answers is plain ES5 in a string (API_CORE) that goes into the bridge of the page; the tests of Node
 * evaluate the same string. What a page reports is untrusted and is reduced here before it is shown.
 *
 * @module     filter_weblab/engine/api-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** Limits of the configuration and of the data while the page runs. */
export const API_LIMITS = {resources: 10, items: 200, grown: 500, bytes: 100000, users: 10, body: 20000, log: 50, text: 2000,
    delay: 5000};

/** The methods that a rule can name. */
export const API_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

const NAME = /^[A-Za-z][A-Za-z0-9_-]{0,39}$/;

/** Response headers the teacher may not set: the server decides the type and the cookies. */
const FORBIDDEN_HEADERS = ['content-type', 'content-length', 'set-cookie', 'location', 'x-total-count'];
const HEADER_NAME = /^[A-Za-z][A-Za-z0-9-]{0,39}$/;

const word = (value, max = 40) => String(value === undefined || value === null ? '' : value).slice(0, max);

/**
 * The rules of a resource: method => "public", "auth" (anyone logged in), a role (or a list of roles) or "owner" (the
 * item has the field "owner" with the name of the user; "owner" may be listed with roles: ["admin", "owner"]).
 *
 * @param {*} raw
 * @returns {Object}
 */
const cleanRules = (raw) => {
    const rules = {};
    if (!raw || typeof raw !== 'object') {
        return rules;
    }
    for (const method of [...API_METHODS, '*']) {
        const rule = raw[method];
        if (Array.isArray(rule)) {
            const roles = rule.filter((role) => typeof role === 'string' && role !== '').map((role) => word(role));
            if (roles.length) {
                rules[method] = roles.slice(0, 10);
            }
        } else if (typeof rule === 'string' && rule !== '' && rule !== 'public') {
            rules[method] = word(rule);
        }
    }
    return rules;
};

/**
 * The response headers the teacher sets: a few plain text headers, lower-case names.
 *
 * @param {*} raw {name: value}
 * @returns {Object}
 */
const cleanHeaders = (raw) => {
    const headers = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return headers;
    }
    for (const name of Object.keys(raw).filter((key) => HEADER_NAME.test(key) && !FORBIDDEN_HEADERS.includes(key.toLowerCase()) &&
            typeof raw[key] === 'string').slice(0, 10)) {
        headers[name.toLowerCase()] = word(raw[name], 200).replace(/[\r\n]/g, ' ');
    }
    return headers;
};

/**
 * The "api" of a configuration, reduced to what the fake server understands.
 *
 * @param {*} raw {data: {name: [objects]}, delay: ms, headers: {name: value},
 *     auth: {users: [{username, password, role}], rules: {name: {GET: ...}}}}
 * @returns {{data: Object, delay: number, headers: Object, auth: {users: Array, rules: Object}}|null} null when there is no
 *     resource; headers are added to every response (for example Access-Control-Allow-Origin)
 */
export const normaliseApi = (raw) => {
    if (!raw || typeof raw !== 'object' || !raw.data || typeof raw.data !== 'object' || Array.isArray(raw.data)) {
        return null;
    }
    const data = {};
    for (const name of Object.keys(raw.data).filter((key) => NAME.test(key)).slice(0, API_LIMITS.resources)) {
        if (Array.isArray(raw.data[name])) {
            data[name] = raw.data[name].filter((item) => item && typeof item === 'object' && !Array.isArray(item))
                .slice(0, API_LIMITS.items);
        }
    }
    if (!Object.keys(data).length || JSON.stringify(data).length > API_LIMITS.bytes) {
        return null;
    }
    const given = raw.auth && typeof raw.auth === 'object' ? raw.auth : {};
    const users = (Array.isArray(given.users) ? given.users : []).filter((user) => user && typeof user === 'object' &&
        typeof user.username === 'string' && user.username !== '').slice(0, API_LIMITS.users).map((user) => ({
        username: word(user.username), password: word(user.password), role: word(user.role || 'user'),
    }));
    const rules = {};
    if (given.rules && typeof given.rules === 'object') {
        for (const name of Object.keys(given.rules).filter((key) => data[key])) {
            const clean = cleanRules(given.rules[name]);
            if (Object.keys(clean).length) {
                rules[name] = clean;
            }
        }
    }
    const delay = Math.max(0, Math.min(API_LIMITS.delay, Math.round(Number(raw.delay)) || 0));
    return {data, delay, headers: cleanHeaders(raw.headers), auth: {users, rules}};
};

/**
 * The endpoints of an api, for the list that students see.
 *
 * @param {Object} api normalised api
 * @returns {Array<{path: string, count: number, rules: string}>}
 */
export const apiEndpoints = (api) => Object.keys(api.data).map((name) => {
    const rules = api.auth.rules[name] || {};
    return {
        path: `/api/${name}`,
        count: api.data[name].length,
        rules: Object.keys(rules).map((method) => `${method}: ${[].concat(rules[method]).join(', ')}`).join('; '),
    };
});

/**
 * The server in ES5. createApi(spec) returns {handle(method, path, headers, body)} with the answer {status, statusText,
 * headers, body}. spec is a normalised api. Headers are an object with lower-case names.
 */
export const API_CORE = `function createApi(spec) {
    var data = JSON.parse(JSON.stringify(spec.data));
    var users = spec.auth.users;
    var rules = spec.auth.rules;
    var tokens = {};
    var counter = 0;
    var LIMIT_GROWN = ${API_LIMITS.grown};
    var TEXTS = {200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden',
        404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict'};
    Object.keys(data).forEach(function(name) {
        var next = 1;
        data[name].forEach(function(item) { if (typeof item.id === 'number' && item.id >= next) { next = item.id + 1; } });
        data[name].forEach(function(item) { if (item.id === undefined) { item.id = next++; } });
    });
    var reply = function(status, body, extra) {
        var headers = {};
        Object.keys(spec.headers || {}).forEach(function(k) { headers[k] = spec.headers[k]; });
        if (body !== undefined) { headers['content-type'] = 'application/json; charset=utf-8'; }
        Object.keys(extra || {}).forEach(function(k) { headers[k] = extra[k]; });
        return {status: status, statusText: TEXTS[status] || '', headers: headers,
            body: body === undefined ? '' : JSON.stringify(body)};
    };
    var fail = function(status, message) { return reply(status, {error: message || TEXTS[status]}); };
    var userOf = function(headers) {
        var match = /^Bearer +(\\S+)$/i.exec(String(headers.authorization || ''));
        return match && Object.prototype.hasOwnProperty.call(tokens, match[1]) ? tokens[match[1]] : null;
    };
    var check = function(name, method, headers) {
        var set = rules[name];
        var rule = set ? (set[method] !== undefined ? set[method] : set['*']) : undefined;
        if (rule === undefined) { return null; }
        var user = userOf(headers);
        if (!user) { return fail(401, 'Authentication required'); }
        var allowed = [].concat(rule);
        if (allowed.indexOf('auth') >= 0 || allowed.indexOf(user.role) >= 0) { return null; }
        if (allowed.indexOf('owner') >= 0) { return {owner: user.username}; }
        return fail(403, 'The role ' + user.role + ' may not use ' + method + ' on /api/' + name);
    };
    var decode = function(text) {
        try { return decodeURIComponent(text.replace(/\\+/g, ' ')); } catch (e) { return text; }
    };
    var parse = function(text) {
        if (typeof text !== 'string' || text.trim() === '') { return undefined; }
        try {
            var value = JSON.parse(text);
            return value && typeof value === 'object' && !Array.isArray(value) ? value : undefined;
        } catch (e) { return undefined; }
    };
    var order = function(a, b) {
        if (typeof a === 'number' && typeof b === 'number') { return a - b; }
        return String(a === undefined ? '' : a).localeCompare(String(b === undefined ? '' : b));
    };
    var list = function(name, pairs) {
        var items = data[name].slice();
        var sort = null;
        var desc = false;
        var limit = 0;
        var page = 1;
        var headers = {};
        pairs.forEach(function(pair) {
            var key = pair[0];
            var value = pair[1];
            var match = /^(.+)_(gte|lte|ne)$/.exec(key);
            if (key === '_sort') { sort = value; }
            else if (key === '_order') { desc = value.toLowerCase() === 'desc'; }
            else if (key === '_limit') { limit = Math.max(0, parseInt(value, 10) || 0); }
            else if (key === '_page') { page = Math.max(1, parseInt(value, 10) || 1); }
            else if (key === 'q') {
                var needle = value.toLowerCase();
                items = items.filter(function(item) {
                    return Object.keys(item).some(function(k) { return String(item[k]).toLowerCase().indexOf(needle) >= 0; });
                });
            } else if (match) {
                items = items.filter(function(item) {
                    var own = item[match[1]];
                    if (match[2] === 'ne') { return String(own) !== value; }
                    return match[2] === 'gte' ? Number(own) >= Number(value) : Number(own) <= Number(value);
                });
            } else {
                items = items.filter(function(item) { return String(item[key]) === value; });
            }
        });
        if (sort) {
            items.sort(function(a, b) { return (desc ? -1 : 1) * order(a[sort], b[sort]); });
        }
        headers['x-total-count'] = String(items.length);
        if (limit) { items = items.slice((page - 1) * limit, page * limit); }
        return reply(200, items, headers);
    };
    var find = function(name, id) {
        for (var i = 0; i < data[name].length; i++) {
            if (String(data[name][i].id) === id) { return i; }
        }
        return -1;
    };
    var nextId = function(name) {
        var next = 1;
        data[name].forEach(function(item) { if (typeof item.id === 'number' && item.id >= next) { next = item.id + 1; } });
        return next;
    };
    var login = function(method, text) {
        if (method !== 'POST') { return fail(405); }
        var body = parse(text);
        if (!body || typeof body.username !== 'string' || typeof body.password !== 'string') {
            return fail(400, 'Send {"username": ..., "password": ...} as JSON');
        }
        for (var i = 0; i < users.length; i++) {
            if (users[i].username === body.username && users[i].password === body.password) {
                var token = 'weblab.' + (++counter) + '.' + Math.random().toString(36).slice(2, 10);
                tokens[token] = {username: users[i].username, role: users[i].role};
                return reply(200, {token: token, user: tokens[token]});
            }
        }
        return fail(401, 'Invalid username or password');
    };
    var handle = function(method, path, headers, text) {
        method = String(method || 'GET').toUpperCase();
        var parts = String(path).replace(/#.*$/, '').split('?');
        var segments = parts[0].split('/').filter(function(s) { return s !== ''; }).slice(1).map(decode);
        var pairs = (parts[1] || '').split('&').filter(function(s) { return s !== ''; }).map(function(s) {
            var at = s.indexOf('=');
            return at < 0 ? [decode(s), ''] : [decode(s.slice(0, at)), decode(s.slice(at + 1))];
        });
        var name = segments[0];
        if (method === 'OPTIONS') { return reply(204); }
        if (users.length && name === 'login' && segments.length === 1) { return login(method, text); }
        if (users.length && name === 'me' && segments.length === 1) {
            var me = userOf(headers);
            return method !== 'GET' ? fail(405) : (me ? reply(200, me) : fail(401, 'Authentication required'));
        }
        if (!name || segments.length > 2 || !Object.prototype.hasOwnProperty.call(data, name)) {
            return fail(404, 'Not found: ' + path);
        }
        var denied = check(name, method, headers);
        if (denied && denied.status) { return denied; }
        var only = denied ? denied.owner : null;
        var id = segments[1];
        if (id === undefined) {
            if (method === 'GET') {
                if (only !== null) { pairs = pairs.filter(function(p) { return p[0] !== 'owner'; }).concat([['owner', only]]); }
                return list(name, pairs);
            }
            if (method !== 'POST') { return fail(405); }
            var created = parse(text);
            if (!created) { return fail(400, 'The body must be a JSON object'); }
            if (data[name].length >= LIMIT_GROWN) { return fail(400, 'Too many items'); }
            if (only !== null) { created.owner = only; }
            if (created.id === undefined) { created.id = nextId(name); }
            else if (find(name, String(created.id)) >= 0) { return fail(409, 'The id ' + created.id + ' exists'); }
            data[name].push(created);
            return reply(201, created, {location: '/api/' + name + '/' + created.id});
        }
        var at = find(name, id);
        if (method === 'POST') { return fail(405); }
        if (at < 0) { return fail(404, 'Not found: ' + path); }
        if (only !== null && data[name][at].owner !== only) {
            return fail(403, 'Only the owner may use ' + method + ' on this item');
        }
        if (method === 'GET') { return reply(200, data[name][at]); }
        if (method === 'DELETE') { data[name].splice(at, 1); return reply(204); }
        var body = parse(text);
        if (!body) { return fail(400, 'The body must be a JSON object'); }
        var old = data[name][at];
        var next = method === 'PUT' ? {} : old;
        Object.keys(body).forEach(function(k) { next[k] = body[k]; });
        next.id = old.id;
        if (only !== null) { next.owner = only; }
        data[name][at] = next;
        return reply(200, next);
    };
    return {handle: handle, state: function() { return JSON.parse(JSON.stringify(data)); }};
}`;

/**
 * What the page sends to its parent about a request, reduced to short plain text.
 *
 * @param {*} data {method, url, status, ms, reqHeaders, reqBody, resHeaders, resBody}
 * @returns {Object|null}
 */
export const cleanApiLog = (data) => {
    if (!data || typeof data !== 'object') {
        return null;
    }
    const headers = (map) => {
        const list = [];
        if (map && typeof map === 'object') {
            Object.keys(map).slice(0, 20).forEach((key) => list.push({name: word(key, 100), value: word(map[key], 300)}));
        }
        return list;
    };
    const status = Math.round(Number(data.status)) || 0;
    return {
        method: word(data.method, 10).toUpperCase(),
        url: word(data.url, 300),
        status,
        statustext: word(data.statusText, 40),
        ok: status >= 200 && status < 400,
        ms: Math.max(0, Math.round(Number(data.ms)) || 0),
        reqheaders: headers(data.reqHeaders),
        reqbody: word(data.reqBody, API_LIMITS.text),
        resheaders: headers(data.resHeaders),
        resbody: word(data.resBody, API_LIMITS.text),
    };
};

/**
 * The part of the bridge that answers the requests. It uses post() of the bridge.
 *
 * @param {Object} api normalised api (see normaliseApi)
 * @returns {string} ES5 source
 */
export const apiSource = (api) => `var apiSpec = ${JSON.stringify(api)};
${API_CORE}
(function() {
    var server = createApi(apiSpec);
    var MATCH = /^(?:https?:\\/\\/(?:localhost|127\\.0\\.0\\.1)(?::\\d+)?)?(?:\\.?\\/)?api((?:[\\/?#].*)?)$/;
    var BODY_MAX = ${API_LIMITS.body};
    var logged = 0;
    // What the checks of qtype_weblab read: the state, the requests made and how many wait for their answer.
    var hook = {pending: 0, log: [], state: function() { return server.state(); }};
    Object.defineProperty(window, '__weblabApi', {value: hook});
    var pathOf = function(url) {
        var m = MATCH.exec(String(url));
        return m ? '/api' + m[1] : null;
    };
    var lower = function(list) {
        var out = {};
        if (list && typeof list.forEach === 'function' && !Array.isArray(list)) {
            list.forEach(function(value, key) { out[String(key).toLowerCase()] = String(value); });
        } else if (list && typeof list === 'object') {
            (Array.isArray(list) ? list : Object.keys(list).map(function(k) { return [k, list[k]]; })).forEach(function(pair) {
                out[String(pair[0]).toLowerCase()] = String(pair[1]);
            });
        }
        return out;
    };
    var answer = function(method, path, headers, body, started) {
        var text = typeof body === 'string' ? body.slice(0, BODY_MAX) : (body === undefined || body === null ? '' : String(body));
        var result = server.handle(method, path, headers, text);
        if (hook.log.length < 200) { hook.log.push({method: method, path: path, status: result.status}); }
        if (logged++ < 1000) {
            post('api', {method: method, url: path, status: result.status, statusText: result.statusText,
                ms: Date.now() - started, reqHeaders: headers, reqBody: text, resHeaders: result.headers, resBody: result.body});
        }
        return result;
    };
    var later = function(fn) { setTimeout(fn, apiSpec.delay); };

    var realFetch = window.fetch;
    window.fetch = function(input, init) {
        var asked = typeof Request !== 'undefined' && input instanceof Request ? input : null;
        var path = pathOf(asked ? asked.url : (input && input.href ? input.href : input));
        if (path === null) { return realFetch.apply(window, arguments); }
        init = init || {};
        var method = String(init.method || (asked && asked.method) || 'GET').toUpperCase();
        var headers = lower(init.headers || (asked && asked.headers));
        var started = Date.now();
        var signal = init.signal || (asked && asked.signal);
        hook.pending++;
        var done = function() { hook.pending--; };
        var body = init.body !== undefined ? Promise.resolve(init.body) :
            (asked && method !== 'GET' && method !== 'HEAD' ? asked.clone().text() : Promise.resolve(''));
        return body.catch(function(e) { done(); throw e; }).then(function(text) {
            return new Promise(function(resolve, reject) {
                var abort = function() { done(); reject(new DOMException('The operation was aborted.', 'AbortError')); };
                if (signal && signal.aborted) { abort(); return; }
                later(function() {
                    if (signal && signal.aborted) { abort(); return; }
                    var result = answer(method, path, headers, text, started);
                    done();
                    var response = new Response(result.status === 204 ? null : result.body,
                        {status: result.status, statusText: result.statusText, headers: result.headers});
                    resolve(response);
                });
            });
        });
    };

    var P = window.XMLHttpRequest && window.XMLHttpRequest.prototype;
    if (!P) { return; }
    var state = new WeakMap();
    var orig = {open: P.open, send: P.send, setRequestHeader: P.setRequestHeader, getResponseHeader: P.getResponseHeader,
        getAllResponseHeaders: P.getAllResponseHeaders, abort: P.abort};
    var fire = function(xhr, name, progress) {
        try { xhr.dispatchEvent(progress ? new ProgressEvent(name) : new Event(name)); } catch (e) { /* ignore */ }
    };
    ['readyState', 'status', 'statusText', 'responseText', 'response', 'responseURL'].forEach(function(name) {
        var real = Object.getOwnPropertyDescriptor(P, name);
        Object.defineProperty(P, name, {configurable: true, enumerable: true, get: function() {
            var s = state.get(this);
            if (!s) { return real.get.call(this); }
            if (name === 'response') {
                if (s.readyState !== 4) { return this.responseType === 'json' ? null : ''; }
                if (this.responseType === 'json') {
                    try { return JSON.parse(s.responseText); } catch (e) { return null; }
                }
                return this.responseType === '' || this.responseType === 'text' ? s.responseText : null;
            }
            if (name === 'responseText' && s.readyState !== 4) { return ''; }
            return s[name];
        }});
    });
    P.open = function(method, url) {
        var path = pathOf(url);
        if (path === null) { state.delete(this); return orig.open.apply(this, arguments); }
        state.set(this, {fake: true, method: String(method).toUpperCase(), path: path, headers: {}, readyState: 1, status: 0,
            statusText: '', responseText: '', responseURL: path, done: false});
        fire(this, 'readystatechange');
    };
    P.setRequestHeader = function(name, value) {
        var s = state.get(this);
        if (!s) { return orig.setRequestHeader.apply(this, arguments); }
        var key = String(name).toLowerCase();
        s.headers[key] = s.headers[key] ? s.headers[key] + ', ' + value : String(value);
    };
    P.send = function(body) {
        var s = state.get(this);
        if (!s) { return orig.send.apply(this, arguments); }
        var xhr = this;
        var started = Date.now();
        hook.pending++;
        later(function() {
            hook.pending--;
            if (s.done) { return; }
            var result = answer(s.method, s.path, s.headers, body, started);
            s.done = true;
            s.status = result.status;
            s.statusText = result.statusText;
            s.responseText = result.body;
            s.resHeaders = result.headers;
            s.readyState = 4;
            fire(xhr, 'readystatechange');
            fire(xhr, 'load', true);
            fire(xhr, 'loadend', true);
        });
    };
    P.getResponseHeader = function(name) {
        var s = state.get(this);
        if (!s) { return orig.getResponseHeader.apply(this, arguments); }
        var key = String(name).toLowerCase();
        return s.readyState === 4 && s.resHeaders && Object.prototype.hasOwnProperty.call(s.resHeaders, key) ?
            s.resHeaders[key] : null;
    };
    P.getAllResponseHeaders = function() {
        var s = state.get(this);
        if (!s) { return orig.getAllResponseHeaders.apply(this, arguments); }
        if (s.readyState !== 4 || !s.resHeaders) { return ''; }
        return Object.keys(s.resHeaders).map(function(k) { return k + ': ' + s.resHeaders[k] + '\\r\\n'; }).join('');
    };
    P.abort = function() {
        var s = state.get(this);
        if (!s) { return orig.abort.apply(this, arguments); }
        if (!s.done && s.readyState > 0) {
            s.done = true;
            s.readyState = 0;
            fire(this, 'abort', true);
        }
    };
})();`;
