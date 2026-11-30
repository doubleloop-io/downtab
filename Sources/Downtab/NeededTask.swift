/// One background task kept running while its need lasts: restarted only when the need changes.
final class NeededTask<Need: Equatable> {
    private var need: Need?
    private var task: Task<Void, Never>?

    /// A need already met keeps its task even once that task ended: one run per need.
    func update(_ newNeed: Need?, run: @escaping @MainActor (Need) async -> Void) {
        guard newNeed != need else { return }
        task?.cancel()
        need = newNeed
        task = newNeed.map { need in Task { await run(need) } }
    }
}
