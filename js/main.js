/*
SI 338 Client Project - UMSI Engaged Learning Office
main.js: loaded on every page with "defer" so the HTML is ready before it runs.

  1. Footer year: keeps the copyright year current.
  2. Saved checklists (unique addition): checklist progress is stored in the
     browser with localStorage, shown in a progress bar, and announced to
     screen readers.

Citation: drafted with help from Claude (Anthropic), then reviewed and tested by me.
*/

(function () {
    "use strict";

    /* ---------- 1. Footer year ---------- */
    var yearElement = document.getElementById("year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    /* ---------- 2. Saved checklists ---------- */

    // localStorage can be blocked (private browsing, strict settings),
    // so every read and write is wrapped in try/catch to avoid console errors.
    function loadSaved(key) {
        try {
            var saved = window.localStorage.getItem(key);
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            return [];
        }
    }

    function save(key, ids) {
        try {
            window.localStorage.setItem(key, JSON.stringify(ids));
        } catch (error) {
            // Progress still works for this visit, it just won't be remembered.
        }
    }

    function setUpChecklist(tracker) {
        var key = "elo-checklist-" + tracker.getAttribute("data-checklist");
        var boxes = tracker.querySelectorAll('input[type="checkbox"]');
        var panel = tracker.querySelector(".checklist-progress");
        var bar = tracker.querySelector("progress");
        var status = tracker.querySelector(".progress-text");
        var resetButton = tracker.querySelector(".checklist-reset");
        var total = boxes.length;

        if (!panel || !bar || !status || !resetButton || total === 0) {
            return;
        }

        function update(message) {
            var checkedIds = [];

            for (var i = 0; i < boxes.length; i++) {
                var listItem = boxes[i].closest("li");

                if (boxes[i].checked) {
                    checkedIds.push(boxes[i].id);
                }
                if (listItem) {
                    listItem.classList.toggle("is-done", boxes[i].checked);
                }
            }

            var count = checkedIds.length;
            var summary = count + " of " + total + " complete";

            if (count === total) {
                summary += ". Nice work, this checklist is finished!";
            }

            bar.max = total;
            bar.value = count;
            bar.textContent = count + " of " + total;
            status.textContent = message ? message + " " + summary : summary;

            save(key, checkedIds);
        }

        // Restore anything the student checked on an earlier visit
        var savedIds = loadSaved(key);

        for (var i = 0; i < boxes.length; i++) {
            boxes[i].checked = savedIds.indexOf(boxes[i].id) !== -1;
        }

        tracker.addEventListener("change", function (event) {
            if (event.target.matches('input[type="checkbox"]')) {
                update();
            }
        });

        resetButton.addEventListener("click", function () {
            for (var i = 0; i < boxes.length; i++) {
                boxes[i].checked = false;
            }
            update("Checklist reset.");
        });

        panel.hidden = false;
        update();
    }

    var trackers = document.querySelectorAll("[data-checklist]");

    for (var t = 0; t < trackers.length; t++) {
        setUpChecklist(trackers[t]);
    }
}());
