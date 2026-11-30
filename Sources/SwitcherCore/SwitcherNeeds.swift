/// What the app must keep running for the current state: the controller starts what appears and stops what goes.
public struct SwitcherNeeds: Equatable, Sendable {
    /// Esc and shortcut-key repeats go to the Switcher, never to the Frontmost app: from opening, even while hidden.
    public var capturesKeys: Bool
    /// Hover, click and scroll count only once the Switcher shows.
    public var tracksPointer: Bool
    /// How long to wait before sending `.showDelayElapsed`; nil once shown or closed.
    public var showDelay: Duration?
    /// The Modifier to poll for a release the tap may miss; nil while closed.
    public var releaseFallback: Set<ShortcutModifier>?

    public init(
        capturesKeys: Bool = false, tracksPointer: Bool = false, showDelay: Duration? = nil,
        releaseFallback: Set<ShortcutModifier>? = nil
    ) {
        self.capturesKeys = capturesKeys
        self.tracksPointer = tracksPointer
        self.showDelay = showDelay
        self.releaseFallback = releaseFallback
    }
}

extension SwitcherState {
    public var needs: SwitcherNeeds {
        guard case .open(let displayed) = self else { return SwitcherNeeds() }
        return SwitcherNeeds(
            capturesKeys: true,
            tracksPointer: displayed.isVisible,
            showDelay: displayed.isVisible ? nil : Switcher.showDelay,
            releaseFallback: displayed.modifier
        )
    }
}
