# Security Spec — Blue Line NHL Card Collector

## Data Invariants
1. A `UserProfile` at `/users/{userId}` can only be read, created, or updated by `request.auth.uid == userId`, and never deleted by client SDKs.
2. A `CollectedCard` at `/users/{userId}/cards/{cardId}` can only be modified by its owner, EXCEPT during an atomic trade completion batch on `/trades/{tradeId}` (`status` transitioning `'open' -> 'completed'`), which transfers the listed card out of the creator's binder and delivers the exact `receivedCard` snapshot into the creator's binder.
3. A `WalletTransaction` at `/users/{userId}/transactions/{txId}` is strictly append-only (immutable after creation; `update` and `delete` always denied).
4. PII (`email`, `recipient`, `savedMethods`) is isolated inside owner-only `/users/{userId}` paths with zero blanket `isSignedIn()` reads.
5. `/leaderboard/{userId}` stores only non-PII collector standings (`displayName` and pick totals), readable by signed-in users and writable only by `request.auth.uid == userId`.
6. `/trades/{tradeId}` can be created only by the offering user (`creatorId == request.auth.uid`), cancelled only by `creatorId`, and completed only once (`'open' -> 'completed'`) by a different signed-in user (`acceptedByUid == request.auth.uid`).
7. `createdAt` and `uid`/`ownerId` are immutable after document creation, and all timestamps must equal `request.time`.

## Adversarial Test Cases ("Dirty Dozen" Payloads)
1. Unauthenticated read/write to `/users/u1`, `/leaderboard`, or `/trades` -> `PERMISSION_DENIED`.
2. Cross-user read of `/users/u2` (PII email leak) while signed in as `u1` -> `PERMISSION_DENIED`.
3. Cross-user write to `/users/u2/cards/c1` without a valid open-to-completed atomic trade -> `PERMISSION_DENIED`.
4. Shadow field injection (`isAdmin: true`) on `/users/u1` or `/leaderboard/u1` -> `PERMISSION_DENIED`.
5. Negative `bankroll: -500` or `collectionValue: -1` -> `PERMISSION_DENIED`.
6. Unbounded `stash` array (`size > 50`) on `/users/u1` -> `PERMISSION_DENIED`.
7. Oversized `cardId` or `tradeId` (`> 128` chars or invalid characters) -> `PERMISSION_DENIED`.
8. Accepting your own trade (`creatorId == request.auth.uid` transitioning status to `'completed'`) -> `PERMISSION_DENIED`.
9. Re-opening or modifying a `'completed'` trade -> `PERMISSION_DENIED`.
10. Deleting a card that is currently `locked: true` or actively listed (`'tradeId' in existing()`) -> `PERMISSION_DENIED`.
11. Mutating or deleting an existing `/users/u1/transactions/{txId}` ledger record -> `PERMISSION_DENIED`.
12. `list` query on `/users` collection (scraping all user emails/wallets) -> `PERMISSION_DENIED`.
