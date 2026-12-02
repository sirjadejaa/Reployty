import test from 'node:test';
import assert from 'node:assert/strict';
import { prisma } from '../../src/server/db/client';
import { startTestServer, apiRequest } from '../e2e/test_helpers';
import { createSession } from '../../src/server/auth/sessionService';

test('REGRESSION: Maxfit Fitness vs One Peace Cafe Barcode Resolution and Tenant Isolation', async (t) => {
  const serverCtx = await startTestServer();
  const baseUrl = serverCtx.baseUrl;

  try {
    // -------------------------------------------------------------------------
    // 1. Fetch Real Database Records for Maxfit Fitness & One Peace Cafe
    // -------------------------------------------------------------------------
    const maxfitBusiness = await prisma.business.findFirst({
      where: {
        OR: [
          { name: { equals: 'maxfit fitness', mode: 'insensitive' } },
          { slug: 'maxfit-fitness' },
        ],
      },
      include: {
        customers: true,
        staff: { include: { user: true, role: true } },
      },
    });

    const onePeaceBusiness = await prisma.business.findFirst({
      where: {
        OR: [
          { name: { equals: 'one peace cafe', mode: 'insensitive' } },
          { slug: 'one-peace-cafe' },
        ],
      },
      include: {
        customers: true,
        staff: { include: { user: true, role: true } },
      },
    });

    assert.ok(maxfitBusiness, 'Maxfit Fitness must exist in the database');
    assert.ok(onePeaceBusiness, 'One Peace Cafe must exist in the database');
    assert.notEqual(maxfitBusiness.id, onePeaceBusiness.id, 'Business IDs must be completely separate');

    // Customer Nildeep in Maxfit
    const maxfitCustomer = maxfitBusiness.customers.find((c) => c.phone === '+917861033061');
    assert.ok(maxfitCustomer, 'Customer Nildeep (+917861033061) must exist in Maxfit Fitness');

    // Customer Nildeep in One Peace Cafe
    const onePeaceCustomer = onePeaceBusiness.customers.find((c) => c.phone === '+917861033061');
    assert.ok(onePeaceCustomer, 'Customer Nildeep (+917861033061) must exist in One Peace Cafe');
    assert.notEqual(maxfitCustomer.id, onePeaceCustomer.id, 'Customer records must have distinct IDs in PostgreSQL');

    // Ensure Maxfit has an active loyalty program for testing
    let maxfitProgram = await prisma.loyaltyProgram.findFirst({
      where: { businessId: maxfitBusiness.id, status: 'ACTIVE' },
    });
    if (!maxfitProgram) {
      maxfitProgram = await prisma.loyaltyProgram.create({
        data: {
          businessId: maxfitBusiness.id,
          name: 'Maxfit Rewards',
          type: 'STAMP',
          status: 'ACTIVE',
          targetStamps: 10,
          rewardTitle: 'Free Session',
        },
      });
    }

    // Ensure One Peace Cafe has an active loyalty program
    const onePeaceProgram = await prisma.loyaltyProgram.findFirst({
      where: { businessId: onePeaceBusiness.id, status: 'ACTIVE' },
    });
    assert.ok(onePeaceProgram, 'One Peace Cafe must have an active loyalty program');

    // Real Staff Users
    const maxfitStaff = maxfitBusiness.staff[0];
    assert.ok(maxfitStaff, 'Maxfit Fitness must have an authorized staff member');

    const onePeaceStaff = onePeaceBusiness.staff[0];
    assert.ok(onePeaceStaff, 'One Peace Cafe must have an authorized staff member');

    // Create staff sessions
    const maxfitSession = await createSession(maxfitStaff.userId, maxfitBusiness.id);
    const onePeaceSession = await createSession(onePeaceStaff.userId, onePeaceBusiness.id);

    // Encoded Member Identification Pass QR payloads
    const maxfitPassToken = `REP:PASS:${maxfitBusiness.id}:${maxfitCustomer.id}`;
    const maxfitPassUrl = `http://localhost:5173/#terminal?pass=${encodeURIComponent(
      maxfitPassToken
    )}&customer=${encodeURIComponent(maxfitCustomer.phone)}`;

    const onePeacePassToken = `REP:PASS:${onePeaceBusiness.id}:${onePeaceCustomer.id}`;
    const onePeacePassUrl = `http://localhost:5173/#terminal?pass=${encodeURIComponent(
      onePeacePassToken
    )}&customer=${encodeURIComponent(onePeaceCustomer.phone)}`;

    // =========================================================================
    // TEST A: Scan valid Maxfit Fitness Pass while authorized to Maxfit Fitness
    // Expected: The correct Maxfit Fitness membership is resolved.
    // =========================================================================
    await t.test('Test A: Scan valid Maxfit Fitness Pass while authorized to Maxfit Fitness', async () => {
      // 1. Scan via raw token
      const resToken = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: maxfitSession.sessionToken,
        body: { barcode: maxfitPassToken },
      });

      assert.equal(resToken.status, 200);
      assert.equal(resToken.body.registered, true);
      assert.equal(resToken.body.customer.id, maxfitCustomer.id);
      assert.equal(resToken.body.customer.name, maxfitCustomer.name);
      assert.equal(resToken.body.customer.phone, maxfitCustomer.phone);

      // 2. Scan via full encoded terminal URL
      const resUrl = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: maxfitSession.sessionToken,
        body: { barcode: maxfitPassUrl },
      });

      assert.equal(resUrl.status, 200);
      assert.equal(resUrl.body.registered, true);
      assert.equal(resUrl.body.customer.id, maxfitCustomer.id);
      assert.equal(resUrl.body.customer.name, maxfitCustomer.name);
    });

    // =========================================================================
    // TEST B: Scan Maxfit Fitness Pass while authorized to One Peace Cafe
    // Expected: Does NOT open Maxfit, does NOT leak data, does NOT silently use
    // One Peace Cafe's context. Returns appropriate unregistered state.
    // =========================================================================
    await t.test('Test B: Scan Maxfit Fitness Pass while authorized to One Peace Cafe', async () => {
      const initialOnePeaceCard = await prisma.loyaltyCard.findFirst({
        where: { customerId: onePeaceCustomer.id, programId: onePeaceProgram.id },
      });

      // 1. Scan via raw token
      const resToken = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: onePeaceSession.sessionToken,
        body: { barcode: maxfitPassToken },
      });

      assert.equal(resToken.status, 200);
      assert.equal(resToken.body.registered, false);
      assert.equal(resToken.body.message, 'This customer is not registered with this business.');
      assert.equal(resToken.body.canEnroll, true);
      assert.equal(resToken.body.customer, null);
      // Suggested phone should be populated from external customer record for convenient enrollment
      assert.equal(resToken.body.suggestedPhone, maxfitCustomer.phone);

      // 2. Scan via full URL
      const resUrl = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: onePeaceSession.sessionToken,
        body: { barcode: maxfitPassUrl },
      });

      assert.equal(resUrl.status, 200);
      assert.equal(resUrl.body.registered, false);
      assert.equal(resUrl.body.message, 'This customer is not registered with this business.');
      assert.equal(resUrl.body.customer, null);

      // Verify no records mutated in One Peace Cafe
      const afterOnePeaceCard = await prisma.loyaltyCard.findFirst({
        where: { customerId: onePeaceCustomer.id, programId: onePeaceProgram.id },
      });
      assert.equal(
        afterOnePeaceCard?.stampsCollected ?? 0,
        initialOnePeaceCard?.stampsCollected ?? 0,
        'One Peace Cafe stamps must not be mutated'
      );
    });

    // =========================================================================
    // TEST C: Scan One Peace Cafe customer pass while authorized to One Peace Cafe
    // Expected: Existing behavior continues to work.
    // =========================================================================
    await t.test('Test C: Scan One Peace Cafe customer pass while authorized to One Peace Cafe', async () => {
      // 1. Scan via raw token
      const resToken = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: onePeaceSession.sessionToken,
        body: { barcode: onePeacePassToken },
      });

      assert.equal(resToken.status, 200);
      assert.equal(resToken.body.registered, true);
      assert.equal(resToken.body.customer.id, onePeaceCustomer.id);
      assert.equal(resToken.body.customer.name, onePeaceCustomer.name);
      assert.equal(resToken.body.customer.phone, onePeaceCustomer.phone);

      // 2. Scan via full URL
      const resUrl = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: onePeaceSession.sessionToken,
        body: { barcode: onePeacePassUrl },
      });

      assert.equal(resUrl.status, 200);
      assert.equal(resUrl.body.registered, true);
      assert.equal(resUrl.body.customer.id, onePeaceCustomer.id);
      assert.equal(resUrl.body.customer.name, onePeaceCustomer.name);
    });

    // =========================================================================
    // TEST D: Change or forge a business ID in request or URL
    // Expected: Backend strictly uses session tenant context; ignores forged ID
    // or rejects unauthorized cross-tenant operations.
    // =========================================================================
    await t.test('Test D: Change or forge a business ID in request or URL', async () => {
      // 1. Send forged businessId in body while authenticated as One Peace Cafe
      const resForgedBody = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: onePeaceSession.sessionToken,
        body: {
          barcode: maxfitPassToken,
          businessId: maxfitBusiness.id, // Forged businessId!
        },
      });

      // Backend derives context from verified session (One Peace Cafe), NOT client body
      assert.equal(resForgedBody.status, 200);
      assert.equal(resForgedBody.body.registered, false);
      assert.equal(resForgedBody.body.message, 'This customer is not registered with this business.');

      // 2. Attempt unauthorized tenant switch to Maxfit by One Peace Cafe user (who lacks membership)
      const resUnauthorizedSwitch = await apiRequest(baseUrl, '/api/auth/switch-tenant', {
        method: 'POST',
        token: onePeaceSession.sessionToken,
        body: {
          businessId: maxfitBusiness.id,
        },
      });

      assert.equal(resUnauthorizedSwitch.status, 403);
      assert.match(
        resUnauthorizedSwitch.body.error,
        /not hold an active membership/i
      );
    });

    // =========================================================================
    // TEST E: Switch between authorized businesses using existing tenant-switch
    // Expected: The result must use the newly verified business context, not stale state.
    // =========================================================================
    await t.test('Test E: Switch between authorized businesses and scan again', async () => {
      const ts = Date.now();
      // Create a test user with active staff memberships in BOTH businesses
      const multiUser = await prisma.user.create({
        data: {
          email: `multi.staff.${ts}@example.com`,
          name: 'Multi Staff',
          passwordHash: 'dummy',
          status: 'ACTIVE',
        },
      });

      const role = await prisma.role.findFirst({ where: { name: 'OWNER' } });

      await prisma.staffMembership.create({
        data: {
          businessId: onePeaceBusiness.id,
          userId: multiUser.id,
          roleId: role!.id,
          status: 'ACTIVE',
        },
      });

      await prisma.staffMembership.create({
        data: {
          businessId: maxfitBusiness.id,
          userId: multiUser.id,
          roleId: role!.id,
          status: 'ACTIVE',
        },
      });

      // Start session in One Peace Cafe
      const multiSession = await createSession(multiUser.id, onePeaceBusiness.id);

      // Step 1: In One Peace Cafe, scanning Maxfit Pass returns unregistered
      const scanInPeace = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: multiSession.sessionToken,
        body: { barcode: maxfitPassToken },
      });
      assert.equal(scanInPeace.body.registered, false);

      // Step 2: Switch tenant to Maxfit Fitness
      const switchRes = await apiRequest(baseUrl, '/api/auth/switch-tenant', {
        method: 'POST',
        token: multiSession.sessionToken,
        body: { businessId: maxfitBusiness.id },
      });
      assert.equal(switchRes.status, 200);
      assert.equal(switchRes.body.currentBusiness.id, maxfitBusiness.id);

      // Step 3: Scan Maxfit pass again with SAME session token -> NOW RESOLVES!
      const scanInMaxfit = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: multiSession.sessionToken,
        body: { barcode: maxfitPassToken },
      });
      assert.equal(scanInMaxfit.status, 200);
      assert.equal(scanInMaxfit.body.registered, true);
      assert.equal(scanInMaxfit.body.customer.id, maxfitCustomer.id);
      assert.equal(scanInMaxfit.body.customer.name, maxfitCustomer.name);

      // Step 4: Switch back to One Peace Cafe
      const switchBackRes = await apiRequest(baseUrl, '/api/auth/switch-tenant', {
        method: 'POST',
        token: multiSession.sessionToken,
        body: { businessId: onePeaceBusiness.id },
      });
      assert.equal(switchBackRes.status, 200);
      assert.equal(switchBackRes.body.currentBusiness.id, onePeaceBusiness.id);

      // Step 5: Scanning Maxfit pass is immediately rejected again (no stale state)
      const scanInPeaceAgain = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: multiSession.sessionToken,
        body: { barcode: maxfitPassToken },
      });
      assert.equal(scanInPeaceAgain.body.registered, false);

      // Step 6: Scanning One Peace Cafe pass resolves One Peace Cafe customer
      const scanPeaceInPeace = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: multiSession.sessionToken,
        body: { barcode: onePeacePassToken },
      });
      assert.equal(scanPeaceInPeace.body.registered, true);
      assert.equal(scanPeaceInPeace.body.customer.id, onePeaceCustomer.id);
    });

    // =========================================================================
    // TEST F: Database mutations use correct business ID; no wrong mutations
    // Expected: Foreign customer mutations fail; verified business mutations
    // strictly update that business and never touch foreign records.
    // =========================================================================
    await t.test('Test F: Verify database mutations enforce strict business boundaries', async () => {
      // Snapshot state before mutation attempt
      const maxfitCustomerBefore = await prisma.customer.findUnique({
        where: { id: maxfitCustomer.id },
      });
      const onePeaceCustomerBefore = await prisma.customer.findUnique({
        where: { id: onePeaceCustomer.id },
      });

      // 1. Attempt to award stamps in One Peace Cafe using Maxfit's customer ID
      const awardCrossRes = await apiRequest(baseUrl, '/api/business/loyalty/award-stamp', {
        method: 'POST',
        token: onePeaceSession.sessionToken,
        body: {
          customerId: maxfitCustomer.id, // Customer belongs to Maxfit!
          stampsToAdd: 2,
        },
      });

      // Must fail with error
      assert.ok(awardCrossRes.status >= 400);
      assert.match(awardCrossRes.body.error, /Customer not found/i);

      // Verify zero changes to Maxfit customer in DB
      const maxfitCustomerAfterFail = await prisma.customer.findUnique({
        where: { id: maxfitCustomer.id },
      });
      assert.equal(
        maxfitCustomerAfterFail?.stampsBalance,
        maxfitCustomerBefore?.stampsBalance,
        'Maxfit customer stamps balance must remain unchanged'
      );

      // 2. Legitimate award in One Peace Cafe for One Peace customer
      const awardLegitRes = await apiRequest(baseUrl, '/api/business/loyalty/award-stamp', {
        method: 'POST',
        token: onePeaceSession.sessionToken,
        body: {
          customerId: onePeaceCustomer.id,
          stampsToAdd: 1,
        },
      });

      assert.equal(awardLegitRes.status, 200);

      // Verify One Peace customer received 1 stamp
      const onePeaceCustomerAfterLegit = await prisma.customer.findUnique({
        where: { id: onePeaceCustomer.id },
      });
      assert.equal(
        onePeaceCustomerAfterLegit?.stampsBalance,
        (onePeaceCustomerBefore?.stampsBalance ?? 0) + 1,
        'One Peace Cafe customer must receive exactly 1 stamp'
      );

      // Verify Maxfit customer remained completely untouched
      const maxfitCustomerFinal = await prisma.customer.findUnique({
        where: { id: maxfitCustomer.id },
      });
      assert.equal(
        maxfitCustomerFinal?.stampsBalance,
        maxfitCustomerBefore?.stampsBalance,
        'Maxfit customer must remain completely untouched after One Peace mutation'
      );

      // Clean up the 1 stamp added to One Peace customer to preserve exact original data
      await prisma.customer.update({
        where: { id: onePeaceCustomer.id },
        data: {
          stampsBalance: onePeaceCustomerBefore?.stampsBalance ?? 0,
          totalVisits: onePeaceCustomerBefore?.totalVisits ?? 0,
        },
      });
      const card = await prisma.loyaltyCard.findFirst({
        where: { customerId: onePeaceCustomer.id, programId: onePeaceProgram.id },
      });
      if (card && card.stampsCollected > 0) {
        await prisma.loyaltyCard.update({
          where: { id: card.id },
          data: { stampsCollected: { decrement: 1 } },
        });
      }
    });

  } finally {
    await serverCtx.stop();
  }
});
