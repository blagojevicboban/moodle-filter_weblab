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
 * WebLab widget: file editors, a sandboxed live preview, a viewport switch and a console.
 *
 * Phase 0 uses plain textareas; the CodeMirror editor comes in phase 1.
 *
 * @module     filter_weblab/viewer
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Templates from 'core/templates';
import Notification from 'core/notification';
import {getStrings} from 'core/str';
import {Sandbox} from './engine/sandbox';
import {FILES, FILE_NAMES, VIEWPORTS, normalise, parseConfig} from './config';

const COMPONENT = 'filter_weblab';
const MESSAGE_KEYS = ['msg_loop', 'msg_hang', 'msg_navigation', 'msg_syntax', 'msg_error', 'msg_toolarge', 'previewtitle',
    'invalidconfig', 'viewport_desktop', 'viewport_tablet', 'viewport_mobile'];
let idCounter = 0;

/**
 * Load the strings used by the widget at run time.
 *
 * @returns {Promise<Object>} strings by key, with {$a} placeholders still inside
 */
const loadStrings = async() => {
    const values = await getStrings(MESSAGE_KEYS.map((key) => ({key, component: COMPONENT})));
    const result = {};
    MESSAGE_KEYS.forEach((key, i) => {
        result[key] = values[i];
    });
    return result;
};

/**
 * Put values into a Moodle string ({$a} or {$a->name}).
 *
 * @param {string} text
 * @param {*} a
 * @returns {string}
 */
const fill = (text, a) => String(text)
    .replace(/\{\$a->(\w+)\}/g, (m, name) => (a && a[name] !== undefined ? String(a[name]) : ''))
    .replace(/\{\$a\}/g, () => String(a));

/**
 * Mount a widget into an element.
 *
 * @param {HTMLElement} element the host element; its content is replaced
 * @param {Object} config weblab-v1 configuration
 * @param {Object} [options]
 * @param {boolean} [options.readOnly=false] no editing (review of a quiz attempt)
 * @param {Function} [options.onChange] called with the files after every edit
 * @param {Object} [options.startFiles] files that Reset goes back to (default: the files of the configuration)
 * @returns {Promise<Object>} the widget: {getFiles(), run(), destroy()}
 */
export const mount = async(element, config, options = {}) => {
    const cfg = normalise(config);
    const resetFiles = options.startFiles ? normalise({files: options.startFiles}).files : cfg.files;
    const strings = await loadStrings();
    const uid = `weblab-${++idCounter}`;
    const context = {
        uid,
        files: FILES.filter((name) => cfg.tabs[name] !== 'hidden').map((name) => ({
            name,
            filename: FILE_NAMES[name],
            content: cfg.files[name],
            readonly: options.readOnly || cfg.tabs[name] === 'readonly',
        })),
        viewports: VIEWPORTS.map((name) => ({name, label: strings[`viewport_${name}`], selected: name === cfg.viewport})),
    };
    const {html, js} = await Templates.renderForPromise('filter_weblab/viewer', context);
    Templates.replaceNodeContents(element, html, js);
    const root = element.querySelector('[data-region="weblab"]');
    const preview = root.querySelector('[data-region="preview"]');
    const output = root.querySelector('[data-region="console-lines"]');
    const viewport = root.querySelector('[data-action="viewport"]');
    preview.dataset.viewport = cfg.viewport;

    const getFiles = () => {
        const files = Object.assign({}, cfg.files);
        root.querySelectorAll('textarea[data-file]').forEach((area) => {
            files[area.dataset.file] = area.value;
        });
        return files;
    };

    const line = (level, text) => {
        const item = document.createElement('div');
        item.className = `weblab-line weblab-line-${level}`;
        item.textContent = text;
        output.appendChild(item);
        output.scrollTop = output.scrollHeight;
    };

    const onEvent = (event) => {
        switch (event.type) {
            case 'console':
                line(event.level, event.text);
                break;
            case 'error':
                line('error', event.line ? fill(strings.msg_error, event) : event.message);
                break;
            case 'syntax':
                line('error', fill(strings.msg_syntax, event));
                break;
            case 'loop':
                line('warn', fill(strings.msg_loop, event.line));
                break;
            case 'hang':
                line('warn', strings.msg_hang);
                break;
            case 'navigation':
                line('warn', strings.msg_navigation);
                break;
            case 'toolarge':
                line('error', fill(strings.msg_toolarge, FILE_NAMES[event.file]));
                break;
            default:
                break;
        }
    };

    const sandbox = new Sandbox(preview, {onEvent, title: strings.previewtitle});
    const run = () => {
        output.textContent = '';
        sandbox.run(getFiles()).catch(Notification.exception);
    };

    root.addEventListener('click', (e) => {
        const button = e.target.closest('[data-action]');
        if (!button) {
            return;
        }
        if (button.dataset.action === 'run') {
            run();
        } else if (button.dataset.action === 'reset') {
            root.querySelectorAll('textarea[data-file]').forEach((area) => {
                area.value = resetFiles[area.dataset.file];
            });
            if (options.onChange) {
                options.onChange(getFiles());
            }
            run();
        } else if (button.dataset.action === 'clear') {
            output.textContent = '';
        }
    });
    viewport.addEventListener('change', () => {
        preview.dataset.viewport = viewport.value;
    });
    root.addEventListener('input', (e) => {
        if (e.target.matches('textarea[data-file]') && options.onChange) {
            options.onChange(getFiles());
        }
    });
    run();
    return {getFiles, run, destroy: () => sandbox.destroy()};
};

/**
 * Mount every embedded exercise on the page (elements with data-weblab and the configuration in data-config).
 */
export const init = () => {
    document.querySelectorAll('[data-weblab]:not([data-weblab-ready])').forEach((element) => {
        element.dataset.weblabReady = '1';
        const config = parseConfig(element.getAttribute('data-config'));
        if (!config) {
            loadStrings().then((strings) => {
                const notice = document.createElement('div');
                notice.className = 'alert alert-warning';
                notice.textContent = strings.invalidconfig;
                element.replaceChildren(notice);
                return notice;
            }).catch(Notification.exception);
            return;
        }
        mount(element, config).catch(Notification.exception);
    });
};
