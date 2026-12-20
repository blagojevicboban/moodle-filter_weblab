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
 * Wavy underlines in a CodeMirror editor, painted with the CSS Custom Highlight API: the bundle does not export the
 * lint extension, and highlights leave the document of the editor alone. Browsers without the API show nothing.
 *
 * @module     filter_weblab/ui/marks-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** Name of the highlight in styles.css; all widgets of a page share it. */
const NAME = 'weblab-html';

const shared = () => {
    if (!window.CSS || !window.CSS.highlights || !window.Highlight) {
        return null;
    }
    if (!window.CSS.highlights.has(NAME)) {
        window.CSS.highlights.set(NAME, new window.Highlight());
    }
    return window.CSS.highlights.get(NAME);
};

/**
 * Underlines of one editor.
 *
 * @param {Object} view the CodeMirror EditorView
 * @returns {{set: Function, destroy: Function}} set() takes a list of {from, to} offsets of the document
 */
export const marker = (view) => {
    let ranges = [];
    let painted = [];
    let frame = 0;
    const paint = () => {
        frame = 0;
        const highlight = shared();
        if (!highlight) {
            return;
        }
        painted.forEach((range) => highlight.delete(range));
        painted = [];
        const length = view.state.doc.length;
        ranges.forEach(({from, to}) => {
            // CodeMirror draws only the lines near the visible ones.
            view.visibleRanges.forEach((visible) => {
                const a = Math.max(from, visible.from);
                const b = Math.min(to, visible.to, length);
                if (a >= b) {
                    return;
                }
                const start = view.domAtPos(a);
                const end = view.domAtPos(b);
                const range = document.createRange();
                range.setStart(start.node, start.offset);
                range.setEnd(end.node, end.offset);
                highlight.add(range);
                painted.push(range);
            });
        });
    };
    const later = () => {
        if (!frame) {
            frame = window.requestAnimationFrame(paint);
        }
    };
    // Typing and scrolling both replace the drawn lines.
    const observer = new MutationObserver(later);
    observer.observe(view.contentDOM, {childList: true, subtree: true, characterData: true});
    return {
        set: (list) => {
            ranges = list;
            later();
        },
        destroy: () => {
            observer.disconnect();
            window.cancelAnimationFrame(frame);
            ranges = [];
            paint();
        },
    };
};
