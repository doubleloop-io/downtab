#!/usr/bin/env bash
# Tests the lock that queues the UI runs (scripts/lib/ui-run.sh). Every run is a process of its own, as in real use:
# the lock tells its holders apart by pid.
set -uo pipefail
SCRIPTS=$(cd "$(dirname "$0")" && pwd)
ROOT=$(mktemp -d)
trap 'pkill -9 -f "$ROOT/ui-run" 2>/dev/null; rm -rf "$ROOT"' EXIT
failures=0

failed() { echo "FAIL: $1"; failures=$((failures + 1)); }

# ui-run <lock> <name> [stay|<seconds>]: takes the lock and gives it back on exit, as scripts/ui-e2e.sh does. Holds it
# for the seconds given, or with `stay` until $ROOT/<name>.leave exists. $ROOT/held lists who took and left the lock,
# in order. $PATIENCE is how many seconds it waits for its turn.
cat >"$ROOT/ui-run" <<RUN
#!/usr/bin/env bash
set -euo pipefail
fail() { echo "\$*"; exit 1; }
source "$SCRIPTS/lib/ui-run.sh"
UI_LOCK_POLL_SECONDS=0.05
UI_LOCK_PATIENCE_SECONDS=\${PATIENCE:-10}
trap release_ui_lock EXIT
take_ui_lock "\$1"
echo "took \$2" >>"$ROOT/held"
if [ "\${3:-0}" = stay ]; then
  while [ ! -e "$ROOT/\$2.leave" ]; do sleep 0.05; done
else
  sleep "\${3:-0}"
fi
echo "left \$2" >>"$ROOT/held"
RUN
chmod +x "$ROOT/ui-run"

# Each scenario gets a lock of its own, in a directory standing for the main checkout.
new_lock() {
  rm -f "$ROOT/held" "$ROOT"/*.leave "$ROOT"/*.out
  LOCK=$(mktemp -d "$ROOT/checkout.XXXX")/.ui-lock
}
wait_for() {
  local _
  for _ in $(seq 100); do
    "$@" && return 0
    sleep 0.05
  done
  return 1
}
holds() { grep -qx "took $1" "$ROOT/held" 2>/dev/null; }
held_in_order() { tr '\n' ' ' 2>/dev/null <"$ROOT/held"; }
# A run that takes the lock and is killed before giving it back.
leave_lock_of_killed_run() {
  "$ROOT/ui-run" "$LOCK" killed stay &
  wait_for holds killed || failed "$1: the run to kill never took the lock"
  kill -9 $!
  wait $! 2>/dev/null
  [ -e "$LOCK" ] || failed "$1: the killed run left no lock behind"
}

new_lock
"$ROOT/ui-run" "$LOCK" alone >"$ROOT/alone.out" 2>&1 || failed "free lock: $(cat "$ROOT/alone.out")"
[ ! -s "$ROOT/alone.out" ] || failed "free lock: waited for nobody, yet said '$(cat "$ROOT/alone.out")'"
[ ! -e "$LOCK" ] || failed "free lock: not given back"

new_lock
"$ROOT/ui-run" "$LOCK" first stay &
first=$!
wait_for holds first || failed "second run waits: the first never took the lock"
"$ROOT/ui-run" "$LOCK" second >"$ROOT/second.out" 2>&1 &
second=$!
wait_for grep -q "waiting for the UI run in $PWD to finish (lock: $LOCK)" "$ROOT/second.out" \
  || failed "second run waits: does not say whose run it waits for: '$(cat "$ROOT/second.out")'"
holds second && failed "second run waits: took the lock the first still holds"
touch "$ROOT/first.leave"
wait "$first" || failed "second run waits: the first failed"
wait "$second" || failed "second run waits: the second failed: $(cat "$ROOT/second.out")"
[ "$(held_in_order)" = "took first left first took second left second " ] \
  || failed "second run waits: held in order '$(held_in_order)'"
[ ! -e "$LOCK" ] || failed "second run waits: not given back"

new_lock
leave_lock_of_killed_run "killed run"
"$ROOT/ui-run" "$LOCK" next >"$ROOT/next.out" 2>&1 || failed "killed run: the next one failed: $(cat "$ROOT/next.out")"
[ ! -e "$LOCK" ] || failed "killed run: not given back by the next one"

# Only one of the runs waiting on a killed one's lock may take it over.
new_lock
leave_lock_of_killed_run "runs after a killed one"
for name in a b c; do "$ROOT/ui-run" "$LOCK" "$name" 0.2 >"$ROOT/$name.out" 2>&1 & done
wait
awk '
  $1 == "took" && $2 != "killed" { if (holder != "") overlapped = 1; holder = $2; took++ }
  $1 == "left" { if (holder != $2) overlapped = 1; holder = "" }
  END { exit (overlapped || took != 3) }
' "$ROOT/held" || failed "runs after a killed one: not one at a time, held in order '$(held_in_order)'"
[ ! -e "$LOCK" ] || failed "runs after a killed one: not given back"

new_lock
"$ROOT/ui-run" "$LOCK" endless stay &
endless=$!
wait_for holds endless || failed "lock never given back: the first never took it"
PATIENCE=1 "$ROOT/ui-run" "$LOCK" impatient >"$ROOT/impatient.out" 2>&1 && failed "lock never given back: took a held lock"
grep -q "still no turn after 1 seconds: if no UI run is in progress, remove $LOCK" "$ROOT/impatient.out" \
  || failed "lock never given back: does not say what to do: '$(cat "$ROOT/impatient.out")'"
[ -e "$LOCK" ] || failed "lock never given back: the run that gave up removed the holder's lock"
touch "$ROOT/endless.leave"
wait "$endless" || failed "lock never given back: the holder failed"
[ ! -e "$LOCK" ] || failed "lock never given back: not given back by its holder"

if [ "$failures" -gt 0 ]; then echo "ui lock: $failures failed"; exit 1; fi
echo "ui lock ok"
