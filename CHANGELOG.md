# Changelog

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
