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
 * Bundle size budget test for thirdparty assets in filter_weblab.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const MAX_THIRDPARTY_BYTES = 3 * 1024 * 1024;

const walkBytes = (dir) => {
    let total = 0;
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            total += walkBytes(full);
        } else if (entry.isFile()) {
            total += fs.statSync(full).size;
        }
    }
    return total;
};

test('thirdparty directory stays within the 3 MB size budget', () => {
    const dir = path.resolve(process.cwd(), 'thirdparty');
    const bytes = walkBytes(dir);
    assert.ok(bytes > 0, 'thirdparty directory should not be empty');
    assert.ok(
        bytes <= MAX_THIRDPARTY_BYTES,
        `thirdparty size ${Math.round(bytes / 1024)} KB exceeds ${MAX_THIRDPARTY_BYTES / 1024} KB budget; consider local_weblab_packs`
    );
});
