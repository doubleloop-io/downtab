# Development

Before changing behavior read [`principles.md`](principles.md). Decisions: [`adr/`](adr/). Terms: [`GLOSSARY.md`](../GLOSSARY.md). Which checks a change needs: [Verification gates](#verification-gates).

## Requirements

- macOS with the Command Line Tools (Swift 6.4). Xcode is not needed.

## Commands

All commands go through `make` (run it with no target for the list). Prefer it over bare `swift build` / `swift test`: it works around a Swift 6.4 issue where a `swift build` breaks the next `swift test`.

| Command | What it does |
| --- | --- |
| `make setup-signing` | Once per clone: creates a self-signed certificate in a dedicated keychain under `.signing/` (git-ignored) of the main checkout; git worktrees use that one too. The login keychain is not touched. |
| `make build` | Debug build. |
| `make test` | Runs `make check-boundaries` and `make lint`, then the tests (Swift Testing). |
| `make check-boundaries` | Fails if the code crosses an architecture boundary, naming the rule broken: the Switcher core (`Sources/SwitcherCore`) imports only Foundation and loads no private API, `Sources/Downtab` receives no C callbacks. The rules are in `scripts/check-boundaries.sh`, one per line. |
| `make lint` | Format check with swift-format (`.swift-format`), then SwiftLint (pinned in `Package.swift`, rules in `.swiftlint.yml`). Any violation fails. |
| `make format` | Rewrites sources with swift-format. |
| `make icon` | Renders `App/Icon/*.svg` into `App/AppIcon.icns` (needs `rsvg-convert`). The `.icns` is committed; rerun only after editing an SVG. |
| `make bundle` | Release build, assembles `build/Downtab.app`, stamps the version (see [Versioning](releasing.md#versioning)), copies and signs `Sparkle.framework` into `Contents/Frameworks`, puts Restore ⌘Tab inside it as `Contents/MacOS/RestoreCommandTab` and signs both with the hardened runtime (a copy stays in `build/RestoreCommandTab` for `make restore`): with the Developer ID when the login keychain holds it, otherwise with the local certificate. `SIGN_WITH=developer-id` or `SIGN_WITH=self-signed` forces one. |
| `make run` | Quits a running instance, bundles, then launches the app. |
| `make stop` | Quits the running app. |
| `make ui-e2e` | Bundles, then checks the real app end to end (`scripts/ui-e2e.sh`): see [UI end to end](#ui-end-to-end). |
| `make ui-integration` | Runs the window adapters against real TextEdit windows (`scripts/ui-integration.sh`): see [UI integration](#ui-integration). |

Release commands (`make notarize-check`, `make version`, `make release`, `make ship`): see [`releasing.md`](releasing.md).

## Signing and permissions

The bundle is signed with the same identity on every build, so the Accessibility permission survives rebuilds. macOS keeps one Accessibility grant per bundle id, tied to the signature's designated requirement: a build signed differently from the granted one does nothing until granted again, and that grant drops the other's.

- Where the login keychain holds the Developer ID (the release Mac), every build signs with it: `make run` and the installed release share one grant (requirement on the Team ID).
- Elsewhere, builds sign with the self-signed certificate of `make setup-signing`, plus the `disable-library-validation` entitlement (`App/SelfSigned.entitlements`): a certificate without a Team ID cannot load `Sparkle.framework` otherwise. Deleting `.signing/` (or a fresh clone) creates a new certificate: run `setup-signing` again and re-grant Accessibility. Running a release there too means re-granting at each switch.

`App/Info.plist` holds the bundle metadata (`LSUIElement`, no Dock icon) and Sparkle's settings (Appcast URL, public key, daily automatic checks and installs); no version keys, `make bundle` stamps them.

## Verification gates

Which gates an issue needs before it closes (the rule is in [`AGENTS.md`](../AGENTS.md)) follows from the files its diff touches: run the union of the rows below.

| Files touched | `make test` | `make ui-e2e` | `make ui-integration` |
| --- | --- | --- | --- |
| `Sources/SwitcherCore`, `Tests/SwitcherCoreTests` | yes | | |
| `Sources/Downtab`, `Tests/DowntabTests`, `App/` | yes | yes | |
| `Sources/BackgroundAdapters`, `Tests/BackgroundAdaptersTests` | yes | yes | yes |
| `Tests/UIIntegrationTests` | yes | | yes |
| `Sources/RestoreCommandTab` | yes | | |
| `scripts/ui-e2e.sh`, `scripts/lib/ui-run.sh` | yes | yes | |
| `scripts/ui-integration.sh` | yes | | yes |
| `scripts/lib/textedit-fixture.sh`, `Makefile`, `Package.swift` | yes | yes | yes |
| any other file in `scripts/` | yes | | |

[`manual-checklist.md`](manual-checklist.md) holds what no gate can check (appearance, two displays, VoiceOver, Updates, Launch at login, the permission flow, the ⌘Tab takeover). It is optional while developing and required before `make ship`, which asks for it. A change to an area it covers is worth running its section by hand before closing, for example `Sources/RestoreCommandTab` and "Native ⌘Tab / ⌘` takeover and Restore ⌘Tab".

## UI end to end

`make ui-e2e` checks the wiring the core tests cannot see: real keystrokes reach Downtab, the show delay elapses for a held press and not for a quick one, a missed Modifier release is caught by the fallback check, the final effect reaches macOS, the shortcuts reach the Switcher. It launches the bundle with ⌥Tab and ⌥W pinned for that launch (⌥W is not a default, so a Switcher left on its built-in shortcuts fails the run), posts keystrokes through System Events and reads what Downtab did from the unified log (`subsystem == "io.doubleloop.downtab"`) and, for windows, from Accessibility. `ui` means the behavior of a desktop app, not its appearance. Keep it to a few scenarios: behavior variants belong in the core scenarios (`Tests/SwitcherCoreTests/UseCaseTests.swift`).

- Local only, never in CI: the terminal needs the Accessibility permission, the screen must be unlocked and no app may hold secure input.
- It takes the keyboard and the focus for the whole run, about 15 seconds: typing meanwhile breaks it.
- Its windows are three temporary files opened in TextEdit (`scripts/lib/textedit-fixture.sh`), recognized by title; any other TextEdit window is left alone. On exit, also after a failure, it closes them, quits TextEdit if it was not running before, and brings back the app that was in front.
- One run at a time per session: posted keystrokes share the session's input stream, and one Downtab runs per session. A run holds a lock directory, `.ui-lock/` in the main checkout (shared by its worktrees, like `.signing/`), so a run started in another worktree waits for it (`scripts/lib/ui-run.sh`), up to 5 minutes. A killed run's lock is taken over by the next one. `make test` covers the lock (`scripts/test-ui-lock.sh`). The lock covers the run, not `make bundle` before it: two runs in the same worktree would rebuild the app under each other.
- It quits the Downtab that is running, whichever copy it is, and leaves none running.

## UI integration

`make ui-integration` runs `WindowScanner` and `WindowFocuser` (`Sources/BackgroundAdapters`) against the real macOS, without Downtab running: the tests in `Tests/UIIntegrationTests` check what the scanner reads of TextEdit windows (titles, a minimized window, a hidden app, the Fonts panel as a window of kind `other`) and that the focuser brings the chosen window forward, also restoring a minimized one or unhiding the app.

- Same conditions as `make ui-e2e`: local only, Accessibility permission for the terminal (checked first: without it the run stops at once saying so), screen unlocked, no secure input, the same lock. It takes the focus and posts ⌘T to TextEdit for a few seconds.
- The script opens the three TextEdit windows of `scripts/lib/textedit-fixture.sh` and passes their title prefix to the tests in `DOWNTAB_TEXTEDIT_FIXTURE_PREFIX`; on exit, also after a failure or a crash, it closes them and leaves TextEdit and the frontmost app as it found them. The tests run one at a time and each starts by showing the windows again.
- `make test` skips the target (`--skip UIIntegrationTests`); without the environment variable the tests are disabled, so a bare `swift test` never takes the focus.

## CI

CI (`.github/workflows/ci.yml`) only builds and tests; it never signs or bundles. It uses the runner's default Xcode, which can be older than the local toolchain (no hosted runner ships Swift 6.4 / the macOS 27 SDK yet); the `Versions` step logs what it ran with. Code must therefore also build with that older toolchain.
