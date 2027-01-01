# Changelog

## 1.0.0 (2027010100), 2027-01-01

- Graduated from beta to `MATURITY_STABLE` (1.0.0).
- Added optional `local_labtutor` floating Socratic tutor integration (`kind: weblab`).

## 0.18.2 (2026122801), 2026-12-28

- Added: `console.table()` prints a table in the console of the exercise.
- Fixed: the input fields of the exercises To-do list, Live table filter, React to-do and Vue to-do have a label, and the text of Gallery with CSS Grid has enough contrast, so these exercises pass their own accessibility check.

## 0.18.1 (2026122800), 2026-12-28

- Fixed: on the pages of an assignment (submission, grader, description, and the TinyMCE dialog there) the preview was only a few pixels wide, because the style sheet of the assignment module also matched the separator between the panes.
- Fixed: Class view always showed "The copies could not be loaded". It now also lists the students who have not started, and with separate groups the limit of copies counts only the students of the teacher's groups.
- Fixed: the preview was removed with "The preview stopped responding" after the browser tab had been in the background.
- Fixed: the Dark mode button did nothing, and the dark theme of the page was not followed.
- Fixed: an error while the page runs shows the line of the student's file (also in scripts of a site and inside the HTML), not the line of the whole preview document.
- Fixed: the accessibility check reported a contrast of 1:1 for colours written as `oklch()`, such as those of Tailwind.

## 0.18.0 (2026122700), 2026-12-27

- Compact toolbar: secondary inspectors and ZIP tools are grouped under a Tools menu, freeing horizontal space on smaller screens and in graders.
- Resizable split pane: drag the separator (or use arrow keys) between the editor and preview panes (25% to 75%).
- Dark mode toggle (persisted in localStorage, following the page theme by default) with Bootstrap 5 CSS variables and dark CodeMirror styling.
- Keyboard shortcuts (Ctrl/Cmd+Enter to run, Ctrl/Cmd+Shift+F to format) and a zero-dependency HTML/CSS/JS code formatter.
- Clickable JavaScript syntax, runtime and loop error lines in the console that jump to the line and underline it in the editor.
- Deduplicated AMD viewer initialisation when multiple WebLab embeds appear on the same page.
- Raised maturity to beta; updated Privacy description and plugin family links.

## 0.17.3 - 2026-12-20

- Faster pages on the whole site: the internal modules are no longer part of the JavaScript that Moodle loads on every page (first.js). They are loaded only on pages that use the plugin.

## 0.17.2 (2026121500), 2026-12-15

- Fixed: the Tailwind exercises were refused on sites where the saved list of allowed libraries did not contain Tailwind (the demo and book sites). The upgrade adds Tailwind once to a saved list. An administrator can still untick it in the settings of the filter.

## 0.17.1 (2026121400), 2026-12-14

- Fixed: on a site where the list of allowed libraries had been saved before React and Vue existed, those packs were refused ("library react is not available", then `htm is not defined`). The upgrade adds `react` and `vue` to a saved list once; an admin can still untick them.

## 0.17.0 (2026120716), 2026-12-13

- New library pack Vue 3.5.47 (the global build with the template compiler, offline) and three exercises: Vue: counter, Vue: to-do list, Vue: movies from an API. A page that loads the pack gets `'unsafe-eval'` in its `script-src`, because Vue compiles the templates of the HTML with `new Function`; the preview has no network and an opaque origin, and a page without the pack keeps the strict policy. 74 exercises.

## 0.16.0 (2026120715), 2026-12-13

- Fake REST API: the rule `owner` (a user sees and changes only the items with their name in `owner`; `["admin", "owner"]` gives an admin everything), and `headers` that are added to every response (for example `Access-Control-Allow-Origin`).

## 0.15.0 (2026120714), 2026-12-13

- Import .zip also reads the picture, sound and video files of the archive when the author edits the exercise (the dialog of tiny_weblab): they become media files within the usual limits (12 files, 200 KB each, 700 KB together); files over a limit are listed as not imported. Students still cannot add media.
- In a site, a form that the page does not handle opens the page its `action` names (no action: the same page). The fields reach that page as the query: `location.search`, `window.location.search` and `document.location.search` read what the form sent (GET; a POST form shows the request and opens the page without a query). The address bar shows the query. The inline scripts of a site page (without `src`) now get the loop guard and this shim like linked scripts.

## 0.14.4 (2026120713), 2026-12-13

- New exercise Video player (`ui_my_video`): a `video` with controls, a poster and a 3 second WebM clip (25 KB) stored as media files. 71 exercises.
- README: how to check media in a question (the existing `dom_exists`, `dom_attr` and `a11y_check` checks work on the original paths).

## 0.14.3 (2026120712), 2026-12-07

- A media path that the JavaScript of the exercise writes to src or poster (property or setAttribute, on img, audio, video
  and source) is replaced with the data URI of the media file, as the paths in the HTML and CSS already were. In a site the
  path is relative to the folder of the page. Paths that are not media files are left as they are. Text values built with
  innerHTML and style properties are not covered.

## 0.14.2 (2026120711), 2026-12-07

- A picture, sound, video or frame from a host that is not allowed no longer fails silently: the console shows
  "Blocked: <address> is not an allowed host", with a hint to ask the administrator or to use the Media files pane.
  The bridge listens to the policy violation event of the preview and passes http and https addresses only.

## 0.14.1 (2026120710), 2026-12-07

- For the checks of qtype_weblab: probes cookie_set, storage_item and form_request. The hidden page gets the shims (cookies and
  storage in memory, forms), clicks and types, and reports the cookies, the items of localStorage and sessionStorage, and the
  forms the page tried to send (`window.__weblabRequests`, the last 20).

## 0.14.0 (2026120709), 2026-12-07

- Import of a .zip file into an exercise of several files (button "Import .zip" next to "Download .zip"). The archive is read in
  the browser (stored or deflated entries, nothing is sent anywhere): one folder around the site is removed, only html, css
  and js text files with valid paths are kept, at most 30 files and the size limits of a site; everything else is listed as
  not imported. A zip that lies about its sizes is stopped while it is inflated. Reset goes back to the exercise.

## 0.13.0 (2026120708), 2026-12-07

- React with JSX. When the React pack is on, the JavaScript file is compiled by Sucrase 3.35.1 (bundled in thirdparty/sucrase,
  loaded only for React exercises) before the loop guard and the run; line numbers of errors stay the same.
- Three new exercises: React: to-do list, React: pages with a hash router, React: movies from the fake API (70 exercises).
- Fix: a click on a link to `#...` in a one-file exercise reloaded the page and the preview was removed as a navigation;
  the bridge now sets location.hash.

## 0.12.1 (2026120707), 2026-12-07

- For the checks of qtype_weblab: the page of an exercise with an API keeps the state, the log of requests and the number
  of unanswered requests (read by the hidden pages that measure api_state and api_requests). runProbes normalises the
  api of the question. API probes run in a page of their own and may take up to 12 seconds.

## 0.12.0 (2026120706), 2026-12-07

- Fake REST API in the preview. An exercise may have an api in its configuration: resources with start data, an optional
  delay and optional users and rules. fetch and XMLHttpRequest calls to /api/... are answered inside the page from memory,
  like json-server: GET, POST, PUT, PATCH and DELETE, filters (done=true, _gte, _lte, _ne, q), _sort, _order, _limit and
  _page with the header x-total-count, and the statuses 200, 201, 204, 400, 401, 403, 404, 405 and 409. Nothing is sent
  to the network and the policy of the page does not change. The data start again on every run.
- Login and roles: POST /api/login gives a token, GET /api/me tells who it is, and a rule per resource and method asks
  for any logged-in user or for a role (401 without a token, 403 for the wrong role).
- New panel Network: every request of the page with method, address, status, time, headers and bodies. The exercise shows
  its endpoints and users to students; the dialog of the teacher has a field with the API as JSON.
- Three new exercises: Fetch: to-do list, Fetch: search contacts, and Fetch: login and roles (67 exercises).
## 0.11.0 (2026120705), 2026-12-07

- Media files: a teacher adds images (png, jpg, gif, webp), audio (mp3, ogg, wav) and video (mp4, webm) to an
  exercise in the dialog of Insert WebLab exercise. Each file has a path (img/photo.png) used in src, poster and url();
  the preview gets the file as a data URI, so nothing is loaded from the network. At most 12 files, 200 KB each and
  700 KB together. SVG is not accepted (it can carry script).
- Every media file has a field Source and licence; the student sees the sources under the exercise. Download .zip
  writes the media as real files.
- Setting Allowed hosts for images, media and frames (empty by default): the listed hosts (HTTPS only) are added to
  img-src, media-src and frame-src of the preview, nothing else. This is the only way an exercise reaches the network;
  every host lets the code of every exercise send requests to it.
- New exercise My data (a portrait and a sound; 64 exercises). The configuration has an optional key media.
- Dialog and class view of tiny_weblab 0.5.0 and qtype_weblab 0.7.0 pass the allowed hosts to the preview.

## 0.10.1 (2026120704), 2026-12-07

- Three new exercises that are sites of several files: External style sheet, Site navigation and Portfolio (63 exercises).
  Built-in exercises may now be a map of paths; their task comments are translated like those of the other exercises.

## 0.10.0 (2026120703), 2026-12-07

- alert, confirm and prompt work: the page shows a dialog inside the preview. alert returns at once; confirm and prompt
  return a Promise (use await), and the console says so once. Two new exercises: Dialogs, and Cookies and storage.
- document.cookie, localStorage and sessionStorage work in memory (expires, max-age, path, deleting). The panel
  Cookies and storage lists them; they stay over Run and are cleared by Reset or Delete the data.
- A form that the page does not handle is not sent: the panel Request of the form shows the method, address, encoding,
  body and the name and value of every field. The Quiz form exercise has a submit button.
- The preview iframe now has sandbox="allow-scripts allow-forms". Without allow-forms the browser never fires the
  submit event. A form still reaches nothing: the policy has form-action 'none' and the bridge cancels the event
  (POC 24/24, including form.submit() and requestSubmit()).

## 0.9.0 (2026120702), 2026-12-07

- Library packs Tailwind CSS 4.3.5 (the browser build, which makes the styles of the classes in the page) and React 18.3.1
  with htm 3.1.1 (JSX-like templates without a build step; React 19 has no browser build). Both are offline, under the
  same whitelist as jQuery and Bootstrap; an administrator who saved the whitelist before must tick them.
- Two new exercises: Tailwind cards and React counter (58 exercises).

## 0.8.0 (2026120701), 2026-12-07

- Download .zip: the student saves the exercise as plain files; a site keeps its folders, a simple exercise becomes
  index.html with style.css and script.js. Libraries are not included.

## 0.7.0 (2026120700), 2026-12-07

- Class view: the teacher sees the copies of an exercise that students changed and shows one large; names can be hidden.
- Students keep their own copy on the server and continue on another device.
- Restore original brings back the starting state of the exercise and removes the server copy.
- Follow the teacher: the teacher broadcasts an exercise live; students follow it, take a copy or stop following.
- New capabilities viewclasswork, sharework and broadcast, privacy provider and a cleanup task for the stored copies.

## 0.6.0 (2026120600), 2026-12-06

- Sites of several files: `files` in `weblab-v1` may be a map of paths (at most 30 `.html`, `.css` and `.js` files,
  256 KB each and 1 MB together); `{html, css, js}` is read as before.
- File list with new, rename and delete, tabs of the open files, back, forward and the current path. Each file can be
  editable, read-only or hidden.
- Linked style sheets and scripts of the site are written into the page; links between pages open the other page.
  With `linkmode` `manual` a page gets only what it links.
- The sandbox and the Content-Security-Policy of the preview are unchanged.

## 0.5.2 (2026120502), 2026-12-05

- The "Task:" comments of the built-in exercises are shown in the language of the user (English, Serbian Latin and
  Cyrillic) in embeds that only name a preset. The pages themselves stay in English.

## 0.5.1 (2026120501), 2026-12-05

- The problems found by "Check HTML" are underlined in the HTML editor and follow the edits until Clear or Reset.
- A problem in the console takes the cursor to its place in index.html.

## 0.5.0 (2026120500), 2026-12-05

- Element inspector ("Inspect element"): the box model of the picked element with its sizes, computed values and the
  CSS rules that apply, strongest first, with the overridden declarations struck through and the line in style.css.
  Parent, First child, Previous and Next walk the tree from the keyboard.
- HTML check ("Check HTML"): elements left open, wrong nesting, end tags without a start, a block element inside a
  paragraph, repeated ids and attributes and, for a whole page, a missing doctype, meta charset or lang.
- Canvas: a coordinate grid ("Canvas grid") with the y axis pointing down and the coordinates under the mouse.
- 29 new built-in exercises (56 in all): the groups "Web design 2 (curriculum 2024)", with ten canvas exercises,
  and "Web programming 3 (curriculum 2024)".
- The hidden measuring pages of qtype_weblab can read canvas pixels and count calls of canvas methods.
- Fixed: the box model exercise could print 0px wide on its first run.

## 0.4.0 (2026120303), 2026-12-03

- Phase 4: layout inspector ("Inspect layout" button) draws Flexbox items and CSS Grid tracks over the preview in a
  closed shadow root, invisible to student code.
- Accessibility check ("Check accessibility" button) runs seven rules on the live preview — missing alt text, missing
  input labels, unnamed buttons, unnamed links, skipped heading levels, tables without headers and low text contrast
  (WCAG 2) — and lists each issue with its element path.
- Expanded built-in exercises (presets) from 15 to 27 across HTML, CSS, JavaScript and Libraries.
- Unit tests for the preview tools and contrast calculation (`tests/unit/tools.test.mjs`).

## 0.3.0 (2026120302), 2026-12-03

- Phase 3: engine/probe.js measures the browser checks of qtype_weblab (computed styles, grid tracks, function
  results, elements after clicks and input) in hidden sandboxes at the width of each check; the page gets only what to
  measure, never the expected values.
- The sandbox can run a script after the student code and pass its report back.

## 0.2.0 (2026120301), 2026-12-03

- Phase 1: CodeMirror 6 editor (own bundle in thirdparty/codemirror) with syntax colouring, autocompletion, bracket
  matching and search, one tab per file (arrow keys switch tabs); the textarea stays as a fallback.
- Live preview: Auto-run runs the page 0.8 s after the last edit (switch in the toolbar).
- Library packs jQuery 3.8.0 and Bootstrap 5.3.9 (offline copies, put inline into the preview); "libs" in the
  configuration, site whitelist in the filter settings (Allowed libraries).
- 15 built-in exercises (presets) in four categories; "preset": "<id>" in the configuration starts from one.
- A page with more than 50,000 elements is stopped; after a hung preview a Reload page button is shown.

## 0.1.0 (2026120300), 2026-12-03

- Phase 0 scaffold of filter_weblab: version, language strings (en, sr_lt, sr_cr), privacy provider and CI.
