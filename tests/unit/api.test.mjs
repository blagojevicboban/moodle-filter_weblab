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
 * Tests of the fake REST API (the server runs here from the same source that goes into the page; the page itself:
 * devtools/cdp-weblab-api.mjs).
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {normaliseApi, apiEndpoints, cleanApiLog, API_CORE, apiSource, API_LIMITS} from '../../amd/src/engine/api-lazy.js';
import {bridgeSource, buildSrcdoc} from '../../amd/src/engine/sandbox-lazy.js';
import {normalise} from '../../amd/src/config.js';

const SPEC = {
    data: {todos: [{id: 1, title: 'Read', done: true, rank: 3}, {id: 2, title: 'Write', done: false, rank: 1},
        {title: 'Test', done: false, rank: 2}], notes: [{text: 'a'}]},
    auth: {
        users: [{username: 'ana', password: 'x1', role: 'admin'}, {username: 'ivo', password: 'x2'}],
        rules: {todos: {POST: 'auth', DELETE: ['admin'], PATCH: 'admin'}},
    },
};
const make = (spec = SPEC) => {
    const server = new Function(`${API_CORE}; return createApi;`)()(normaliseApi(spec));
    const call = (method, path, body, headers = {}) => {
        const result = server.handle(method, path, headers, body === undefined ? '' : JSON.stringify(body));
        return Object.assign(result, {json: result.body ? JSON.parse(result.body) : null});
    };
    return {server, call};
};

test('the configuration is reduced to what the server understands', () => {
    assert.equal(normaliseApi(null), null);
    assert.equal(normaliseApi({data: {}}), null);
    assert.equal(normaliseApi({data: {'bad name': [{a: 1}], ok: 'x'}}), null);
    const api = normaliseApi({data: {a: [{x: 1}, 5, null, [1]]}, delay: 99999, auth: {users: [{username: ''}, {username: 'u'}],
        rules: {a: {GET: 'public', POST: 'admin', FOO: 'x'}, zzz: {GET: 'admin'}}}});
    assert.deepEqual(api.data.a, [{x: 1}]);
    assert.equal(api.delay, API_LIMITS.delay);
    assert.deepEqual(api.auth.users, [{username: 'u', password: '', role: 'user'}]);
    assert.deepEqual(api.auth.rules, {a: {POST: 'admin'}});
    assert.equal(normaliseApi({data: {a: [{big: 'x'.repeat(API_LIMITS.bytes)}]}}), null);
    assert.deepEqual(apiEndpoints(normaliseApi(SPEC)).map((e) => e.path), ['/api/todos', '/api/notes']);
});

test('the configuration of an exercise keeps a valid api only', () => {
    assert.equal(normalise({schema: 'weblab-v1'}).api, undefined);
    assert.equal(normalise({schema: 'weblab-v1', api: {data: {}}}).api, undefined);
    assert.equal(normalise({schema: 'weblab-v1', api: SPEC}).api.data.todos.length, 3);
});

test('reading: lists, one item, filters, order and pages', () => {
    const {call} = make();
    assert.equal(call('GET', '/api/todos').json.length, 3);
    assert.equal(call('GET', '/api/todos/3').json.title, 'Test');
    assert.deepEqual(call('GET', '/api/todos?done=true').json.map((t) => t.id), [1]);
    assert.deepEqual(call('GET', '/api/todos?rank_gte=2&_sort=rank&_order=desc').json.map((t) => t.id), [1, 3]);
    assert.deepEqual(call('GET', '/api/todos?title_ne=Read&rank_lte=1').json.map((t) => t.id), [2]);
    assert.deepEqual(call('GET', '/api/todos?q=wri').json.map((t) => t.id), [2]);
    const page = call('GET', '/api/todos?_sort=id&_limit=2&_page=2');
    assert.deepEqual(page.json.map((t) => t.id), [3]);
    assert.equal(page.headers['x-total-count'], '3');
    assert.equal(call('GET', '/api/todos/9').status, 404);
    assert.equal(call('GET', '/api/nothing').status, 404);
    assert.equal(call('GET', '/api/todos/1/x').status, 404);
    assert.equal(call('GET', '/api/notes/1').json.text, 'a');
});

test('writing: create, replace, merge, delete and the statuses of mistakes', () => {
    const {call, server} = make({data: {todos: [{id: 1, title: 'a', done: false}]}});
    const created = call('POST', '/api/todos', {title: 'b'});
    assert.equal(created.status, 201);
    assert.equal(created.json.id, 2);
    assert.equal(created.headers.location, '/api/todos/2');
    assert.equal(call('POST', '/api/todos', {id: 2, title: 'c'}).status, 409);
    assert.equal(call('POST', '/api/todos', 'text').status, 400);
    assert.equal(call('POST', '/api/todos', [1]).status, 400);
    assert.equal(call('POST', '/api/todos/1', {}).status, 405);
    assert.equal(call('PATCH', '/api/todos/1', {done: true}).json.done, true);
    assert.deepEqual(call('PUT', '/api/todos/1', {title: 'z', id: 99}).json, {title: 'z', id: 1});
    assert.equal(call('PUT', '/api/todos/7', {title: 'z'}).status, 404);
    assert.equal(call('PATCH', '/api/todos/1', undefined).status, 400);
    assert.equal(call('PUT', '/api/todos', {}).status, 405);
    const gone = call('DELETE', '/api/todos/1');
    assert.equal(gone.status, 204);
    assert.equal(gone.body, '');
    assert.equal(call('DELETE', '/api/todos/1').status, 404);
    assert.deepEqual(server.state().todos.map((t) => t.id), [2]);
    assert.equal(call('OPTIONS', '/api/todos').status, 204);
});

test('the server cannot be tricked by names that are in Object.prototype', () => {
    const {call} = make();
    for (const name of ['__proto__', 'constructor', 'toString', 'hasOwnProperty']) {
        assert.equal(call('GET', `/api/${name}`).status, 404);
    }
    assert.equal(call('GET', '/api/todos/__proto__').status, 404);
    assert.equal(call('GET', '/api/todos?__proto__=x').json.length, 0);
});

test('login, tokens and the rules of roles', () => {
    const {call} = make();
    assert.equal(call('POST', '/api/login', {username: 'ana', password: 'no'}).status, 401);
    assert.equal(call('POST', '/api/login', {username: 'ana'}).status, 400);
    assert.equal(call('GET', '/api/login').status, 405);
    const ana = call('POST', '/api/login', {username: 'ana', password: 'x1'});
    assert.equal(ana.status, 200);
    assert.deepEqual(ana.json.user, {username: 'ana', role: 'admin'});
    const ivo = call('POST', '/api/login', {username: 'ivo', password: 'x2'}).json.token;
    const as = (token) => ({authorization: `Bearer ${token}`});
    assert.equal(call('GET', '/api/me').status, 401);
    assert.equal(call('GET', '/api/me', undefined, as(ivo)).json.role, 'user');
    assert.equal(call('GET', '/api/todos').status, 200);
    assert.equal(call('POST', '/api/todos', {title: 'x'}).status, 401);
    assert.equal(call('POST', '/api/todos', {title: 'x'}, as('forged')).status, 401);
    assert.equal(call('POST', '/api/todos', {title: 'x'}, as(ivo)).status, 201);
    assert.equal(call('DELETE', '/api/todos/1', undefined, as(ivo)).status, 403);
    assert.equal(call('PATCH', '/api/todos/1', {done: false}, as(ivo)).status, 403);
    assert.equal(call('DELETE', '/api/todos/1', undefined, as(ana.json.token)).status, 204);
    assert.equal(call('GET', '/api/todos', undefined, {authorization: 'Basic abc'}).status, 200);
});

test('without users there is no login', () => {
    const {call} = make({data: {a: [{x: 1}]}});
    assert.equal(call('POST', '/api/login', {username: 'a', password: 'b'}).status, 404);
});

test('the log of a request is reduced to short text', () => {
    assert.equal(cleanApiLog(null), null);
    const entry = cleanApiLog({method: 'get', url: '/api/a', status: 201, statusText: 'Created', ms: 12.4, reqHeaders: {a: 1},
        reqBody: 'x'.repeat(5000), resHeaders: null, resBody: {no: 1}});
    assert.equal(entry.method, 'GET');
    assert.equal(entry.ok, true);
    assert.equal(entry.reqbody.length, API_LIMITS.text);
    assert.deepEqual(entry.reqheaders, [{name: 'a', value: '1'}]);
    assert.equal(cleanApiLog({status: 404}).ok, false);
});

test('the exercises that use the api have a valid one', async() => {
    const {PRESETS} = await import('../../amd/src/presets.js');
    const withApi = PRESETS.filter((p) => p.api);
    assert.deepEqual(withApi.map((p) => p.id), ['js_fetch_todo', 'js_fetch_contacts', 'js_fetch_movies', 'react_fetch', 'vue_fetch']);
    for (const p of withApi) {
        const api = normalise({schema: 'weblab-v1', preset: p.id}).api;
        assert.ok(api, p.id);
        assert.deepEqual(api, normaliseApi(p.api), p.id);
    }
});

test('the api is part of the bridge only when the exercise has one', () => {
    const api = normaliseApi(SPEC);
    assert.doesNotThrow(() => new Function(bridgeSource('t', 1000, 50000, null, null, api)));
    assert.ok(bridgeSource('t', 1000, 50000, null, null, api).includes('createApi'));
    assert.ok(!bridgeSource('t', 1000).includes('createApi'));
    assert.doesNotThrow(() => new Function(apiSource(api).replace(/post\(/g, 'void(')));
    const evil = normaliseApi({data: {a: [{x: '</script><script>alert(1)</script>'}]}});
    const doc = buildSrcdoc({html: '', css: '', js: ''}, {token: 't', api: evil});
    assert.equal(doc.split('</script>').length - 1, 1);
    assert.ok(doc.includes('<\/script>'));
});

const OWN = {
    data: {notes: [{id: 1, text: 'ana 1', owner: 'ana'}, {id: 2, text: 'ivo 1', owner: 'ivo'}]},
    headers: {'Access-Control-Allow-Origin': 'https://school.test', 'X-Total-Count': 'no', 'Set-Cookie': 'a=b', 'bad name': 'x'},
    auth: {
        users: [{username: 'ana', password: 'a', role: 'user'}, {username: 'ivo', password: 'i', role: 'user'},
            {username: 'root', password: 'r', role: 'admin'}],
        rules: {notes: {'*': ['admin', 'owner']}},
    },
};

test('the rule owner: a user sees and changes only the items that carry the name', () => {
    const {call} = make(OWN);
    const token = (name, pass) => ({authorization: `Bearer ${call('POST', '/api/login', {username: name, password: pass}).json.token}`});
    const ana = token('ana', 'a');
    assert.equal(call('GET', '/api/notes').status, 401);
    assert.deepEqual(call('GET', '/api/notes', undefined, ana).json.map((n) => n.id), [1]);
    assert.deepEqual(call('GET', '/api/notes?owner=ivo', undefined, ana).json.map((n) => n.id), [1]);
    assert.equal(call('GET', '/api/notes/2', undefined, ana).status, 403);
    assert.equal(call('DELETE', '/api/notes/2', undefined, ana).status, 403);
    assert.equal(call('PATCH', '/api/notes/1', {text: 'x', owner: 'ivo'}, ana).json.owner, 'ana');
    assert.equal(call('PUT', '/api/notes/1', {text: 'y'}, ana).json.owner, 'ana');
    const made = call('POST', '/api/notes', {text: 'new', owner: 'ivo'}, ana);
    assert.equal(made.status, 201);
    assert.equal(made.json.owner, 'ana');
    assert.equal(call('DELETE', '/api/notes/1', undefined, ana).status, 204);
    assert.equal(call('GET', '/api/notes', undefined, token('root', 'r')).json.length, 2);
    assert.equal(call('DELETE', '/api/notes/2', undefined, token('root', 'r')).status, 204);
});

test('response headers set by the teacher are added, the reserved ones are not', () => {
    const {call} = make(OWN);
    const answer = call('GET', '/api/notes');
    assert.equal(answer.headers['access-control-allow-origin'], 'https://school.test');
    assert.equal(Object.keys(answer.headers).filter((k) => !['access-control-allow-origin', 'content-type'].includes(k)).length, 0);
});
