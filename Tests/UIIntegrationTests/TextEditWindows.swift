import AppKit
import ApplicationServices
import BackgroundAdapters
import CoreGraphics
import SwitcherCore
import Testing

/// The three TextEdit windows `scripts/ui-integration.sh` opened, `<prefix>-1.txt` to `<prefix>-3.txt`. The script
/// closes them, also after a crash; each test starts by showing them again. Any other TextEdit window is ignored.
struct TextEditWindows {
    static let prefix = ProcessInfo.processInfo.environment["DOWNTAB_TEXTEDIT_FIXTURE_PREFIX"]
    /// Only `make ui-integration` opens them: anywhere else the tests are skipped, not failed.
    static let areOpen = prefix != nil

    let app: NSRunningApplication
    let id: AppID
    private let prefix: String
    private let scanner = WindowScanner()

    /// Starts from our three windows shown and TextEdit visible, whatever the previous test left.
    init() async throws {
        prefix = try #require(Self.prefix)
        app = try #require(NSRunningApplication.runningApplications(withBundleIdentifier: "com.apple.TextEdit").first)
        id = AppID(processIdentifier: app.processIdentifier)
        app.unhide()
        for number in 1...3 { try await setMinimized(false, number) }
        let shown = await eventually {
            let ours = await ours()
            let isHidden = await isHidden
            return !isHidden && ours.count == 3 && ours.allSatisfy { !$0.isMinimized }
        }
        try #require(shown, "our TextEdit windows did not show again")
    }

    /// What `WindowScanner` reports of TextEdit's windows, ours and others, front to back.
    func scan() async -> [DesktopWindow] {
        await scanner.scan([id]).windowsByApp[id] ?? []
    }

    func ours() async -> [DesktopWindow] {
        await scan().filter { $0.title.hasPrefix(prefix) }
    }

    /// Ours numbered 1 to 3, as the script named them.
    func window(_ number: Int) async throws -> DesktopWindow {
        try #require(await ours().first { $0.title.hasPrefix(title(number)) })
    }

    /// Until Accessibility reads it back: TextEdit sometimes drops the change while still applying an earlier one.
    func setMinimized(_ minimized: Bool, _ number: Int) async throws {
        let window = try #require(element(number))
        let value = minimized ? kCFBooleanTrue : kCFBooleanFalse
        func isApplied() -> Bool {
            var current: CFTypeRef?
            AXUIElementCopyAttributeValue(window, kAXMinimizedAttribute as CFString, &current)
            return current as? Bool == minimized
        }
        let applied = await eventually {
            if isApplied() { return true }
            AXUIElementSetAttributeValue(window, kAXMinimizedAttribute as CFString, value as CFTypeRef)
            // Past the Dock animation, so a change still under way is not set again.
            try? await Task.sleep(for: .milliseconds(400))
            return isApplied()
        }
        try #require(applied, "TextEdit did not \(minimized ? "minimize" : "restore") window \(number)")
    }

    /// As Downtab reads it.
    var isHidden: Bool {
        get async { NSRunningApplication(processIdentifier: app.processIdentifier)?.isHidden ?? false }
    }

    /// The window TextEdit shows in front of its others, from the window server.
    var frontWindow: WindowID? {
        let onScreen = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID)
        let windows = onScreen as? [[String: Any]] ?? []
        let front = windows.first {
            $0[kCGWindowOwnerPID as String] as? pid_t == app.processIdentifier
                && $0[kCGWindowLayer as String] as? Int == 0
        }
        return (front?[kCGWindowNumber as String] as? CGWindowID).map(WindowID.init)
    }

    /// From Accessibility: `NSWorkspace.frontmostApplication` updates on the main run loop, which a test never runs.
    var isFrontmost: Bool {
        var focused: CFTypeRef?
        let systemWide = AXUIElementCreateSystemWide()
        guard
            AXUIElementCopyAttributeValue(systemWide, kAXFocusedApplicationAttribute as CFString, &focused) == .success,
            let focused, CFGetTypeID(focused) == AXUIElementGetTypeID()
        else { return false }
        var pid: pid_t = 0
        // swiftlint:disable:next force_cast
        AXUIElementGetPid(focused as! AXUIElement, &pid)
        return pid == app.processIdentifier
    }

    /// Every window element Accessibility lists for TextEdit, ours and others.
    func elements() -> [AXUIElement] {
        var value: CFTypeRef?
        let application = AXUIElementCreateApplication(app.processIdentifier)
        guard AXUIElementCopyAttributeValue(application, kAXWindowsAttribute as CFString, &value) == .success
        else { return [] }
        return value as? [AXUIElement] ?? []
    }

    private func element(_ number: Int) -> AXUIElement? {
        elements().first { window in
            var value: CFTypeRef?
            AXUIElementCopyAttributeValue(window, kAXTitleAttribute as CFString, &value)
            return (value as? String)?.hasPrefix(title(number)) ?? false
        }
    }

    /// A prefix, not the whole title: TextEdit shows the extension or not depending on the user's Finder settings.
    private func title(_ number: Int) -> String { "\(prefix)-\(number)" }
}

/// Polls until the condition holds, up to 5 seconds: macOS applies window changes asynchronously.
func eventually(_ condition: () async -> Bool) async -> Bool {
    for _ in 0..<50 {
        if await condition() { return true }
        try? await Task.sleep(for: .milliseconds(100))
    }
    return false
}
