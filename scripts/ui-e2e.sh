#!/usr/bin/env bash
# End-to-end check of the wiring the core tests cannot see: launches the bundle, posts real keystrokes and reads what
# Downtab did from the unified log and from Accessibility. Fails too if the app died or left a crash report.
# Posting events needs the Accessibility permission for the terminal running this script.
set -euo pipefail
USAGE="usage: ui-e2e.sh path/to/Downtab.app path/to/lock-directory"
APP=${1:?$USAGE}
LOCK=${2:?$USAGE}
EXE=Downtab
REPORTS="$HOME/Library/Logs/DiagnosticReports"
TAP_STARTED="modifier release tap started"
TAP_DISABLED="modifier release tap disabled by simulation"
SHOW_DELAY_ELAPSED="show delay elapsed"
# Anchored on the category's closing bracket: `front after activate pid=` and `raise again pid=` are other lines.
ACTIVATED='\] activate pid=[0-9]+ ok=true'
ANY_ACTIVATE='\] activate pid='
RAISED='\] raise pid='
FALLBACK_CONFIRMED="modifier release confirmed by fallback check"
CHECKPOINT="downtab-ui-e2e checkpoint $$"
LOGGED_BY_DOWNTAB='subsystem == "io.doubleloop.downtab"'
LOGGED_BY_US="process == \"logger\" AND eventMessage CONTAINS \"$CHECKPOINT\""

fail() { echo "ui-e2e failed: $*"; exit 1; }
source "$(dirname "$0")/lib/ui-run.sh"
source "$(dirname "$0")/lib/textedit-fixture.sh"

# Keystrokes that reach the terminal instead of Downtab would be read by the shell after the script exits.
discard_typeahead() { [ -t 0 ] && while read -r -s -t 1 -n 1000 _; do :; done || true; }

cleanup() {
  # Without the lock nothing was started, and the running Downtab belongs to another run.
  [ -n "$UI_LOCK_HELD" ] || return 0
  # A failure between `key down` and `key up` would leave ⌥ held for the whole session.
  system_events "key up option" >/dev/null 2>&1 || true
  kill "${LOG_PID:-}" 2>/dev/null || true
  pkill -x "$EXE" || true
  close_textedit_fixture
  rm -rf "${WORK:-}"
  discard_typeahead
  release_ui_lock
}
trap cleanup EXIT

# The events below assume ⌥Tab and ⌥W: pin them for this launch only, through the volatile argument domain, so the
# user's own preferences neither break the check nor get overwritten. ⌥W is not the default Window shortcut on
# purpose: a Switcher that never received the pinned shortcuts would ignore it.
shortcut_arg() { printf '<%s>' "$(printf '{"modifiers":["option"],"keyCode":%d}' "$1" | xxd -p | tr -d '\n')"; }
crash_reports() { find "$REPORTS" -maxdepth 1 -name "$EXE*" 2>/dev/null | sort; }
is_running() { pgrep -x "$EXE" >/dev/null; }
has_quit() { ! is_running; }

# A scenario asserts on the lines Downtab logged since it started.
start_scenario() {
  SCENARIO=$1
  SCENARIO_FIRST_LINE=$(($(wc -l <"$WORK/log") + 1))
}
scenario_log() { tail -n +"$SCENARIO_FIRST_LINE" "$WORK/log"; }
fail_scenario() {
  echo "--- Downtab's log during the scenario"
  scenario_log | grep -v "$CHECKPOINT" || true
  fail "$SCENARIO: $*"
}

# post_keys <<'EOF' … EOF: System Events commands. key code 48 = Tab, 13 = W, 53 = Esc.
post_keys() {
  { echo 'tell application "System Events"'; cat; echo 'end tell'; } | osascript >/dev/null \
    || fail_scenario "cannot post events: grant the Accessibility permission to this terminal"
}

# logged <extended regex>: how many lines of the scenario match.
logged() { scenario_log | grep -cE "$1" || true; }
# logged_more_than <count> <extended regex>
logged_more_than() { [ "$(logged "$2")" -gt "$1" ]; }
wait_for_log() { wait_until logged_more_than 0 "$1" || fail_scenario "no '$1' line in the log"; }
# The stream lags behind Downtab: a line of ours that comes out of it proves that what Downtab logged before is in
# too, so a missing line is really missing.
let_log_catch_up() {
  local checkpoints
  sleep 0.5
  checkpoints=$(logged "$CHECKPOINT")
  logger "$CHECKPOINT"
  wait_until logged_more_than "$checkpoints" "$CHECKPOINT" || fail_scenario "the log stream stopped"
}
# expect_logged <count> <extended regex>
expect_logged() {
  local count
  count=$(logged "$2")
  [ "$count" -eq "$1" ] || fail_scenario "expected $1 '$2' line(s) in the log, found $count"
}

take_ui_lock "$LOCK"
require_session_taking_posted_events
echo "ui-e2e: taking the keyboard and the focus for a few seconds, hands off"
# Quit first: `open` would reactivate a running instance instead of launching this build.
if pkill -x "$EXE"; then wait_until has_quit || fail "the running $EXE did not quit"; fi

WORK=$(mktemp -d)
crash_reports >"$WORK/before"
log stream --level info --predicate "$LOGGED_BY_DOWNTAB OR ($LOGGED_BY_US)" >"$WORK/log" &
LOG_PID=$!
sleep 1

start_scenario "launch"
open "$APP" --args -registerLoginItem NO -SUEnableAutomaticChecks NO -appShortcut "$(shortcut_arg 48)" -windowShortcut "$(shortcut_arg 13)"
# Without the tap the ⌥ events would reach no thread-crossing code, and the check would pass for nothing.
wait_until logged_more_than 0 "$TAP_STARTED" \
  || fail "modifier release tap not started: is the Accessibility permission granted to Downtab?"
# Also the second app ⌥Tab needs to have something to confirm, whatever else is open.
open_textedit_fixture
let_log_catch_up

start_scenario "⌥ alone and the shortcuts with ⇧ leave Downtab running"
post_keys <<'EOF'
key down option
delay 0.2
key up option
delay 0.2
key code 48 using {option down, shift down}
delay 0.5
key code 13 using {option down, shift down}
EOF
let_log_catch_up
is_running || fail_scenario "$EXE is no longer running"

start_scenario "a quick ⌥Tab confirms once, before the show delay and without the fallback check"
post_keys <<'EOF'
key code 48 using option down
EOF
wait_for_log "$ACTIVATED"
let_log_catch_up
expect_logged 1 "$ANY_ACTIVATE"
expect_logged 0 "$SHOW_DELAY_ELAPSED"
expect_logged 0 "$FALLBACK_CONFIRMED"

start_scenario "⌥Tab held shows the Switcher, and Esc cancels"
# Not faster than a hand: an Esc posted within milliseconds of Tab passes before the shortcut has opened the Switcher.
post_keys <<'EOF'
key down option
key code 48
delay 0.3
key code 53
key up option
EOF
let_log_catch_up
expect_logged 1 "$SHOW_DELAY_ELAPSED"
expect_logged 0 "$ANY_ACTIVATE"
expect_logged 0 "$RAISED"

start_scenario "⌥W brings TextEdit's second window forward"
bring_textedit_to_front
let_log_catch_up
second_window=$(textedit_fixture_titles | sed -n 2p)
post_keys <<'EOF'
key code 13 using option down
EOF
wait_for_log "$RAISED"
let_log_catch_up
front_window=$(textedit_fixture_titles | sed -n 1p)
[ -n "$second_window" ] && [ "$front_window" = "$second_window" ] \
  || fail_scenario "TextEdit's front window is '$front_window', expected '$second_window'"
expect_logged 1 "$RAISED"

# Last: the tap stays disabled until Downtab quits.
start_scenario "a Modifier release the tap misses confirms through the fallback check"
pkill -USR1 -x "$EXE"
wait_for_log "$TAP_DISABLED"
# ⌥ stays down past the press: Downtab reads the modifiers once more when the shortcut arrives, and a release it
# sees there needs no fallback.
post_keys <<'EOF'
key down option
key code 48
delay 0.3
key up option
EOF
wait_for_log "$FALLBACK_CONFIRMED"
wait_for_log "$ACTIVATED"
let_log_catch_up
expect_logged 1 "$FALLBACK_CONFIRMED"
expect_logged 1 "$ANY_ACTIVATE"

is_running || fail "$EXE is no longer running"
crash_reports >"$WORK/after"
new_reports=$(comm -13 "$WORK/before" "$WORK/after")
[ -z "$new_reports" ] || fail "new crash report: $new_reports"
echo "ui-e2e ok"
