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
 * WebLab filter settings.
 *
 * @package    filter_weblab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

if ($ADMIN->fulltree) {
    $settings->add(new admin_setting_configmulticheckbox(
        'filter_weblab/allowedlibs',
        new lang_string('allowedlibs', 'filter_weblab'),
        new lang_string('allowedlibs_desc', 'filter_weblab'),
        array_fill_keys(array_keys(\filter_weblab\text_filter::LIBS), 1),
        \filter_weblab\text_filter::LIBS
    ));
    $settings->add(new admin_setting_configtextarea(
        'filter_weblab/allowedhosts',
        new lang_string('allowedhosts', 'filter_weblab'),
        new lang_string('allowedhosts_desc', 'filter_weblab'),
        '',
        PARAM_RAW,
        '40',
        '4'
    ));
}
