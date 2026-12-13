# WebLab TODO: predlozi i izmene

Ovde idu svi predlozi i planirane izmene za WebLab (`filter_weblab`, `tiny_weblab`, `qtype_weblab`). Urađena stavka se
briše odavde i upisuje u CHANGELOG.

Izvor (2026-12-04): nastavni plan i program za profil elektrotehničar informacionih tehnologija (`tit_sp_12_2024.pdf`):
**Veb dizajn, II razred** (70 časova vežbi + 30 časova nastave u bloku; str. 34–37) i **Veb programiranje, III razred**
(klijentski deo; str. 2384+ u tekstu plana). Deo plana koji nije za WebLab vodi se u TODO drugih plugin-a (vidi §6).

Stanje (2026-12-07): `filter_weblab` 0.14.3, `tiny_weblab` 0.6.0, `qtype_weblab` 0.10.0. Urađeno: W1 (ZIP uvoz), W2 (mediji), W3, W4, W5, W7 (lažni REST), W8 (React + JSX), sajt od više fajlova,
ZIP izvoz (0.8.0), pregled časa / lična kopija / Prati nastavnika (0.7.0), paketi Tailwind i React+htm (0.9.0, 58 vežbi),
rubrika za ručno ocenjivanje (qtype 0.6.0), W3: `alert`/`confirm`/`prompt`, kolačići i skladište, zahtev forme (0.10.0), poruka za blokiran host (0.14.2), putanje medija iz JavaScripta (0.14.3), paneli Mediji i API u qtype formi (qtype 0.10.0). Tagovi: filter do v0.6.0, tiny do v0.4.0, qtype do v0.5.0; ZIP-ovi u `dist`, Marketplace upload radi korisnik na kraju.
Verzije do `0.14.3` su zauzete.

Pravilo: preview ostaje izolovan (`sandbox="allow-scripts"`, CSP bez mreže). Svaka stavka koja dira sandbox ili CSP je
**[dizajn]** i traži odobrenje maintainera pre koda. Kod, README i CHANGELOG na engleskom; novi stringovi idu u `en`,
`sr_lt`, `sr_cr`.


**Odluka (2026-12-13): podela sa CodeLab-om.** WebLab je glavni plugin za ozbiljnu nastavu veba (sajt od više fajlova, DOM, React, Tailwind, REST, rubrika); CodeLab Web Lab ostaje uvodni nivo (jedan zadatak, jsdom na runner-u) bez novih veb funkcija. Preostalo: rečenica o podeli u Marketplace opisu.
---

## 1. Pokrivenost plana Veb dizajna

| Tema (časovi) | Pokrivenost | Šta ima | Šta fali |
|---|---|---|---|
| Uvod u veb dizajn (4) | ~30 % | – | postavljanje sajta na server: izvoz sajta kao ZIP, struktura foldera |
| HTML i CSS (36) | ~65 % | elementi, liste, tabele, forme, selektori, box model, display, position, animacije, `css_*` preseti, sajt od više stranica i foldera, `<link>` | **slike/audio/video kao fajlovi**, ugrađeni sadržaj sa udaljenog sajta (`iframe`) |
| Uvod u JavaScript (30) | ~45 % | DOM, događaji, forme, kalkulator, galerija | – |
| Nastava u bloku (30) | ~60 % | flex, grid, `@media`, tri širine ekrana, sajt od više stranica | preset za portfolio, objavljivanje na serveru |

## 2. Pokrivenost plana Veb programiranja (III razred, klijentski deo)

| Tema | WebLab danas | Fali |
|---|---|---|
| Klijentski skript jezici (JS sintaksa, tipovi, petlje, funkcije, objekti, Set/Map, stringovi, datumi) | konzola u preview-u | vežbe idu u CodeLab (`javascript`), vidi `moodle-tiny_codelab/TODO.md` |
| Razvoj klijentskih aplikacija (DOM, događaji, propagacija, forme, validacija, BOM, **kolačići**) | većina | – (kolačići i `localStorage` rade u memoriji od 0.10.0) |
| SPA, front-end biblioteke (React/Vue/Angular, rute, komponente) | samo jQuery i Bootstrap | paket React (ili Vue) offline, JSX bez build alata, hash ruter |
| Rad sa REST API-jima (GET/POST/PUT/PATCH/DELETE, JSON, async/await, token, uloge) | `js_mock_data` (lokalni niz) | **`fetch` je blokiran CSP-om**; treba lažni REST server u preview-u |
| Node.js | – | CodeLab (`javascript` na runner-u) |

---

## 3. Faze

Procena: **S** do 2 dana, **M** 3–5 dana, **L** više od nedelju dana.

### W1: ZIP uvoz sajta URAĐENO 2026-12-07 (0.14.0)

Ostaje: uvoz medija iz ZIP-a (slike idu u `media` samo za autora) i uvoz u vežbu od tri fajla (html/css/js).

### W2: Mediji (`0.11.0`) URAĐENO 2026-12-07

Urađeno: ključ `media` u konfiguraciji (data URI + izvor), dodavanje u dijalogu tiny_weblab, zamena `src`/`poster`/`url()`
u preview-u, ZIP sa binarnim fajlovima, podešavanje `allowedhosts` (img-src, media-src, frame-src), preset `ui_my_data`.
Ostaje:

- qtype provere za medije (uređivanje u formi je urađeno u qtype 0.10.0).
- Preset sa video fajlom (nema alata za generisanje malog mp4/webm).
- Prilog iz Moodle fajlova umesto data URI-ja (veće granice).

### W3 (ostatak)

W3 je urađen u 0.10.0 (dijalozi, kolačići i skladište, zahtev forme). Ostaje:

- Forma sa `action` na stranicu sajta (W1): danas se prikazuje samo zahtev; stranica se ne otvara. Za otvaranje treba
  da `location.search` u srcdoc-u vidi podatke (shim), što još nije dizajnirano.
- (qtype provere `cookie_set`, `storage_item`, `form_request` su urađene: qtype 0.9.0, filter 0.14.1.)

### W6: Preostali preseti po planu (S)

Grupe „Veb dizajn II (plan 2024)“ i „Veb programiranje III“ postoje od 0.5.0. Ostaje ono što čeka druge faze:

- `ui_my_data` „Moji podaci“ sa avatarom, audio i video zapisom (W2)
- slanje forme u `ui_quiz_form`, `js_cookies_prefs` (W3)
- `js_fetch_todo`, `js_fetch_contacts`, `js_fetch_movies` (W7), `react_todo` (W8)
- tekst stranica preseta preveden kroz lang stringove (komentari „Task:“ se prevode; stranice su na engleskom, jer
  provere mogu da zavise od teksta)

### W7: Lažni REST API u preview-u (`0.12.0`, L) **[urađeno u 0.12.0 osim qtype provera]**

Urađeno: `api` u konfiguraciji, fetch i XHR, CRUD, filteri, login, uloge, panel „Mreža“, dijalog u tiny-ju, tri preseta. qtype `api_state` i `api_requests` urađeni u qtype 0.8.0. Ostaje: pravila po korisniku (vlasnik stavke), CORS/zaglavlja po izboru.

Plan Veb programiranja: „nastavnik unapred pripremi API metode, aplikacije na času samo pozivaju REST API“. Danas je
`fetch` blokiran (`connect-src` u `default-src 'none'`).

- **`api` u konfiguraciji**: resursi sa početnim podacima (`{"todos": [...], "contacts": [...]}`), opciono
  `auth: {users: [...], roles: {...}}`. U preview-u se `fetch` i `XMLHttpRequest` ka `/api/...` presreću i služe iz
  memorije, kao json-server: `GET /api/todos`, `GET /api/todos/3`, `POST`, `PUT`, `PATCH`, `DELETE`, filtriranje
  `?done=true`, statusi 200/201/204/400/401/403/404, kašnjenje (podešivo) da se vidi asinhronost. Ništa ne izlazi na
  mrežu, CSP ostaje.
- **Autentikacija**: `POST /api/login` vraća token; zaštićeni resursi traže `Authorization: Bearer`; uloga iz tokena
  određuje dozvoljene metode (ishodi „implementira mehanizme autentikacije“, „sistem uloga i prava“).
- **Panel „Mreža“**: lista zahteva sa metodom, URL-om, statusom, zaglavljima i telom (kao kartica Network u F12).
- **qtype**: `api_state` (stanje resursa posle akcija učenika: npr. posle klika „Obriši“ nema stavke 3),
  `api_requests` (učinjen je `PATCH` na `/api/todos/:id`).

### W8: React (ili Vue) bez build alata (`0.13.0`, M) - React + JSX URAĐENO 2026-12-07 (Sucrase, `react_todo/router/fetch`, hash linkovi); Vue ostaje otvoreno

- Paket React 18.3.1 + htm 3.1.1 je urađen (0.9.0, `libs_react_counter`). Ostaje izbor JSX-a: (a) `htm` (tagged templates, mali, bez transformacije),
  ili (b) mali JSX transformator (npr. Sucrase, ~100 KB) koji radi pre pokretanja. Predlog: (b), jer plan i udžbenici
  koriste JSX.
- Hash ruter (`#/kontakt`) radi bez navigacije frame-a; ili mali paket ruter-a.
- Preset `react_todo` (stanje, props, komponente), `react_router`, `react_fetch` (sa W7).
- **Pitanje za maintainera**: React ili Vue kao prvi (plan navodi oba i Angular; uputstvo je napisano za React).

---

## 4. Redosled

| Verzija | Faze | Zašto prvo |
|---|---|---|
| `0.11.0` | W2 + preseti za medije | slike, audio i video traže skoro sve početne vežbe |
| `0.12.0` | W7 + `js_fetch_*` | REST tema Veb programiranja |
| `0.13.0` | W8 (ostatak) | SPA tema |

## 5. Pre početka

1. Jedan issue „WebLab i plan Veb dizajna / Veb programiranja“ sa §1–§4 i po jedan dizajn-komentar za W1, W2, W3, W7, W8.

## 6. Delovi plana za druge plugin-e

- JavaScript osnove (Veb dizajn, Veb programiranje III) i Node.js (moduli, `fs`, CSV, NPM, async): `moodle-tiny_codelab/TODO.md`.
- HTTP metode i statusni kodovi, veb server, virtuelni hostovi, reverzni proksi, dnevnik pristupa: `moodle-filter_netlab/TODO.md`.
- XSS i CSRF (Veb programiranje: „prevencija XSS i CSRF napada“): `moodle-filter_cyberlab/TODO.md`.
- ORM i transakcije (Veb programiranje IV): `moodle-filter_dblab/TODO.md`.
- ASP.NET Core, Razor Pages, MVC, IIS, Entity Framework (Veb programiranje IV): ne može u pregledaču; ostaje rad u
  Visual Studio-u. Moguće samo konzolni C# i LINQ zadaci u CodeLab-u.
