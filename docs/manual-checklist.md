# Manual checklist

Checks run by hand on the real app. No Swift knowledge needed: every step is a terminal command or something to look at on screen. Run the whole list before closing an issue that touches the app.

## Setup (once per clone)

1. `make setup-signing` prints `ok, identity <hex>` (or `already done`).

## Build and tests

1. `make test` ends with `core boundary ok` and `Test run with N tests ... passed`.

## UI end to end

Before starting: grant Accessibility to the terminal (System Settings › Privacy & Security › Accessibility), so it can post keystrokes. Must pass before closing an issue that touches the app.

1. `make ui-e2e` ends with `ui-e2e ok`. Keep your hands off the keyboard meanwhile: it launches the app with the default shortcuts (yours are neither used nor changed), opens three TextEdit windows of its own, presses ⌥, ⌥Tab, ⌥⇧Tab, `` ⌥` ``, `` ⌥⇧` `` and `Esc` by itself, and checks in the unified log and on those windows what Downtab did. At the end it quits the app, closes its windows and brings back the app that was in front.
2. Run it in two worktrees at once: the second prints `waiting for the UI run in ...` and starts when the first ends; both end with `ui-e2e ok`.

## UI integration

Before starting: Accessibility granted to the terminal, as for `make ui-e2e`.

1. `make ui-integration` ends with `ui-integration ok`. Hands off meanwhile: it opens three TextEdit windows of its own, minimizes, hides and brings them forward, and opens the Fonts panel. At the end its windows are closed, TextEdit is running (and hidden or not) only as before, and the app that was in front is back in front.
2. With Accessibility turned off for the terminal, it stops at once with `ui-integration failed: grant the Accessibility permission to this terminal ...`.

## App launch

1. `make run` ends with a line `designated => identifier "io.doubleloop.downtab" and ...` and `running: ...`. The requirement ends with `certificate leaf[subject.OU] = "49CP6UC6KC"` where the login keychain holds the Developer ID, `certificate leaf = H"..."` elsewhere.
2. A Downtab icon (stacked rectangles) appears in the menu bar.
3. No Downtab icon appears in the Dock, and Downtab is not listed in ⌘Tab.
4. Click the menu bar icon: the menu shows `About Downtab`, `Check for Updates…`, `Preferences…` and `Quit Downtab`, in this order.
5. Click `About Downtab`: the standard About panel opens in front of other windows, with the Downtab name and icon, and a version and build matching `defaults read "$PWD/build/Downtab.app/Contents/Info" CFBundleShortVersionString` and `CFBundleVersion`. Close it.
6. Click `Quit Downtab`: the icon disappears.
7. Run `make run` again, then `make stop`: it prints `stopped` and the icon disappears.

## Signing survives rebuilds

1. Run `make bundle` twice. The `designated => ...` line is identical both times.
2. Grant Accessibility (needed from now on to detect the ⌥ release) in System Settings › Privacy & Security › Accessibility, rebuild with `make run`, and check Downtab is still enabled there without granting again.

## Accessibility permission

Before starting: `make run` with Accessibility granted. Revoke and grant only by toggling Downtab in System Settings › Privacy & Security › Accessibility (never `tccutil reset`: it drops the grant of every build). Re-enable it at the end.

1. Granted: the menu bar icon shows stacked rectangles and its menu has no `Accessibility Permission Missing…` item. The Preferences show `Accessibility: Granted`, with no highlight and no `Open System Settings` button.
2. Turn Downtab off in the Accessibility list. Within about a second: the menu bar icon becomes a warning triangle, the menu starts with `Accessibility Permission Missing…` (it opens the Preferences), and the Preferences' Accessibility row turns into a yellow box reading `Not granted: the shortcuts do nothing until you allow Downtab in System Settings.` with an `Open System Settings` button.
3. With the permission off, ⌥Tab and `` ⌥` `` do nothing: no Switcher appears and the front app does not change; in a text editor ⌥Tab types what it does without Downtab running.
4. `make stop`, then `make run` with the permission still off: the Preferences open by themselves with the Accessibility row highlighted, and the menu bar icon is the warning triangle.
5. Click `Open System Settings`: System Settings opens on Privacy & Security › Accessibility.
6. Turn Downtab on there, without restarting it: within about a second the icon returns to stacked rectangles, the Preferences read `Granted` and the box loses its highlight, and ⌥Tab opens the Switcher, which stays open while ⌥ is held and confirms on its release.
7. With the permission off, record a new App shortcut (e.g. ⌃Tab): it is accepted and stored but does nothing until the permission is turned back on; then it works. `Restore Defaults` afterwards.
8. With VoiceOver on (⌘F5), point at the menu bar icon with the permission off: it reads `Downtab: Accessibility permission missing`. Turn VoiceOver off.

## Switcher: open and Cancel

Before starting: `make run`, then open TextEdit, Safari and Notes in this order, clicking each to bring it to the front. In this section keep ⌥ held until `Esc`: releasing it confirms.

1. In Notes, press ⌥Tab and keep ⌥ held: the Switcher appears in the middle of the screen with the icons of Notes, Safari, TextEdit (most recently used first), Safari highlighted, and `Safari` written under the icons.
2. The menu bar still shows `Notes` as the active app while the Switcher is open.
3. Press `Esc`: the Switcher disappears. Type a few letters: they appear in Notes, without clicking anywhere first.
4. With two displays: move the pointer to the other display and press ⌥Tab: the Switcher appears on the display under the pointer. Press `Esc`.
5. Make Safari full screen (green button), press ⌥Tab: the Switcher appears above the full-screen Safari. Press `Esc`: Safari is still full screen and frontmost.
6. Switch to another Space (⌃→) and press ⌥Tab: the Switcher appears there too. Press `Esc`.
7. With the Switcher open, press ⌥Tab again: the icons stay in the same order. Press `Esc`.
8. Opening shows only the show delay: holding ⌥ after ⌥Tab, the Switcher appears after about a tenth of a second, never later, even right after launching a new app.

## Switcher: display

Needs two displays. Before starting: `defaults delete io.doubleloop.downtab switcherPlacement` (ignore "does not exist"), then `make run`. Put a TextEdit window on the display without the menu bar (the other display) and a Notes window on the menu bar display. Close every Finder window. Keep ⌥ held until `Esc`.

1. Open the Preferences: `Show Switcher on` reads `Display under pointer`. Click TextEdit, move the pointer to the menu bar display, ⌥Tab: the Switcher appears on the menu bar display. `Esc`.
2. Choose `Display with menu bar`: `defaults read io.doubleloop.downtab switcherPlacement` prints `menuBarDisplay`. Move the pointer to the other display, ⌥Tab: the Switcher appears on the menu bar display. Still holding ⌥, move the pointer back and forth and press Tab: the Switcher never moves. `Esc`.
3. Choose `Display with focused window`. Click TextEdit, move the pointer to the menu bar display, ⌥Tab: the Switcher appears on the other display. `Esc`. `` ⌥` ``: the Switcher and its Window list appear on the other display. `Esc`.
4. Click Notes, move the pointer to the other display, ⌥Tab: the Switcher appears on the menu bar display. `Esc`.
5. Drag the TextEdit window so that most of it is on the menu bar display, click it, ⌥Tab: the Switcher appears on the menu bar display. Move it back. `Esc`.
6. Click the desktop (Finder frontmost, no Finder window open), move the pointer to the other display, ⌥Tab: the Switcher appears on the menu bar display. `Esc`.
7. Open an Electron app (VS Code, Slack, Notion) with its window on the other display, click it, move the pointer to the menu bar display, ⌥Tab: the Switcher appears on the other display. `Esc`.
8. `make stop`, `make run`: the Preferences still read `Display with focused window`. Choose `Display under pointer` again.

## Switcher: cycle and Confirm at App level

Before starting: `make run`, Accessibility granted to Downtab, then open TextEdit, Safari and Notes in this order, clicking each to bring it to the front.

1. In Notes, press ⌥Tab once and release both keys quickly: Safari comes to the front (menu bar shows `Safari`).
2. Press ⌥Tab once and release again: Notes comes back to the front.
3. Hold ⌥, press Tab twice: TextEdit is highlighted. Release ⌥: TextEdit comes to the front with its windows.
4. Hold ⌥, press Tab until the highlight passes the last icon: it wraps to the first icon. Release ⌥: that app comes to the front.
5. Hold ⌥, press Tab, then ⇧Tab: the highlight moves back to the first icon. Press ⇧Tab again: it wraps to the last icon. Press `Esc`: nothing changes.
6. Hold ⌥ and ⇧, press Tab: the Switcher opens on the last icon. Press `Esc`.
7. Hold ⌥, press Tab, then press `Enter` without releasing ⌥: the highlighted app comes to the front and the Switcher closes. Releasing ⌥ afterwards does nothing more.
8. Hide Safari (⌘H), then hold ⌥, select Safari and release: Safari comes back to the front.
9. `log stream --predicate 'subsystem == "io.doubleloop.downtab"'` shows `modifier release tap started` at launch and an `activate pid=... ok=true` line for each Confirm.
10. Hold ⌥, press Tab once, release Tab, then press Tab and keep it held: the highlight keeps moving right and stops on the last icon, without wrapping. Keep holding ⌥, release Tab and press it once more: it wraps to the first icon. Press `Esc`.
11. Hold ⌥ and ⇧, press Tab and keep it held: the highlight moves left and stops on the first icon. Press `Esc`.
12. Hold ⌥ and Tab together from the start: the Switcher opens and the highlight walks to the last icon, stopping there. Press `Esc`. In TextEdit, hold Tab alone: tabs keep being typed, the Switcher does not interfere.

## Switcher: quick press

Before starting: `make run`, Accessibility granted to Downtab, TextEdit with 2 windows (`one` in front, `two` behind), then Safari and Notes, clicking each to bring it to the front.

1. In Notes, press ⌥Tab and release both keys quickly, several times in a row: the front app switches between Notes and Safari each time and the Switcher never flashes on screen, not even for a frame.
2. Hold ⌥, press Tab and keep ⌥ held: the Switcher appears after a barely noticeable pause (about a tenth of a second). Press `Esc`.
3. Click Notes. Hold ⌥, press Tab twice quickly and release ⌥ at once: TextEdit comes to the front without the Switcher appearing (if the whole sequence was quicker than the pause).
4. Click TextEdit's `one` window. Press `` ⌥` `` and release both keys quickly: `two` comes to the front and the Switcher never flashes on screen. Press it again: `one` comes back.
5. Hold ⌥, press `` ` `` and keep ⌥ held: the Switcher appears after the same pause with TextEdit's Window list open. Press `Esc`.
6. In TextEdit open the Find bar (⌘F), cursor in it. Hold ⌥, press Tab and at once `Esc` (within a tenth of a second), then release ⌥: the Switcher never appears, TextEdit stays frontmost and its Find bar stays open (an `Esc` reaching TextEdit would close it). Type a few letters: they land in the Find bar, without clicking first.
7. In TextEdit, hold ⌥, press Tab and at once `→`, then release ⌥: the third app of the App row comes to the front (Tab selected the second, `→` the next); no arrow moved TextEdit's text cursor.
8. In TextEdit, hold ⌥, press Tab and at once `Enter`: the previously used app comes to the front and no new line is added to the TextEdit document.

## Switcher: MRU order

Before starting: `make stop`, then open TextEdit, Safari and Notes with one window each in the current Space, clicking them so that Notes is in front, then Safari, then TextEdit, all partly visible. Press `Esc` after each check.

1. `make run`, then right away hold ⌥ and press Tab: the App row starts with Notes, Safari, TextEdit, matching the on-screen front-to-back order. Apps with no visible window follow them.
2. Click the TextEdit window. ⌥Tab: TextEdit is first.
3. Click Safari's Dock icon. ⌥Tab: Safari is first.
4. Use the native ⌘Tab to switch to Notes. ⌥Tab: Notes is first.
5. Confirm TextEdit with ⌥Tab (hold ⌥, Tab until TextEdit, release). ⌥Tab: TextEdit is first.
6. Quit Safari (⌘Q). ⌥Tab: Safari is not in the App row.
7. Launch Calculator from Spotlight. ⌥Tab: Calculator is first. Quit it.

## Switcher: Modifier release never missed

Before starting: `make run`, Accessibility granted to Downtab, then open TextEdit, Safari and Notes in this order. In a second terminal run `log stream --predicate 'subsystem == "io.doubleloop.downtab" AND category == "keyboard"'` and keep it open.

1. In Notes, hold ⌥, press Tab, release ⌥: Safari comes to the front. The log shows no `fallback check` line.
2. Run `pkill -USR1 -x Downtab`: the log shows `modifier release tap disabled by simulation`, and Downtab keeps running.
3. Hold ⌥, press Tab twice, release ⌥: the Switcher closes at once and the highlighted app comes to the front. The log shows `modifier release confirmed by fallback check`.
4. Hold ⌥, press Tab, then press `Esc`: the Switcher closes and nothing changes. Release ⌥: nothing more happens, and the log shows no `fallback check` line.
5. `make run` restores the tap: repeat step 1.
6. macOS disabling the tap cannot be provoked on demand. If the log ever shows `modifier release tap disabled by timeout` or `... by user input`, the next line is `modifier release tap re-enabled`.

## Switcher: look

Before starting: `make run`, then open TextEdit, Safari and Notes in this order. Open `docs/adr/assets/prototype-switcher.html?names=below` in a browser (the bar at the bottom shows `E · name below the row, icon-only highlight`) and hold ⌥ + Tab to open its panel. Ignore the prototype's Italian texts: they are not part of this check.

1. In Notes, hold ⌥ and press Tab: the Switcher is a dark, rounded, translucent panel with a thin light border, like the prototype's, even in Light Mode and over a bright window.
2. Each app is a large icon. The selected app's icon sits in a lighter rounded tile with a thin border and an even margin on every side; the others have none.
3. Only the selected app shows its name, on its own line below the icons, centered under the selected tile and never cut by it: a long name (e.g. `ChatGPT Classic`) extends past the tile's edges without touching its highlight.
4. Press Tab a few times: the highlight and the name move, the icons do not move. Press `Esc`.
5. With many apps open (15 or more), the Switcher still fits the screen width: icons get smaller instead of overflowing.
6. With many apps open, select the first and then the last app: a name wider than its tile stays inside the panel, pushed against its left or right edge instead of centered. Press `Esc`.
7. Open a second TextEdit window (⌘N). Hold ⌥ and press Tab: TextEdit's icon has a Window count badge: a blue disc with a white `2`, the same size and look as the native ⌘Tab's notification badge, centered on the bottom-right corner of the icon's artwork, covering it. Safari and Notes, with one window each, have no badge. Press `Esc`.
8. Notification badge: with an app showing a badge on its Dock icon (Slack, Mail, Notion with unread items; or System Settings with a pending update), hold ⌥ and press Tab: its icon in the App row shows the same label as the Dock, in a red disc with white text on the top-right corner of the artwork, like the native ⌘Tab. An app whose Dock icon shows no badge has none. Mark the items read: within about a second of the Dock's badge going away, a new ⌥Tab shows none either. Press `Esc`.
9. Open 3 Finder windows: Finder's badge shows `3` (the desktop does not count). An app exposing fake dialogs (cmux, with one window) shows no badge. Press `Esc`.

## Switcher: which apps appear

Before starting: `make run`, Accessibility granted to Downtab, two Spaces (Mission Control, `+`), TextEdit, Safari and Notes open with one window each in Space 1. Wait one second after each change before pressing ⌥Tab: a change no window event reports (a window moved to another Space) is picked up by the scan that runs every second. Press `Esc` after each check.

1. From Space 1, ⌥Tab shows TextEdit, Safari and Notes.
2. Move the Notes window to Space 2 (drag it to Space 2 in Mission Control). From Space 1, ⌥Tab: Notes is not in the App row. From Space 2, ⌥Tab: Notes is there, TextEdit and Safari are not.
3. Open a second Notes window in Space 1. From Space 1, ⌥Tab: Notes is there again, with no badge (its other window is in Space 2).
4. Close all Notes windows (⌘W) without quitting Notes: Notes is in the App row from any Space, with no badge.
5. Hide Safari (⌘H) and move to Space 2: ⌥Tab shows Safari.
6. With a window in several Spaces (right click its Dock icon › Options › All Desktops): its app appears from every Space.
7. Make TextEdit full screen (green button), then go back to Space 1 (⌃←). ⌥Tab: TextEdit is in the App row. Select it and release ⌥: macOS moves to TextEdit's full-screen Space and TextEdit is frontmost.
8. From the full-screen TextEdit, ⌥Tab: every running app with a Dock icon is in the App row, including those with windows only in Space 2.
9. Two instances of the same app (e.g. `open -n -a TextEdit`): two TextEdit entries, each admitted on its own windows.
10. With two displays, each showing a different Space: apps with windows on either display appear; an app whose only window is in a Space shown on neither display does not. A window on each display counts twice towards the badge.
11. `log show --last 1h --predicate 'subsystem == "io.doubleloop.downtab" AND category == "private-api"'` prints nothing on a supported macOS. A line `private symbol missing: <name>, its feature is off` means macOS removed a private API: the app keeps running, and apps living in other Spaces are no longer hidden.

## Switcher: fresh window list and frozen apps

Before starting: `make run`, Accessibility granted to Downtab, TextEdit and Safari open with one window each in Space 1, a second Space. In a second terminal run `log stream --level info --predicate 'subsystem == "io.doubleloop.downtab" AND (category == "observer" OR category == "scan")'` and keep it open. Press `Esc` after each ⌥Tab.

1. Right after `make run` the log shows `watching window events pid=...` once per app with a Dock icon. An app that refuses shows `window events unavailable pid=... <step> error=...` instead, repeated at most every 5 s.
2. In TextEdit press ⌘N, then at once ⌥Tab: TextEdit has the `2` badge. The log shows `window event AXWindowCreated pid=...` followed by `scan changed pid=...` with TextEdit's pid (`pgrep -x TextEdit`).
3. Close that window (⌘W), then at once ⌥Tab: the badge is gone. The log shows `window event AXUIElementDestroyed`.
4. Save the TextEdit document under a new name: the log shows `window event AXTitleChanged`.
5. Minimize the TextEdit window (⌘M): the log shows `window event AXWindowMiniaturized`. Restore it from the Dock: `window event AXWindowDeminiaturized`.
6. Fallback scan: move the TextEdit window to Space 2 in Mission Control (no window event is raised for it). Within one second the log shows `scan changed pid=...` with TextEdit's pid and no `window event` line before it; from Space 1, ⌥Tab no longer shows TextEdit.
7. Frozen app: move the TextEdit window back, then run `kill -STOP $(pgrep -x TextEdit)`. Press ⌥Tab several times: the Switcher opens at once every time, TextEdit still in the App row. Within a few seconds the log shows `scan no answer pid=...` with TextEdit's pid, once per second. Open and close a Safari window: Safari's badge still updates.
8. Run `kill -CONT $(pgrep -x TextEdit)`: the `scan no answer` lines stop.
9. Quit Safari (⌘Q): within one second the log shows `stopped watching window events pid=...` with Safari's pid.

## Switcher: Liquid Glass (macOS 26+)

Before starting: `make run` on macOS 26 or later, with TextEdit holding 3 windows. Open a bright window (e.g. a white web page) and a busy one (e.g. a photo) behind the middle of the screen. For each setting below hold ⌥, press Tab, then `↓` on TextEdit, check, then press `Esc`.

1. Default settings, light appearance: the Switcher and the Window list are system glass (the windows behind show through, blurred), with dark text and icons readable over the bright and the busy window. The Window list keeps the look of 0002: no caret, rounded corners.
2. Dark appearance (System Settings › Appearance): both panels turn to dark glass with light text, at once on the next ⌥Tab.
3. System Settings › Appearance › Liquid Glass set to `Clear`, then `Tinted`: both panels follow the setting; the selected tile, the Window count badge, the selected name and the Window list header stay readable.
4. System Settings › Accessibility › Display › `Reduce transparency` on: both panels become opaque. Turn it off.
5. System Settings › Accessibility › Display › `Increase contrast` on: both panels gain a visible edge and stronger text. Turn it off.
6. ⌥Tab still shows the Switcher after the usual show delay, with no extra lag compared to the previous release.
7. Compare ⌥Tab with the native ⌘Tab: similar height and spacing, the selected name right under its tile. On an app with a Window count badge (TextEdit), the badge's circle is whole, never cut by the selected tile's edge.

## Switcher: Window list

Before starting: `make run`, Accessibility granted to Downtab. Open TextEdit with 3 windows titled apart (⌘N three times, type `one`, `two`, `three` and save each, or just tell them apart by content), arranged so each one is partly visible, then Safari with one window, then Notes, clicking each to bring it to the front. Keep ⌥ held during each step unless the step says to release it.

1. In Notes, hold ⌥, press Tab until TextEdit is selected, press `↓`: a Window list drops under TextEdit's icon as a rounded rectangle with no caret, a header with TextEdit's icon and `TextEdit · 3 windows`, and the 3 titles in TextEdit's front-to-back order, the first one highlighted in blue. TextEdit's badge turns white with a blue `3`; its tile highlight gets fainter. Compare with `docs/adr/assets/prototype-switcher.html` (press `↓` there).
2. Press `↓` twice: the highlight moves down to the last window; `↓` again keeps it there. Press `↑` until the first window, then `↑` once more: the Window list closes, TextEdit is selected at App level and its badge is back to blue.
3. Select Safari (one window) or an app with no windows and press `↓`: nothing happens. Press `Esc`.
4. Hold ⌥, select TextEdit, `↓`, `↓` to the second window, release ⌥: only that window comes to the front and gets the keyboard focus (type a few letters: they land in it). TextEdit's other two windows stay behind the windows of other apps that covered them before.
5. Repeat step 4 with `Enter` instead of releasing ⌥: same result, and releasing ⌥ afterwards does nothing more.
6. In TextEdit (now frontmost), hold ⌥, press Tab then ⇧Tab to come back to TextEdit, press `↓`: the second window is highlighted, not the one you are in. Release ⌥: that window comes to the front.
7. With TextEdit's Window list open, press Tab: like `→`, the next app is selected and the Switcher stays at Window level: the app's Window list opens if it has 2 or more windows, otherwise it is selected without one. Press `Esc`: nothing changes.
8. Minimize a TextEdit window (⌘M), wait one second, select it in the Window list and release ⌥: it comes back from the Dock and to the front. More in "Switcher: minimized and hidden windows".
9. Click TextEdit's back window (the last one in its Window list) to raise it, wait one second. Hold ⌥, select TextEdit, `↓`: that window is now first in the list, the one in front before it second. Press `Esc`.
10. `log stream --predicate 'subsystem == "io.doubleloop.downtab" AND category == "focus"'` shows a `raise pid=... wid=... private=true ax=0` line for each window confirmed. `private=false` means a private API is missing: the window still comes forward, but with all of the app's windows, and `log show --last 1h --predicate 'subsystem == "io.doubleloop.downtab" AND category == "private-api"'` shows one `private symbol missing: <name>, its feature is off` line per missing symbol; the app keeps running.

## Switcher: Window shortcut

Before starting: `make run`, Accessibility granted to Downtab. Open TextEdit with 3 windows told apart by their titles (`one`, `two`, `three`), arranged so each one is partly visible, then Safari with one window, then click TextEdit's `one` window so that TextEdit is frontmost with `one` in front. Keep ⌥ held during each step unless the step says to release it. `` ⌥` `` is ⌥ plus the key left of `1` (on a US layout; on other layouts the key in that position).

1. In TextEdit, hold ⌥ and press `` ` ``: the Switcher opens with TextEdit selected and its Window list open, the second window (`two`) highlighted. Press `Esc`: nothing changes.
2. Hold ⌥, press `` ` `` twice: `three` is highlighted. Press `` ` `` again: it wraps to `one`. Press `Esc`.
3. Hold ⌥, press `` ` ``, then ⇧`` ` ``: `one` is highlighted. Press ⇧`` ` `` again: it wraps to `three`. Press `Esc`.
4. Hold ⌥ and ⇧, press `` ` ``: the Switcher opens on TextEdit's last window (`three`). Press `Esc`.
5. Press `` ⌥` `` once and release both keys quickly: only `two` comes to the front and gets the keyboard focus (type a few letters: they land in it); TextEdit's other windows stay where they were. Pressing it again brings `one` back.
6. Hold ⌥, press `` ` ``, then `↓`: `three` is highlighted. Press `↑` three times: the Window list closes and TextEdit is selected at App level. Press `` ` ``: the Window list reopens with `two` highlighted, like `↓`. Press Tab: Safari is selected. Press `` ` ``: nothing happens, Safari has one window. Press `Esc`.
7. Hold ⌥, press `` ` ``, then Tab: TextEdit's Window list closes and Safari (one window) is selected without one, like `→`. Release ⌥: Safari comes to the front.
8. Click TextEdit's `one` window. Hold ⌥, press `` ` ``, then `→`: TextEdit's list closes and Safari (one window) is selected without a Window list. Press `←`: TextEdit's Window list reopens. Press `Esc`.
9. Click the Safari window (one window) and press `` ⌥` ``: no Switcher appears and nothing changes. Same with `` ⌥⇧` ``, and in an app with no windows (close all TextEdit windows with ⌘W, then press `` ⌥` `` in TextEdit).
10. Rapid presses: close the `three` window (⌘W), so TextEdit has 2 windows. Press `` ⌥` `` and release it 10 times in a row, less than a second apart: the 2 windows alternate in front every time, with no press that changes nothing.
11. Click TextEdit's back window, then press `` ⌥` `` at once: the window that was in front before the click comes forward. Hold ⌥ and press `` ` ``: the Window list shows the clicked window first. Press `Esc`.
12. `log stream --level debug --predicate 'subsystem == "io.doubleloop.downtab" AND category == "scan"'` shows a `window order windows=... took=...` line at each opening; `took` stays in the low milliseconds, even with many windows open.
13. Hold ⌥, press `` ` `` and keep it held: the highlight walks down to `three` and stops there. Release `` ` ``, hold ⇧ and press `` ` `` again, keeping it held: it walks up to `one` and stops. Press `Esc`.
14. `log show --last 1h --predicate 'subsystem == "io.doubleloop.downtab" AND category == "keyboard"'` shows `` shortcut ⌥` registered `` and `` shortcut ⌥⇧` registered `` at launch, next to the ⌥Tab ones.

## Switcher: minimized and hidden windows

Before starting: `make run`, Accessibility granted to Downtab, two Spaces (Mission Control, `+`). In Space 1 open TextEdit with 3 windows titled apart (`one`, `two`, `three`), then Notes, clicking each to bring it to the front. In a second terminal run `log stream --level info --predicate 'subsystem == "io.doubleloop.downtab" AND (category == "scan" OR category == "focus")'` and keep it open. Wait one second after each change before pressing ⌥Tab. Press `Esc` after each check unless the step says to release ⌥.

1. Make TextEdit's `one` window full screen (green button), go back to Space 1 (⌃←), wait one second. Hold ⌥, select TextEdit, press `↓`: `one` is not in the Window list, only `two` and `three` are. Full-screen windows never appear in a Window list. Press `Esc`.
2. Move to `one`'s full-screen Space (⌃→). Reaching it from the Switcher goes through App level: checked in "Switcher: which apps appear", step 7.
3. From the full-screen `one`, hold ⌥ and press Tab: every running app with a Dock icon is in the App row, none has a Window count badge, and `↓` opens no Window list on any app. Press `Esc`.
   Select Notes and release ⌥: macOS moves to Space 1 and Notes is frontmost. The log shows `front after activate pid=... wid=... private=true ax=0 via=...`: `via=listed` or `via=remote` (found among the app's Accessibility elements). `ax=unlisted via=remote-missed` or `via=remote-unavailable` means the window was not raised: note it in the issue. If macOS stays in the full-screen Space (note it in the issue, with the `focus` log lines), wait one second and ⌥Tab again: the App row still lists every running app with a Dock icon, not only TextEdit.
   Repeat from `one` with an app that does not bring a window forward on activation, ideally Miro, Orca, cmux or Notion Calendar, with its windows only in Space 1: releasing ⌥ on it moves to Space 1 and its frontmost window is in front with the keyboard focus. Leave full screen (green button) and go back to Space 1.
4. Minimize `two` (⌘M). Hold ⌥, select TextEdit, `↓`: `two` is last, its title greyed, with a `Minimized` tag; the tag turns white on blue when `two` is selected.
5. Select `two` and release ⌥: it comes back from the Dock and to the front with the keyboard focus, in one gesture. The log shows `unminimize pid=... wid=... ax=0` then `raise pid=... wid=...`.
6. Minimize `two` again. Move to Space 2 (⌃→), open two TextEdit windows there (⌘N twice). Hold ⌥, select TextEdit, `↓`: only the two windows of Space 2 are listed, no `two`. Close them (⌘W) and go back to Space 1 (⌃←).
7. In TextEdit press ⌘H, then click Notes. Hold ⌥, select TextEdit, `↓`: every window has a `Hidden` tag; the minimized `two` has both `Minimized` and `Hidden`.
8. Select `three` and release ⌥: TextEdit is no longer hidden, `three` comes to the front with the keyboard focus, and TextEdit's other windows reappear behind it, ideally behind Notes too (note in the issue if they come in front of Notes). The log shows `unhide pid=... ok=true` then `raise pid=... wid=...`.
9. With Accessibility Inspector, point at a labelled entry of the Window list: its label is the title followed by the tags, e.g. `two, Minimized`.

## Switcher: cross-app navigation

Before starting: `make run`, Accessibility granted to Downtab. Open TextEdit with 2 windows, Safari with one window, Notes with 2 windows, then Finder last (any one window), clicking each to bring it to the front, so the App row reads Finder, Notes, Safari, TextEdit. Keep ⌥ held during each step unless the step says to release it.

1. In Finder, hold ⌥, press Tab (Notes selected), press `→`: Safari is selected, its tile highlighted as at App level. Press `→` again: TextEdit is selected. Press `←` twice: Notes, then Finder is selected; `←` once more wraps to TextEdit. No Window list opens. Press `Esc`.
2. Hold ⌥, press Tab, press `↓`: Notes' Window list opens. Press `→`: Notes' list closes and Safari (one window) is selected without a Window list, its tile highlighted as at App level.
3. Press `→` again: TextEdit's Window list opens under its icon, first window highlighted. Press `→` again: it wraps to Finder (one window), selected without a list. Press `←`: TextEdit's Window list reopens.
4. With TextEdit's Window list open, press `←` twice: Safari (no list), then Notes' Window list opens on its first window. Release ⌥: only that Notes window comes to the front.
5. Hold ⌥, press Tab, `↓`, `→` (Safari, no list), release ⌥: Safari comes to the front.
6. Hold ⌥, press Tab, `↓`, `→` (Safari, no list), press Tab: like `→`, TextEdit's Window list opens on its first window. Press Tab again: it wraps to Finder (one window), selected without a list. Press ⇧Tab: TextEdit's Window list reopens. Press `Esc`: nothing changes.
7. Hold ⌥, press Tab, `↓`, `→` (Safari, no list), press `↑`: Safari is selected at App level. Press `↓`: nothing happens. Press `Esc`.

## Switcher: mouse and trackpad

Before starting: `make run`, Accessibility granted to Downtab. Open TextEdit with 3 windows told apart by their titles (`one`, `two`, `three`), Safari with one window, then Notes, clicking each to bring it to the front, so the App row reads Notes, Safari, TextEdit. Keep ⌥ held during each step unless the step says to release it. Steps 8 to 12 need a mouse with a wheel, a trackpad, and a Magic Mouse if available: run them with each.

1. Hover: hold ⌥, press Tab (Safari selected), and keep the pointer still over TextEdit's icon while the Switcher appears: Safari stays selected. Move the pointer slightly inside TextEdit's tile: TextEdit is selected. Press `←`: Safari is selected; move the pointer a little inside TextEdit's tile again: Safari stays selected. Move onto Notes, then back onto TextEdit: TextEdit is selected. Press `Esc`.
2. Hover in the Window list: hold ⌥, press Tab, select TextEdit and press `↓`. Move the pointer down over the Window list: each title the pointer moves onto is highlighted. Move back up over TextEdit's icon: nothing changes, the Window list stays open. Move onto Safari's icon: Safari is selected at App level and the Window list closes. Press `Esc`.
3. Click on an app with a Window count badge: hold ⌥, press Tab, click anywhere on TextEdit's tile (not only the badge): its Window list opens with the first window highlighted, and nothing comes to the front. Release ⌥: the highlighted window comes to the front.
4. Click on an app without a badge: hold ⌥, press Tab, click Safari: Safari comes to the front at once and the Switcher closes, with ⌥ still held. Release ⌥: nothing more happens.
5. Click on a window: hold ⌥, press Tab, click TextEdit (its Window list opens), click `three`: only `three` comes to the front with the keyboard focus (type a few letters: they land in it).
6. Click outside: in Notes, hold ⌥, press Tab, click a part of a Safari or TextEdit window outside the Switcher: the Switcher closes, Notes stays frontmost and the clicked window does not come forward; nothing is selected or moved in it. Repeat with a right click, and with a click on the desktop: same. Release ⌥ after each: nothing happens.
7. With two displays: open the Switcher on each display (pointer on it, then ⌥Tab) and click inside the Switcher near each of its four corners, then inside the Window list: never cancels. Click just outside each edge: always cancels.
8. Scroll over an app: hold ⌥, press Tab, put the pointer over TextEdit without moving it after the Switcher appears, scroll down one notch (or one short swipe): TextEdit is selected with its Window list open on the first window. Put the pointer over Notes and scroll up: Notes is selected at App level. Over Safari (one window) scroll down: Safari is selected, no Window list. Press `Esc`.
9. Scroll at Window level: hold ⌥, press Tab, click TextEdit, keep the pointer over the Window list. Scroll down one step at a time: the highlight moves down one window per notch or per swipe, and stops at `three`. Scroll up one step at a time: back to `one`, then the Window list closes and TextEdit is selected at App level. Press `Esc`.
10. One gesture is one step: with the Window list open on `one`, make one long, fast swipe down on the trackpad and let the momentum run out: the highlight moves by exactly one window. Swipe slowly by a short distance: it still moves one window, not zero. If it feels unresponsive or skips windows, note it in the issue.
11. Natural scrolling: in System Settings › Trackpad (or Mouse) › Scroll & Zoom, turn Natural scrolling off, then on, and repeat step 9 each time: the highlight moves the same way the content of a document would scroll with that setting. Horizontal scrolling (two-finger swipe left or right, Shift + wheel) changes nothing.
12. Scroll outside: with the Switcher open, scroll with the pointer outside it: nothing changes in the Switcher, and the window under the pointer may scroll as usual. Press `Esc`.
13. Keyboard still wins: hold ⌥, press Tab, hover TextEdit, press `↓`, `↓`, then `Esc`: the Switcher closes and nothing changes. Hold ⌥, press Tab, hover TextEdit, release ⌥: TextEdit comes to the front.

## Switcher: which windows are listed

Before starting: `make run`, Accessibility granted to Downtab, two Spaces (Mission Control, `+`), Notes open so another app is frontmost. Wait one second after each change before pressing ⌥Tab. Keep ⌥ held during each check and press `Esc` after it.

1. Finder with tabs: open 2 Finder windows (⌘N), and in one of them 3 tabs (⌘T). ⌥Tab to Finder: the badge shows `2`. Press `↓`: the Window list holds 2 entries, one per window (the one with tabs is titled after its current tab); the desktop is not listed.
2. cmux with fake dialogs: with cmux open on one window, ⌥Tab to cmux: no badge. Press `↓`: nothing happens (no `Item-0` or `Item-1` entry anywhere).
3. TextEdit minimized in another Space: open 2 TextEdit windows in Space 1 and a third one in Space 2, minimize the third one (⌘M) while in Space 2, then go back to Space 1. ⌥Tab to TextEdit: the badge shows `2`; `↓` lists only the 2 windows of Space 1.
4. Untitled: in iTerm2 (or any app with a window without a title) open 2 windows, one of them untitled (iTerm2: Settings › Profiles › Window title set to empty, or `printf '\e]0;\a'` in it). ⌥Tab to it, `↓`: the window without a title reads `Untitled`.
5. Duplicate titles: open 2 Safari windows on the same page (e.g. 2 empty Start Pages). ⌥Tab to Safari, `↓`: both entries show the same title, unchanged (no numbering).

## Switcher: accessibility

Before starting: `make run`. Step 2 needs Accessibility Inspector, which ships with Xcode (`open -a "Accessibility Inspector"`); without Xcode run step 1 only.

1. Run the command below, then within 3 seconds hold ⌥ and press Tab, and keep ⌥ held until it prints:
   `sleep 3; osascript -e 'tell application "System Events" to tell process "Downtab" to get {role, description} of UI elements of UI element 1 of window 1'`
   It prints `AXImage` once per app and the app names, in the App row order. Press `Esc`.
2. With Accessibility Inspector, point at the Switcher: the window is titled `Switcher`, it contains a list `App row`, and each entry is an `app` image labelled with the app name; only the selected entry has `Selected` set to true. Press `Esc`.
3. With Accessibility Inspector, open an app's Window list (`↓`) and point at it: a list `Window list` whose entries are `window` texts labelled with the window titles; only the selected one has `Selected` set to true. Press `Esc`.

## Preferences: shortcuts

Before starting: `make run`, Accessibility granted to Downtab, a few apps open. Open the Preferences from the menu bar icon (`Preferences…`): a `Downtab Preferences` window shows `App shortcut: ⌥Tab` and `` Window shortcut: ⌥` `` (on a non-US layout the Window shortcut shows the character of the key left of `1`, e.g. `\` on Italian), a hint line and a `Restore Defaults` button. Layout: labels trailing-aligned and level with their fields, both fields the same width, the hint and `Restore Defaults` under the fields in the same column, the window sized to its content; no field is focused or recording when the window opens; it reads well in both light and dark mode. In the commands below, `defaults read io.doubleloop.downtab` prints the stored shortcuts.

1. Click the App shortcut field: it gets an accent border and tint and reads `Type shortcut…`. Hold ⌃ and ⌥: it reads `⌃⌥`. Press `Esc` with nothing held: it reads `⌥Tab` again, no message.
2. Click the App shortcut field and press ⌥Tab: no Switcher opens (shortcuts are off while recording), the field reads `⌥Tab` again.
3. Click the App shortcut field and press Tab alone: a red message `Tab: Add a modifier: ⌘, ⌥ or ⌃.` appears under it, the field keeps `⌥Tab`. ⇧Tab gives the same message.
4. Click it and press ⌥⇧Tab: `⌥⇧Tab: ⇧ is reserved for going back: record the shortcut without it.`
5. Click it and press `` ⌥` ``: `` ⌥`: The other shortcut already uses this combination. ``
6. Click it and press ⌘Space: `⌘Space: macOS already uses this combination: choose another one.` Same for ⌃→. An app shortcut such as ⌘W is accepted: the field reads `⌘W`; press `Restore Defaults` before going on.
7. Click it and press ⌃Tab: the message disappears and the field reads `⌃Tab`. Without restarting, switch apps with ⌃Tab (quick press: the previous app comes forward; held, the Switcher stays open until ⌃ is released). ⌥Tab no longer opens the Switcher.
8. Click the Window shortcut field and press ⌃`` ` ``: it reads ``⌃` `` (or the layout's character). In an app with 2 windows, ⌃`` ` `` brings its other window forward; ⌃⇧`` ` `` its last one.
9. `make stop`, then `make run` again and open the Preferences: they still show `⌃Tab` and ``⌃` ``, and ⌃Tab still switches apps.
10. Click the App shortcut field, then click the Window shortcut field: the first one stops recording. Click the App shortcut field, then click another app's window: the field stops recording, and ⌃Tab works again.
11. Click `Restore Defaults`: the fields read `⌥Tab` and `` ⌥` `` and both work again right away. Restart (`make run`): still the defaults.
12. A shortcut another app holds is reported as used by the system: in another app that registers a global hotkey (e.g. Raycast or Alfred, `⌥Space`), record that hotkey: `macOS already uses this combination: choose another one.` and the field keeps its shortcut; `log show --last 5m --predicate 'subsystem == "io.doubleloop.downtab" AND category == "keyboard"'` shows `shortcut ⌥Space failed: -9878`. If the app holds only the ⇧ variant (e.g. `⌥⇧Space`), recording `⌥Space` shows `⌥Space: macOS already uses this combination with ⇧: choose another one.` and the log shows `shortcut ⌥⇧Space failed`. Skip if no such app is installed.
13. A stored shortcut that fails to register at launch stays stored and is reported in the Preferences, with no fallback to the default: quit the hotkey app of step 12, record its hotkey (`⌥Space`) as the App shortcut, `make stop`, start the hotkey app, `make run`. ⌥Space opens the other app, not the Switcher; the Preferences show `⌥Space: macOS already uses this combination: choose another one.` under the App shortcut, which still reads `⌥Space`. Record another App shortcut: the message disappears. Skip if no such app is installed.
14. Restore Defaults never stores a pair that fails to register: record `⌃Tab` and ``⌃` ``, then set the hotkey app of step 12 to ⌥Tab and click `Restore Defaults`: the fields keep `⌃Tab` and ``⌃` ``, ⌃Tab still switches apps, the App shortcut shows `⌥Tab: macOS already uses this combination: choose another one.`, and after `make stop` and `make run` the Preferences still show `⌃Tab`. Reset the hotkey app afterwards. Skip if no such app is installed.
15. With VoiceOver on (⌘F5), move to a recorder field: it reads `App shortcut, ⌥Tab, button`; a rejection is announced. Turn VoiceOver off.

## Switcher: mixed shortcuts

Before starting: `make run`, Accessibility granted to Downtab. In the Preferences record App shortcut ⌥Tab and Window shortcut ⌃`` ` ``. Open Safari (or any app) with 3 windows and make it frontmost, with a few other apps open.

1. Hold ⌥, press Tab: the Switcher opens at App level. Release ⌥: it confirms (the selected app comes forward).
2. Hold ⌃, press `` ` ``: the Switcher opens on Safari's Window list on the second window. Release ⌃: that window comes forward.
3. Hold ⌥, press Tab, `←` back to the frontmost app, `↓`: the Window list opens. Press `` ` `` (still ⌥ only): the selection advances in the Window list; ⇧`` ` `` goes back. Release ⌥: the selected window comes forward.
4. Hold ⌃, press `` ` ``, then Tab (still ⌃ only): the Switcher goes to App level and advances; ⇧Tab goes back. Release ⌃: the selected app comes forward.
5. Hold ⌥, press Tab, then add ⌃ and press `` ` `` (⌥⌃`` ` ``): nothing changes. Add and release ⇧: the Switcher stays open. Release ⌃: still open. Release ⌥: it confirms.
6. Record App shortcut ⌥⌘Tab. Hold ⌥⌘, press Tab: the Switcher opens. Release only ⌘ (keep ⌥): it confirms. Repeat releasing only ⌥: it confirms. Press `Restore Defaults` afterwards.
7. Kill the release tap (`pkill -USR1 -x Downtab`), then repeat step 2: releasing ⌃ still confirms, within a moment (fallback check); `log show --last 1m --predicate 'subsystem == "io.doubleloop.downtab"'` shows `modifier release confirmed by fallback check`. Relaunch with `make run` afterwards.

## Updates

Sparkle checks the Appcast at launch when the last check is a day old, then every 24 hours; it downloads an Update in the background and installs it on quit. These steps use a local Appcast that offers a copy of the build as 9.9.9 (release Mac only: it needs the Developer ID and the Sparkle key).

Before starting:

- Quit every Downtab, the installed one too: `make stop`.
- `make bundle`, then `scripts/update-fixture.sh build/Downtab.app` (allow `sign_update` to use the key if macOS asks): it ends with `fixture ok`. It writes the copy to update, `/tmp/downtab-update/Downtab.app`, and the Appcast with its DMG in `/tmp/downtab-update/feed`.
- In a second terminal: `python3 -m http.server 8000 --directory /tmp/downtab-update/feed`, kept open: it logs each request.
- In a third terminal: `log stream --level info --predicate 'subsystem == "io.doubleloop.downtab" AND category == "update"'`, kept open.
- `defaults write io.doubleloop.downtab SUFeedURL http://localhost:8000/appcast.xml`.
- Before each step, unless it says otherwise, reset the Update state: `for k in SULastCheckTime updateFirstSignalled updateLastReminded updateSignalledBuild; do defaults delete io.doubleloop.downtab $k 2>/dev/null; done`. Steps that say "fresh copy" first run `rm -rf /tmp/downtab-update/Downtab.app && ditto build/Downtab.app /tmp/downtab-update/Downtab.app`.

1. Signal: `open /tmp/downtab-update/Downtab.app --args -registerLoginItem NO`. Within a few seconds the server logs `GET /appcast.xml` and `GET /Downtab.dmg`, and the log shows `update 9.9.9 downloaded, installs on quit`. No window, popup or notification appears. The menu bar icon gets a small dot at its top right, readable with the menu bar light and dark (System Settings › Appearance). The menu starts with `Restart to Update 9.9.9`. `defaults read io.doubleloop.downtab updateFirstSignalled` prints today. With VoiceOver on, the icon reads `Downtab: update available`.
2. `Check for Updates…` with an Update waiting: a `Downtab Update` window opens in front of the other apps' windows, titled `Downtab 9.9.9 is ready to install`, with `You have X.Y.Z` (the build's version) and the notes: `Added` and `Fixed` bold, bullet lines, `Bold` in bold, a clickable `link`, `code` in monospace, `italics` in italics. `Later`: the window closes, the dot and the menu item stay. Reopen it and close it with its close button: the same.
3. The missing permission wins: turn Downtab off in System Settings › Privacy & Security › Accessibility. The icon becomes the triangle, and the menu shows both `Accessibility Permission Missing…` and `Restart to Update 9.9.9`. Turn it back on: the dotted icon is back.
4. `Restart to Update 9.9.9`: Downtab quits and is back within a few seconds, with no `Downtab is already running` alert. `About Downtab` shows 9.9.9. No dot and no `Restart to Update` item. `defaults read io.doubleloop.downtab updateFirstSignalled` says it does not exist. No `Accessibility Permission Missing…`; ⌥Tab opens the Switcher; `make restore-status` shows `off` only for the shortcuts recorded as Downtab's (all `on` with the defaults).
5. `Check for Updates…` with nothing newer (still 9.9.9 from step 4, no reset): Sparkle's window says you're up to date, in front of the other apps' windows. Close it. `make stop`.
6. Quit with an Update waiting: fresh copy, reset, open it as in step 1 and wait for the dot. Menu bar icon › `Quit Downtab`: Downtab does not come back. `make restore-status`: all `on`. Within a few seconds `defaults read /tmp/downtab-update/Downtab.app/Contents/Info CFBundleShortVersionString` prints `9.9.9`. Open it again: 9.9.9 runs, no dot. `make stop`.
7. Update reminder: fresh copy, reset, then `defaults write io.doubleloop.downtab updateFirstSignalled -date "$(/bin/date -u -v-8d '+%Y-%m-%d %H:%M:%S +0000')"` (the first signal 8 days ago). Open it as in step 1: as soon as the log shows `downloaded`, it shows `showing the reminder` and the `Downtab Update` window opens in front, once, with the notes. `Later`: the dot stays; `defaults read io.doubleloop.downtab updateLastReminded` prints today; the window does not reopen (one `showing the reminder` in the log). `Check for Updates…`, then `Restart to Update` in the window: Downtab relaunches as 9.9.9, as in step 4. `make stop`.
8. Offline: fresh copy, reset, stop the server (Ctrl-C). Open it as in step 1: the log shows `update check failed: ...`; no dot, no window, and the Switcher works. `make stop`, then start the server again.
9. A copy Sparkle cannot replace silently: fresh copy, reset, `sudo chown -R root /tmp/downtab-update/Downtab.app`. Click another app's window (e.g. Finder) so it stays active, then open the copy as in step 1. The log shows `needs Sparkle's alert: showing it in front`, not `downloaded`. Sparkle's alert `A new version of Downtab is ready to install!` opens in front of the other app's windows, with the notes; no dot, no `Restart to Update`. `Install Update`: macOS asks for an administrator's password; enter it, and Downtab relaunches as 9.9.9 (`About Downtab`). `make stop`, then `sudo rm -rf /tmp/downtab-update/Downtab.app`.
10. Development launches never check on their own: reset, `make run`. The log shows `updater started, automatic checks off` and the server logs no request. `make stop`.

Afterwards: `for k in SUFeedURL SULastCheckTime updateFirstSignalled updateLastReminded updateSignalledBuild; do defaults delete io.doubleloop.downtab $k 2>/dev/null; done`, stop the server, `rm -rf /tmp/downtab-update`, and open the installed Downtab again. The login item after an Update is checked with a real release in `/Applications`, in the end-to-end acceptance of #67.

## Launch at login

Before starting: `defaults delete io.doubleloop.downtab launchAtLogin` (ignore "does not exist"), then `make stop`, `make bundle`, `open build/Downtab.app`: `make run` launches with `-registerLoginItem NO` and never touches the login item. The login item points at the bundle that last registered it: run these checks from one checkout only, and at the end turn it off or reinstall the app in /Applications and launch it once.

0. `make run`: `log show --info --last 1m --predicate 'subsystem == "io.doubleloop.downtab" AND category == "login"'` shows `login item left untouched`, and `Open at Login` is unchanged.

1. First launch turns it on: System Settings › General › Login Items & Extensions lists Downtab under `Open at Login`, enabled. The Preferences show `Launch at login` checked, under `Show Switcher on`, with no note below it.
2. Uncheck `Launch at login`: Downtab disappears from `Open at Login` (reopen System Settings if it does not refresh). `defaults read io.doubleloop.downtab launchAtLogin` prints `0`. `make stop`, `open build/Downtab.app`: the toggle is still unchecked and Downtab is still not listed.
3. Check it again: Downtab is listed and enabled again; `defaults read io.doubleloop.downtab launchAtLogin` prints `1`.
4. Log out and log back in: the Downtab icon appears in the menu bar without launching it by hand.
5. Turn Downtab off in System Settings' `Open at Login` (if listed as a switch), then focus the Preferences: `Launch at login` stays checked and a note `Turned off in System Settings...` with `Open Login Items…` appears; the button opens Login Items. Turn it back on there and focus the Preferences: the note disappears. Skip if System Settings shows no switch for Downtab.

## Single instance

Before starting: `make run`, then copy the bundle elsewhere: `rm -rf /tmp/downtab-copy && mkdir /tmp/downtab-copy && cp -R build/Downtab.app /tmp/downtab-copy/`. Note where `Open at Login` points: `sfltool dumpbtm | grep -A1 "Identifier: 2.io.doubleloop.downtab"`.

1. `open /tmp/downtab-copy/Downtab.app`: an alert `Downtab is already running` shows the Downtab icon, the running version and its path (`.../build/Downtab.app`). Click `OK`: the copy quits, one Downtab icon stays in the menu bar, and ⌥Tab still works.
2. The login item still points where it did before step 1.
3. Quit Downtab from its menu, then `open /tmp/downtab-copy/Downtab.app`: it starts without the alert. Quit it, then reopen the copy you normally use (`/Applications/Downtab.app`) so the login item points at it again.

## Native ⌘Tab / ⌘` takeover and Restore ⌘Tab

Downtab turns native ⌘Tab (with ⌘⇧Tab) and ⌘`` ` `` off only while one of its shortcuts is exactly that combination, or while a shortcut is being recorded. macOS keeps them off after Downtab exits unless they are turned back on: Restore ⌘Tab does that from the terminal, without Downtab.

**Restore ⌘Tab, first.** Run this before anything else in the section, and whenever native ⌘Tab stops working:

- `make restore-status` changes nothing and prints three lines, `commandTab id=1 keyCode=48 modifiers=0x100000: on`, `commandTab id=2 keyCode=48 modifiers=0x120000: on`, `commandGrave id=27 keyCode=50 modifiers=0x100000: on`. A different `keyCode` or `modifiers` means macOS renumbered the shortcuts: stop here, the takeover would turn off the wrong ones.
- `make restore` turns all three on, prints `... -> on` for each and ``restore ok: native ⌘Tab and ⌘` are on``. `make bundle` leaves a prebuilt copy in `build/RestoreCommandTab`, so it runs without compiling; it also works as `build/RestoreCommandTab` from any terminal.
- The copy shipped in the bundle: `build/Downtab.app/Contents/MacOS/RestoreCommandTab --status` prints the same three lines, and `build/Downtab.app/Contents/MacOS/RestoreCommandTab` turns them on with the same output as `make restore`.
- Last resort if both fail: log out and back in.

Before starting: `make run`, Accessibility granted to Downtab, TextEdit, Safari and Notes open, Preferences open, default shortcuts (`Restore Defaults`).

1. `make restore-status`: all `on`.
2. Click the App shortcut field and press ⌘Tab: no native app switcher appears, the field reads `⌘Tab`, no message. `make restore-status`: `id=1` and `id=2` read `off`, `id=27` `on`.
3. Close the Preferences. In Notes, quick-press ⌘Tab: the previous app comes forward through Downtab, and the native app switcher never appears. ⌘⇧Tab is not caught by the native switcher either. Held, the Switcher stays open until ⌘ is released. ⌥Tab no longer opens the Switcher.
4. Record ⌥Tab again as the App shortcut: native ⌘Tab works again right away, `make restore-status` shows all `on`.
5. Record `` ⌘` `` as the Window shortcut: `id=27` reads `off`. In an app with 2 windows, `` ⌘` `` goes through Downtab. Record `` ⌥` `` again: `id=27` back `on`, native `` ⌘` `` cycles windows again.
6. Quit restores: record ⌘Tab and `` ⌘` ``, then menu bar icon › `Quit Downtab`: `make restore-status` shows all `on` and native ⌘Tab works.
7. `make stop` restores too: `make run` (the stored ⌘Tab is taken over at launch: `id=1` `off`), then `make stop`: all `on`.
8. Recording turns all of them off, even those its shortcuts do not take over (a deliberate deviation from story 65: macOS would swallow ⌘Tab or ⌘`` ` `` before the recorder sees it), and only while it lasts: they are back on as soon as recording ends (leaving the Preferences stops recording, hence the delay). With ⌥Tab stored, run `sleep 5; make restore-status` and click the App shortcut field within 5 s: all `off`. Press `Esc` in the field, then `make restore-status`: all `on`. Click the field, then click another app's window: all `on`.
9. Forced kill: record ⌘Tab, then `pkill -9 -x Downtab`. Native ⌘Tab stays off (`id=1` `off`, ⌘Tab shows no native switcher). `make restore`: native ⌘Tab works again. `make run` restarts with ⌘Tab taken over. Relaunch after a forced kill, without Restore ⌘Tab: `pkill -9 -x Downtab` again (`id=1` `off`), `make run`, then menu bar icon › `Quit Downtab`: `make restore-status` shows all `on`. `make run`, set the defaults back with `Restore Defaults` and check all `on`.
10. A native shortcut already off when Downtab takes it over is turned on when Downtab hands it back: Downtab cannot tell it from one a forced kill left off. In System Settings › Keyboard › Keyboard Shortcuts › Keyboard, turn off `Move focus to next window`; record `` ⌘` ``, then record `` ⌥` ``: `id=27` reads `on`. Turn the setting back on. Skip if the setting does not change `id=27`.
11. Without the Accessibility permission the native ones answer: record ⌘Tab, then turn Downtab off in System Settings › Privacy & Security › Accessibility: `make restore-status` shows all `on` and native ⌘Tab works. Turn it back on: `id=1` `off` again, ⌘Tab goes through Downtab. `Restore Defaults` afterwards.
