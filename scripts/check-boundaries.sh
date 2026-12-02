#!/usr/bin/env bash
# Fails when the code crosses an architecture boundary. One rule per line below: the error states the rule broken.
set -euo pipefail

CORE_DIR=Sources/SwitcherCore
# Allowlist, not denylist: any import form (`import class X.Y`, `internal import X`, `@_exported import X`)
# of a module outside this list fails, so AppKit, AX (ApplicationServices, HIServices) and private frameworks stay out.
CORE_ALLOWED_MODULES="Foundation"

broken=0

report() {
  local rule=$1 violations=$2
  [ -z "$violations" ] && return 0
  echo "$violations"
  echo "boundary broken: $rule"
  echo
  broken=1
}

# forbid <rule> <words as an extended regex> <path>...: no Swift file under the paths mentions any of the words,
# comments included.
forbid() {
  local rule=$1 words=$2
  shift 2
  local path
  for path in "$@"; do
    # A renamed or deleted file would otherwise pass its rule for ever.
    [ -e "$path" ] || report "$rule" "$path: no such path, update this rule in scripts/check-boundaries.sh"
  done
  report "$rule" "$(grep -rnwE --include='*.swift' "$words" "$@" 2>/dev/null || true)"
}

imports_outside_the_allowlist() {
  grep -rnE '^[[:space:]]*(@[A-Za-z_]+[[:space:]]+)*((public|package|internal|fileprivate|private)[[:space:]]+)?import[[:space:]]' "$CORE_DIR" \
    | awk -v allowed=" $CORE_ALLOWED_MODULES " '{
        line = $0; sub(/^[^:]*:[0-9]+:/, "", line)
        n = split(line, w, /[[:space:]]+/)
        for (i = 1; i <= n; i++) if (w[i] == "import") break
        m = w[i + 1]
        if (m ~ /^(class|struct|enum|protocol|typealias|func|var|let)$/) m = w[i + 2]
        sub(/\..*/, "", m)
        if (index(allowed, " " m " ") == 0) print
      }' || true
}

report "the Switcher core imports only $CORE_ALLOWED_MODULES: AppKit, AX and private frameworks stay in the adapters" "$(imports_outside_the_allowlist)"
forbid "the Switcher core loads no private API: private symbols are loaded in Sources/BackgroundAdapters" '@_silgen_name|dlopen|dlsym' "$CORE_DIR"
forbid "the Switcher core matches no Accessibility roles: WindowScanner maps them to WindowKind" 'AX[A-Za-z]+' "$CORE_DIR"
forbid "SwitcherController knows nothing of how the Modifier release is detected: it hands the need to KeyboardInput" 'ModifierReleaseTap|ModifierReleaseFallback' Sources/Downtab/SwitcherController.swift
forbid "KeyboardInput does not know the concrete panel: a window takes Switcher keys by conforming to SwitcherKeyWindow" 'SwitcherPanel' Sources/Downtab/KeyboardInput.swift
forbid "SwitcherScreen does not read the settings: the Switcher placement is a parameter" 'SettingsStore' Sources/Downtab/SwitcherScreen.swift
forbid "Sources/Downtab receives no C callbacks and runs on no other thread: event taps, AX observers, Carbon handlers and dispatch sources live in Sources/BackgroundAdapters" 'tapCreate|AXObserverCreate|InstallEventHandler|DispatchSource[A-Za-z]*' Sources/Downtab

if [ "$broken" -ne 0 ]; then
  echo "fix the lines above, or move the code to the side of the boundary where it belongs"
  exit 1
fi
echo "boundaries ok"
