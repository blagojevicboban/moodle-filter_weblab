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
 * @module     filter_weblab/presets_prog-lazy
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
    {
        id: 'js_dialogs',
        category: 'prog3',
        files: {
            html: `<button type="button" id="hello">alert</button>
<button type="button" id="delete">confirm</button>
<button type="button" id="ask">prompt</button>
<p id="out">Nothing yet.</p>
`,
            css: `body {
    font-family: system-ui, sans-serif;
}

button {
    margin-right: 0.5rem;
}
`,
            js: `const out = document.getElementById('out');

document.getElementById('hello').addEventListener('click', function() {
    alert('Hello from the page!');
    out.textContent = 'The alert was shown.';
});

// A page cannot stop and wait for a dialog in this preview, so confirm() and prompt() give a Promise: use await.
document.getElementById('delete').addEventListener('click', async function() {
    const yes = await confirm('Delete the file?');
    out.textContent = yes ? 'Deleted.' : 'Kept.';
});

document.getElementById('ask').addEventListener('click', async function() {
    const name = await prompt('What is your name?', 'Ana');
    out.textContent = name === null ? 'No name given.' : 'Hello, ' + name + '!';
});

// Task: add a button that asks for two numbers with prompt() and shows their sum.
`,
        },
    },
    {
        id: 'js_cookies_prefs',
        category: 'prog3',
        files: {
            html: `<h1>Preferences</h1>
<p>
    <label for="theme">Theme</label>
    <select id="theme">
        <option value="light">Light</option>
        <option value="dark">Dark</option>
    </select>
</p>
<p>
    <label for="name">Name</label>
    <input id="name">
    <button type="button" id="save">Save</button>
</p>
<p id="greeting"></p>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    padding: 1rem;
}

body.dark {
    background: #212529;
    color: #f8f9fa;
}
`,
            js: `// Cookies are kept in memory in this preview; see the panel "Cookies and storage" under the page.
const getCookie = function(name) {
    const found = document.cookie.split('; ').find(function(part) { return part.indexOf(name + '=') === 0; });
    return found ? decodeURIComponent(found.slice(name.length + 1)) : '';
};

const theme = getCookie('theme') || 'light';
document.body.className = theme;
document.getElementById('theme').value = theme;
const saved = localStorage.getItem('name');
document.getElementById('name').value = saved || '';
document.getElementById('greeting').textContent = saved ? 'Welcome back, ' + saved + '!' : '';

document.getElementById('save').addEventListener('click', function() {
    const chosen = document.getElementById('theme').value;
    // The cookie lives for 7 days (max-age is in seconds).
    document.cookie = 'theme=' + encodeURIComponent(chosen) + '; max-age=' + 7 * 24 * 3600 + '; path=/';
    localStorage.setItem('name', document.getElementById('name').value);
    document.body.className = chosen;
    console.log('saved: ' + document.cookie);
});

// Task: add a button "Forget me" that deletes the cookie (max-age=0) and removes the name from localStorage.
`,
        },
    },
];
