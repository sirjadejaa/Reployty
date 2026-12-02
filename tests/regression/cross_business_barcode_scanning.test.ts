import test from 'node:test';
import assert from 'node:assert/strict';
import { prisma } from '../../src/server/db/client';
import { startTestServer, apiRequest } from '../e2e/test_helpers';
import { createSession } from '../../src/server/auth/sessionService';
import { upsertLoyaltyProgram } from '../../src/server/services/loyaltyService';
import { TenantContext } from '../../src/server/auth/tenantContext';

test('REGRESSION TEST SUITE: Cross-Business Customer Barcode Scanning & Tenant Isolation', async (t) => {
  const serverCtx = await startTestServer();
  const baseUrl = serverCtx.baseUrl;
  const ts = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  try {
    // =========================================================================
    // 0. SETUP: Roles and Permissions Fixtures
    // =========================================================================
    const roleOwner = await prisma.role.findFirst({ where: { name: 'OWNER' } });
    const permLoyaltyView = await prisma.permission.findFirst({ where: { code: 'LOYALTY_VIEW' } });
    const permLoyaltyManage = await prisma.permission.findFirst({ where: { code: 'LOYALTY_MANAGE' } });
    const permCustomersView = await prisma.permission.findFirst({ where: { code: 'CUSTOMERS_VIEW' } });
    const permCustomersEdit = await prisma.permission.findFirst({ where: { code: 'CUSTOMERS_EDIT' } });

    // Custom Staff Role with Full Loyalty & Customer Permissions
    let roleFullStaff = await prisma.role.findFirst({ where: { name: `STAFF_FULL_${ts}` } });
    if (!roleFullStaff) {
      roleFullStaff = await prisma.role.create({
        data: {
          name: `STAFF_FULL_${ts}`,
          description: 'Staff with Loyalty and Customer Management',
          rolePermissions: {
            create: [
              { permissionId: permLoyaltyView!.id },
              { permissionId: permLoyaltyManage!.id },
              { permissionId: permCustomersView!.id },
              { permissionId: permCustomersEdit!.id },
            ],
          },
        },
      });
    }

    // Custom View-Only Staff Role (NO LOYALTY_MANAGE)
    let roleViewOnlyStaff = await prisma.role.findFirst({ where: { name: `STAFF_VIEW_ONLY_${ts}` } });
    if (!roleViewOnlyStaff) {
      roleViewOnlyStaff = await prisma.role.create({
        data: {
          name: `STAFF_VIEW_ONLY_${ts}`,
          description: 'Staff with View Only Loyalty Permission',
          rolePermissions: {
            create: [
              { permissionId: permLoyaltyView!.id },
              { permissionId: permCustomersView!.id },
            ],
          },
        },
      });
    }

    // =========================================================================
    // 1. SETUP: Business A (Sunrise Cafe - Stamp Loyalty Program)
    // =========================================================================
    const businessA = await prisma.business.create({
      data: {
        name: `Sunrise Cafe ${ts}`,
        slug: `sunrise-cafe-${ts}`,
        category: 'CAFE',
        status: 'ACTIVE',
        onboardingCompleted: true,
        primaryColor: '#78350F',
      },
    });

    const branchA1 = await prisma.branch.create({
      data: {
        businessId: businessA.id,
        name: 'Main Cafe Roastery',
        code: `BR-A1-${ts.toString().slice(-4)}`,
        isMainBranch: true,
        status: 'ACTIVE',
      },
    });

    const branchA2 = await prisma.branch.create({
      data: {
        businessId: businessA.id,
        name: 'Uptown Kiosk',
        code: `BR-A2-${ts.toString().slice(-4)}`,
        isMainBranch: false,
        status: 'ACTIVE',
      },
    });

    const userOwnerA = await prisma.user.create({
      data: {
        email: `owner.a.${ts}@example.com`,
        name: 'Owner Alice',
        passwordHash: 'dummy',
        status: 'ACTIVE',
      },
    });

    await prisma.staffMembership.create({
      data: {
        businessId: businessA.id,
        userId: userOwnerA.id,
        branchId: branchA1.id,
        roleId: roleOwner!.id,
        status: 'ACTIVE',
      },
    });

    const sessionOwnerA = await createSession(userOwnerA.id, businessA.id);

    // Standard Staff in Business A
    const userStaffA = await prisma.user.create({
      data: {
        email: `staff.a.${ts}@example.com`,
        name: 'Staff Adam',
        passwordHash: 'dummy',
        status: 'ACTIVE',
      },
    });

    await prisma.staffMembership.create({
      data: {
        businessId: businessA.id,
        userId: userStaffA.id,
        branchId: branchA1.id,
        roleId: roleFullStaff.id,
        status: 'ACTIVE',
      },
    });

    const sessionStaffA = await createSession(userStaffA.id, businessA.id);

    // View-Only Staff in Business A
    const userViewOnlyStaffA = await prisma.user.create({
      data: {
        email: `staff.viewonly.a.${ts}@example.com`,
        name: 'Staff ViewOnly',
        passwordHash: 'dummy',
        status: 'ACTIVE',
      },
    });

    await prisma.staffMembership.create({
      data: {
        businessId: businessA.id,
        userId: userViewOnlyStaffA.id,
        branchId: branchA1.id,
        roleId: roleViewOnlyStaff.id,
        status: 'ACTIVE',
      },
    });

    const sessionViewOnlyStaffA = await createSession(userViewOnlyStaffA.id, businessA.id);

    // Inactive Staff in Business A
    const userInactiveStaffA = await prisma.user.create({
      data: {
        email: `staff.inactive.a.${ts}@example.com`,
        name: 'Staff Inactive',
        passwordHash: 'dummy',
        status: 'ACTIVE',
      },
    });

    await prisma.staffMembership.create({
      data: {
        businessId: businessA.id,
        userId: userInactiveStaffA.id,
        branchId: branchA1.id,
        roleId: roleFullStaff.id,
        status: 'DEACTIVATED',
      },
    });

    const sessionInactiveStaffA = await createSession(userInactiveStaffA.id, businessA.id);

    // Suspended User in Business A
    const userSuspendedA = await prisma.user.create({
      data: {
        email: `user.suspended.a.${ts}@example.com`,
        name: 'User Suspended',
        passwordHash: 'dummy',
        status: 'SUSPENDED',
      },
    });

    await prisma.staffMembership.create({
      data: {
        businessId: businessA.id,
        userId: userSuspendedA.id,
        branchId: branchA1.id,
        roleId: roleFullStaff.id,
        status: 'ACTIVE',
      },
    });

    const sessionSuspendedA = await createSession(userSuspendedA.id, businessA.id);

    // Setup Loyalty Program for Business A: STAMP program with 8 target stamps
    const tenantCtxA: TenantContext = {
      user: { id: userOwnerA.id, email: userOwnerA.email, name: userOwnerA.name, isSuperAdmin: false },
      userId: userOwnerA.id,
      userEmail: userOwnerA.email,
      userName: userOwnerA.name,
      isSuperAdmin: false,
      businessId: businessA.id,
      businessName: businessA.name,
      businessCategory: 'CAFE',
      roleName: 'OWNER',
      permissions: new Set(['*']),
      hasPermission: () => true,
      isOwner: true,
    } as any;

    const programA = await upsertLoyaltyProgram(tenantCtxA, {
      name: 'Sunrise Coffee Stamp Club',
      type: 'STAMP',
      targetStamps: 8,
      rewardTitle: 'Free Signature Cappuccino',
      status: 'ACTIVE',
    });

    // =========================================================================
    // 2. SETUP: Business B (Luxe Salon - Points Loyalty Program)
    // =========================================================================
    const businessB = await prisma.business.create({
      data: {
        name: `Luxe Salon ${ts}`,
        slug: `luxe-salon-${ts}`,
        category: 'SALON',
        status: 'ACTIVE',
        onboardingCompleted: true,
        primaryColor: '#831843',
      },
    });

    const branchB1 = await prisma.branch.create({
      data: {
        businessId: businessB.id,
        name: 'Downtown Styling Bar',
        code: `BR-B1-${ts.toString().slice(-4)}`,
        isMainBranch: true,
        status: 'ACTIVE',
      },
    });

    const userOwnerB = await prisma.user.create({
      data: {
        email: `owner.b.${ts}@example.com`,
        name: 'Owner Bella',
        passwordHash: 'dummy',
        status: 'ACTIVE',
      },
    });

    await prisma.staffMembership.create({
      data: {
        businessId: businessB.id,
        userId: userOwnerB.id,
        branchId: branchB1.id,
        roleId: roleOwner!.id,
        status: 'ACTIVE',
      },
    });

    const sessionOwnerB = await createSession(userOwnerB.id, businessB.id);

    const tenantCtxB: TenantContext = {
      user: { id: userOwnerB.id, email: userOwnerB.email, name: userOwnerB.name, isSuperAdmin: false },
      userId: userOwnerB.id,
      userEmail: userOwnerB.email,
      userName: userOwnerB.name,
      isSuperAdmin: false,
      businessId: businessB.id,
      businessName: businessB.name,
      businessCategory: 'SALON',
      roleName: 'OWNER',
      permissions: new Set(['*']),
      hasPermission: () => true,
      isOwner: true,
    } as any;

    const programB = await upsertLoyaltyProgram(tenantCtxB, {
      name: 'Luxe VIP Beauty Rewards',
      type: 'POINTS',
      pointsPerCurrencyMinor: 1000,
      rewardTitle: '₹200 Off Salon Services',
      status: 'ACTIVE',
    });

    // =========================================================================
    // 3. SETUP: Customer Entities & Loyalty Cards
    // =========================================================================

    // Customer 1: Alice (Member of Business A ONLY)
    const phoneAlice = `+1555100${ts.toString().slice(-4)}`;
    const customerAlice = await prisma.customer.create({
      data: {
        businessId: businessA.id,
        branchId: branchA1.id,
        name: 'Alice Wonder',
        phone: phoneAlice,
        stampsBalance: 2,
        pointsBalance: 0,
        totalVisits: 3,
      },
    });

    const cardAlice = await prisma.loyaltyCard.create({
      data: {
        businessId: businessA.id,
        customerId: customerAlice.id,
        programId: programA.id,
        stampsCollected: 2,
        totalStampsNeeded: 8,
        pointsBalance: 0,
        status: 'ACTIVE',
      },
    });

    // Customer 2: Bob (Member of Business B ONLY)
    const phoneBob = `+1555200${ts.toString().slice(-4)}`;
    const customerBob = await prisma.customer.create({
      data: {
        businessId: businessB.id,
        branchId: branchB1.id,
        name: 'Bob Builder',
        phone: phoneBob,
        stampsBalance: 0,
        pointsBalance: 150,
        totalVisits: 5,
      },
    });

    const cardBob = await prisma.loyaltyCard.create({
      data: {
        businessId: businessB.id,
        customerId: customerBob.id,
        programId: programB.id,
        stampsCollected: 0,
        totalStampsNeeded: 10,
        pointsBalance: 150,
        status: 'ACTIVE',
      },
    });

    // Customer 3: Charlie (Member of BOTH Business A and Business B with the same phone)
    const phoneCharlie = `+1555300${ts.toString().slice(-4)}`;

    const customerCharlieA = await prisma.customer.create({
      data: {
        businessId: businessA.id,
        branchId: branchA1.id,
        name: 'Charlie Dual',
        phone: phoneCharlie,
        stampsBalance: 4,
        pointsBalance: 0,
        totalVisits: 6,
      },
    });

    const cardCharlieA = await prisma.loyaltyCard.create({
      data: {
        businessId: businessA.id,
        customerId: customerCharlieA.id,
        programId: programA.id,
        stampsCollected: 4,
        totalStampsNeeded: 8,
        pointsBalance: 0,
        status: 'ACTIVE',
      },
    });

    const customerCharlieB = await prisma.customer.create({
      data: {
        businessId: businessB.id,
        branchId: branchB1.id,
        name: 'Charlie Dual',
        phone: phoneCharlie,
        stampsBalance: 0,
        pointsBalance: 500,
        totalVisits: 8,
      },
    });

    const cardCharlieB = await prisma.loyaltyCard.create({
      data: {
        businessId: businessB.id,
        customerId: customerCharlieB.id,
        programId: programB.id,
        stampsCollected: 0,
        totalStampsNeeded: 10,
        pointsBalance: 500,
        status: 'ACTIVE',
      },
    });

    // =========================================================================
    // TEST 1: Business A staff scans a customer enrolled with Business A
    // =========================================================================
    await t.test('1. Business A staff scans customer enrolled with Business A: authorized workflow succeeds', async () => {
      // 1.1 Scan via Opaque Pass Token
      const passTokenA = `REP:PASS:${businessA.id}:${customerAlice.id}`;
      const scanRes1 = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: { barcode: passTokenA },
      });

      assert.equal(scanRes1.status, 200);
      assert.equal(scanRes1.body.registered, true);
      assert.equal(scanRes1.body.customer.id, customerAlice.id);
      assert.equal(scanRes1.body.customer.name, 'Alice Wonder');
      assert.equal(scanRes1.body.customer.phone, phoneAlice);
      assert.equal(scanRes1.body.customer.stampsBalance, 2);
      assert.equal(scanRes1.body.customer.activeProgramType, 'STAMP');
      assert.equal(scanRes1.body.customer.card.stampsCollected, 2);

      // 1.2 Scan via URL containing pass and customer parameter
      const scanUrl = `https://reployty.com/#terminal?pass=${encodeURIComponent(passTokenA)}&customer=${encodeURIComponent(phoneAlice)}`;
      const scanRes2 = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: { barcode: scanUrl },
      });

      assert.equal(scanRes2.status, 200);
      assert.equal(scanRes2.body.registered, true);
      assert.equal(scanRes2.body.customer.id, customerAlice.id);

      // 1.3 Perform authorized loyalty mutation: Award 1 stamp
      const awardRes = await apiRequest(baseUrl, '/api/business/loyalty/award-stamp', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: {
          customerId: customerAlice.id,
          stampsToAdd: 1,
          idempotencyKey: `award_alice_1_${ts}`,
        },
      });

      assert.equal(awardRes.status, 200);
      assert.equal(awardRes.body.card?.stampsCollected ?? awardRes.body.stampsCollected, 3);

      // Verify Database state
      const dbCustomerAlice = await prisma.customer.findUnique({ where: { id: customerAlice.id } });
      const dbCardAlice = await prisma.loyaltyCard.findUnique({ where: { id: cardAlice.id } });
      assert.equal(dbCustomerAlice!.stampsBalance, 3);
      assert.equal(dbCardAlice!.stampsCollected, 3);
    });

    // =========================================================================
    // TEST 2: Business B staff scans a customer enrolled with Business B
    // =========================================================================
    await t.test('2. Business B staff scans customer enrolled with Business B: authorized workflow succeeds', async () => {
      const passTokenB = `REP:PASS:${businessB.id}:${customerBob.id}`;
      const scanRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: sessionOwnerB.sessionToken,
        body: { barcode: passTokenB },
      });

      assert.equal(scanRes.status, 200);
      assert.equal(scanRes.body.registered, true);
      assert.equal(scanRes.body.customer.id, customerBob.id);
      assert.equal(scanRes.body.customer.name, 'Bob Builder');
      assert.equal(scanRes.body.customer.pointsBalance, 150);
      assert.equal(scanRes.body.customer.activeProgramType, 'POINTS');

      // Award points at Business B (50 points = ₹500 = 50,000 minor units at 1000 per point)
      const awardRes = await apiRequest(baseUrl, '/api/business/loyalty/award-points', {
        method: 'POST',
        token: sessionOwnerB.sessionToken,
        body: {
          customerId: customerBob.id,
          purchaseAmountMinor: 50000,
          idempotencyKey: `award_bob_points_${ts}`,
        },
      });

      assert.equal(awardRes.status, 200);
      assert.equal(awardRes.body.card?.pointsBalance ?? awardRes.body.pointsBalance, 200);

      // Verify DB state
      const dbCustomerBob = await prisma.customer.findUnique({ where: { id: customerBob.id } });
      assert.equal(dbCustomerBob!.pointsBalance, 200);
    });

    // =========================================================================
    // TEST 3: Customer belongs to both businesses (Charlie)
    // =========================================================================
    await t.test('3. Customer belongs to both businesses: each business sees and modifies ONLY its own loyalty records', async () => {
      // 3.1 Charlie presents Business A's pass at Business A:
      const charlieCafePass = `REP:PASS:${businessA.id}:${customerCharlieA.id}`;
      const scanCafeRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: { barcode: charlieCafePass },
      });

      assert.equal(scanCafeRes.status, 200);
      assert.equal(scanCafeRes.body.registered, true);
      // Must resolve to Charlie's Business A record!
      assert.equal(scanCafeRes.body.customer.id, customerCharlieA.id);
      assert.equal(scanCafeRes.body.customer.activeProgramType, 'STAMP');
      assert.equal(scanCafeRes.body.customer.stampsBalance, 4);

      // Award stamp at Business A
      const awardCafeRes = await apiRequest(baseUrl, '/api/business/loyalty/award-stamp', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: {
          customerId: customerCharlieA.id,
          stampsToAdd: 1,
          idempotencyKey: `award_charlie_cafe_${ts}`,
        },
      });

      assert.equal(awardCafeRes.status, 200);
      assert.equal(awardCafeRes.body.card?.stampsCollected ?? awardCafeRes.body.stampsCollected, 5);

      // Verify DB state: Business A stamps incremented, Business B points UNTOUCHED
      const dbCharlieA = await prisma.customer.findUnique({ where: { id: customerCharlieA.id } });
      const dbCharlieBAfterCafe = await prisma.customer.findUnique({ where: { id: customerCharlieB.id } });
      assert.equal(dbCharlieA!.stampsBalance, 5);
      assert.equal(dbCharlieBAfterCafe!.pointsBalance, 500, 'Business B points must remain unchanged when Business A awards stamps');

      // 3.2 If Charlie accidentally presents Business A's pass at Business B:
      // Business B must NOT silently hijack or resolve Business A's pass!
      const crossScanRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: sessionOwnerB.sessionToken,
        body: { barcode: charlieCafePass },
      });

      assert.equal(crossScanRes.status, 200);
      assert.equal(crossScanRes.body.registered, false);
      assert.equal(crossScanRes.body.message, 'This customer is not registered with this business.');
      assert.equal(crossScanRes.body.customer, null);

      // 3.3 Now Charlie presents Business B's own pass at Business B:
      const charlieSalonPass = `REP:PASS:${businessB.id}:${customerCharlieB.id}`;
      const scanSalonRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: sessionOwnerB.sessionToken,
        body: { barcode: charlieSalonPass },
      });

      assert.equal(scanSalonRes.status, 200);
      assert.equal(scanSalonRes.body.registered, true);
      // Must resolve to Charlie's Business B record!
      assert.equal(scanSalonRes.body.customer.id, customerCharlieB.id);
      assert.equal(scanSalonRes.body.customer.activeProgramType, 'POINTS');
      assert.equal(scanSalonRes.body.customer.pointsBalance, 500);

      // Award points at Business B (20 points = 20,000 minor units)
      const awardSalonRes = await apiRequest(baseUrl, '/api/business/loyalty/award-points', {
        method: 'POST',
        token: sessionOwnerB.sessionToken,
        body: {
          customerId: customerCharlieB.id,
          purchaseAmountMinor: 20000,
          idempotencyKey: `award_charlie_salon_${ts}`,
        },
      });

      assert.equal(awardSalonRes.status, 200);
      assert.equal(awardSalonRes.body.card?.pointsBalance ?? awardSalonRes.body.pointsBalance, 520);

      // Verify DB state: Business B points incremented, Business A stamps UNTOUCHED
      const dbCharlieAAfterSalon = await prisma.customer.findUnique({ where: { id: customerCharlieA.id } });
      const dbCharlieBFinal = await prisma.customer.findUnique({ where: { id: customerCharlieB.id } });
      assert.equal(dbCharlieBFinal!.pointsBalance, 520);
      assert.equal(dbCharlieAAfterSalon!.stampsBalance, 5, 'Business A stamps must remain unchanged when Business B awards points');
    });

    // =========================================================================
    // TEST 4: Business A scans a customer who has NO Business A membership
    // =========================================================================
    await t.test('4. Business A scans a barcode for a customer who has no Business A membership: no mutation, clear unregistered message', async () => {
      // Bob is enrolled ONLY in Business B
      const bobBarcode = `REP:PASS:${businessB.id}:${customerBob.id}`;

      const scanRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: { barcode: bobBarcode },
      });

      assert.equal(scanRes.status, 200);
      assert.equal(scanRes.body.registered, false);
      assert.equal(scanRes.body.message, 'This customer is not registered with this business.');
      assert.equal(scanRes.body.canEnroll, true);
      assert.equal(scanRes.body.suggestedPhone, phoneBob);
      assert.equal(scanRes.body.customer, null);

      // Ensure no Business B private data (points, rewards, transactions) leaked
      assert.equal(scanRes.body.pointsBalance, undefined);
      assert.equal(scanRes.body.stampsBalance, undefined);
      assert.equal(scanRes.body.card, undefined);

      // Verify DB state: Bob's record in Business B was not modified
      const dbBob = await prisma.customer.findUnique({ where: { id: customerBob.id } });
      assert.equal(dbBob!.pointsBalance, 200);
      assert.equal(dbBob!.stampsBalance, 0);

      // Also ensure Bob does not exist in Business A
      const bobInA = await prisma.customer.findFirst({
        where: { businessId: businessA.id, phone: phoneBob },
      });
      assert.equal(bobInA, null, 'No customer record should be automatically created in Business A');
    });

    // =========================================================================
    // TEST 5: Business A attempts to use a forged Business B identifier
    // =========================================================================
    await t.test('5. Business A attempts to use a forged Business B identifier: access denied', async () => {
      // 5.1 Staff A tries to award stamps to Bob using Bob's Business B customer ID
      const forgedAwardRes = await apiRequest(baseUrl, '/api/business/loyalty/award-stamp', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: {
          customerId: customerBob.id,
          stampsToAdd: 1,
        },
      });

      assert.ok([400, 404].includes(forgedAwardRes.status));
      assert.equal(forgedAwardRes.body.code, 'CUSTOMER_NOT_FOUND');

      // 5.2 Staff A tries to pass a forged businessId in request body to override active business
      const forgedTenantRes = await apiRequest(baseUrl, '/api/business/loyalty/award-stamp', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: {
          businessId: businessB.id,
          customerId: customerBob.id,
          stampsToAdd: 1,
        },
      });

      assert.ok([400, 404].includes(forgedTenantRes.status));
      assert.equal(forgedTenantRes.body.code, 'CUSTOMER_NOT_FOUND');

      // Verify Bob was not mutated in DB
      const dbBob = await prisma.customer.findUnique({ where: { id: customerBob.id } });
      assert.equal(dbBob!.pointsBalance, 200);
      assert.equal(dbBob!.stampsBalance, 0);
    });

    // =========================================================================
    // TEST 6: Unauthorized staff role attempts restricted loyalty operation
    // =========================================================================
    await t.test('6. Unauthorized staff role attempts restricted loyalty operation: access is denied', async () => {
      // ViewOnly Staff has LOYALTY_VIEW, but NOT LOYALTY_MANAGE
      const scanRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: sessionViewOnlyStaffA.sessionToken,
        body: { barcode: `REP:PASS:${businessA.id}:${customerAlice.id}` },
      });
      assert.equal(scanRes.status, 200, 'Staff with LOYALTY_VIEW is permitted to scan');

      // But attempting to award stamps must be denied with 403 FORBIDDEN_PERMISSION
      const awardRes = await apiRequest(baseUrl, '/api/business/loyalty/award-stamp', {
        method: 'POST',
        token: sessionViewOnlyStaffA.sessionToken,
        body: {
          customerId: customerAlice.id,
          stampsToAdd: 1,
        },
      });

      assert.equal(awardRes.status, 403);
      assert.equal(awardRes.body.code, 'FORBIDDEN_PERMISSION');

      // Verify Alice stamps in DB did not change
      const dbAlice = await prisma.customer.findUnique({ where: { id: customerAlice.id } });
      assert.equal(dbAlice!.stampsBalance, 3);
    });

    // =========================================================================
    // TEST 7: Inactive staff membership or suspended user
    // =========================================================================
    await t.test('7. Inactive staff membership or suspended user: access is denied', async () => {
      // Inactive staff membership
      const inactiveRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: sessionInactiveStaffA.sessionToken,
        body: { barcode: `REP:PASS:${businessA.id}:${customerAlice.id}` },
      });
      assert.ok([401, 403, 404].includes(inactiveRes.status));

      // Suspended user
      const suspendedRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: sessionSuspendedA.sessionToken,
        body: { barcode: `REP:PASS:${businessA.id}:${customerAlice.id}` },
      });
      assert.ok([401, 403].includes(suspendedRes.status));
    });

    // =========================================================================
    // TEST 8: Invalid, unknown, or ambiguous barcode
    // =========================================================================
    await t.test('8. Invalid, unknown, or ambiguous barcode: no data leakage or mutation', async () => {
      // 8.1 Random malformed string
      const invalidRes1 = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: { barcode: 'INVALID_GARBAGE_TOKEN_12345' },
      });
      assert.equal(invalidRes1.status, 400);
      assert.equal(invalidRes1.body.code, 'INVALID_BARCODE');
      assert.equal(invalidRes1.body.registered, false);

      // 8.2 Empty string
      const invalidRes2 = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: { barcode: '   ' },
      });
      assert.equal(invalidRes2.status, 400);
      assert.equal(invalidRes2.body.code, 'INVALID_BARCODE');

      // 8.3 Non-existent UUID
      const fakeUuid = '00000000-0000-0000-0000-000000000000';
      const invalidRes3 = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: { barcode: fakeUuid },
      });
      assert.equal(invalidRes3.status, 400);
      assert.equal(invalidRes3.body.registered, false);
      assert.equal(invalidRes3.body.code, 'INVALID_BARCODE');
    });

    // =========================================================================
    // TEST 9: Repeated scan and retry idempotency
    // =========================================================================
    await t.test('9. Repeated scan or retry: idempotency prevents duplicate mutations', async () => {
      const idempKey = `retry_stamp_test_${ts}`;

      // First call
      const res1 = await apiRequest(baseUrl, '/api/business/loyalty/award-stamp', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: {
          customerId: customerAlice.id,
          stampsToAdd: 1,
          idempotencyKey: idempKey,
        },
      });
      assert.equal(res1.status, 200);
      assert.equal(res1.body.card?.stampsCollected ?? res1.body.stampsCollected, 4);

      // Second call with same idempotency key (simulating network retry)
      const res2 = await apiRequest(baseUrl, '/api/business/loyalty/award-stamp', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: {
          customerId: customerAlice.id,
          stampsToAdd: 1,
          idempotencyKey: idempKey,
        },
      });
      assert.equal(res2.status, 200);
      assert.equal(res2.body.card?.stampsCollected ?? res2.body.stampsCollected, 4, 'Stamps must not be incremented twice on retry');

      // Verify DB state: Alice stamps must be 4, not 5
      const dbAlice = await prisma.customer.findUnique({ where: { id: customerAlice.id } });
      assert.equal(dbAlice!.stampsBalance, 4);
    });

    // =========================================================================
    // TEST 10: Branch-scoped permissions enforcement
    // =========================================================================
    await t.test('10. Branch-scoped validation: foreign branches are rejected', async () => {
      // Attempting to award stamps specifying Branch B1 (which belongs to Business B)
      const branchRes = await apiRequest(baseUrl, '/api/business/loyalty/award-stamp', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: {
          customerId: customerAlice.id,
          branchId: branchB1.id,
          stampsToAdd: 1,
        },
      });

      assert.ok([400, 404].includes(branchRes.status));
      assert.equal(branchRes.body.code, 'BRANCH_NOT_FOUND');
    });

    // =========================================================================
    // TEST 11: Legitimate Customer Enrollment flow
    // =========================================================================
    await t.test('11. Legitimate customer enrollment flow: enrolls customer into active business without cross-business leakage', async () => {
      // Bob visits Business A and wants to enroll
      const enrollRes = await apiRequest(baseUrl, '/api/business/customers', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: {
          name: 'Bob Builder',
          phone: phoneBob,
          marketingConsent: true,
        },
      });

      assert.equal(enrollRes.status, 201);
      assert.equal(enrollRes.body.name, 'Bob Builder');
      assert.equal(enrollRes.body.businessId, businessA.id);

      const newBobInAId = enrollRes.body.id;

      // Now Business A staff scans Bob's Business A pass
      const scanRes = await apiRequest(baseUrl, '/api/business/loyalty/scan', {
        method: 'POST',
        token: sessionStaffA.sessionToken,
        body: { barcode: `REP:PASS:${businessA.id}:${newBobInAId}` },
      });

      assert.equal(scanRes.status, 200);
      assert.equal(scanRes.body.registered, true);
      assert.equal(scanRes.body.customer.id, newBobInAId);
      assert.equal(scanRes.body.customer.stampsBalance, 0);

      // Verify Bob's Business B points are still completely intact at 200!
      const dbBobInB = await prisma.customer.findUnique({ where: { id: customerBob.id } });
      assert.equal(dbBobInB!.pointsBalance, 200);
    });

    // =========================================================================
    // TEST 12: Existing customer search / barcode flows continue to work
    // =========================================================================
    await t.test('12. Existing customer lookup flows continue to work without regression', async () => {
      // 12.1 Search by phone in Business A
      const searchRes1 = await apiRequest(baseUrl, `/api/business/loyalty/customers?search=${encodeURIComponent(phoneAlice)}`, {
        method: 'GET',
        token: sessionStaffA.sessionToken,
      });
      assert.equal(searchRes1.status, 200);
      assert.ok(Array.isArray(searchRes1.body));
      assert.equal(searchRes1.body.length, 1);
      assert.equal(searchRes1.body[0].id, customerAlice.id);

      // 12.2 Search by UUID in Business A
      const searchRes2 = await apiRequest(baseUrl, `/api/business/loyalty/customers?search=${encodeURIComponent(customerAlice.id)}`, {
        method: 'GET',
        token: sessionStaffA.sessionToken,
      });
      assert.equal(searchRes2.status, 200);
      assert.equal(searchRes2.body.length, 1);
      assert.equal(searchRes2.body[0].id, customerAlice.id);

      // 12.3 GET /api/business/loyalty/scan?barcode=... works equivalently to POST
      const getScanRes = await apiRequest(baseUrl, `/api/business/loyalty/scan?barcode=${encodeURIComponent(`REP:PASS:${businessA.id}:${customerAlice.id}`)}`, {
        method: 'GET',
        token: sessionStaffA.sessionToken,
      });
      assert.equal(getScanRes.status, 200);
      assert.equal(getScanRes.body.registered, true);
      assert.equal(getScanRes.body.customer.id, customerAlice.id);
    });
  } finally {
    await serverCtx.stop();
  }
});
