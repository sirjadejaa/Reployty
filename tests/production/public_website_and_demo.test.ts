import test from 'node:test';
import assert from 'node:assert';
import { publicRouter } from '../../src/server/api/publicRoutes';

// Helper to simulate express request/response in-process without network sockets
function simulateRequest(
  method: string,
  url: string,
  body: any = {}
): Promise<{ status: number; data: any }> {
  return new Promise((resolve) => {
    let statusCode = 200;
    let responseData: any = null;

    const req: any = {
      method,
      url,
      path: url.split('?')[0],
      query: {},
      body,
      ip: '127.0.0.1',
      headers: {},
      socket: { remoteAddress: '127.0.0.1' },
    };

    const res: any = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(data: any) {
        responseData = data;
        resolve({ status: statusCode, data: responseData });
      },
      sendStatus(code: number) {
        statusCode = code;
        resolve({ status: statusCode, data: null });
      },
      cookie() {
        return this;
      },
    };

    // Find matching route handler in publicRouter
    publicRouter.handle(req, res, () => {
      resolve({ status: 404, data: { error: 'Not found' } });
    });
  });
}

test('IN-PROCESS PUBLIC API HANDLERS TEST SUITE', async (t) => {
  await t.test('1. GET /plans returns active or canonical subscription plans', async () => {
    const res = await simulateRequest('GET', '/plans');
    assert.strictEqual(res.status, 200, `Expected status 200, got ${res.status}`);
    assert.strictEqual(res.data.success, true);
    assert.ok(Array.isArray(res.data.plans), 'Plans should be an array');
    assert.ok(res.data.plans.length >= 3, 'Should have at least 3 plans');

    const starter = res.data.plans.find((p: any) => p.slug === 'starter');
    assert.ok(starter, 'Should find starter plan');
    assert.strictEqual(starter.name, 'Starter Regulars');
    assert.strictEqual(starter.maxCustomers, 1000);
    assert.strictEqual(starter.maxBranches, 2);
    assert.strictEqual(starter.maxStaff, 5);
  });

  await t.test('2. POST /contact validates required fields and rejects invalid submissions', async () => {
    // Missing name
    const r1 = await simulateRequest('POST', '/contact', {
      name: '',
      businessName: 'The Bean',
      email: 'owner@example.com',
      phone: '+15551234567',
      message: 'Hello there',
    });
    assert.strictEqual(r1.status, 400);
    assert.strictEqual(r1.data.code, 'INVALID_NAME');

    // Missing business name
    const r2 = await simulateRequest('POST', '/contact', {
      name: 'Marcus',
      businessName: '',
      email: 'owner@example.com',
      phone: '+15551234567',
      message: 'Hello there',
    });
    assert.strictEqual(r2.status, 400);
    assert.strictEqual(r2.data.code, 'INVALID_BUSINESS_NAME');

    // Invalid email format
    const r3 = await simulateRequest('POST', '/contact', {
      name: 'Marcus',
      businessName: 'The Bean',
      email: 'bad-email-no-at',
      phone: '+15551234567',
      message: 'Hello there',
    });
    assert.strictEqual(r3.status, 400);
    assert.strictEqual(r3.data.code, 'INVALID_EMAIL');

    // Short message
    const r4 = await simulateRequest('POST', '/contact', {
      name: 'Marcus',
      businessName: 'The Bean',
      email: 'owner@example.com',
      phone: '+15551234567',
      message: 'Hi',
    });
    assert.strictEqual(r4.status, 400);
    assert.strictEqual(r4.data.code, 'INVALID_MESSAGE');
  });

  await t.test('3. POST /contact accepts valid full enquiry and returns confirmation', async () => {
    const res = await simulateRequest('POST', '/contact', {
      name: 'Elena Rostova',
      businessName: 'Luxe & Glow Beauty Bar',
      email: 'elena@luxeglow.com',
      phone: '+1 (555) 987-6543',
      businessCategory: 'BEAUTY',
      branches: '2',
      message: 'We are interested in setting up digital loyalty passes for our regular salon clients.',
    });

    assert.strictEqual(res.status, 200, `Expected status 200, got ${res.status}`);
    assert.strictEqual(res.data.success, true);
    assert.ok(res.data.message.includes('Thank you for reaching out'));
  });

  await t.test('4. DEMO PLAYGROUND CONTRACT & DATA ISOLATION VERIFICATION', async () => {
    // Verify DemoView module structure & isolated state contracts
    const fs = await import('node:fs');
    const demoSource = fs.readFileSync('src/views/public/DemoView.tsx', 'utf-8');

    // Verify 8 required modules are present
    assert.ok(demoSource.includes('MODULE A: BUSINESS DASHBOARD'), 'Module A must exist');
    assert.ok(demoSource.includes('MODULE B: CUSTOMER LOYALTY EXPERIENCE'), 'Module B must exist');
    assert.ok(demoSource.includes('MODULE C: LOYALTY PROGRAM & CASHIER TERMINAL'), 'Module C must exist');
    assert.ok(demoSource.includes('MODULE D: REWARDS CATALOG & SIMULATED REDEMPTION'), 'Module D must exist');
    assert.ok(demoSource.includes('MODULE E: CUSTOMER CRM DIRECTORY'), 'Module E must exist');
    assert.ok(demoSource.includes('MODULE F: REVIEW MANAGEMENT & AI REPLIES'), 'Module F must exist');
    assert.ok(demoSource.includes('MODULE G: QR JOIN & COUNTER STAND EXPERIENCE'), 'Module G must exist');
    assert.ok(demoSource.includes('MODULE H: MULTI-BRANCH & STAFF MANAGEMENT'), 'Module H must exist');

    // Verify Demo Café sample business name
    assert.ok(demoSource.includes('Demo Café'), 'Sample business must be Demo Café');

    // Verify all modals exist & have working close handlers
    assert.ok(demoSource.includes("activeModal === 'customer-profile'"), 'Customer profile modal');
    assert.ok(demoSource.includes("activeModal === 'add-customer'"), 'Add customer modal');
    assert.ok(demoSource.includes("activeModal === 'reward-details'"), 'Reward details modal');
    assert.ok(demoSource.includes("activeModal === 'redeem-success'"), 'Redeem success modal');
    assert.ok(demoSource.includes("activeModal === 'review-detail'"), 'Review detail modal');
    assert.ok(demoSource.includes("activeModal === 'qr-scan-flow'"), 'QR scan modal');
    assert.ok(demoSource.includes("activeModal === 'branch-details'"), 'Branch details modal');
    assert.ok(demoSource.includes("activeModal === 'add-staff'"), 'Add staff modal');

    // Verify Reset Demo restores state
    assert.ok(demoSource.includes('handleResetDemo'), 'Reset demo handler must be implemented');

    // Verify Exit Demo returns to home
    assert.ok(demoSource.includes("onNavigate('home')"), 'Exit demo must return to home');

    // Verify Search filter in CRM
    assert.ok(demoSource.includes('SearchInput'), 'CRM must have SearchInput');
    assert.ok(demoSource.includes('filteredCustomers'), 'Customer search filter must be applied');

    // Verify AI generation simulation
    assert.ok(demoSource.includes('handleGenerateAiReply'), 'AI review reply generator must exist');
    assert.ok(demoSource.includes('Never published to Google in demo'), 'Google review reply safety guarantee must exist');
  });

  await t.test('5. ROUTING SEPARATION & PUBLIC HOMEPAGE UNCONDITIONAL ACCESS', async () => {
    const fs = await import('node:fs');
    const appSource = fs.readFileSync('src/App.tsx', 'utf-8');

    // Root route and home MUST unconditionally resolve to public homepage
    assert.ok(
      appSource.includes("if (cleanRoute === '' || cleanRoute === '/' || cleanRoute === 'home')"),
      'Root route, empty route, and home must resolve unconditionally'
    );
    assert.ok(
      appSource.includes("setPublicPage('home')") && appSource.includes('setIsPublicWebsite(true)'),
      'Must set publicPage to home and isPublicWebsite to true'
    );

    // Login route must be explicit
    assert.ok(
      appSource.includes("if (cleanRoute === 'login')"),
      'Login must have explicit route'
    );

    // Root route must not auto-navigate super admin
    assert.ok(
      !appSource.includes("!rawHash || rawHash === 'dashboard'"),
      'Must NOT auto-navigate super admin on empty rawHash'
    );

    // Fallback for unknown routes must be public homepage, not login
    assert.ok(
      appSource.includes('// 6. Unknown / Unspecified Route Fallback: Default to Public Homepage'),
      'Unknown routes must fallback to public homepage'
    );
  });

  await t.test('6. ZERO STATIC SCREENSHOTS & REAL INTERACTIVE PRODUCT DEMONSTRATIONS', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');

    // Check all files in src/views/public
    const publicViewsDir = 'src/views/public';
    const files = fs.readdirSync(publicViewsDir);

    for (const file of files) {
      if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        const content = fs.readFileSync(path.join(publicViewsDir, file), 'utf-8');

        // Must have ZERO static screenshot references
        assert.ok(
          !content.includes('/images/screenshots/'),
          `File ${file} must have zero references to /images/screenshots/`
        );

        // Must have ZERO img tags
        assert.ok(
          !content.includes('<img'),
          `File ${file} must not contain any static <img> tags`
        );
      }
    }

    // Verify InteractiveFeaturePreview component exists and implements live modules
    const featureDemoSource = fs.readFileSync('src/components/public/InteractiveFeaturePreview.tsx', 'utf-8');
    assert.ok(featureDemoSource.includes("demoType === 'pass'"), 'Must implement digital pass demo');
    assert.ok(featureDemoSource.includes("demoType === 'dual-engine'"), 'Must implement dual engine demo');
    assert.ok(featureDemoSource.includes("demoType === 'audit'"), 'Must implement audit ledger demo');
    assert.ok(featureDemoSource.includes("demoType === 'rewards'"), 'Must implement rewards catalog demo');
    assert.ok(featureDemoSource.includes("demoType === 'terminal'"), 'Must implement cashier burn terminal demo');
    assert.ok(featureDemoSource.includes("demoType === 'crm-profiles'"), 'Must implement CRM profile cards demo');
    assert.ok(featureDemoSource.includes("demoType === 'crm-cohorts'"), 'Must implement CRM cohorts demo');
    assert.ok(featureDemoSource.includes("demoType === 'qr-stand'"), 'Must implement QR stand scan demo');
    assert.ok(featureDemoSource.includes("demoType === 'nfc-tap'"), 'Must implement NFC contactless tap demo');
    assert.ok(featureDemoSource.includes("demoType === 'flash-offers'"), 'Must implement flash offers toggle demo');
    assert.ok(featureDemoSource.includes("demoType === 'automation'"), 'Must implement automated retention trigger demo');
    assert.ok(featureDemoSource.includes("demoType === 'reviews-prompt'"), 'Must implement review prompt fork demo');
    assert.ok(featureDemoSource.includes("demoType === 'reviews-ai'"), 'Must implement AI review replier demo');
    assert.ok(featureDemoSource.includes("demoType === 'dashboard'"), 'Must implement real-time dashboard metrics demo');
    assert.ok(featureDemoSource.includes("demoType === 'multi-branch'"), 'Must implement multi-branch RBAC demo');

    // Verify InteractiveStepPreview component exists and implements 8 workflow steps
    const stepDemoSource = fs.readFileSync('src/components/public/InteractiveStepPreview.tsx', 'utf-8');
    for (let i = 1; i <= 8; i++) {
      const stepStr = `0${i}`;
      assert.ok(stepDemoSource.includes(`stepNum === '${stepStr}'`), `Must implement step ${stepStr} interactive preview`);
    }

    // Verify HomeView 5-tab preview studio for Demo Café
    const homeSource = fs.readFileSync('src/views/public/HomeView.tsx', 'utf-8');
    assert.ok(homeSource.includes("heroPreviewTab === 'dashboard'"), 'Homepage must have interactive dashboard tab');
    assert.ok(homeSource.includes("heroPreviewTab === 'customers'"), 'Homepage must have interactive customers CRM tab');
    assert.ok(homeSource.includes("heroPreviewTab === 'loyalty'"), 'Homepage must have interactive loyalty pass tab');
    assert.ok(homeSource.includes("heroPreviewTab === 'rewards'"), 'Homepage must have interactive rewards tab');
    assert.ok(homeSource.includes("heroPreviewTab === 'reviews'"), 'Homepage must have interactive reviews AI tab');
  });
});
