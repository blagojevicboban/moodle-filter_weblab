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
 * Loop protection for student JavaScript.
 *
 * Every for, for-in, for-of, while and do-while statement is wrapped in a block that records its start time, and the
 * first statement of its body asks the bridge whether the loop has run too long:
 *
 *     {const __wl0 = __weblabNow(); while (x) {if (__weblabLoop(__wl0, 3)) break; ...}}
 *
 * The check breaks out of the loop instead of throwing, so a try/catch in the student code cannot swallow it, and once
 * one loop has been stopped every other guarded loop stops at once. Only positions of the parsed program are used; the
 * student code itself is copied unchanged, so line numbers in error messages stay the same.
 *
 * @module     filter_weblab/engine/loopguard-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

const LOCATIONS = new Set(['window', 'self', 'document', 'top', 'parent']);
const LOOPS = new Set(['ForStatement', 'ForInStatement', 'ForOfStatement', 'WhileStatement', 'DoWhileStatement']);

/**
 * Visit every node of the tree with its ancestors (outermost first).
 *
 * @param {Object} node
 * @param {Function} visit called with (node, ancestors)
 * @param {Object[]} ancestors
 */
const walk = (node, visit, ancestors = []) => {
    visit(node, ancestors);
    const next = ancestors.concat([node]);
    for (const key of Object.keys(node)) {
        if (key === 'loc') {
            continue;
        }
        const value = node[key];
        if (Array.isArray(value)) {
            value.forEach((child) => {
                if (child && typeof child.type === 'string') {
                    walk(child, visit, next);
                }
            });
        } else if (value && typeof value === 'object' && typeof value.type === 'string') {
            walk(value, visit, next);
        }
    }
};

/**
 * Whether a node reads location.search (also window.location.search, document.location.search and so on).
 *
 * @param {Object} node
 * @param {Object[]} ancestors
 * @returns {boolean}
 */
const isSearchRead = (node, ancestors) => {
    if (node.type !== 'MemberExpression' || node.computed || node.property.name !== 'search') {
        return false;
    }
    const object = node.object;
    const isLocation = (object.type === 'Identifier' && object.name === 'location') ||
        (object.type === 'MemberExpression' && !object.computed && object.property.name === 'location' &&
            object.object.type === 'Identifier' && LOCATIONS.has(object.object.name));
    const parent = ancestors[ancestors.length - 1];
    const written = parent && ((parent.type === 'AssignmentExpression' && parent.left === node) ||
        (parent.type === 'UpdateExpression'));
    return isLocation && !written;
};

/**
 * Parse the code.
 *
 * @param {string} code
 * @param {Object} acorn the Acorn module (engine/parser loads it in the browser)
 * @returns {Object} the Program node
 */
export const parse = (code, acorn) => acorn.parse(code, {
    ecmaVersion: 'latest',
    sourceType: 'script',
    locations: true,
    allowHashBang: true,
});

/**
 * Add the loop guards.
 *
 * @param {string} code student JavaScript
 * @param {Object} acorn the Acorn module
 * @returns {{ok: true, code: string, loops: number}|{ok: false, error: {message: string, line: number, column: number}}}
 */
export const instrument = (code, acorn) => {
    let program;
    try {
        program = parse(code, acorn);
    } catch (e) {
        return {
            ok: false,
            error: {
                message: String(e.message || e).replace(/\s*\(\d+:\d+\)$/, ''),
                line: e.loc ? e.loc.line : 0,
                column: e.loc ? e.loc.column + 1 : 0,
            },
        };
    }
    // Insertions: {pos, open (true) or close, depth}. At one position closings come first (innermost first),
    // then openings (outermost first), so nested loops nest their blocks correctly.
    const inserts = [];
    let count = 0;
    walk(program, (node, ancestors) => {
        // The read of location.search in a site page: a srcdoc has no query, so the bridge keeps it in a variable.
        if (isSearchRead(node, ancestors) && node.loc.start.line === node.loc.end.line) {
            inserts.push({pos: node.start, open: true, depth: Infinity, text: 'window.__weblabSearch', skipTo: node.end});
            return;
        }
        if (!LOOPS.has(node.type)) {
            return;
        }
        const name = `__wl${count++}`;
        const depth = ancestors.length;
        // A labelled loop is wrapped together with its labels, so "continue label" stays valid.
        let target = node;
        for (let i = ancestors.length - 1; i >= 0 && ancestors[i].type === 'LabeledStatement'; i--) {
            target = ancestors[i];
        }
        const targetDepth = node === target ? depth : ancestors.indexOf(target);
        inserts.push({pos: target.start, open: true, depth: targetDepth, text: `{const ${name} = __weblabNow(); `});
        inserts.push({pos: target.end, open: false, depth: targetDepth, text: '}'});
        const guard = `if (__weblabLoop(${name}, ${node.loc.start.line})) break; `;
        const body = node.body;
        if (body.type === 'BlockStatement') {
            inserts.push({pos: body.start + 1, open: true, depth: depth + 0.5, text: guard});
        } else {
            inserts.push({pos: body.start, open: true, depth: depth + 0.5, text: `{${guard}`});
            inserts.push({pos: body.end, open: false, depth: depth + 0.5, text: '}'});
        }
    });
    inserts.sort((a, b) => {
        if (a.pos !== b.pos) {
            return a.pos - b.pos;
        }
        if (a.open !== b.open) {
            return a.open ? 1 : -1;
        }
        return a.open ? a.depth - b.depth : b.depth - a.depth;
    });
    let out = '';
    let last = 0;
    for (const insert of inserts) {
        out += code.slice(last, insert.pos) + insert.text;
        last = insert.skipTo || insert.pos;
    }
    out += code.slice(last);
    return {ok: true, code: out, loops: count};
};
