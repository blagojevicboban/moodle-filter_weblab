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
 * Tools that run inside the preview page, started by the widget through the bridge (a message with the token):
 *
 * - inspect: draws the grid tracks and the flex items of every grid and flex container over the page. The drawing is
 *   in a closed shadow root of one host element on the html element, so the student code does not see its parts.
 * - a11y: checks the live page (after the student JS ran) for missing alt texts, labels and names, skipped heading
 *   levels, tables without headers and text with too little contrast, and reports the problems.
 * - grid: the coordinate grid over every canvas (see engine/canvas).
 * - element: the element inspector (see engine/element).
 *
 * The source is ES5 because it is part of the bridge script of the page.
 *
 * @module     filter_weblab/engine/tools-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {canvasGridSource} from './canvas-lazy';
import {elementSource} from './element-lazy';

/** Rules of the accessibility check, in the order of the report. */
export const A11Y_RULES = ['img_alt', 'input_label', 'button_name', 'link_name', 'heading_order', 'table_headers', 'contrast'];

/** At most this many problems are reported. */
export const A11Y_MAX = 50;

/**
 * Contrast ratio of two colours given as [r, g, b] (0-255), as defined by WCAG 2.
 *
 * @param {number[]} a
 * @param {number[]} b
 * @returns {number}
 */
export const contrastRatio = (a, b) => {
    const lum = (c) => {
        const v = c.map((x) => {
            const s = x / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    };
    const la = lum(a);
    const lb = lum(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

/**
 * Source of the tools, to be placed inside the bridge closure (it uses the bridge's post()).
 *
 * @returns {string} JavaScript (ES5) that defines var tools = {inspect(args), a11y(), grid(args), element(args)}
 */
export const toolsSource = () => `
${canvasGridSource()}
${elementSource()}
var tools = (function() {
    var host = null;
    var shadow = null;
    var timer = null;
    var path = function(el) {
        var text = el.tagName.toLowerCase();
        if (el.id) { return text + '#' + el.id; }
        var cls = typeof el.className === 'string' ? el.className.trim().split(/\\s+/).filter(Boolean).slice(0, 2) : [];
        if (cls.length) { text += '.' + cls.join('.'); }
        var parent = el.parentElement;
        if (parent && parent !== document.body && parent !== document.documentElement) {
            var same = Array.prototype.filter.call(parent.children, function(c) { return c.tagName === el.tagName; });
            if (same.length > 1) { text += ':nth-of-type(' + (same.indexOf(el) + 1) + ')'; }
            return path(parent) + ' > ' + text;
        }
        return text;
    };
    var px = function(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; };
    var tracks = function(value) {
        return String(value).replace(/\\[[^\\]]*\\]/g, ' ').trim().split(/\\s+/).map(px).filter(function(n) { return n > 0; });
    };
    var add = function(css, cls, text) {
        var el = document.createElement('div');
        el.className = cls;
        el.style.cssText = css;
        if (text) { el.textContent = text; }
        shadow.appendChild(el);
    };
    var rect = function(r) {
        return 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;';
    };
    var draw = function() {
        if (!shadow) { return; }
        while (shadow.lastChild && shadow.lastChild.tagName !== 'STYLE') { shadow.removeChild(shadow.lastChild); }
        var all = document.body ? document.body.getElementsByTagName('*') : [];
        var shown = 0;
        for (var i = 0; i < all.length && shown < 100; i++) {
            var el = all[i];
            var cs = getComputedStyle(el);
            var grid = cs.display === 'grid' || cs.display === 'inline-grid';
            var flex = cs.display === 'flex' || cs.display === 'inline-flex';
            if (!grid && !flex) { continue; }
            var r = el.getBoundingClientRect();
            if (!r.width && !r.height) { continue; }
            shown++;
            var kind = grid ? 'grid' : 'flex';
            var left = r.left + px(cs.borderLeftWidth) + px(cs.paddingLeft);
            var top = r.top + px(cs.borderTopWidth) + px(cs.paddingTop);
            var label = kind;
            add(rect(r), 'box ' + kind);
            if (grid) {
                var cols = tracks(cs.gridTemplateColumns);
                var rows = tracks(cs.gridTemplateRows);
                var cgap = px(cs.columnGap);
                var rgap = px(cs.rowGap);
                var x = left;
                cols.forEach(function(w, k) {
                    add('left:' + x + 'px;top:' + top + 'px;width:' + w + 'px;height:' +
                        Math.max(0, r.bottom - px(cs.borderBottomWidth) - px(cs.paddingBottom) - top) + 'px;', 'track');
                    x += w + (k < cols.length - 1 ? cgap : 0);
                });
                var y = top;
                rows.forEach(function(h, k) {
                    add('left:' + left + 'px;top:' + y + 'px;width:' + Math.max(0, x - left) + 'px;height:' + h + 'px;', 'row');
                    y += h + (k < rows.length - 1 ? rgap : 0);
                });
                label += ' ' + cols.length + ' \\u00d7 ' + rows.length;
            } else {
                Array.prototype.forEach.call(el.children, function(child) {
                    var c = child.getBoundingClientRect();
                    if (c.width || c.height) { add(rect(c), 'item'); }
                });
                label += ' ' + cs.flexDirection + (cs.flexWrap === 'wrap' ? ' wrap' : '');
            }
            add('left:' + r.left + 'px;top:' + Math.max(0, r.top - 16) + 'px;', 'tag ' + kind, label);
        }
    };
    var inspect = function(args) {
        var on = !!(args && args.on);
        if (!on) {
            if (host) { host.remove(); }
            host = null; shadow = null;
            clearInterval(timer); timer = null;
            return;
        }
        if (host) { draw(); return; }
        host = document.createElement('weblab-inspector');
        host.setAttribute('aria-hidden', 'true');
        host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647;display:block;';
        shadow = host.attachShadow({mode: 'closed'});
        var style = document.createElement('style');
        style.textContent = 'div{position:fixed;box-sizing:border-box;pointer-events:none;}' +
            '.box.grid{outline:2px solid #a21caf;}.box.flex{outline:2px solid #1d4ed8;}' +
            '.track{border-left:1px dashed #a21caf;border-right:1px dashed #a21caf;background:rgba(162,28,175,.08);}' +
            '.row{border-top:1px dashed #a21caf;border-bottom:1px dashed #a21caf;}' +
            '.item{outline:1px dashed #1d4ed8;background:rgba(29,78,216,.08);}' +
            '.tag{font:11px/16px sans-serif;color:#fff;padding:0 4px;white-space:nowrap;}' +
            '.tag.grid{background:#a21caf;}.tag.flex{background:#1d4ed8;}';
        shadow.appendChild(style);
        document.documentElement.appendChild(host);
        draw();
        timer = setInterval(draw, 500);
        window.addEventListener('scroll', draw, true);
        window.addEventListener('resize', draw);
    };
    // Colours such as oklch() and color-mix() stay as written in the computed style: a canvas turns them into RGB.
    var pen = null;
    var drawnColor = function(value) {
        try {
            if (!pen) {
                var canvas = document.createElement('canvas');
                canvas.width = 1;
                canvas.height = 1;
                pen = canvas.getContext('2d', {willReadFrequently: true});
            }
            // A value the canvas does not know leaves the old fillStyle: then the two results differ.
            pen.fillStyle = '#000';
            pen.fillStyle = value;
            var first = pen.fillStyle;
            pen.fillStyle = '#fff';
            pen.fillStyle = value;
            if (pen.fillStyle !== first) { return null; }
            pen.clearRect(0, 0, 1, 1);
            pen.fillRect(0, 0, 1, 1);
            var d = pen.getImageData(0, 0, 1, 1).data;
            return {rgb: [d[0], d[1], d[2]], alpha: d[3] / 255};
        } catch (e) {
            return null;
        }
    };
    var parseColor = function(value) {
        var m = /^rgba?\\(([^)]+)\\)/.exec(value || '');
        if (!m) { return value ? drawnColor(value) : null; }
        var p = m[1].split(/[\\s,\\/]+/).filter(Boolean).map(parseFloat);
        return {rgb: [p[0], p[1], p[2]], alpha: p.length > 3 ? p[3] : 1};
    };
    var background = function(el) {
        for (var node = el; node && node.nodeType === 1; node = node.parentElement) {
            var cs = getComputedStyle(node);
            if (cs.backgroundImage && cs.backgroundImage !== 'none') { return null; }
            var c = parseColor(cs.backgroundColor);
            // An unknown or a translucent background: the contrast cannot be told.
            if (!c) { return null; }
            if (c.alpha >= 0.99) { return c.rgb; }
            if (c.alpha > 0) { return null; }
        }
        return [255, 255, 255];
    };
    // The same formula as contrastRatio() of this module (a test compares them).
    var ratio = function(a, b) {
        var lum = function(c) {
            var v = c.map(function(x) {
                var s = x / 255;
                return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
        };
        var la = lum(a);
        var lb = lum(b);
        return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
    };
    var visibleText = function(el) {
        for (var i = 0; i < el.childNodes.length; i++) {
            var n = el.childNodes[i];
            if (n.nodeType === 3 && n.nodeValue.trim() !== '') { return true; }
        }
        return false;
    };
    var named = function(el) {
        if ((el.getAttribute('aria-label') || '').trim() || (el.getAttribute('title') || '').trim()) { return true; }
        var by = el.getAttribute('aria-labelledby');
        if (by && document.getElementById(by)) { return true; }
        if ((el.textContent || '').trim()) { return true; }
        return Array.prototype.some.call(el.querySelectorAll('img[alt]'), function(i) { return i.alt.trim() !== ''; });
    };
    var a11y = function() {
        var issues = [];
        var report = function(rule, el, extra) {
            if (issues.length < ${A11Y_MAX}) { issues.push({rule: rule, element: path(el), extra: extra || null}); }
        };
        var q = function(sel) { return Array.prototype.slice.call(document.body ? document.body.querySelectorAll(sel) : []); };
        q('img').forEach(function(el) { if (!el.hasAttribute('alt')) { report('img_alt', el); } });
        q('input, select, textarea').forEach(function(el) {
            var type = (el.getAttribute('type') || '').toLowerCase();
            if (['hidden', 'submit', 'button', 'reset', 'image'].indexOf(type) >= 0) { return; }
            var labelled = (el.id && document.querySelector('label[for="' + el.id.replace(/"/g, '\\\\"') + '"]')) ||
                el.closest('label') || (el.getAttribute('aria-label') || '').trim() ||
                (el.getAttribute('aria-labelledby') && document.getElementById(el.getAttribute('aria-labelledby'))) ||
                (el.getAttribute('title') || '').trim();
            if (!labelled) { report('input_label', el); }
        });
        q('button').forEach(function(el) { if (!named(el)) { report('button_name', el); } });
        q('a[href]').forEach(function(el) { if (!named(el)) { report('link_name', el); } });
        var last = 0;
        q('h1, h2, h3, h4, h5, h6').forEach(function(el) {
            var level = Number(el.tagName.charAt(1));
            if (last && level > last + 1) { report('heading_order', el, {from: last, to: level}); }
            last = level;
        });
        q('table').forEach(function(el) { if (!el.querySelector('th')) { report('table_headers', el); } });
        var checked = 0;
        q('*').forEach(function(el) {
            if (checked >= 400 || !visibleText(el)) { return; }
            var cs = getComputedStyle(el);
            if (cs.visibility === 'hidden' || cs.display === 'none') { return; }
            checked++;
            var fg = parseColor(cs.color);
            var bg = background(el);
            if (!fg || !bg || fg.alpha < 0.99) { return; }
            var size = px(cs.fontSize);
            var large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700);
            var min = large ? 3 : 4.5;
            var value = ratio(fg.rgb, bg);
            if (value < min) { report('contrast', el, {ratio: Math.round(value * 100) / 100, min: min}); }
        });
        post('a11y', {issues: issues});
    };
    return {inspect: inspect, a11y: a11y, grid: canvasGrid, element: elementTool(path)};
})();
`;
