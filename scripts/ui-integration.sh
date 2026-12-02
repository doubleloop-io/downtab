#!/usr/bin/env bash
# Runs the window adapters of Sources/BackgroundAdapters against real TextEdit windows, without Downtab running
# (Tests/UIIntegrationTests). This script owns the windows: it opens them before the tests and closes them on exit,
# also after a failure or a crash. The tests share them, one at a time: each starts by showing them again.
set -euo pipefail
USAGE="usage: ui-integration.sh path/to/lock-directory swift-test-arguments…"
LOCK=${1:?$USAGE}
shift

fail() { echo "ui-integration failed: $*"; exit 1; }
source "$(dirname "$0")/lib/ui-run.sh"
source "$(dirname "$0")/lib/textedit-fixture.sh"

cleanup() {
  [ -n "$UI_LOCK_HELD" ] || return 0
  close_textedit_fixture
  release_ui_lock
}
trap cleanup EXIT

# Without it every Accessibility read comes back empty: the tests would fail on their assertions, saying nothing of why.
[ "$(system_events "UI elements enabled" 2>/dev/null)" = true ] \
  || fail "grant the Accessibility permission to this terminal (System Settings › Privacy & Security › Accessibility)"
# Built before taking the lock and the focus: compiling takes longer than the run.
swift build --build-tests "$@"
take_ui_lock "$LOCK"
require_session_taking_posted_events
echo "ui-integration: taking the keyboard and the focus for a few seconds, hands off"
open_textedit_fixture
DOWNTAB_TEXTEDIT_FIXTURE_PREFIX=$TEXTEDIT_FIXTURE_PREFIX swift test --skip-build --no-parallel --filter UIIntegrationTests "$@"
echo "ui-integration ok"
