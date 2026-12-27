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
 * Media files of an exercise (images, audio, video) and the hosts a page may load content from.
 *
 * The media are not files of the site: they are a separate map in the configuration, path => {data, source}, where data
 * is a data: URI and source tells where the file comes from (the plan stresses copyright). The preview has no network,
 * so the references to a media path in the page (src, poster, url()) are replaced with the data URI before it runs.
 *
 * @module     filter_weblab/engine/media-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {resolvePath} from './site';

/** Limits of the media of one exercise (the data URI is about a third longer than the file). */
export const MAX_MEDIA_FILES = 12;
export const MAX_MEDIA_BYTES = 200 * 1024;
export const MAX_MEDIA_TOTAL = 700 * 1024;
export const MAX_PLUGINFILE_BYTES = 10 * 1024 * 1024;
export const MAX_SOURCE = 200;

/** Extensions and their types. SVG is left out: it can carry script. */
export const MEDIA_TYPES = {
    png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp',
    mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav',
    mp4: 'video/mp4', webm: 'video/webm',
};

const PATH = /^(?:[A-Za-z0-9_][A-Za-z0-9_.-]*\/)*[A-Za-z0-9_][A-Za-z0-9_.-]*\.([A-Za-z0-9]+)$/;
const DATA = /^data:([a-z]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/]*={0,2})$/;
const HOST = /^(?:\*\.)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;

const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

/**
 * The type a media path has, by its extension.
 *
 * @param {*} path
 * @returns {string|null} the media type, null when the path cannot name a media file
 */
export const mediaType = (path) => {
    const found = typeof path === 'string' && path.length <= 100 ? PATH.exec(path) : null;
    return found && has(MEDIA_TYPES, found[1].toLowerCase()) ? MEDIA_TYPES[found[1].toLowerCase()] : null;
};

/**
 * The size in bytes of the file in a data URI.
 *
 * @param {string} data
 * @returns {number}
 */
export const dataBytes = (data) => {
    const body = data.slice(data.indexOf(',') + 1);
    const padding = (body.match(/[=]+$/) || [''])[0].length;
    return Math.floor(body.length * 3 / 4) - padding;
};

const validEntry = (path, entry) => {
    const found = entry && typeof entry.data === 'string' ? DATA.exec(entry.data) : null;
    return !!found && found[1] === mediaType(path);
};

/**
 * Whether a URL points to a Moodle File API endpoint (pluginfile.php) on the same site.
 *
 * @param {*} url
 * @param {string} [wwwroot] optional Moodle wwwroot override (for tests)
 * @returns {boolean}
 */
export const isPluginFileUrl = (url, wwwroot = null) => {
    if (typeof url !== 'string' || !url || url.length > 2000 || /\s/.test(url)) {
        return false;
    }
    if (/^\/(?:[A-Za-z0-9_.-]+\/)*pluginfile\.php\/[^\s"'<>]+$/.test(url)) {
        return true;
    }
    const base = wwwroot || (typeof M !== 'undefined' && M.cfg && M.cfg.wwwroot ? String(M.cfg.wwwroot) : '');
    if (base && url.startsWith(base.replace(/\/+$/, '') + '/pluginfile.php/')) {
        return true;
    }
    return false;
};

/**
 * The media of a configuration reduced to what is valid: the path has a media extension, and either a base64 data URI
 * within the inline limits or a same-site Moodle pluginfile.php URL.
 *
 * @param {*} raw {path: {data|url, source}}
 * @param {string} [wwwroot] optional Moodle wwwroot override (for tests)
 * @returns {Object} a new map
 */
export const normaliseMedia = (raw, wwwroot = null) => {
    const result = {};
    let total = 0;
    if (!raw || typeof raw !== 'object') {
        return result;
    }
    for (const path of Object.keys(raw).sort()) {
        if (Object.keys(result).length >= MAX_MEDIA_FILES) {
            break;
        }
        const entry = raw[path];
        const source = entry && typeof entry.source === 'string' ? entry.source.slice(0, MAX_SOURCE) : '';
        if (validEntry(path, entry)) {
            const size = dataBytes(entry.data);
            if (size <= MAX_MEDIA_BYTES && total + size <= MAX_MEDIA_TOTAL) {
                total += size;
                result[path] = {data: entry.data, source};
            }
        } else if (mediaType(path) && entry && isPluginFileUrl(entry.url, wwwroot)) {
            result[path] = {url: entry.url, source};
        }
    }
    return result;
};

const loadBlobUrl = async(url, cache, loader) => {
    if (cache.has(url)) {
        return cache.get(url);
    }
    try {
        const blob = await loader(url);
        if (blob && blob.size <= MAX_PLUGINFILE_BYTES) {
            const blobUrl = URL.createObjectURL(blob);
            cache.set(url, blobUrl);
            return blobUrl;
        }
    } catch (e) {
        return null;
    }
    return null;
};

/**
 * Resolve any Moodle pluginfile.php media entries to blob: URLs (allowed by sandbox CSP) using a per-widget cache.
 *
 * @param {Object} media normalised media map
 * @param {Map<string, string>} cache url -> blob: URL cache
 * @param {Function} [fetchBlob] optional (url) => Promise<Blob> for tests
 * @returns {Promise<Object>} media map where every usable entry has a data (data: or blob:) URI
 */
export const resolveMediaBlobs = async(media, cache, fetchBlob = null) => {
    const resolved = {};
    const loader = fetchBlob || (async(url) => {
        const res = await fetch(url, {credentials: 'same-origin'});
        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }
        return res.blob();
    });
    for (const path of Object.keys(media || {})) {
        const entry = media[path];
        if (!entry) {
            continue;
        }
        if (entry.data) {
            resolved[path] = entry;
        } else if (entry.url) {
            const blobUrl = await loadBlobUrl(entry.url, cache, loader);
            if (blobUrl) {
                resolved[path] = {data: blobUrl, source: entry.source || ''};
            }
        }
    }
    return resolved;
};

/**
 * Read a file the author chose as a media file.
 *
 * @param {File} file
 * @param {string} [name] the name of the file in the exercise (default: its own name)
 * @returns {Promise<{ok: true, data: string}|{ok: false, error: string}>} error is 'type' or 'size'
 */
export const readMedia = (file, name = file.name) => new Promise((resolve) => {
    const type = mediaType(name);
    if (!type || (file.type && file.type !== type && !file.type.startsWith(type.split('/')[0] + '/'))) {
        resolve({ok: false, error: 'type'});
        return;
    }
    if (file.size > MAX_MEDIA_BYTES) {
        resolve({ok: false, error: 'size'});
        return;
    }
    const reader = new FileReader();
    reader.onload = () => {
        const body = String(reader.result).slice(String(reader.result).indexOf(',') + 1);
        resolve({ok: true, data: `data:${type};base64,${body}`});
    };
    reader.onerror = () => resolve({ok: false, error: 'type'});
    reader.readAsDataURL(file);
});

/**
 * The bytes of a data URI.
 *
 * @param {string} data
 * @returns {Uint8Array}
 */
export const dataToBytes = (data) => {
    const binary = atob(data.slice(data.indexOf(',') + 1));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
};

const dataOf = (media, from, href) => {
    const target = resolvePath(from, href);
    return !target.external && target.path !== null && has(media, target.path) ? media[target.path].data : null;
};

const ATTRIBUTE = /(\s(?:src|poster)\s*=\s*)(?:"([^"]*)"|'([^']*)')/gi;
const URL_FUNCTION = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s"']*))\s*\)/gi;

/**
 * A page with the references to media files replaced by their data URIs (src and poster attributes, and url() in the
 * styles of the page).
 *
 * @param {string} html
 * @param {string} from path of the page
 * @param {Object} media normalised media
 * @returns {string}
 */
export const inlineMedia = (html, from, media) => {
    if (!Object.keys(media).length) {
        return html;
    }
    const replaced = html.replace(ATTRIBUTE, (all, head, double, single) => {
        const data = dataOf(media, from, double ?? single);
        return data ? `${head}"${data}"` : all;
    });
    return inlineCss(replaced, from, media);
};

/**
 * A style sheet with url() of media files replaced by their data URIs.
 *
 * @param {string} css
 * @param {string} from path of the style sheet (or of the page that holds the style)
 * @param {Object} media normalised media
 * @returns {string}
 */
export const inlineCss = (css, from, media) => {
    if (!Object.keys(media).length) {
        return css;
    }
    return css.replace(URL_FUNCTION, (all, double, single, bare) => {
        const data = dataOf(media, from, double ?? single ?? bare);
        return data ? `url("${data}")` : all;
    });
};

/**
 * Script for the page: a media path that the JavaScript of the exercise writes to src or poster (img.src = 'img/a.png',
 * setAttribute) is replaced with the data URI, like the paths in the HTML.
 *
 * @param {Object} media normalised media
 * @param {string} [page] path of the page in a site (relative paths start at its folder)
 * @returns {string} ES5 source, empty without media
 */
export const mediaShimSource = (media, page = 'index.html') => {
    const map = {};
    Object.keys(media).forEach((path) => {
        map[path] = media[path].data;
    });
    if (!Object.keys(map).length) {
        return '';
    }
    const dir = page.includes('/') ? page.slice(0, page.lastIndexOf('/')) : '';
    const json = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
    return `(function(map, dir) {
    var resolve = function(value) {
        var text = String(value).split('#')[0].split('?')[0];
        if (/^[a-z][a-z0-9+.-]*:/i.test(text) || text.indexOf('//') === 0) { return null; }
        var parts = text.charAt(0) === '/' || !dir ? [] : dir.split('/');
        text.split('/').forEach(function(s) {
            if (s === '..') { parts.pop(); } else if (s !== '' && s !== '.') { parts.push(s); }
        });
        return parts.join('/');
    };
    var swap = function(value) {
        var path = resolve(value);
        return path !== null && Object.prototype.hasOwnProperty.call(map, path) ? map[path] : value;
    };
    [[HTMLImageElement, 'src'], [HTMLMediaElement, 'src'], [HTMLSourceElement, 'src'], [HTMLVideoElement, 'poster']]
    .forEach(function(pair) {
        var d = Object.getOwnPropertyDescriptor(pair[0].prototype, pair[1]);
        if (!d || !d.set) { return; }
        Object.defineProperty(pair[0].prototype, pair[1], {configurable: true, enumerable: d.enumerable, get: d.get,
            set: function(value) { d.set.call(this, swap(value)); }});
    });
    var setAttribute = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function(name, value) {
        if (/^(src|poster)$/i.test(name) && /^(img|audio|video|source)$/i.test(this.localName)) { value = swap(value); }
        return setAttribute.call(this, name, value);
    };
})(${json(map)}, ${json(dir)});`;
};

/**
 * The hosts of a setting (one per line) that can go into a policy: a name with at least one dot, "*." allowed in front.
 *
 * @param {*} hosts array or text with one host per line
 * @returns {string[]}
 */
export const cleanHosts = (hosts) => {
    const list = Array.isArray(hosts) ? hosts : String(hosts ?? '').split(/[\s,]+/);
    return [...new Set(list.map((h) => String(h).trim().toLowerCase()).filter((h) => HOST.test(h)))];
};

/**
 * The source list of a policy for the hosts.
 *
 * @param {string[]} hosts clean hosts
 * @returns {string}
 */
export const hostSources = (hosts) => hosts.map((h) => `https://${h}`).join(' ');
