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

/** Preset categories in display order. */
export const CATEGORIES = ['html', 'css', 'js', 'libs'];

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
            js: `document.querySelectorAll('.box').forEach(function(box) {
    console.log(box.textContent + ': ' + box.offsetWidth + 'px wide');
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
    <input id="text" placeholder="New task" required>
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
            html: `<input id="search" placeholder="Search by name">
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
];

/**
 * A preset by id.
 *
 * @param {string} id
 * @returns {Object|null}
 */
export const getPreset = (id) => PRESETS.find((p) => p.id === id) || null;
