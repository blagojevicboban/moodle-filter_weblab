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
 * The weblab-v1 exercise configuration: parsing with defaults.
 *
 * @module     filter_weblab/config
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {getPreset} from './presets';

export const SCHEMA = 'weblab-v1';
export const FILES = ['html', 'css', 'js'];
export const FILE_NAMES = {html: 'index.html', css: 'style.css', js: 'script.js'};
export const TAB_MODES = ['editable', 'readonly', 'hidden'];
export const VIEWPORTS = ['desktop', 'tablet', 'mobile'];

/**
 * A complete configuration with every field present.
 *
 * "preset": "<id>" without "files" starts from that built-in exercise (its files, tabs, libs and viewport);
 * fields given next to it win.
 *
 * @param {Object} [input] a partial or invalid configuration
 * @returns {{schema: string, files: Object, tabs: Object, viewport: string, libs: string[], assertions: Array,
 *     autorun: boolean}}
 */
export const normalise = (input) => {
    let raw = input && typeof input === 'object' ? input : {};
    const preset = typeof raw.preset === 'string' ? getPreset(raw.preset) : null;
    if (preset && !(raw.files && typeof raw.files === 'object')) {
        raw = Object.assign({}, preset, raw, {
            files: preset.files,
            tabs: Object.assign({}, preset.tabs, raw.tabs),
        });
    }
    const files = {};
    const tabs = {};
    for (const name of FILES) {
        const content = raw.files && typeof raw.files[name] === 'string' ? raw.files[name] : '';
        files[name] = content;
        const mode = raw.tabs && raw.tabs[name];
        tabs[name] = TAB_MODES.includes(mode) ? mode : 'editable';
    }
    return {
        schema: SCHEMA,
        files,
        tabs,
        viewport: VIEWPORTS.includes(raw.viewport) ? raw.viewport : 'desktop',
        libs: Array.isArray(raw.libs) ? raw.libs.filter((l) => typeof l === 'string') : [],
        assertions: Array.isArray(raw.assertions) ? raw.assertions : [],
        autorun: raw.autorun !== false,
    };
};

/**
 * Parse the JSON of an embed.
 *
 * @param {string|null} json
 * @returns {Object|null} the normalised configuration, or null when it is not a weblab-v1 configuration
 */
export const parseConfig = (json) => {
    if (typeof json !== 'string' || json.trim() === '') {
        return null;
    }
    try {
        const data = JSON.parse(json);
        if (!data || typeof data !== 'object' || data.schema !== SCHEMA) {
            return null;
        }
        return normalise(data);
    } catch (e) {
        return null;
    }
};
