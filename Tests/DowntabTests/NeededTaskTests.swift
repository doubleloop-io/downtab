import Testing

@testable import Downtab

private enum RunEvent: Hashable {
    case started(String)
    case cancelled(String)
    case completed(String)
}

/// A run that lasts until cancelled, reporting how it started and ended. Left alone it completes on its own, so a
/// missing cancellation fails the test instead of hanging it.
private func recordingRun(into log: AsyncStream<RunEvent>.Continuation) -> @MainActor (String) async -> Void {
    { need in
        log.yield(.started(need))
        let wasCancelled = (try? await Task.sleep(for: .seconds(2))) == nil
        log.yield(wasCancelled ? .cancelled(need) : .completed(need))
    }
}

@Test func aNilNeedCancelsTheRunningTask() async {
    let (events, log) = AsyncStream.makeStream(of: RunEvent.self)
    var recorded = events.makeAsyncIterator()
    let task = NeededTask<String>()
    task.update("first", run: recordingRun(into: log))
    let started = await recorded.next()

    task.update(nil, run: recordingRun(into: log))

    #expect(started == .started("first"))
    #expect(await recorded.next() == .cancelled("first"))
}

@Test func aChangedNeedCancelsTheRunningTaskAndStartsAnother() async {
    let (events, log) = AsyncStream.makeStream(of: RunEvent.self)
    var recorded = events.makeAsyncIterator()
    let task = NeededTask<String>()
    task.update("first", run: recordingRun(into: log))
    _ = await recorded.next()

    task.update("second", run: recordingRun(into: log))

    let afterTheChange: Set = [await recorded.next(), await recorded.next()]
    #expect(afterTheChange == [.cancelled("first"), .started("second")])
}

@Test func theSameNeedDoesNotRestartTheRunningTask() async {
    let (events, log) = AsyncStream.makeStream(of: RunEvent.self)
    var recorded = events.makeAsyncIterator()
    let task = NeededTask<String>()
    task.update("first", run: recordingRun(into: log))
    _ = await recorded.next()

    task.update("first", run: recordingRun(into: log))
    // Tasks start in creation order: a restart would report before the task of this next need starts.
    task.update("second", run: recordingRun(into: log))

    let untilTheNextNeed: Set = [await recorded.next(), await recorded.next()]
    #expect(untilTheNextNeed == [.cancelled("first"), .started("second")])
}
