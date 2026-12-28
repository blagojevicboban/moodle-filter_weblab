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
 * Exercises with Vue 3: templates in the HTML, directives, reactive state and a request to the fake REST API.
 *
 * @module     filter_weblab/presets_vue-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

export const VUE_PRESETS = [
    {
        id: 'vue_counter',
        category: 'libs',
        libs: ['vue'],
        files: {
            html: `<div id="app">
    <h1>Counter</h1>
    <p>Count: {{ count }}</p>
    <button @click="count++">Add one</button>
    <p v-if="count >= 5">That is a lot of clicks.</p>
</div>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    margin: 1rem;
}

button {
    padding: 0.4rem 0.8rem;
}
`,
            js: `const {createApp, ref} = Vue;

createApp({
    setup() {
        const count = ref(0);
        return {count};
    },
}).mount('#app');

// Task: add a Reset button that sets the count back to 0, and show the text "Even" or "Odd" next to the count.
`,
        },
    },
    {
        id: 'vue_todo',
        category: 'libs',
        libs: ['vue'],
        files: {
            html: `<div id="app">
    <h1>To do</h1>
    <form @submit.prevent="add">
        <label>New task <input v-model.trim="title" required></label>
        <button>Add</button>
    </form>
    <ul>
        <li v-for="task in tasks" :key="task.id" :class="{done: task.done}">
            <label>
                <input type="checkbox" v-model="task.done">
                <span>{{ task.title }}</span>
            </label>
        </li>
    </ul>
    <p>{{ left }} left</p>
</div>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    margin: 1rem;
}

li.done span {
    text-decoration: line-through;
}
`,
            js: `const {createApp, ref, computed} = Vue;

createApp({
    setup() {
        const tasks = ref([
            {id: 1, title: 'Read the lesson', done: true},
            {id: 2, title: 'Write a component', done: false},
        ]);
        const title = ref('');
        const left = computed(() => tasks.value.filter((t) => !t.done).length);

        function add() {
            tasks.value.push({id: Date.now(), title: title.value, done: false});
            title.value = '';
        }

        return {tasks, title, left, add};
    },
}).mount('#app');

// Task: add a Delete button to every task that removes it from the list.
`,
        },
    },
    {
        id: 'vue_fetch',
        category: 'prog3',
        libs: ['vue'],
        files: {
            html: `<div id="app">
    <h1>Movies</h1>
    <input v-model="search" placeholder="Search" aria-label="Search">
    <p v-if="loading">Loading...</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <ul v-else>
        <li v-for="m in shown" :key="m.id">{{ m.title }} ({{ m.year }}), rating {{ m.rating }}</li>
    </ul>
</div>
`,
            css: `body {
    font-family: system-ui, sans-serif;
    margin: 1rem;
}
`,
            js: `const {createApp, ref, computed, onMounted} = Vue;

createApp({
    setup() {
        const movies = ref([]);
        const loading = ref(true);
        const error = ref('');
        const search = ref('');

        onMounted(async () => {
            try {
                const response = await fetch('/api/movies');
                if (!response.ok) {
                    throw new Error('The server answered ' + response.status);
                }
                movies.value = await response.json();
            } catch (e) {
                error.value = e.message;
            }
            loading.value = false;
        });

        const shown = computed(() => movies.value.filter((m) => m.title.toLowerCase().includes(search.value.toLowerCase())));
        return {loading, error, search, shown};
    },
}).mount('#app');

// Task: sort the movies by rating, the best first, before they are shown.
`,
        },
        api: {
            delay: 400,
            data: {
                movies: [
                    {id: 1, title: 'The Matrix', year: 1999, rating: 8.7},
                    {id: 2, title: 'Inception', year: 2010, rating: 8.8},
                    {id: 3, title: 'Arrival', year: 2016, rating: 7.9},
                    {id: 4, title: 'Interstellar', year: 2014, rating: 8.6},
                ],
            },
        },
    },
];
