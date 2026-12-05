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
 * Language strings for filter_weblab, language 'en'.
 *
 * @package    filter_weblab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

$string['a11y_button_name'] = 'Button without a name: {$a->element}';
$string['a11y_contrast'] = 'Low text contrast {$a->ratio}:1, needs at least {$a->min}:1: {$a->element}';
$string['a11y_count'] = 'Accessibility: problems found: {$a}.';
$string['a11y_heading_order'] = 'Heading level skipped (h{$a->from} to h{$a->to}): {$a->element}';
$string['a11y_img_alt'] = 'Image without alt text: {$a->element}';
$string['a11y_input_label'] = 'Form field without a label: {$a->element}';
$string['a11y_link_name'] = 'Link without text: {$a->element}';
$string['a11y_none'] = 'Accessibility: no problems found.';
$string['a11y_table_headers'] = 'Table without header cells (th): {$a->element}';
$string['a11ycheck'] = 'Check accessibility';
$string['allowedlibs'] = 'Allowed libraries';
$string['allowedlibs_desc'] = 'Libraries that exercises may load into the preview. They are offline copies inside the plugin; no CDN is used.';
$string['autorun'] = 'Auto-run';
$string['canvasgrid'] = 'Canvas grid';
$string['clearconsole'] = 'Clear';
$string['console'] = 'Console';
$string['el_attribute'] = 'style attribute';
$string['el_border'] = 'border';
$string['el_boxmodel'] = 'Box model (px)';
$string['el_child'] = 'First child';
$string['el_computed'] = 'Computed values';
$string['el_content'] = 'content';
$string['el_library'] = 'library';
$string['el_line'] = '{$a->file}, line {$a->line}';
$string['el_margin'] = 'margin';
$string['el_next'] = 'Next';
$string['el_norules'] = 'No CSS rule applies to this element.';
$string['el_overridden'] = 'overridden';
$string['el_padding'] = 'padding';
$string['el_page'] = 'style element in index.html';
$string['el_parent'] = 'Parent';
$string['el_prev'] = 'Previous';
$string['el_rules'] = 'CSS rules, strongest first';
$string['exitfullscreen'] = 'Exit full screen';
$string['files'] = 'Files';
$string['filtername'] = 'WebLab';
$string['fullscreen'] = 'Full screen';
$string['html_charset'] = 'Line {$a->line}: the page has no meta charset.';
$string['html_comment'] = 'Line {$a->line}: the comment is not closed.';
$string['html_doctype'] = 'Line {$a->line}: the page does not start with <!DOCTYPE html>.';
$string['html_duplicate_attr'] = 'Line {$a->line}: <{$a->tag}> has the attribute {$a->other} twice.';
$string['html_duplicate_id'] = 'Line {$a->line}: the id "{$a->other}" is used again.';
$string['html_lang'] = 'Line {$a->line}: the html element has no lang attribute.';
$string['html_misnested'] = 'Line {$a->line}: <{$a->tag}> is not closed before </{$a->other}> (wrong nesting).';
$string['html_p_block'] = 'Line {$a->line}: <{$a->tag}> cannot be inside a paragraph; the paragraph ends before it.';
$string['html_self_closing'] = 'Line {$a->line}: <{$a->tag} /> does not close the element in HTML.';
$string['html_stray_end'] = 'Line {$a->line}: </{$a->tag}> has no start tag.';
$string['html_unclosed'] = 'Line {$a->line}: <{$a->tag}> is not closed.';
$string['html_void_end'] = 'Line {$a->line}: <{$a->tag}> has no end tag.';
$string['htmlcheck'] = 'Check HTML';
$string['htmlcheck_count'] = 'HTML: problems found: {$a}.';
$string['htmlcheck_none'] = 'HTML: no problems found.';
$string['inspect'] = 'Inspect layout';
$string['inspectelement'] = 'Inspect element';
$string['invalidconfig'] = 'This WebLab exercise could not be read.';
$string['msg_domlimit'] = 'The page created {$a} elements (the limit is 50,000), so the preview was stopped.';
$string['msg_error'] = 'Error on line {$a->line}: {$a->message}';
$string['msg_hang'] = 'The preview stopped responding and was removed. If the next run does not start, reload the page.';
$string['msg_libfailed'] = 'The library {$a} could not be loaded.';
$string['msg_libunknown'] = 'The library {$a} is not available on this site.';
$string['msg_loop'] = 'Stopped: the loop on line {$a} ran for more than one second.';
$string['msg_navigation'] = 'The page tried to open another address, so the preview was stopped.';
$string['msg_nocanvas'] = 'Canvas grid: the page has no canvas.';
$string['msg_syntax'] = 'Syntax error on line {$a->line}: {$a->message}';
$string['msg_toolarge'] = 'The file {$a} is too large to run (the limit is 256 KB).';
$string['pluginname'] = 'WebLab';
$string['preset_canvas_arcs'] = 'Canvas: arcs and curves';
$string['preset_canvas_arcs_desc'] = 'arc with angles in radians and a Bezier curve.';
$string['preset_canvas_fence'] = 'Canvas: fence';
$string['preset_canvas_fence_desc'] = 'A function and a loop repeat one board across the canvas.';
$string['preset_canvas_game'] = 'Canvas: small game';
$string['preset_canvas_game_desc'] = 'requestAnimationFrame, keyboard and collision: catch the ball.';
$string['preset_canvas_image'] = 'Canvas: images';
$string['preset_canvas_image_desc'] = 'drawImage with a position and with a new size, after the image has loaded.';
$string['preset_canvas_math'] = 'Canvas: geometric solid';
$string['preset_canvas_math_desc'] = 'A labelled cuboid with dashed hidden faces; then draw a pyramid.';
$string['preset_canvas_paths'] = 'Canvas: paths';
$string['preset_canvas_paths_desc'] = 'beginPath, moveTo, lineTo and closePath: a triangle, then a house.';
$string['preset_canvas_rect'] = 'Canvas: rectangles';
$string['preset_canvas_rect_desc'] = 'fillRect, strokeRect and clearRect, and where the point (0, 0) is.';
$string['preset_canvas_robot'] = 'Canvas: robot';
$string['preset_canvas_robot_desc'] = 'A figure made of rectangles; add its arms, legs and mouth.';
$string['preset_canvas_styles'] = 'Canvas: line and fill styles';
$string['preset_canvas_styles_desc'] = 'lineWidth, lineCap, lineJoin, setLineDash and globalAlpha.';
$string['preset_canvas_text'] = 'Canvas: text';
$string['preset_canvas_text_desc'] = 'font, fillText, strokeText and the alignment of text.';
$string['preset_css_boxmodel'] = 'Box model';
$string['preset_css_boxmodel_desc'] = 'content-box and border-box: the width of a box with padding and border.';
$string['preset_css_flex_cards'] = 'Flexbox cards';
$string['preset_css_flex_cards_desc'] = 'Wrapping cards with aligned buttons at the bottom.';
$string['preset_css_flex_nav'] = 'Flexbox navigation bar';
$string['preset_css_flex_nav_desc'] = 'A menu with the logo on the left and the links on the right.';
$string['preset_css_flex_portfolio'] = 'Portfolio with Flexbox';
$string['preset_css_flex_portfolio_desc'] = 'A header with a menu and cards that wrap.';
$string['preset_css_grid_cards'] = 'CSS Grid cards';
$string['preset_css_grid_cards_desc'] = 'Six cards in three equal columns with a gap.';
$string['preset_css_grid_dashboard'] = 'Grid dashboard';
$string['preset_css_grid_dashboard_desc'] = 'Header, sidebar, main content and footer placed with grid-template-areas.';
$string['preset_css_grid_gallery'] = 'Gallery with CSS Grid';
$string['preset_css_grid_gallery_desc'] = 'Wide and tall cells and an empty cell in the grid.';
$string['preset_css_media'] = 'Mobile-first media query';
$string['preset_css_media_desc'] = 'One column on a phone, a sidebar next to the content from 768 px on.';
$string['preset_css_media_three'] = 'Laptop, tablet and phone';
$string['preset_css_media_three_desc'] = 'Media queries for one, two and three columns.';
$string['preset_css_position_badge'] = 'Sticky header and badges';
$string['preset_css_position_badge_desc'] = 'A sticky top bar and a corner badge placed with position: absolute.';
$string['preset_css_transitions'] = 'Transitions and keyframes';
$string['preset_css_transitions_desc'] = 'Smooth hover transition on a button and a @keyframes animation.';
$string['preset_css_vars_theme'] = 'CSS variables and dark mode';
$string['preset_css_vars_theme_desc'] = 'Colours in custom properties, a button switches the theme.';
$string['preset_html_article'] = 'Semantic article';
$string['preset_html_article_desc'] = 'header, nav, main, article and footer of a blog page.';
$string['preset_html_details_faq'] = 'Expandable FAQ and glossary';
$string['preset_html_details_faq_desc'] = 'details and summary elements without JavaScript, plus a dl glossary.';
$string['preset_html_form'] = 'Sign-up form with validation';
$string['preset_html_form_desc'] = 'Labels, required fields, e-mail and number inputs.';
$string['preset_html_gallery'] = 'Accessible image gallery';
$string['preset_html_gallery_desc'] = 'Images inside figure elements with alt text and figcaption captions.';
$string['preset_html_nav_lists'] = 'Nested lists and navigation';
$string['preset_html_nav_lists_desc'] = 'A breadcrumb trail and nested lists inside nav elements.';
$string['preset_html_table'] = 'Table with a header';
$string['preset_html_table_desc'] = 'A timetable with caption, thead, tbody and colspan.';
$string['preset_js_accordion'] = 'Vanilla JS accordion';
$string['preset_js_accordion_desc'] = 'Expandable answers built with plain JavaScript and aria-expanded.';
$string['preset_js_counter'] = 'Click counter';
$string['preset_js_counter_desc'] = 'A button that counts its clicks.';
$string['preset_js_dom_traversal'] = 'Moving through the DOM';
$string['preset_js_dom_traversal_desc'] = 'parentNode, siblings, children and childNodes.';
$string['preset_js_event_propagation'] = 'Event propagation';
$string['preset_js_event_propagation_desc'] = 'The capturing and bubbling phases and stopPropagation.';
$string['preset_js_filter_table'] = 'Live table filter';
$string['preset_js_filter_table_desc'] = 'Rows are hidden while you type into the search field.';
$string['preset_js_food_order'] = 'Food order';
$string['preset_js_food_order_desc'] = 'The checked items make the text of an order with the total.';
$string['preset_js_form_validate'] = 'Form validation with messages';
$string['preset_js_form_validate_desc'] = 'Error messages under the fields instead of the browser bubbles.';
$string['preset_js_gallery_swap'] = 'Picture switcher';
$string['preset_js_gallery_swap_desc'] = 'Buttons change the src and alt of one picture.';
$string['preset_js_lightbox'] = 'Gallery with lightbox';
$string['preset_js_lightbox_desc'] = 'Clicking a thumbnail opens a larger view with its caption.';
$string['preset_js_mock_data'] = 'Mock JSON list and filter';
$string['preset_js_mock_data_desc'] = 'Render a local array of objects and filter it by category offline.';
$string['preset_js_modal'] = 'Modal dialog';
$string['preset_js_modal_desc'] = 'Open and close a dialog with buttons, backdrop click and Escape.';
$string['preset_js_quiz_score'] = 'Quiz with points';
$string['preset_js_quiz_score_desc'] = 'A radio answer with if, check boxes with a loop and the score.';
$string['preset_js_sum_two'] = 'Sum of two numbers';
$string['preset_js_sum_two_desc'] = 'onclick, the values of two fields and innerHTML.';
$string['preset_js_tabs'] = 'Accessible tabs';
$string['preset_js_tabs_desc'] = 'Switch tab buttons and panels with aria-selected.';
$string['preset_js_todo'] = 'To-do list';
$string['preset_js_todo_desc'] = 'Add tasks and mark them as done.';
$string['preset_js_vat'] = 'Price and VAT calculator';
$string['preset_js_vat_desc'] = 'The total is updated on every key press.';
$string['preset_libs_bootstrap_cards'] = 'Bootstrap cards';
$string['preset_libs_bootstrap_cards_desc'] = 'A responsive grid of Bootstrap 5 cards.';
$string['preset_libs_jquery_accordion'] = 'jQuery accordion';
$string['preset_libs_jquery_accordion_desc'] = 'Questions that open and close with slideToggle.';
$string['preset_ui_class'] = 'Our class';
$string['preset_ui_class_desc'] = 'Headings, lists and links to parts of the same page.';
$string['preset_ui_cyrillic'] = 'Cyrillic and Latin script';
$string['preset_ui_cyrillic_desc'] = 'meta charset utf-8 and the same text in both scripts.';
$string['preset_ui_inline_style'] = 'Style in the element';
$string['preset_ui_inline_style_desc'] = 'The style attribute, the first of three places for CSS.';
$string['preset_ui_internal_style'] = 'Style in the page';
$string['preset_ui_internal_style_desc'] = 'The same page with a style element and a class.';
$string['preset_ui_lab_rules'] = 'Rules of our computer lab';
$string['preset_ui_lab_rules_desc'] = 'Ordered, unordered and nested lists.';
$string['preset_ui_news'] = 'School news';
$string['preset_ui_news_desc'] = 'section, article, figure, figcaption, details and summary.';
$string['preset_ui_quiz_form'] = 'Quiz form';
$string['preset_ui_quiz_form_desc'] = 'Radio buttons, check boxes, a list, a slider and a date field.';
$string['preset_ui_robot_anim'] = 'Animated robot';
$string['preset_ui_robot_anim_desc'] = 'A robot made of shapes that jumps with @keyframes.';
$string['preset_ui_shapes'] = 'Shapes with CSS';
$string['preset_ui_shapes_desc'] = 'A square, a circle, an oval and a triangle made of div elements.';
$string['preset_ui_timetable'] = 'Class timetable';
$string['preset_ui_timetable_desc'] = 'A table with rowspan for a double lesson and colspan.';
$string['presetcat_css'] = 'CSS layout and responsive design';
$string['presetcat_design2'] = 'Web design 2 (curriculum 2024)';
$string['presetcat_html'] = 'HTML structure and forms';
$string['presetcat_js'] = 'JavaScript, DOM and events';
$string['presetcat_libs'] = 'Libraries';
$string['presetcat_prog3'] = 'Web programming 3 (curriculum 2024)';
$string['previewtitle'] = 'Preview of the page';
$string['privacy:metadata'] = 'The WebLab filter does not store any personal data.';
$string['readonly'] = 'read-only';
$string['reloadpage'] = 'Reload page';
$string['reset'] = 'Reset';
$string['run'] = 'Run';
$string['toolbar'] = 'WebLab tools';
$string['viewport'] = 'Width';
$string['viewport_desktop'] = 'Desktop';
$string['viewport_mobile'] = 'Mobile (375 px)';
$string['viewport_tablet'] = 'Tablet (768 px)';
