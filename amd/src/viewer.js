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
 * WebLab widget: tabbed CodeMirror editors, a sandboxed live preview, a viewport switch, library packs and a console.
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
import {createEditor} from './ui/editor';
import {elementPanel, elementContext} from './ui/element';
import {checkHtml, problemRange, HTML_RULES} from './engine/htmlcheck';
import {selectPacks, loadPacks, PACKS} from './packs';
import {presetOnly, presetTasks, translateTasks} from './presettasks';
import {fullscreenButton} from './fullscreen';

const COMPONENT = 'filter_weblab';
const MESSAGE_KEYS = ['msg_loop', 'msg_hang', 'msg_navigation', 'msg_syntax', 'msg_error', 'msg_toolarge', 'previewtitle',
    'invalidconfig', 'viewport_desktop', 'viewport_tablet', 'viewport_mobile', 'msg_domlimit', 'msg_libunknown',
    'msg_libfailed', 'a11y_none', 'a11y_count', 'a11y_img_alt', 'a11y_input_label', 'a11y_button_name', 'a11y_link_name',
    'a11y_heading_order', 'a11y_table_headers', 'a11y_contrast', 'fullscreen', 'exitfullscreen', 'msg_nocanvas',
    'el_attribute', 'el_page', 'el_library', 'el_line', 'htmlcheck_none', 'htmlcheck_count',
    ...HTML_RULES.map((rule) => `html_${rule}`)];
/** Wait after the last edit before an automatic run. */
const AUTORUN_MS = 800;
let idCounter = 0;
/** Pack ids the site allows (set by init() from the filter settings); null allows every pack. */
let siteAllowedLibs = null;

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
 * Tab switching with the mouse and the arrow keys (WAI-ARIA tabs pattern).
 *
 * @param {HTMLElement} root
 */
const bindTabs = (root) => {
    const tabs = [...root.querySelectorAll('[role="tab"][data-tab]')];
    const select = (tab, focus) => {
        tabs.forEach((t) => {
            const on = t === tab;
            t.setAttribute('aria-selected', on ? 'true' : 'false');
            t.tabIndex = on ? 0 : -1;
            root.querySelector(`[data-panel="${t.dataset.tab}"]`).hidden = !on;
        });
        if (focus) {
            tab.focus();
        }
    };
    tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => select(tab, false));
        tab.addEventListener('keydown', (e) => {
            const moves = {ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1};
            if (e.key in moves) {
                e.preventDefault();
                select(tabs[(moves[e.key] + tabs.length) % tabs.length], true);
            }
        });
    });
    return (name) => tabs.filter((tab) => tab.dataset.tab === name).forEach((tab) => select(tab, false));
};

/**
 * Mount a widget into an element.
 *
 * @param {HTMLElement} element the host element; its content is replaced
 * @param {Object} config weblab-v1 configuration
 * @param {Object} [options]
 * @param {boolean} [options.readOnly=false] no editing (review of a quiz attempt)
 * @param {Function} [options.onChange] called with the files after every edit
 * @param {Object} [options.startFiles] files that Reset goes back to (default: the files of the configuration)
 * @param {string[]|null} [options.allowedLibs] pack ids the site allows (default: the filter setting)
 * @returns {Promise<Object>} the widget: {getFiles(), run(), destroy(), ready}
 */
export const mount = async(element, config, options = {}) => {
    const cfg = normalise(config);
    const resetFiles = options.startFiles ? normalise({files: options.startFiles}).files : cfg.files;
    const strings = await loadStrings();
    const uid = `weblab-${++idCounter}`;
    const visible = FILES.filter((name) => cfg.tabs[name] !== 'hidden');
    const context = {
        uid,
        files: visible.map((name, i) => ({
            name,
            filename: FILE_NAMES[name],
            content: cfg.files[name],
            readonly: options.readOnly || cfg.tabs[name] === 'readonly',
            active: i === 0,
        })),
        viewports: VIEWPORTS.map((name) => ({name, label: strings[`viewport_${name}`], selected: name === cfg.viewport})),
        autorun: cfg.autorun,
        showautorun: !options.readOnly,
    };
    const {html, js} = await Templates.renderForPromise('filter_weblab/viewer', context);
    Templates.replaceNodeContents(element, html, js);
    const root = element.querySelector('[data-region="weblab"]');
    const preview = root.querySelector('[data-region="preview"]');
    const output = root.querySelector('[data-region="console-lines"]');
    const viewport = root.querySelector('[data-action="viewport"]');
    const notice = root.querySelector('[data-region="notice"]');
    const autorun = root.querySelector('[data-action="autorun"]');
    root.querySelector('.weblab-toolbar').append(fullscreenButton({root, label: strings.fullscreen,
        exitLabel: strings.exitfullscreen, className: 'btn btn-outline-secondary btn-sm'}));
    preview.dataset.viewport = cfg.viewport;

    const allowed = options.allowedLibs !== undefined ? options.allowedLibs : siteAllowedLibs;
    const packs = selectPacks(cfg.libs, allowed);

    let timer = null;
    /** Tools that stay on over new runs of the page. */
    const toggles = {inspect: false, grid: false, element: false};
    const panel = elementPanel(root.querySelector('[data-region="element"]'));
    const editors = {};
    const getFiles = () => {
        const files = Object.assign({}, cfg.files);
        Object.keys(editors).forEach((name) => {
            files[name] = editors[name].getValue();
        });
        return files;
    };

    const line = (level, text) => {
        const item = document.createElement('div');
        item.className = `weblab-line weblab-line-${level}`;
        item.textContent = text;
        output.appendChild(item);
        output.scrollTop = output.scrollHeight;
        return item;
    };

    const showNotice = (text) => {
        notice.querySelector('[data-region="notice-text"]').textContent = text;
        notice.hidden = false;
    };

    const ruleSource = (origin, lineNumber) => {
        if (origin === 'style.css') {
            return lineNumber ? fill(strings.el_line, {file: FILE_NAMES.css, line: lineNumber}) : FILE_NAMES.css;
        }
        return strings[`el_${origin}`];
    };

    /** The problems of the HTML stay underlined, and follow the edits, from Check HTML until Clear or Reset. */
    let underline = false;
    let showTab = null;
    const markHtml = () => {
        const html = getFiles().html;
        const problems = underline ? checkHtml(html) : [];
        if (editors.html) {
            editors.html.mark(problems.map((problem) => problemRange(html, problem)));
        }
        return problems;
    };

    const goTo = (problem) => {
        const {from, to} = problemRange(getFiles().html, problem);
        showTab('html');
        editors.html.select(from, to);
    };

    const htmlCheck = () => {
        underline = true;
        const problems = markHtml();
        line(problems.length ? 'warn' : 'info', problems.length ? fill(strings.htmlcheck_count, problems.length) :
            strings.htmlcheck_none);
        problems.forEach((problem) => {
            const text = fill(strings[`html_${problem.rule}`], problem);
            const item = line('warn', editors.html ? '' : text);
            if (editors.html) {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'weblab-goto';
                button.textContent = text;
                button.addEventListener('click', () => goTo(problem));
                item.appendChild(button);
            }
        });
    };
    const underlineOff = () => {
        underline = false;
        markHtml();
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
                // The next frame may reuse the hung renderer process: offer a reload of the whole page.
                line('warn', strings.msg_hang);
                showNotice(strings.msg_hang);
                break;
            case 'navigation':
                line('warn', strings.msg_navigation);
                break;
            case 'toolarge':
                line('error', fill(strings.msg_toolarge, FILE_NAMES[event.file]));
                break;
            case 'domlimit':
                line('error', fill(strings.msg_domlimit, event.count));
                break;
            case 'ready':
                Object.keys(toggles).filter((name) => toggles[name]).forEach((name) => sandbox.tool(name, {on: true}));
                break;
            case 'element':
                if (toggles.element) {
                    panel.show(elementContext(event.report, getFiles(), ruleSource));
                }
                break;
            case 'canvas':
                if (!event.count) {
                    line('info', strings.msg_nocanvas);
                }
                break;
            case 'a11y':
                line(event.issues.length ? 'warn' : 'info', event.issues.length ? fill(strings.a11y_count, event.issues.length) :
                    strings.a11y_none);
                event.issues.forEach((issue) => {
                    line('warn', fill(strings['a11y_' + issue.rule], Object.assign({}, issue.extra || {},
                        {element: issue.element})));
                });
                break;
            default:
                break;
        }
    };

    const sandbox = new Sandbox(preview, {onEvent, title: strings.previewtitle});
    const run = async() => {
        clearTimeout(timer);
        output.textContent = '';
        notice.hidden = true;
        packs.refused.forEach((id) => line('warn', fill(strings.msg_libunknown, id)));
        let libs = {};
        try {
            libs = await loadPacks(packs.allowed);
        } catch (e) {
            line('error', fill(strings.msg_libfailed, packs.allowed.map((id) => PACKS[id].name).join(', ')));
        }
        await sandbox.run(getFiles(), libs);
    };
    const runSafely = () => {
        run().catch(Notification.exception);
    };

    const changed = () => {
        if (underline) {
            markHtml();
        }
        if (options.onChange) {
            options.onChange(getFiles());
        }
        if (autorun && autorun.checked) {
            clearTimeout(timer);
            timer = setTimeout(runSafely, AUTORUN_MS);
        }
    };
    root.querySelectorAll('textarea[data-file]').forEach((area) => {
        editors[area.dataset.file] = createEditor(area, {language: area.dataset.file, label: area.getAttribute('aria-label'),
            onChange: changed});
    });
    showTab = bindTabs(root);

    root.addEventListener('click', (e) => {
        const button = e.target.closest('button[data-action]');
        if (!button) {
            return;
        }
        if (button.dataset.action === 'run') {
            runSafely();
        } else if (button.dataset.action === 'reset') {
            underlineOff();
            Object.keys(editors).forEach((name) => editors[name].setValue(resetFiles[name]));
            if (options.onChange) {
                options.onChange(getFiles());
            }
            runSafely();
        } else if (button.dataset.action in toggles) {
            const name = button.dataset.action;
            toggles[name] = !toggles[name];
            button.setAttribute('aria-pressed', toggles[name] ? 'true' : 'false');
            button.classList.toggle('active', toggles[name]);
            sandbox.tool(name, {on: toggles[name]});
            if (!toggles.element) {
                panel.hide();
            }
        } else if (button.dataset.action === 'move') {
            sandbox.tool('element', {on: true, move: button.dataset.move});
        } else if (button.dataset.action === 'htmlcheck') {
            htmlCheck();
        } else if (button.dataset.action === 'a11y') {
            sandbox.tool('a11y');
        } else if (button.dataset.action === 'clear') {
            output.textContent = '';
            underlineOff();
        } else if (button.dataset.action === 'reloadpage') {
            window.location.reload();
        }
    });
    viewport.addEventListener('change', () => {
        preview.dataset.viewport = viewport.value;
    });
    runSafely();
    const ready = Promise.all(Object.values(editors).map((editor) => editor.ready));
    return {
        getFiles,
        run: runSafely,
        ready,
        destroy: () => {
            clearTimeout(timer);
            sandbox.destroy();
            Object.values(editors).forEach((editor) => editor.destroy());
        },
    };
};

/**
 * An embed that only names a preset gets the task comments of that preset in the language of the user.
 *
 * @param {string} json the data-config of the embed, already known to be valid
 * @param {Object} config its normalised configuration
 * @returns {Promise<Object>} the configuration to mount
 */
const localised = async(json, config) => {
    const id = presetOnly(JSON.parse(json));
    const tasks = id ? presetTasks(id) : [];
    if (!tasks.length) {
        return config;
    }
    try {
        const texts = await getStrings(tasks.map(({key}) => ({key, component: COMPONENT})));
        return Object.assign({}, config, {files: translateTasks(config.files, texts)});
    } catch (e) {
        return config;
    }
};

/**
 * Mount every embedded exercise on the page (elements with data-weblab and the configuration in data-config).
 *
 * @param {string[]|null} [allowedLibs] pack ids allowed by the filter settings (null or missing: all)
 */
export const init = (allowedLibs = null) => {
    if (Array.isArray(allowedLibs)) {
        siteAllowedLibs = allowedLibs;
    }
    document.querySelectorAll('[data-weblab]:not([data-weblab-ready])').forEach((element) => {
        element.dataset.weblabReady = '1';
        const config = parseConfig(element.getAttribute('data-config'));
        if (!config) {
            loadStrings().then((strings) => {
                const warning = document.createElement('div');
                warning.className = 'alert alert-warning';
                warning.textContent = strings.invalidconfig;
                element.replaceChildren(warning);
                return warning;
            }).catch(Notification.exception);
            return;
        }
        localised(element.getAttribute('data-config'), config).then((ready) => mount(element, ready))
            .catch(Notification.exception);
    });
};
