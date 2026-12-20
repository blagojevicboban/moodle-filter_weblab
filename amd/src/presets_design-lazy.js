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
 * HTML, CSS and JavaScript exercises of the group "Web design 2 (curriculum 2024)", in the order of the curriculum.
 * The canvas exercises of the group are in filter_weblab/presets_canvas.
 *
 * @module     filter_weblab/presets_design-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {svgData} from './presetutil-lazy';

/** The page style most exercises start with. */
const BASE = `body {
    font-family: system-ui, sans-serif;
    margin: 1rem;
}
`;

/** The style of the exercises with tables and forms. */
const TABLE = `${BASE}
table {
    border-collapse: collapse;
}

th, td {
    border: 1px solid #999;
    padding: 0.35rem 0.7rem;
    text-align: center;
}

th {
    background: #eef2ff;
}
`;

/**
 * One exercise of the group.
 *
 * @param {string} id
 * @param {Object} files html, css and js (missing ones are empty and their tab is hidden)
 * @param {Object} [more] other fields of the preset
 * @returns {Object} preset
 */
const preset = (id, files, more = {}) => {
    const tabs = {};
    if (!files.js) {
        tabs.js = 'hidden';
    }
    if (files.css === undefined) {
        tabs.css = 'hidden';
    }
    return Object.assign({
        id,
        category: 'design2',
        files: {html: files.html || '', css: files.css || '', js: files.js || ''},
        tabs,
    }, more);
};

const square = (colour) => svgData('0 0 120 80', `<rect width="120" height="80" fill="${colour}"/>`);

/** The exercises before the canvas ones. */
export const DESIGN_PRESETS = [
    preset('ui_cyrillic', {
        html: `<meta charset="utf-8">
<h1>Добродошли</h1>
<p lang="sr-Cyrl">Ово је прва веб страница нашег одељења.</p>
<p lang="sr-Latn">Ovo je prva veb stranica našeg odeljenja.</p>
<!-- Task: write your name and your school in both scripts. Check that č, ć, š, ž and đ are shown correctly. -->
`,
        css: BASE,
    }),
    preset('ui_inline_style', {
        html: `<h1 style="color: navy;">Styles in the element</h1>
<p style="font-size: 18px; color: #333;">The style attribute changes only this element.</p>
<p>This paragraph has no style yet.</p>
<!-- Task: give the second paragraph the same look. Notice that you must repeat the declarations. -->
`,
    }),
    preset('ui_internal_style', {
        html: `<style>
    h1 {
        color: navy;
    }

    p {
        font-size: 18px;
        color: #333;
    }
</style>

<h1>Styles in the page</h1>
<p>A style element in the page changes every paragraph at once.</p>
<p>This one looks the same without any attribute.</p>
<!-- Task: add a class "note" with a yellow background and use it on one paragraph. -->
`,
    }),
    preset('ui_lab_rules', {
        html: `<h1>Rules of our computer lab</h1>
<ol>
    <li>Come on time.</li>
    <li>No food or drinks next to the computers.</li>
    <li>Save your work before you leave.</li>
</ol>

<h2>Equipment</h2>
<ul>
    <li>Computers</li>
    <li>Projector</li>
</ul>
<!-- Task: add two rules and a nested list of parts under "Computers". -->
`,
        css: BASE,
    }),
    preset('ui_class', {
        html: `<h1>Our class</h1>
<p>We are class <strong>II-3</strong>.</p>

<h2>Favourite subjects</h2>
<ul>
    <li><a href="#design">Web design</a></li>
    <li><a href="#network">Computer networks</a></li>
</ul>

<h2 id="design">Web design</h2>
<p>We make pages with HTML, CSS and JavaScript.</p>

<h2 id="network">Computer networks</h2>
<p>We connect computers and set up routers.</p>
<!-- Task: add a third subject with its link and section, and a link back to the top of the page. -->
`,
        css: BASE,
    }),
    preset('ui_timetable', {
        html: `<table>
    <caption>Class timetable</caption>
    <tr>
        <th>Lesson</th>
        <th>Monday</th>
        <th>Tuesday</th>
        <th>Wednesday</th>
    </tr>
    <tr>
        <th>1</th>
        <td>Mathematics</td>
        <td rowspan="2">Web design<br>(lab, two lessons)</td>
        <td>English</td>
    </tr>
    <tr>
        <th>2</th>
        <td>Physics</td>
        <td>History</td>
    </tr>
    <tr>
        <th>3</th>
        <td colspan="3">Physical education</td>
    </tr>
</table>
<!-- Task: add Thursday and a fourth lesson. Use rowspan or colspan once more. -->
`,
        css: TABLE,
    }),
    preset('ui_news', {
        html: `<main>
    <h1>School news</h1>
    <section>
        <h2>This week</h2>
        <article>
            <h3>Robotics competition</h3>
            <figure>
                <img src="${square('#4c6ef5')}" alt="A blue rectangle in place of a photo">
                <figcaption>Our team before the start.</figcaption>
            </figure>
            <p>The team won second place.</p>
            <details>
                <summary>Read more</summary>
                <p>Twelve schools took part.</p>
            </details>
        </article>
    </section>
</main>
<!-- Task: add a second article and a section "Next week". -->
`,
        css: BASE,
    }),
    preset('ui_shapes', {
        html: `<div class="shape square"></div>
<div class="shape circle"></div>
<div class="shape oval"></div>
<div class="shape triangle"></div>
<!-- Task: add a rhombus (a rotated square) and a trapezoid (borders or clip-path). -->
`,
        css: `body {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    margin: 1rem;
}

.shape {
    width: 80px;
    height: 80px;
    background: #4c6ef5;
}

.circle {
    border-radius: 50%;
}

.oval {
    width: 130px;
    border-radius: 50%;
}

.triangle {
    width: 0;
    height: 0;
    background: none;
    border-left: 40px solid transparent;
    border-right: 40px solid transparent;
    border-bottom: 80px solid #f76707;
}
`,
    }),
    preset('ui_robot_anim', {
        html: `<div class="robot">
    <div class="head">
        <div class="eye"></div>
        <div class="eye"></div>
    </div>
    <div class="body"></div>
</div>
<!-- Task: add two arms and make one of them wave with a second @keyframes animation. -->
`,
        css: `.robot {
    width: 100px;
    margin: 2rem auto;
    animation-name: jump;
    animation-duration: 1.2s;
    animation-iteration-count: infinite;
}

.head {
    display: flex;
    justify-content: space-around;
    align-items: center;
    width: 70px;
    height: 50px;
    margin: 0 auto 5px;
    background: #8d99ae;
    border-radius: 12px;
}

.eye {
    width: 12px;
    height: 12px;
    background: #2b2d42;
    border-radius: 50%;
}

.body {
    height: 90px;
    background: #457b9d;
    border-radius: 8px;
}

@keyframes jump {
    0% { transform: translateY(0); }
    50% { transform: translateY(-30px); }
    100% { transform: translateY(0); }
}
`,
    }),
    preset('ui_quiz_form', {
        html: `<form method="get" action="results.html">
    <fieldset>
        <legend>1. Which tag makes a link?</legend>
        <label><input type="radio" name="q1" value="a"> &lt;a&gt;</label>
        <label><input type="radio" name="q1" value="p"> &lt;p&gt;</label>
    </fieldset>

    <fieldset>
        <legend>2. Which are CSS properties?</legend>
        <label><input type="checkbox" name="q2" value="color"> color</label>
        <label><input type="checkbox" name="q2" value="href"> href</label>
    </fieldset>

    <p>
        <label for="class">Class</label>
        <select id="class" name="class">
            <option>II-1</option>
            <option>II-2</option>
        </select>
    </p>
    <p>
        <label for="mark">How hard was it? (1 to 5)</label>
        <input type="range" id="mark" name="mark" min="1" max="5">
    </p>
    <p>
        <label for="day">Date</label>
        <input type="date" id="day" name="day">
    </p>
    <button type="submit">Send the answers</button>
    <button type="reset">Clear the answers</button>
</form>
<!-- The preview does not send the form: press "Send the answers" and read the request under the page. -->
<!-- Task: add a third question and a text area for a comment. -->
`,
        css: `${BASE}
fieldset {
    margin-bottom: 0.75rem;
}

label {
    margin-right: 1rem;
}
`,
    }),
    preset('js_sum_two', {
        html: `<h1>Sum of two numbers</h1>
<input type="number" id="a" value="2" aria-label="First number">
+
<input type="number" id="b" value="3" aria-label="Second number">
<button type="button" onclick="add()">=</button>
<span id="result"></span>
`,
        css: `${BASE}
input {
    width: 5rem;
}
`,
        js: `function add() {
    const a = Number(document.getElementById('a').value);
    const b = Number(document.getElementById('b').value);
    document.getElementById('result').innerHTML = a + b;
}
// Task: add buttons for subtraction, multiplication and division. Do not divide by zero.
`,
    }),
    preset('js_gallery_swap', {
        html: `<img id="big" src="${square('#e03131')}" alt="Red picture" width="240">
<p>
    <button type="button" data-src="${square('#e03131')}" data-alt="Red picture">Red</button>
    <button type="button" data-src="${square('#2f9e44')}" data-alt="Green picture">Green</button>
    <button type="button" data-src="${square('#1971c2')}" data-alt="Blue picture">Blue</button>
</p>
`,
        css: BASE,
        js: `const big = document.getElementById('big');

document.querySelectorAll('button[data-src]').forEach(function(button) {
    button.addEventListener('click', function() {
        big.src = button.dataset.src;
        big.alt = button.dataset.alt;
    });
});
// Task: add "Previous" and "Next" buttons that go through the pictures.
`,
    }),
    preset('js_quiz_score', {
        html: `<fieldset>
    <legend>1. 5 + 7 = ?</legend>
    <label><input type="radio" name="q1" value="11"> 11</label>
    <label><input type="radio" name="q1" value="12"> 12</label>
</fieldset>
<fieldset>
    <legend>2. Which numbers are even?</legend>
    <label><input type="checkbox" name="q2" value="4"> 4</label>
    <label><input type="checkbox" name="q2" value="7"> 7</label>
    <label><input type="checkbox" name="q2" value="10"> 10</label>
</fieldset>
<button type="button" id="check">Check</button>
<p id="score" aria-live="polite"></p>
`,
        css: BASE,
        js: `document.getElementById('check').addEventListener('click', function() {
    let points = 0;
    const first = document.querySelector('input[name="q1"]:checked');
    if (first && first.value === '12') {
        points++;
    }
    for (const box of document.querySelectorAll('input[name="q2"]')) {
        const even = Number(box.value) % 2 === 0;
        if (box.checked && even) {
            points++;
        }
        // Task: take a point away for a checked odd number, but never show less than 0.
    }
    document.getElementById('score').textContent = 'Points: ' + points + ' of 3';
});
`,
    }),
    preset('js_food_order', {
        html: `<h1>Order</h1>
<label><input type="checkbox" data-item="Sandwich" data-price="250"> Sandwich (250)</label><br>
<label><input type="checkbox" data-item="Salad" data-price="300"> Salad (300)</label><br>
<label><input type="checkbox" data-item="Juice" data-price="150"> Juice (150)</label><br>
<label>Name <input type="text" id="name"></label>
<button type="button" id="order">Order</button>
<pre id="receipt"></pre>
`,
        css: BASE,
        js: `document.getElementById('order').addEventListener('click', function() {
    const lines = ['Order for ' + (document.getElementById('name').value || 'a guest') + ':'];
    let total = 0;
    document.querySelectorAll('[data-item]:checked').forEach(function(box) {
        lines.push('- ' + box.dataset.item + ': ' + box.dataset.price);
        total += Number(box.dataset.price);
    });
    lines.push('Total: ' + total);
    document.getElementById('receipt').textContent = lines.join('\\n');
});
// Task: add a quantity field next to every item.
`,
    }),
];

/** The layout exercises after the canvas ones. */
export const LAYOUT_PRESETS = [
    preset('css_flex_portfolio', {
        html: `<header>
    <h1>My portfolio</h1>
    <nav>
        <a href="#work">Work</a>
        <a href="#contact">Contact</a>
    </nav>
</header>
<section id="work" class="works">
    <article>Project 1</article>
    <article>Project 2</article>
    <article>Project 3</article>
</section>
<footer id="contact">name@example.com</footer>
`,
        css: `${BASE}
header {
    /* Task: put the title on the left and the menu on the right with Flexbox. */
}

.works {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
}

.works article {
    flex: 1 1 9rem;
    padding: 2rem 1rem;
    background: #eef2ff;
}
`,
    }),
    preset('css_grid_gallery', {
        html: `<div class="gallery">
    <div class="wide">1</div>
    <div>2</div>
    <div>3</div>
    <div class="tall">4</div>
    <div>5</div>
    <div>6</div>
</div>
`,
        css: `${BASE}
.gallery {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-auto-rows: 80px;
    gap: 8px;
}

.gallery div {
    display: grid;
    place-items: center;
    background: #4c6ef5;
    color: #fff;
}

.wide {
    grid-column: span 2;
}

.tall {
    grid-row: span 2;
}

/* Task: leave an empty cell in the middle of the gallery (grid-column-start), then try grid-auto-flow: dense. */
`,
    }),
    preset('css_media_three', {
        html: `<div class="cards">
    <div>One</div>
    <div>Two</div>
    <div>Three</div>
</div>
<p>Choose the width above the preview: Desktop, Tablet, Mobile.</p>
`,
        css: `${BASE}
.cards {
    display: grid;
    gap: 1rem;
    grid-template-columns: 1fr;
}

.cards div {
    padding: 2rem 1rem;
    background: #e6fcf5;
}

/* Tablet */
@media (min-width: 600px) {
    .cards {
        grid-template-columns: 1fr 1fr;
    }
}

/* Task: add a rule for laptops (from 1000 px) with three columns. */
`,
    }, {viewport: 'mobile'}),
];
