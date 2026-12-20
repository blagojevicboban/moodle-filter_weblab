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
 * Code editors of the WebLab widget: CodeMirror 6 (thirdparty/codemirror, MIT) over the textarea of every file.
 *
 * The textarea stays in the page, hidden, and always holds the current text, so forms and the plain fallback (when the
 * bundle cannot be loaded) keep working.
 *
 * @module     filter_weblab/ui/editor-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {marker} from './marks-lazy';

let loading = null;

/**
 * The CodeMirror bundle, loaded once by RequireJS (anonymous define at its end).
 *
 * @returns {Promise<Object>} the bundle API, with createEditor()
 */
export const loadCodeMirror = () => {
    if (!loading) {
        const url = `${M.cfg.wwwroot}/filter/weblab/thirdparty/codemirror/codemirror.js`;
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
 * An editor over one textarea: the plain textarea until CodeMirror is ready, then CodeMirror.
 *
 * @param {HTMLTextAreaElement} area
 * @param {Object} options
 * @param {string} options.language html, css or js
 * @param {string} [options.label] accessible name
 * @param {Function} [options.onChange] called after every edit
 * @returns {{getValue: Function, setValue: Function, ready: Promise<boolean>, focus: Function, mark: Function,
 *     select: Function, destroy: Function}}
 */
export const createEditor = (area, options) => {
    let cm = null;
    let marks = null;
    let marked = [];
    const changed = () => {
        if (typeof options.onChange === 'function') {
            options.onChange();
        }
    };
    const onInput = () => changed();
    area.addEventListener('input', onInput);
    const ready = loadCodeMirror().then((bundle) => {
        const host = document.createElement('div');
        host.className = 'weblab-cm';
        area.insertAdjacentElement('afterend', host);
        cm = bundle.createEditor({
            parent: host,
            doc: area.value,
            language: options.language,
            readOnly: area.readOnly,
            label: options.label,
            onChange: (text) => {
                area.value = text;
                changed();
            },
        });
        area.hidden = true;
        marks = marker(cm.view);
        marks.set(marked);
        area.removeEventListener('input', onInput);
        return true;
    }).catch(() => false);
    return {
        ready,
        getValue: () => (cm ? cm.getValue() : area.value),
        setValue: (text) => {
            area.value = text;
            if (cm) {
                cm.setValue(text);
            }
        },
        focus: () => (cm ? cm.focus() : area.focus()),
        mark: (ranges) => {
            marked = ranges;
            if (marks) {
                marks.set(ranges);
            }
        },
        select: (from, to) => {
            if (cm) {
                cm.view.dispatch({selection: {anchor: from, head: to}, scrollIntoView: true});
                cm.focus();
            } else {
                area.focus();
                area.setSelectionRange(from, to);
            }
        },
        destroy: () => {
            if (marks) {
                marks.destroy();
            }
            if (cm) {
                cm.destroy();
            }
        },
    };
};
