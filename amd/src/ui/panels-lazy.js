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
 * The panels under the preview that show what the page sends and stores: the request of a form and the cookies.
 *
 * @module     filter_weblab/ui/panels-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Templates from 'core/templates';
import Notification from 'core/notification';

/**
 * Template context of a request.
 *
 * @param {Object} request cleaned request (see engine/shims)
 * @returns {Object}
 */
export const requestContext = (request) => ({
    method: request.method,
    enctype: request.enctype,
    url: request.url,
    hasbody: request.body !== '',
    body: request.body,
    hasfields: request.fields.length > 0,
    fields: request.fields.map(([name, value]) => ({name, value})),
});

/**
 * Template context of the stored data.
 *
 * @param {Object} data cleaned data: {cookies, local, session}
 * @param {string} sessionText what to show as the end of a cookie of the session
 * @returns {Object}
 */
export const storageContext = (data, sessionText) => {
    const rows = (map) => Object.keys(map).map((key) => ({key, value: map[key]}));
    return {
        hascookies: data.cookies.length > 0,
        cookies: data.cookies.map((cookie) => Object.assign({}, cookie, {
            expires: cookie.expires ? new Date(cookie.expires).toLocaleString() : sessionText,
        })),
        haslocal: Object.keys(data.local).length > 0,
        local: rows(data.local),
        hassession: Object.keys(data.session).length > 0,
        session: rows(data.session),
    };
};

/**
 * A panel that is shown when it has something to show.
 *
 * @param {HTMLElement} region where the panel goes
 * @param {string} template name of the template
 * @returns {{show: Function, hide: Function}}
 */
export const panel = (region, template) => {
    let latest = 0;
    const hide = () => {
        latest++;
        region.hidden = true;
        region.replaceChildren();
    };
    const show = (context) => {
        const id = ++latest;
        Templates.renderForPromise(template, context).then(({html, js}) => {
            if (id === latest) {
                Templates.replaceNodeContents(region, html, js);
                region.hidden = false;
            }
            return id;
        }).catch(Notification.exception);
    };
    return {show, hide};
};
