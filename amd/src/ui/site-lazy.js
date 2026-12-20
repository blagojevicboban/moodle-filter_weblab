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
 * The files of a site in the WebLab widget: the list of files, tabs of the open ones, new, rename and delete.
 *
 * @module     filter_weblab/ui/site-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Templates from 'core/templates';
import {createEditor} from './editor-lazy';
import {TAB_MODES} from '../config';
import {HOME, MAX_SITE_FILES, validPath, kindOf, sortPaths} from '../engine/site';

/** Files opened in a tab from the start. */
const OPEN_FIRST = 3;

const element = (tag, attributes = {}, text = '') => {
    const node = document.createElement(tag);
    Object.keys(attributes).forEach((name) => node.setAttribute(name, attributes[name]));
    node.textContent = text;
    return node;
};

/**
 * Show the files of a site.
 *
 * @param {HTMLElement} host replaced by the list, the tabs and the editors
 * @param {Object} options
 * @param {Object} options.files the site
 * @param {Object} options.tabs mode of each path: editable, readonly or hidden
 * @param {boolean} [options.readOnly] nothing can be changed
 * @param {boolean} [options.manageModes] the author sets the mode of each file; every file can be edited
 * @param {string} options.uid id prefix of the widget
 * @param {Object} options.strings strings of the widget
 * @param {Function} options.onChange called after every change of the files
 * @returns {Promise<Object>} {getFiles, getTabs, setFiles, show, active, editor, ready, destroy}
 */
export const sitePane = async(host, options) => {
    const strings = options.strings;
    const {html, js} = await Templates.renderForPromise('filter_weblab/site', {
        uid: options.uid,
        managemodes: !!options.manageModes,
        canchange: !options.readOnly,
    });
    Templates.replaceNodeContents(host, html, js);
    const find = (region) => host.querySelector(`[data-region="${region}"]`);
    const list = find('filelist');
    const tablist = find('tabs');
    const panels = find('panels');
    const form = find('fileform');
    const input = find('filename');
    const question = find('question');
    const error = find('fileerror');
    const modes = find('filemode');

    let files = {};
    let tabs = {};
    let open = [];
    let active = null;
    /** What the form is asking about: 'new', 'rename' or 'delete'. */
    let asking = null;
    const editors = {};
    const ready = [];

    const modeOf = (path) => (TAB_MODES.includes(tabs[path]) ? tabs[path] : 'editable');
    const visible = () => sortPaths(Object.keys(files)).filter((p) => options.manageModes || modeOf(p) !== 'hidden');
    const locked = (path) => options.readOnly || (!options.manageModes && modeOf(path) === 'readonly');
    const changed = () => options.onChange();

    const drop = (path) => {
        const entry = editors[path];
        if (entry) {
            entry.editor.destroy();
            entry.panel.remove();
            delete editors[path];
        }
    };

    const create = (path) => {
        if (editors[path]) {
            return;
        }
        const number = ready.length;
        const panel = element('div', {'class': 'weblab-file', role: 'tabpanel', id: `${options.uid}-sitepanel-${number}`});
        const area = element('textarea', {'class': 'form-control weblab-code', rows: '14', 'aria-label': path,
            spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'data-path': path});
        area.value = files[path];
        area.readOnly = locked(path);
        panel.appendChild(area);
        panels.appendChild(panel);
        const editor = createEditor(area, {language: kindOf(path), label: path, onChange: () => {
            files[path] = editor.getValue();
            changed();
        }});
        ready.push(editor.ready);
        editors[path] = {editor, panel};
    };

    const render = () => {
        const shown = visible();
        open = open.filter((p) => shown.includes(p));
        if (!shown.includes(active)) {
            active = open[0] || shown[0] || null;
        }
        if (active && !open.includes(active)) {
            open.push(active);
        }
        list.replaceChildren(...shown.map((p) => element('option', {value: p}, p)));
        list.value = active || '';
        const focused = tablist.contains(document.activeElement);
        tablist.replaceChildren(...open.map((p) => {
            const tab = element('button', {type: 'button', 'class': 'weblab-tab', role: 'tab', 'data-path': p,
                'aria-selected': p === active ? 'true' : 'false'}, p);
            tab.tabIndex = p === active ? 0 : -1;
            if (locked(p) && !options.readOnly) {
                tab.appendChild(element('span', {'class': 'weblab-lock'}, ` (${strings.readonly})`));
            }
            return tab;
        }));
        if (focused && tablist.querySelector('[aria-selected="true"]')) {
            tablist.querySelector('[aria-selected="true"]').focus();
        }
        if (active) {
            create(active);
        }
        Object.keys(editors).forEach((p) => {
            editors[p].panel.hidden = p !== active;
        });
        const disable = (action, off) => {
            const button = host.querySelector(`[data-file-action="${action}"]`);
            if (button) {
                button.disabled = off;
            }
        };
        const fixed = !active || active === HOME || locked(active);
        disable('new', Object.keys(files).length >= MAX_SITE_FILES);
        disable('rename', fixed);
        disable('delete', fixed);
        disable('close', open.length < 2);
        if (modes && active) {
            modes.value = modeOf(active);
            // Without its first page a site shows students nothing to start from.
            modes.querySelector('option[value="hidden"]').disabled = active === HOME;
        }
    };

    const show = (path) => {
        if (visible().includes(path)) {
            active = path;
            render();
        }
    };

    const closeForm = () => {
        asking = null;
        form.hidden = true;
        error.textContent = '';
    };

    const ask = (action) => {
        asking = action;
        error.textContent = '';
        form.hidden = false;
        input.hidden = action === 'delete';
        input.value = action === 'rename' ? active : '';
        question.textContent = action === 'delete' ? strings.confirmdelete.replace('{$a}', active) : strings.filename;
        (action === 'delete' ? form.querySelector('[data-file-action="confirm"]') : input).focus();
    };

    const confirm = () => {
        if (asking === 'delete') {
            delete files[active];
            delete tabs[active];
            drop(active);
        } else {
            const path = input.value.trim();
            let problem = '';
            if (asking === 'rename' && path === active) {
                closeForm();
                return;
            }
            if (!validPath(path)) {
                problem = strings.badfilename;
            } else if (Object.keys(files).some((p) => p.toLowerCase() === path.toLowerCase() &&
                    !(asking === 'rename' && p === active))) {
                problem = strings.fileexists;
            }
            if (problem) {
                error.textContent = problem;
                input.focus();
                return;
            }
            if (asking === 'rename') {
                files[path] = files[active];
                tabs[path] = modeOf(active);
                delete files[active];
                delete tabs[active];
                open = open.map((p) => (p === active ? path : p));
                drop(active);
            } else {
                files[path] = '';
                tabs[path] = 'editable';
            }
            active = path;
        }
        closeForm();
        render();
        changed();
    };

    const setFiles = (next, nextTabs) => {
        Object.keys(editors).forEach(drop);
        files = Object.assign({}, next);
        tabs = Object.assign({}, nextTabs);
        open = visible().slice(0, OPEN_FIRST);
        active = open[0] || null;
        closeForm();
        render();
    };

    host.addEventListener('click', (e) => {
        const tab = e.target.closest('[role="tab"][data-path]');
        if (tab) {
            show(tab.dataset.path);
            return;
        }
        const button = e.target.closest('button[data-file-action]');
        if (!button) {
            return;
        }
        const action = button.dataset.fileAction;
        if (action === 'confirm') {
            confirm();
        } else if (action === 'cancel') {
            closeForm();
        } else if (action === 'close') {
            const at = open.indexOf(active);
            open.splice(at, 1);
            active = open[Math.max(0, at - 1)];
            closeForm();
            render();
        } else {
            ask(action);
        }
    });
    tablist.addEventListener('keydown', (e) => {
        const at = open.indexOf(active);
        const moves = {ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: open.length - 1};
        if (e.key in moves) {
            e.preventDefault();
            show(open[(moves[e.key] + open.length) % open.length]);
            tablist.querySelector('[aria-selected="true"]').focus();
        }
    });
    list.addEventListener('change', () => {
        closeForm();
        show(list.value);
    });
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            // The widget may stand inside the form of a question.
            e.preventDefault();
            confirm();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            closeForm();
        }
    });
    if (modes) {
        modes.addEventListener('change', () => {
            tabs[active] = modes.value;
            changed();
        });
    }

    setFiles(options.files, options.tabs);
    return {
        getFiles: () => Object.assign({}, files),
        getTabs: () => Object.fromEntries(Object.keys(files).map((p) => [p, modeOf(p)])),
        setFiles,
        show,
        active: () => active,
        editor: (path) => (editors[path] ? editors[path].editor : null),
        ready: Promise.all(ready),
        destroy: () => Object.keys(editors).forEach(drop),
    };
};
