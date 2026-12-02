import AppKit
import ApplicationServices
import Carbon.HIToolbox
import SwitcherCore
import Testing

@Test(.enabled(if: TextEditWindows.areOpen))
func scanListsOurTextEditWindows() async throws {
    let textEdit = try await TextEditWindows()

    let ours = await textEdit.ours()

    #expect(ours.count == 3)
    for number in 1...3 {
        let window = try await textEdit.window(number)
        #expect(window.id != nil)
        #expect(window.source == .accessibility(.standard))
    }
}

@Test(.enabled(if: TextEditWindows.areOpen))
func scanMarksMinimizedWindow() async throws {
    let textEdit = try await TextEditWindows()

    try await textEdit.setMinimized(true, 1)

    #expect(await eventually { (try? await textEdit.window(1).isMinimized) ?? false })
    #expect(try await !textEdit.window(2).isMinimized)
}

@Test(.enabled(if: TextEditWindows.areOpen))
func scanSeesHiddenApp() async throws {
    let textEdit = try await TextEditWindows()

    textEdit.app.hide()

    #expect(await eventually { await textEdit.isHidden })
    #expect(await textEdit.ours().count == 3)
}

/// A floating panel, not a document window: the Switcher must not list it as one.
@Test(.enabled(if: TextEditWindows.areOpen))
func scanSeesFontPanel() async throws {
    let textEdit = try await TextEditWindows()
    let before = Set(await textEdit.scan().compactMap(\.id))
    let elementsBefore = textEdit.elements()
    textEdit.app.activate()
    try #require(await eventually { textEdit.isFrontmost })

    try pressCommandT(in: textEdit.app)
    var fontPanel: DesktopWindow?
    _ = await eventually {
        fontPanel = await textEdit.scan().first { $0.id.map { !before.contains($0) } ?? false }
        return fontPanel != nil
    }
    defer { closeWindows(of: textEdit, except: elementsBefore) }

    let panel = try #require(fontPanel, "the Fonts panel did not open")
    #expect(panel.source == .accessibility(.other))
}

/// ⌘T opens the Fonts panel; posted to TextEdit only, so a key slipping elsewhere cannot type into another app.
private func pressCommandT(in app: NSRunningApplication) throws {
    let source = CGEventSource(stateID: .hidSystemState)
    for isDown in [true, false] {
        let event = try #require(
            CGEvent(keyboardEventSource: source, virtualKey: CGKeyCode(kVK_ANSI_T), keyDown: isDown))
        event.flags = .maskCommand
        event.postToPid(app.processIdentifier)
    }
}

private func closeWindows(of textEdit: TextEditWindows, except kept: [AXUIElement]) {
    for window in textEdit.elements() where !kept.contains(where: { CFEqual($0, window) }) {
        var button: CFTypeRef?
        guard AXUIElementCopyAttributeValue(window, kAXCloseButtonAttribute as CFString, &button) == .success,
            let button, CFGetTypeID(button) == AXUIElementGetTypeID()
        else { continue }
        // swiftlint:disable:next force_cast
        AXUIElementPerformAction(button as! AXUIElement, kAXPressAction as CFString)
    }
}
