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
 * Built-in exercises: starting files for HTML, CSS and JavaScript tasks.
 *
 * The name and the description of a preset are the language strings preset_<id> and preset_<id>_desc; the files are
 * example content that teachers change, so they are not translated.
 *
 * @module     filter_weblab/presets
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {svgData} from './presetutil-lazy';
import {CANVAS_PRESETS} from './presets_canvas-lazy';
import {DESIGN_PRESETS, LAYOUT_PRESETS} from './presets_design-lazy';
import {PROG_PRESETS} from './presets_prog-lazy';
import {SITE_PRESETS} from './presets_sites-lazy';
import {MEDIA_PRESETS} from './presets_media-lazy';
import {API_PRESETS} from './presets_api-lazy';
import {REACT_PRESETS} from './presets_react-lazy';
import {VUE_PRESETS} from './presets_vue-lazy';

/** Preset categories in display order. */
export const CATEGORIES = ['html', 'css', 'js', 'libs', 'design2', 'prog3'];

/** The presets, in display order. */
export const PRESETS = [
    {
        id: 'html_article',
        category: 'html',
        files: {
            html: `<header>
    <h1>My blog</h1>
    <nav>
        <a href="#">Home</a>
        <a href="#">About</a>
    </nav>
</header>
<main>
    <article>
        <h2>Learning HTML</h2>
        <p>Published on <time datetime="2026-09-01">1 September 2026</time>.</p>
        <p>Semantic elements describe the meaning of their content.</p>
        <!-- Task: add a <section> with a second heading and an <aside> with a tip. -->
    </article>
</main>
<footer>
    <p>Footer text</p>
</footer>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    margin: 0 auto;
    max-width: 40rem;
    padding: 1rem;
}

header, footer {
    border-bottom: 1px solid #ccc;
}

nav a {
    margin-right: 1rem;
}
`,
            js: '',
        },
        tabs: {js: 'hidden'},
    },
    {
        id: 'html_table',
        category: 'html',
        files: {
            html: `<table>
    <caption>Timetable</caption>
    <thead>
        <tr>
            <th scope="col">Time</th>
            <th scope="col">Monday</th>
            <th scope="col">Tuesday</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <th scope="row">8:00</th>
            <td>Mathematics</td>
            <td>Physics</td>
        </tr>
        <tr>
            <th scope="row">9:00</th>
            <td colspan="2">Programming (double lesson)</td>
        </tr>
        <!-- Task: add a row for 10:00 and a <tfoot> with a note. -->
    </tbody>
</table>
`,
            css: `table {
    border-collapse: collapse;
    font-family: system-ui, sans-serif;
}

th, td {
    border: 1px solid #999;
    padding: 0.4rem 0.8rem;
}

thead {
    background: #e9ecef;
}
`,
            js: '',
        },
        tabs: {js: 'hidden'},
    },
    {
        id: 'html_form',
        category: 'html',
        files: {
            html: `<form>
    <h1>Sign up</h1>
    <p>
        <label for="name">Name</label>
        <input id="name" name="name" required minlength="2">
    </p>
    <p>
        <label for="email">E-mail</label>
        <input id="email" name="email" type="email" required>
    </p>
    <p>
        <label for="age">Age</label>
        <input id="age" name="age" type="number" min="10" max="99">
    </p>
    <!-- Task: add a password field with at least 8 characters and a checkbox for the terms. -->
    <button type="submit">Send</button>
</form>
`,
            css: `form {
    font-family: system-ui, sans-serif;
    max-width: 20rem;
}

label {
    display: block;
    font-weight: bold;
}

input:invalid {
    border-color: #c00;
}
`,
            js: `document.querySelector('form').addEventListener('submit', function(event) {
    event.preventDefault();
    console.log('The form is valid and would be sent.');
});
`,
        },
    },
    {
        id: 'html_gallery',
        category: 'html',
        files: {
            html: `<h1>Photo gallery</h1>
<div class="gallery">
    <figure>
        <img src="${svgData('0 0 200 120',
            '<rect width="200" height="120" fill="#bbdefb"/>' +
            '<polygon points="20,110 85,35 150,110" fill="#1565c0"/>' +
            '<circle cx="155" cy="35" r="16" fill="#fbc02d"/>')}" alt="Blue mountain under a yellow sun">
        <figcaption>Morning in the mountains</figcaption>
    </figure>
    <figure>
        <img src="${svgData('0 0 200 120',
            '<rect width="200" height="120" fill="#c8e6c9"/>' +
            '<rect x="90" y="65" width="20" height="45" fill="#6d4c41"/>' +
            '<circle cx="100" cy="48" r="30" fill="#2e7d32"/>')}" alt="Green tree in a park">
        <figcaption>Old oak in the park</figcaption>
    </figure>
    <!-- Task: add a third <figure> with an image, a clear alt attribute and a <figcaption>. -->
</div>
`,
            css: `body {
    font-family: system-ui, sans-serif;
}

.gallery {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
}

figure {
    margin: 0;
    width: 200px;
    border: 1px solid #ddd;
    border-radius: 6px;
    overflow: hidden;
}

img {
    display: block;
    width: 100%;
}

figcaption {
    padding: 0.5rem;
    font-size: 0.9rem;
}
`,
            js: '',
        },
        tabs: {js: 'hidden'},
    },
    {
        id: 'html_nav_lists',
        category: 'html',
        files: {
            html: `<nav aria-label="Breadcrumb">
    <ol class="crumbs">
        <li><a href="#">Home</a></li>
        <li><a href="#">Courses</a></li>
        <li aria-current="page">Web programming</li>
    </ol>
</nav>
<nav aria-label="Curriculum">
    <h2>Curriculum</h2>
    <ul>
        <li>Frontend
            <ul>
                <li>HTML5</li>
                <li>CSS3</li>
                <li>JavaScript</li>
            </ul>
        </li>
        <li>Backend
            <!-- Task: add a nested <ul> with two server-side topics. -->
        </li>
    </ul>
</nav>
`,
            css: `body {
    font-family: system-ui, sans-serif;
}

.crumbs {
    display: flex;
    gap: 0.5rem;
    list-style: none;
    padding: 0;
}

.crumbs li + li::before {
    content: "/";
    margin-right: 0.5rem;
    color: #888;
}
`,
            js: '',
        },
        tabs: {js: 'hidden'},
    },
    {
        id: 'html_details_faq',
        category: 'html',
        files: {
            html: `<h1>Frequently asked questions</h1>
<details open>
    <summary>What is HTML?</summary>
    <p>HTML describes the structure and meaning of a web page.</p>
</details>
<details>
    <summary>Does &lt;details&gt; need JavaScript?</summary>
    <p>No, the browser opens and closes it on its own.</p>
</details>
<!-- Task: add a third <details> question and one more term to the glossary below. -->
<h2>Glossary</h2>
<dl>
    <dt>DOM</dt>
    <dd>Document Object Model, the tree of elements in memory.</dd>
</dl>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    max-width: 36rem;
}

details {
    border: 1px solid #ccc;
    border-radius: 6px;
    padding: 0.5rem 0.75rem;
    margin-bottom: 0.5rem;
}

summary {
    font-weight: bold;
    cursor: pointer;
}

dt {
    font-weight: bold;
    margin-top: 0.5rem;
}
`,
            js: '',
        },
        tabs: {js: 'hidden'},
    },
    {
        id: 'css_boxmodel',
        category: 'css',
        files: {
            html: `<div class="box first">content-box</div>
<div class="box second">border-box</div>
`,
            css: `.box {
    width: 200px;
    padding: 20px;
    border: 10px solid teal;
    margin: 10px;
    background: #e0f2f1;
    font-family: system-ui, sans-serif;
}

.first {
    box-sizing: content-box;
}

/* Task: make the second box exactly 200px wide including padding and border. */
.second {
}
`,
            js: `// Measure after the browser has laid the page out.
requestAnimationFrame(function() {
    document.querySelectorAll('.box').forEach(function(box) {
        console.log(box.textContent + ': ' + box.offsetWidth + 'px wide');
    });
});
`,
        },
        tabs: {html: 'readonly'},
    },
    {
        id: 'css_flex_nav',
        category: 'css',
        files: {
            html: `<nav class="menu">
    <a class="logo" href="#">Logo</a>
    <a href="#">Home</a>
    <a href="#">Courses</a>
    <a href="#">Contact</a>
</nav>
`,
            css: `.menu {
    display: flex;
    gap: 1rem;
    padding: 0.75rem 1rem;
    background: #263238;
    font-family: system-ui, sans-serif;
}

.menu a {
    color: #fff;
    text-decoration: none;
}

/* Task: push the logo to the left and the links to the right (margin-right: auto),
   and centre the items vertically. */
`,
            js: '',
        },
        tabs: {html: 'readonly', js: 'hidden'},
    },
    {
        id: 'css_grid_cards',
        category: 'css',
        files: {
            html: `<div class="grid">
    <div class="card">1</div>
    <div class="card">2</div>
    <div class="card">3</div>
    <div class="card">4</div>
    <div class="card">5</div>
    <div class="card">6</div>
</div>
`,
            css: `.grid {
    /* Task: three equal columns with a 16px gap. */
}

.card {
    padding: 2rem;
    background: #bbdefb;
    border-radius: 8px;
    font: bold 1.5rem system-ui, sans-serif;
    text-align: center;
}
`,
            js: '',
        },
        tabs: {html: 'readonly', js: 'hidden'},
    },
    {
        id: 'css_media',
        category: 'css',
        files: {
            html: `<div class="layout">
    <aside>Sidebar</aside>
    <main>Main content</main>
</div>
`,
            css: `/* Mobile first: one column. */
.layout {
    display: grid;
    gap: 1rem;
    font-family: system-ui, sans-serif;
}

aside, main {
    padding: 1rem;
    background: #fff3e0;
}

/* Task: from 768px on, show the sidebar (200px) next to the main content. */
@media (min-width: 768px) {
}
`,
            js: '',
        },
        tabs: {html: 'readonly', js: 'hidden'},
        viewport: 'mobile',
    },
    {
        id: 'css_vars_theme',
        category: 'css',
        files: {
            html: `<div class="page">
    <h1>Themes with CSS variables</h1>
    <p>Click the button to switch between light and dark.</p>
    <button id="toggle">Switch theme</button>
</div>
`,
            css: `:root {
    --bg: #ffffff;
    --text: #1b1b1b;
    --accent: #00796b;
}

.dark {
    /* Task: set dark values of the three variables. */
}

body {
    background: var(--bg);
    color: var(--text);
    font-family: system-ui, sans-serif;
}

button {
    background: var(--accent);
    color: #fff;
    border: 0;
    padding: 0.5rem 1rem;
}
`,
            js: `document.getElementById('toggle').addEventListener('click', function() {
    document.documentElement.classList.toggle('dark');
});
`,
        },
    },
    {
        id: 'css_flex_cards',
        category: 'css',
        files: {
            html: `<div class="cards">
    <article class="card">
        <h2>Starter</h2>
        <p>Short description.</p>
        <button>Choose</button>
    </article>
    <article class="card">
        <h2>Standard</h2>
        <p>A much longer description that takes two or three lines inside the card.</p>
        <button>Choose</button>
    </article>
    <article class="card">
        <h2>Pro</h2>
        <p>Includes extra workshops and project reviews.</p>
        <button>Choose</button>
    </article>
</div>
`,
            css: `.cards {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    font-family: system-ui, sans-serif;
}

.card {
    flex: 1 1 160px;
    display: flex;
    flex-direction: column;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 1rem;
}

/* Task: align all buttons to the bottom edge of their card (margin-top: auto). */
.card button {
    padding: 0.5rem;
    background: #1d4ed8;
    color: #fff;
    border: 0;
    border-radius: 4px;
}
`,
            js: '',
        },
        tabs: {html: 'readonly', js: 'hidden'},
    },
    {
        id: 'css_grid_dashboard',
        category: 'css',
        files: {
            html: `<div class="board">
    <header>Header</header>
    <aside>Sidebar</aside>
    <main>Main content</main>
    <footer>Footer</footer>
</div>
`,
            css: `.board {
    display: grid;
    gap: 0.75rem;
    min-height: 260px;
    font-family: system-ui, sans-serif;
    /* Task: define grid-template-columns (180px 1fr) and grid-template-areas
       for header, sidebar + main, and footer. */
}

.board > * {
    padding: 1rem;
    border-radius: 6px;
}

header { background: #dbeafe; }
aside  { background: #fef3c7; }
main   { background: #dcfce7; }
footer { background: #e2e8f0; }
`,
            js: '',
        },
        tabs: {html: 'readonly', js: 'hidden'},
    },
    {
        id: 'css_position_badge',
        category: 'css',
        files: {
            html: `<header class="bar">Sticky bar</header>
<div class="card">
    <span class="badge">New</span>
    <h2>WebLab workshop</h2>
    <p>Scroll down to test the sticky bar and check the corner badge.</p>
</div>
<p class="filler">Scroll area...</p>
`,
            css: `body {
    margin: 0;
    font-family: system-ui, sans-serif;
}

.bar {
    padding: 0.75rem 1rem;
    background: #1e293b;
    color: #fff;
    /* Task: keep this bar at the top when scrolling (position: sticky; top: 0). */
}

.card {
    position: relative;
    margin: 1.5rem 1rem;
    padding: 1rem;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
}

.badge {
    background: #dc2626;
    color: #fff;
    padding: 0.2rem 0.5rem;
    border-radius: 999px;
    font-size: 0.75rem;
    /* Task: place the badge in the top-right corner of .card with position: absolute. */
}

.filler {
    height: 600px;
    padding: 1rem;
    color: #64748b;
}
`,
            js: '',
        },
        tabs: {html: 'readonly', js: 'hidden'},
    },
    {
        id: 'css_transitions',
        category: 'css',
        files: {
            html: `<div class="row">
    <button class="btn">Hover me</button>
    <span class="status"><span class="dot"></span> Online</span>
</div>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    padding: 1.5rem;
}

.row {
    display: flex;
    align-items: center;
    gap: 1.5rem;
}

.btn {
    padding: 0.6rem 1.2rem;
    background: #2563eb;
    color: #fff;
    border: 0;
    border-radius: 6px;
    cursor: pointer;
    /* Task: smoothly transition transform and background over 0.25s. */
}

.btn:hover {
    background: #1d4ed8;
    transform: translateY(-3px);
}

.dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #16a34a;
    animation: pulse 1.5s infinite;
}

@keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
}
`,
            js: '',
        },
        tabs: {html: 'readonly', js: 'hidden'},
    },
    {
        id: 'js_counter',
        category: 'js',
        files: {
            html: `<p>Clicks: <strong id="count">0</strong></p>
<button id="plus">+1</button>
<!-- Task: add a Reset button that sets the counter back to 0. -->
`,
            css: `body {
    font-family: system-ui, sans-serif;
}
`,
            js: `let count = 0;
const output = document.getElementById('count');

document.getElementById('plus').addEventListener('click', function() {
    count++;
    output.textContent = count;
    console.log('count', count);
});
`,
        },
    },
    {
        id: 'js_vat',
        category: 'js',
        files: {
            html: `<label for="price">Price without VAT</label>
<input id="price" type="number" value="1000">
<p>VAT (20%): <span id="vat"></span></p>
<p>Total: <strong id="total"></strong></p>
`,
            css: `body {
    font-family: system-ui, sans-serif;
}
`,
            js: `const price = document.getElementById('price');

function update() {
    const value = Number(price.value) || 0;
    // Task: compute the VAT (20%) and the total, and show both with two decimals.
    document.getElementById('vat').textContent = '?';
    document.getElementById('total').textContent = value.toFixed(2);
}

price.addEventListener('input', update);
update();
`,
        },
    },
    {
        id: 'js_todo',
        category: 'js',
        files: {
            html: `<h1>To-do</h1>
<form id="add">
    <label for="text">New task</label>
    <input id="text" required>
    <button>Add</button>
</form>
<ul id="list"></ul>
`,
            css: `body {
    font-family: system-ui, sans-serif;
}

li.done {
    text-decoration: line-through;
    color: #888;
}
`,
            js: `const list = document.getElementById('list');
const input = document.getElementById('text');

document.getElementById('add').addEventListener('submit', function(event) {
    event.preventDefault();
    const item = document.createElement('li');
    item.textContent = input.value;
    item.addEventListener('click', function() {
        item.classList.toggle('done');
    });
    list.appendChild(item);
    input.value = '';
});

// Task: add a delete button to every task.
`,
        },
    },
    {
        id: 'js_filter_table',
        category: 'js',
        files: {
            html: `<label for="search">Search by name</label>
<input id="search">
<table>
    <thead><tr><th>Name</th><th>City</th></tr></thead>
    <tbody id="rows">
        <tr><td>Ana</td><td>Belgrade</td></tr>
        <tr><td>Marko</td><td>Novi Sad</td></tr>
        <tr><td>Jelena</td><td>Nis</td></tr>
        <tr><td>Stefan</td><td>Kragujevac</td></tr>
    </tbody>
</table>
`,
            css: `body {
    font-family: system-ui, sans-serif;
}

td, th {
    padding: 0.25rem 0.75rem;
    text-align: left;
}
`,
            js: `const search = document.getElementById('search');

search.addEventListener('input', function() {
    const text = search.value.toLowerCase();
    document.querySelectorAll('#rows tr').forEach(function(row) {
        // Task: also search the city column.
        const name = row.cells[0].textContent.toLowerCase();
        row.hidden = !name.includes(text);
    });
});
`,
        },
    },
    {
        id: 'js_form_validate',
        category: 'js',
        files: {
            html: `<form id="form" novalidate>
    <label for="user">User name (at least 4 characters)</label>
    <input id="user">
    <p class="error" id="user-error"></p>
    <label for="pass">Password (at least 8 characters)</label>
    <input id="pass" type="password">
    <p class="error" id="pass-error"></p>
    <button>Sign in</button>
</form>
`,
            css: `body {
    font-family: system-ui, sans-serif;
}

label {
    display: block;
}

.error {
    color: #c00;
    min-height: 1.2em;
    margin: 0.2rem 0 0.6rem;
}
`,
            js: `document.getElementById('form').addEventListener('submit', function(event) {
    event.preventDefault();
    const user = document.getElementById('user').value.trim();
    let ok = true;
    if (user.length < 4) {
        document.getElementById('user-error').textContent = 'The user name is too short.';
        ok = false;
    } else {
        document.getElementById('user-error').textContent = '';
    }
    // Task: check the password the same way.
    console.log(ok ? 'Valid' : 'Invalid');
});
`,
        },
    },
    {
        id: 'js_modal',
        category: 'js',
        files: {
            html: `<button id="open">Open dialog</button>
<div id="backdrop" class="backdrop" hidden>
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="title">
        <h2 id="title">Confirm action</h2>
        <p>Do you want to save your changes?</p>
        <button id="close">Close</button>
    </div>
</div>
`,
            css: `body {
    font-family: system-ui, sans-serif;
}

.backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    display: grid;
    place-items: center;
}

.backdrop[hidden] {
    display: none;
}

.modal {
    background: #fff;
    padding: 1.25rem;
    border-radius: 8px;
    max-width: 20rem;
}
`,
            js: `const backdrop = document.getElementById('backdrop');

document.getElementById('open').addEventListener('click', function() {
    backdrop.hidden = false;
});

document.getElementById('close').addEventListener('click', function() {
    backdrop.hidden = true;
});

// Task: also close the dialog when the user clicks the backdrop or presses Escape.
`,
        },
    },
    {
        id: 'js_tabs',
        category: 'js',
        files: {
            html: `<div class="tablist" role="tablist">
    <button role="tab" aria-selected="true" data-panel="p1">HTML</button>
    <button role="tab" aria-selected="false" data-panel="p2">CSS</button>
    <button role="tab" aria-selected="false" data-panel="p3">JS</button>
</div>
<div id="p1" role="tabpanel">HTML defines the structure of the page.</div>
<div id="p2" role="tabpanel" hidden>CSS controls layout, colours and typography.</div>
<div id="p3" role="tabpanel" hidden>JavaScript adds behaviour and interactivity.</div>
`,
            css: `body {
    font-family: system-ui, sans-serif;
}

.tablist {
    display: flex;
    gap: 0.25rem;
    margin-bottom: 0.75rem;
}

[role="tab"] {
    padding: 0.4rem 0.9rem;
    border: 1px solid #cbd5e1;
    background: #f8fafc;
    cursor: pointer;
}

[role="tab"][aria-selected="true"] {
    background: #1d4ed8;
    color: #fff;
    border-color: #1d4ed8;
}
`,
            js: `const tabs = document.querySelectorAll('[role="tab"]');
const panels = document.querySelectorAll('[role="tabpanel"]');

tabs.forEach(function(tab) {
    tab.addEventListener('click', function() {
        tabs.forEach(function(t) { t.setAttribute('aria-selected', String(t === tab)); });
        panels.forEach(function(p) { p.hidden = p.id !== tab.dataset.panel; });
    });
});

// Task: let ArrowRight and ArrowLeft move between the tabs.
`,
        },
    },
    {
        id: 'js_accordion',
        category: 'js',
        files: {
            html: `<div class="acc">
    <button aria-expanded="false">How does Flexbox work?</button>
    <div class="panel" hidden>It lays items out along one main axis.</div>
    <button aria-expanded="false">When should I use Grid?</button>
    <div class="panel" hidden>When you need both rows and columns.</div>
    <button aria-expanded="false">What is the DOM?</button>
    <div class="panel" hidden>The live tree of nodes in the browser.</div>
</div>
`,
            css: `.acc {
    font-family: system-ui, sans-serif;
    max-width: 24rem;
}

.acc button {
    display: block;
    width: 100%;
    text-align: left;
    padding: 0.6rem;
    margin-top: 0.25rem;
    background: #e2e8f0;
    border: 0;
    cursor: pointer;
}

.panel {
    padding: 0.6rem;
    border: 1px solid #e2e8f0;
}
`,
            js: `document.querySelectorAll('.acc button').forEach(function(btn) {
    btn.addEventListener('click', function() {
        const panel = btn.nextElementSibling;
        const open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        panel.hidden = open;
        // Task: close every other open panel when this one opens.
    });
});
`,
        },
    },
    {
        id: 'js_lightbox',
        category: 'js',
        files: {
            html: `<div class="thumbs">
    <img src="${svgData('0 0 120 80',
        '<rect width="120" height="80" fill="#93c5fd"/>' +
        '<circle cx="60" cy="40" r="22" fill="#1d4ed8"/>')}" alt="Blue circle">
    <img src="${svgData('0 0 120 80',
        '<rect width="120" height="80" fill="#86efac"/>' +
        '<rect x="35" y="18" width="50" height="44" fill="#15803d"/>')}" alt="Green square">
    <img src="${svgData('0 0 120 80',
        '<rect width="120" height="80" fill="#fde68a"/>' +
        '<polygon points="60,12 96,68 24,68" fill="#b45309"/>')}" alt="Amber triangle">
</div>
<div id="box" class="lightbox" hidden>
    <img id="full" alt="">
    <p id="caption"></p>
    <button id="close">Close</button>
</div>
`,
            css: `body {
    font-family: system-ui, sans-serif;
}

.thumbs {
    display: flex;
    gap: 0.75rem;
}

.thumbs img {
    width: 110px;
    cursor: pointer;
    border-radius: 6px;
}

.lightbox {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.75);
    color: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
}

.lightbox[hidden] {
    display: none;
}

.lightbox img {
    width: 260px;
    border-radius: 8px;
}
`,
            js: `const box = document.getElementById('box');
const full = document.getElementById('full');
const caption = document.getElementById('caption');

document.querySelectorAll('.thumbs img').forEach(function(img) {
    img.addEventListener('click', function() {
        full.src = img.src;
        full.alt = img.alt;
        caption.textContent = img.alt;
        box.hidden = false;
    });
});

document.getElementById('close').addEventListener('click', function() {
    box.hidden = true;
});
// Task: add Previous and Next buttons to step through the images.
`,
        },
    },
    {
        id: 'js_mock_data',
        category: 'js',
        files: {
            html: `<div class="filters">
    <button data-cat="all">All</button>
    <button data-cat="html">HTML</button>
    <button data-cat="css">CSS</button>
    <button data-cat="js">JS</button>
</div>
<ul id="courses"></ul>
`,
            css: `body {
    font-family: system-ui, sans-serif;
}

.filters {
    display: flex;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
}

#courses {
    list-style: none;
    padding: 0;
    display: grid;
    gap: 0.5rem;
}

#courses li {
    padding: 0.5rem 0.75rem;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
}
`,
            js: `const COURSES = [
    {title: 'Semantic HTML', cat: 'html', hours: 4},
    {title: 'Flexbox and Grid', cat: 'css', hours: 6},
    {title: 'DOM and Events', cat: 'js', hours: 8},
    {title: 'Accessible Forms', cat: 'html', hours: 3},
];
const list = document.getElementById('courses');

function render(cat) {
    list.textContent = '';
    COURSES.filter(function(c) { return cat === 'all' || c.cat === cat; }).forEach(function(c) {
        const li = document.createElement('li');
        li.textContent = c.title + ' (' + c.hours + ' h)';
        list.appendChild(li);
    });
}

document.querySelectorAll('.filters button').forEach(function(btn) {
    btn.addEventListener('click', function() { render(btn.dataset.cat); });
});
render('all');
// Task: add a button that sorts the shown courses by hours.
`,
        },
    },
    {
        id: 'libs_jquery_accordion',
        category: 'libs',
        libs: ['jquery'],
        files: {
            html: `<div class="accordion">
    <h3>What is jQuery?</h3>
    <div>A small library that makes DOM work shorter.</div>
    <h3>How do I select elements?</h3>
    <div>With CSS selectors: $('.accordion h3').</div>
    <h3>Is it still used?</h3>
    <div>Yes, on many existing sites.</div>
</div>
`,
            css: `.accordion {
    font-family: system-ui, sans-serif;
    max-width: 24rem;
}

.accordion h3 {
    margin: 0;
    padding: 0.5rem;
    background: #e8eaf6;
    border-bottom: 1px solid #fff;
    cursor: pointer;
}

.accordion div {
    display: none;
    padding: 0.5rem;
}
`,
            js: `$('.accordion h3').on('click', function() {
    $(this).next().slideToggle(200);
    // Task: close the other answers when one is opened.
});
console.log('jQuery ' + $.fn.jquery);
`,
        },
    },
    {
        id: 'libs_bootstrap_cards',
        category: 'libs',
        libs: ['bootstrap'],
        files: {
            html: `<div class="container py-3">
    <h1 class="h3 mb-3">Courses</h1>
    <div class="row g-3">
        <div class="col-12 col-md-6 col-lg-4">
            <div class="card h-100">
                <div class="card-body">
                    <h2 class="h5 card-title">HTML</h2>
                    <p class="card-text">Structure of web pages.</p>
                    <button class="btn btn-primary">Open</button>
                </div>
            </div>
        </div>
        <div class="col-12 col-md-6 col-lg-4">
            <div class="card h-100">
                <div class="card-body">
                    <h2 class="h5 card-title">CSS</h2>
                    <p class="card-text">Look and layout.</p>
                    <button class="btn btn-primary">Open</button>
                </div>
            </div>
        </div>
        <!-- Task: add a third card for JavaScript and try the Tablet and Mobile widths. -->
    </div>
</div>
`,
            css: '',
            js: `console.log('Bootstrap ' + bootstrap.Tooltip.VERSION);
`,
        },
    },
    {
        id: 'libs_tailwind_cards',
        category: 'libs',
        libs: ['tailwind'],
        files: {
            html: `<div class="max-w-3xl mx-auto p-4">
    <h1 class="text-2xl font-bold mb-4">Courses</h1>
    <div class="grid gap-4 sm:grid-cols-2">
        <div class="rounded-lg border border-slate-300 p-4 shadow-sm">
            <h2 class="text-lg font-semibold">HTML</h2>
            <p class="text-slate-600">Structure of web pages.</p>
            <button class="mt-3 rounded bg-teal-700 px-3 py-1 text-white hover:bg-teal-800">Open</button>
        </div>
        <div class="rounded-lg border border-slate-300 p-4 shadow-sm">
            <h2 class="text-lg font-semibold">CSS</h2>
            <p class="text-slate-600">Look and layout.</p>
            <button class="mt-3 rounded bg-teal-700 px-3 py-1 text-white hover:bg-teal-800">Open</button>
        </div>
        <!-- Task: add a third card and make the grid three columns from the lg breakpoint. -->
    </div>
</div>
`,
            css: '',
            js: '',
        },
    },
    {
        id: 'libs_react_counter',
        category: 'libs',
        libs: ['react'],
        files: {
            html: `<div id="root"></div>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    padding: 1rem;
}
`,
            js: `// htm writes JSX-like templates without a build step.
const html = htm.bind(React.createElement);

function Counter() {
    const [count, setCount] = React.useState(0);
    return html\`<button onClick=\${() => setCount(count + 1)}>Clicked \${count} times</button>\`;
}

ReactDOM.createRoot(document.getElementById('root')).render(html\`<\${Counter} />\`);

// Task: add a Reset button that sets the count back to 0.
`,
        },
    },
    ...DESIGN_PRESETS,
    ...SITE_PRESETS,
    ...MEDIA_PRESETS,
    ...API_PRESETS,
    ...REACT_PRESETS,
    ...VUE_PRESETS,
    ...CANVAS_PRESETS,
    ...LAYOUT_PRESETS,
    ...PROG_PRESETS,
];

/**
 * A preset by id.
 *
 * @param {string} id
 * @returns {Object|null}
 */
export const getPreset = (id) => PRESETS.find((p) => p.id === id) || null;
