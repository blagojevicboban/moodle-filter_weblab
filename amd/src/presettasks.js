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
 * The "Task:" comments of the built-in exercises in the language of the user.
 *
 * Only the comments are translated: the pages stay the same in every language, so checks that read their text keep
 * working. The strings are preset_<id>_task (preset_<id>_task2 for a second comment) of filter_weblab.
 *
 * @module     filter_weblab/presettasks
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {FILES, normalise} from './config';
import {isSite} from './engine/site';
import {getPreset} from './presets';

const COMMENT = /<!--\s*Task:[\s\S]*?-->|\/\*\s*Task:[\s\S]*?\*\/|\/\/ Task:.*/g;
/** What would end a comment early. */
const BREAKS = /-->|\*\/|[\r\n]/;

/**
 * The text of a comment on one line, without its delimiters.
 *
 * @param {string} comment
 * @returns {string}
 */
const textOf = (comment) => comment.replace(/^(<!--|\/\*|\/\/)\s*/, '').replace(/\s*(-->|\*\/)$/, '')
    .replace(/\s+/g, ' ').trim();

/**
 * The task comments of a preset in the order of its files.
 *
 * @param {string} id preset id
 * @returns {Array<{key: string, text: string}>} the string key and the English text of each; empty for an unknown id
 */
export const presetTasks = (id) => {
    const preset = getPreset(id);
    if (!preset) {
        return [];
    }
    const files = normalise({preset: id}).files;
    return Object.keys(files).flatMap((file) => files[file].match(COMMENT) || [])
        .map((comment, i) => ({key: `preset_${id}_task${i ? i + 1 : ''}`, text: textOf(comment)}));
};

/**
 * The preset an embed takes its files from.
 *
 * @param {*} raw configuration as written, before normalise()
 * @returns {string|null} preset id, or null when the configuration has files of its own or names no known preset
 */
export const presetOnly = (raw) => (raw && typeof raw.preset === 'string' && getPreset(raw.preset) &&
    !(raw.files && typeof raw.files === 'object') ? raw.preset : null);

/**
 * The files of a preset with translated task comments.
 *
 * @param {Object} files the unchanged files of the preset
 * @param {string[]} texts the translations, in the order of presetTasks(); a missing one keeps the English comment
 * @returns {Object} new files
 */
export const translateTasks = (files, texts) => {
    let i = 0;
    const result = Object.assign({}, files);
    (isSite(files) ? Object.keys(files) : FILES).forEach((file) => {
        result[file] = String(files[file] || '').replace(COMMENT, (comment) => {
            const text = texts[i++];
            if (!text || BREAKS.test(text) || text === textOf(comment)) {
                return comment;
            }
            if (comment.startsWith('//')) {
                return `// ${text}`;
            }
            return comment.startsWith('/*') ? `/* ${text} */` : `<!-- ${text} -->`;
        });
    });
    return result;
};
