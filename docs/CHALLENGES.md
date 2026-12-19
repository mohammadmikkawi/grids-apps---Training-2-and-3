# Practical challenges and suggested work allocation (22 hours)

| No. | Challenge | Hours | Implementation |
|---|---|---:|---|
| 01 | Async worker pool | 3 | mobile/src/core/asyncTasks.ts |
| 02 | Reusable data fetch hook | 3 | mobile/src/hooks/useFetch.ts |
| 03 | SignalR hub | 3 | backend/Program.cs |
| 04 | Real-time mobile client | 3 | mobile/src/hooks/useRealtime.ts |
| 05 | Local notification | 2 | mobile/src/labs/notifications.ts |
| 06 | Bounded retry | 2 | mobile/src/core/retry.ts |
| 07 | Persistent offline queue | 4 | mobile/src/core/outbox.ts and labs/storage.ts |
| 08 | Automated test cases | 2 | tests/core.test.mjs and mobile/live-check.mjs |

## Acceptance and personal practice
- 01: Change the worker limit and check peak concurrency. Include a rejected task; check result ordering.
- 02: Start the API, reload its status, stop it, observe the error state, restart and reload again.
- 03/04: Open two tabs with different names. Send a message and confirm the second tab receives it. Stop/restart the server during the reconnect window. If disconnected, use Reconnect. Record what happens to messages sent while offline.
- 05: Test on a physical Android/iOS device. Grant or deny permission and observe the result. Schedule a reminder and check foreground/background behavior. Do not claim remote push delivery.
- 06: The server returns 503 twice, then succeeds. Observe attempt 3. Add a case for 403 and confirm it is not retried.
- 07: Stop the server, enqueue a note, reload the app, and verify persistence. Start the server and sync. Run the live check for duplicate IDs. The server stores data in RAM, so its notes do not survive restart.
- 08: Run npm test and inspect the expected failures; add one original boundary case. Run the live check only when the server and mobile dependencies are installed.

## Review and documentation (4 hours)
Read the code, run the examples, retain your actual output/screenshots, add your own notes and commit the changes to Git. Suggested hours are a plan; record actual time rather than inventing completion.
