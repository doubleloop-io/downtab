import Carbon
import SwitcherCore
import Testing

// The core cannot import Carbon, so it names the virtual key codes itself: this is what keeps them the system's.
@Test func theCoreNamesKeysByTheirSystemVirtualKeyCodes() {
    #expect(KeyCode.tab == kVK_Tab)
    #expect(KeyCode.space == kVK_Space)
    #expect(KeyCode.grave == kVK_ANSI_Grave)
    #expect(KeyCode.return == kVK_Return)
    #expect(KeyCode.escape == kVK_Escape)
    #expect(KeyCode.keypadEnter == kVK_ANSI_KeypadEnter)
    #expect(KeyCode.leftArrow == kVK_LeftArrow)
    #expect(KeyCode.rightArrow == kVK_RightArrow)
    #expect(KeyCode.downArrow == kVK_DownArrow)
    #expect(KeyCode.upArrow == kVK_UpArrow)
}
