import AppKit
import SwitcherCore
import Testing

@testable import Downtab

private var lastID: Int32 = 0

/// Process and window ids only have to differ from one another.
private func uniqueID() -> Int32 {
    lastID += 1
    return lastID
}

private func window(_ title: String, isMinimized: Bool = false) -> DesktopWindow {
    DesktopWindow(
        id: WindowID(UInt32(uniqueID())), title: title, role: "AXWindow", subrole: "AXStandardWindow", spaces: [],
        isMinimized: isMinimized, isFullScreen: false, size: WindowSize(width: 800, height: 600))
}

private func app(_ name: String, windows: [DesktopWindow] = []) -> DesktopApp {
    DesktopApp(
        id: AppID(processIdentifier: uniqueID()), name: name, isRegular: true, isHidden: false, windows: windows)
}

private struct NotOpen: Error {}

/// What the Switcher displays after `events`, on apps listed most recently used first. The show delay never
/// elapses, so the Switcher and its Window list stay transparent: the tests flash nothing on screen.
private func displayedState(on apps: [DesktopApp], after events: [SwitcherEvent]) throws -> DisplayedState {
    let desktop = DesktopSnapshot(
        apps: apps, mruOrder: apps.map(\.id), currentSpaces: [], isActiveSpaceFullScreen: false,
        frontmostApp: apps.first?.id)
    var switcher = Switcher()
    for event in events {
        switcher.handle(event, desktop: desktop)
    }
    guard case .open(let displayed) = switcher.state else { throw NotOpen() }
    return displayed
}

extension SwitcherPanel {
    fileprivate func show(_ displayed: DisplayedState) {
        _ = show(displayed, on: nil, icon: { _ in nil })
    }
}

/// What a window tells Accessibility about one of its lists, each item by its label.
private struct AccessibleList {
    let items: [String]
    /// The items whose own `AXSelected` is true.
    let itemsMarkedSelected: [String]
    /// The list's `AXSelectedChildren`.
    let selectedChildren: [String]
}

/// Read as an Accessibility client does: from the window down, never through the view hierarchy.
private func accessibleList(_ label: String, of window: NSWindow) throws -> AccessibleList {
    let list = try #require(
        elements(window.accessibilityChildren()).first {
            $0.accessibilityRole() == .list && $0.accessibilityLabel() == label
        })
    let items = elements(list.accessibilityChildren())
    return AccessibleList(
        items: items.map(\.label),
        itemsMarkedSelected: items.filter { $0.isAccessibilitySelected() }.map(\.label),
        selectedChildren: elements(list.accessibilitySelectedChildren()).map(\.label))
}

private func elements(_ children: [Any]?) -> [any NSAccessibilityProtocol] {
    (children ?? []).compactMap { $0 as? any NSAccessibilityProtocol }
}

extension NSAccessibilityProtocol {
    fileprivate var label: String { accessibilityLabel() ?? "(no label)" }
}

@Test func theAppRowListsTheAppsInOrderWithTheSelectedOneSelected() throws {
    let displayed = try displayedState(
        on: [app("Notes"), app("Safari"), app("TextEdit")],
        after: [.keyPressed(.defaultApp), .keyPressed(.defaultApp)])
    let switcherPanel = SwitcherPanel()
    defer { switcherPanel.hide() }

    switcherPanel.show(displayed)

    let appRow = try accessibleList("App row", of: switcherPanel)
    #expect(appRow.items == ["Notes", "Safari", "TextEdit"])
    #expect(appRow.itemsMarkedSelected == ["TextEdit"])
    #expect(appRow.selectedChildren == ["TextEdit"])
}

@Test func atWindowLevelTheWindowListListsTheSelectedAppsWindowsWithTheSelectedOneSelected() throws {
    let safari = app("Safari", windows: [window("Inbox"), window("Docs"), window("Archive", isMinimized: true)])
    let displayed = try displayedState(
        on: [app("Notes"), safari], after: [.keyPressed(.defaultApp), .downPressed, .downPressed])
    let switcherPanel = SwitcherPanel()
    defer { switcherPanel.hide() }

    switcherPanel.show(displayed)

    let windowList = try accessibleList("Window list", of: try #require(switcherPanel.childWindows?.first))
    #expect(windowList.items == ["Inbox", "Docs", "Archive, Minimized"])
    #expect(windowList.itemsMarkedSelected == ["Docs"])
    #expect(windowList.selectedChildren == ["Docs"])
}

@Test func atWindowLevelTheAppRowKeepsTheAppOfTheWindowListSelected() throws {
    let safari = app("Safari", windows: [window("Inbox"), window("Docs")])
    let displayed = try displayedState(on: [app("Notes"), safari], after: [.keyPressed(.defaultApp), .downPressed])
    let switcherPanel = SwitcherPanel()
    defer { switcherPanel.hide() }

    switcherPanel.show(displayed)

    let appRow = try accessibleList("App row", of: switcherPanel)
    #expect(appRow.itemsMarkedSelected == ["Safari"])
    #expect(appRow.selectedChildren == ["Safari"])
}

@Test func backAtAppLevelTheSwitcherExposesNoWindowList() throws {
    let apps = [app("Notes"), app("Safari", windows: [window("Inbox"), window("Docs")])]
    let atWindowLevel = try displayedState(on: apps, after: [.keyPressed(.defaultApp), .downPressed])
    let backAtAppLevel = try displayedState(on: apps, after: [.keyPressed(.defaultApp), .downPressed, .upPressed])
    let switcherPanel = SwitcherPanel()
    defer { switcherPanel.hide() }
    switcherPanel.show(atWindowLevel)

    switcherPanel.show(backAtAppLevel)

    #expect(switcherPanel.childWindows ?? [] == [])
}
