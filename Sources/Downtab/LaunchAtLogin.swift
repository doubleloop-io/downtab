import ServiceManagement
import os

struct LaunchAtLogin {
    enum Status {
        case on
        case off
        /// The user turned the login item off in System Settings: only they can turn it back on there.
        case needsApproval
    }

    private let settingsStore = SettingsStore()
    private let service = SMAppService.mainApp
    private let logger = Logger(subsystem: "io.doubleloop.downtab", category: "login")
    /// `make run` and `make ui-e2e` pass `-registerLoginItem NO`. Any `SMAppService` call, even reading `status`, moves
    /// the login item to the calling bundle: a development build would replace the installed app at login.
    private let registersLoginItem =
        UserDefaults.standard.object(forKey: "registerLoginItem") == nil
        || UserDefaults.standard.bool(forKey: "registerLoginItem")

    var isWanted: Bool { settingsStore.launchAtLogin() }

    var status: Status {
        guard registersLoginItem else { return .off }
        return switch service.status {
        case .enabled: .on
        case .requiresApproval: .needsApproval
        default: .off
        }
    }

    /// Called at every launch, so the login item exists from the first one.
    func applyStored() {
        apply(settingsStore.launchAtLogin())
    }

    func set(_ wanted: Bool) {
        settingsStore.save(launchAtLogin: wanted)
        apply(wanted)
    }

    func openSystemSettings() {
        SMAppService.openSystemSettingsLoginItems()
    }

    // Registering again while approval is pending would not override the user's choice in System Settings.
    private func apply(_ wanted: Bool) {
        guard registersLoginItem else {
            logger.info("login item left untouched: launched with -registerLoginItem NO")
            return
        }
        do {
            switch (wanted, service.status) {
            case (true, .notRegistered), (true, .notFound):
                try service.register()
            case (false, .enabled), (false, .requiresApproval):
                try service.unregister()
            default:
                break
            }
        } catch {
            logger.error("cannot turn launch at login \(wanted ? "on" : "off", privacy: .public): \(error)")
        }
    }
}
