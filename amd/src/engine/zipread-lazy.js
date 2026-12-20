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
 * Import of a .zip file as a site: reads the central directory, inflates the entries (stored or deflated) within the
 * limits of a site and keeps the text files that a site may hold. Nothing is trusted: sizes are checked before and while
 * inflating, so a small archive cannot grow into a large one.
 *
 * @module     filter_weblab/engine/zipread-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {HOME, MAX_SITE_FILES, MAX_SITE_FILE_BYTES, MAX_SITE_BYTES, validPath} from './site';
import {mediaType, MAX_MEDIA_FILES, MAX_MEDIA_BYTES, MAX_MEDIA_TOTAL} from './media-lazy';

/** An archive larger than this is not read. */
export const MAX_ZIP_BYTES = 4 * 1024 * 1024;
/** Entries looked at in the central directory. */
const MAX_ENTRIES = 500;

const SIGNATURE_END = 0x06054b50;
const SIGNATURE_CENTRAL = 0x02014b50;
const SIGNATURE_LOCAL = 0x04034b50;

/**
 * Inflate raw deflate data, giving up when it grows past a limit.
 *
 * @param {Uint8Array} data
 * @param {number} limit
 * @returns {Promise<Uint8Array|null>} null when over the limit
 */
const inflate = async(data, limit) => {
    const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    const reader = stream.getReader();
    const chunks = [];
    let size = 0;
    for (;;) {
        const {done, value} = await reader.read();
        if (done) {
            break;
        }
        size += value.length;
        if (size > limit) {
            await reader.cancel();
            return null;
        }
        chunks.push(value);
    }
    const result = new Uint8Array(size);
    let at = 0;
    chunks.forEach((chunk) => {
        result.set(chunk, at);
        at += chunk.length;
    });
    return result;
};

/**
 * The entries of an archive.
 *
 * @param {Uint8Array} bytes
 * @returns {Object[]|null} {name, method, size, packed, offset, flags}, null when it is not a zip file
 */
const entries = (bytes) => {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let end = -1;
    for (let at = bytes.length - 22; at >= Math.max(0, bytes.length - 22 - 65535); at--) {
        if (view.getUint32(at, true) === SIGNATURE_END) {
            end = at;
            break;
        }
    }
    if (end < 0) {
        return null;
    }
    const count = Math.min(view.getUint16(end + 10, true), MAX_ENTRIES);
    let at = view.getUint32(end + 16, true);
    const list = [];
    for (let i = 0; i < count; i++) {
        if (at + 46 > bytes.length || view.getUint32(at, true) !== SIGNATURE_CENTRAL) {
            return null;
        }
        const length = view.getUint16(at + 28, true);
        const extra = view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
        list.push({
            flags: view.getUint16(at + 8, true),
            method: view.getUint16(at + 10, true),
            packed: view.getUint32(at + 20, true),
            size: view.getUint32(at + 24, true),
            offset: view.getUint32(at + 42, true),
            name: new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + length)),
        });
        at += 46 + length + extra;
    }
    return list;
};

/**
 * The data of one entry.
 *
 * @param {Uint8Array} bytes the archive
 * @param {Object} entry
 * @param {number} limit
 * @returns {Promise<Uint8Array|null>} null when it cannot be read or is over the limit
 */
const read = async(bytes, entry, limit) => {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (entry.offset + 30 > bytes.length || view.getUint32(entry.offset, true) !== SIGNATURE_LOCAL) {
        return null;
    }
    const start = entry.offset + 30 + view.getUint16(entry.offset + 26, true) + view.getUint16(entry.offset + 28, true);
    const data = bytes.subarray(start, start + entry.packed);
    if (data.length !== entry.packed) {
        return null;
    }
    if (entry.method === 0) {
        return data.length > limit ? null : data;
    }
    return entry.method === 8 ? inflate(data, limit).catch(() => null) : null;
};

/**
 * The folder every path starts with, when there is one and index.html is not at the root.
 *
 * @param {string[]} names
 * @returns {string} the prefix with its slash, or ''
 */
const commonRoot = (names) => {
    if (names.includes(HOME) || !names.length) {
        return '';
    }
    const first = names[0].split('/')[0] + '/';
    return names.every((n) => n.startsWith(first)) ? first : '';
};

/**
 * A data URI of some bytes.
 *
 * @param {string} type media type
 * @param {Uint8Array} data
 * @returns {string}
 */
const toDataUri = (type, data) => {
    let binary = '';
    for (let i = 0; i < data.length; i += 8192) {
        binary += String.fromCharCode.apply(null, data.subarray(i, i + 8192));
    }
    return `data:${type};base64,${btoa(binary)}`;
};

/**
 * Read a zip file as a site.
 *
 * @param {Uint8Array} bytes
 * @param {Object} [options]
 * @param {boolean} [options.media=false] also read the picture, sound and video files (the author's media files)
 * @returns {Promise<{files: Object, media: Object, skipped: string[], error: string}>} error is '' or 'notzip', 'toolarge',
 *     'nohome'; files is a map path => text of the html, css and js files that fit a site, media is a map
 *     path => {data, source} (only with options.media, within the limits of the media files), skipped lists the other entries
 */
export const readSite = async(bytes, options = {}) => {
    const result = {files: {}, media: {}, skipped: [], error: ''};
    let mediaTotal = 0;
    if (bytes.length > MAX_ZIP_BYTES) {
        result.error = 'toolarge';
        return result;
    }
    const list = entries(bytes);
    if (!list) {
        result.error = 'notzip';
        return result;
    }
    const wanted = list.filter((e) => !e.name.endsWith('/') && !e.name.startsWith('__MACOSX/'));
    const root = commonRoot(wanted.map((e) => e.name));
    let total = 0;
    for (const entry of wanted) {
        const path = entry.name.slice(root.length);
        if (entry.flags % 2 === 1 || path.split('/').includes('..')) {
            result.skipped.push(entry.name);
            continue;
        }
        if (options.media && mediaType(path)) {
            const data = entry.size <= MAX_MEDIA_BYTES && Object.keys(result.media).length < MAX_MEDIA_FILES &&
                mediaTotal + entry.size <= MAX_MEDIA_TOTAL ? await read(bytes, entry, MAX_MEDIA_BYTES) : null;
            if (data) {
                mediaTotal += data.length;
                result.media[path] = {data: toDataUri(mediaType(path), data), source: ''};
            } else {
                result.skipped.push(entry.name);
            }
            continue;
        }
        if (!validPath(path)) {
            result.skipped.push(entry.name);
            continue;
        }
        if (Object.keys(result.files).length >= MAX_SITE_FILES || entry.size > MAX_SITE_FILE_BYTES ||
                total + entry.size > MAX_SITE_BYTES) {
            result.skipped.push(entry.name);
            continue;
        }
        const data = await read(bytes, entry, MAX_SITE_FILE_BYTES);
        let text = null;
        if (data) {
            try {
                text = new TextDecoder('utf-8', {fatal: true}).decode(data);
            } catch (e) {
                text = null;
            }
        }
        if (text === null) {
            result.skipped.push(entry.name);
            continue;
        }
        total += data.length;
        result.files[path] = text;
    }
    if (typeof result.files[HOME] !== 'string') {
        result.error = 'nohome';
    }
    return result;
};
