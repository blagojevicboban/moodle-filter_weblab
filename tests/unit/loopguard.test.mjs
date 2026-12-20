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
 * Tests of the loop guard: finite programs keep their result, endless loops stop.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {instrument as instrumentWith} from '../../amd/src/engine/loopguard-lazy.js';

const acorn = createRequire(import.meta.url)('../../thirdparty/acorn/acorn.js');
const instrument = (code) => instrumentWith(code, acorn);

/**
 * Run instrumented code in a fresh context with the bridge functions.
 *
 * @param {string} code
 * @param {number} limit loop limit in ms
 * @returns {{result: *, stops: number[], out: Array}}
 */
const run = (code, limit = 50) => {
    const r = instrument(code);
    assert.equal(r.ok, true, JSON.stringify(r.error));
    const stops = [];
    let stopped = false;
    const out = [];
    const context = vm.createContext({
        out,
        __weblabNow: () => performance.now(),
        __weblabLoop: (start, line) => {
            if (stopped) {
                return true;
            }
            if (performance.now() - start > limit) {
                stopped = true;
                stops.push(line);
                return true;
            }
            return false;
        },
    });
    const result = vm.runInContext(r.code, context, {timeout: 5000});
    return {result, stops, out, code: r.code};
};

test('finite loops give the same result', () => {
    const code = `
        let s = 0;
        for (let i = 0; i < 10; i++) s += i;
        let j = 0; while (j < 5) { j++; }
        let k = 0; do k += 2; while (k < 10)
        for (const x of [1, 2, 3]) { s += x; }
        for (const key in {a: 1, b: 2}) out.push(key);
        outer: for (let a = 0; a < 3; a++) { for (let b = 0; b < 3; b++) { if (b === 1) continue outer; s += 100; } }
        if (s > 0) for (;;) break; else while (false);
        [s, j, k];`;
    const {result, stops, out} = run(code);
    assert.deepEqual([...result], [45 + 6 + 300, 5, 10]);
    assert.deepEqual([...out], ['a', 'b']);
    assert.deepEqual(stops, []);
});

test('an endless while loop stops and reports its line', () => {
    const {stops} = run('let n = 0;\nwhile (true) {\n  n++;\n}\n');
    assert.deepEqual(stops, [2]);
});

test('endless loops without braces, do-while, for(;;) and nested loops stop', () => {
    assert.deepEqual(run('for (;;) ;').stops, [1]);
    assert.deepEqual(run('let i = 0;\ndo i++; while (true)').stops, [2]);
    assert.deepEqual(run('while (1) while (1) {}').stops.length, 1);
    assert.deepEqual(run('a: while (true) { b: for (;;) { continue a; } }').stops.length, 1);
});

test('a try/catch inside the loop cannot keep it running', () => {
    const {stops} = run('while (true) { try { JSON.parse("{"); } catch (e) { continue; } }');
    assert.deepEqual(stops, [1]);
});

test('once one loop stopped, the following loops stop at once', () => {
    const {result, stops} = run('while (true) {}\nlet c = 0;\nfor (let i = 0; i < 1000; i++) c++;\nc;');
    assert.deepEqual(stops, [1]);
    assert.equal(result, 0);
});

test('loops inside functions, arrow functions, classes and generators', () => {
    const code = `
        function f(n) { let t = 0; for (let i = 0; i < n; i++) t += i; return t; }
        const g = (xs) => { let m = 0; for (const x of xs) if (x > m) m = x; return m; };
        class C { static h() { let i = 0; while (i < 3) i++; return i; } }
        function* gen() { let i = 0; while (i < 2) yield i++; }
        [f(5), g([3, 9, 2]), C.h(), [...gen()].length];`;
    assert.deepEqual([...run(code).result], [10, 9, 3, 2]);
});

test('line numbers of the student code stay the same', () => {
    const r = instrument('let a = 1;\nwhile (a < 3) {\n  a++;\n}\nconsole.log(a);\n');
    assert.equal(r.ok, true);
    assert.equal(r.code.split('\n').length, 6);
    assert.match(r.code.split('\n')[4], /console\.log/);
});

test('a syntax error is reported with its line, not run', () => {
    const r = instrument('let a = 1;\nif (a {\n}');
    assert.equal(r.ok, false);
    assert.equal(r.error.line, 2);
    assert.ok(r.error.message.length > 0);
    assert.doesNotMatch(r.error.message, /\(\d+:\d+\)/);
});

test('code without loops is unchanged', () => {
    const code = 'document.querySelector("#b").addEventListener("click", () => console.log("hi"));';
    const r = instrument(code);
    assert.equal(r.code, code);
    assert.equal(r.loops, 0);
});

test('a read of location.search becomes the query the bridge keeps', () => {
    const code = 'const a = location.search;\nconst b = window.location.search;\nconst c = document.location.search;\n' +
        'const d = new URLSearchParams(location.search).get("q");\nfor (let i = 0; i < 2; i++) { location.search; }';
    const result = instrument(code);
    assert.equal(result.ok, true);
    assert.equal(result.code.match(/window\.__weblabSearch/g).length, 5);
    assert.ok(!/\blocation\.search/.test(result.code));
    assert.equal(result.loops, 1);
    assert.equal(result.code.split('\n').length, code.split('\n').length);
});

test('a write to location.search and other properties are left alone', () => {
    const result = instrument('location.search = "?a=1"; const x = obj.search; const y = other.location.search; const z = location.href;');
    assert.equal(result.ok, true);
    assert.ok(!result.code.includes('__weblabSearch'));
});

test('the query of a form runs in the page code', () => {
    const result = instrument('out = new URLSearchParams(location.search).get("name");');
    const context = vm.createContext({window: {}, out: null, URLSearchParams});
    context.window.__weblabSearch = '?name=Ana';
    vm.runInContext(result.code, context);
    assert.equal(context.out, 'Ana');
});
