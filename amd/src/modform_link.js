// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle. If not, see <http://www.gnu.org/licenses/>.


/**
 * Add a Reschedule shortcut beside date selectors in supported module forms.
 *
 * @module     local_reschedule/modform_link
 * @copyright  2026 Juan Pablo de Castro
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define([], function() {
    'use strict';

    /**
     * Add an accessible Reschedule link to each date selector.
     *
     * @param {string} url Reschedule URL scoped to the current course module.
     * @param {string} iconUrl Plugin icon URL.
     * @param {string} label Accessible link label.
     */
    const init = (url, iconUrl, label) => {
        document.querySelectorAll('.fdate_time_selector, .fdate_selector').forEach((selector) => {
            if (selector.dataset.rescheduleLinkAdded === 'true') {
                return;
            }

            const link = document.createElement('a');
            link.className = 'local-reschedule-modform-link';
            link.href = url;
            link.title = label;
            link.setAttribute('aria-label', label);

            const icon = document.createElement('img');
            icon.src = iconUrl;
            icon.alt = '';
            icon.setAttribute('aria-hidden', 'true');
            link.appendChild(icon);

            // Keep the shortcut beside Moodle's calendar button. Appending it
            // to the flex-wrapped selector makes it wrap onto a new line.
            const calendarButton = selector.querySelector('button[id$="_calendar"]');
            if (calendarButton) {
                // Moodle wraps the calendar button in a field item. Keep the
                // injected shortcut in that same non-wrapping button group.
                calendarButton.parentElement.classList.add('local-reschedule-date-actions');
                calendarButton.insertAdjacentElement('afterend', link);
            } else {
                selector.appendChild(link);
            }
            selector.dataset.rescheduleLinkAdded = 'true';
        });
    };

    return {init: init};
});
