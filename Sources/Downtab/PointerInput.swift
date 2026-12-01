import AppKit
import BackgroundAdapters
import SwitcherCore

/// Turns the mouse and the trackpad on the Switcher into Switcher events, and takes the clicks outside it.
/// The panels hand it their pointer events, each with the item under the pointer; mouse moves it follows itself.
final class PointerInput {
    private let onEvent: (SwitcherEvent) -> Void
    private let outsideClicks = OutsideClickTap()
    private weak var panel: PointerPanel?
    private var moveMonitors: [Any] = []
    private var gesture = PointerGesture()

    init(onEvent: @escaping (SwitcherEvent) -> Void) {
        self.onEvent = onEvent
    }

    /// `panel` and its child panels hand their pointer events here, and mouse moves are hit-tested on them.
    func attach(to panel: PointerPanel) {
        self.panel = panel
        panel.attach(self)
    }

    /// Clicks outside are taken only once the Accessibility permission is granted; calling again is harmless.
    func startEventTaps() {
        outsideClicks.start { [weak self] in self?.onEvent(.pointer(.clickedOutside)) }
    }

    /// Call whenever the Switcher changes. `frames` are the AppKit frames of the Switcher and its Window list
    /// while they show; nil while closed or before the show delay.
    func switcherChanged(frames: [NSRect]?) {
        gesture.switcherChanged(isShowing: frames != nil)
        guard let frames else {
            stopFollowingMoves()
            outsideClicks.setCapturing(outside: nil)
            return
        }
        followMoves()
        outsideClicks.setCapturing(outside: Self.windowServerFrames(frames))
    }

    static func isPointerEvent(_ event: NSEvent) -> Bool {
        switch event.type {
        case .mouseMoved, .mouseEntered, .mouseExited, .scrollWheel, .leftMouseDown, .leftMouseUp, .leftMouseDragged,
            .rightMouseDown, .rightMouseUp, .rightMouseDragged, .otherMouseDown, .otherMouseUp, .otherMouseDragged:
            true
        default:
            false
        }
    }

    /// `target` is the item under the pointer when the event happened, nil between items.
    func receive(_ event: NSEvent, over target: PointerTarget?) {
        guard let sample = PointerSample(event), let pointerEvent = gesture.event(for: sample, over: target) else {
            return
        }
        onEvent(.pointer(pointerEvent))
    }

    /// Downtab is never the active app, so its panels get no mouse moved events, not even through a tracking area:
    /// they go to the Frontmost app, where only a global monitor sees them.
    private func followMoves() {
        guard moveMonitors.isEmpty else { return }
        let global = NSEvent.addGlobalMonitorForEvents(matching: .mouseMoved) { [weak self] event in
            self?.pointerMoved(event)
        }
        let local = NSEvent.addLocalMonitorForEvents(matching: .mouseMoved) { [weak self] event in
            self?.pointerMoved(event)
            return event
        }
        moveMonitors = [global, local].compactMap { $0 }
    }

    private func stopFollowingMoves() {
        moveMonitors.forEach(NSEvent.removeMonitor)
        moveMonitors = []
    }

    private func pointerMoved(_ event: NSEvent) {
        receive(event, over: panel?.pointerTarget(atScreen: NSEvent.mouseLocation))
    }

    /// The event tap sees window-server coordinates.
    private static func windowServerFrames(_ frames: [NSRect]) -> [ScreenRect] {
        // AppKit lists the menu bar display first.
        guard let menuBarDisplay = NSScreen.screens.first.map({ ScreenRect($0.frame) }) else { return [] }
        return frames.map { ScreenRect($0).flipped(around: menuBarDisplay) }
    }
}

extension PointerSample {
    /// Nil for an event that means nothing to the Switcher, such as a right click.
    init?(_ event: NSEvent) {
        switch event.type {
        case .mouseMoved, .leftMouseDragged: self = .moved
        case .leftMouseDown: self = .buttonDown
        case .leftMouseUp: self = .buttonUp
        case .scrollWheel: self = .scrolled(ScrollSample(event))
        default: return nil
        }
    }
}

extension ScrollSample {
    fileprivate init(_ event: NSEvent) {
        self.init(source: Self.source(of: event), deltaX: event.scrollingDeltaX, deltaY: event.scrollingDeltaY)
    }

    private static func source(of event: NSEvent) -> Source {
        if !event.momentumPhase.isEmpty { return .momentum }
        if !event.hasPreciseScrollingDeltas { return .wheel }
        let phase = event.phase
        if phase.contains(.began) || phase.contains(.mayBegin) { return .gesture(.began) }
        if phase.contains(.ended) || phase.contains(.cancelled) { return .gesture(.ended) }
        if phase.isEmpty { return .unphased(at: event.timestamp) }
        return .gesture(.changed)
    }
}
