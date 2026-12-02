import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { prisma } from '../../src/server/db/client';
import { startTestServer, apiRequest } from '../e2e/test_helpers';
import { parsePassFromUrlOrPayload } from '../../src/utils/qrPassParser';

test('STAFF QR SCANNER — Customer Member Identification Passes & RBAC Verification', async (t) => {
  const serverCtx = await startTestServer();
  const baseUrl = serverCtx.baseUrl;

  try {
    // -------------------------------------------------------------------------
    // DB Fixtures Setup:
    // Business A: One Peace Cafe
    // Business B: Maxfit Fitness
    // -------------------------------------------------------------------------
    const onePeace = await prisma.business.findFirst({
      where: {
        OR: [{ name: { equals: 'one peace cafe', mode: 'insensitive' } }, { slug: 'one-peace-cafe' }],
      },
      include: { customers: true },
    });

    const maxfit = await prisma.business.findFirst({
      where: {
        OR: [{ name: { equals: 'maxfit fitness', mode: 'insensitive' } }, { slug: 'maxfit-fitness' }],
      },
      include: { customers: true },
    });

    assert.ok(onePeace, 'One Peace Cafe must exist in DB');
    assert.ok(maxfit, 'Maxfit Fitness must exist in DB');

    const onePeaceCust = onePeace.customers.find(c => c.phone === '+917861033061');
    const maxfitCust = maxfit.customers.find(c => c.phone === '+917861033061');

    assert.ok(onePeaceCust, 'Customer in One Peace Cafe exists');
    assert.ok(maxfitCust, 'Customer in Maxfit Fitness exists');

    // Ensure Role/Permission for View Only Staff: LOYALTY_VIEW only
    const permLoyaltyView = await prisma.permission.findFirst({ where: { code: 'LOYALTY_VIEW' } });
    assert.ok(permLoyaltyView, 'LOYALTY_VIEW permission must exist');

    const viewOnlyRole = await prisma.role.create({
      data: {
        name: `STAFF_VIEW_ONLY_${Date.now()}`,
        description: 'Staff with View Only Loyalty Permission',
        rolePermissions: {
          create: [{ permissionId: permLoyaltyView.id }],
        },
      },
    });

    const viewOnlyEmail = `viewonly_${Date.now()}@test.reployty.com`;
    const passwordHash = await bcrypt.hash('Password123!', 10);

    const viewOnlyUser = await prisma.user.create({
      data: {
        email: viewOnlyEmail,
        passwordHash,
        name: 'View Only Barista',
        status: 'ACTIVE',
      },
    });

    await prisma.staffMembership.create({
      data: {
        businessId: onePeace.id,
        userId: viewOnlyUser.id,
        roleId: viewOnlyRole.id,
        status: 'ACTIVE',
      },
    });

    // =========================================================================
    // 1. Authorized Owner & Manager can scan and resolve eligible customer pass
    // =========================================================================
    await t.test('1. Authorized owner logs in and scans member identification pass', async () => {
      // Login as owner (multi.staff@reployty.com has owner/admin in One Peace Cafe)
      const loginRes = await apiRequest(baseUrl, '/api/auth/login', {
        method: 'POST',
        body: { email: 'multi.staff@reployty.com', password: 'Password123!' },
      });
      assert.equal(loginRes.status, 200);

      // Ensure active business is One Peace Cafe
      await apiRequest(baseUrl, '/api/auth/switch-tenant', {
        method: 'POST',
        headers: { cookie: loginRes.headers.get('set-cookie') || '' },
        body: { businessId: onePeace.id },
      });

      const passPayload = `REP:PASS:${onePeace.id}:${onePeaceCust.id}`;
      const scanRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        headers: { cookie: loginRes.headers.get('set-cookie') || '' },
        body: { barcode: passPayload },
      });

      assert.equal(scanRes.status, 200, 'Owner scanning pass must succeed');
      const scanData = scanRes.body;
      assert.equal(scanData.registered, true, 'Customer must be registered');
      assert.equal(scanData.customer.id, onePeaceCust.id);
      assert.equal(scanData.customer.name, onePeaceCust.name);
      assert.ok('stampsBalance' in scanData.customer);
    });

    // =========================================================================
    // 2. View-only staff can scan/view customer but CANNOT award stamps or adjust
    // =========================================================================
    await t.test('2. View-only staff can scan pass but is blocked from awarding stamps', async () => {
      const loginRes = await apiRequest(baseUrl, '/api/auth/login', {
        method: 'POST',
        body: { email: viewOnlyEmail, password: 'Password123!' },
      });
      assert.equal(loginRes.status, 200);
      const cookie = loginRes.headers.get('set-cookie') || '';

      // View-only staff scanning pass succeeds
      const passPayload = `REP:PASS:${onePeace.id}:${onePeaceCust.id}`;
      const scanRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        headers: { cookie },
        body: { barcode: passPayload },
      });

      assert.equal(scanRes.status, 200, 'Staff with LOYALTY_VIEW can scan pass');
      const scanData = scanRes.body;
      assert.equal(scanData.registered, true);
      assert.equal(scanData.customer.name, onePeaceCust.name);

      // View-only staff attempting to award stamps must be BLOCKED (403 Forbidden)
      const awardRes = await apiRequest(baseUrl, '/api/business/loyalty/award-stamp', {
        method: 'POST',
        headers: { cookie },
        body: {
          customerId: onePeaceCust.id,
          stamps: 1,
          idempotencyKey: `test_viewonly_${Date.now()}`,
        },
      });

      assert.equal(awardRes.status, 403, 'View-only staff must be denied loyalty mutation (403)');
      const awardData = awardRes.body;
      assert.equal(awardData.code, 'FORBIDDEN_PERMISSION');
    });

    // =========================================================================
    // 3. Supported QR formats: URLs, REP:PASS, REPLOYTY:PASS, legacy formats
    // =========================================================================
    await t.test('3. Scan endpoint resolves all supported format variations', async () => {
      const loginRes = await apiRequest(baseUrl, '/api/auth/login', {
        method: 'POST',
        body: { email: 'multi.staff@reployty.com', password: 'Password123!' },
      });
      assert.equal(loginRes.status, 200);
      const cookie = loginRes.headers.get('set-cookie') || '';

      await apiRequest(baseUrl, '/api/auth/switch-tenant', {
        method: 'POST',
        headers: { cookie },
        body: { businessId: onePeace.id },
      });

      const formats = [
        // Format A: Standard REP:PASS token
        `REP:PASS:${onePeace.id}:${onePeaceCust.id}`,
        // Format B: Full Member Identification Pass URL
        `https://app.reployty.com/#terminal?pass=REP:PASS:${onePeace.id}:${onePeaceCust.id}&customer=${encodeURIComponent(onePeaceCust.phone)}`,
        // Format C: Encoded URL format
        `https://app.reployty.com/#terminal?pass=REP%3APASS%3A${onePeace.id}%3A${onePeaceCust.id}`,
        // Format D: REPLOYTY prefix pass
        `REPLOYTY:PASS:${onePeace.id}:${onePeaceCust.id}`,
        // Format E: Direct customer UUID
        onePeaceCust.id,
        // Format F: Direct customer Phone Number
        onePeaceCust.phone,
      ];

      for (const formatPayload of formats) {
        const res = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
          method: 'POST',
          headers: { cookie },
          body: { barcode: formatPayload },
        });

        assert.equal(res.status, 200, `Format "${formatPayload}" must resolve 200 OK`);
        const data = res.body;
        assert.equal(data.registered, true, `Format "${formatPayload}" must resolve registered: true`);
        assert.equal(data.customer.id, onePeaceCust.id);
      }
    });

    // =========================================================================
    // 4. Foreign-business pass never leaks customer or loyalty records
    // =========================================================================
    await t.test('4. Foreign business pass does NOT resolve or leak customer data', async () => {
      // Log in as cafe.only staff (only belongs to One Peace Cafe)
      const loginRes = await apiRequest(baseUrl, '/api/auth/login', {
        method: 'POST',
        body: { email: 'cafe.only@reployty.com', password: 'Password123!' },
      });
      assert.equal(loginRes.status, 200);
      const cookie = loginRes.headers.get('set-cookie') || '';

      // Cafe staff scans Maxfit Fitness member pass
      const maxfitPass = `REP:PASS:${maxfit.id}:${maxfitCust.id}`;
      const scanRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        headers: { cookie },
        body: { barcode: maxfitPass },
      });

      assert.equal(scanRes.status, 200);
      const data = scanRes.body;
      assert.equal(data.registered, false, 'Must report registered: false');
      assert.equal(data.customer, null, 'Must NOT return foreign customer object');
      assert.equal(data.issuedBusinessId, maxfit.id, 'Must report issuedBusinessId for tenant verification');
      assert.equal(data.issuedBusinessName, maxfit.name);
    });

    // =========================================================================
    // 5. Forged business IDs and malformed inputs are safely handled
    // =========================================================================
    await t.test('5. Forged business IDs and invalid/malformed payloads are rejected', async () => {
      const loginRes = await apiRequest(baseUrl, '/api/auth/login', {
        method: 'POST',
        body: { email: 'multi.staff@reployty.com', password: 'Password123!' },
      });
      const cookie = loginRes.headers.get('set-cookie') || '';

      // Forged random business ID pass
      const forgedPass = `REP:PASS:00000000-0000-0000-0000-000000000000:${onePeaceCust.id}`;
      const forgedRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        headers: { cookie },
        body: { barcode: forgedPass },
      });

      assert.equal(forgedRes.status, 200);
      const forgedData = forgedRes.body;
      assert.equal(forgedData.registered, false);
      assert.equal(forgedData.customer, null);

      // Malformed / gibberish payload
      const junkRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        headers: { cookie },
        body: { barcode: 'NOT_A_VALID_QR_CODE_12345' },
      });

      assert.equal(junkRes.status, 400);
      const junkData = junkRes.body;
      assert.equal(junkData.code, 'INVALID_BARCODE');
      assert.equal(junkData.registered, false);

      // Empty payload
      const emptyRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        headers: { cookie },
        body: { barcode: '   ' },
      });

      assert.equal(emptyRes.status, 400);
      const emptyData = emptyRes.body;
      assert.equal(emptyData.code, 'INVALID_BARCODE');
    });

    // =========================================================================
    // 6. Manual Entry Fallback parser & validation
    // =========================================================================
    await t.test('6. Manual fallback token and URL parsing resolves correctly', async () => {
      // Manual input with full pass URL
      const manualUrl = `https://reployty.com/#terminal?pass=REP:PASS:${onePeace.id}:${onePeaceCust.id}&customer=+917861033061`;
      const parsedUrl = parsePassFromUrlOrPayload(manualUrl);
      assert.equal(parsedUrl.isValidPass, true);
      assert.equal(parsedUrl.issuedBusinessId, onePeace.id);
      assert.equal(parsedUrl.targetCustomerId, onePeaceCust.id);

      // Manual input with direct token
      const manualToken = `REP:PASS:${onePeace.id}:${onePeaceCust.id}`;
      const parsedToken = parsePassFromUrlOrPayload(manualToken);
      assert.equal(parsedToken.isValidPass, true);
      assert.equal(parsedToken.issuedBusinessId, onePeace.id);
      assert.equal(parsedToken.targetCustomerId, onePeaceCust.id);

      // Manual input with invalid text
      const parsedInvalid = parsePassFromUrlOrPayload('random string without pass or token');
      assert.equal(parsedInvalid.isValidPass, false);
      assert.equal(parsedInvalid.passToken, null);
    });

    // =========================================================================
    // 7. Duplicate scan idempotency: scanning does not mutate state
    // =========================================================================
    await t.test('7. Scanning is strictly non-mutating and idempotent', async () => {
      const loginRes = await apiRequest(baseUrl, '/api/auth/login', {
        method: 'POST',
        body: { email: 'multi.staff@reployty.com', password: 'Password123!' },
      });
      const cookie = loginRes.headers.get('set-cookie') || '';

      await apiRequest(baseUrl, '/api/auth/switch-tenant', {
        method: 'POST',
        headers: { cookie },
        body: { businessId: onePeace.id },
      });

      const passPayload = `REP:PASS:${onePeace.id}:${onePeaceCust.id}`;

      // Call scan 3 times in rapid succession
      const scan1 = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        headers: { cookie },
        body: { barcode: passPayload },
      });
      const scan2 = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        headers: { cookie },
        body: { barcode: passPayload },
      });
      const scan3 = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        headers: { cookie },
        body: { barcode: passPayload },
      });

      const d1 = scan1.body;
      const d2 = scan2.body;
      const d3 = scan3.body;

      assert.equal(d1.customer.stampsBalance, d2.customer.stampsBalance);
      assert.equal(d2.customer.stampsBalance, d3.customer.stampsBalance);
      assert.equal(d1.customer.pointsBalance, d3.customer.pointsBalance);
    });

    // Clean up temporary user and role
    try {
      await prisma.staffMembership.deleteMany({ where: { userId: viewOnlyUser.id } });
      await prisma.session.deleteMany({ where: { userId: viewOnlyUser.id } });
      await prisma.auditLog.deleteMany({ where: { actorUserId: viewOnlyUser.id } });
      await prisma.rolePermission.deleteMany({ where: { roleId: viewOnlyRole.id } });
      await prisma.role.delete({ where: { id: viewOnlyRole.id } });
      await prisma.user.delete({ where: { id: viewOnlyUser.id } });
    } catch {
      // Safe teardown
    }
  } finally {
    await serverCtx.stop();
  }
});
