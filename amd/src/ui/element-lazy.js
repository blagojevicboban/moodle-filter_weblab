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
 * The panel of the element inspector (see engine/element).
 *
 * @module     filter_weblab/ui/element-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Templates from 'core/templates';
import Notification from 'core/notification';
import {ruleLine} from '../engine/element-lazy';

/** Names of the four sides in the template. */
const SIDES = ['top', 'right', 'bottom', 'left'];

/**
 * Template context of a report.
 *
 * @param {Object} report cleaned report of the inspector
 * @param {Object} files the files of the page, to find the line of a rule
 * @param {Function} source returns the label of the source of a rule: (origin, line)
 * @returns {Object}
 */
export const elementContext = (report, files, source) => {
    const sides = (values) => Object.fromEntries(SIDES.map((side, i) => [side, values[i]]));
    return {
        path: report.path,
        margin: sides(report.box.margin),
        border: sides(report.box.border),
        padding: sides(report.box.padding),
        width: report.box.content[0],
        height: report.box.content[1],
        computed: report.computed,
        rules: report.rules.map((rule) => ({
            selector: rule.selector,
            atrule: rule.atrule,
            source: source(rule.origin, rule.origin.endsWith('.css') ?
                ruleLine(files[rule.origin] ?? files.css, rule.selector, rule.nth) : 0),
            declarations: rule.declarations,
        })),
        hasrules: report.rules.length > 0,
    };
};

/**
 * The panel under the preview.
 *
 * @param {HTMLElement} region where the panel goes (hidden while the inspector is off)
 * @returns {{show: Function, hide: Function}}
 */
export const elementPanel = (region) => {
    let latest = 0;
    const hide = () => {
        latest++;
        region.hidden = true;
        region.replaceChildren();
    };
    const show = (context) => {
        const id = ++latest;
        const focused = region.contains(document.activeElement) ? document.activeElement.dataset.move : null;
        Templates.renderForPromise('filter_weblab/element', context).then(({html, js}) => {
            if (id === latest) {
                Templates.replaceNodeContents(region, html, js);
                region.hidden = false;
                if (focused) {
                    region.querySelector(`[data-move="${focused}"]`).focus();
                }
            }
            return id;
        }).catch(Notification.exception);
    };
    return {show, hide};
};
