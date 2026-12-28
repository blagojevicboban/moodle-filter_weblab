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
 * React exercises with JSX (the filter turns JSX into React.createElement calls before the script runs).
 *
 * @module     filter_weblab/presets_react-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

export const REACT_PRESETS = [
    {
        id: 'react_todo',
        category: 'libs',
        libs: ['react'],
        files: {
            html: `<div id="root"></div>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    margin: 1rem;
}

li.done span {
    text-decoration: line-through;
}
`,
            js: `const {useState} = React;

function Task({task, onToggle}) {
    return (
        <li className={task.done ? 'done' : ''}>
            <label>
                <input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} />
                <span>{task.title}</span>
            </label>
        </li>
    );
}

function App() {
    const [tasks, setTasks] = useState([
        {id: 1, title: 'Read the lesson', done: true},
        {id: 2, title: 'Write a component', done: false},
    ]);
    const [title, setTitle] = useState('');

    function toggle(id) {
        setTasks(tasks.map((t) => (t.id === id ? {...t, done: !t.done} : t)));
    }

    function add(event) {
        event.preventDefault();
        setTasks([...tasks, {id: Date.now(), title, done: false}]);
        setTitle('');
    }

    return (
        <main>
            <h1>To do</h1>
            <form onSubmit={add}>
                <label>New task <input value={title} onChange={(e) => setTitle(e.target.value)} required /></label>
                <button>Add</button>
            </form>
            <ul>
                {tasks.map((t) => <Task key={t.id} task={t} onToggle={toggle} />)}
            </ul>
            <p>{tasks.filter((t) => !t.done).length} left</p>
        </main>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);

// Task: add a Delete button to every task. Pass an onDelete function to Task as a prop.
`,
        },
    },
    {
        id: 'react_router',
        category: 'libs',
        libs: ['react'],
        files: {
            html: `<div id="root"></div>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    margin: 1rem;
}

nav a {
    margin-right: 1rem;
}

nav a.current {
    font-weight: bold;
}
`,
            js: `const {useState, useEffect} = React;

// A tiny router: the page is chosen by the part of the address after the # sign.
function useRoute() {
    const [route, setRoute] = useState(location.hash.slice(1) || '/');
    useEffect(() => {
        const change = () => setRoute(location.hash.slice(1) || '/');
        window.addEventListener('hashchange', change);
        return () => window.removeEventListener('hashchange', change);
    }, []);
    return route;
}

function Link({to, route, children}) {
    return <a href={'#' + to} className={route === to ? 'current' : ''}>{children}</a>;
}

function Home() {
    return <p>Welcome. Use the menu to visit the other pages.</p>;
}

function About() {
    return <p>This page is part of a single page application.</p>;
}

function App() {
    const route = useRoute();
    const pages = {'/': <Home />, '/about': <About />};
    return (
        <div>
            <nav>
                <Link to="/" route={route}>Home</Link>
                <Link to="/about" route={route}>About</Link>
            </nav>
            <h1>{route === '/' ? 'Home' : route.slice(1)}</h1>
            {pages[route] || <p>Page not found.</p>}
        </div>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);

// Task: add a Contact page with its own link and a short text.
`,
        },
    },
    {
        id: 'react_fetch',
        category: 'prog3',
        libs: ['react'],
        files: {
            html: `<div id="root"></div>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    margin: 1rem;
}

.error {
    color: #b00020;
}
`,
            js: `const {useState, useEffect} = React;

function Movies() {
    const [movies, setMovies] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        fetch('/api/movies')
            .then((response) => response.json())
            .then(setMovies)
            .catch(() => setError('Could not load the movies.'));
    }, []);

    if (error) {
        return <p className="error">{error}</p>;
    }
    if (!movies) {
        return <p>Loading...</p>;
    }
    return (
        <ul>
            {movies.map((m) => <li key={m.id}>{m.title}, rating {m.rating}</li>)}
        </ul>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <main>
        <h1>Movies</h1>
        <Movies />
    </main>
);

// Task: sort the movies by rating, the best first, before they are shown.
`,
        },
        api: {
            delay: 500,
            data: {
                movies: [
                    {id: 1, title: 'The Matrix', rating: 8.7},
                    {id: 2, title: 'Spirited Away', rating: 8.6},
                    {id: 3, title: 'Parasite', rating: 8.5},
                    {id: 4, title: 'Arrival', rating: 7.9},
                ],
            },
        },
    },
];
