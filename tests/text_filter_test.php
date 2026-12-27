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

namespace filter_weblab;

/**
 * Unit tests for the WebLab filter.
 *
 * @package    filter_weblab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @covers     \filter_weblab\text_filter
 */
final class text_filter_test extends \advanced_testcase {
    /**
     * Run the filter on a text in a fresh page.
     *
     * @param string $text
     * @return array [filtered text, JavaScript the page requires]
     */
    private function filter_text(string $text): array {
        global $PAGE;
        $this->resetAfterTest();
        $PAGE = new \moodle_page();
        $PAGE->set_url('/');
        $PAGE->set_context(\context_system::instance());
        $filter = new text_filter(\context_system::instance(), []);
        $filtered = $filter->filter($text);
        return [$filtered, $PAGE->requires->get_end_code()];
    }

    /**
     * Text without a WebLab exercise is left untouched and loads no JavaScript.
     */
    public function test_plain_text(): void {
        [$filtered, $js] = $this->filter_text('<p>No exercise here.</p>');
        $this->assertSame('<p>No exercise here.</p>', $filtered);
        $this->assertStringNotContainsString('filter_weblab/viewer', $js);
    }

    /**
     * Text containing data-weblab keeps its markup and loads filter_weblab/viewer.
     */
    public function test_exercise_loads_viewer(): void {
        $text = '<div class="weblab-embed" data-weblab="1" data-config="{&quot;schema&quot;:&quot;weblab-v1&quot;}"></div>';
        [$filtered, $js] = $this->filter_text($text);
        $this->assertSame($text, $filtered);
        $this->assertStringContainsString('filter_weblab/viewer', $js);
    }

    /**
     * The allowed library packs: all until the setting is saved, then the checked ones, and they reach the viewer.
     */
    public function test_allowed_libs(): void {
        $this->resetAfterTest();
        $this->assertSame(['jquery', 'bootstrap', 'tailwind', 'react', 'vue'], text_filter::allowed_libs());
        set_config('allowedlibs', 'bootstrap,unknown', 'filter_weblab');
        $this->assertSame(['bootstrap'], text_filter::allowed_libs());
        set_config('allowedlibs', '', 'filter_weblab');
        $this->assertSame([], text_filter::allowed_libs());
        set_config('allowedlibs', 'jquery', 'filter_weblab');
        [, $js] = $this->filter_text('<div data-weblab="1"></div>');
        $this->assertStringContainsString('["jquery"]', $js);
    }

    /**
     * Multiple WebLab embeds on the same page schedule viewer::init only once.
     */
    public function test_multiple_embeds_load_viewer_once(): void {
        global $PAGE;
        $this->resetAfterTest();
        $PAGE = new \moodle_page();
        $PAGE->set_url('/');
        $PAGE->set_context(\context_system::instance());
        $filter = new text_filter(\context_system::instance(), []);
        $embed = '<div class="weblab-embed" data-weblab="1" data-config="{}"></div>';
        $filter->filter($embed);
        $once = substr_count($PAGE->requires->get_end_code(), 'filter_weblab/viewer');
        $filter->filter($embed);
        $twice = substr_count($PAGE->requires->get_end_code(), 'filter_weblab/viewer');
        $this->assertGreaterThan(0, $once);
        $this->assertSame($once, $twice);
    }
}
