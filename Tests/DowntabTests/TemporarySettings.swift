import Foundation
import Testing

@testable import Downtab

/// A defaults domain of its own, so the tests never touch the preferences of the Downtab installed on this Mac.
struct TemporarySettings {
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
