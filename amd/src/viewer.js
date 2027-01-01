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
import {Sandbox} from './engine/sandbox-lazy';
import {FILES, FILE_NAMES, VIEWPORTS, normalise, parseConfig} from './config';
import {createEditor} from './ui/editor-lazy';
import {elementPanel, elementContext} from './ui/element-lazy';
import {panel as simplePanel, requestContext, storageContext} from './ui/panels-lazy';
import {checkHtml, problemRange, HTML_RULES} from './engine/htmlcheck';
import {selectPacks, loadPacks, PACKS} from './packs';
import {presetOnly, presetTasks, translateTasks} from './presettasks';
import {sitePane} from './ui/site-lazy';
import {isSite, findFile, kindOf, HOME} from './engine/site';
import {cleanHosts, resolveMediaBlobs} from './engine/media-lazy';
import {mediaPane} from './ui/media-lazy';
import {apiPane} from './ui/api-lazy';
import {fullscreenButton} from './fullscreen-lazy';
import {attach} from './classlive-lazy';
import {makeZip, exportFiles} from './engine/zip-lazy';
import {readSite, MAX_ZIP_BYTES} from './engine/zipread-lazy';
import {formatCode} from './engine/format-lazy';

const COMPONENT = 'filter_weblab';
const MESSAGE_KEYS = ['msg_blocked', 'msg_loop', 'msg_hang', 'msg_navigation', 'msg_syntax', 'msg_error', 'msg_toolarge',
    'previewtitle', 'invalidconfig', 'viewport_desktop', 'viewport_tablet', 'viewport_mobile', 'msg_domlimit', 'msg_libunknown',
    'msg_libfailed', 'a11y_none', 'a11y_count', 'a11y_img_alt', 'a11y_input_label', 'a11y_button_name', 'a11y_link_name',
    'a11y_heading_order', 'a11y_table_headers', 'a11y_contrast', 'fullscreen', 'exitfullscreen', 'msg_nocanvas',
    'el_attribute', 'el_page', 'el_library', 'el_line', 'htmlcheck_none', 'htmlcheck_count',
    'readonly', 'confirmdelete', 'filename', 'badfilename', 'fileexists', 'msg_sitetoolarge', 'msg_syntaxfile', 'msg_errorfile',
    'importzip_done', 'importzip_skipped', 'importzip_notzip', 'importzip_toolarge', 'importzip_nohome',
    'msg_nofile', 'msg_extfile', 'msg_external', 'msg_linkloop', 'dialog_ok', 'dialog_cancel', 'msg_dialog', 'msg_dialog_async',
    'storage_sessioncookie', 'mediatype', 'mediasize', 'mediatotal', 'mediaexists', 'apiinvalid',
    ...HTML_RULES.map((rule) => `html_${rule}`)];
/** A page may follow this many links of its own within LINK_WINDOW_MS, then they are ignored. */
const LINK_LIMIT = 10;
const LINK_WINDOW_MS = 3000;
/** The Network panel keeps this many requests. */
const API_LOG_MAX = 50;
/** Wait after the last edit before an automatic run. */
const AUTORUN_MS = 800;
let idCounter = 0;
/** Pack ids the site allows (set by init() from the filter settings); null allows every pack. */
let siteAllowedLibs = null;
/** Hosts the site allows for images, media and frames (set by init() from the filter settings). */
let siteAllowedHosts = [];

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
 * The editors of the three files of an exercise, as written in the template.
 *
 * @param {HTMLElement} root
 * @param {Object} files
 * @param {Function} onChange
 * @returns {{getFiles: Function, setFiles: Function, show: Function, editor: Function, ready: Promise, destroy: Function}}
 */
const classicPane = (root, files, onChange) => {
    const editors = {};
    root.querySelectorAll('textarea[data-file]').forEach((area) => {
        editors[area.dataset.file] = createEditor(area, {language: area.dataset.file, label: area.getAttribute('aria-label'),
            onChange});
    });
    const showTab = bindTabs(root);
    return {
        getFiles: () => {
            const current = Object.assign({}, files);
            Object.keys(editors).forEach((name) => {
                current[name] = editors[name].getValue();
            });
            return current;
        },
        setFiles: (next) => Object.keys(editors).forEach((name) => editors[name].setValue(next[name])),
        show: showTab,
        active: () => {
            const selected = root.querySelector('[role="tab"][aria-selected="true"][data-tab]');
            return selected ? selected.dataset.tab : Object.keys(editors)[0] || null;
        },
        editor: (name) => editors[name] || null,
        ready: Promise.all(Object.values(editors).map((editor) => editor.ready)),
        destroy: () => Object.values(editors).forEach((editor) => editor.destroy()),
    };
};

/**
 * Save the files of the exercise on the student's computer as weblab.zip.
 *
 * @param {Object} files {html, css, js} or a map of paths
 */
const downloadZip = (files) => {
    const blob = new Blob([makeZip(exportFiles(files))], {type: 'application/zip'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'weblab.zip';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
};

/**
 * Bind dark mode toggle and restore saved or page preference.
 *
 * @param {HTMLElement} root the .weblab element of the widget
 */
const bindDarkMode = (root) => {
    const darkBtn = root.querySelector('[data-action="darkmode"]');
    const applyDark = (on) => {
        root.classList.toggle('weblab-dark', on);
        if (darkBtn) {
            darkBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
            darkBtn.classList.toggle('active', on);
        }
    };
    let saved = null;
    try {
        saved = window.localStorage.getItem('weblab-dark');
    } catch (e) {
        saved = null;
    }
    const pageDark = document.documentElement.getAttribute('data-bs-theme') === 'dark';
    applyDark(saved !== null ? saved === '1' : pageDark);
    if (darkBtn) {
        darkBtn.addEventListener('click', () => {
            const next = !root.classList.contains('weblab-dark');
            applyDark(next);
            try {
                window.localStorage.setItem('weblab-dark', next ? '1' : '0');
            } catch (e) {
                // Storage unavailable.
            }
        });
    }
};

/**
 * Bind auto-close behaviour for the compact Tools dropdown menu.
 *
 * @param {HTMLElement} root
 * @returns {Function} cleanup callback
 */
const bindToolsMenu = (root) => {
    const tools = root.querySelector('[data-region="tools"]');
    if (!tools) {
        return null;
    }
    const closeTools = (e) => {
        if (tools.open && !tools.contains(e.target)) {
            tools.open = false;
        }
    };
    const onKeyClose = (e) => {
        if (e.key === 'Escape' && tools.open) {
            tools.open = false;
        }
    };
    document.addEventListener('click', closeTools);
    document.addEventListener('keydown', onKeyClose);
    tools.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]');
        if (btn && ['htmlcheck', 'a11y', 'format', 'export', 'importzip'].includes(btn.dataset.action)) {
            tools.open = false;
        }
    });
    return () => {
        document.removeEventListener('click', closeTools);
        document.removeEventListener('keydown', onKeyClose);
    };
};

/**
 * Bind pointer and keyboard resizing between editor and preview panes.
 *
 * @param {HTMLElement} root
 */
const bindResizer = (root) => {
    const body = root.querySelector('.weblab-body');
    const resizer = root.querySelector('[data-region="weblab-resizer"]');
    if (!resizer || !body) {
        return;
    }
    let split = 50;
    const setSplit = (pct) => {
        split = Math.max(25, Math.min(75, Math.round(pct)));
        body.style.setProperty('--weblab-split', `${split}%`);
    };
    resizer.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        resizer.setPointerCapture(e.pointerId);
        const onMove = (ev) => {
            const rect = body.getBoundingClientRect();
            if (rect.width > 0) {
                setSplit(((ev.clientX - rect.left) / rect.width) * 100);
            }
        };
        const onUp = () => {
            resizer.removeEventListener('pointermove', onMove);
            resizer.removeEventListener('pointerup', onUp);
            resizer.removeEventListener('pointercancel', onUp);
        };
        resizer.addEventListener('pointermove', onMove);
        resizer.addEventListener('pointerup', onUp);
        resizer.addEventListener('pointercancel', onUp);
    });
    resizer.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 10 : 5;
        const deltas = {ArrowLeft: -step, ArrowRight: step};
        if (e.key in deltas) {
            e.preventDefault();
            setSplit(split + deltas[e.key]);
        } else if (e.key === 'Home' || e.key === 'End') {
            e.preventDefault();
            setSplit(e.key === 'Home' ? 25 : 75);
        }
    });
};

/**
 * Compute {from, to} character offsets for a 1-based line number in text.
 *
 * @param {string} text
 * @param {number} lineNumber
 * @returns {{from: number, to: number}|null}
 */
const lineRange = (text, lineNumber) => {
    const n = Number(lineNumber);
    if (!text || !Number.isFinite(n) || n < 1) {
        return null;
    }
    const lines = String(text).split('\n');
    if (n > lines.length) {
        return null;
    }
    let from = 0;
    for (let i = 0; i < n - 1; i++) {
        from += lines[i].length + 1;
    }
    const to = Math.min(text.length, from + Math.max(1, lines[n - 1].length));
    return {from, to};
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
 * @param {boolean} [options.manageMedia=false] the author adds, describes and removes the media files
 * @param {boolean} [options.manageApi=false] the author edits the fake REST API
 * @param {string[]} [options.allowedHosts] hosts allowed for images, media and frames (default: the filter setting)
 * @param {boolean} [options.manageModes=false] a site: the author sets who can change or see each file
 * @param {string[]|null} [options.allowedLibs] pack ids the site allows (default: the filter setting)
 * @returns {Promise<Object>} the widget: {getFiles(), getTabs() (the modes of the files), run(), destroy(), ready}
 */
export const mount = async(element, config, options = {}) => {
    const cfg = normalise(config);
    const resetFiles = options.startFiles ? normalise({files: options.startFiles}).files : cfg.files;
    const strings = await loadStrings();
    const uid = `weblab-${++idCounter}`;
    const site = isSite(cfg.files);
    const visible = site ? [] : FILES.filter((name) => cfg.tabs[name] !== 'hidden');
    const context = {
        uid,
        site,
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
        canimport: site && !options.readOnly,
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
    const hosts = cleanHosts(options.allowedHosts !== undefined ? options.allowedHosts : siteAllowedHosts);

    let timer = null;
    /** Tools that stay on over new runs of the page. */
    const toggles = {inspect: false, grid: false, element: false};
    const panel = elementPanel(root.querySelector('[data-region="element"]'));
    const requestPanel = simplePanel(root.querySelector('[data-region="request"]'), 'filter_weblab/request');
    const storagePanel = simplePanel(root.querySelector('[data-region="storage"]'), 'filter_weblab/storage');
    const networkPanel = simplePanel(root.querySelector('[data-region="network"]'), 'filter_weblab/network');
    /** Requests the page made to the fake REST API in this run. */
    let requests = [];
    /** Cookies and storage of the page; they go to the next run, so they survive a click on Run. */
    const emptyData = () => ({cookies: [], local: {}, session: {}});
    let stored = emptyData();
    let pane = null;
    const getFiles = () => pane.getFiles();

    /** The pages of a site visited in the preview, and the one shown. */
    const visited = [{page: HOME, hash: ''}];
    let at = 0;
    let followed = [];
    const current = () => {
        const entry = visited[at];
        return Object.prototype.hasOwnProperty.call(getFiles(), entry.page) ? entry : {page: HOME, hash: ''};
    };
    const showAddress = () => {
        if (!site) {
            return;
        }
        const {page, hash, search} = current();
        const query = search || '';
        root.querySelector('[data-region="address"]').textContent = hash ? `${page}${query}#${hash}` : `${page}${query}`;
        root.querySelector('[data-action="back"]').disabled = at === 0;
        root.querySelector('[data-action="forward"]').disabled = at === visited.length - 1;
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
        if (origin.endsWith('.css')) {
            const file = site ? origin : FILE_NAMES.css;
            return lineNumber ? fill(strings.el_line, {file, line: lineNumber}) : file;
        }
        return strings[`el_${origin}`];
    };

    /** The checked file keeps its problems underlined, following the edits, from Check HTML until Clear or Reset. */
    let underlined = null;
    /** File currently holding a JS syntax/runtime error mark. */
    let errorMarked = null;
    const clearErrorMark = () => {
        if (errorMarked !== null && pane.editor(errorMarked)) {
            pane.editor(errorMarked).mark([]);
        }
        errorMarked = null;
    };
    const markHtml = () => {
        const html = underlined === null ? undefined : getFiles()[underlined];
        const problems = html === undefined ? [] : checkHtml(html);
        const editor = underlined === null ? null : pane.editor(underlined);
        if (editor) {
            editor.mark(problems.map((problem) => problemRange(html, problem)));
        }
        return problems;
    };
    const underlineOff = () => {
        const name = underlined;
        underlined = null;
        if (name !== null && pane.editor(name)) {
            pane.editor(name).mark([]);
        }
        clearErrorMark();
    };

    const errorLine = (level, text, file, lineNumber) => {
        let target = file || (site ? null : 'js');
        if (!target && site && pane.active() && kindOf(pane.active()) === 'js') {
            target = pane.active();
        }
        const source = target ? getFiles()[target] : undefined;
        const editor = target ? pane.editor(target) : null;
        const range = source !== undefined && editor ? lineRange(source, lineNumber) : null;
        if (!range) {
            return line(level, text);
        }
        clearErrorMark();
        errorMarked = target;
        editor.mark([range]);
        const item = line(level, '');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'weblab-goto';
        button.textContent = text;
        button.addEventListener('click', () => {
            pane.show(target);
            editor.select(range.from, range.to);
        });
        item.appendChild(button);
        return item;
    };

    const formatActive = () => {
        if (options.readOnly) {
            return;
        }
        const name = pane.active();
        if (!name || cfg.tabs[name] === 'readonly') {
            return;
        }
        const editor = pane.editor(name);
        if (!editor) {
            return;
        }
        const kind = site ? kindOf(name) : name;
        const currentText = editor.getValue();
        const formatted = formatCode(currentText, kind);
        if (formatted !== currentText) {
            editor.setValue(formatted);
        }
    };

    const goTo = (name, problem) => {
        if (getFiles()[name] === undefined) {
            return;
        }
        pane.show(name);
        const editor = pane.editor(name);
        if (editor) {
            const {from, to} = problemRange(getFiles()[name], problem);
            editor.select(from, to);
        }
    };

    const htmlCheck = () => {
        underlineOff();
        // In a site: the HTML file being edited, or else the page in the preview.
        let name = 'html';
        if (site) {
            name = pane.active() && kindOf(pane.active()) === 'html' ? pane.active() : current().page;
            pane.show(name);
        }
        underlined = name;
        const problems = markHtml();
        const clickable = !!pane.editor(name);
        const summary = problems.length ? fill(strings.htmlcheck_count, problems.length) : strings.htmlcheck_none;
        line(problems.length ? 'warn' : 'info', site ? `${name}: ${summary}` : summary);
        problems.forEach((problem) => {
            const text = fill(strings[`html_${problem.rule}`], problem);
            const item = line('warn', clickable ? '' : text);
            if (clickable) {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'weblab-goto';
                button.textContent = text;
                button.addEventListener('click', () => goTo(name, problem));
                item.appendChild(button);
            }
        });
    };

    /**
     * Events about the files of the exercise.
     *
     * @param {Object} event
     */
    const fileEvent = (event) => {
        if (event.type === 'link') {
            follow(event.href);
        } else if (event.type === 'nofile') {
            line('warn', fill(strings.msg_nofile, event.href));
        } else if (event.type === 'external') {
            line('warn', fill(strings.msg_extfile, event.href));
        } else if (event.type === 'syntax') {
            errorLine('error', fill(event.file ? strings.msg_syntaxfile : strings.msg_syntax, event), event.file, event.line);
        } else if (event.type === 'toolarge') {
            line('error', event.file === null ? strings.msg_sitetoolarge :
                fill(strings.msg_toolarge, FILE_NAMES[event.file] || event.file));
        }
    };

    /**
     * An error while the page runs.
     *
     * @param {Object} event line is 0 when the error is not in the code of the student
     */
    const runtimeError = (event) => {
        if (event.line) {
            errorLine('error', fill(event.file ? strings.msg_errorfile : strings.msg_error,
                Object.assign({}, event, {file: FILE_NAMES[event.file] || event.file})), event.file, event.line);
        } else {
            line('error', event.message);
        }
    };

    const onEvent = (event) => {
        switch (event.type) {
            case 'console':
                line(event.level, event.text);
                break;
            case 'error':
                runtimeError(event);
                break;
            case 'loop':
                errorLine('warn', fill(strings.msg_loop, event.line), event.file, event.line);
                break;
            case 'hang':
                // The next frame may reuse the hung renderer process: offer a reload of the whole page.
                line('warn', strings.msg_hang);
                showNotice(strings.msg_hang);
                break;
            case 'navigation':
                line('warn', strings.msg_navigation);
                break;
            case 'blocked':
                line('warn', fill(strings.msg_blocked, event.url));
                break;
            case 'domlimit':
                line('error', fill(strings.msg_domlimit, event.count));
                break;
            case 'ready':
                Object.keys(toggles).filter((name) => toggles[name]).forEach((name) => sandbox.tool(name, {on: true}));
                break;
            case 'dialog':
                line('info', fill(strings.msg_dialog, {kind: event.kind, text: event.text}));
                if (event.first) {
                    line('warn', strings.msg_dialog_async);
                }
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
                if (!panelEvent(event)) {
                    fileEvent(event);
                }
                break;
        }
    };

    /**
     * What the page reports for the panels under the preview.
     *
     * @param {Object} event
     * @returns {boolean} the event was one of them
     */
    const panelEvent = (event) => {
        if (event.type === 'storage') {
            stored = {cookies: event.cookies, local: event.local, session: event.session};
            showStorage();
        } else if (event.type === 'request') {
            requestPanel.show(requestContext(event.request));
            if (site) {
                // A form goes to the page its action names (no action: the same page) with GET query or POST data.
                const isPost = event.request.method === 'POST';
                const post = isPost ? {body: event.request.body || '', fields: event.request.fields || []} : null;
                follow(event.request.action.replace(/[?#].*$/, '') || current().page,
                    isPost ? '' : event.request.query, post);
            }
        } else if (event.type === 'api') {
            requests = requests.concat(event.entry).slice(-API_LOG_MAX);
            showNetwork();
        } else {
            return false;
        }
        return true;
    };

    const showNetwork = () => {
        if (requests.length) {
            networkPanel.show({rows: requests.map((r) => Object.assign({}, r, {hasreqbody: r.reqbody !== '',
                hasresbody: r.resbody !== ''}))});
        } else {
            networkPanel.hide();
        }
    };

    const showStorage = () => {
        if (stored.cookies.length || Object.keys(stored.local).length || Object.keys(stored.session).length) {
            storagePanel.show(storageContext(stored, strings.storage_sessioncookie));
        } else {
            storagePanel.hide();
        }
    };

    const blobCache = new Map();
    const sandbox = new Sandbox(preview, {onEvent, title: strings.previewtitle});
    const run = async(keepConsole = false) => {
        clearTimeout(timer);
        if (!keepConsole) {
            output.textContent = '';
            clearErrorMark();
        }
        notice.hidden = true;
        requestPanel.hide();
        requests = [];
        showNetwork();
        packs.refused.forEach((id) => line('warn', fill(strings.msg_libunknown, id)));
        let libs = {};
        try {
            libs = await loadPacks(packs.allowed);
        } catch (e) {
            line('error', fill(strings.msg_libfailed, packs.allowed.map((id) => PACKS[id].name).join(', ')));
        }
        if (site) {
            showAddress();
            libs = Object.assign({}, libs, {site: Object.assign({linkmode: cfg.linkmode}, current())});
        }
        const shims = {ok: strings.dialog_ok, cancel: strings.dialog_cancel, seed: stored};
        const media = await resolveMediaBlobs(mediaBox.getMedia(), blobCache);
        libs = Object.assign({}, libs, {media, hosts, shims, api: apiBox.getApi()});
        await sandbox.run(getFiles(), libs);
    };
    const runSafely = (keepConsole = false) => {
        run(keepConsole).catch(Notification.exception);
    };

    /**
     * A link of the page was clicked. The address comes from the preview, so it is only looked up among the files.
     *
     * @param {string} href
     * @param {?string} [query] the query a form sent to the page (null: a link)
     * @param {?Object} [post] body and fields a POST form sent to the page (null: none)
     */
    const follow = (href, query = null, post = null) => {
        if (!site) {
            return;
        }
        const from = current();
        const target = findFile(getFiles(), from.page, href);
        if (target.external) {
            line('info', fill(strings.msg_external, href));
            return;
        }
        if (!target.found || kindOf(target.path) !== 'html') {
            line('warn', fill(strings.msg_nofile, href));
            return;
        }
        const now = Date.now();
        followed = followed.filter((time) => now - time < LINK_WINDOW_MS);
        if (followed.length >= LINK_LIMIT) {
            line('warn', strings.msg_linkloop);
            return;
        }
        followed.push(now);
        visited.splice(at + 1);
        if (query !== null || post !== null || target.path !== from.page || target.hash !== from.hash) {
            visited.push({page: target.path, hash: target.hash, search: query ? `?${query}` : '', post});
            at = visited.length - 1;
        }
        line('info', `→ ${target.path}${query ? '?' + query : ''}`);
        runSafely(true);
    };

    const changed = () => {
        showAddress();
        if (underlined !== null) {
            markHtml();
        }
        if (options.onChange) {
            options.onChange(getFiles());
        }
        if (autorun && autorun.checked) {
            clearTimeout(timer);
            timer = setTimeout(() => runSafely(), AUTORUN_MS);
        }
    };
    if (site) {
        pane = await sitePane(root.querySelector('[data-region="site"]'), {
            files: cfg.files,
            tabs: cfg.tabs,
            readOnly: options.readOnly,
            manageModes: options.manageModes,
            uid,
            strings,
            onChange: changed,
        });
    } else {
        pane = classicPane(root, cfg.files, changed);
    }

    const mediaBox = mediaPane(root.querySelector('[data-region="media"]'), {
        media: cfg.media, canChange: !!options.manageMedia, uid, strings, onChange: changed,
    });

    const apiBox = apiPane(root.querySelector('[data-region="api"]'), {
        api: cfg.api, canChange: !!options.manageApi, uid, strings, onChange: changed,
    });

    root.addEventListener('click', (e) => {
        const button = e.target.closest('button[data-action="clearnetwork"], button[data-action="closerequest"]');
        if (button && button.dataset.action === 'clearnetwork') {
            requests = [];
            showNetwork();
        } else if (button) {
            requestPanel.hide();
        }
    });

    const simpleActions = {
        run: () => runSafely(),
        htmlcheck: () => htmlCheck(),
        'export': () => downloadZip(getFiles()),
        importzip: () => root.querySelector('[data-region="zipfile"]').click(),
        a11y: () => sandbox.tool('a11y'),
        format: () => formatActive(),
        clear: () => {
            output.textContent = '';
            underlineOff();
        },
        reloadpage: () => window.location.reload(),
    };

    root.addEventListener('click', (e) => {
        const button = e.target.closest('button[data-action]');
        if (!button) {
            return;
        }
        const action = button.dataset.action;
        if (action in simpleActions) {
            simpleActions[action]();
        } else if (action === 'back' || action === 'forward') {
            at = Math.max(0, Math.min(visited.length - 1, at + (action === 'back' ? -1 : 1)));
            runSafely();
        } else if (action === 'reset' || action === 'clearstorage') {
            stored = emptyData();
            showStorage();
            if (action === 'clearstorage') {
                runSafely();
                return;
            }
            underlineOff();
            pane.setFiles(resetFiles, cfg.tabs);
            visited.splice(0, visited.length, {page: HOME, hash: ''});
            at = 0;
            if (options.onChange) {
                options.onChange(getFiles());
            }
            runSafely();
        } else if (action in toggles) {
            toggles[action] = !toggles[action];
            button.setAttribute('aria-pressed', toggles[action] ? 'true' : 'false');
            button.classList.toggle('active', toggles[action]);
            sandbox.tool(action, {on: toggles[action]});
            if (!toggles.element) {
                panel.hide();
            }
        } else if (action === 'move') {
            sandbox.tool('element', {on: true, move: button.dataset.move});
        }
    });
    const zipInput = root.querySelector('[data-region="zipfile"]');
    if (zipInput) {
        zipInput.addEventListener('change', async() => {
            const file = zipInput.files[0];
            zipInput.value = '';
            if (!file) {
                return;
            }
            const got = file.size > MAX_ZIP_BYTES ? {error: 'toolarge'} :
                await readSite(new Uint8Array(await file.arrayBuffer()), {media: !!options.manageMedia});
            if (got.error) {
                line('error', strings[`importzip_${got.error}`]);
                return;
            }
            stored = emptyData();
            showStorage();
            underlineOff();
            output.textContent = '';
            pane.setFiles(got.files, {});
            if (options.manageMedia && Object.keys(got.media).length) {
                await mediaBox.setMedia(Object.assign({}, mediaBox.getMedia(), got.media));
            }
            visited.splice(0, visited.length, {page: HOME, hash: ''});
            at = 0;
            line('info', fill(strings.importzip_done, Object.keys(got.files).length));
            if (got.skipped.length) {
                line('warn', fill(strings.importzip_skipped, got.skipped.join(', ')));
            }
            if (options.onChange) {
                options.onChange(getFiles());
            }
            runSafely(true);
        });
    }
    viewport.addEventListener('change', () => {
        preview.dataset.viewport = viewport.value;
    });
    root.addEventListener('keydown', (e) => {
        if (!(e.ctrlKey || e.metaKey)) {
            return;
        }
        if (e.key === 'Enter') {
            e.preventDefault();
            runSafely();
        } else if (e.shiftKey && e.key.toLowerCase() === 'f') {
            e.preventDefault();
            formatActive();
        }
    });
    bindDarkMode(root);
    bindResizer(root);
    const cleanupTools = bindToolsMenu(root);
    runSafely();
    return {
        root,
        getFiles,
        setFiles: (next) => {
            stored = emptyData();
            showStorage();
            underlineOff();
            pane.setFiles(next, cfg.tabs);
            visited.splice(0, visited.length, {page: HOME, hash: ''});
            at = 0;
            runSafely();
        },
        getMedia: () => mediaBox.getMedia(),
        getApi: () => apiBox.getApi(),
        getTabs: () => (site ? pane.getTabs() : Object.assign({}, cfg.tabs)),
        run: () => runSafely(),
        ready: pane.ready,
        destroy: () => {
            clearTimeout(timer);
            if (cleanupTools) {
                cleanupTools();
            }
            blobCache.forEach((blobUrl) => URL.revokeObjectURL(blobUrl));
            blobCache.clear();
            sandbox.destroy();
            pane.destroy();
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
 * Plain-text exercise statement before a WebLab embed.
 *
 * @param {HTMLElement} element
 * @returns {string}
 */
const taskOf = (element) => {
    const before = element.previousElementSibling;
    return before && /^(P|H[1-6]|DIV)$/.test(before.tagName) && !before.querySelector('[data-weblab]')
        ? before.textContent.trim().slice(0, 1500) : '';
};

/**
 * Format the current HTML, CSS and JS files as a single plain-text snapshot for Lab Tutor.
 *
 * @param {Object} files
 * @returns {string}
 */
const formatWork = (files) => Object.entries(files || {})
    .filter(([, content]) => typeof content === 'string' && content.trim() !== '')
    .map(([name, content]) => `/* ${name} */\n${content}`)
    .join('\n\n')
    .slice(0, 6000);

/**
 * Read console lines and visible notices from a mounted WebLab widget.
 *
 * @param {HTMLElement} root
 * @returns {string}
 */
const problemOf = (root) => {
    const parts = [];
    const notice = root.querySelector('[data-region="notice"]');
    if (notice && !notice.hidden) {
        const text = notice.querySelector('[data-region="notice-text"]')?.textContent?.trim();
        if (text) {
            parts.push(text);
        }
    }
    const lines = root.querySelector('[data-region="console-lines"]')?.textContent?.trim();
    if (lines) {
        parts.push(lines);
    }
    return parts.join('\n').slice(0, 1000);
};

/**
 * Mount the optional Lab Tutor character (local_labtutor) beside an editable WebLab exercise.
 *
 * @param {HTMLElement} element Embed host element
 * @param {Object} widget Mounted WebLab widget
 * @param {?Object} tutor Lab Tutor config from PHP, or null when off
 */
const addTutor = async(element, widget, tutor) => {
    if (!tutor || !widget || !widget.root) {
        return;
    }
    const task = taskOf(element);
    try {
        const {mount: mountTutor} = await import('local_labtutor/avatar');
        await mountTutor(widget.root, {
            contextid: tutor.contextid,
            kind: 'weblab',
            name: tutor.name,
            ai: tutor.ai,
            openquiz: tutor.openquiz || '',
            speech: Boolean(tutor.speech),
            speechlang: tutor.speechlang || '',
            lang: () => 'HTML/CSS/JavaScript',
            getTask: () => task,
            getWork: () => formatWork(widget.getFiles()),
            getProblem: () => problemOf(widget.root),
            getOutcome: () => {
                const notice = widget.root.querySelector('[data-region="notice"]');
                const hasNotice = Boolean(notice && !notice.hidden);
                const hasError = Boolean(widget.root.querySelector('[data-region="console-lines"] .weblab-line-error'));
                return hasError || hasNotice ? 'error' : '';
            },
        });
    } catch (e) {
        // Optional companion plugin: without local_labtutor the widget works as before.
    }
};

/**
 * Mount an exercise and give it the class view, the student's own copy and Follow the teacher.
 *
 * @param {HTMLElement} element
 * @param {Object} config the configuration to mount
 * @param {Object} work {contextid, share, view, broadcast, follow}
 * @param {?Object} tutor Lab Tutor config from PHP, or null when off
 * @returns {Promise<Object>} the widget
 */
const withWork = async(element, config, work, tutor) => {
    const listeners = [];
    let last = null;
    const widget = await mount(element, config, {onChange: () => {
        const now = JSON.stringify(widget.getFiles());
        if (now !== last) {
            last = now;
            listeners.forEach((callback) => callback());
        }
    }});
    addTutor(element, widget, tutor);
    if (!work.contextid || !(work.share || work.view || work.broadcast || work.follow)) {
        return widget;
    }
    await widget.ready;
    const state = () => JSON.stringify(widget.getFiles());
    last = state();
    attach({adapter: {
        root: widget.root,
        editable: true,
        original: last,
        getState: state,
        setState: (json) => {
            widget.setFiles(JSON.parse(json));
            last = state();
        },
        onChange: (callback) => listeners.push(callback),
        mount: (target, json) => {
            mount(target, Object.assign({}, config, {files: JSON.parse(json)}), {readOnly: true}).catch(Notification.exception);
        },
    }, work}).catch(() => null);
    return widget;
};

/**
 * Mount every embedded exercise on the page (elements with data-weblab and the configuration in data-config).
 *
 * @param {string[]|null} [allowedLibs] pack ids allowed by the filter settings (null or missing: all)
 * @param {Object} [work] the class view and follow the teacher: {contextid, share, view, broadcast, follow}
 * @param {string[]|null} [allowedHosts] hosts allowed for images, media and frames in the preview (the filter setting)
 * @param {?Object} [tutor] Lab Tutor config (local_labtutor), null when off
 */
export const init = (allowedLibs = null, work = {}, allowedHosts = null, tutor = null) => {
    if (Array.isArray(allowedHosts)) {
        siteAllowedHosts = allowedHosts;
    }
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
        localised(element.getAttribute('data-config'), config).then((ready) => withWork(element, ready, work, tutor))
            .catch(Notification.exception);
    });
};
