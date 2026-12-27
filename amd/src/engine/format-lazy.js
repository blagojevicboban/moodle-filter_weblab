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
 * Lightweight, zero-dependency indentation formatter for HTML, CSS and JavaScript.
 *
 * Keeps strings, template literals, comments and raw HTML blocks (<pre>, <textarea>, <script>, <style>) intact.
 *
 * @module     filter_weblab/engine/format-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

const INDENT = '    ';
const VOID_TAGS = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);
const RAW_TAGS = new Set(['pre', 'textarea', 'script', 'style']);

/**
 * Count unquoted/uncommented opening and closing braces on a single line of CSS or JS.
 *
 * @param {string} line
 * @param {{inBlock: boolean, quote: string}} state
 * @returns {{opens: number, closes: number}}
 */
const scanBraces = (line, state) => {
    let opens = 0;
    let closes = 0;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        const next = line[i + 1] || '';
        if (state.inBlock) {
            if (ch === '*' && next === '/') {
                state.inBlock = false;
                i++;
            }
            continue;
        }
        if (state.quote) {
            if (ch === '\\') {
                i++;
            } else if (ch === state.quote) {
                state.quote = '';
            }
            continue;
        }
        if (ch === '/' && next === '/') {
            break;
        }
        if (ch === '/' && next === '*') {
            state.inBlock = true;
            i++;
            continue;
        }
        if (ch === '\'' || ch === '"' || ch === '`') {
            state.quote = ch;
            continue;
        }
        if (ch === '{') {
            opens++;
        } else if (ch === '}') {
            closes++;
        }
    }
    return {opens, closes};
};

/**
 * Format CSS or JavaScript by normalizing brace-based indentation.
 *
 * @param {string} text
 * @returns {string}
 */
const formatBraces = (text) => {
    const lines = String(text).replace(/\r\n?/g, '\n').split('\n');
    const state = {inBlock: false, quote: ''};
    let level = 0;
    const out = lines.map((raw) => {
        if (state.quote === '`') {
            scanBraces(raw, state);
            return raw;
        }
        const trimmed = raw.trim();
        if (!trimmed) {
            return '';
        }
        const leadingClose = /^}/.test(trimmed) ? 1 : 0;
        const pad = INDENT.repeat(Math.max(0, level - leadingClose));
        const {opens, closes} = scanBraces(trimmed, state);
        level = Math.max(0, level + opens - closes);
        return pad + trimmed;
    });
    return out.join('\n');
};

/**
 * Format HTML by normalizing tag-based indentation while preserving raw blocks.
 *
 * @param {string} text
 * @returns {string}
 */
const formatHtml = (text) => {
    const lines = String(text).replace(/\r\n?/g, '\n').split('\n');
    let level = 0;
    let rawTag = null;
    const out = lines.map((raw) => {
        if (rawTag) {
            const closeRe = new RegExp(`</${rawTag}\\s*>`, 'i');
            if (closeRe.test(raw)) {
                rawTag = null;
                level = Math.max(0, level - 1);
                return INDENT.repeat(level) + raw.trim();
            }
            return raw;
        }
        const trimmed = raw.trim();
        if (!trimmed) {
            return '';
        }
        if (/^<\//.test(trimmed)) {
            level = Math.max(0, level - 1);
        }
        const formatted = INDENT.repeat(level) + trimmed;
        const openMatch = /^<([a-z][a-z0-9-]*)\b[^>]*>/i.exec(trimmed);
        if (openMatch && !/^<!/.test(trimmed) && !/\/>$/.test(openMatch[0])) {
            const tag = openMatch[1].toLowerCase();
            const closedSameLine = new RegExp(`</${tag}\\s*>`, 'i').test(trimmed);
            if (!VOID_TAGS.has(tag) && !closedSameLine) {
                level++;
                if (RAW_TAGS.has(tag)) {
                    rawTag = tag;
                }
            }
        }
        return formatted;
    });
    return out.join('\n');
};

/**
 * Format HTML, CSS or JavaScript source text.
 *
 * @param {string} text
 * @param {string} kind 'html', 'css' or 'js'
 * @returns {string}
 */
export const formatCode = (text, kind) => {
    if (kind === 'html') {
        return formatHtml(text);
    }
    if (kind === 'css' || kind === 'js') {
        return formatBraces(text);
    }
    return String(text);
};
