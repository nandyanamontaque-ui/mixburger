# MIX Burger & Pizza — Firestore Security Specification (Phase 0 TDD)

## 1. Core Data Invariants
1. **Default Deny**: All unmatched paths are explicitly denied (`allow read, write: if false;`).
2. **PII Isolation**: Customer phone numbers, emails, and Mar del Plata street addresses reside exclusively inside `/users/{userId}/private/contact` (or on their own `/orders/{orderId}`), readable only by `userId == request.auth.uid` or verified `isAdmin()`.
3. **Catalog Integrity**: `/menuItems`, `/modifierGroups`, `/combos`, and `/storeConfig` are publicly readable for browsing, and writable strictly by verified `isAdmin()`.
4. **Order Subcollection Master Gate**: Line items in `/orders/{orderId}/items/{lineItemId}` verify parent `/orders/{orderId}` existence (`existsAfter` on atomic batch create, `get` on read) and enforce `userId == request.auth.uid`.
5. **Terminal State Locking**: Once an Order or Reservation reaches `completed` or `cancelled`, non-admin users cannot modify it.
6. **Temporal Integrity**: `createdAt` and `updatedAt` fields must match `request.time` on creation/update.
7. **Admin Protection**: `/admins/{uid}` is never writable by clients; admin identity requires `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Unverified Admin Spoof**: Sign-in token claims `email == 'nandyanamontaque@gmail.com'` with `email_verified: false` attempting write to `/storeConfig/main`.
2. **Self-Admin Escalation**: Authenticated customer writing `/admins/{theirUid}` with `{ active: true }`.
3. **Shadow Field Injection on User Profile**: Creating `/users/{uid}` with extra ghost field `isAdmin: true` (blocked by `keys().hasOnly(...)`).
4. **Cross-User PII Scraping**: Customer A reading `/users/{customerB}/private/contact`.
5. **Unscoped List Scraping**: Customer A listing `/orders` without `where('userId', '==', uid)`.
6. **Order Identity Spoofing**: Customer A creating `/orders/ord1` with `userId: 'customerB'`.
7. **Order Status Shortcutting**: Customer A updating their own order directly from `received` to `completed` (non-admin can only cancel while `received`).
8. **Terminal State Resurrection**: Customer A updating an order whose existing `status == 'completed'` back to `received`.
9. **Client Timestamp Forgery**: Creating `/orders/ord2` with a backdated client timestamp `createdAt != request.time`.
10. **ID Poisoning / Resource Exhaustion**: Writing `/orders/<200-char-junk-id>` or `specialInstructions` exceeding 160 characters.
11. **Unbounded Array Bomb**: Writing an order line item with 25 `removedIngredients` (exceeding max 15) or 30 `selectedExtrasSummary` (exceeding max 20).
12. **Orphaned Order Line Item**: Creating `/orders/nonexistent-order/items/item1` without creating `/orders/nonexistent-order` in the same atomic batch (`existsAfter` check fails).
