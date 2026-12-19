# Week 11 — theory and practical study notes

## 1. Async programming (4h theory)
Promises represent future results. Promise.all rejects if any supplied promise rejects; a controlled worker pool can capture each result independently. Limiting concurrent requests avoids flooding a backend. Study async/await, error handling and the difference between sequential and concurrent execution.

## 2. React hooks (2h theory)
Extract reusable stateful logic into a custom hook. A data-fetching hook owns loading/data/error state and cancels its request when the URL changes or the component unmounts. The effect cleanup and active flag avoid stale updates.

## 3. Real-time communication (4h theory)
REST handles discrete request/response interactions. WebSocket permits ongoing bidirectional messaging. SignalR provides hubs, event subscriptions and reconnect handling on compatible transports. A disconnected client may miss events; automatic reconnect does not itself replay missed messages. Study connection lifecycle and cleanup.

## 4. Notifications (2h theory)
Local notifications are scheduled on the device. Remote push requires a push service and device registration, and permissions/platform behavior vary. This lab implements a local notification only; remote push architecture is a study topic, not a delivered remote-push implementation.

## 5. Network resilience and synchronization (4h theory)
Retry transient failures with bounded exponential delays, not permanent errors. An offline outbox persists an operation before sending it; remove it only after acknowledgement and a successful local checkpoint. Stable operation IDs support idempotent replay. The server's in-memory deduplication only lasts until restart; real production use requires durable storage, access control and a conflict strategy.

## References
- TypeScript: https://www.typescriptlang.org/docs/
- React: https://react.dev/learn/reusing-logic-with-custom-hooks
- Microsoft SignalR JS client (.NET 8): https://learn.microsoft.com/en-us/aspnet/core/signalr/javascript-client?view=aspnetcore-8.0
- Expo Notifications: https://docs.expo.dev/versions/v54.0.0/sdk/notifications/
- AsyncStorage: https://react-native-async-storage.github.io/async-storage/docs/usage/
