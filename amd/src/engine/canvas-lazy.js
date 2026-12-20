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
 * Canvas helpers that run inside the preview page:
 *
 * - the coordinate grid: axes with ticks over every canvas, in canvas pixels with the y axis pointing down, and the
 *   coordinates under the mouse. It is drawn in a closed shadow root over the page, so the canvas itself is untouched.
 * - the call recorder of the canvas_calls check: counts the calls of the 2D context methods.
 *
 * The sources are ES5 because they are scripts of the page.
 *
 * @module     filter_weblab/engine/canvas-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * The distance between two grid lines in canvas pixels: about eight lines along the longer side.
 *
 * @param {number} size the longer side of the canvas
 * @returns {number}
 */
export const gridStep = (size) => {
    const steps = [10, 20, 25, 50, 100, 200, 250, 500];
    return steps.find((s) => size / s <= 12) || 1000;
};

/**
 * Source of the coordinate grid, to be placed inside the bridge closure (it uses the bridge's post()).
 *
 * @returns {string} JavaScript (ES5) that defines var canvasGrid = function(args)
 */
export const canvasGridSource = () => `
var canvasGrid = (function() {
    var host = null;
    var shadow = null;
    var layer = null;
    var cursor = null;
    var timer = null;
    var step = function(size) {
        var steps = [10, 20, 25, 50, 100, 200, 250, 500];
        for (var i = 0; i < steps.length; i++) {
            if (size / steps[i] <= 12) { return steps[i]; }
        }
        return 1000;
    };
    var px = function(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; };
    var area = function(el) {
        var r = el.getBoundingClientRect();
        var cs = getComputedStyle(el);
        var left = r.left + px(cs.borderLeftWidth) + px(cs.paddingLeft);
        var top = r.top + px(cs.borderTopWidth) + px(cs.paddingTop);
        var width = r.width - px(cs.borderLeftWidth) - px(cs.paddingLeft) - px(cs.borderRightWidth) - px(cs.paddingRight);
        var height = r.height - px(cs.borderTopWidth) - px(cs.paddingTop) - px(cs.borderBottomWidth) - px(cs.paddingBottom);
        return {left: left, top: top, width: width, height: height};
    };
    var add = function(parent, css, cls, text) {
        var el = document.createElement('div');
        el.className = cls;
        el.style.cssText = css;
        if (text !== undefined) { el.textContent = text; }
        parent.appendChild(el);
        return el;
    };
    var drawOne = function(canvas) {
        var a = area(canvas);
        if (a.width <= 0 || a.height <= 0 || !canvas.width || !canvas.height) { return; }
        var sx = a.width / canvas.width;
        var sy = a.height / canvas.height;
        var gap = step(Math.max(canvas.width, canvas.height));
        var box = add(layer, 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px;',
            'box');
        for (var x = 0; x <= canvas.width; x += gap) {
            add(box, 'left:' + (x * sx) + 'px;top:0;height:100%;', x ? 'v' : 'v axis');
            if (x) { add(box, 'left:' + (x * sx + 2) + 'px;top:0;', 'num', String(x)); }
        }
        for (var y = 0; y <= canvas.height; y += gap) {
            add(box, 'top:' + (y * sy) + 'px;left:0;width:100%;', y ? 'h' : 'h axis');
            if (y) { add(box, 'top:' + (y * sy) + 'px;left:2px;', 'num', String(y)); }
        }
        add(box, 'left:2px;bottom:0;', 'num name', '(0, 0) \\u2196   x \\u2192   y \\u2193');
        add(box, 'right:2px;bottom:0;', 'num name', canvas.width + ' \\u00d7 ' + canvas.height);
    };
    var canvases = function() {
        return Array.prototype.slice.call(document.getElementsByTagName('canvas'), 0, 10);
    };
    var draw = function() {
        if (!layer) { return; }
        while (layer.firstChild) { layer.removeChild(layer.firstChild); }
        canvases().forEach(drawOne);
    };
    var move = function(e) {
        if (!cursor) { return; }
        var el = e.target;
        if (!el || el.tagName !== 'CANVAS') { cursor.style.display = 'none'; return; }
        var a = area(el);
        var x = Math.round((e.clientX - a.left) * el.width / a.width);
        var y = Math.round((e.clientY - a.top) * el.height / a.height);
        cursor.textContent = 'x: ' + x + ', y: ' + y;
        cursor.style.display = 'block';
        cursor.style.left = Math.min(e.clientX + 12, window.innerWidth - 90) + 'px';
        cursor.style.top = (e.clientY + 14) + 'px';
    };
    return function(args) {
        var on = !!(args && args.on);
        if (!on) {
            if (host) { host.remove(); }
            host = null; shadow = null; layer = null; cursor = null;
            clearInterval(timer); timer = null;
            return;
        }
        if (!host) {
            host = document.createElement('weblab-grid');
            host.setAttribute('aria-hidden', 'true');
            host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483646;display:block;';
            shadow = host.attachShadow({mode: 'closed'});
            var style = document.createElement('style');
            style.textContent = 'div{position:absolute;box-sizing:border-box;pointer-events:none;}' +
                '.box{position:fixed;outline:1px solid #b91c1c;overflow:hidden;}' +
                '.v{width:0;border-left:1px dashed rgba(185,28,28,.45);}' +
                '.h{height:0;border-top:1px dashed rgba(185,28,28,.45);}' +
                '.v.axis{border-left:1px solid #b91c1c;}.h.axis{border-top:1px solid #b91c1c;}' +
                '.num{font:10px/12px sans-serif;color:#7f1d1d;background:rgba(255,255,255,.8);padding:0 2px;white-space:pre;}' +
                '.name{font-weight:bold;}' +
                '.cursor{position:fixed;display:none;font:12px/16px sans-serif;color:#fff;background:#111;padding:0 4px;' +
                'white-space:nowrap;}';
            shadow.appendChild(style);
            layer = document.createElement('div');
            layer.style.cssText = 'position:static;';
            shadow.appendChild(layer);
            cursor = add(shadow, '', 'cursor');
            document.documentElement.appendChild(host);
            timer = setInterval(draw, 500);
            window.addEventListener('scroll', draw, true);
            window.addEventListener('resize', draw);
            document.addEventListener('mousemove', move, true);
        }
        draw();
        post('canvas', {count: canvases().length});
    };
})();
`;

/**
 * Source of the call recorder: runs in the page before the libraries and the student code, only on the hidden pages
 * that measure a canvas_calls check. window.__weblabCanvas(method) is the number of calls of that method so far.
 *
 * @returns {string} JavaScript (ES5)
 */
export const canvasRecorderSource = () => `(function() {
'use strict';
var calls = Object.create(null);
var proto = window.CanvasRenderingContext2D && window.CanvasRenderingContext2D.prototype;
if (proto) {
    Object.getOwnPropertyNames(proto).forEach(function(name) {
        var descriptor = Object.getOwnPropertyDescriptor(proto, name);
        if (name === 'constructor' || !descriptor || typeof descriptor.value !== 'function') { return; }
        var original = descriptor.value;
        proto[name] = function() {
            calls[name] = (calls[name] || 0) + 1;
            return original.apply(this, arguments);
        };
    });
}
Object.defineProperty(window, '__weblabCanvas', {value: function(name) { return calls[name] || 0; }});
if (document.currentScript) { document.currentScript.remove(); }
})();`;
