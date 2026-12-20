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
 * Turns JSX into React.createElement calls before the student JavaScript runs. Sucrase (thirdparty/sucrase, MIT) is
 * loaded once, only for an exercise that uses the React pack.
 *
 * @module     filter_weblab/engine/jsx-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

let loading = null;

/**
 * The Sucrase module.
 *
 * @returns {Promise<Object>} sucrase, with transform()
 */
export const loadJsx = () => {
    if (!loading) {
        const url = `${M.cfg.wwwroot}/filter/weblab/thirdparty/sucrase/sucrase.js`;
        loading = new Promise((resolve, reject) => {
            window.require([url], resolve, (error) => {
                loading = null;
                reject(error);
            });
        });
    }
    return loading;
};

/**
 * Transform JSX. Line numbers are kept, so messages of the console and of the loop guard still name the right line.
 *
 * @param {string} code student JavaScript
 * @param {Object} sucrase the Sucrase module
 * @returns {{ok: true, code: string}|{ok: false, error: {message: string, line: number, column: number}}}
 */
export const transformJsx = (code, sucrase) => {
    try {
        const out = sucrase.transform(code, {transforms: ['jsx'], jsxRuntime: 'classic', production: true});
        return {ok: true, code: out.code};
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
};
