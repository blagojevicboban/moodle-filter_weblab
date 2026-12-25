# WebLab filter for Moodle (filter_weblab)

**Website:** [WebLab on CodeLab Edu](https://codelabedu.com/html-css-javascript-sandbox-moodle) · [playground](https://codelabedu.com/play-weblab) · [free question packs](https://codelabedu.com/packs)

WebLab turns an embedded exercise into a live web programming sandbox: HTML, CSS and JavaScript files in a CodeMirror
editor with tabs, a preview that updates as you type (Auto-run) or on Run, a Desktop / Tablet / Mobile width switch, a
Flexbox/Grid layout inspector, a live accessibility checker (seven rules including WCAG contrast), a console, offline
jQuery, Bootstrap, Tailwind CSS, React and Vue packs and 74 built-in exercises. An element inspector, an HTML check that underlines the problems in the editor and a canvas coordinate
grid help to find out why a page looks the way it does.

**Status: 0.14.3 alpha.** The tools run in the preview (`engine/tools.js`, `engine/element.js`, `engine/canvas.js`); the
filter also measures the browser checks of `qtype_weblab` (`engine/probe.js`).

## What's New in v0.14.3

Media paths written by the JavaScript of an exercise (`img.src = 'img/a.png'`, `setAttribute('src', ...)`, also for audio, video, source and poster) now resolve to the media files, like the paths in the HTML.

## Earlier: v0.14.2

A picture, sound, video or frame from a host that is not allowed now shows a console message with the address, instead of an
empty box.

## Earlier: v0.14.0

Import .zip: a site exported with Download .zip (or any folder of html, css and js files with index.html) can be loaded back
into an exercise of several files. Files that a site cannot hold (images, text files, oversized files) are listed as not imported.

## Earlier: v0.13.0

React with JSX: the React pack now compiles JSX in the page before it runs (Sucrase 3.35.1, bundled, error lines kept), so
textbook code works as it is. Three new exercises: React to-do list, React with a hash router and React with fetch to the fake API
(70 exercises). A click on a `#...` link in a one-file exercise now moves inside the page instead of reloading it.

## Earlier: v0.12.0

- A fake REST API inside the preview (like json-server): fetch and XMLHttpRequest to `/api/...` are answered from memory,
  with filters, sorting, pages, login with a token, roles and a delay. The panel Network lists the requests. Three new
  exercises (Fetch: to-do list, contacts, login and roles). See the section REST API below.

## What's New in v0.11.0

- Media files in an exercise (images, audio, video as data URIs, each with a source), the exercise My data, and the
  setting Allowed hosts for images, media and frames (empty by default). See the section Media below.

## What's New in v0.10.1

- Three exercises that are sites of several files: external style sheet, site navigation and portfolio.

## What's New in v0.10.0

- **Dialogs, cookies and storage, form requests:** `alert`, `confirm` and `prompt` show a dialog inside the preview;
  `document.cookie`, `localStorage` and `sessionStorage` work and are listed in a panel; a submitted form shows the
  request a browser would make. Two new exercises. In a site the form also opens the page named by its `action`, and
  that page reads the fields from `location.search` (GET forms).

## What's New in v0.6.0

- **Sites of several files:** pages, style sheets and scripts in folders, linked to each other, with a file list, back
  and forward.

## What's New in v0.5.2

- The **tasks** of the built-in exercises are shown in Serbian to Serbian users.

## What's New in v0.5.1

- **Check HTML** underlines the problems in the editor; a click on a problem goes to its place.

## What's New in v0.5.0

- **Inspect element:** box model, computed values and the CSS rules that win or lose, like the F12 tools of a browser.
- **Check HTML:** the mistakes a browser repairs silently, with line numbers.
- **Canvas grid** and ten canvas exercises.
- **29 new exercises** in the groups *Web design 2* and *Web programming 3* of the curriculum 2024.

## Sites of several files

`files` may be a map of paths instead of `{html, css, js}`:

```json
{"schema": "weblab-v1", "linkmode": "manual", "tabs": {"css/style.css": "readonly"},
 "files": {"index.html": "<a href=\"html/contact.html\">Contact</a>", "html/contact.html": "<h1>Contact</h1>",
           "css/style.css": "h1 { color: navy; }"}}
```

At most 30 files of the types `html`, `css` and `js`, 256 KB each and 1 MB together; `index.html` always exists.
`<link rel="stylesheet">` and `<script src>` that name a file of the site are written into the page before it runs,
links between pages open the other page, and nothing is loaded from a URL. With `linkmode` `auto` (default)
`style.css` and `script.js` are added to a page that does not link them.

## Media

The teacher adds files in the dialog (plugin tiny_weblab). A file gets a path such as `img/photo.png` and is used in
the page as `<img src="img/photo.png">`, `<audio src="...">`, `<video poster="...">` or `url(...)` in a style sheet (the
path is relative to the page or the style sheet that holds it). The preview receives the file as a data URI. Limits: 12
files, 200 KB each, 700 KB together; types png, jpg, gif, webp, mp3, ogg, wav, mp4, webm. A path that JavaScript builds
(`img.src = 'img/a.png'`) is replaced too. Write where each file comes from in the field Source and licence.

The setting **Allowed hosts** lists hosts (one per line) the preview may load images, audio, video and frames from over
HTTPS. It is empty by default; nothing else of the policy changes.

To check media in a question (qtype_weblab) use the existing checks on the code the student wrote, which keeps the
original paths: `dom_exists` with `img[src="img/photo.png"]`, `dom_attr` for `alt`, or `a11y_check`. There is no separate
media check.

## REST API

The configuration of an exercise may have an `api`:

```json
{"api": {
  "delay": 300,
  "data": {"todos": [{"id": 1, "title": "Read", "done": false}]},
  "auth": {
    "users": [{"username": "ana", "password": "ana1", "role": "admin"}],
    "rules": {"todos": {"DELETE": "admin", "POST": "auth"}}
  }
}}
```

`fetch('/api/todos')` and `XMLHttpRequest` to `/api/...` are answered inside the page: `GET /api/todos`, `GET /api/todos/3`,
`POST`, `PUT`, `PATCH`, `DELETE`, filters `?done=true`, `_gte`, `_lte`, `_ne`, `q`, `_sort`, `_order`, `_limit`, `_page`.
Statuses: 200, 201, 204, 400, 401, 403, 404, 405, 409. `POST /api/login` with `{username, password}` gives a token for the
header `Authorization: Bearer ...`; `GET /api/me` says who it is. A rule is `auth` (any logged-in user) or a role (or a
list of roles) for a method (`*` for all). The rule `owner` (alone or with roles, `["admin", "owner"]`) lets a logged-in
user use only the items whose field `owner` is their name: the list shows only those, other items answer 403, `POST` writes
the name into `owner`, `PUT` and `PATCH` cannot change it. `headers` (for example
`{"Access-Control-Allow-Origin": "https://school.test"}`) are added to every response and show in the Network panel (not
`Content-Type`, `Content-Length`, `Set-Cookie`, `Location`, `X-Total-Count`). Limits: 10 resources, 200 items each, 100 KB. The data start again on every run.
Requests to any other address stay blocked by the policy of the page. The teacher writes the JSON in the dialog.

## Security of the preview

- A page that loads the Vue pack also gets `'unsafe-eval'` in `script-src`: Vue compiles the templates of the HTML with
  `new Function`. The page still has no network and an opaque origin; a page without that pack keeps the strict policy.
- The preview is an iframe with `sandbox="allow-scripts allow-forms"` only: an opaque origin, so student code cannot
  reach Moodle cookies, the Moodle page or its storage, and cannot open popups. `allow-forms` is there so that the
  `submit` event fires; a form still reaches nothing (`form-action 'none'`, and the bridge cancels the event and shows
  the request instead). alert, confirm and prompt are drawn inside the page, and `document.cookie`, `localStorage` and
  `sessionStorage` are kept in memory.
- A Content-Security-Policy meta element is the first element of the preview: no network requests at all
  (`default-src 'none'`, only inline code, `data:` and `blob:` images and fonts, `base-uri 'none'`, `form-action 'none'`).
- Loops in student JavaScript are instrumented (Acorn) and stopped after one second; a watchdog reports a preview that
  stops answering. A page that navigates away (location, meta refresh, a link) is detected and removed, and so is a
  page with more than 50,000 elements.
- Libraries never come from a CDN: the packs in `thirdparty/packs` are read by the Moodle page and put inline.

## Embedding

```html
<div class="weblab-embed" data-weblab="1" data-config='{"schema":"weblab-v1","files":{"html":"<p>Hi</p>","css":"","js":""}}'></div>
```

The TinyMCE plugin `tiny_weblab` inserts such blocks. Other fields of the `weblab-v1` configuration:

- `tabs`: `editable`, `readonly` or `hidden` per file (`html`, `css`, `js`).
- `viewport`: `desktop`, `tablet` or `mobile`.
- `libs`: library packs, `jquery` and `bootstrap`. The administrator chooses the allowed ones in the filter settings.
- `preset`: start from a built-in exercise instead of giving `files`, for example `"preset": "css_grid_cards"`.
- `autorun`: `false` turns Auto-run off at the start.

## Built-in exercises

HTML (6): semantic article, table with a header, sign-up form, accessible image gallery, nested lists and navigation,
expandable FAQ and glossary. CSS (9): box model, Flexbox navigation bar, Flexbox cards, CSS Grid cards, Grid dashboard
(`grid-template-areas`), mobile-first media query, CSS variables and dark mode, sticky header and badges, transitions
and keyframes. JavaScript (10): click counter, price and VAT calculator, to-do list, live table filter, form validation
with messages, modal dialog, accessible tabs, vanilla JS accordion, gallery with lightbox, mock JSON list and filter.
Libraries (4): jQuery accordion, Bootstrap cards, Tailwind cards, React counter. React (3): to-do list, router, fetch.

Web design 2, curriculum 2024 (30), three of them sites of several files (external style sheet, site navigation, portfolio):
 Cyrillic and Latin script, style in the element and in the page, lists, links
inside a page, timetable, news, CSS shapes, animated robot, quiz form, sum of two numbers, picture switcher, quiz with
points, food order, ten canvas exercises (rectangles, robot, fence, paths, arcs, styles, text, images, geometric solid,
small game), portfolio with Flexbox, gallery with Grid, three screen sizes.

Web programming 3, curriculum 2024 (4): moving through the DOM, event propagation, dialogs (alert, confirm, prompt),
cookies and storage.

## Requirements

Moodle 4.5 to 5.3, PHP 8.2 or later.

## Support the project

This plugin is free and open source, and every feature in it stays free. If it is useful in your teaching, you can support its development:

- [Sponsor on GitHub](https://github.com/sponsors/blagojevicboban)
- [Donate via PayPal](https://paypal.me/blagojevicboban)

A donation is voluntary. It does not unlock features or buy support. Bug reports and ideas are just as welcome in the issue tracker of this repository.

## License

GNU GPL v3 or later. Bundled MIT libraries, see `thirdpartylibs.xml`: Acorn (`thirdparty/acorn`), CodeMirror 6
(`thirdparty/codemirror`, built by `devtools/weblab-codemirror/build.sh` of the development repository), jQuery,
Bootstrap, Tailwind CSS and React with htm (`thirdparty/packs`).
