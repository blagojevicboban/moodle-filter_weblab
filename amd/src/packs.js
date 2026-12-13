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
 * Offline library packs (thirdparty/packs): registry and loading of their sources for the preview.
 *
 * The preview has no network (CSP default-src 'none'), so a pack is read here, in the Moodle page, and its text is put
 * inline into the srcdoc. Packs are fixed, versioned copies; no CDN is ever used.
 *
 * @module     filter_weblab/packs
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** Packs by id, in the order they are put into the page. Paths are relative to thirdparty/packs. */
export const PACKS = {
    jquery: {name: 'jQuery', version: '3.8.0', styles: [], scripts: ['jquery/jquery.min.js']},
    bootstrap: {
        name: 'Bootstrap',
        version: '5.3.9',
        styles: ['bootstrap/bootstrap.min.css'],
        scripts: ['bootstrap/bootstrap.bundle.min.js'],
    },
    tailwind: {name: 'Tailwind CSS', version: '4.3.5', styles: [], scripts: ['tailwind/tailwind.min.js']},
    vue: {
        name: 'Vue',
        eval: true,
        version: '3.5.47',
        styles: [],
        scripts: ['vue/vue.global.prod.js'],
    },
    react: {
        name: 'React with htm',
        jsx: true,
        version: '18.3.1',
        styles: [],
        scripts: ['react/react.production.min.js', 'react/react-dom.production.min.js', 'react/htm.min.js'],
    },
};

/** Every pack id. */
export const PACK_IDS = Object.keys(PACKS);

/**
 * The packs a configuration asks for that exist and are allowed, in registry order, without duplicates.
 *
 * @param {string[]} libs ids from the configuration
 * @param {string[]|null} [allowed] ids the site allows (null: all)
 * @returns {{allowed: string[], refused: string[]}} refused: unknown or not allowed ids
 */
export const selectPacks = (libs, allowed = null) => {
    const wanted = new Set((libs || []).map((id) => String(id).toLowerCase()));
    const ok = PACK_IDS.filter((id) => wanted.has(id) && (!allowed || allowed.includes(id)));
    const refused = [...wanted].filter((id) => !ok.includes(id));
    return {allowed: ok, refused};
};

const cache = new Map();

/**
 * Read one file of a pack (once per page).
 *
 * @param {string} path relative to thirdparty/packs
 * @param {Function} [fetchText] returns a promise of the text of a URL (tests)
 * @returns {Promise<string>}
 */
const readFile = (path, fetchText) => {
    if (!cache.has(path)) {
        const url = `${M.cfg.wwwroot}/filter/weblab/thirdparty/packs/${path}`;
        const reader = fetchText || ((u) => fetch(u, {credentials: 'omit'}).then((r) => {
            if (!r.ok) {
                throw new Error(`${u}: ${r.status}`);
            }
            return r.text();
        }));
        const promise = reader(url).catch((e) => {
            cache.delete(path);
            throw e;
        });
        cache.set(path, promise);
    }
    return cache.get(path);
};

/**
 * The sources of the packs, for Sandbox.run().
 *
 * @param {string[]} ids pack ids (already selected)
 * @param {Function} [fetchText]
 * @returns {Promise<{styles: string[], scripts: string[], jsx: boolean, eval: boolean}>}
 */
export const loadPacks = async(ids, fetchText) => {
    const styles = [];
    const scripts = [];
    let jsx = false;
    let needsEval = false;
    for (const id of ids) {
        const pack = PACKS[id];
        if (!pack) {
            continue;
        }
        jsx = jsx || Boolean(pack.jsx);
        needsEval = needsEval || Boolean(pack.eval);
        styles.push(...await Promise.all(pack.styles.map((p) => readFile(p, fetchText))));
        scripts.push(...await Promise.all(pack.scripts.map((p) => readFile(p, fetchText))));
    }
    return {styles, scripts, jsx, eval: needsEval};
};
