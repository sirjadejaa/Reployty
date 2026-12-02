import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { prisma } from '../../src/server/db/client';
import { startTestServer, apiRequest } from '../e2e/test_helpers';
import { parsePassFromUrlOrPayload } from '../../src/utils/qrPassParser';

test('NFC CARDS — Tenant-Wide Integration, Multi-Tenant Isolation & Security Suite', async (t) => {
  const serverCtx = await startTestServer();
  const baseUrl = serverCtx.baseUrl;

  try {
    // -------------------------------------------------------------------------
    // Setup Business Fixtures:
    // Business A: One Peace Cafe
    // Business B: Maxfit Fitness
    // -------------------------------------------------------------------------
    const bizA = await prisma.business.findFirst({
      where: {
        OR: [{ name: { equals: 'one peace cafe', mode: 'insensitive' } }, { slug: 'one-peace-cafe' }],
      },
      include: { customers: true },
    });

    const bizB = await prisma.business.findFirst({
      where: {
        OR: [{ name: { equals: 'maxfit fitness', mode: 'insensitive' } }, { slug: 'maxfit-fitness' }],
      },
      include: { customers: true },
    });

    assert.ok(bizA, 'Business A (One Peace Cafe) must exist in DB');
    assert.ok(bizB, 'Business B (Maxfit Fitness) must exist in DB');

    // Customer belonging to both businesses (distinct customer records per tenant)
    const custA = bizA.customers.find(c => c.phone === '+917861033061') || bizA.customers[0];
    const custB = bizB.customers.find(c => c.phone === '+917861033061') || bizB.customers[0];
    assert.ok(custA, 'Customer A in Business A exists');
    assert.ok(custB, 'Customer B in Business B exists');

    // Setup Owner credentials for Business A and Business B
    const passwordHash = await bcrypt.hash('Password123!', 10);
    const ownerAEmail = `owner.nfc.a.${Date.now()}@reployty.com`;
    const ownerBEmail = `owner.nfc.b.${Date.now()}@reployty.com`;

    const ownerRole = await prisma.role.findFirst({ where: { name: 'OWNER' } });
    assert.ok(ownerRole, 'System OWNER role exists');

    const userA = await prisma.user.create({
      data: {
        email: ownerAEmail,
        passwordHash,
        name: 'Owner Business A',
        status: 'ACTIVE',
      },
    });

    await prisma.staffMembership.create({
      data: {
        businessId: bizA.id,
        userId: userA.id,
        roleId: ownerRole.id,
        status: 'ACTIVE',
      },
    });

    const userB = await prisma.user.create({
      data: {
        email: ownerBEmail,
        passwordHash,
        name: 'Owner Business B',
        status: 'ACTIVE',
      },
    });

    await prisma.staffMembership.create({
      data: {
        businessId: bizB.id,
        userId: userB.id,
        roleId: ownerRole.id,
        status: 'ACTIVE',
      },
    });

    // Login Owner A
    const loginARes = await apiRequest(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: ownerAEmail, password: 'Password123!' },
    });
    assert.equal(loginARes.status, 200, 'Owner A login should succeed');
    const cookieA = loginARes.headers.get('set-cookie') || '';

    // Switch tenant to Business A
    await apiRequest(baseUrl, '/api/auth/switch-tenant', {
      method: 'POST',
      headers: { cookie: cookieA },
      body: { businessId: bizA.id },
    });

    // Login Owner B
    const loginBRes = await apiRequest(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: ownerBEmail, password: 'Password123!' },
    });
    assert.equal(loginBRes.status, 200, 'Owner B login should succeed');
    const cookieB = loginBRes.headers.get('set-cookie') || '';

    // Switch tenant to Business B
    await apiRequest(baseUrl, '/api/auth/switch-tenant', {
      method: 'POST',
      headers: { cookie: cookieB },
      body: { businessId: bizB.id },
    });

    let cardAId: string = '';
    let cardAToken: string = '';

    // -------------------------------------------------------------------------
    // 1. Business A can create and manage its NFC cards
    // -------------------------------------------------------------------------
    await t.test('1. Business A creates an NFC card', async () => {
      const createRes = await apiRequest(baseUrl, '/api/business/nfc-cards', {
        method: 'POST',
        headers: { cookie: cookieA },
        body: {
          label: 'VIP Gold Table Pass',
          purpose: 'LOYALTY_MEMBER',
          customerId: custA.id,
          status: 'ACTIVE',
        },
      });

      assert.equal(createRes.status, 201, 'Card creation must return 201');
      const card = createRes.body;
      assert.ok(card.id, 'Card must have an ID');
      assert.ok(card.cardToken.startsWith('rep_nfc_'), 'Card token must be opaque non-guessable');
      assert.ok(card.shortCode.startsWith('NFC-'), 'Card must have friendly short code');
      assert.equal(card.businessId, bizA.id, 'Card must belong strictly to Business A');
      assert.equal(card.customerId, custA.id, 'Card is assigned to Customer A');

      cardAId = card.id;
      cardAToken = card.cardToken;

      // Verify list endpoint includes this card for Business A
      const listRes = await apiRequest(baseUrl, '/api/business/nfc-cards', {
        headers: { cookie: cookieA },
      });
      assert.equal(listRes.status, 200);
      const listData = listRes.body;
      const found = listData.cards.find((c: any) => c.id === cardAId);
      assert.ok(found, 'Created card must be listed in Business A workspace');
      assert.equal(found.label, 'VIP Gold Table Pass');
    });

    // -------------------------------------------------------------------------
    // 2. Business B CANNOT read, modify, or revoke Business A's cards (Strict Multi-Tenant Isolation)
    // -------------------------------------------------------------------------
    await t.test('2. Business B cannot read or modify Business A cards', async () => {
      // 2A: Business B lists cards -> MUST NOT see Business A's card
      const listBRes = await apiRequest(baseUrl, '/api/business/nfc-cards', {
        headers: { cookie: cookieB },
      });
      assert.equal(listBRes.status, 200);
      const listBData = listBRes.body;
      const crossFound = listBData.cards.find((c: any) => c.id === cardAId);
      assert.equal(crossFound, undefined, 'Business B must NOT see Business A cards');

      // 2B: Business B attempts GET /api/business/nfc-cards/:cardAId
      const getCrossRes = await apiRequest(baseUrl, `/api/business/nfc-cards/${cardAId}`, {
        headers: { cookie: cookieB },
      });
      assert.equal(getCrossRes.status, 404, 'Direct access to Business A card by Business B must return 404');

      // 2C: Business B attempts PUT /api/business/nfc-cards/:cardAId
      const putCrossRes = await apiRequest(baseUrl, `/api/business/nfc-cards/${cardAId}`, {
        method: 'PUT',
        headers: { cookie: cookieB },
        body: { label: 'Hacked Label' },
      });
      assert.equal(putCrossRes.status, 404, 'Mutation of Business A card by Business B must return 404');

      // 2D: Business B attempts POST /api/business/nfc-cards/:cardAId/revoke
      const revokeCrossRes = await apiRequest(baseUrl, `/api/business/nfc-cards/${cardAId}/revoke`, {
        method: 'POST',
        headers: { cookie: cookieB },
        body: { reason: 'Unauthorized revoke attempt' },
      });
      assert.equal(revokeCrossRes.status, 404, 'Revocation of Business A card by Business B must return 404');

      // 2E: Business A attempts to assign a customer belonging to Business B
      const crossCustAssignRes = await apiRequest(baseUrl, `/api/business/nfc-cards/${cardAId}/assign`, {
        method: 'POST',
        headers: { cookie: cookieA },
        body: { customerId: custB.id }, // Belongs to Business B!
      });
      assert.equal(crossCustAssignRes.status, 404, 'Assigning cross-tenant customer must be rejected');
    });

    // -------------------------------------------------------------------------
    // 3. Authorized card resolves to correct issuing business
    // -------------------------------------------------------------------------
    await t.test('3. Card resolves correctly for public tap and customer experience', async () => {
      const tapRes = await apiRequest(baseUrl, `/api/public/nfc/resolve/${cardAToken}`);
      assert.equal(tapRes.status, 200, 'Public tap resolution must succeed');
      const tapData = tapRes.body;

      assert.equal(tapData.business.id, bizA.id, 'Resolved business must be Business A');
      assert.equal(tapData.business.name, bizA.name);
      assert.equal(tapData.isAssigned, true, 'Card is assigned');
      assert.equal(tapData.member.name, custA.name, 'Customer name matches Customer A');
      assert.ok(tapData.member.maskedPhone.includes('••••'), 'Phone must be safely masked');
    });

    // -------------------------------------------------------------------------
    // 4. A customer with memberships in multiple businesses sees only intended business
    // -------------------------------------------------------------------------
    await t.test('4. Separate membership records across businesses', async () => {
      // Check customer membership balances
      assert.notEqual(custA.id, custB.id, 'Separate customer IDs per business');
      assert.equal(custA.businessId, bizA.id);
      assert.equal(custB.businessId, bizB.id);

      const tapRes = await apiRequest(baseUrl, `/api/public/nfc/resolve/${cardAToken}`);
      const tapData = tapRes.body;
      assert.equal(tapData.business.id, bizA.id, 'Must only expose Business A loyalty record');
    });

    // -------------------------------------------------------------------------
    // 5. Forged tokens and business identifiers are rejected
    // -------------------------------------------------------------------------
    await t.test('5. Forged tokens fail safely', async () => {
      const fakeRes = await apiRequest(baseUrl, '/api/public/nfc/resolve/fake_token_1234567890');
      assert.equal(fakeRes.status, 404, 'Forged or unknown token must return 404');
      const fakeData = fakeRes.body;
      assert.equal(fakeData.code, 'CARD_NOT_FOUND');
    });

    // -------------------------------------------------------------------------
    // 6. NFC taps CANNOT trigger unauthorized stamp, points, or redemption mutations
    // -------------------------------------------------------------------------
    await t.test('6. Tap alone does not award stamps or points', async () => {
      // Check customer stamps balance before tap
      const beforeCust = await prisma.customer.findUnique({
        where: { id: custA.id },
      });
      const initialStamps = beforeCust!.stampsBalance;
      const initialPoints = beforeCust!.pointsBalance;

      // Simulate 3 contactless taps
      for (let i = 0; i < 3; i++) {
        const tapRes = await apiRequest(baseUrl, `/api/public/nfc/resolve/${cardAToken}`);
        assert.equal(tapRes.status, 200);
      }

      // Check customer stamps balance after taps
      const afterCust = await prisma.customer.findUnique({
        where: { id: custA.id },
      });
      assert.equal(afterCust!.stampsBalance, initialStamps, 'Stamps must NOT change on tap alone');
      assert.equal(afterCust!.pointsBalance, initialPoints, 'Points must NOT change on tap alone');

      // But card tapCount must be incremented accurately
      const cardInDb = await prisma.nfcCard.findUnique({
        where: { id: cardAId },
      });
      assert.ok(cardInDb!.tapCount >= 3, 'Tap count must be incremented');
      assert.ok(cardInDb!.lastTappedAt !== null, 'Last tapped timestamp must be set');
    });

    // -------------------------------------------------------------------------
    // 7. Reassignment does not preserve previous customer's access
    // -------------------------------------------------------------------------
    await t.test('7. Card re-assignment safely updates customer binding', async () => {
      // Create a second customer in Business A
      const custA2 = await prisma.customer.create({
        data: {
          businessId: bizA.id,
          name: 'Jane Doe VIP',
          phone: `+919999${Date.now().toString().slice(-6)}`,
          stampsBalance: 5,
          pointsBalance: 50,
        },
      });

      // Reassign cardA to custA2
      const reassignRes = await apiRequest(baseUrl, `/api/business/nfc-cards/${cardAId}/assign`, {
        method: 'POST',
        headers: { cookie: cookieA },
        body: { customerId: custA2.id },
      });
      assert.equal(reassignRes.status, 200, 'Reassignment must succeed');

      // Verify resolution now returns custA2 and NOT custA
      const tapRes = await apiRequest(baseUrl, `/api/public/nfc/resolve/${cardAToken}`);
      const tapData = tapRes.body;
      assert.equal(tapData.member.name, 'Jane Doe VIP', 'Must reflect newly assigned customer');

      // Unassign card (set customerId to null)
      const unassignRes = await apiRequest(baseUrl, `/api/business/nfc-cards/${cardAId}/assign`, {
        method: 'POST',
        headers: { cookie: cookieA },
        body: { customerId: null },
      });
      assert.equal(unassignRes.status, 200);
      const unassignedCard = unassignRes.body;
      assert.equal(unassignedCard.customerId, null, 'Customer must be unassigned');

      const tapUnassignedRes = await apiRequest(baseUrl, `/api/public/nfc/resolve/${cardAToken}`);
      const tapUnassignedData = tapUnassignedRes.body;
      assert.equal(tapUnassignedData.isAssigned, false, 'Card is now unassigned');
      assert.equal(tapUnassignedData.member, null, 'No member data exposed for unassigned card');
    });

    // -------------------------------------------------------------------------
    // 8. Revoked and inactive cards fail safely
    // -------------------------------------------------------------------------
    await t.test('8. Revoked and inactive cards fail safely', async () => {
      // 8A: Inactive card
      await apiRequest(baseUrl, `/api/business/nfc-cards/${cardAId}`, {
        method: 'PUT',
        headers: { cookie: cookieA },
        body: { status: 'INACTIVE' },
      });

      const inactiveTapRes = await apiRequest(baseUrl, `/api/public/nfc/resolve/${cardAToken}`);
      assert.equal(inactiveTapRes.status, 404);
      const inactiveData = inactiveTapRes.body;
      assert.equal(inactiveData.code, 'CARD_INACTIVE');

      // 8B: Revoke card
      const revokeRes = await apiRequest(baseUrl, `/api/business/nfc-cards/${cardAId}/revoke`, {
        method: 'POST',
        headers: { cookie: cookieA },
        body: { reason: 'Lost during transit' },
      });
      assert.equal(revokeRes.status, 200);
      const revokedCard = revokeRes.body;
      assert.equal(revokedCard.status, 'REVOKED');
      assert.equal(revokedCard.revokedReason, 'Lost during transit');

      // Tap on revoked card MUST fail safely
      const revokedTapRes = await apiRequest(baseUrl, `/api/public/nfc/resolve/${cardAToken}`);
      assert.equal(revokedTapRes.status, 404);
      const revokedData = revokedTapRes.body;
      assert.equal(revokedData.code, 'CARD_REVOKED');

      // Attempt to modify revoked card must be rejected
      const modifyRevokedRes = await apiRequest(baseUrl, `/api/business/nfc-cards/${cardAId}`, {
        method: 'PUT',
        headers: { cookie: cookieA },
        body: { label: 'Trying to resurrect' },
      });
      assert.equal(modifyRevokedRes.status, 400, 'Modifying revoked card must be rejected');
    });

    // -------------------------------------------------------------------------
    // 9. Printable QR Fallback generation works
    // -------------------------------------------------------------------------
    await t.test('9. Printable QR fallback data URL generation', async () => {
      const qrRes = await apiRequest(baseUrl, `/api/business/nfc-cards/${cardAId}/qr`, {
        headers: { cookie: cookieA },
      });
      assert.equal(qrRes.status, 200, 'QR fallback code generation succeeds');
      const qrData = qrRes.body;
      assert.ok(qrData.qrDataUrl.startsWith('data:image/png;base64,'), 'Valid PNG data URL');
      assert.ok(qrData.tapUrl.includes('/nfc/'), 'QR code embeds the NFC tap URL');
    });

    // -------------------------------------------------------------------------
    // 10. Audit records are created for important card-management actions
    // -------------------------------------------------------------------------
    await t.test('10. Audit log entries are written for NFC actions', async () => {
      const auditLogs = await prisma.auditLog.findMany({
        where: {
          businessId: bizA.id,
          entityType: 'NfcCard',
          entityId: cardAId,
        },
        orderBy: { createdAt: 'desc' },
      });

      assert.ok(auditLogs.length >= 3, 'Must have recorded audit logs for create, update/assign, revoke');
      const actions = auditLogs.map(l => l.action);
      assert.ok(actions.includes('NFC_CARD_CREATED'), 'Audit log includes NFC_CARD_CREATED');
      assert.ok(actions.includes('NFC_CARD_REVOKED'), 'Audit log includes NFC_CARD_REVOKED');
    });

    // -------------------------------------------------------------------------
    // 11. Existing QR Member Identification Passes continue working (Zero Regression)
    // -------------------------------------------------------------------------
    await t.test('11. Member Identification Pass QR scanning continues working', async () => {
      const passPayload = `REP:PASS:${bizA.id}:${custA.id}`;
      const parsed = parsePassFromUrlOrPayload(passPayload);
      assert.equal(parsed.isValidPass, true);
      assert.equal(parsed.issuedBusinessId, bizA.id);
      assert.equal(parsed.targetCustomerId, custA.id);

      const scanRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        headers: { cookie: cookieA },
        body: { barcode: passPayload },
      });

      assert.equal(scanRes.status, 200, 'Staff scanning member identification pass must still work');
      const scanData = scanRes.body;
      assert.equal(scanData.registered, true);
      assert.equal(scanData.customer.id, custA.id);
    });

  } finally {
    await serverCtx.stop();
  }
});

