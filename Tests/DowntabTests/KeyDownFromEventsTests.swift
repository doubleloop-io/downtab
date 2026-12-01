import AppKit
import Carbon
import SwitcherCore
import Testing

@testable import Downtab

private func keyDownEvent(keyCode: Int, holding modifiers: NSEvent.ModifierFlags = []) throws -> NSEvent {
    try #require(
        NSEvent.keyEvent(
            with: .keyDown, location: .zero, modifierFlags: modifiers, timestamp: 0, windowNumber: 0, context: nil,
            characters: "", charactersIgnoringModifiers: "", isARepeat: false, keyCode: UInt16(keyCode)))
}

@Test(arguments: [
    (kVK_Escape, SwitcherEvent.escapePressed),
    (kVK_Return, .enterPressed),
    (kVK_ANSI_KeypadEnter, .enterPressed),
    (kVK_LeftArrow, .leftPressed),
    (kVK_RightArrow, .rightPressed),
    (kVK_DownArrow, .downPressed),
    (kVK_UpArrow, .upPressed),
])
func aKeyTheSwitcherNamesPressedWithTheModifierHeldIsItsOwnEvent(keyCode: Int, event: SwitcherEvent) throws {
    let pressed = try keyDownEvent(keyCode: keyCode, holding: [.option])

    #expect(SwitcherEvent.keyDown(pressed) == event)
}

@Test func aShortcutKeyIsAPressWithTheModifierHeld() throws {
    let pressed = try keyDownEvent(keyCode: kVK_Tab, holding: [.option])

    #expect(SwitcherEvent.keyDown(pressed) == .keyPressed(Shortcut(keyCode: kVK_Tab, modifiers: [.option])))
}

@Test func aShortcutKeyWithShiftIsAPressWithBothModifiersHeld() throws {
    let pressed = try keyDownEvent(keyCode: kVK_ANSI_Grave, holding: [.option, .shift])

    #expect(
        SwitcherEvent.keyDown(pressed) == .keyPressed(Shortcut(keyCode: kVK_ANSI_Grave, modifiers: [.option, .shift])))
}

@Test(arguments: [
    (NSEvent.ModifierFlags.control, ShortcutModifier.control),
    (.option, .option),
    (.shift, .shift),
    (.command, .command),
])
func eachModifierHeldWithAKeyIsReadFromItsOwnFlag(flag: NSEvent.ModifierFlags, modifier: ShortcutModifier) throws {
    // Caps Lock and the arrows' own flags come with real key presses and are no shortcut modifier.
    let pressed = try keyDownEvent(keyCode: kVK_Tab, holding: [flag, .capsLock, .numericPad, .function])

    #expect(SwitcherEvent.keyDown(pressed) == .keyPressed(Shortcut(keyCode: kVK_Tab, modifiers: [modifier])))
}
