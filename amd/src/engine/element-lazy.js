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
 * The element inspector, like the F12 tools of a browser: pick an element of the preview and see its box model, some
 * computed values and the CSS rules that apply to it, strongest first, with the declarations that lost marked.
 *
 * elementSource() runs inside the preview page (ES5, part of the bridge). Its report comes from a page the student
 * controls, so cleanElement() reduces it to plain values before it is shown.
 *
 * @module     filter_weblab/engine/element-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {validPath, kindOf} from './site';

/** Where a rule can come from; in a site also the path of one of its style sheets. */
export const ORIGINS = ['attribute', 'style.css', 'page', 'library'];

/** At most this many rules and declarations per rule are shown. */
export const MAX_RULES = 40;
export const MAX_DECLARATIONS = 60;

/**
 * A selector written the same way, however the author spaced it.
 *
 * @param {string} selector
 * @returns {string}
 */
const squashSelector = (selector) => String(selector).replace(/\s+/g, ' ').replace(/ ?([>+~,]) ?/g, '$1')
    .replace(/'/g, '"').trim();

/**
 * The line of a rule in the CSS as written.
 *
 * @param {string} css the source
 * @param {string} selector selector as the browser writes it
 * @param {number} nth which of the rules with this selector (0 is the first)
 * @returns {number} line number from 1, or 0 when it is not found
 */
export const ruleLine = (css, selector, nth) => {
    // Blank out comments and strings, keeping every line break, so braces inside them are not counted.
    const source = String(css);
    const blank = source.replace(/\/\*[\s\S]*?(\*\/|$)|"(\\.|[^"\\\n])*"|'(\\.|[^'\\\n])*'/g,
        (m) => m.replace(/[^\n]/g, ' '));
    const wanted = squashSelector(selector);
    let seen = 0;
    let start = 0;
    for (let i = 0; i < blank.length; i++) {
        const c = blank[i];
        if (c === '{') {
            let from = start;
            while (from < i && /\s/.test(blank[from])) {
                from++;
            }
            const text = source.slice(from, i).replace(/\/\*[\s\S]*?\*\//g, ' ');
            if (squashSelector(text) === wanted) {
                if (seen === nth) {
                    return source.slice(0, from).split('\n').length;
                }
                seen++;
            }
        }
        if (c === '{' || c === '}' || c === ';') {
            start = i + 1;
        }
    }
    return 0;
};

/**
 * Plain text of a value from the page.
 *
 * @param {*} value
 * @param {number} [max]
 * @returns {string}
 */
const text = (value, max = 200) => String(value ?? '').slice(0, max);

/**
 * Four numbers (top, right, bottom, left).
 *
 * @param {*} value
 * @returns {number[]}
 */
const sides = (value) => [0, 1, 2, 3].map((i) => Math.round((Number(value && value[i]) || 0) * 100) / 100);

/**
 * The report of the inspector reduced to known fields and plain values (the page is not trusted).
 *
 * @param {*} data
 * @returns {Object|null}
 */
export const cleanElement = (data) => {
    if (!data || typeof data !== 'object' || typeof data.path !== 'string') {
        return null;
    }
    const box = data.box || {};
    const content = box.content || [];
    return {
        path: text(data.path, 300),
        box: {
            margin: sides(box.margin),
            border: sides(box.border),
            padding: sides(box.padding),
            content: [0, 1].map((i) => Math.round((Number(content[i]) || 0) * 100) / 100),
        },
        computed: (Array.isArray(data.computed) ? data.computed : []).slice(0, 30)
            .map((c) => ({property: text(c && c.property, 60), value: text(c && c.value)})),
        rules: (Array.isArray(data.rules) ? data.rules : []).slice(0, MAX_RULES)
            .filter((r) => r && (ORIGINS.includes(r.origin) || (validPath(r.origin) && kindOf(r.origin) === 'css')))
            .map((r) => ({
                origin: r.origin,
                selector: text(r.selector, 300),
                atrule: text(r.atrule),
                nth: Number(r.nth) || 0,
                declarations: (Array.isArray(r.declarations) ? r.declarations : []).slice(0, MAX_DECLARATIONS)
                    .map((d) => ({
                        property: text(d && d.property, 60),
                        value: text(d && d.value),
                        important: !!(d && d.important),
                        active: !!(d && d.active),
                    })),
            })),
    };
};

/**
 * Source of the inspector, to be placed inside the bridge closure (it uses the bridge's post() and the path() of an
 * element given to it).
 *
 * @returns {string} JavaScript (ES5) that defines var elementTool = function(path) returning the tool
 */
export const elementSource = () => `
var elementTool = function(path) {
    var host = null;
    var shadow = null;
    var selected = null;
    var hovered = null;
    var timer = null;
    var px = function(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; };
    var split = function(value, separator) {
        var out = [];
        var depth = 0;
        var quote = '';
        var last = 0;
        for (var i = 0; i < value.length; i++) {
            var c = value.charAt(i);
            if (c === '\\\\') { i++; continue; }
            if (quote) { if (c === quote) { quote = ''; } continue; }
            if (c === '"' || c === "'") { quote = c; } else if (c === '(' || c === '[') { depth++; }
            else if (c === ')' || c === ']') { depth--; }
            else if (c === separator && !depth) { out.push(value.slice(last, i)); last = i + 1; }
        }
        out.push(value.slice(last));
        return out;
    };
    var higher = function(a, b) {
        for (var i = 0; i < a.length; i++) {
            if (a[i] !== b[i]) { return a[i] - b[i]; }
        }
        return 0;
    };
    // [ids, classes and attributes and pseudo-classes, element names and pseudo-elements].
    var specificity = function(selector) {
        var total = [0, 0, 0];
        var rest = selector.replace(/\\\\./g, 'x').replace(/"[^"]*"|'[^']*'/g, '""');
        var inner = /:(not|is|has|where)\\(((?:[^()]|\\([^()]*\\))*)\\)/;
        var m = inner.exec(rest);
        while (m) {
            if (m[1] !== 'where') {
                var best = [0, 0, 0];
                split(m[2], ',').forEach(function(part) {
                    var s = specificity(part);
                    if (higher(s, best) > 0) { best = s; }
                });
                total = [total[0] + best[0], total[1] + best[1], total[2] + best[2]];
            }
            rest = rest.slice(0, m.index) + ' ' + rest.slice(m.index + m[0].length);
            m = inner.exec(rest);
        }
        var count = function(pattern) {
            var n = 0;
            rest = rest.replace(pattern, function() { n++; return ' '; });
            return n;
        };
        total[1] += count(/\\[[^\\]]*\\]/g);
        total[2] += count(/::[\\w-]+(\\([^)]*\\))?/g);
        total[0] += count(/#[\\w\\u0080-\\uffff-]+/g);
        total[1] += count(/\\.[\\w\\u0080-\\uffff-]+/g);
        total[1] += count(/:[\\w-]+(\\([^)]*\\))?/g);
        total[2] += count(/(^|[\\s>+~])[A-Za-z][\\w-]*/g);
        return total;
    };
    var matched = function(el, selector) {
        var best = null;
        split(selector, ',').forEach(function(part) {
            try {
                if (el.matches(part)) {
                    var s = specificity(part.trim());
                    if (!best || higher(s, best) > 0) { best = s; }
                }
            } catch (e) { /* a selector this browser cannot match */ }
        });
        return best;
    };
    var declarations = function(style) {
        var probe = document.createElement('div').style;
        return split(style.cssText, ';').map(function(item) {
            var at = item.indexOf(':');
            if (at < 0) { return null; }
            var property = item.slice(0, at).trim();
            var value = item.slice(at + 1).trim();
            var important = /!\\s*important$/i.test(value);
            if (important) { value = value.replace(/\\s*!\\s*important$/i, ''); }
            var longs = [property];
            if (property.indexOf('--') !== 0) {
                probe.cssText = '';
                probe.setProperty(property, value);
                if (probe.length) { longs = Array.prototype.slice.call(probe); }
            }
            return {property: property, value: value, important: important, active: false, longs: longs};
        }).filter(Boolean);
    };
    var collect = function(el) {
        var found = [];
        var order = 0;
        var walk = function(list, origin, atrule, seen) {
            for (var i = 0; i < list.length; i++) {
                var rule = list[i];
                if (rule.selectorText !== undefined && rule.style) {
                    var key = '$' + rule.selectorText;
                    var nth = seen[key] || 0;
                    seen[key] = nth + 1;
                    order++;
                    var spec = matched(el, rule.selectorText);
                    if (spec) {
                        found.push({origin: origin, selector: rule.selectorText, atrule: atrule, nth: nth,
                            rank: [0].concat(spec, [order]), declarations: declarations(rule.style)});
                    }
                } else if (rule.cssRules) {
                    var label = String(rule.cssText).split('{')[0].trim();
                    var condition = rule.media ? rule.media.mediaText : rule.conditionText;
                    var applies = true;
                    if (rule.media) { applies = window.matchMedia(condition).matches; }
                    else if (/^@supports/.test(label)) { applies = window.CSS.supports(condition); }
                    else if (/^@keyframes/.test(label)) { applies = false; }
                    // Rules that do not apply are still counted, to find the line of a later rule.
                    if (applies) { walk(rule.cssRules, origin, label, seen); } else { skip(rule.cssRules, seen); }
                }
            }
        };
        var skip = function(list, seen) {
            for (var i = 0; i < list.length; i++) {
                if (list[i].selectorText !== undefined) {
                    seen['$' + list[i].selectorText] = (seen['$' + list[i].selectorText] || 0) + 1;
                } else if (list[i].cssRules) { skip(list[i].cssRules, seen); }
            }
        };
        Array.prototype.forEach.call(document.styleSheets, function(sheet) {
            var node = sheet.ownerNode;
            var origin = (node && node.getAttribute('data-weblab-file')) || 'page';
            try { walk(sheet.cssRules, origin, '', {}); } catch (e) { /* not readable */ }
        });
        if (el.getAttribute('style')) {
            found.push({origin: 'attribute', selector: '', atrule: '', nth: 0, rank: [1, 0, 0, 0, 0],
                declarations: declarations(el.style)});
        }
        return found;
    };
    var cascade = function(rules) {
        var winners = {};
        rules.forEach(function(rule) {
            rule.declarations.forEach(function(d) {
                var rank = [d.important ? 1 : 0].concat(rule.rank);
                d.longs.forEach(function(name) {
                    var old = winners['$' + name];
                    if (!old || higher(rank, old.rank) >= 0) { winners['$' + name] = {rank: rank, d: d}; }
                });
            });
        });
        Object.keys(winners).forEach(function(key) { winners[key].d.active = true; });
        rules.sort(function(a, b) { return higher(b.rank, a.rank); });
        return rules.slice(0, ${MAX_RULES}).map(function(r) {
            return {origin: r.origin, selector: r.selector, atrule: r.atrule, nth: r.nth,
                declarations: r.declarations.slice(0, ${MAX_DECLARATIONS}).map(function(d) {
                    return {property: d.property, value: d.value, important: d.important, active: d.active};
                })};
        });
    };
    var sides = function(cs, prefix, suffix) {
        return ['top', 'right', 'bottom', 'left'].map(function(side) {
            return px(cs.getPropertyValue(prefix + '-' + side + suffix));
        });
    };
    var describeElement = function(el) {
        var cs = getComputedStyle(el);
        var r = el.getBoundingClientRect();
        var margin = sides(cs, 'margin', '');
        var border = sides(cs, 'border', '-width');
        var padding = sides(cs, 'padding', '');
        var names = ['display', 'position', 'box-sizing', 'width', 'height', 'color', 'background-color', 'font-family',
            'font-size', 'font-weight', 'line-height', 'text-align'];
        if (cs.display.indexOf('flex') >= 0) { names.push('flex-direction', 'justify-content', 'align-items', 'gap'); }
        if (cs.display.indexOf('grid') >= 0) { names.push('grid-template-columns', 'grid-template-rows', 'gap'); }
        return {
            path: path(el),
            box: {margin: margin, border: border, padding: padding, content: [
                Math.max(0, r.width - border[1] - border[3] - padding[1] - padding[3]),
                Math.max(0, r.height - border[0] - border[2] - padding[0] - padding[2])]},
            computed: names.map(function(n) { return {property: n, value: cs.getPropertyValue(n)}; }),
            rules: cascade(collect(el))
        };
    };
    var layer = function(left, top, width, height, colour) {
        var el = document.createElement('div');
        el.style.cssText = 'position:fixed;left:' + left + 'px;top:' + top + 'px;width:' + Math.max(0, width) +
            'px;height:' + Math.max(0, height) + 'px;background:' + colour + ';';
        shadow.appendChild(el);
    };
    var draw = function() {
        if (!shadow) { return; }
        while (shadow.firstChild) { shadow.removeChild(shadow.firstChild); }
        var el = hovered || selected;
        if (!el || !el.isConnected) { return; }
        var cs = getComputedStyle(el);
        var r = el.getBoundingClientRect();
        var m = sides(cs, 'margin', '');
        var b = sides(cs, 'border', '-width');
        var p = sides(cs, 'padding', '');
        layer(r.left - m[3], r.top - m[0], r.width + m[1] + m[3], r.height + m[0] + m[2], 'rgba(246,178,107,.3)');
        layer(r.left, r.top, r.width, r.height, 'rgba(255,217,102,.45)');
        layer(r.left + b[3], r.top + b[0], r.width - b[1] - b[3], r.height - b[0] - b[2], 'rgba(147,196,125,.45)');
        layer(r.left + b[3] + p[3], r.top + b[0] + p[0], r.width - b[1] - b[3] - p[1] - p[3],
            r.height - b[0] - b[2] - p[0] - p[2], 'rgba(111,168,220,.45)');
    };
    var select = function(el) {
        selected = el;
        hovered = null;
        draw();
        post('element', describeElement(el));
    };
    var over = function(e) {
        if (e.target && e.target.nodeType === 1) { hovered = e.target; draw(); }
    };
    var out = function() { hovered = null; draw(); };
    var click = function(e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.target && e.target.nodeType === 1) { select(e.target); }
    };
    var events = [['mouseover', over], ['mouseout', out], ['click', click]];
    var usable = function(el) { return !!el && !/^(SCRIPT|STYLE|WEBLAB-[A-Z]+)$/.test(el.tagName); };
    var step = function(el, move) {
        if (move === 'parent') { return el.parentElement; }
        var next = move === 'child' ? el.firstElementChild :
            (move === 'next' ? el.nextElementSibling : el.previousElementSibling);
        while (next && !usable(next)) {
            next = move === 'prev' ? next.previousElementSibling : next.nextElementSibling;
        }
        return next;
    };
    return function(args) {
        var on = !!(args && args.on);
        if (!on) {
            if (host) { host.remove(); }
            events.forEach(function(e) { window.removeEventListener(e[0], e[1], true); });
            window.removeEventListener('scroll', draw, true);
            window.removeEventListener('resize', draw);
            clearInterval(timer);
            host = null; shadow = null; selected = null; hovered = null; timer = null;
            return;
        }
        if (!host) {
            host = document.createElement('weblab-picker');
            host.setAttribute('aria-hidden', 'true');
            host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483645;display:block;';
            shadow = host.attachShadow({mode: 'closed'});
            document.documentElement.appendChild(host);
            events.forEach(function(e) { window.addEventListener(e[0], e[1], true); });
            window.addEventListener('scroll', draw, true);
            window.addEventListener('resize', draw);
            timer = setInterval(draw, 500);
        }
        if (args.move) {
            var next = selected && step(selected, args.move);
            if (next) { select(next); }
        } else if (!selected && document.body) {
            select(document.body);
        }
    };
};
`;
