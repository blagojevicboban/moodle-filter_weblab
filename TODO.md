# WebLab TODO: otvorene stavke

Ovde idu aktivne planirane izmene za WebLab (`filter_weblab`, `tiny_weblab`, `qtype_weblab`, `assignsubmission_weblab`).
Završene faze (W1–W8: višefajlni sajtovi, mediji, dijalozi/kolačići/skladište, lažni REST API, React + JSX, Vue 3,
ZIP uvoz/izvoz, Class view / Follow the teacher, rubrika, lazy-loading) zabeležene su u `CHANGELOG.md`.

Detaljan plan unapređenja po fazama: `docs/moodle-weblab/PLAN-02-analiza-i-unapredjenja.md`.

Pravilo: preview ostaje izolovan (`sandbox="allow-scripts allow-forms"`, CSP bez mreže). Svaka stavka koja dira sandbox
ili CSP je **[dizajn]** i traži odobrenje maintainera pre koda. Kod, README i CHANGELOG na engleskom; novi stringovi
idu u `en`, `sr_lt`, `sr_cr` (ekavica, abecedni red).

## Otvorene stavke

- **P1 — `assignsubmission_weblab` podešavanja:** dropdown za `preset`, čekboksovi za `libs` iz `filter_weblab\text_filter::LIBS`, validacija `starterconfig` JSON-a.
- **P1 — `qtype_weblab`:** indikator napretka (*„Merenje rešenja…“*) u `attempt.js` tokom browser provera; opciona server-side headless verifikacija preko `CodeLab Runner`-a (Playwright) za ispitni režim.
- **P1 — `filter_weblab` UI/UX:** kompaktnija traka sa alatkama (`Tools ▾`), split-pane resizer i tamna tema (`--bs-*` promenljive + tamna CodeMirror 6 tema).
- **P2 — IDE i mediji:** `Ctrl+Enter` za `Run`, formatiranje koda, CodeMirror inline markeri za JS i HTML greške, veći mediji preko Moodle File API-ja (`blob:` URL umesto `data:` URI granice), POST telo forme u višefajlnim sajtovima.
- **P3 — Arhitektura:** deduplikacija `js_call_amd('filter_weblab/viewer', 'init', ...)` u `text_filter::filter()`, budžet veličine paketa (`local_weblab_packs` ako ZIP pređe 3–5 MB), mobilni audit (`390×844`) na `demo.codelabedu.com`.

## Delovi plana za druge plugin-e

- JavaScript osnove i Node.js (moduli, `fs`, CSV, NPM, async): `moodle-tiny_codelab/TODO.md`.
- HTTP metode i statusni kodovi, veb server, virtuelni hostovi, reverzni proksi: `moodle-filter_netlab/TODO.md`.
- XSS i CSRF: `moodle-filter_cyberlab/TODO.md`.
- ORM i transakcije: `moodle-filter_dblab/TODO.md`.
