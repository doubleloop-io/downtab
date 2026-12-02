# Sourced, after ui-run.sh, by the checks that need windows of a real app: three TextEdit windows of ours, recognized
# by title. TextEdit is driven through System Events, never scripted itself: that would ask for one more permission
# than the Accessibility one the checks already need. Call close_textedit_fixture from the EXIT trap: it leaves
# TextEdit, the frontmost app and the disk as open_textedit_fixture found them.

TEXTEDIT=com.apple.TextEdit
TEXTEDIT_PROCESS="(first process whose bundle identifier is \"$TEXTEDIT\")"
TEXTEDIT_FIXTURE_DIR=

open_textedit_fixture() {
  local number
  TEXTEDIT_WAS_RUNNING=$(pgrep -x TextEdit >/dev/null && echo true || echo false)
  TEXTEDIT_WAS_VISIBLE=true
  if $TEXTEDIT_WAS_RUNNING; then TEXTEDIT_WAS_VISIBLE=$(system_events "visible of $TEXTEDIT_PROCESS"); fi
  FRONTMOST_BEFORE_FIXTURE=$(system_events "unix id of first process whose frontmost is true")
  # Unique, so a title never matches a window of the user's.
  TEXTEDIT_FIXTURE_PREFIX="downtab-test-$(uuidgen)"
  TEXTEDIT_FIXTURE_DIR=$(mktemp -d)
  for number in 1 2 3; do
    echo "Downtab test window $number" >"$TEXTEDIT_FIXTURE_DIR/$TEXTEDIT_FIXTURE_PREFIX-$number.txt"
  done
  # Files to open: no Open panel at launch, no "Save changes?" on close. Ignoring the saved state keeps our windows
  # from coming back at TextEdit's next launch.
  open -b "$TEXTEDIT" "$TEXTEDIT_FIXTURE_DIR"/*.txt --args -ApplePersistenceIgnoreState YES
  wait_until textedit_fixture_is_open || fail "TextEdit did not open the three test windows"
}

textedit_fixture_is_open() { [ "$(textedit_fixture_titles | wc -l)" -eq 3 ]; }

# The titles of our windows, front to back, one per line.
textedit_fixture_titles() {
  osascript - "$TEXTEDIT" "$TEXTEDIT_FIXTURE_PREFIX" 2>/dev/null <<'EOF' || true
on run {textEdit, ourPrefix}
    tell application "System Events" to tell (first process whose bundle identifier is textEdit)
        set titles to name of every window whose name starts with ourPrefix
    end tell
    set AppleScript's text item delimiters to linefeed
    return titles as text
end run
EOF
}

bring_textedit_to_front() { system_events "set frontmost of $TEXTEDIT_PROCESS to true"; }

close_textedit_fixture() {
  [ -n "$TEXTEDIT_FIXTURE_DIR" ] || return 0
  osascript - "$TEXTEDIT" "$TEXTEDIT_FIXTURE_PREFIX" "$TEXTEDIT_WAS_RUNNING" "$TEXTEDIT_WAS_VISIBLE" \
    "$FRONTMOST_BEFORE_FIXTURE" >/dev/null <<'EOF' || echo "cleanup failed: close the downtab-test windows by hand"
use framework "AppKit"
use scripting additions

on run {textEdit, ourPrefix, wasRunning, wasVisible, frontmostBefore}
    tell application "System Events"
        if exists (first process whose bundle identifier is textEdit) then
            tell (first process whose bundle identifier is textEdit)
                -- A check that failed halfway can leave TextEdit hidden or our windows minimized: both keep the close
                -- button from closing. The visibility found at the start is restored below.
                set visible to true
                -- One at a time: closing a window renumbers the others.
                repeat 10 times
                    if not (exists (first window whose name starts with ourPrefix)) then exit repeat
                    set ours to first window whose name starts with ourPrefix
                    if value of attribute "AXMinimized" of ours then
                        set value of attribute "AXMinimized" of ours to false
                        delay 0.5
                    end if
                    click (first button of ours whose subrole is "AXCloseButton")
                    delay 0.2
                end repeat
                if wasRunning is "false" and (count of windows) is 0 then
                    my terminate(unix id)
                else
                    set visible to (wasVisible is "true")
                end if
            end tell
        end if
        try
            set frontmost of (first process whose unix id is (frontmostBefore as integer)) to true
        end try
    end tell
end run

-- Not `tell application "TextEdit" to quit`: see the top of this file.
on terminate(pid)
    (current application's NSRunningApplication's runningApplicationWithProcessIdentifier:pid)'s terminate()
end terminate
EOF
  rm -rf "$TEXTEDIT_FIXTURE_DIR"
  TEXTEDIT_FIXTURE_DIR=
}
