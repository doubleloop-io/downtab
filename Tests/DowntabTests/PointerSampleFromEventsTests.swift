import AppKit
import SwitcherCore
import Testing

@testable import Downtab

private func mouseEvent(_ type: NSEvent.EventType) throws -> NSEvent {
    try #require(
        NSEvent.mouseEvent(
            with: type, location: .zero, modifierFlags: [], timestamp: 0, windowNumber: 0, context: nil,
            eventNumber: 0, clickCount: 1, pressure: 1))
}

/// A scroll event as the window server delivers it. `.line` units are a mouse wheel's notches, `.pixel` the precise
/// deltas of a trackpad; the deltas are positive up and to the left.
private func scrollEvent(
    units: CGScrollEventUnit, deltaY: Int32, deltaX: Int32 = 0, phase: CGScrollPhase? = nil,
    momentumPhase: CGMomentumScrollPhase? = nil, atSeconds seconds: UInt64 = 0
) throws -> NSEvent {
    let event = try #require(
        CGEvent(scrollWheelEvent2Source: nil, units: units, wheelCount: 2, wheel1: deltaY, wheel2: deltaX, wheel3: 0))
    if let phase {
        event.setIntegerValueField(.scrollWheelEventScrollPhase, value: Int64(phase.rawValue))
    }
    if let momentumPhase {
        event.setIntegerValueField(.scrollWheelEventMomentumPhase, value: Int64(momentumPhase.rawValue))
    }
    event.timestamp = seconds * NSEC_PER_SEC
    return try #require(NSEvent(cgEvent: event))
}

@Test(arguments: [
    (NSEvent.EventType.mouseMoved, PointerSample.moved),
    (.leftMouseDragged, .moved),
    (.leftMouseDown, .buttonDown),
    (.leftMouseUp, .buttonUp),
])
func aMoveOrALeftButtonEventIsItsPointerSample(type: NSEvent.EventType, sample: PointerSample) throws {
    #expect(PointerSample(try mouseEvent(type)) == sample)
}

@Test(arguments: [NSEvent.EventType.rightMouseDown, .rightMouseUp, .otherMouseDown, .otherMouseUp])
func anyOtherButtonMeansNothingToTheSwitcher(type: NSEvent.EventType) throws {
    #expect(PointerSample(try mouseEvent(type)) == nil)
}

@Test func aMouseWheelNotchIsAWheelScrollWithItsDeltas() throws {
    let notch = try scrollEvent(units: .line, deltaY: -1)

    #expect(PointerSample(notch) == .scrolled(ScrollSample(source: .wheel, deltaX: 0, deltaY: -1)))
}

@Test(arguments: [
    (CGScrollPhase.mayBegin, ScrollSample.GesturePhase.began),
    (.began, .began),
    (.changed, .changed),
    (.ended, .ended),
    (.cancelled, .ended),
])
func aTrackpadScrollIsAGestureInItsPhase(phase: CGScrollPhase, gesturePhase: ScrollSample.GesturePhase) throws {
    let scroll = try scrollEvent(units: .pixel, deltaY: -7, deltaX: 2, phase: phase)

    #expect(PointerSample(scroll) == .scrolled(ScrollSample(source: .gesture(gesturePhase), deltaX: 2, deltaY: -7)))
}

@Test func theScrollAfterTheFingersLiftIsMomentum() throws {
    let scroll = try scrollEvent(units: .pixel, deltaY: -7, momentumPhase: .continuous)

    #expect(PointerSample(scroll) == .scrolled(ScrollSample(source: .momentum, deltaX: 0, deltaY: -7)))
}

@Test func aPreciseScrollWithoutPhasesIsUnphasedAtItsTime() throws {
    let scroll = try scrollEvent(units: .pixel, deltaY: 4, atSeconds: 5)

    #expect(PointerSample(scroll) == .scrolled(ScrollSample(source: .unphased(at: 5), deltaX: 0, deltaY: 4)))
}
