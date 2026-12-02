import AppKit
import BackgroundAdapters
import SwitcherCore
import Testing

@Test(.enabled(if: TextEditWindows.areOpen))
func focuserBringsChosenWindowForward() async throws {
    let textEdit = try await TextEditWindows()
    let first = try #require(try await textEdit.window(1).id)
    let second = try #require(try await textEdit.window(2).id)
    await WindowFocuser().perform(.bringWindowToFront(first, of: textEdit.id))
    try #require(await eventually { textEdit.frontWindow == first })

    await WindowFocuser().perform(.bringWindowToFront(second, of: textEdit.id))

    #expect(await eventually { textEdit.frontWindow == second && textEdit.isFrontmost })
}

@Test(.enabled(if: TextEditWindows.areOpen))
func focuserRestoresMinimizedWindow() async throws {
    let textEdit = try await TextEditWindows()
    let window = try #require(try await textEdit.window(1).id)
    try await textEdit.setMinimized(true, 1)
    try #require(await eventually { (try? await textEdit.window(1).isMinimized) ?? false })

    await WindowFocuser().perform(.bringWindowToFront(window, of: textEdit.id, restoring: .unminimize))

    #expect(await eventually { textEdit.frontWindow == window })
    #expect(try await !textEdit.window(1).isMinimized)
}

@Test(.enabled(if: TextEditWindows.areOpen))
func focuserUnhidesHiddenApp() async throws {
    let textEdit = try await TextEditWindows()
    let window = try #require(try await textEdit.window(2).id)
    textEdit.app.hide()
    try #require(await eventually { await textEdit.isHidden })

    await WindowFocuser().perform(.bringWindowToFront(window, of: textEdit.id, restoring: .unhide))

    #expect(await eventually { await !textEdit.isHidden && textEdit.frontWindow == window })
}
