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
 * The media files of an exercise in the WebLab widget: the author adds, describes and removes them, the student reads
 * their sources.
 *
 * @module     filter_weblab/ui/media-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Templates from 'core/templates';
import Notification from 'core/notification';
import {
    MAX_MEDIA_FILES, MAX_MEDIA_TOTAL, MAX_MEDIA_BYTES, MEDIA_TYPES, mediaType, readMedia, dataBytes, normaliseMedia,
} from '../engine/media-lazy';

/**
 * Show the media of an exercise.
 *
 * @param {HTMLElement} host replaced by the list
 * @param {Object} options
 * @param {Object} options.media path => {data, source}
 * @param {boolean} options.canChange the author edits the media
 * @param {string} options.uid id prefix of the widget
 * @param {Object} options.strings strings of the widget (mediatype, mediasize, mediatotal, mediaexists)
 * @param {Function} options.onChange called after every change
 * @returns {Object} {getMedia, setMedia}
 */
export const mediaPane = (host, options) => {
    let media = normaliseMedia(options.media);
    let error = '';

    const render = async() => {
        const paths = Object.keys(media);
        host.hidden = !paths.length && !options.canChange;
        if (host.hidden) {
            return;
        }
        const items = paths.map((path, index) => {
            const type = mediaType(path) || '';
            return {path, index, source: media[path].source, data: media[path].data, isimage: type.startsWith('image/'),
                isaudio: type.startsWith('audio/'), isvideo: type.startsWith('video/')};
        });
        const {html, js} = await Templates.renderForPromise('filter_weblab/media', {
            uid: options.uid, canchange: options.canChange, items, hasitems: items.length > 0,
        });
        Templates.replaceNodeContents(host, html, js);
        const message = host.querySelector('[data-region="mediaerror"]');
        if (message) {
            message.textContent = error;
        }
    };

    const total = () => Object.values(media).reduce((sum, entry) => sum + dataBytes(entry.data), 0);

    host.addEventListener('change', async(e) => {
        const input = e.target.closest('[data-media-file]');
        if (!input || !input.files.length) {
            return;
        }
        const file = input.files[0];
        input.value = '';
        // The name is the path: a folder by kind (img, audio, video) keeps the pages tidy.
        const name = file.name.replace(/[^A-Za-z0-9_.-]/g, '_').replace(/^[.-]+/, '_');
        const folder = mediaType(name) ? mediaType(name).split('/')[0] : '';
        const path = `${folder === 'image' ? 'img' : folder}/${name}`;
        error = '';
        if (!mediaType(name)) {
            error = options.strings.mediatype.replace('{$a}', Object.keys(MEDIA_TYPES).join(', '));
        } else if (media[path]) {
            error = options.strings.mediaexists;
        } else if (Object.keys(media).length >= MAX_MEDIA_FILES || total() + file.size > MAX_MEDIA_TOTAL) {
            error = options.strings.mediatotal;
        } else if (file.size > MAX_MEDIA_BYTES) {
            error = options.strings.mediasize;
        } else {
            const read = await readMedia(file, name);
            if (read.ok) {
                media[path] = {data: read.data, source: ''};
                options.onChange();
            } else {
                error = options.strings[read.error === 'size' ? 'mediasize' : 'mediatype'].replace('{$a}', '');
            }
        }
        await render();
    });
    host.addEventListener('click', (e) => {
        const button = e.target.closest('[data-media-remove]');
        if (button) {
            delete media[button.dataset.mediaRemove];
            error = '';
            render().then(() => options.onChange()).catch(Notification.exception);
        }
    });
    host.addEventListener('input', (e) => {
        const input = e.target.closest('[data-media-source]');
        if (input && media[input.dataset.mediaSource]) {
            media[input.dataset.mediaSource].source = input.value.slice(0, 200);
            options.onChange();
        }
    });
    render();
    return {
        getMedia: () => JSON.parse(JSON.stringify(media)),
        setMedia: (next) => {
            media = normaliseMedia(next);
            return render();
        },
    };
};
