import SwitcherCore
import Testing

/// Reading the desktop costs a window server query: only opening the Switcher may read it.
private func unreadDesktop() -> DesktopSnapshot {
    Issue.record("the desktop was read")
    return .with(mru: [])
}

@Test(arguments: [
    SwitcherEvent.appShortcutPressed, .shiftAppShortcutPressed, .windowShortcutPressed, .keyRepeated(.defaultApp),
    .downPressed, .upPressed, .leftPressed, .rightPressed, .showDelayElapsed, .pointer(.entered(.app(1))),
    .pointer(.clickedOutside), .modifierReleased, .enterPressed, .escapePressed,
])
func whileOpenNoEventReadsTheDesktop(event: SwitcherEvent) {
    var switcher = opened(on: .with(mru: ["Mail", "Safari"]))
    switcher.handle(.showDelayElapsed, desktop: unreadDesktop())
    #expect(switcher.state.isVisible)

    switcher.handle(event, desktop: unreadDesktop())
}

@Test func whileClosedAKeyPressThatIsNoShortcutDoesNotReadTheDesktop() {
    var switcher = Switcher()

    switcher.handle(.keyPressed(Shortcut(keyCode: KeyCode.tab, modifiers: [])), desktop: unreadDesktop())

    #expect(switcher.state == .closed)
}
