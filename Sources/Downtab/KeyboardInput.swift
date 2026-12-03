import AppKit
import BackgroundAdapters
import Carbon
import SwitcherCore
import os

/// A window whose key presses belong to the Switcher: the local monitor turns them into Switcher events.
protocol SwitcherKeyWindow: NSWindow {}

final class KeyboardInput: ShortcutRegistration {
    private static let shortcutSignature = OSType(0x4454_4142)  // "DTAB"

    /// Set by `start(onEvent:)`, not at creation: this input exists before the controller that receives its events.
    /// Events before `start` are dropped, so `AppDelegate` starts the controller before anything registers
    /// shortcuts or starts the event taps.
    private var onEvent: (SwitcherEvent) -> Void = { _ in }
    private let logger = Logger(subsystem: "io.doubleloop.downtab", category: "keyboard")
    private let modifierRelease = ModifierReleaseTap()
    private let switcherKeys = SwitcherKeyTap()
    private let hotKeyPresses = HotKeyPressHandler()
    private let releaseFallback = NeededTask<Set<ShortcutModifier>>()
    /// The last shortcuts registered, whether or not macOS accepted them, also on trial: a Carbon hot key id is the
    /// position of its combination in `registered.combinations`.
    private var registered = Shortcuts.defaults
    private var shortcutRefs: [EventHotKeyRef?] = []
    private var keyMonitor: Any?

    /// Shortcuts open the Switcher once registered with `register(_:)`; every Switcher event goes to `onEvent`.
    func start(onEvent: @escaping (SwitcherEvent) -> Void) {
        self.onEvent = onEvent
        hotKeyPresses.install { [weak self] id in self?.shortcutPressed(id: id) }
        // A local monitor sees keys sent to any of Downtab's windows: the Preferences need theirs.
        keyMonitor = NSEvent.addLocalMonitorForEvents(matching: .keyDown) { [weak self] event in
            guard let self, event.window is any SwitcherKeyWindow else { return event }
            // A shortcut key the Carbon hot keys do not hold reaches the Switcher here, such as ⌥` opened with
            // ⌥Tab while the Window shortcut is ⌃`.
            self.onEvent(.keyDown(event))
            return nil
        }
    }

    /// The Modifier release, Esc held with the Modifier and a held shortcut key are detected only once the
    /// Accessibility permission is granted; calling again is harmless.
    func startEventTaps() {
        modifierRelease.start { [weak self] held in self?.onEvent(.modifiersChanged(held: held)) }
        switcherKeys.start { [weak self] event in self?.onEvent(event) }
        switcherKeys.setShortcuts(registered)
    }

    /// While the Switcher is open, Esc reaches it even when another app or the system holds Esc with the Modifier,
    /// and so do the repeats of a held shortcut key.
    func captureSwitcherKeys(_ isOpen: Bool) {
        switcherKeys.setCapturing(isOpen)
    }

    /// Polls for a release of `modifier` the tap may miss; nil stops polling. Reports through `onEvent`.
    func watchRelease(of modifier: Set<ShortcutModifier>?) {
        releaseFallback.update(modifier) { [weak self] modifier in
            let fallback = ModifierReleaseFallback { modifier.isSubset(of: ModifierReleaseTap.heldModifiers) }
            guard (try? await fallback.waitForRelease()) != nil else { return }
            // The tap's release may have closed the Switcher while this check was resuming.
            guard !Task.isCancelled, let self else { return }
            logger.info("modifier release confirmed by fallback check")
            onEvent(.modifiersChanged(held: ModifierReleaseTap.heldModifiers))
        }
    }

    private func shortcutPressed(id: UInt32) {
        let combinations = registered.combinations
        guard combinations.indices.contains(Int(id)) else { return }
        onEvent(.keyPressed(combinations[Int(id)]))
        // The tap may report a quick release before Carbon delivers the press, while the Switcher was still closed.
        onEvent(.modifiersChanged(held: ModifierReleaseTap.heldModifiers))
    }

    /// Also hands the shortcut keys to the key tap, whose repeats it takes while capturing.
    func register(_ shortcuts: Shortcuts) -> Set<Shortcut> {
        suspendShortcuts()
        registered = shortcuts
        switcherKeys.setShortcuts(shortcuts)
        var refused: Set<Shortcut> = []
        shortcutRefs = shortcuts.combinations.enumerated().map { index, combination in
            let name = ShortcutLabel.text(for: combination)
            var ref: EventHotKeyRef?
            let status = RegisterEventHotKey(
                UInt32(combination.keyCode),
                Self.carbonModifiers(combination.modifiers),
                EventHotKeyID(signature: Self.shortcutSignature, id: UInt32(index)),
                GetEventDispatcherTarget(),
                0,
                &ref
            )
            if status == noErr {
                logger.info("shortcut \(name, privacy: .public) registered")
            } else {
                logger.error("shortcut \(name, privacy: .public) failed: \(status)")
                refused.insert(combination)
            }
            return ref
        }
        return refused
    }

    func suspendShortcuts() {
        for ref in shortcutRefs.compactMap(\.self) {
            UnregisterEventHotKey(ref)
        }
        shortcutRefs = []
    }

    private static func carbonModifiers(_ modifiers: Set<ShortcutModifier>) -> UInt32 {
        UInt32(modifiers.reduce(0) { $0 | $1.carbonFlag })
    }
}

extension SwitcherEvent {
    /// A key pressed on the Switcher, as AppKit delivers it.
    static func keyDown(_ event: NSEvent) -> SwitcherEvent {
        .keyDown(keyCode: Int(event.keyCode), modifiers: ShortcutModifier.held(in: event.modifierFlags))
    }
}
