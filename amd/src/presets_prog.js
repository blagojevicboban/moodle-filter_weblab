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
 * Exercises of the group "Web programming 3 (curriculum 2024)".
 *
 * @module     filter_weblab/presets_prog
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** The exercises, in the order of the curriculum. */
export const PROG_PRESETS = [
    {
        id: 'js_dom_traversal',
        category: 'prog3',
        files: {
            html: `<ul id="menu">
    <li>Home</li>
    <li class="current">Courses</li>
    <li>Contact</li>
</ul>
`,
            css: `body {
    font-family: system-ui, sans-serif;
}
`,
            js: `const current = document.querySelector('.current');

console.log('parent: ' + current.parentNode.id);
console.log('previous: ' + current.previousElementSibling.textContent);
console.log('next: ' + current.nextElementSibling.textContent);

// childNodes also holds the text nodes (the line breaks); children holds only the elements.
const menu = document.getElementById('menu');
console.log('childNodes: ' + menu.childNodes.length + ', children: ' + menu.children.length);

// Task: starting from "current", add a new item after it and remove the last item.
`,
        },
    },
    {
        id: 'js_event_propagation',
        category: 'prog3',
        files: {
            html: `<div id="outer">outer
    <div id="middle">middle
        <button type="button" id="inner">inner</button>
    </div>
</div>
<label><input type="checkbox" id="stop"> stopPropagation on the button</label>
`,
            css: `body {
    font-family: system-ui, sans-serif;
}

#outer, #middle {
    border: 2px solid #4c6ef5;
    margin: 0.5rem;
    padding: 0.75rem;
}
`,
            js: `['outer', 'middle', 'inner'].forEach(function(id) {
    const element = document.getElementById(id);
    // The third argument true listens in the capturing phase (from the outside in).
    element.addEventListener('click', function() { console.log('capture: ' + id); }, true);
    element.addEventListener('click', function(event) {
        console.log('bubble: ' + id);
        if (id === 'inner' && document.getElementById('stop').checked) {
            event.stopPropagation();
        }
    });
});

// Task: use one listener on #outer that tells which element was clicked (event.target).
`,
        },
    },
];
