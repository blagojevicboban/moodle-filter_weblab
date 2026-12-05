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
 * A check of the HTML as written: the mistakes a browser repairs silently. It is not a full validator.
 *
 * Elements whose end tag HTML allows to leave out (p, li, td and others) are never reported for that. The same check
 * runs on the server in qtype_weblab (classes/local/htmlcheck.php); tests/fixtures/html-check.json keeps them equal.
 *
 * @module     filter_weblab/engine/htmlcheck
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** Every rule of the check. */
export const HTML_RULES = ['unclosed', 'misnested', 'stray_end', 'void_end', 'self_closing', 'p_block', 'comment',
    'duplicate_id', 'duplicate_attr', 'doctype', 'charset', 'lang'];

/** At most this many problems are reported. */
export const HTML_MAX = 50;

const words = (list) => new Set(list.split(' '));
const VOID = words('area base br col embed hr img input link meta source track wbr');
const OPTIONAL = words('p li dt dd tr td th thead tbody tfoot option optgroup colgroup caption rt rp html head body');
const RAW = words('script style textarea title');
const BLOCK = words('address article aside blockquote details dialog div dl fieldset figcaption figure footer form ' +
    'h1 h2 h3 h4 h5 h6 header hr main nav ol p pre section table ul');
/** A start tag of the key closes these open elements first. */
const CLOSES = {
    li: words('li'), dt: words('dt dd'), dd: words('dt dd'), tr: words('tr td th caption colgroup'), td: words('td th'),
    th: words('td th'), thead: words('tr td th caption colgroup'), tbody: words('tr td th thead tbody caption colgroup'),
    tfoot: words('tr td th thead tbody caption colgroup'), option: words('option'), optgroup: words('option optgroup'),
    body: words('head'),
};

const TAG = /<(\/?)([A-Za-z][^\s/>]*)/y;
const ATTRIBUTE = /[\s/]*([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/y;
const TAG_END = /[\s/]*>/y;

/**
 * Match a sticky expression at a position.
 *
 * @param {RegExp} pattern with the y flag
 * @param {string} text
 * @param {number} at
 * @returns {Array|null}
 */
const matchAt = (pattern, text, at) => {
    pattern.lastIndex = at;
    return pattern.exec(text);
};

/**
 * Split the HTML into start tags, end tags and open comments, with their line numbers.
 *
 * @param {string} html
 * @returns {Array<Object>} {type: 'start'|'end'|'comment'|'doctype'|'rawopen', name, line, attributes, selfclosing}; start
 *     and end tags also have from and to, their offsets in the text
 */
export const tokens = (html) => {
    const out = [];
    let line = 1;
    let counted = 0;
    const lineAt = (pos) => {
        for (; counted < pos; counted++) {
            if (html[counted] === '\n') {
                line++;
            }
        }
        return line;
    };
    let at = html.indexOf('<');
    while (at >= 0) {
        if (html.startsWith('<!--', at)) {
            const end = html.indexOf('-->', at + 4);
            if (end < 0) {
                out.push({type: 'comment', name: '', line: lineAt(at)});
                break;
            }
            at = html.indexOf('<', end + 3);
            continue;
        }
        const tag = matchAt(TAG, html, at);
        if (!tag) {
            if (/^<!doctype/i.test(html.substr(at, 9))) {
                out.push({type: 'doctype', name: '', line: lineAt(at)});
            }
            at = html.indexOf('<', at + 1);
            continue;
        }
        const token = {type: tag[1] ? 'end' : 'start', name: tag[2].toLowerCase(), line: lineAt(at), attributes: [],
            selfclosing: false, from: at, to: at};
        let pos = at + tag[0].length;
        let end = matchAt(TAG_END, html, pos);
        while (!end) {
            const attribute = matchAt(ATTRIBUTE, html, pos);
            if (!attribute) {
                break;
            }
            const value = attribute[2] ?? attribute[3] ?? attribute[4] ?? '';
            token.attributes.push({name: attribute[1].toLowerCase(), value});
            pos += attribute[0].length;
            end = matchAt(TAG_END, html, pos);
        }
        if (!end) {
            // The tag runs to the end of the file.
            out.push({type: 'rawopen', name: token.name, line: token.line});
            break;
        }
        token.selfclosing = end[0].includes('/');
        pos += end[0].length;
        token.to = pos;
        out.push(token);
        if (token.type === 'start' && RAW.has(token.name) && !token.selfclosing) {
            const close = new RegExp(`</${token.name}[\\s/>]`, 'ig');
            close.lastIndex = pos;
            const found = close.exec(html);
            if (!found) {
                out.push({type: 'rawopen', name: token.name, line: token.line});
                break;
            }
            pos = found.index;
        }
        at = html.indexOf('<', pos);
    }
    return out;
};

/** The state of one check: the open elements and the problems found. */
class Checker {
    constructor() {
        this.stack = [];
        this.problems = [];
        this.ids = new Set();
        /** Elements already closed for the author, whose own end tag is then not reported again. */
        this.early = {};
        /** Paragraphs a block element ended: the lines of those elements. */
        this.ended = [];
    }

    report(rule, line, tag = '', other = '') {
        this.problems.push({rule, line, tag, other});
    }

    inForeign() {
        return this.stack.some((e) => e.name === 'svg' || e.name === 'math');
    }

    attributes(token) {
        const seen = new Set();
        token.attributes.forEach(({name, value}) => {
            if (seen.has(name)) {
                this.report('duplicate_attr', token.line, token.name, name);
                return;
            }
            seen.add(name);
            if (name === 'id' && value !== '') {
                if (this.ids.has(value)) {
                    this.report('duplicate_id', token.line, token.name, value);
                }
                this.ids.add(value);
            }
        });
    }

    closeWhile(names) {
        while (this.stack.length && names.has(this.stack[this.stack.length - 1].name)) {
            this.stack.pop();
        }
    }

    start(token) {
        this.attributes(token);
        const name = token.name;
        const foreign = this.inForeign();
        if (!foreign) {
            const closes = CLOSES[name];
            if (closes) {
                this.closeWhile(closes);
            }
            if (BLOCK.has(name) && this.stack.length && this.stack[this.stack.length - 1].name === 'p') {
                this.stack.pop();
                if (name !== 'p') {
                    this.ended.push({line: token.line, tag: name});
                }
            }
        }
        if (VOID.has(name)) {
            return;
        }
        if (token.selfclosing) {
            if (!foreign && name !== 'svg' && name !== 'math') {
                // Reported once: the end tag the author may have written too is then not reported.
                this.report('self_closing', token.line, name);
                this.early[name] = (this.early[name] || 0) + 1;
            }
            return;
        }
        this.stack.push({name, line: token.line});
    }

    end(token) {
        const name = token.name;
        if (VOID.has(name)) {
            this.report('void_end', token.line, name);
            return;
        }
        let index = this.stack.length - 1;
        while (index >= 0 && this.stack[index].name !== name) {
            index--;
        }
        if (index < 0) {
            if (name === 'p' && this.ended.length) {
                const block = this.ended.shift();
                this.report('p_block', block.line, block.tag);
            } else if (this.early[name]) {
                this.early[name]--;
            } else {
                this.report('stray_end', token.line, name);
            }
            return;
        }
        this.stack.splice(index).slice(1).filter((e) => !OPTIONAL.has(e.name)).forEach((e) => {
            this.report('misnested', e.line, e.name, name);
            this.early[e.name] = (this.early[e.name] || 0) + 1;
        });
    }

    page(list) {
        const starts = list.filter((t) => t.type === 'start');
        const root = starts.find((t) => t.name === 'html');
        const doctype = list.some((t) => t.type === 'doctype');
        // A fragment of a page (what most exercises hold) needs none of these.
        if (!root && !doctype) {
            return;
        }
        if (!doctype) {
            this.report('doctype', 1);
        }
        const charset = starts.some((t) => t.name === 'meta' && t.attributes.some((a) => a.name === 'charset' ||
            (a.name === 'content' && /charset=/i.test(a.value))));
        if (!charset) {
            this.report('charset', 1);
        }
        if (!root || !root.attributes.some((a) => a.name === 'lang' && a.value !== '')) {
            this.report('lang', root ? root.line : 1);
        }
    }
}

/**
 * Check the HTML.
 *
 * @param {string} html
 * @returns {Array<{rule: string, line: number, tag: string, other: string}>} problems in the order of the lines
 */
export const checkHtml = (html) => {
    const list = tokens(String(html || ''));
    const checker = new Checker();
    list.forEach((token) => {
        if (token.type === 'start') {
            checker.start(token);
        } else if (token.type === 'end') {
            checker.end(token);
        } else if (token.type === 'comment') {
            checker.report('comment', token.line);
        } else if (token.type === 'rawopen') {
            checker.report('unclosed', token.line, token.name);
            checker.stack = checker.stack.filter((e) => !(e.name === token.name && e.line === token.line));
        }
    });
    checker.stack.filter((e) => !OPTIONAL.has(e.name)).forEach((e) => checker.report('unclosed', e.line, e.name));
    checker.page(list);
    // A stable order: by line, then by the order in which the problems were found.
    return checker.problems.map((p, i) => [p, i]).sort((a, b) => a[0].line - b[0].line || a[1] - b[1])
        .map((p) => p[0]).slice(0, HTML_MAX);
};

const escape = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Where a problem is in the HTML, for underlining it in the editor.
 *
 * @param {string} html with \n line ends
 * @param {{rule: string, line: number, tag: string, other: string}} problem as reported by checkHtml()
 * @returns {{from: number, to: number}} offsets; the whole line (without its indent) when the place is not found
 */
export const problemRange = (html, problem) => {
    const lines = String(html || '').split('\n');
    const index = Math.max(0, Math.min(problem.line, lines.length) - 1);
    const start = lines.slice(0, index).reduce((sum, text) => sum + text.length + 1, 0);
    const text = lines[index];
    const tag = escape(problem.tag);
    const other = escape(problem.other);
    const startTag = `<${tag}(?![^\\s/>])[^<>]*>?`;
    const endTag = `</${tag}(?![^\\s/>])[^<>]*>?`;
    // The pattern of each rule and whether the last match on the line is the one meant (a repetition comes later).
    const places = {
        unclosed: [startTag], misnested: [startTag], 'self_closing': [startTag], 'p_block': [startTag],
        'stray_end': [endTag], 'void_end': [endTag], comment: ['<!--.*'], lang: ['<html(?![^\\s/>])[^<>]*>?'],
        'duplicate_id': [`(?<![-\\w])id\\s*=\\s*["']?${other}(?![^\\s"'/>])["']?`, true],
        'duplicate_attr': [`(?<=[\\s/"'])${other}(?![^\\s=/>])`, true],
    };
    const [pattern, last] = places[problem.rule] || [];
    const found = pattern ? [...text.matchAll(new RegExp(pattern, 'gi'))] : [];
    const match = last ? found[found.length - 1] : found[0];
    if (match) {
        return {from: start + match.index, to: start + match.index + match[0].length};
    }
    return {from: start + text.length - text.trimStart().length, to: start + text.trimEnd().length};
};
