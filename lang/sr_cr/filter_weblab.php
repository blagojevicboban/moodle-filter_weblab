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
 * Language strings for filter_weblab, language 'sr_cr'.
 *
 * @package    filter_weblab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

$string['a11y_button_name'] = 'Дугме без назива: {$a->element}';
$string['a11y_contrast'] = 'Слаб контраст текста {$a->ratio}:1, потребно је најмање {$a->min}:1: {$a->element}';
$string['a11y_count'] = 'Приступачност: пронађено проблема: {$a}.';
$string['a11y_heading_order'] = 'Прескочен ниво наслова (h{$a->from} на h{$a->to}): {$a->element}';
$string['a11y_img_alt'] = 'Слика без алтернативног текста: {$a->element}';
$string['a11y_input_label'] = 'Поље форме без лабеле: {$a->element}';
$string['a11y_link_name'] = 'Линк без текста: {$a->element}';
$string['a11y_none'] = 'Приступачност: нису пронађени проблеми.';
$string['a11y_table_headers'] = 'Табела без ћелија заглавља (th): {$a->element}';
$string['a11ycheck'] = 'Провери приступачност';
$string['allowedlibs'] = 'Дозвољене библиотеке';
$string['allowedlibs_desc'] = 'Библиотеке које вежбе могу да учитају у преглед. То су локалне копије у самом додатку; CDN се не користи.';
$string['autorun'] = 'Аутоматски покрени';
$string['canvasgrid'] = 'Мрежа платна';
$string['clearconsole'] = 'Обриши';
$string['console'] = 'Конзола';
$string['el_attribute'] = 'атрибут style';
$string['el_border'] = 'border';
$string['el_boxmodel'] = 'Модел кутије (px)';
$string['el_child'] = 'Прво дете';
$string['el_computed'] = 'Израчунате вредности';
$string['el_content'] = 'садржај';
$string['el_library'] = 'библиотека';
$string['el_line'] = '{$a->file}, ред {$a->line}';
$string['el_margin'] = 'margin';
$string['el_next'] = 'Следећи';
$string['el_norules'] = 'Ниједно CSS правило не важи за овај елемент.';
$string['el_overridden'] = 'поништено';
$string['el_padding'] = 'padding';
$string['el_page'] = 'елемент style у index.html';
$string['el_parent'] = 'Родитељ';
$string['el_prev'] = 'Претходни';
$string['el_rules'] = 'CSS правила, најјаче прво';
$string['exitfullscreen'] = 'Изађи из целог екрана';
$string['files'] = 'Фајлови';
$string['filtername'] = 'WebLab';
$string['fullscreen'] = 'Цео екран';
$string['html_charset'] = 'Ред {$a->line}: страница нема meta charset.';
$string['html_comment'] = 'Ред {$a->line}: коментар није затворен.';
$string['html_doctype'] = 'Ред {$a->line}: страница не почиње са <!DOCTYPE html>.';
$string['html_duplicate_attr'] = 'Ред {$a->line}: <{$a->tag}> има атрибут {$a->other} два пута.';
$string['html_duplicate_id'] = 'Ред {$a->line}: id "{$a->other}" се понавља.';
$string['html_lang'] = 'Ред {$a->line}: елемент html нема атрибут lang.';
$string['html_misnested'] = 'Ред {$a->line}: <{$a->tag}> није затворен пре </{$a->other}> (погрешно угнежђавање).';
$string['html_p_block'] = 'Ред {$a->line}: <{$a->tag}> не може бити у пасусу; пасус се завршава пре њега.';
$string['html_self_closing'] = 'Ред {$a->line}: <{$a->tag} /> у HTML-у не затвара елемент.';
$string['html_stray_end'] = 'Ред {$a->line}: </{$a->tag}> нема почетни таг.';
$string['html_unclosed'] = 'Ред {$a->line}: <{$a->tag}> није затворен.';
$string['html_void_end'] = 'Ред {$a->line}: <{$a->tag}> нема завршни таг.';
$string['htmlcheck'] = 'Провери HTML';
$string['htmlcheck_count'] = 'HTML: пронађено проблема: {$a}.';
$string['htmlcheck_none'] = 'HTML: нема пронађених проблема.';
$string['inspect'] = 'Прикажи распоред';
$string['inspectelement'] = 'Прегледај елемент';
$string['invalidconfig'] = 'Ова WebLab вежба не може да се прочита.';
$string['msg_domlimit'] = 'Страница је направила {$a} елемената (ограничење је 50.000), па је преглед заустављен.';
$string['msg_error'] = 'Грешка у линији {$a->line}: {$a->message}';
$string['msg_hang'] = 'Преглед је престао да одговара и уклоњен је. Ако се следеће покретање не покрене, поново учитај страницу.';
$string['msg_libfailed'] = 'Библиотека {$a} не може да се учита.';
$string['msg_libunknown'] = 'Библиотека {$a} није доступна на овом сајту.';
$string['msg_loop'] = 'Заустављено: петља у линији {$a} радила је дуже од једне секунде.';
$string['msg_navigation'] = 'Страница је покушала да отвори другу адресу, па је преглед заустављен.';
$string['msg_nocanvas'] = 'Мрежа платна: на страници нема елемента canvas.';
$string['msg_syntax'] = 'Синтаксна грешка у линији {$a->line}: {$a->message}';
$string['msg_toolarge'] = 'Фајл {$a} је превелик за покретање (ограничење је 256 KB).';
$string['pluginname'] = 'WebLab';
$string['preset_canvas_arcs'] = 'Платно: лукови и криве';
$string['preset_canvas_arcs_desc'] = 'arc са угловима у радијанима и Безијеова крива.';
$string['preset_canvas_fence'] = 'Платно: ограда';
$string['preset_canvas_fence_desc'] = 'Функција и петља понављају једну даску по платну.';
$string['preset_canvas_game'] = 'Платно: мала игра';
$string['preset_canvas_game_desc'] = 'requestAnimationFrame, тастатура и судар: ухвати лоптицу.';
$string['preset_canvas_image'] = 'Платно: слике';
$string['preset_canvas_image_desc'] = 'drawImage са положајем и са новом величином, када се слика учита.';
$string['preset_canvas_math'] = 'Платно: геометријско тело';
$string['preset_canvas_math_desc'] = 'Обележен квадар са испрекиданом задњом страном; затим нацртај пирамиду.';
$string['preset_canvas_paths'] = 'Платно: путање';
$string['preset_canvas_paths_desc'] = 'beginPath, moveTo, lineTo и closePath: троугао, затим кућа.';
$string['preset_canvas_rect'] = 'Платно: правоугаоници';
$string['preset_canvas_rect_desc'] = 'fillRect, strokeRect и clearRect и где је тачка (0, 0).';
$string['preset_canvas_robot'] = 'Платно: робот';
$string['preset_canvas_robot_desc'] = 'Фигура од правоугаоника; додај руке, ноге и уста.';
$string['preset_canvas_styles'] = 'Платно: стилови линија и попуне';
$string['preset_canvas_styles_desc'] = 'lineWidth, lineCap, lineJoin, setLineDash и globalAlpha.';
$string['preset_canvas_text'] = 'Платно: текст';
$string['preset_canvas_text_desc'] = 'font, fillText, strokeText и поравнање текста.';
$string['preset_css_boxmodel'] = 'Боx модел';
$string['preset_css_boxmodel_desc'] = 'content-box и border-box: ширина оквира са унутрашњом маргином и ивицом.';
$string['preset_css_flex_cards'] = 'Flexbox картице';
$string['preset_css_flex_cards_desc'] = 'Картице које се преламају у редове са поравнатим дугмадима на дну.';
$string['preset_css_flex_nav'] = 'Flexbox навигација';
$string['preset_css_flex_nav_desc'] = 'Мени са логом лево и линковима десно.';
$string['preset_css_flex_portfolio'] = 'Портфолио са Flexbox-ом';
$string['preset_css_flex_portfolio_desc'] = 'Заглавље са менијем и картице које се преламају.';
$string['preset_css_grid_cards'] = 'CSS Grid картице';
$string['preset_css_grid_cards_desc'] = 'Шест картица у три једнаке колоне са размаком.';
$string['preset_css_grid_dashboard'] = 'Grid контролна табла';
$string['preset_css_grid_dashboard_desc'] = 'Заглавље, бочна трака, главни садржај и подножје преко grid-template-areas.';
$string['preset_css_grid_gallery'] = 'Галерија са CSS Grid-ом';
$string['preset_css_grid_gallery_desc'] = 'Широке и високе ћелије и празно поље у мрежи.';
$string['preset_css_media'] = 'Мобиле-фирст медиа упит';
$string['preset_css_media_desc'] = 'Једна колона на телефону, бочна трака поред садржаја од 768 px.';
$string['preset_css_media_three'] = 'Лаптоп, таблет и телефон';
$string['preset_css_media_three_desc'] = 'Media упити за једну, две и три колоне.';
$string['preset_css_position_badge'] = 'Лепљиво заглавље и беџеви';
$string['preset_css_position_badge_desc'] = 'Трака са position: sticky и беџ у углу картице преко position: absolute.';
$string['preset_css_transitions'] = 'Транзиције и анимације';
$string['preset_css_transitions_desc'] = 'Глатка CSS транзиција на прелаз мишем и @keyframes анимација.';
$string['preset_css_vars_theme'] = 'CSS променљиве и тамна тема';
$string['preset_css_vars_theme_desc'] = 'Боје у CSS променљивама, дугме мења тему.';
$string['preset_html_article'] = 'Семантички чланак';
$string['preset_html_article_desc'] = 'header, nav, main, article и footer странице блога.';
$string['preset_html_details_faq'] = 'Питања и дефиниције';
$string['preset_html_details_faq_desc'] = 'Елементи details и summary без JavaScript кода и речник појмова (dl).';
$string['preset_html_form'] = 'Форма за пријаву са валидацијом';
$string['preset_html_form_desc'] = 'Лабеле, обавезна поља, поља за е-пошту и број.';
$string['preset_html_gallery'] = 'Приступачна галерија слика';
$string['preset_html_gallery_desc'] = 'Слике у figure елементима са alt текстом и figcaption потписом.';
$string['preset_html_nav_lists'] = 'Угњеждене листе и навигација';
$string['preset_html_nav_lists_desc'] = 'Путања странице (breadcrumb) и угњеждене листе унутар nav елемената.';
$string['preset_html_table'] = 'Табела са заглављем';
$string['preset_html_table_desc'] = 'Распоред часова са caption, thead, tbody и colspan.';
$string['preset_js_accordion'] = 'Хармоника без библиотека';
$string['preset_js_accordion_desc'] = 'Отварање и затварање одговора чистим JavaScript кодом и aria-expanded атрибутом.';
$string['preset_js_counter'] = 'Бројач кликова';
$string['preset_js_counter_desc'] = 'Дугме које броји своје кликове.';
$string['preset_js_dom_traversal'] = 'Кретање кроз DOM';
$string['preset_js_dom_traversal_desc'] = 'parentNode, суседни чворови, children и childNodes.';
$string['preset_js_event_propagation'] = 'Пропагација догађаја';
$string['preset_js_event_propagation_desc'] = 'Фазе хватања и издизања и stopPropagation.';
$string['preset_js_filter_table'] = 'Филтрирање табеле';
$string['preset_js_filter_table_desc'] = 'Редови се сакривају док куцаш у поље за претрагу.';
$string['preset_js_food_order'] = 'Наруџбеница';
$string['preset_js_food_order_desc'] = 'Означене ставке праве текст наруџбенице са укупном ценом.';
$string['preset_js_form_validate'] = 'Валидација форме са порукама';
$string['preset_js_form_validate_desc'] = 'Поруке о грешкама испод поља уместо облачића прегледача.';
$string['preset_js_gallery_swap'] = 'Мењање слике';
$string['preset_js_gallery_swap_desc'] = 'Дугмад мењају src и alt једне слике.';
$string['preset_js_lightbox'] = 'Галерија са увећањем';
$string['preset_js_lightbox_desc'] = 'Клик на сличицу отвара увећани приказ са потписом.';
$string['preset_js_mock_data'] = 'Приказ и филтрирање JSON података';
$string['preset_js_mock_data_desc'] = 'Приказ локалног низа објеката и филтрирање по категорији без мреже.';
$string['preset_js_modal'] = 'Модални дијалог';
$string['preset_js_modal_desc'] = 'Отварање и затварање дијалога дугметом, кликом ван оквира и тастером Escape.';
$string['preset_js_quiz_score'] = 'Квиз са поенима';
$string['preset_js_quiz_score_desc'] = 'Радио одговор гранањем, поља за потврду петљом и испис поена.';
$string['preset_js_sum_two'] = 'Збир два броја';
$string['preset_js_sum_two_desc'] = 'onclick, вредности два поља и innerHTML.';
$string['preset_js_tabs'] = 'Приступачни табови';
$string['preset_js_tabs_desc'] = 'Пребацивање картица и панела са aria-selected атрибутом.';
$string['preset_js_todo'] = 'Листа задатака';
$string['preset_js_todo_desc'] = 'Додај задатке и означи их као завршене.';
$string['preset_js_vat'] = 'Калкулатор цене и PDV-а';
$string['preset_js_vat_desc'] = 'Укупан износ се мења на сваки притисак тастера.';
$string['preset_libs_bootstrap_cards'] = 'Bootstrap картице';
$string['preset_libs_bootstrap_cards_desc'] = 'Респонзивна мрежа Bootstrap 5 картица.';
$string['preset_libs_jquery_accordion'] = 'jQuery хармоника';
$string['preset_libs_jquery_accordion_desc'] = 'Питања која се отварају и затварају кликом.';
$string['preset_ui_class'] = 'Наше одељење';
$string['preset_ui_class_desc'] = 'Наслови, листе и линкови на делове исте странице.';
$string['preset_ui_cyrillic'] = 'Ћирилица и латиница';
$string['preset_ui_cyrillic_desc'] = 'meta charset utf-8 и исти текст на оба писма.';
$string['preset_ui_inline_style'] = 'Стил у елементу';
$string['preset_ui_inline_style_desc'] = 'Атрибут style, прво од три места за CSS.';
$string['preset_ui_internal_style'] = 'Стил у страници';
$string['preset_ui_internal_style_desc'] = 'Иста страница са елементом style и класом.';
$string['preset_ui_lab_rules'] = 'Правила нашег кабинета';
$string['preset_ui_lab_rules_desc'] = 'Уређене, неуређене и угнежђене листе.';
$string['preset_ui_news'] = 'Школске вести';
$string['preset_ui_news_desc'] = 'section, article, figure, figcaption, details и summary.';
$string['preset_ui_quiz_form'] = 'Форма за квиз';
$string['preset_ui_quiz_form_desc'] = 'Радио дугмад, поља за потврду, листа, клизач и поље за датум.';
$string['preset_ui_robot_anim'] = 'Анимирани робот';
$string['preset_ui_robot_anim_desc'] = 'Робот од облика који скаче помоћу @keyframes.';
$string['preset_ui_shapes'] = 'Облици помоћу CSS-а';
$string['preset_ui_shapes_desc'] = 'Квадрат, круг, овал и троугао од елемената div.';
$string['preset_ui_timetable'] = 'Распоред часова';
$string['preset_ui_timetable_desc'] = 'Табела са rowspan за блок час и colspan.';
$string['presetcat_css'] = 'CSS распоред и респонзивни дизајн';
$string['presetcat_design2'] = 'Веб дизајн II (план 2024)';
$string['presetcat_html'] = 'HTML структура и форме';
$string['presetcat_js'] = 'JavaScript, DOM и догађаји';
$string['presetcat_libs'] = 'Библиотеке';
$string['presetcat_prog3'] = 'Веб програмирање III (план 2024)';
$string['previewtitle'] = 'Преглед странице';
$string['privacy:metadata'] = 'Филтер WebLab не чува личне податке.';
$string['readonly'] = 'само за читање';
$string['reloadpage'] = 'Поново учитај страницу';
$string['reset'] = 'Врати почетно';
$string['run'] = 'Покрени';
$string['toolbar'] = 'WebLab алати';
$string['viewport'] = 'Ширина';
$string['viewport_desktop'] = 'Рачунар';
$string['viewport_mobile'] = 'Телефон (375 px)';
$string['viewport_tablet'] = 'Таблет (768 px)';
