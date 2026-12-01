import Carbon
import Foundation
import SwitcherCore
import Testing

@testable import Downtab

/// A defaults domain of its own, so the tests never touch the preferences of the Downtab installed on this Mac.
private struct TemporarySettings {
    /// The domain is named by the path of its file. A domain named like a bundle id would live in
    /// ~/Library/Preferences, where removing it leaves an empty file behind at every run.
    private let directory = FileManager.default.temporaryDirectory
        .appendingPathComponent("downtab-tests-\(UUID().uuidString)")

    init() throws {
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
    }

    /// Each store has a `UserDefaults` of its own: a value read back went through the domain, not through the
    /// instance that saved it.
    func store() throws -> SettingsStore {
        SettingsStore(defaults: try defaults())
    }

    func defaults() throws -> UserDefaults {
        try #require(UserDefaults(suiteName: directory.appendingPathComponent("settings").path))
    }

    func remove() {
        #expect(throws: Never.self) { try FileManager.default.removeItem(at: directory) }
    }
}

@Test func theShortcutsSavedAreReadBack() throws {
    let settings = try TemporarySettings()
    defer { settings.remove() }
    let recorded = Shortcuts(
        app: Shortcut(keyCode: kVK_Tab, modifiers: [.command]),
        window: Shortcut(keyCode: kVK_ANSI_Grave, modifiers: [.control, .option]))

    try settings.store().save(recorded)

    #expect(try settings.store().shortcuts() == recorded)
}

@Test(arguments: SwitcherPlacement.allCases)
func theSwitcherPlacementSavedLastIsReadBack(placement: SwitcherPlacement) throws {
    let settings = try TemporarySettings()
    defer { settings.remove() }
    let previous = try #require(SwitcherPlacement.allCases.first { $0 != placement })
    try settings.store().save(switcherPlacement: previous)

    try settings.store().save(switcherPlacement: placement)

    #expect(try settings.store().switcherPlacement() == placement)
}

@Test(arguments: [true, false])
func theLaunchAtLoginChoiceSavedLastIsReadBack(launchAtLogin: Bool) throws {
    let settings = try TemporarySettings()
    defer { settings.remove() }
    try settings.store().save(launchAtLogin: !launchAtLogin)

    try settings.store().save(launchAtLogin: launchAtLogin)

    #expect(try settings.store().launchAtLogin() == launchAtLogin)
}

@Test func storesOnDifferentDefaultsKeepTheirOwnSettings() throws {
    let settings = try TemporarySettings()
    let otherSettings = try TemporarySettings()
    defer {
        settings.remove()
        otherSettings.remove()
    }

    try settings.store().save(switcherPlacement: .menuBarDisplay)
    try otherSettings.store().save(switcherPlacement: .focusedWindowDisplay)

    #expect(try settings.store().switcherPlacement() == .menuBarDisplay)
    #expect(try otherSettings.store().switcherPlacement() == .focusedWindowDisplay)
}

// The keys and values below are on the Macs of everyone who changed a preference, and `scripts/ui-e2e.sh` passes the
// shortcuts in this form: renaming one resets a preference without failing a round trip.
@Test func theShortcutsAndLaunchAtLoginStoredByAReleasedVersionAreStillRead() throws {
    let settings = try TemporarySettings()
    defer { settings.remove() }
    let stored = try settings.defaults()
    stored.set(Data(#"{"modifiers":["command"],"keyCode":48}"#.utf8), forKey: "appShortcut")
    stored.set(Data(#"{"modifiers":["control","option"],"keyCode":50}"#.utf8), forKey: "windowShortcut")
    stored.set(false, forKey: "launchAtLogin")

    let store = try settings.store()

    let commandTab = Shortcut(keyCode: kVK_Tab, modifiers: [.command])
    let controlOptionGrave = Shortcut(keyCode: kVK_ANSI_Grave, modifiers: [.control, .option])
    #expect(store.shortcuts() == Shortcuts(app: commandTab, window: controlOptionGrave))
    #expect(store.launchAtLogin() == false)
}

@Test(arguments: [
    ("menuBarDisplay", SwitcherPlacement.menuBarDisplay),
    ("focusedWindowDisplay", .focusedWindowDisplay),
])
func aSwitcherPlacementStoredByAReleasedVersionIsStillRead(stored: String, placement: SwitcherPlacement) throws {
    let settings = try TemporarySettings()
    defer { settings.remove() }
    try settings.defaults().set(stored, forKey: "switcherPlacement")

    #expect(try settings.store().switcherPlacement() == placement)
}
