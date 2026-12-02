# Manual checklist

What no gate can check, run by hand on the real app: appearance, two displays, VoiceOver, Updates, Launch at login, the permission flow and the ⌘Tab takeover. No Swift knowledge needed: every step is a terminal command or something to look at on screen. Behavior is checked by `make test`, `make ui-e2e` and `make ui-integration` (see [Verification gates](development.md#verification-gates)).

Optional while developing, required before a release: `make ship` asks whether the whole list was run on the build it ships.

## Setup (once per clone)

1. `make setup-signing` prints `ok, identity <hex>` (or `already done`).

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

## Switcher: Liquid Glass (macOS 26+)

Before starting: `make run` on macOS 26 or later, with TextEdit holding 3 windows. Open a bright window (e.g. a white web page) and a busy one (e.g. a photo) behind the middle of the screen. For each setting below hold ⌥, press Tab, then `↓` on TextEdit, check, then press `Esc`.

1. Default settings, light appearance: the Switcher and the Window list are system glass (the windows behind show through, blurred), with dark text and icons readable over the bright and the busy window. The Window list keeps the look of 0002: no caret, rounded corners.
2. Dark appearance (System Settings › Appearance): both panels turn to dark glass with light text, at once on the next ⌥Tab.
3. System Settings › Appearance › Liquid Glass set to `Clear`, then `Tinted`: both panels follow the setting; the selected tile, the Window count badge, the selected name and the Window list header stay readable.
4. System Settings › Accessibility › Display › `Reduce transparency` on: both panels become opaque. Turn it off.
5. System Settings › Accessibility › Display › `Increase contrast` on: both panels gain a visible edge and stronger text. Turn it off.
6. ⌥Tab still shows the Switcher after the usual show delay, with no extra lag compared to the previous release.
7. Compare ⌥Tab with the native ⌘Tab: similar height and spacing, the selected name right under its tile. On an app with a Window count badge (TextEdit), the badge's circle is whole, never cut by the selected tile's edge.

## Switcher: accessibility

Before starting: `make run`. Steps 2 and 3 need Accessibility Inspector, which ships with Xcode (`open -a "Accessibility Inspector"`); without Xcode run steps 1 and 4 only.

1. Run the command below, then within 3 seconds hold ⌥ and press Tab, and keep ⌥ held until it prints:
   `sleep 3; osascript -e 'tell application "System Events" to tell process "Downtab" to get {role, description} of UI elements of UI element 1 of window 1'`
   It prints `AXImage` once per app and the app names, in the App row order. Press `Esc`.
2. With Accessibility Inspector, point at the Switcher: the window is titled `Switcher`, it contains a list `App row`, and each entry is an `app` image labelled with the app name; only the selected entry has `Selected` set to true. Press `Esc`.
3. With Accessibility Inspector, open an app's Window list (`↓`) and point at it: a list `Window list` whose entries are `window` texts labelled with the window titles; only the selected one has `Selected` set to true. Press `Esc`.
4. With VoiceOver on (⌘F5), open the Preferences and move to the App shortcut field: it reads `App shortcut, ⌥Tab, button`. Click it and press Tab alone: the rejection is announced. Turn VoiceOver off.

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
