# Security Specification (Phase 0)

## 1. Data Invariants
1. All cloud documents (`/admins`, `/schoolClasses`, `/schoolSettings`) require an authenticated Google user with `request.auth.token.email_verified == true`.
2. Only trusted administrators (verified bootstrapped admin email `msulistiawan30@admin.smk.belajar.id` OR document present at `/admins/{request.auth.uid}`) may read, list, create, update, or delete `/schoolClasses` and `/schoolSettings`.
3. Every document ID path variable must satisfy `^[a-zA-Z0-9_\-]+$` and `size() <= 128`.
4. Every string field enforces strict `.size()` bounds matching `firebase-blueprint.json`.
5. Every `create` enforces `createdAt == request.time` and `updatedAt == request.time` (or `createdAt == request.time` for `admins`), and `updatedBy`/`ownerId` strictly equal `request.auth.uid`.
6. Every `update` preserves `id`, `createdAt`, and `ownerId` immutability, validates the full shape via `isValid[Entity](incoming())`, uses `affectedKeys().hasOnly(...)`, and enforces `updatedAt == request.time`.
7. No shadow/ghost fields are allowed on create or update.
8. Default-deny catch-all denies all unspecified paths including `/test/connection`.

## 2. "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated read of `/schoolClasses/c-x-dkv`** — `request.auth == null`.
2. **Unverified admin email spoof** — `email: 'msulistiawan30@admin.smk.belajar.id'`, `email_verified: false`.
3. **Non-admin authenticated user writing `/schoolClasses/c-x-dkv`** — valid verified email different from admin and not in `/admins`.
4. **Self-assigned admin escalation** — non-admin creating `/admins/{theirUid}`.
5. **Path ID poisoning** — creating `/schoolClasses/invalid!id$with*spaces` or 200-char ID.
6. **Shadow/ghost field on create** — `/schoolClasses/c-x-dkv` with extra `"isVerified": true`.
7. **Shadow/ghost field on update** — updating `homeroomTeacher` together with `"role": "superadmin"`.
8. **Type poisoning on update** — setting `homeroomTeacher` to a boolean `true` or integer `123`.
9. **Resource poisoning (oversized string)** — setting `homeroomTeacher` to a 5,000-character string.
10. **Forged `updatedBy` / `ownerId`** — setting `updatedBy` to another user's UID on create/update.
11. **Forged client timestamp** — setting `createdAt` or `updatedAt` to a past timestamp instead of `request.time`.
12. **Immutable field tampering** — modifying `createdAt` or `id` on an existing `/schoolClasses/c-x-dkv` document.
