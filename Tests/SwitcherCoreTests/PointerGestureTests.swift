import SwitcherCore
import Testing

private func showing() -> PointerGesture {
    var gesture = PointerGesture()
    gesture.switcherChanged(isShowing: true)
    return gesture
}

/// One wheel notch: a step down.
private let notchDown = PointerSample.scrolled(ScrollSample(source: .wheel, deltaX: 0, deltaY: -1))

private func swipe(_ phase: ScrollSample.GesturePhase, _ deltaY: Double) -> PointerSample {
    .scrolled(ScrollSample(source: .gesture(phase), deltaX: 0, deltaY: deltaY))
}

extension PointerGesture {
    fileprivate mutating func events(for samples: [(PointerSample, over: PointerTarget?)]) -> [PointerEvent?] {
        samples.map { event(for: $0.0, over: $0.over) }
    }
}

// Tracking

@Test func nothingIsReportedBeforeTheSwitcherShows() {
    var gesture = PointerGesture()

    let events = gesture.events(for: [
        (.moved, over: .app(1)), (.buttonDown, over: .app(1)), (.buttonUp, over: .app(1)), (notchDown, over: .app(1)),
    ])

    #expect(events == [nil, nil, nil, nil])
}

@Test func aPointerAlreadyOnAnItemWhenTheSwitcherShowsEntersItAtItsFirstMove() {
    var gesture = PointerGesture()
    _ = gesture.event(for: .moved, over: .app(1))
    gesture.switcherChanged(isShowing: true)

    let event = gesture.event(for: .moved, over: .app(1))

    #expect(event == .entered(.app(1)))
}

// Hover

@Test func movingInsideAnItemEntersItOnlyOnce() {
    var gesture = showing()

    let events = gesture.events(for: [(.moved, over: .app(1)), (.moved, over: .app(1)), (.moved, over: .app(1))])

    #expect(events == [.entered(.app(1)), nil, nil])
}

@Test func movingOntoAnotherItemEntersIt() {
    var gesture = showing()

    let events = gesture.events(for: [(.moved, over: .app(1)), (.moved, over: .window(0)), (.moved, over: .app(1))])

    #expect(events == [.entered(.app(1)), .entered(.window(0)), .entered(.app(1))])
}

@Test func leavingAnItemForTheGapBetweenItemsAndComingBackEntersNothing() {
    var gesture = showing()
    _ = gesture.event(for: .moved, over: .app(1))

    let events = gesture.events(for: [(.moved, over: nil), (.moved, over: .app(1))])

    #expect(events == [nil, nil])
}

// Scroll

@Test func aScrollStepIsReportedWithTheItemUnderThePointer() {
    var gesture = showing()

    let events = gesture.events(for: [(notchDown, over: .window(2)), (notchDown, over: nil)])

    #expect(events == [.scrolled(.down, over: .window(2)), .scrolled(.down, over: nil)])
}

@Test func scrollingOverAnItemCountsAsHoveringItSoMovingInsideItAfterwardsEntersNothing() {
    var gesture = showing()
    _ = gesture.event(for: notchDown, over: .app(2))

    let event = gesture.event(for: .moved, over: .app(2))

    #expect(event == nil)
}

@Test func aScrollThatDoesNotStepDoesNotCountAsHovering() {
    var gesture = showing()
    let sideways = PointerSample.scrolled(ScrollSample(source: .wheel, deltaX: 1, deltaY: 0))
    let scrolled = gesture.event(for: sideways, over: .app(2))

    let moved = gesture.event(for: .moved, over: .app(2))

    #expect(scrolled == nil)
    #expect(moved == .entered(.app(2)))
}

// Click

@Test func aClickIsAButtonDownAndUpOverTheSameItem() {
    var gesture = showing()

    let events = gesture.events(for: [(.buttonDown, over: .app(1)), (.buttonUp, over: .app(1))])

    #expect(events == [nil, .clicked(.app(1))])
}

@Test(arguments: [PointerTarget.app(2), nil])
func releasingTheButtonAwayFromTheItemPressedClicksNothing(releasedOver: PointerTarget?) {
    var gesture = showing()
    _ = gesture.event(for: .buttonDown, over: .app(1))

    let event = gesture.event(for: .buttonUp, over: releasedOver)

    #expect(event == nil)
}

@Test func aButtonUpWithoutAButtonDownSinceTheLastOneClicksNothing() {
    var gesture = showing()
    _ = gesture.events(for: [(.buttonDown, over: .app(1)), (.buttonUp, over: .app(2))])

    let event = gesture.event(for: .buttonUp, over: .app(1))

    #expect(event == nil)
}

@Test func draggingOntoAnItemEntersItWithoutClickingIt() {
    var gesture = showing()

    let events = gesture.events(for: [
        (.buttonDown, over: .app(1)), (.moved, over: .app(2)), (.buttonUp, over: .app(2)),
    ])

    #expect(events == [nil, .entered(.app(2)), nil])
}

// Closing

@Test func hidingForgetsTheHoveredItem() {
    var gesture = showing()
    _ = gesture.event(for: .moved, over: .app(1))
    gesture.switcherChanged(isShowing: false)
    gesture.switcherChanged(isShowing: true)

    let event = gesture.event(for: .moved, over: .app(1))

    #expect(event == .entered(.app(1)))
}

@Test func hidingForgetsThePressedItem() {
    var gesture = showing()
    _ = gesture.event(for: .buttonDown, over: .app(1))
    gesture.switcherChanged(isShowing: false)
    gesture.switcherChanged(isShowing: true)

    let event = gesture.event(for: .buttonUp, over: .app(1))

    #expect(event == nil)
}

@Test func hidingForgetsTheDistanceASwipeHasTravelled() {
    let underTheThreshold = -(ScrollStepper.gestureThreshold - 1)
    var gesture = showing()
    _ = gesture.events(for: [(swipe(.began, 0), over: nil), (swipe(.changed, underTheThreshold), over: nil)])
    gesture.switcherChanged(isShowing: false)
    gesture.switcherChanged(isShowing: true)

    let event = gesture.event(for: swipe(.changed, underTheThreshold), over: nil)

    #expect(event == nil)
}

@Test func aSwitcherThatChangesWhileShowingKeepsTheGestureUnderWay() {
    var gesture = showing()
    _ = gesture.events(for: [(.moved, over: .app(1)), (.buttonDown, over: .app(1))])
    gesture.switcherChanged(isShowing: true)

    let events = gesture.events(for: [(.moved, over: .app(1)), (.buttonUp, over: .app(1))])

    #expect(events == [nil, .clicked(.app(1))])
}
