import BackgroundAdapters
import Carbon
import SwitcherCore
import Synchronization
import Testing

@testable import Downtab

/// Hot keys in memory: macOS refuses only the combinations a test names.
private final class FakeShortcutRegistration: ShortcutRegistration {
    private let refusing: Set<Shortcut>
    private(set) var registered: Shortcuts?
    private(set) var isSuspended = false

    init(refusing: Set<Shortcut> = []) {
        self.refusing = refusing
    }

    func register(_ shortcuts: Shortcuts) -> Set<Shortcut> {
        registered = shortcuts
        isSuspended = false
        return refusing.intersection(shortcuts.combinations)
    }

    func suspendShortcuts() {
        isSuspended = true
    }
}

/// Symbolic hot keys in memory, so a test never turns off the native ⌘Tab of this Mac.
private final class FakeSymbolicHotKeys: SymbolicHotKeySwitch {
    private let state = Mutex<[Int32: Bool]>([:])

    func isEnabled(_ id: Int32) -> Bool? {
        state.withLock { $0[id] ?? true }
    }

    func setEnabled(_ id: Int32, _ enabled: Bool) -> Bool {
        state.withLock { $0[id] = enabled }
        return true
    }
}

/// What the Switcher was told the shortcuts are, in order.
private final class SwitcherShortcutsLog {
    private(set) var told: [Shortcuts] = []

    func append(_ shortcuts: Shortcuts) {
        told.append(shortcuts)
    }
}

/// The Shortcut settings under test, enabled unless the Accessibility permission is missing.
private struct Scenario {
    let registration: FakeShortcutRegistration
    let settings: ShortcutSettings
    private let log = SwitcherShortcutsLog()

    var switcherShortcuts: [Shortcuts] { log.told }

    init(store: SettingsStore, refusing: Set<Shortcut> = [], isPermissionGranted: Bool = true) {
        registration = FakeShortcutRegistration(refusing: refusing)
        settings = ShortcutSettings(
            registration: registration,
            takeover: NativeShortcutTakeover(hotKeys: FakeSymbolicHotKeys()),
            settingsStore: store,
            onChange: { [log] in log.append($0) })
        if isPermissionGranted {
            settings.enable()
        } else {
            settings.disable()
        }
    }
}

private let controlTab = Shortcut(keyCode: kVK_Tab, modifiers: [.control])

@Test func aRecordedShortcutMacOSAcceptsReachesTheSwitcher() throws {
    let temporary = try TemporarySettings()
    defer { temporary.remove() }
    let scenario = Scenario(store: try temporary.store())

    let outcome = scenario.settings.record(controlTab, for: .app)

    let recorded = Shortcuts(app: controlTab, window: .defaultWindow)
    #expect(outcome == .valid)
    #expect(scenario.switcherShortcuts.last == recorded)
    #expect(scenario.registration.registered == recorded)
}

@Test func theSwitcherStartsWithTheStoredShortcuts() throws {
    let temporary = try TemporarySettings()
    defer { temporary.remove() }
    let stored = Shortcuts(app: controlTab, window: .defaultWindow)
    try temporary.store().save(stored)

    let scenario = Scenario(store: try temporary.store())

    #expect(scenario.switcherShortcuts.last == stored)
}

@Test func aRecordedShortcutMacOSRefusesNeverReachesTheSwitcher() throws {
    let temporary = try TemporarySettings()
    defer { temporary.remove() }
    let scenario = Scenario(store: try temporary.store(), refusing: [controlTab.withShift])

    let outcome = scenario.settings.record(controlTab, for: .app)

    #expect(outcome == .rejected(.shiftVariantUsedBySystem))
    #expect(scenario.switcherShortcuts.allSatisfy { $0 == .defaults })
    #expect(scenario.registration.registered == .defaults)
}

@Test func restoredDefaultsReachTheSwitcher() throws {
    let temporary = try TemporarySettings()
    defer { temporary.remove() }
    try temporary.store().save(Shortcuts(app: controlTab, window: .defaultWindow))
    let scenario = Scenario(store: try temporary.store())

    let failures = scenario.settings.restoreDefaults()

    #expect(failures.isEmpty)
    #expect(scenario.switcherShortcuts.last == .defaults)
}

@Test func defaultsMacOSRefusesNeverReachTheSwitcher() throws {
    let temporary = try TemporarySettings()
    defer { temporary.remove() }
    let stored = Shortcuts(app: controlTab, window: .defaultWindow)
    try temporary.store().save(stored)
    let scenario = Scenario(store: try temporary.store(), refusing: [.defaultApp])

    let failures = scenario.settings.restoreDefaults()

    #expect(failures == [.app: .usedBySystem])
    #expect(scenario.switcherShortcuts.allSatisfy { $0 == stored })
    #expect(scenario.registration.registered == stored)
}

@Test func aShortcutRecordedWithoutThePermissionReachesTheSwitcherWhileTheHotKeysStaySuspended() throws {
    let temporary = try TemporarySettings()
    defer { temporary.remove() }
    let scenario = Scenario(store: try temporary.store(), isPermissionGranted: false)

    let outcome = scenario.settings.record(controlTab, for: .app)

    let recorded = Shortcuts(app: controlTab, window: .defaultWindow)
    #expect(outcome == .valid)
    #expect(scenario.switcherShortcuts.last == recorded)
    #expect(scenario.registration.isSuspended)
    #expect(try temporary.store().shortcuts() == recorded)
}
