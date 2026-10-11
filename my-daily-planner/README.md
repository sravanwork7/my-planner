# My Daily Planner

A mobile-friendly personal timetable, routine and study planner. The supplied 18 college classes are loaded on first use; no personal routine is invented.

## Use your planner

- **Today:** see the full day from 6:00 AM to 11:00 PM with college classes and editable free slots. Tap a free slot to add an activity with its time already filled in. Check off activities, review free gaps, or select an activity's menu to mark it skipped or edit it.
- **Timetable:** view the week or a single day. Select an activity, then **Edit or move activity** to change the date, times, subject, room, or notes.
- **Recurring activities:** choose **Only this occurrence** or **This and future occurrences** before editing or deleting. The repeat weekdays determine which days a weekly activity appears on, beginning at the chosen date.
- **Tasks:** add assignments or study tasks with subject and due date; filter overdue or completed tasks.
- **Settings:** change theme, switch the clock format, or export/import a JSON backup.

All times are in **Asia/Kolkata**. An end time earlier than the start continues into the next day. Overlap warnings can be acknowledged if the overlap is intentional.

## Your data

Data stays in the browser on the current device. It does not sync between browsers, devices, the local preview and the hosted app, or the standalone file. Use **Settings → Export backup** and **Import backup** to transfer it. Keep backups before clearing browser data. Private/incognito mode may discard data when closed.

No app account is required. The hosted Sites link is private and may require the site owner's ChatGPT sign-in to access it. The separate `My Daily Planner.html` file can be opened directly in a modern desktop browser without a hosting sign-in. Local-file storage support can vary by browser; the app shows an error instead of pretending a save succeeded.

Reminders are off by default. They ask for notification permission only when enabled in Settings. Alerts require the planner to remain open and the device awake; closed-tab and background delivery are not supported. Importing a backup leaves reminders off until you enable them.

## Files

`dist/index.html`, `dist/styles.css`, `dist/core.js`, and `dist/app.js` form the static website. There are no installation or build dependencies. The hosted version uses optional Google Fonts with system-font fallbacks; the standalone copy has no external dependencies.

## Verification

Validated seed classes, India date boundaries, one-occurrence and future-series edits/deletions, moved occurrences, separate daily completion, overlap and overnight handling, backup round-tripping, and malformed-backup rejection with 21 automated checks. Browser checks covered activity creation, overlap warnings, editing, reload persistence, completion actions, tasks, preferences, export/import, and the phone layout. Native notification delivery depends on the user's browser permission and was not enabled during testing.


## Daily motivation
A decorative daily quote uses the supplied sky artwork and rotates through 31 reminders. The quote changes at midnight in Asia/Kolkata, stays stable during the day, and works without a quote service or account.


## Weekly review
Open Review, or choose Review last week on Today. Browse Monday–Sunday weeks, choose a day, and inspect completed, skipped and pending activities. Pending means no completion is recorded. Save a weekly reflection about what went well and one improvement. These notes are included in backups. Weekly review counts overnight activities once, on the day they start.


## College menu
The Menu page contains all 217 non-empty meal entries from SRM MENU for oct 26.xlsx, with seven weekday menus for October 2026. Today shows a compact preview for its selected date. No meal times or personal activities are invented. Dates outside October show an unavailable message.
