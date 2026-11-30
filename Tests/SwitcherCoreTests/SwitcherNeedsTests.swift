import SwitcherCore
import Testing

@Test func openingCapturesKeysAndNeedsTheShowDelayWithoutTrackingThePointer() {
    let desktop = DesktopSnapshot.with(mru: ["Notes", "Safari"])

    let switcher = opened(on: desktop)

    #expect(switcher.state.needs.capturesKeys)
    #expect(switcher.state.needs.showDelay == Switcher.showDelay)
    #expect(!switcher.state.needs.tracksPointer)
}

@Test func theShowDelayElapsingDropsItsNeedAndStartsTrackingThePointer() {
    let desktop = DesktopSnapshot.with(mru: ["Notes", "Safari"])
    var switcher = opened(on: desktop)

    switcher.handle(.showDelayElapsed, desktop: desktop)

    #expect(switcher.state.needs.showDelay == nil)
    #expect(switcher.state.needs.tracksPointer)
    #expect(switcher.state.needs.capturesKeys)
}

@Test func aQuickPressLeavesNothingRunning() {
    let desktop = DesktopSnapshot.with(mru: ["Notes", "Safari"])
    var switcher = opened(on: desktop)

    switcher.handle(.modifierReleased, desktop: desktop)

    #expect(switcher.state.needs == SwitcherNeeds())
}

@Test func openingNeedsTheReleaseFallbackForTheModifierOfTheOpeningShortcut() {
    let desktop = DesktopSnapshot.with(mru: ["Notes", "Safari"])
    let app = Shortcut(keyCode: KeyCode.tab, modifiers: [.control, .option])
    var switcher = Switcher(shortcuts: Shortcuts(app: app, window: .defaultWindow))

    switcher.handle(.keyPressed(app), desktop: desktop)

    #expect(switcher.state.needs.releaseFallback == [.control, .option])
}

@Test func movingTheSelectionWhileHiddenLeavesTheNeedsUnchangedSoTheShowDelayIsNotRestarted() {
    let desktop = DesktopSnapshot.with(mru: ["Notes", "Safari", "TextEdit"])
    var switcher = opened(on: desktop)
    let needsAtOpening = switcher.state.needs

    switcher.handle(.appShortcutPressed, desktop: desktop)

    #expect(switcher.state.selectedName == "TextEdit")
    #expect(switcher.state.needs == needsAtOpening)
}

@Test func escapeLeavesNothingRunning() {
    let desktop = DesktopSnapshot.with(mru: ["Notes", "Safari"])
    var switcher = opened(on: desktop)
    switcher.handle(.showDelayElapsed, desktop: desktop)

    switcher.handle(.escapePressed, desktop: desktop)

    #expect(switcher.state.needs == SwitcherNeeds())
}

@Test func aClickOutsideLeavesNothingRunning() {
    let desktop = DesktopSnapshot.with(mru: ["Notes", "Safari"])
    var switcher = opened(on: desktop)
    switcher.handle(.showDelayElapsed, desktop: desktop)

    switcher.handle(.pointer(.clickedOutside), desktop: desktop)

    #expect(switcher.state.needs == SwitcherNeeds())
}
