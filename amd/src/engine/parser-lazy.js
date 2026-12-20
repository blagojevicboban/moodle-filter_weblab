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
 * Loads the bundled Acorn parser (thirdparty/acorn, MIT) once, when the first script needs loop protection.
 *
 * @module     filter_weblab/engine/parser-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

let loading = null;

/**
 * The Acorn module.
 *
 * @returns {Promise<Object>} acorn, with parse()
 */
export const loadParser = () => {
    if (!loading) {
        // A URL ending in .js is loaded by RequireJS as a script; Acorn's UMD wrapper then defines an anonymous module.
        const url = `${M.cfg.wwwroot}/filter/weblab/thirdparty/acorn/acorn.js`;
        loading = new Promise((resolve, reject) => {
            window.require([url], resolve, (error) => {
                loading = null;
                reject(error);
            });
        });
    }
    return loading;
};
