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
 * WebLab web programming sandbox filter.
 *
 * @package    filter_weblab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace filter_weblab;

/**
 * Turns embedded WebLab exercises (data-weblab) into live HTML, CSS and JavaScript sandboxes.
 *
 * @package    filter_weblab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class text_filter extends \core_filters\text_filter {
    /** @var array Library packs in thirdparty/packs (id => name and version), the same as amd/src/packs.js. */
    public const LIBS = [
        'jquery' => 'jQuery 3.8.0',
        'bootstrap' => 'Bootstrap 5.3.9',
        'tailwind' => 'Tailwind CSS 4.3.5',
        'react' => 'React with htm 18.3.1',
        'vue' => 'Vue 3.5.47',
    ];

    /**
     * Ids of the packs the site allows (all until the setting is saved).
     *
     * @return string[]
     */
    public static function allowed_libs(): array {
        $value = get_config('filter_weblab', 'allowedlibs');
        if ($value === false) {
            return array_keys(self::LIBS);
        }
        return array_values(array_intersect(array_keys(self::LIBS), explode(',', (string) $value)));
    }

    /**
     * Hosts the preview may load images, audio, video and frames from (none until the admin lists them).
     *
     * @return string[]
     */
    public static function allowed_hosts(): array {
        $hosts = [];
        foreach (preg_split('/[\s,]+/', strtolower((string) get_config('filter_weblab', 'allowedhosts'))) as $host) {
            if (preg_match('/^(?:\*\.)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/D', $host)) {
                $hosts[$host] = $host;
            }
        }
        return array_values($hosts);
    }

    /** @var array<int, bool> Tracks pages that already queued the WebLab viewer AMD module. */
    private static array $initialised = [];

    /**
     * Load the WebLab viewer AMD module when the text contains an embedded exercise.
     *
     * @param string $text
     * @param array $options
     * @return string
     */
    public function filter($text, array $options = []) {
        global $PAGE;
        if (!is_string($text) || strpos($text, 'data-weblab') === false) {
            return $text;
        }
        $pageid = spl_object_id($PAGE);
        if (!empty(self::$initialised[$pageid])) {
            return $text;
        }
        self::$initialised[$pageid] = true;
        $context = $PAGE->context;
        $work = ['contextid' => $context->id, 'share' => false, 'view' => false, 'broadcast' => false, 'follow' => false];
        if (isloggedin() && !isguestuser() && $context->get_course_context(false)) {
            $work['share'] = has_capability('filter/weblab:sharework', $context);
            $work['view'] = has_capability('filter/weblab:viewclasswork', $context);
            $work['broadcast'] = has_capability('filter/weblab:broadcast', $context);
            $work['follow'] = !$work['broadcast'];
        }
        // The tutor character (local_labtutor, optional): null when the plugin is missing or off on this page.
        $tutor = class_exists('\\local_labtutor\\local\\tutor') ? \local_labtutor\local\tutor::config($context) : null;
        $PAGE->requires->js_call_amd(
            'filter_weblab/viewer',
            'init',
            [self::allowed_libs(), $work, self::allowed_hosts(), $tutor]
        );
        return $text;
    }
}
