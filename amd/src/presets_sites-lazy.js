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
 * Exercises of the group "Web design 2 (curriculum 2024)" that are sites of several files. The keys of files are in the
 * order the widget shows them (index.html, other files of the root, then folders), see engine/site.
 *
 * @module     filter_weblab/presets_sites-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * A page of a site that shares one style sheet and one navigation.
 *
 * @param {string} title text of the title element
 * @param {string} body content of main
 * @param {string} [task] text of the task comment after main
 * @returns {string}
 */
const page = (title, body, task = '') => `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>${title}</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <nav>
        <a href="index.html">Home</a>
        <a href="about.html">About</a>
        <a href="contact.html">Contact</a>
    </nav>
    <main>
${body}
    </main>${task ? `\n    <!-- Task: ${task} -->` : ''}
</body>
</html>
`;

/** The style sheet of the sites. */
const STYLE = `body {
    font-family: system-ui, sans-serif;
    margin: 0;
    color: #212529;
}

nav {
    display: flex;
    gap: 1rem;
    padding: 0.75rem 1rem;
    background: #1e293b;
}

nav a {
    color: #e2e8f0;
    text-decoration: none;
}

nav a:hover {
    text-decoration: underline;
}

main {
    max-width: 40rem;
    padding: 1rem;
}
`;

export const SITE_PRESETS = [
    {
        id: 'ui_external_style',
        category: 'design2',
        linkmode: 'manual',
        files: {
            'index.html': page('Home', `        <h1>My school</h1>
        <p>Every page links the same style sheet <code>css/style.css</code>.</p>
        <p>Change a colour in the style sheet and look at both pages.</p>`,
            'change the colour of the navigation bar and of the h1 headings in css/style.css, ' +
            'then check that all three pages changed.'),
            'about.html': page('About', `        <h1>About</h1>
        <p>One style sheet, many pages: the look is written once.</p>`),
            'contact.html': page('Contact', `        <h1>Contact</h1>
        <p>school@example.com</p>`),
            'css/style.css': STYLE,
        },
    },
    {
        id: 'ui_site_nav',
        category: 'design2',
        linkmode: 'manual',
        files: {
            'index.html': page('Home', `        <h1>Our club</h1>
        <p>Use the navigation bar above to move between the pages. The address above the preview shows where you are.</p>
        <p><a href="about.html#history">Read the history of the club</a></p>`,
            'add a page gallery.html with the same navigation and a link to it in every page.'),
            'about.html': page('About', `        <h1>About</h1>
        <h2 id="history">History</h2>
        <p>The club was founded in 2010.</p>
        <h2 id="team">Team</h2>
        <p>Twelve members.</p>
        <p><a href="#top">Back to the top</a> | <a href="index.html">Home</a></p>`),
            'contact.html': page('Contact', `        <h1>Contact</h1>
        <p><a href="mailto:club@example.com">club@example.com</a></p>`),
            'css/style.css': `${STYLE}
a[href^="mailto:"] {
    font-weight: bold;
}
`,
        },
    },
    {
        id: 'ui_portfolio',
        category: 'design2',
        linkmode: 'manual',
        files: {
            'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Portfolio</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <header class="hero">
        <h1>Ana Marković</h1>
        <p>Student of information technology</p>
        <nav>
            <a href="index.html">Home</a>
            <a href="projects.html">Projects</a>
            <a href="about.html">About me</a>
        </nav>
    </header>
    <main>
        <h2>Hello!</h2>
        <p>This is my portfolio. Press the button to see the year of the last change.</p>
        <button type="button" id="year">Show the year</button>
        <p id="out"></p>
    </main>
    <!-- Task: write your own name and a sentence about yourself, and change the colours of the hero in css/style.css. -->
    <script src="js/app.js"></script>
</body>
</html>
`,
            'about.html': `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>About me</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <header class="hero">
        <h1>About me</h1>
        <nav>
            <a href="index.html">Home</a>
            <a href="projects.html">Projects</a>
            <a href="about.html">About me</a>
        </nav>
    </header>
    <main>
        <p>I like web design and I am learning HTML, CSS and JavaScript.</p>
    </main>
</body>
</html>
`,
            'projects.html': `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Projects</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <header class="hero">
        <h1>Projects</h1>
        <nav>
            <a href="index.html">Home</a>
            <a href="projects.html">Projects</a>
            <a href="about.html">About me</a>
        </nav>
    </header>
    <main class="cards">
        <article>
            <h2>School website</h2>
            <p>Three pages with a shared style sheet.</p>
        </article>
        <article>
            <h2>Timetable</h2>
            <p>A table with a coloured header.</p>
        </article>
        <article>
            <h2>Quiz</h2>
            <p>A form with radio buttons.</p>
        </article>
    </main>
</body>
</html>
`,
            'css/style.css': `body {
    font-family: system-ui, sans-serif;
    margin: 0;
    color: #212529;
}

.hero {
    padding: 1.5rem 1rem;
    background: linear-gradient(135deg, #4c6ef5, #15aabf);
    color: #fff;
}

.hero h1 {
    margin: 0;
}

nav {
    display: flex;
    gap: 1rem;
    margin-top: 0.75rem;
}

nav a {
    color: #fff;
}

main {
    padding: 1rem;
}

.cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: 1rem;
}

.cards article {
    border: 1px solid #ced4da;
    border-radius: 8px;
    padding: 0.75rem;
}
`,
            'js/app.js': `document.getElementById('year').addEventListener('click', function() {
    document.getElementById('out').textContent = 'Last change: ' + new Date().getFullYear();
});
`,
        },
    },
];
