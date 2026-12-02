## Language

- The app UI, including every label and message, is in English.
- Issues, docs, glossary and ADRs are written in English. Existing Italian docs are translated only when asked.
- Chat with the user follows their language.

## Before closing an issue

Run every gate the change requires; [`docs/development.md`](docs/development.md#verification-gates) maps each source area to its gates.

| Gate | Where | Required when |
| --- | --- | --- |
| `make test` (core, adapters, Downtab shell, boundaries) | CI and local | always |
| `make ui-e2e` must print `ui-e2e ok` (Downtab driven with real keystrokes) | local | the change touches `Sources/Downtab` or `Sources/BackgroundAdapters` |
| `make ui-integration` must print `ui-integration ok` (adapters against TextEdit windows) | local | the change touches `Sources/BackgroundAdapters` |
| `docs/manual-checklist.md` | local, by hand | optional while developing; required before `make ship` |

`ui` here means the behavior of a desktop app, not its appearance. Both local gates need the Accessibility permission for the terminal, take the session's keyboard and focus, and wait their turn when another worktree is running one.

## Guardrails

- A change to the Switcher's behavior starts with a failing scenario in `Tests/SwitcherCoreTests/UseCaseTests.swift`.
- `make test` checks the architecture boundaries first and names the rule a change breaks. The rules are in `scripts/check-boundaries.sh`, one per line.

## Concurrency

- Code that receives callbacks from C APIs or runs on other threads lives in `Sources/BackgroundAdapters` (nonisolated by default), never in `Sources/Downtab` (main-actor by default). Pass C callbacks as named functions, not inline closures.

## Agent skills

### Issue tracker

Le issue stanno su GitHub (`doubleloop-io/downtab`) e si gestiscono con `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

Le cinque label canoniche di default (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` e `docs/adr/` alla radice. See `docs/agents/domain.md`.
