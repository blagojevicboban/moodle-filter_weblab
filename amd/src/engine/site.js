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
 * A site of several files: paths, links between the files and the assembly of one page for the preview.
 *
 * The files of a site are a map of paths ("index.html", "html/contact.html", "css/style.css"). Nothing is ever loaded
 * from a URL: the preview gets one page at a time with its linked styles and scripts written into it, and a path that
 * comes from the preview is only looked up among the files of the map.
 *
 * @module     filter_weblab/engine/site
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {tokens} from './htmlcheck';

/** Limits of a site. */
export const MAX_SITE_FILES = 30;
export const MAX_SITE_FILE_BYTES = 256 * 1024;
export const MAX_SITE_BYTES = 1024 * 1024;
export const MAX_PATH = 100;

/** The page a site starts with. */
export const HOME = 'index.html';
/** The files linkmode "auto" adds to every page, as in an exercise of three files. */
export const AUTO_STYLE = 'style.css';
export const AUTO_SCRIPT = 'script.js';
export const LINK_MODES = ['auto', 'manual'];

const PATH = /^(?:[A-Za-z0-9_][A-Za-z0-9_.-]*\/)*[A-Za-z0-9_][A-Za-z0-9_.-]*\.(?:html|css|js)$/;
const SCHEME = /^(?:[A-Za-z][A-Za-z0-9+.-]*:|\/\/)/;

const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

/**
 * Whether files are a site (a map of paths) rather than the three files html, css and js.
 *
 * @param {*} files
 * @returns {boolean}
 */
export const isSite = (files) => !!files && typeof files === 'object' && Object.keys(files).some((k) => k.includes('.'));

/**
 * Whether a path may name a file of a site.
 *
 * @param {*} path
 * @returns {boolean}
 */
export const validPath = (path) => typeof path === 'string' && path.length <= MAX_PATH && PATH.test(path);

/**
 * The kind of a file by its name.
 *
 * @param {string} path
 * @returns {string} html, css or js
 */
export const kindOf = (path) => path.slice(path.lastIndexOf('.') + 1);

/**
 * The paths in the order they are listed: index.html first, then the files of the root, then by folder.
 *
 * @param {string[]} paths
 * @returns {string[]}
 */
export const sortPaths = (paths) => {
    const rank = (p) => (p === HOME ? 0 : 1 + Number(p.includes('/')));
    return paths.slice().sort((a, b) => rank(a) - rank(b) || Number(a > b) - Number(a < b));
};

/**
 * The files of a site reduced to valid paths with text, at most MAX_SITE_FILES of them, always with index.html.
 *
 * @param {Object} files
 * @returns {Object} a new map in the order of sortPaths()
 */
export const siteFiles = (files) => {
    const paths = Object.keys(files || {}).filter((p) => validPath(p) && typeof files[p] === 'string' && p !== HOME);
    const result = {};
    result[HOME] = typeof (files || {})[HOME] === 'string' ? files[HOME] : '';
    sortPaths(paths).slice(0, MAX_SITE_FILES - 1).forEach((p) => {
        result[p] = files[p];
    });
    return result;
};

/**
 * The three files of an exercise as a site.
 *
 * @param {{html: string, css: string, js: string}} files
 * @returns {Object}
 */
export const fromClassic = (files) => ({[HOME]: files.html || '', [AUTO_STYLE]: files.css || '',
    [AUTO_SCRIPT]: files.js || ''});

const byteLength = (text) => (typeof TextEncoder === 'undefined' ? text.length : new TextEncoder().encode(text).length);

/**
 * What of a site is too large.
 *
 * @param {Object} files
 * @returns {{file: string|null}|null} the first file over its limit, {file: null} for the whole site, null when it fits
 */
export const siteOversize = (files) => {
    let total = 0;
    for (const path of Object.keys(files)) {
        const size = byteLength(String(files[path]));
        if (size > MAX_SITE_FILE_BYTES) {
            return {file: path};
        }
        total += size;
    }
    return total > MAX_SITE_BYTES ? {file: null} : null;
};

/**
 * Where a link of a page leads.
 *
 * @param {string} from path of the page that holds the link
 * @param {*} href as written
 * @returns {{external: boolean, path: string|null, hash: string}} path is null when the link cannot name a file; a
 *     path is not yet known to exist
 */
export const resolvePath = (from, href) => {
    let text = String(href ?? '').trim();
    if (SCHEME.test(text)) {
        return {external: true, path: null, hash: ''};
    }
    let hash = '';
    const mark = text.indexOf('#');
    if (mark >= 0) {
        hash = text.slice(mark + 1);
        text = text.slice(0, mark);
    }
    text = text.split('?')[0];
    if (text === '') {
        return {external: false, path: from, hash};
    }
    try {
        text = decodeURIComponent(text);
    } catch (e) {
        // A lone "%": take the text as written.
    }
    const parts = text.startsWith('/') ? [] : from.split('/').slice(0, -1);
    const segments = text.split('/');
    for (const segment of segments) {
        if (segment === '..') {
            if (!parts.length) {
                return {external: false, path: null, hash};
            }
            parts.pop();
        } else if (segment !== '' && segment !== '.') {
            parts.push(segment);
        }
    }
    if (['', '.', '..'].includes(segments[segments.length - 1])) {
        parts.push(HOME);
    }
    return {external: false, path: parts.join('/'), hash};
};

/**
 * The file of the site a link names.
 *
 * @param {Object} files
 * @param {string} from path of the page
 * @param {*} href
 * @returns {{external: boolean, path: string|null, hash: string, found: boolean}}
 */
export const findFile = (files, from, href) => {
    const target = resolvePath(from, href);
    return Object.assign(target, {found: target.path !== null && has(files, target.path)});
};

/** The type attribute of a script that holds JavaScript (none, or a JavaScript media type). */
const SCRIPT_TYPE = /^(|(text|application)\/(x-)?(java|ecma)script)$/i;

/**
 * The edit that replaces the code of an inline script, when the page asks for it.
 *
 * @param {Object[]} list tokens of the page
 * @param {number} i index of the start tag of the script
 * @param {string} source the page
 * @param {Object} build see composePage()
 * @returns {{from: number, to: number, text: string}|null}
 */
const inlineEdit = (list, i, source, build) => {
    const token = list[i];
    if (!build.inline || !SCRIPT_TYPE.test((attribute(token, 'type') || '').trim())) {
        return null;
    }
    const end = list.findIndex((other, j) => j > i && other.type === 'end' && other.name === 'script');
    if (end <= i || list[end].from <= token.to) {
        return null;
    }
    return {from: token.to, to: list[end].from, text: build.inline(source.slice(token.to, list[end].from))};
};

const attribute = (token, name) => {
    const found = token.attributes.find((a) => a.name === name);
    return found ? found.value : null;
};

const isDeferred = (token) => attribute(token, 'defer') !== null || (attribute(token, 'type') || '').toLowerCase() === 'module';

/**
 * One page of a site with its linked files written into it.
 *
 * @param {Object} files the site
 * @param {string} page path of an HTML file of the site
 * @param {string} linkmode "auto" adds style.css and script.js to a page that does not link them, "manual" adds nothing
 * @param {Object} build
 * @param {Function} build.style (path, css, media) returns the element that replaces a style sheet link
 * @param {Function} build.script (path) returns the element that replaces a script
 * @param {Function} [build.inline] (code) returns the text that replaces the code of an inline script
 * @returns {{html: string, autoStyle: string|null, autoScript: string|null, missing: string[], external: string[]}}
 *     autoStyle and autoScript are the paths linkmode adds; missing and external hold the addresses as written
 */
export const composePage = (files, page, linkmode, build) => {
    const source = has(files, page) ? String(files[page]) : '';
    const list = tokens(source);
    const missing = [];
    const external = [];
    const linked = new Set();
    const edits = [];
    const deferred = [];
    const target = (href, kind) => {
        const found = findFile(files, page, href);
        if (found.external) {
            external.push(href);
            return null;
        }
        if (!found.found || kindOf(found.path) !== kind) {
            missing.push(href);
            return '';
        }
        linked.add(found.path);
        return found.path;
    };
    list.forEach((token, i) => {
        if (token.type !== 'start') {
            return;
        }
        if (token.name === 'link' && /(^|\s)stylesheet(\s|$)/i.test(attribute(token, 'rel') || '')) {
            const href = attribute(token, 'href');
            const path = href ? target(href, 'css') : null;
            if (path !== null) {
                const text = path ? build.style(path, String(files[path]), attribute(token, 'media')) : '';
                edits.push({from: token.from, to: token.to, text});
            }
        } else if (token.name === 'script' && !attribute(token, 'src')) {
            const edit = inlineEdit(list, i, source, build);
            if (edit) {
                edits.push(edit);
            }
        } else if (token.name === 'script' && attribute(token, 'src')) {
            const path = target(attribute(token, 'src'), 'js');
            if (path === null) {
                return;
            }
            const next = list[i + 1];
            const to = next && next.type === 'end' && next.name === 'script' ? next.to : token.to;
            let text = path ? build.script(path) : '';
            // An inline script cannot wait for the page: a deferred one moves to its end.
            if (isDeferred(token)) {
                deferred.push(text);
                text = '';
            }
            edits.push({from: token.from, to, text});
        }
    });
    let html = '';
    let at = 0;
    edits.forEach((edit) => {
        html += source.slice(at, edit.from) + edit.text;
        at = edit.to;
    });
    html += source.slice(at) + deferred.join('');
    const auto = (path) => (linkmode !== 'manual' && has(files, path) && !linked.has(path) ? path : null);
    return {html, autoStyle: auto(AUTO_STYLE), autoScript: auto(AUTO_SCRIPT), missing, external};
};
