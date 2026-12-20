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
 * Export of an exercise as a .zip file: a store-only archive written by hand (no library, no compression), so the
 * student gets the pages as plain files that open in any browser or editor.
 *
 * @module     filter_weblab/engine/zip-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

// The zip format is defined in bits: the CRC-32 and the DOS date and time need bitwise operators.
/* eslint-disable no-bitwise */
import {dataToBytes} from './media-lazy';
import {isSite, fromClassic, HOME, AUTO_STYLE, AUTO_SCRIPT} from './site';

let table = null;

/**
 * CRC-32 of bytes, as the zip format wants it.
 *
 * @param {Uint8Array} bytes
 * @returns {number} unsigned
 */
export const crc32 = (bytes) => {
    if (!table) {
        table = new Uint32Array(256);
        for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) {
                c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
            }
            table[n] = c >>> 0;
        }
    }
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
        crc = table[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
};

/**
 * Pack text files into a zip archive.
 *
 * @param {Object} files path => text (or Uint8Array for a binary file)
 * @param {Date} [date] the modification time written for every file
 * @returns {Uint8Array}
 */
export const makeZip = (files, date = new Date()) => {
    const encoder = new TextEncoder();
    const time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
    const day = ((Math.max(date.getFullYear(), 1980) - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
    const parts = [];
    const central = [];
    let offset = 0;
    const push = (list, bytes) => {
        list.push(bytes);
        return bytes.length;
    };
    Object.keys(files).forEach((path) => {
        const name = encoder.encode(path);
        const data = files[path] instanceof Uint8Array ? files[path] : encoder.encode(String(files[path]));
        const crc = crc32(data);
        const local = new DataView(new ArrayBuffer(30));
        const fields = [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, time, 2], [12, day, 2], [14, crc, 4],
            [18, data.length, 4], [22, data.length, 4], [26, name.length, 2], [28, 0, 2]];
        fields.forEach(([at, value, size]) => (size === 4 ? local.setUint32(at, value, true) : local.setUint16(at, value, true)));
        const head = new Uint8Array(local.buffer);
        const entry = new DataView(new ArrayBuffer(46));
        const efields = [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, time, 2], [14, day, 2],
            [16, crc, 4], [20, data.length, 4], [24, data.length, 4], [28, name.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2],
            [36, 0, 2], [38, 0, 4], [42, offset, 4]];
        efields.forEach(([at, value, size]) => (size === 4 ? entry.setUint32(at, value, true) : entry.setUint16(at, value, true)));
        offset += push(parts, head) + push(parts, name) + push(parts, data);
        push(central, new Uint8Array(entry.buffer));
        push(central, name);
    });
    const size = central.reduce((sum, bytes) => sum + bytes.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    const count = Object.keys(files).length;
    [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, count, 2], [10, count, 2], [12, size, 4], [16, offset, 4], [20, 0, 2]]
        .forEach(([at, value, bytes]) => (bytes === 4 ? end.setUint32(at, value, true) : end.setUint16(at, value, true)));
    const all = parts.concat(central, [new Uint8Array(end.buffer)]);
    const result = new Uint8Array(all.reduce((sum, bytes) => sum + bytes.length, 0));
    let at = 0;
    all.forEach((bytes) => {
        result.set(bytes, at);
        at += bytes.length;
    });
    return result;
};

/**
 * The files of an exercise as they are saved: a site as it is, the three files of a simple exercise as a page that
 * links style.css and script.js.
 *
 * @param {Object} files {html, css, js} or a map of paths
 * @param {string} [title]
 * @param {Object} [media] path => {data} of the media files, written as binary files
 * @returns {Object} path => text
 */
export const exportFiles = (files, title = 'WebLab', media = {}) => {
    const binary = {};
    Object.keys(media).forEach((path) => {
        binary[path] = dataToBytes(media[path].data);
    });
    if (isSite(files)) {
        return Object.assign({}, files, binary);
    }
    const plain = fromClassic(files);
    const escaped = String(title).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const page = '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
        '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
        `<title>${escaped}</title>\n<link rel="stylesheet" href="${AUTO_STYLE}">\n</head>\n<body>\n` +
        `${plain[HOME]}\n<script src="${AUTO_SCRIPT}"></script>\n</body>\n</html>\n`;
    return Object.assign({[HOME]: page, [AUTO_STYLE]: plain[AUTO_STYLE], [AUTO_SCRIPT]: plain[AUTO_SCRIPT]}, binary);
};
