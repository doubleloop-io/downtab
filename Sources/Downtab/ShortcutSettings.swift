import BackgroundAdapters
import Carbon
import SwitcherCore

/// The hot keys that open the Switcher.
protocol ShortcutRegistration: AnyObject {
    /// Replaces the registered shortcuts, each with and without ⇧.
    /// Returns the combinations macOS refused, each shortcut with or without ⇧: another app or the system holds them.
    func register(_ shortcuts: Shortcuts) -> Set<Shortcut>
    /// While a shortcut is being recorded, its keys must reach the recorder instead of opening the Switcher.
    func suspendShortcuts()
}

/// The single owner of the current shortcuts. Applies shortcut changes from the Preferences: Shortcut rules first,
/// then registration, then the Settings store.
final class ShortcutSettings {
    /// Combinations macOS keeps for itself. Shortcuts with ⇧ are left out: the Shortcut rules reject them anyway.
    /// Native ⌘Tab and ⌘` are left out: Downtab turns them off when it takes them over.
    private static let knownSystemShortcuts: Set<Shortcut> = [
        Shortcut(keyCode: kVK_Space, modifiers: [.command]),
        Shortcut(keyCode: kVK_Space, modifiers: [.control]),
        Shortcut(keyCode: kVK_Space, modifiers: [.command, .option]),
        Shortcut(keyCode: kVK_Space, modifiers: [.command, .control]),
        Shortcut(keyCode: kVK_Escape, modifiers: [.command, .option]),
        Shortcut(keyCode: kVK_UpArrow, modifiers: [.control]),
        Shortcut(keyCode: kVK_DownArrow, modifiers: [.control]),
        Shortcut(keyCode: kVK_LeftArrow, modifiers: [.control]),
        Shortcut(keyCode: kVK_RightArrow, modifiers: [.control]),
        Shortcut(keyCode: kVK_ANSI_Q, modifiers: [.command, .control]),
    ]

    private let registration: any ShortcutRegistration
    private let takeover: NativeShortcutTakeover
    private let settingsStore: SettingsStore
    private let onChange: (Shortcuts) -> Void
    /// A proposed shortcut is registered on trial and becomes current only once macOS accepts it: `onChange`
    /// never sees one macOS refused.
    private(set) var current: Shortcuts {
        didSet { onChange(current) }
    }
    /// Current shortcuts macOS refused to register, with or without ⇧: they do not open the Switcher.
    private(set) var failures: [ShortcutSlot: ShortcutRejection] = [:]
    /// Without the Accessibility permission the Switcher cannot detect the Modifier release, so the shortcuts stay
    /// off: a combination is registered only long enough to learn whether macOS accepts it.
    private var isEnabled = false

    /// `onChange` receives the stored shortcuts at once, then every change.
    init(
        registration: any ShortcutRegistration,
        takeover: NativeShortcutTakeover,
        settingsStore: SettingsStore = SettingsStore(),
        onChange: @escaping (Shortcuts) -> Void
    ) {
        self.registration = registration
        self.takeover = takeover
        self.settingsStore = settingsStore
        self.onChange = onChange
        current = settingsStore.shortcuts()
        onChange(current)
    }

    /// A stored shortcut that fails to register stays stored: the Preferences show the failure.
    func enable() {
        isEnabled = true
        registerCurrent()
    }

    func disable() {
        isEnabled = false
        registerCurrent()
    }

    /// All native ⌘Tab and ⌘` go off, even those the current shortcuts do not take over: macOS would swallow them
    /// before the recorder sees them. The recorder reports every end of recording, so `resumeAfterRecording` hands
    /// them back at once.
    func suspendWhileRecording() {
        registration.suspendShortcuts()
        takeover.turnOff(exactly: Set(NativeShortcut.allCases))
    }

    func resumeAfterRecording() {
        registerCurrent()
    }

    func record(_ recorded: Shortcut, for slot: ShortcutSlot) -> ShortcutOutcome {
        let outcome = ShortcutRules.check(
            recorded, other: current[slot.other], systemShortcuts: Self.knownSystemShortcuts)
        guard outcome == .valid else { return outcome }
        var proposed = current
        proposed[slot] = recorded
        let refused = register(proposed)
        let registration = ShortcutRules.checkRegistration(of: recorded, refused: refused)
        guard registration == .valid else {
            registerCurrent()
            return registration
        }
        current = proposed
        failures = current.registrationFailures(refused: refused)
        takeOverNativeShortcuts()
        settingsStore.save(current)
        return .valid
    }

    /// Keeps the previous shortcuts when a default fails to register; returns the defaults' failures.
    func restoreDefaults() -> [ShortcutSlot: ShortcutRejection] {
        let defaultFailures = Shortcuts.defaults.registrationFailures(refused: register(.defaults))
        guard defaultFailures.isEmpty else {
            registerCurrent()
            return defaultFailures
        }
        current = .defaults
        failures = [:]
        takeOverNativeShortcuts()
        settingsStore.save(current)
        return [:]
    }

    private func registerCurrent() {
        failures = current.registrationFailures(refused: register(current))
        takeOverNativeShortcuts()
    }

    private func register(_ shortcuts: Shortcuts) -> Set<Shortcut> {
        let refused = registration.register(shortcuts)
        if !isEnabled { registration.suspendShortcuts() }
        return refused
    }

    /// While the shortcuts are off, native ⌘Tab and ⌘` must work: nothing else would answer them.
    private func takeOverNativeShortcuts() {
        let natives = isEnabled ? ShortcutRules.nativeShortcutsToTurnOff(for: current, failures: failures) : []
        takeover.turnOff(exactly: natives)
    }
}
