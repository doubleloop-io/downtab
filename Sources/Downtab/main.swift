import AppKit
import BackgroundAdapters
import SwitcherCore

final class AppDelegate: NSObject, NSApplicationDelegate {
    private var statusItem: NSStatusItem?
    private let keyboard = KeyboardInput()
    private lazy var switcher = SwitcherController(keyboard: keyboard)
    private let permission = PermissionMonitor()
    private let takeover = NativeShortcutTakeover()
    private let terminationSignals = TerminationSignals()
    private lazy var shortcuts = ShortcutSettings(registration: keyboard, takeover: takeover) { [switcher] in
        switcher.shortcutsChanged($0)
    }
    private lazy var preferences = PreferencesWindow(shortcutSettings: shortcuts)
    private let permissionMissingItem = NSMenuItem(
        title: "Accessibility Permission Missing…", action: #selector(openPreferences), keyEquivalent: "")
    private let updater = Updater()
    private let restartToUpdateItem = NSMenuItem(title: "", action: #selector(restartToUpdate), keyEquivalent: "")
    private var isGranted = false
    private var hasUpdate = false

    func applicationDidFinishLaunching(_ notification: Notification) {
        let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        let menu = NSMenu()
        permissionMissingItem.target = self
        menu.addItem(permissionMissingItem)
        restartToUpdateItem.target = self
        restartToUpdateItem.isHidden = true
        menu.addItem(restartToUpdateItem)
        menu.addItem(withTitle: "About Downtab", action: #selector(openAbout), keyEquivalent: "").target = self
        menu.addItem(withTitle: "Check for Updates…", action: #selector(checkForUpdates), keyEquivalent: "").target =
            self
        menu.addItem(withTitle: "Preferences…", action: #selector(openPreferences), keyEquivalent: ",").target = self
        menu.addItem(.separator())
        menu.addItem(withTitle: "Quit Downtab", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        item.menu = menu
        statusItem = item
        // Native ⌘Tab and ⌘` stay off after Downtab exits unless it turns them back on.
        terminationSignals.install(cleanUp: takeover.restore)
        // Before the permission and the Preferences: they register the shortcuts and start the event taps, whose
        // events reach no one until the Switcher has started.
        switcher.start()
        LaunchAtLogin().applyStored()
        permission.start { [weak self] change in self?.apply(change) }
        updater.start { [weak self] version in self?.showPendingUpdate(version) }
        // Guided setup: the Preferences show the missing permission highlighted.
        if !permission.isGranted {
            preferences.open()
        }
    }

    private func apply(_ change: PermissionWatch.Change) {
        isGranted = change == .granted
        if isGranted {
            switcher.startInputTaps()
            shortcuts.enable()
        } else {
            shortcuts.disable()
        }
        showIcon()
        permissionMissingItem.isHidden = isGranted
        preferences.showPermission(isGranted: isGranted)
    }

    private func showPendingUpdate(_ version: String) {
        hasUpdate = true
        restartToUpdateItem.title = "Restart to Update \(version)"
        restartToUpdateItem.isHidden = false
        showIcon()
    }

    private func showIcon() {
        statusItem?.button?.image = MenuBarIcon.image(isGranted: isGranted, hasUpdate: hasUpdate)
    }

    func applicationWillTerminate(_ notification: Notification) {
        takeover.restore()
    }

    @objc private func openAbout() {
        // An agent app is not active when its menu bar menu is used: without activating, the panel opens behind other windows.
        NSApp.activate()
        NSApp.orderFrontStandardAboutPanel(nil)
    }

    @objc private func openPreferences() {
        preferences.open()
    }

    @objc private func restartToUpdate() {
        updater.installNow()
    }

    @objc private func checkForUpdates() {
        updater.checkForUpdates()
    }
}

let app = NSApplication.shared
// LSUIElement already hides the Dock icon in the bundle; this also covers `swift run`.
app.setActivationPolicy(.accessory)
SingleInstance.exitIfAnotherIsRunning()
let delegate = AppDelegate()
app.delegate = delegate
app.run()
