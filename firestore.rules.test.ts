/**
 * Security Rules Specification Verification Cases (Dirty Dozen)
 * Matches security_spec.md and firestore.rules for /products/{productId}.
 */
export interface RuleTestCase {
  name: string;
  actor: 'anonymous' | 'customer' | 'spoofed_unverified_admin' | 'verified_admin';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'ALLOW' | 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: RuleTestCase[] = [
  {
    name: '1. Anonymous user cannot create product',
    actor: 'anonymous',
    operation: 'create',
    path: '/products/pulsera_lila',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Non-admin customer cannot create product',
    actor: 'customer',
    operation: 'create',
    path: '/products/pulsera_lila',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Unverified email spoofed as admin cannot write',
    actor: 'spoofed_unverified_admin',
    operation: 'create',
    path: '/products/pulsera_lila',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Admin create with shadow field isFeatured rejected by hasOnly',
    actor: 'verified_admin',
    operation: 'create',
    path: '/products/pulsera_lila',
    payload: { isFeatured: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Admin create with mismatched id vs documentId rejected',
    actor: 'verified_admin',
    operation: 'create',
    path: '/products/pulsera_lila',
    payload: { id: 'otro_id' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Invalid document ID characters rejected by isValidId',
    actor: 'verified_admin',
    operation: 'create',
    path: '/products/bad$id',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Spoofed ownerUid rejected',
    actor: 'verified_admin',
    operation: 'create',
    path: '/products/pulsera_lila',
    payload: { ownerUid: 'fake_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Client-forged createdAt rejected (must equal request.time)',
    actor: 'verified_admin',
    operation: 'create',
    path: '/products/pulsera_lila',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Oversized name (>140 chars) or image (>350KB) rejected',
    actor: 'verified_admin',
    operation: 'create',
    path: '/products/pulsera_lila',
    payload: { name: 'A'.repeat(141) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Admin update attempting to mutate immutable createdAt/ownerUid rejected',
    actor: 'verified_admin',
    operation: 'update',
    path: '/products/pulsera_lila',
    payload: { ownerUid: 'changed_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Public shopper cannot list inactive products without active == true filter',
    actor: 'anonymous',
    operation: 'list',
    path: '/products',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Undeclared collection access denied by global catch-all',
    actor: 'verified_admin',
    operation: 'get',
    path: '/private_notes/1',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '13. Anonymous user cannot create custom category section',
    actor: 'anonymous',
    operation: 'create',
    path: '/categories/navidad',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '14. Admin cannot create reserved category id "todas"',
    actor: 'verified_admin',
    operation: 'create',
    path: '/categories/todas',
    payload: { id: 'todas', label: 'Todas' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '15. Public shopper cannot list inactive categories without active == true filter',
    actor: 'anonymous',
    operation: 'list',
    path: '/categories',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '16. Admin cannot write unwhitelisted key inside sizeDeltas map',
    actor: 'verified_admin',
    operation: 'update',
    path: '/products/remera-personalizada',
    payload: { sizeDeltas: { UnknownSize: 1000 } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '17. Admin cannot write invalid icon or tone on custom category',
    actor: 'verified_admin',
    operation: 'create',
    path: '/categories/combos',
    payload: { id: 'combos', label: 'Combos', icon: 'invalid_icon' },
    expected: 'PERMISSION_DENIED',
  },
];
