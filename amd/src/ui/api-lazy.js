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
 * The list of the endpoints of the fake REST API, and for the author the JSON to edit it.
 *
 * @module     filter_weblab/ui/api-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Templates from 'core/templates';
import {normaliseApi, apiEndpoints} from '../engine/api-lazy';

/**
 * Show the API of an exercise.
 *
 * @param {HTMLElement} host replaced by the list
 * @param {Object} options
 * @param {Object|undefined} options.api normalised api of the exercise
 * @param {boolean} options.canChange the author edits the API
 * @param {string} options.uid id prefix of the widget
 * @param {Object} options.strings strings of the widget (apiinvalid)
 * @param {Function} options.onChange called after every valid change
 * @returns {{getApi: Function, setApi: Function}}
 */
export const apiPane = (host, options) => {
    let api = normaliseApi(options.api);
    let rendered = false;

    const render = async() => {
        host.hidden = !api && !options.canChange;
        if (host.hidden) {
            return;
        }
        const keep = host.querySelector('[data-api-json]');
        let text = api ? JSON.stringify(api, null, 2) : '';
        if (keep && rendered) {
            text = keep.value;
        }
        const context = {
            uid: options.uid,
            canchange: options.canChange,
            hasapi: !!api,
            endpoints: api ? apiEndpoints(api).map((e) => Object.assign(e, {hasrules: e.rules !== ''})) : [],
            hasusers: !!api && api.auth.users.length > 0,
            users: api ? api.auth.users : [],
            json: text,
        };
        const {html, js} = await Templates.renderForPromise('filter_weblab/api', context);
        const open = host.querySelector('details') ? host.querySelector('details').open : null;
        Templates.replaceNodeContents(host, html, js);
        rendered = true;
        if (open !== null) {
            host.querySelector('details').open = open;
        }
    };

    host.addEventListener('input', (e) => {
        const area = e.target.closest('[data-api-json]');
        if (!area) {
            return;
        }
        const message = host.querySelector('[data-region="apierror"]');
        const text = area.value.trim();
        if (text === '') {
            api = null;
            message.textContent = '';
            options.onChange();
            return;
        }
        let next = null;
        try {
            next = normaliseApi(JSON.parse(text));
        } catch (err) {
            next = null;
        }
        if (!next) {
            message.textContent = options.strings.apiinvalid;
            return;
        }
        message.textContent = '';
        api = next;
        options.onChange();
    });
    // The list is only redrawn when the field is left, so typing is not interrupted.
    host.addEventListener('focusout', (e) => {
        if (e.target.closest('[data-api-json]') && !host.querySelector('[data-region="apierror"]').textContent) {
            render();
        }
    });
    render();
    return {
        getApi: () => (api ? JSON.parse(JSON.stringify(api)) : null),
        setApi: (next) => {
            api = normaliseApi(next);
            rendered = false;
            return render();
        },
    };
};
