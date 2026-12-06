# WebLab TODO: predlozi i izmene

Ovde idu svi predlozi i planirane izmene za WebLab (`filter_weblab`, `tiny_weblab`, `qtype_weblab`). Urađena stavka se
briše odavde i upisuje u CHANGELOG.

Izvor (2026-12-04): nastavni plan i program za profil elektrotehničar informacionih tehnologija (`tit_sp_12_2024.pdf`):
**Veb dizajn, II razred** (70 časova vežbi + 30 časova nastave u bloku; str. 34–37) i **Veb programiranje, III razred**
(klijentski deo; str. 2384+ u tekstu plana). Deo plana koji nije za WebLab vodi se u TODO drugih plugin-a (vidi §6).

Stanje: `filter_weblab` 0.6.0, `tiny_weblab` 0.4.0, `qtype_weblab` 0.5.0. U 0.5.x su ušli W5, W4 (u 0.5.1 podvlačenje
grešaka u editoru) i deo W6 koji ne zavisi od drugih faza, a u 0.6.0 sajt od više fajlova (W1, osim ZIP-a).

Pravilo: preview ostaje izolovan (`sandbox="allow-scripts"`, CSP bez mreže). Svaka stavka koja dira sandbox ili CSP je
**[dizajn]** i traži odobrenje maintainera pre koda. Kod, README i CHANGELOG na engleskom; novi stringovi idu u `en`,
`sr_lt`, `sr_cr`.

---

## 1. Pokrivenost plana Veb dizajna

| Tema (časovi) | Pokrivenost | Šta ima | Šta fali |
|---|---|---|---|
| Uvod u veb dizajn (4) | ~30 % | – | postavljanje sajta na server: izvoz sajta kao ZIP, struktura foldera |
| HTML i CSS (36) | ~65 % | elementi, liste, tabele, forme, selektori, box model, display, position, animacije, `css_*` preseti, sajt od više stranica i foldera, `<link>` | **slike/audio/video kao fajlovi**, ugrađeni sadržaj sa udaljenog sajta (`iframe`), slanje forme (`action`, `method`) |
| Uvod u JavaScript (30) | ~45 % | DOM, događaji, forme, kalkulator, galerija | `alert`/`prompt` (sandbox ih blokira) |
| Nastava u bloku (30) | ~60 % | flex, grid, `@media`, tri širine ekrana, sajt od više stranica | preset za portfolio, objavljivanje na serveru |

## 2. Pokrivenost plana Veb programiranja (III razred, klijentski deo)

| Tema | WebLab danas | Fali |
|---|---|---|
| Klijentski skript jezici (JS sintaksa, tipovi, petlje, funkcije, objekti, Set/Map, stringovi, datumi) | konzola u preview-u | vežbe idu u CodeLab (`javascript`), vidi `moodle-tiny_codelab/TODO.md` |
| Razvoj klijentskih aplikacija (DOM, događaji, propagacija, forme, validacija, BOM, **kolačići**) | većina | **`document.cookie` i `localStorage` ne rade u opaque origin-u** (SecurityError) |
| SPA, front-end biblioteke (React/Vue/Angular, rute, komponente) | samo jQuery i Bootstrap | paket React (ili Vue) offline, JSX bez build alata, hash ruter |
| Rad sa REST API-jima (GET/POST/PUT/PATCH/DELETE, JSON, async/await, token, uloge) | `js_mock_data` (lokalni niz) | **`fetch` je blokiran CSP-om**; treba lažni REST server u preview-u |
| Node.js | – | CodeLab (`javascript` na runner-u) |

---

## 3. Faze

Procena: **S** do 2 dana, **M** 3–5 dana, **L** više od nedelju dana.

### W1: ZIP izvoz i uvoz sajta (S) **[nije u odobrenom predlogu]**

- **Izvoz i uvoz ZIP** celog sajta (`index.html` u korenu): za postavljanje na školski server i portfolio. Pre koda
  treba odobrenje maintainera.

### W2: Mediji i ugrađeni sadržaj (`0.7.0`, M) **[dizajn]**

- **Slike, audio, video kao fajlovi** sajta (W1): nastavnik i učenik dodaju fajl, u preview-u se služi kao `blob:` URL
  (CSP to već dozvoljava za `img-src` i `media-src`). Granica veličine po fajlu i ukupno (podešavanje admina). Plan:
  stranica „Moji podaci“ sa avatarom, audio i video zapisom.
- **Sadržaj sa udaljenog sajta** (plan: „slike, audio i video … na istom ili udaljenom sajtu“, `iframe`): admin
  podešavanje `allowedhosts` (prazno podrazumevano). Hostovi sa liste ulaze u `img-src`, `media-src` i `frame-src`
  CSP-a preview-a; ostalo prikazuje zamenu „blokirano: host nije dozvoljen“. Predlog početne liste za školu:
  `www.youtube-nocookie.com`, `upload.wikimedia.org`. Ovo menja bezbednosni model, zato dizajn i opcija isključena
  podrazumevano.
- **Autorska prava** (plan to naglašava): polje „izvor“ uz dodat fajl, prikazano u stablu fajlova.

### W3: Forme, dijalozi, kolačići (`0.7.0`, M) **[dizajn]**

- **Slanje forme**: bridge presreće `submit` i prikazuje panel „Zahtev“: metoda, URL sa query stringom za GET ili telo
  za POST (`application/x-www-form-urlencoded`), parovi `name=value`. Stranica se ne menja (ili ide na `action`
  stranicu iz W1 kada postoji, sa podacima u adresi). Ishod: „objasni načine prenosa podataka putem forme“.
- **`alert`, `confirm`, `prompt`**: sandbox ih tiho blokira (nema `allow-modals`). Shim u preview-u: modal unutar
  frame-a (za `prompt` sinhrono nije moguće, pa `prompt` vraća vrednost iz modala tek u asinhronom obliku; dokumentovati
  i dati upozorenje u konzoli). Početnicima je `alert` prvi alat.
- **`document.cookie` i `localStorage`**: opaque origin ih odbija. Shim: kolačići i `localStorage` u memoriji frame-a
  (sa `expires`, `path`, brisanjem), panel „Kolačići i skladište“ koji ih prikazuje. Ishod Veb programiranja „radi sa
  kolačićima“ i vežba „čuvanje korisničkih preferencija u kolačićima“.

### W6: Preostali preseti po planu (S)

Grupe „Veb dizajn II (plan 2024)“ i „Veb programiranje III“ postoje od 0.5.0. Ostaje ono što čeka druge faze:

- `ui_external_style`, `ui_site_nav`, `ui_portfolio` (sajt od više fajlova; postoji od 0.6.0, presete treba napisati)
- `ui_my_data` „Moji podaci“ sa avatarom, audio i video zapisom (W2)
- slanje forme u `ui_quiz_form`, `js_cookies_prefs` (W3)
- `js_fetch_todo`, `js_fetch_contacts`, `js_fetch_movies` (W7), `react_todo` (W8)
- tekst stranica preseta preveden kroz lang stringove (komentari „Task:“ se prevode; stranice su na engleskom, jer
  provere mogu da zavise od teksta)

### W7: Lažni REST API u preview-u (`0.8.0`, L) **[dizajn]**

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

### W8: React (ili Vue) bez build alata (`0.9.0`, M) **[dizajn]**

- Offline paket `react` (React + ReactDOM UMD) i izbor JSX-a: (a) `htm` (tagged templates, mali, bez transformacije),
  ili (b) mali JSX transformator (npr. Sucrase, ~100 KB) koji radi pre pokretanja. Predlog: (b), jer plan i udžbenici
  koriste JSX.
- Hash ruter (`#/kontakt`) radi bez navigacije frame-a; ili mali paket ruter-a.
- Preset `react_todo` (stanje, props, komponente), `react_router`, `react_fetch` (sa W7).
- **Pitanje za maintainera**: React ili Vue kao prvi (plan navodi oba i Angular; uputstvo je napisano za React).

---

## 4. Redosled

| Verzija | Faze | Zašto prvo |
|---|---|---|
| `0.7.0` | W2, W3 + preseti za medije, forme i kolačiće | mediji, forme i `alert` traže skoro sve početne vežbe |
| `0.8.0` | W7 + `js_fetch_*` | REST tema Veb programiranja |
| `0.9.0` | W8 | SPA tema |

## 5. Pre početka

1. Jedan issue „WebLab i plan Veb dizajna / Veb programiranja“ sa §1–§4 i po jedan dizajn-komentar za W1, W2, W3, W7, W8.

## 6. Delovi plana za druge plugin-e

- JavaScript osnove (Veb dizajn, Veb programiranje III) i Node.js (moduli, `fs`, CSV, NPM, async): `moodle-tiny_codelab/TODO.md`.
- HTTP metode i statusni kodovi, veb server, virtuelni hostovi, reverzni proksi, dnevnik pristupa: `moodle-filter_netlab/TODO.md`.
- XSS i CSRF (Veb programiranje: „prevencija XSS i CSRF napada“): `moodle-filter_cyberlab/TODO.md`.
- ORM i transakcije (Veb programiranje IV): `moodle-filter_dblab/TODO.md`.
- ASP.NET Core, Razor Pages, MVC, IIS, Entity Framework (Veb programiranje IV): ne može u pregledaču; ostaje rad u
  Visual Studio-u. Moguće samo konzolni C# i LINQ zadaci u CodeLab-u.
