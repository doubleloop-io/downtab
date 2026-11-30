import SwitcherCore
import Testing

@Test(arguments: [
    (KeyCode.escape, SwitcherEvent.escapePressed),
    (KeyCode.return, .enterPressed),
    (KeyCode.keypadEnter, .enterPressed),
    (KeyCode.downArrow, .downPressed),
    (KeyCode.upArrow, .upPressed),
    (KeyCode.leftArrow, .leftPressed),
    (KeyCode.rightArrow, .rightPressed),
])
func aKeyTheSwitcherNamesIsItsOwnEventWhateverTheModifiersHeld(keyCode: Int, event: SwitcherEvent) {
    #expect(SwitcherEvent.keyDown(keyCode: keyCode, modifiers: []) == event)
    #expect(SwitcherEvent.keyDown(keyCode: keyCode, modifiers: [.option, .shift]) == event)
}

@Test(arguments: [Set<ShortcutModifier>([.option]), [.option, .shift]])
func anyOtherKeyIsAPressWithTheModifiersHeld(modifiers: Set<ShortcutModifier>) {
    let event = SwitcherEvent.keyDown(keyCode: KeyCode.tab, modifiers: modifiers)

    #expect(event == .keyPressed(Shortcut(keyCode: KeyCode.tab, modifiers: modifiers)))
}

@Test func theCombinationsAreEachShortcutFollowedByItsReverseWithShift() {
    let app = Shortcut(keyCode: KeyCode.tab, modifiers: [.command])
    let window = Shortcut(keyCode: KeyCode.grave, modifiers: [.control])

    let combinations = Shortcuts(app: app, window: window).combinations

    #expect(combinations == [app, app.withShift, window, window.withShift])
}
