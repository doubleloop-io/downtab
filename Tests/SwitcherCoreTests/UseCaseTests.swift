import SwitcherCore
import Testing

// The Switcher's main use cases, end to end in the core. A behavior change starts with a failing scenario here.

@Test func tabbingSwitchesToTheAppThatManyTabsAway() {
    let desktop = DesktopSnapshot.with(mru: ["Notes", "Safari", "TextEdit", "Mail"])

    let twoTabsAway = Scenario(on: desktop).appShortcut().tab()
    let threeTabsAway = twoTabsAway.tab()

    #expect(twoTabsAway.selected == "TextEdit")
    #expect(twoTabsAway.release().effect == .activateApp(desktop.app(named: "TextEdit")))
    #expect(threeTabsAway.selected == "Mail")
    #expect(threeTabsAway.release().effect == .activateApp(desktop.app(named: "Mail")))
}

@Test func holdingTheModifierShowsTheAppRowWithTheSelectionMadeSoFar() {
    let desktop = DesktopSnapshot.with(mru: ["Notes", "Safari", "TextEdit"])

    let hidden = Scenario(on: desktop).appShortcut().tab()
    let shown = hidden.showDelayElapses()

    #expect(!hidden.isVisible)
    #expect(hidden.needs.showDelay == Switcher.showDelay)
    #expect(shown.isVisible)
    #expect(shown.appRow == ["Notes", "Safari", "TextEdit"])
    #expect(shown.selected == "TextEdit")
    #expect(shown.needs == SwitcherNeeds(capturesKeys: true, tracksPointer: true, releaseFallback: [.option]))
}

@Test func shiftTabWalksTheAppRowBackwards() {
    let desktop = DesktopSnapshot.with(mru: ["Notes", "Safari", "TextEdit"])

    let back = Scenario(on: desktop).appShortcut().tab().shiftTab()

    #expect(back.selected == "Safari")
    #expect(back.release().effect == .activateApp(desktop.app(named: "Safari")))
}

@Test func aQuickPressSwitchesBetweenTheTwoMostRecentAppsWithoutEverShowingTheSwitcher() {
    let notes = DesktopApp.regular("Notes")
    let safari = DesktopApp.regular("Safari")
    let textEdit = DesktopApp.regular("TextEdit")

    let there = Scenario(on: .with(apps: [notes, safari, textEdit])).appShortcut()
    let backAgain = Scenario(on: .with(apps: [safari, notes, textEdit])).appShortcut()

    #expect(!there.isVisible)
    #expect(there.release().effect == .activateApp(safari.id))
    #expect(!backAgain.isVisible)
    #expect(backAgain.release().effect == .activateApp(notes.id))
    #expect(backAgain.release().needs == SwitcherNeeds())
}

@Test func confirmingAtWindowLevelBringsForwardOnlyThatWindowOfAMultiWindowApp() throws {
    let two = DesktopWindow.window("two")
    let textEdit = DesktopApp.regular("TextEdit", windows: [.window("one"), two, .window("three")])
    let desktop = DesktopSnapshot.with(apps: [.regular("Notes"), textEdit, .regular("Safari")])

    let onTheWindow = Scenario(on: desktop).appShortcut().showDelayElapses().down().down()
    let confirmed = onTheWindow.release()

    #expect(onTheWindow.windowList == ["one", "two", "three"])
    #expect(onTheWindow.selectedWindow == "two")
    #expect(confirmed.effect == .bringWindowToFront(try #require(two.id), of: textEdit.id))
    #expect(!confirmed.isOpen)
}

@Test func aQuickPressOfTheWindowShortcutBringsForwardTheWindowBehindOfTheFrontmostApp() throws {
    let behind = DesktopWindow.window("two")
    let textEdit = DesktopApp.regular("TextEdit", windows: [.window("one"), behind])
    let desktop = DesktopSnapshot.with(apps: [textEdit, .regular("Safari")])

    let pressed = Scenario(on: desktop).windowShortcut()

    #expect(!pressed.isVisible)
    #expect(pressed.selectedWindow == "two")
    #expect(pressed.release().effect == .bringWindowToFront(try #require(behind.id), of: textEdit.id))
}

@Test func movingToAnotherAppWhileAWindowListIsOpenKeepsAWindowListOpen() {
    let desktop = DesktopSnapshot.with(apps: [
        .regular("Notes"),
        .regular("TextEdit", windows: [.window("T1"), .window("T2")]),
        .regular("Safari", windows: [.window("S1"), .window("S2")]),
    ])

    let onTextEdit = Scenario(on: desktop).appShortcut().showDelayElapses().down()
    let onSafari = onTextEdit.tab()

    #expect(onTextEdit.windowList == ["T1", "T2"])
    #expect(onSafari.selected == "Safari")
    #expect(onSafari.windowList == ["S1", "S2"])
    #expect(onSafari.selectedWindow == "S1")
}

@Test func theArrowsMoveAcrossAppsAndWindows() {
    let desktop = DesktopSnapshot.with(apps: [
        .regular("Notes"),
        .regular("TextEdit", windows: [.window("T1"), .window("T2")]),
        .regular("Safari"),
    ])
    let opened = Scenario(on: desktop).appShortcut().showDelayElapses()

    let onSafari = opened.right()
    let backOnTextEdit = onSafari.left()
    let onTheSecondWindow = backOnTextEdit.down().down()
    let backAtAppLevel = onTheSecondWindow.up().up()

    #expect(onSafari.selected == "Safari")
    #expect(backOnTextEdit.selected == "TextEdit")
    #expect(onTheSecondWindow.level == .window(1))
    #expect(onTheSecondWindow.selectedWindow == "T2")
    #expect(backAtAppLevel.level == .app)
    #expect(backAtAppLevel.selected == "TextEdit")
}

@Test func enterConfirmsTheSelectionWhileTheModifierIsStillHeld() {
    let desktop = DesktopSnapshot.with(mru: ["Notes", "Safari", "TextEdit"])

    let confirmed = Scenario(on: desktop).appShortcut().showDelayElapses().right().enter()

    #expect(confirmed.effect == .activateApp(desktop.app(named: "TextEdit")))
    #expect(!confirmed.isOpen)
}

@Test func escClosesTheSwitcherAndLeavesTheFocusUnchanged() {
    let desktop = DesktopSnapshot.with(mru: ["Notes", "Safari", "TextEdit"])

    let cancelled = Scenario(on: desktop).appShortcut().showDelayElapses().tab().esc()

    #expect(cancelled.effect == .noChange)
    #expect(!cancelled.isOpen)
    #expect(cancelled.needs == SwitcherNeeds())
    #expect(cancelled.release().effect == nil)
}
