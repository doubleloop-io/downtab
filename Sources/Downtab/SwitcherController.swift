import AppKit
import BackgroundAdapters
import SwitcherCore
import os

final class SwitcherController {
    private var switcher = Switcher()
    private let tracker = DesktopTracker()
    private let panel = SwitcherPanel()
    private let focuser = WindowFocuser()
    private let settingsStore = SettingsStore()
    private let showDelay = NeededTask<Duration>()
    private let logger = Logger(subsystem: "io.doubleloop.downtab", category: "switcher")
    /// Chosen at opening: moving the selection never moves the Switcher to another display.
    private var screen: NSScreen?
    private let keyboard: KeyboardInput
    private lazy var pointer = PointerInput { [weak self] event in self?.handle(event) }

    init(keyboard: KeyboardInput) {
        self.keyboard = keyboard
    }

    func start() {
        tracker.start()
        keyboard.start { [weak self] event in self?.handle(event) }
        pointer.attach(to: panel)
    }

    /// The Modifier release, the keys taken while open and the clicks outside are detected only once the
    /// Accessibility permission is granted; calling again is harmless.
    func startInputTaps() {
        keyboard.startEventTaps()
        pointer.startEventTaps()
    }

    /// Key presses are matched against `shortcuts` from the next event on.
    func shortcutsChanged(_ shortcuts: Shortcuts) {
        switcher.shortcuts = shortcuts
    }

    private func handle(_ event: SwitcherEvent) {
        let previous = switcher.state
        let desktop = tracker.snapshot(freshWindowOrder: mayOpen(previous, event))
        let effect = switcher.handle(event, desktop: desktop)
        if switcher.state != previous {
            apply(switcher.state.needs, frames: render(after: previous))
        }
        if let effect {
            Task { [focuser] in await focuser.perform(effect) }
        }
    }

    /// Only a shortcut pressed while closed opens. The App row is fixed at opening, so the window server is not
    /// queried on every keypress while open, nor on every modifier change while closed.
    private func mayOpen(_ state: SwitcherState, _ event: SwitcherEvent) -> Bool {
        guard state == .closed, case .keyPressed = event else { return false }
        return true
    }

    /// Returns the frames of the Switcher and its Window list: nil while closed.
    private func render(after previous: SwitcherState) -> [NSRect]? {
        switch switcher.state {
        case .closed:
            screen = nil
            panel.hide()
            return nil
        case .open(let displayed):
            if previous == .closed {
                // Read at every opening: a change in the Preferences applies without a restart.
                screen = SwitcherScreen.forOpening(
                    frontmostApp: displayed.frontmostApp, placement: settingsStore.switcherPlacement())
            }
            return panel.show(displayed, on: screen, icon: tracker.icon(for:))
        }
    }

    private func apply(_ needs: SwitcherNeeds, frames: [NSRect]?) {
        keyboard.captureSwitcherKeys(needs.capturesKeys)
        pointer.switcherChanged(frames: needs.tracksPointer ? frames : nil)
        showDelay.update(needs.showDelay) { [weak self] delay in
            guard (try? await Task.sleep(for: delay)) != nil else { return }
            // Closing may have cancelled this delay while it was resuming.
            guard !Task.isCancelled, let self else { return }
            // `make ui-e2e` tells a Switcher that showed from a quick press by this exact line.
            logger.info("show delay elapsed")
            handle(.showDelayElapsed)
        }
        keyboard.watchRelease(of: needs.releaseFallback)
    }
}
