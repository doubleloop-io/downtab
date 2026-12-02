# Sourced by the checks that take the session's keyboard and focus (`make ui-e2e`, `make ui-integration`). The sourcing script defines `fail`.

UI_LOCK_HELD=
UI_LOCK_PATIENCE_SECONDS=300
UI_LOCK_POLL_SECONDS=1

# system_events <AppleScript command>
system_events() { osascript -e "tell application \"System Events\" to $1"; }

# wait_until <command>…: false when the command still fails after 5 seconds.
wait_until() {
  local _
  for _ in $(seq 50); do
    "$@" && return 0
    sleep 0.1
  done
  return 1
}

# take_ui_lock <lock directory>: posted keystrokes go to the session's single input stream and one Downtab runs per
# session, so two such runs at once break each other. Waits until no other run holds the lock; every worktree of the
# clone passes the same directory. The holder is the entry named after its pid, holding its working directory.
take_ui_lock() {
  UI_LOCK=$1
  local holder announced='' deadline=$((SECONDS + UI_LOCK_PATIENCE_SECONDS))
  [ -w "$(dirname "$UI_LOCK")" ] || fail "cannot create the lock $UI_LOCK"
  until mkdir "$UI_LOCK" 2>/dev/null; do
    # Empty while the lock changes hands.
    holder=$(ls "$UI_LOCK" 2>/dev/null | head -1 || true)
    # A killed run leaves its lock behind. Renaming the dead holder's entry takes the lock over without a moment
    # where it is free, and succeeds for one waiter only.
    if [ -n "$holder" ] && ! kill -0 "$holder" 2>/dev/null && mv "$UI_LOCK/$holder" "$UI_LOCK/$$" 2>/dev/null; then
      break
    fi
    if [ -z "$announced" ] && [ -n "$holder" ]; then
      echo "waiting for the UI run in $(cat "$UI_LOCK/$holder" 2>/dev/null) to finish (lock: $UI_LOCK)"
      announced=yes
    fi
    # A lock no run will ever release would hold the queue for ever: its holder killed while taking or releasing
    # it, or its pid given to another process since.
    [ "$SECONDS" -lt "$deadline" ] \
      || fail "still no turn after $UI_LOCK_PATIENCE_SECONDS seconds: if no UI run is in progress, remove $UI_LOCK"
    sleep "$UI_LOCK_POLL_SECONDS"
  done
  pwd >"$UI_LOCK/$$"
  UI_LOCK_HELD=yes
}

# From the EXIT trap of the script that took it: harmless when the lock was never taken.
release_ui_lock() {
  [ -z "$UI_LOCK_HELD" ] || rm -rf "$UI_LOCK"
  UI_LOCK_HELD=
}

# A locked screen or another app holding secure input swallows the posted events: the run would fail looking like a
# Downtab bug.
require_session_taking_posted_events() {
  local session secure_input_pid
  session=$(ioreg -n Root -d1 -w0 | grep IOConsoleUsers || true)
  [[ $session != *'"CGSSessionScreenIsLocked"=Yes'* ]] || fail "the screen is locked: unlock it and run again"
  secure_input_pid=$(grep -o '"kCGSSessionSecureInputPID"=[0-9]*' <<<"$session" | cut -d= -f2 || true)
  [ -z "$secure_input_pid" ] \
    || fail "secure input is on (held by $(ps -o comm= -p "$secure_input_pid" || echo "pid $secure_input_pid")): close the password prompt or app holding it and run again"
}
