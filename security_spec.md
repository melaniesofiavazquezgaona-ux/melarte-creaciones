# Security Specification — MelArte Creaciones

## 1. Data Invariants
1. **Owner-Only Catalog & Section Writes**: Only the authenticated, email-verified store owner (`melaniesofiavazquezgaona@gmail.com`) may create, update, or delete documents in `/products/{productId}` and `/categories/{categoryId}`.
2. **Public Visibility Isolation**: Unauthenticated shoppers and non-admin users may only read (`get` / `list`) products and custom sections where `active == true`. Inactive/hidden records are readable exclusively by the verified admin.
3. **Strict Schema & Size Boundaries**: Every product document must match the `CatalogProduct` blueprint (`id`, `name`, `category`, `subcategory`, `price`, `isWholesale`, `isConsultPrice`, `description`, `image`, optional `images` list of up to 6 gallery images, optional `variantPrices` list of up to 10 numeric prices, optional `variantImages` list of up to 10 image strings, optional `sizeDeltas` map restricted to whitelisted size keys, `colorPalette`, `active`, `ownerUid`, `createdAt`, `updatedAt`), and every custom section in `/categories/{categoryId}` must match `CatalogCategory` (`id`, `label`, optional `icon`, optional `tone`, `active`, `ownerUid`, `createdAt`, `updatedAt`) with strict string length limits, regex ID guards, and `hasOnly` key checks.
4. **Temporal & Identity Integrity**: `ownerUid` must match `request.auth.uid` on create and remain immutable on update; `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on every write.

## 2. "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated `create` to `/products/test_1` or `/categories/navidad` (fails `isAdmin()`).
2. Authenticated non-admin (`other@gmail.com`) `create` to `/products/test_2` or `/categories/navidad` (fails email check).
3. Spoofed admin email with `email_verified: false` (fails `email_verified == true`).
4. Admin `create` with a ghost/shadow field `{ ..., isFeatured: true }` or unknown `sizeDeltas` key (fails `keys().hasOnly(...)`).
5. Admin `create` with mismatched `id` vs path `/products/abc` (`id: "xyz"`) or `/categories/todas` (reserved `todas` ID).
6. Admin `create` with invalid document ID `/products/bad$id` or `/categories/bad$cat` (fails `isValidId`).
7. Admin `create` with spoofed `ownerUid: "someone_else"` (fails `ownerUid == request.auth.uid`).
8. Admin `create` with client-forged `createdAt` timestamp instead of `request.time`.
9. Admin `create` with oversized `image` (>350,000 bytes), oversized `name` (>140 chars), invalid category `icon`/`tone`, or oversized category `label` (>50 chars).
10. Admin `update` attempting to mutate `createdAt` or `ownerUid` on products or categories.
11. Public shopper `list` query without filtering `active == true` on `/products` or `/categories` (rules reject listing inactive documents).
12. Any read or write to undeclared collections (e.g. `/admins/1`, `/orders/1`) caught by default-deny catch-all.
