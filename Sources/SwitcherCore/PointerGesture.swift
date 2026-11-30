/// One mouse or trackpad event on the Switcher, stripped of AppKit.
public enum PointerSample: Equatable, Sendable {
    /// The pointer moved, with or without the button held.
    case moved
    case buttonDown
    case buttonUp
    case scrolled(ScrollSample)
}

/// Turns the pointer's raw events into the pointer events the Switcher acts on, each with the item under the
/// pointer when it happened.
public struct PointerGesture: Sendable {
    /// Nil until the Switcher shows: a pointer already on a tile when it appears selects that tile at its first move.
    private var tracking: Tracking?

    public init() {}

    /// Call whenever the Switcher changes. Hiding forgets the gesture under way: the next show starts afresh.
    public mutating func switcherChanged(isShowing: Bool) {
        if !isShowing {
            tracking = nil
        } else if tracking == nil {
            tracking = Tracking()
        }
    }

    /// `target` is the item under the pointer, nil between items. Returns nil when the sample means nothing to
    /// the Switcher.
    public mutating func event(for sample: PointerSample, over target: PointerTarget?) -> PointerEvent? {
        tracking?.event(for: sample, over: target)
    }
}

private struct Tracking: Sendable {
    /// The last item the pointer was on: only moving onto another one changes the selection, so neither a still
    /// pointer nor jitter inside an item overrides a selection made with the keyboard.
    private var hovered: PointerTarget?
    /// The item under a button down: a click acts on button up over the same item.
    private var pressed: PointerTarget?
    private var scrollStepper = ScrollStepper()

    mutating func event(for sample: PointerSample, over target: PointerTarget?) -> PointerEvent? {
        switch sample {
        case .moved:
            guard let target, target != hovered else { return nil }
            hovered = target
            return .entered(target)
        case .buttonDown:
            pressed = target
            return nil
        case .buttonUp:
            defer { pressed = nil }
            guard let target, target == pressed else { return nil }
            return .clicked(target)
        case .scrolled(let scroll):
            guard let direction = scrollStepper.step(for: scroll) else { return nil }
            // Scrolling over an item selects it like hovering: moving inside it afterwards changes nothing.
            if let target { hovered = target }
            return .scrolled(direction, over: target)
        }
    }
}
