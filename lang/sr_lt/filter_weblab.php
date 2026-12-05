<?php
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
 * Language strings for filter_weblab, language 'sr_lt'.
 *
 * @package    filter_weblab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

$string['a11y_button_name'] = 'Dugme bez naziva: {$a->element}';
$string['a11y_contrast'] = 'Slab kontrast teksta {$a->ratio}:1, potrebno je najmanje {$a->min}:1: {$a->element}';
$string['a11y_count'] = 'Pristupačnost: pronađeno problema: {$a}.';
$string['a11y_heading_order'] = 'Preskočen nivo naslova (h{$a->from} na h{$a->to}): {$a->element}';
$string['a11y_img_alt'] = 'Slika bez alternativnog teksta: {$a->element}';
$string['a11y_input_label'] = 'Polje forme bez labele: {$a->element}';
$string['a11y_link_name'] = 'Link bez teksta: {$a->element}';
$string['a11y_none'] = 'Pristupačnost: nisu pronađeni problemi.';
$string['a11y_table_headers'] = 'Tabela bez ćelija zaglavlja (th): {$a->element}';
$string['a11ycheck'] = 'Proveri pristupačnost';
$string['allowedlibs'] = 'Dozvoljene biblioteke';
$string['allowedlibs_desc'] = 'Biblioteke koje vežbe mogu da učitaju u pregled. To su lokalne kopije u samom dodatku; CDN se ne koristi.';
$string['autorun'] = 'Automatski pokreni';
$string['canvasgrid'] = 'Mreža platna';
$string['clearconsole'] = 'Obriši';
$string['console'] = 'Konzola';
$string['el_attribute'] = 'atribut style';
$string['el_border'] = 'border';
$string['el_boxmodel'] = 'Model kutije (px)';
$string['el_child'] = 'Prvo dete';
$string['el_computed'] = 'Izračunate vrednosti';
$string['el_content'] = 'sadržaj';
$string['el_library'] = 'biblioteka';
$string['el_line'] = '{$a->file}, red {$a->line}';
$string['el_margin'] = 'margin';
$string['el_next'] = 'Sledeći';
$string['el_norules'] = 'Nijedno CSS pravilo ne važi za ovaj element.';
$string['el_overridden'] = 'poništeno';
$string['el_padding'] = 'padding';
$string['el_page'] = 'element style u index.html';
$string['el_parent'] = 'Roditelj';
$string['el_prev'] = 'Prethodni';
$string['el_rules'] = 'CSS pravila, najjače prvo';
$string['exitfullscreen'] = 'Izađi iz celog ekrana';
$string['files'] = 'Fajlovi';
$string['filtername'] = 'WebLab';
$string['fullscreen'] = 'Ceo ekran';
$string['html_charset'] = 'Red {$a->line}: stranica nema meta charset.';
$string['html_comment'] = 'Red {$a->line}: komentar nije zatvoren.';
$string['html_doctype'] = 'Red {$a->line}: stranica ne počinje sa <!DOCTYPE html>.';
$string['html_duplicate_attr'] = 'Red {$a->line}: <{$a->tag}> ima atribut {$a->other} dva puta.';
$string['html_duplicate_id'] = 'Red {$a->line}: id "{$a->other}" se ponavlja.';
$string['html_lang'] = 'Red {$a->line}: element html nema atribut lang.';
$string['html_misnested'] = 'Red {$a->line}: <{$a->tag}> nije zatvoren pre </{$a->other}> (pogrešno ugnežđavanje).';
$string['html_p_block'] = 'Red {$a->line}: <{$a->tag}> ne može biti u pasusu; pasus se završava pre njega.';
$string['html_self_closing'] = 'Red {$a->line}: <{$a->tag} /> u HTML-u ne zatvara element.';
$string['html_stray_end'] = 'Red {$a->line}: </{$a->tag}> nema početni tag.';
$string['html_unclosed'] = 'Red {$a->line}: <{$a->tag}> nije zatvoren.';
$string['html_void_end'] = 'Red {$a->line}: <{$a->tag}> nema završni tag.';
$string['htmlcheck'] = 'Proveri HTML';
$string['htmlcheck_count'] = 'HTML: pronađeno problema: {$a}.';
$string['htmlcheck_none'] = 'HTML: nema pronađenih problema.';
$string['inspect'] = 'Prikaži raspored';
$string['inspectelement'] = 'Pregledaj element';
$string['invalidconfig'] = 'Ova WebLab vežba ne može da se pročita.';
$string['msg_domlimit'] = 'Stranica je napravila {$a} elemenata (ograničenje je 50.000), pa je pregled zaustavljen.';
$string['msg_error'] = 'Greška u liniji {$a->line}: {$a->message}';
$string['msg_hang'] = 'Pregled je prestao da odgovara i uklonjen je. Ako se sledeće pokretanje ne pokrene, ponovo učitaj stranicu.';
$string['msg_libfailed'] = 'Biblioteka {$a} ne može da se učita.';
$string['msg_libunknown'] = 'Biblioteka {$a} nije dostupna na ovom sajtu.';
$string['msg_loop'] = 'Zaustavljeno: petlja u liniji {$a} radila je duže od jedne sekunde.';
$string['msg_navigation'] = 'Stranica je pokušala da otvori drugu adresu, pa je pregled zaustavljen.';
$string['msg_nocanvas'] = 'Mreža platna: na stranici nema elementa canvas.';
$string['msg_syntax'] = 'Sintaksna greška u liniji {$a->line}: {$a->message}';
$string['msg_toolarge'] = 'Fajl {$a} je prevelik za pokretanje (ograničenje je 256 KB).';
$string['pluginname'] = 'WebLab';
$string['preset_canvas_arcs'] = 'Platno: lukovi i krive';
$string['preset_canvas_arcs_desc'] = 'arc sa uglovima u radijanima i Bezijeova kriva.';
$string['preset_canvas_fence'] = 'Platno: ograda';
$string['preset_canvas_fence_desc'] = 'Funkcija i petlja ponavljaju jednu dasku po platnu.';
$string['preset_canvas_game'] = 'Platno: mala igra';
$string['preset_canvas_game_desc'] = 'requestAnimationFrame, tastatura i sudar: uhvati lopticu.';
$string['preset_canvas_image'] = 'Platno: slike';
$string['preset_canvas_image_desc'] = 'drawImage sa položajem i sa novom veličinom, kada se slika učita.';
$string['preset_canvas_math'] = 'Platno: geometrijsko telo';
$string['preset_canvas_math_desc'] = 'Obeležen kvadar sa isprekidanom zadnjom stranom; zatim nacrtaj piramidu.';
$string['preset_canvas_paths'] = 'Platno: putanje';
$string['preset_canvas_paths_desc'] = 'beginPath, moveTo, lineTo i closePath: trougao, zatim kuća.';
$string['preset_canvas_rect'] = 'Platno: pravougaonici';
$string['preset_canvas_rect_desc'] = 'fillRect, strokeRect i clearRect i gde je tačka (0, 0).';
$string['preset_canvas_robot'] = 'Platno: robot';
$string['preset_canvas_robot_desc'] = 'Figura od pravougaonika; dodaj ruke, noge i usta.';
$string['preset_canvas_styles'] = 'Platno: stilovi linija i popune';
$string['preset_canvas_styles_desc'] = 'lineWidth, lineCap, lineJoin, setLineDash i globalAlpha.';
$string['preset_canvas_text'] = 'Platno: tekst';
$string['preset_canvas_text_desc'] = 'font, fillText, strokeText i poravnanje teksta.';
$string['preset_css_boxmodel'] = 'Box model';
$string['preset_css_boxmodel_desc'] = 'content-box i border-box: širina okvira sa unutrašnjom marginom i ivicom.';
$string['preset_css_flex_cards'] = 'Flexbox kartice';
$string['preset_css_flex_cards_desc'] = 'Kartice koje se prelamaju u redove sa poravnatim dugmadima na dnu.';
$string['preset_css_flex_nav'] = 'Flexbox navigacija';
$string['preset_css_flex_nav_desc'] = 'Meni sa logom levo i linkovima desno.';
$string['preset_css_flex_portfolio'] = 'Portfolio sa Flexbox-om';
$string['preset_css_flex_portfolio_desc'] = 'Zaglavlje sa menijem i kartice koje se prelamaju.';
$string['preset_css_grid_cards'] = 'CSS Grid kartice';
$string['preset_css_grid_cards_desc'] = 'Šest kartica u tri jednake kolone sa razmakom.';
$string['preset_css_grid_dashboard'] = 'Grid kontrolna tabla';
$string['preset_css_grid_dashboard_desc'] = 'Zaglavlje, bočna traka, glavni sadržaj i podnožje preko grid-template-areas.';
$string['preset_css_grid_gallery'] = 'Galerija sa CSS Grid-om';
$string['preset_css_grid_gallery_desc'] = 'Široke i visoke ćelije i prazno polje u mreži.';
$string['preset_css_media'] = 'Mobile-first media upit';
$string['preset_css_media_desc'] = 'Jedna kolona na telefonu, bočna traka pored sadržaja od 768 px.';
$string['preset_css_media_three'] = 'Laptop, tablet i telefon';
$string['preset_css_media_three_desc'] = 'Media upiti za jednu, dve i tri kolone.';
$string['preset_css_position_badge'] = 'Lepljivo zaglavlje i bedževi';
$string['preset_css_position_badge_desc'] = 'Traka sa position: sticky i bedž u uglu kartice preko position: absolute.';
$string['preset_css_transitions'] = 'Tranzicije i animacije';
$string['preset_css_transitions_desc'] = 'Glatka CSS tranzicija na prelaz mišem i @keyframes animacija.';
$string['preset_css_vars_theme'] = 'CSS promenljive i tamna tema';
$string['preset_css_vars_theme_desc'] = 'Boje u CSS promenljivama, dugme menja temu.';
$string['preset_html_article'] = 'Semantički članak';
$string['preset_html_article_desc'] = 'header, nav, main, article i footer stranice bloga.';
$string['preset_html_details_faq'] = 'Pitanja i definicije';
$string['preset_html_details_faq_desc'] = 'Elementi details i summary bez JavaScript koda i rečnik pojmova (dl).';
$string['preset_html_form'] = 'Forma za prijavu sa validacijom';
$string['preset_html_form_desc'] = 'Labele, obavezna polja, polja za e-poštu i broj.';
$string['preset_html_gallery'] = 'Pristupačna galerija slika';
$string['preset_html_gallery_desc'] = 'Slike u figure elementima sa alt tekstom i figcaption potpisom.';
$string['preset_html_nav_lists'] = 'Ugnježdene liste i navigacija';
$string['preset_html_nav_lists_desc'] = 'Putanja stranice (breadcrumb) i ugnježdene liste unutar nav elemenata.';
$string['preset_html_table'] = 'Tabela sa zaglavljem';
$string['preset_html_table_desc'] = 'Raspored časova sa caption, thead, tbody i colspan.';
$string['preset_js_accordion'] = 'Harmonika bez biblioteka';
$string['preset_js_accordion_desc'] = 'Otvaranje i zatvaranje odgovora čistim JavaScript kodom i aria-expanded atributom.';
$string['preset_js_counter'] = 'Brojač klikova';
$string['preset_js_counter_desc'] = 'Dugme koje broji svoje klikove.';
$string['preset_js_dom_traversal'] = 'Kretanje kroz DOM';
$string['preset_js_dom_traversal_desc'] = 'parentNode, susedni čvorovi, children i childNodes.';
$string['preset_js_event_propagation'] = 'Propagacija događaja';
$string['preset_js_event_propagation_desc'] = 'Faze hvatanja i izdizanja i stopPropagation.';
$string['preset_js_filter_table'] = 'Filtriranje tabele';
$string['preset_js_filter_table_desc'] = 'Redovi se sakrivaju dok kucaš u polje za pretragu.';
$string['preset_js_food_order'] = 'Narudžbenica';
$string['preset_js_food_order_desc'] = 'Označene stavke prave tekst narudžbenice sa ukupnom cenom.';
$string['preset_js_form_validate'] = 'Validacija forme sa porukama';
$string['preset_js_form_validate_desc'] = 'Poruke o greškama ispod polja umesto oblačića pregledača.';
$string['preset_js_gallery_swap'] = 'Menjanje slike';
$string['preset_js_gallery_swap_desc'] = 'Dugmad menjaju src i alt jedne slike.';
$string['preset_js_lightbox'] = 'Galerija sa uvećanjem';
$string['preset_js_lightbox_desc'] = 'Klik na sličicu otvara uvećani prikaz sa potpisom.';
$string['preset_js_mock_data'] = 'Prikaz i filtriranje JSON podataka';
$string['preset_js_mock_data_desc'] = 'Prikaz lokalnog niza objekata i filtriranje po kategoriji bez mreže.';
$string['preset_js_modal'] = 'Modalni dijalog';
$string['preset_js_modal_desc'] = 'Otvaranje i zatvaranje dijaloga dugmetom, klikom van okvira i tasterom Escape.';
$string['preset_js_quiz_score'] = 'Kviz sa poenima';
$string['preset_js_quiz_score_desc'] = 'Radio odgovor grananjem, polja za potvrdu petljom i ispis poena.';
$string['preset_js_sum_two'] = 'Zbir dva broja';
$string['preset_js_sum_two_desc'] = 'onclick, vrednosti dva polja i innerHTML.';
$string['preset_js_tabs'] = 'Pristupačni tabovi';
$string['preset_js_tabs_desc'] = 'Prebacivanje kartica i panela sa aria-selected atributom.';
$string['preset_js_todo'] = 'Lista zadataka';
$string['preset_js_todo_desc'] = 'Dodaj zadatke i označi ih kao završene.';
$string['preset_js_vat'] = 'Kalkulator cene i PDV-a';
$string['preset_js_vat_desc'] = 'Ukupan iznos se menja na svaki pritisak tastera.';
$string['preset_libs_bootstrap_cards'] = 'Bootstrap kartice';
$string['preset_libs_bootstrap_cards_desc'] = 'Responzivna mreža Bootstrap 5 kartica.';
$string['preset_libs_jquery_accordion'] = 'jQuery harmonika';
$string['preset_libs_jquery_accordion_desc'] = 'Pitanja koja se otvaraju i zatvaraju klikom.';
$string['preset_ui_class'] = 'Naše odeljenje';
$string['preset_ui_class_desc'] = 'Naslovi, liste i linkovi na delove iste stranice.';
$string['preset_ui_cyrillic'] = 'Ćirilica i latinica';
$string['preset_ui_cyrillic_desc'] = 'meta charset utf-8 i isti tekst na oba pisma.';
$string['preset_ui_inline_style'] = 'Stil u elementu';
$string['preset_ui_inline_style_desc'] = 'Atribut style, prvo od tri mesta za CSS.';
$string['preset_ui_internal_style'] = 'Stil u stranici';
$string['preset_ui_internal_style_desc'] = 'Ista stranica sa elementom style i klasom.';
$string['preset_ui_lab_rules'] = 'Pravila našeg kabineta';
$string['preset_ui_lab_rules_desc'] = 'Uređene, neuređene i ugnežđene liste.';
$string['preset_ui_news'] = 'Školske vesti';
$string['preset_ui_news_desc'] = 'section, article, figure, figcaption, details i summary.';
$string['preset_ui_quiz_form'] = 'Forma za kviz';
$string['preset_ui_quiz_form_desc'] = 'Radio dugmad, polja za potvrdu, lista, klizač i polje za datum.';
$string['preset_ui_robot_anim'] = 'Animirani robot';
$string['preset_ui_robot_anim_desc'] = 'Robot od oblika koji skače pomoću @keyframes.';
$string['preset_ui_shapes'] = 'Oblici pomoću CSS-a';
$string['preset_ui_shapes_desc'] = 'Kvadrat, krug, oval i trougao od elemenata div.';
$string['preset_ui_timetable'] = 'Raspored časova';
$string['preset_ui_timetable_desc'] = 'Tabela sa rowspan za blok čas i colspan.';
$string['presetcat_css'] = 'CSS raspored i responzivni dizajn';
$string['presetcat_design2'] = 'Veb dizajn II (plan 2024)';
$string['presetcat_html'] = 'HTML struktura i forme';
$string['presetcat_js'] = 'JavaScript, DOM i događaji';
$string['presetcat_libs'] = 'Biblioteke';
$string['presetcat_prog3'] = 'Veb programiranje III (plan 2024)';
$string['previewtitle'] = 'Pregled stranice';
$string['privacy:metadata'] = 'Filter WebLab ne čuva lične podatke.';
$string['readonly'] = 'samo za čitanje';
$string['reloadpage'] = 'Ponovo učitaj stranicu';
$string['reset'] = 'Vrati početno';
$string['run'] = 'Pokreni';
$string['toolbar'] = 'WebLab alati';
$string['viewport'] = 'Širina';
$string['viewport_desktop'] = 'Računar';
$string['viewport_mobile'] = 'Telefon (375 px)';
$string['viewport_tablet'] = 'Tablet (768 px)';
