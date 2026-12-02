# WebLab filter for Moodle (filter_weblab)

WebLab turns an embedded exercise into a live web programming sandbox: HTML, CSS and JavaScript files, a preview
that updates on Run, a Desktop / Tablet / Mobile width switch and a console.

**Status: 0.1.0 alpha (phase 0).** The preview sandbox and its security proof of concept are done; the CodeMirror
editor, presets and library packs come in phase 1.

## Security of the preview

- The preview is an iframe with `sandbox="allow-scripts"` only: an opaque origin, so student code cannot reach Moodle
  cookies, the Moodle page or its storage, and cannot open popups, submit forms or show alert dialogs.
- A Content-Security-Policy meta element is the first element of the preview: no network requests at all
  (`default-src 'none'`, only inline code, `data:` and `blob:` images and fonts, `base-uri 'none'`, `form-action 'none'`).
- Loops in student JavaScript are instrumented (Acorn) and stopped after one second; a watchdog reports a preview that
  stops answering. A page that navigates away (location, meta refresh, a link) is detected and removed.

## Embedding

```html
<div class="weblab-embed" data-weblab="1" data-config='{"schema":"weblab-v1","files":{"html":"<p>Hi</p>","css":"","js":""}}'></div>
```

The TinyMCE plugin `tiny_weblab` inserts such blocks.

## Requirements

Moodle 4.5 to 5.3, PHP 8.2 or later.

## License

GNU GPL v3 or later. Acorn (MIT) is bundled in `amd/src/acorn.js`, see `thirdpartylibs.xml`.
