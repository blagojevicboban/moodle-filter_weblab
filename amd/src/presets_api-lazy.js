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
 * Exercises that talk to the fake REST API of the preview (see engine/api): the API is part of the exercise.
 *
 * @module     filter_weblab/presets_api-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

export const API_PRESETS = [
    {
        id: 'js_fetch_todo',
        category: 'prog3',
        files: {
            html: `<main>
    <h1>To do</h1>
    <form id="add">
        <label>New task <input name="title" required></label>
        <button>Add</button>
    </form>
    <ul id="list"></ul>
</main>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    margin: 1rem;
}

li {
    margin: 0.25rem 0;
}

li.done span {
    text-decoration: line-through;
}
`,
            js: `const list = document.getElementById('list');

async function load() {
    const response = await fetch('/api/todos');
    const todos = await response.json();
    list.replaceChildren();
    todos.forEach(function(todo) {
        const item = document.createElement('li');
        item.className = todo.done ? 'done' : '';
        const label = document.createElement('span');
        label.textContent = todo.title;
        const remove = document.createElement('button');
        remove.textContent = 'Delete';
        remove.addEventListener('click', async function() {
            await fetch('/api/todos/' + todo.id, {method: 'DELETE'});
            load();
        });
        item.append(label, ' ', remove);
        list.append(item);
    });
}

document.getElementById('add').addEventListener('submit', async function(event) {
    event.preventDefault();
    const title = event.target.title.value;
    await fetch('/api/todos', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({title: title, done: false}),
    });
    event.target.reset();
    load();
});

load();

// Task: add a checkbox to every task. Send PATCH /api/todos/<id> with {done: true} when it is checked.
`,
        },
        api: {
            delay: 300,
            data: {
                todos: [
                    {id: 1, title: 'Read the lesson', done: true},
                    {id: 2, title: 'Write the HTML', done: false},
                    {id: 3, title: 'Call the API', done: false},
                ],
            },
        },
    },
    {
        id: 'js_fetch_contacts',
        category: 'prog3',
        files: {
            html: `<main>
    <h1>Contacts</h1>
    <label>Search <input id="search" type="search"></label>
    <p id="status" role="status"></p>
    <table>
        <thead><tr><th>Name</th><th>City</th><th>Phone</th></tr></thead>
        <tbody id="rows"></tbody>
    </table>
</main>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    margin: 1rem;
}

th, td {
    padding: 0.25rem 0.75rem;
    text-align: left;
}
`,
            js: `const rows = document.getElementById('rows');
const status = document.getElementById('status');

async function load(text) {
    status.textContent = 'Loading...';
    const response = await fetch('/api/contacts?q=' + encodeURIComponent(text) + '&_sort=name');
    const contacts = await response.json();
    rows.replaceChildren();
    contacts.forEach(function(contact) {
        const row = rows.insertRow();
        row.insertCell().textContent = contact.name;
        row.insertCell().textContent = contact.city;
        row.insertCell().textContent = contact.phone;
    });
    status.textContent = response.headers.get('x-total-count') + ' contacts';
}

document.getElementById('search').addEventListener('input', function(event) {
    load(event.target.value);
});

load('');

// Task: show the message "No contacts found." when the list is empty, and show it without the table header.
`,
        },
        api: {
            delay: 400,
            data: {
                contacts: [
                    {id: 1, name: 'Ana Petrovic', city: 'Nis', phone: '018 111 222'},
                    {id: 2, name: 'Marko Jovanovic', city: 'Beograd', phone: '011 222 333'},
                    {id: 3, name: 'Jelena Ilic', city: 'Nis', phone: '018 333 444'},
                    {id: 4, name: 'Petar Nikolic', city: 'Novi Sad', phone: '021 444 555'},
                ],
            },
        },
    },
    {
        id: 'js_fetch_movies',
        category: 'prog3',
        files: {
            html: `<main>
    <h1>Movies</h1>
    <form id="login">
        <label>User <input name="username" value="ana"></label>
        <label>Password <input name="password" type="password" value="ana1"></label>
        <button>Log in</button>
    </form>
    <p id="message" role="status">You are not logged in.</p>
    <ol id="movies"></ol>
    <button id="remove" type="button">Delete the first movie</button>
</main>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    margin: 1rem;
}

label {
    margin-right: 0.5rem;
}
`,
            js: `const message = document.getElementById('message');
let token = null;

async function load() {
    const response = await fetch('/api/movies?_sort=rating&_order=desc');
    const movies = await response.json();
    const list = document.getElementById('movies');
    list.replaceChildren();
    movies.forEach(function(movie) {
        const item = document.createElement('li');
        item.textContent = movie.title + ' (' + movie.rating + ')';
        list.append(item);
    });
}

document.getElementById('login').addEventListener('submit', async function(event) {
    event.preventDefault();
    const response = await fetch('/api/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username: event.target.username.value, password: event.target.password.value}),
    });
    const data = await response.json();
    if (response.ok) {
        token = data.token;
        message.textContent = 'Logged in as ' + data.user.username + ' (' + data.user.role + ').';
    } else {
        message.textContent = data.error;
    }
});

document.getElementById('remove').addEventListener('click', async function() {
    const response = await fetch('/api/movies/1', {
        method: 'DELETE',
        headers: token ? {Authorization: 'Bearer ' + token} : {},
    });
    message.textContent = response.status + ' ' + response.statusText;
    load();
});

load();

// Task: log in as ivo (password ivo1). Which status does the delete button get now, and why? Show the reason from the response.
`,
        },
        api: {
            delay: 200,
            data: {
                movies: [
                    {id: 1, title: 'The Matrix', rating: 8.7},
                    {id: 2, title: 'Spirited Away', rating: 8.6},
                    {id: 3, title: 'Parasite', rating: 8.5},
                ],
            },
            auth: {
                users: [
                    {username: 'ana', password: 'ana1', role: 'admin'},
                    {username: 'ivo', password: 'ivo1', role: 'user'},
                ],
                rules: {movies: {DELETE: 'admin', POST: 'admin', PUT: 'admin', PATCH: 'admin'}},
            },
        },
    },
];
