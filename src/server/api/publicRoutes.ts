import { Router, Request, Response } from 'express';
import { onboardingSubmissionLimiter, invitationAttemptLimiter } from '../auth/rateLimiter';
import {
  submitClientOnboarding,
  verifyInvitationToken,
  completeInvitationSetup,
  trackApplicationPublic,
  submitApplicantAdditionalInfo,
} from '../services/managedProvisioningService';
import { getAllPlans } from '../services/billingService';
import { prisma } from '../db/client';
import { logger } from '../utils/logger';

export const publicRouter = Router();

const CANONICAL_PLANS = [
  {
    id: 'plan_free_starter',
    name: 'Free Starter',
    slug: 'free',
    description: 'Essential digital loyalty card and customer CRM for single-location businesses.',
    priceMinor: 0,
    yearlyPriceMinor: 0,
    currency: 'INR',
    billingInterval: 'MONTHLY',
    features: ['CUSTOMER_CRM', 'LOYALTY', 'CATALOG', 'BRANCHES', 'STAFF'],
    limits: { maxRewards: 2, maxOffers: 1, monthlyAiDrafts: 0, exportsAllowed: false },
    maxCustomers: 100,
    maxBranches: 1,
    maxStaff: 2,
    isActive: true,
  },
  {
    id: 'plan_starter_regulars',
    name: 'Starter Regulars',
    slug: 'starter',
    description: 'Core loyalty engine with rewards, customer reviews, and staff terminal.',
    priceMinor: 149900,
    yearlyPriceMinor: 1499000,
    currency: 'INR',
    billingInterval: 'MONTHLY',
    features: ['CUSTOMER_CRM', 'LOYALTY', 'REWARDS', 'OFFERS', 'REVIEWS', 'CATALOG', 'BRANCHES', 'STAFF', 'ANALYTICS', 'EXPORTS'],
    limits: { maxRewards: 50, maxOffers: 25, monthlyAiDrafts: 10, exportsAllowed: true },
    maxCustomers: 1000,
    maxBranches: 2,
    maxStaff: 5,
    isActive: true,
  },
  {
    id: 'plan_growth_retention',
    name: 'Growth Retention',
    slug: 'growth',
    description: 'Multi-branch operations, automated retention workflows, and AI review replies.',
    priceMinor: 299900,
    yearlyPriceMinor: 2999000,
    currency: 'INR',
    billingInterval: 'MONTHLY',
    features: ['CUSTOMER_CRM', 'LOYALTY', 'REWARDS', 'OFFERS', 'REVIEWS', 'CATALOG', 'BRANCHES', 'STAFF', 'ANALYTICS', 'EXPORTS', 'RETENTION_WORKFLOWS', 'AI_REVIEW_ASSISTANT', 'CAMPAIGNS'],
    limits: { maxRewards: 200, maxOffers: 100, monthlyAiDrafts: 100, exportsAllowed: true },
    maxCustomers: 5000,
    maxBranches: 5,
    maxStaff: 15,
    isActive: true,
  },
  {
    id: 'plan_enterprise_scale',
    name: 'Enterprise Scale',
    slug: 'enterprise',
    description: 'Full custom retention infrastructure, dedicated support, and enterprise scale.',
    priceMinor: 999900,
    yearlyPriceMinor: 9999000,
    currency: 'INR',
    billingInterval: 'MONTHLY',
    features: ['CUSTOMER_CRM', 'LOYALTY', 'REWARDS', 'OFFERS', 'REVIEWS', 'CATALOG', 'BRANCHES', 'STAFF', 'ANALYTICS', 'EXPORTS', 'RETENTION_WORKFLOWS', 'AI_REVIEW_ASSISTANT', 'CAMPAIGNS', 'AUTOMATIONS', 'CUSTOM_NFC'],
    limits: { maxRewards: 1000, maxOffers: 500, monthlyAiDrafts: 1000, exportsAllowed: true },
    maxCustomers: 50000,
    maxBranches: 50,
    maxStaff: 100,
    isActive: true,
  },
];

const COOKIE_NAME = 'reployty_session';
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/',
};

// ============================================================================
// 1. POST /api/public/onboarding-requests
// Public Client Onboarding Form Submission
// ============================================================================
publicRouter.post('/onboarding-requests', async (req: Request, res: Response): Promise<void> => {
  const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
  const rateLimit = onboardingSubmissionLimiter.consume(ip);
  if (!rateLimit.allowed) {
    res.status(429).json({
      error: `Too many submissions. Please wait ${rateLimit.retryAfterSeconds}s before trying again.`,
      code: 'RATE_LIMITED',
    });
    return;
  }

  try {
    const result = await submitClientOnboarding(req.body, { ipAddress: ip });
    res.status(201).json({
      success: true,
      message: result.message,
      applicationNumber: result.applicationNumber,
      requestId: result.requestId,
      status: result.status,
    });
  } catch (err: any) {
    res.status(400).json({
      error: err.message || 'Failed to submit onboarding request',
      code: 'VALIDATION_ERROR',
    });
  }
});

// ============================================================================
// 1B. POST /api/public/applications/track
// Public Application Tracking by Reference Number & Email
// ============================================================================
publicRouter.post('/applications/track', async (req: Request, res: Response): Promise<void> => {
  const { applicationNumber, email } = req.body;

  if (!applicationNumber || typeof applicationNumber !== 'string') {
    res.status(400).json({ error: 'Application reference number is required', code: 'MISSING_REF' });
    return;
  }
  if (!email || typeof email !== 'string') {
    res.status(400).json({ error: 'Applicant email address is required', code: 'MISSING_EMAIL' });
    return;
  }

  try {
    const application = await trackApplicationPublic(applicationNumber, email);
    res.json({
      success: true,
      application,
    });
  } catch (err: any) {
    const status = err.status || 404;
    res.status(status).json({
      error: err.message || 'Failed to find application',
      code: err.code || 'NOT_FOUND',
    });
  }
});

// ============================================================================
// 1C. PATCH /api/public/applications/:id/additional-info
// Submit Additional Information (Verified by Reference & Email)
// ============================================================================
publicRouter.patch('/applications/:id/additional-info', async (req: Request, res: Response): Promise<void> => {
  const { applicationNumber, email, responseText, ...updatedFields } = req.body;

  if (!responseText || typeof responseText !== 'string' || !responseText.trim()) {
    res.status(400).json({ error: 'Please provide the requested information in detail', code: 'BAD_REQUEST' });
    return;
  }

  try {
    const updated = await submitApplicantAdditionalInfo(
      String(req.params.id),
      {
        applicationNumber: typeof applicationNumber === 'string' ? applicationNumber.trim().toUpperCase() : undefined,
        email: typeof email === 'string' ? email.trim().toLowerCase() : undefined,
      },
      responseText.trim(),
      updatedFields
    );

    res.json({
      success: true,
      application: updated,
      message: 'Additional information successfully submitted. Application status updated to SUBMITTED.',
    });
  } catch (err: any) {
    const status = err.status || 400;
    res.status(status).json({
      error: err.message || 'Failed to submit additional information',
      code: err.code || 'MUTATION_ERROR',
    });
  }
});

// ============================================================================
// 2. GET /api/public/invitations/verify
// Verify secure owner invitation token
// ============================================================================
publicRouter.get('/invitations/verify', async (req: Request, res: Response): Promise<void> => {
  const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
  const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';

  if (!token) {
    res.status(400).json({ error: 'Invitation token is required', code: 'MISSING_TOKEN' });
    return;
  }

  const rateLimit = invitationAttemptLimiter.consume(`${ip}_verify`);
  if (!rateLimit.allowed) {
    res.status(429).json({
      error: `Too many verification attempts. Please wait ${rateLimit.retryAfterSeconds}s before trying again.`,
      code: 'RATE_LIMITED',
    });
    return;
  }

  try {
    const info = await verifyInvitationToken(token);
    res.json({
      valid: true,
      businessName: info.businessName,
      ownerEmail: info.ownerEmail,
      ownerName: info.ownerName,
      category: info.businessCategory,
      expiresAt: info.expiresAt,
    });
  } catch (err: any) {
    res.status(400).json({
      valid: false,
      error: err.message || 'Invalid or expired invitation token',
      code: 'INVALID_INVITATION',
    });
  }
});

// ============================================================================
// 3. POST /api/public/invitations/complete
// Set initial password, activate owner account, and create session
// ============================================================================
publicRouter.post('/invitations/complete', async (req: Request, res: Response): Promise<void> => {
  const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
  const { token, password } = req.body;

  if (!token || typeof token !== 'string') {
    res.status(400).json({ error: 'Invitation token is required', code: 'MISSING_TOKEN' });
    return;
  }

  if (!password || typeof password !== 'string') {
    res.status(400).json({ error: 'Password is required', code: 'MISSING_PASSWORD' });
    return;
  }

  const rateLimit = invitationAttemptLimiter.consume(`${ip}_complete`);
  if (!rateLimit.allowed) {
    res.status(429).json({
      error: `Too many password setup attempts. Please wait ${rateLimit.retryAfterSeconds}s before trying again.`,
      code: 'RATE_LIMITED',
    });
    return;
  }

  try {
    const setupResult = await completeInvitationSetup(token.trim(), password, { ipAddress: ip });

    // Set secure session cookie
    res.cookie(COOKIE_NAME, setupResult.sessionToken, COOKIE_OPTIONS);

    res.json({
      success: true,
      message: 'Password successfully set. Your Reployty workspace is ready.',
      sessionToken: setupResult.sessionToken,
      user: setupResult.user,
      business: setupResult.business,
    });
  } catch (err: any) {
    res.status(400).json({
      error: err.message || 'Failed to complete invitation setup',
      code: 'SETUP_FAILED',
    });
  }
});

// ============================================================================
// 4. GET /api/public/plans
// Public Live Subscription Plans
// ============================================================================
publicRouter.get('/plans', async (_req: Request, res: Response): Promise<void> => {
  try {
    const plans = await getAllPlans(true);
    if (plans && plans.length > 0) {
      res.json({
        success: true,
        plans,
      });
      return;
    }
    res.json({
      success: true,
      plans: CANONICAL_PLANS,
    });
  } catch (err: any) {
    logger.warn('Failed to fetch active plans from database; falling back to canonical plans', {
      error: err.message,
    });
    res.json({
      success: true,
      plans: CANONICAL_PLANS,
    });
  }
});

// ============================================================================
// 5. POST /api/public/contact
// Public Sales & Business Contact / Enquiry Submission
// ============================================================================
publicRouter.post('/contact', async (req: Request, res: Response): Promise<void> => {
  const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
  const rateLimit = onboardingSubmissionLimiter.consume(`${ip}_contact`);
  if (!rateLimit.allowed) {
    res.status(429).json({
      error: `Too many submissions. Please wait ${rateLimit.retryAfterSeconds}s before trying again.`,
      code: 'RATE_LIMITED',
    });
    return;
  }

  const { name, businessName, email, phone, businessCategory, branches, message } = req.body;

  // Validation
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    res.status(400).json({ error: 'Please provide your full name (minimum 2 characters).', code: 'INVALID_NAME' });
    return;
  }

  if (!businessName || typeof businessName !== 'string' || businessName.trim().length < 2) {
    res.status(400).json({ error: 'Please provide your business name (minimum 2 characters).', code: 'INVALID_BUSINESS_NAME' });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || typeof email !== 'string' || !emailRegex.test(email.trim())) {
    res.status(400).json({ error: 'Please provide a valid email address.', code: 'INVALID_EMAIL' });
    return;
  }

  if (!phone || typeof phone !== 'string' || phone.trim().length < 7) {
    res.status(400).json({ error: 'Please provide a valid phone number (minimum 7 digits).', code: 'INVALID_PHONE' });
    return;
  }

  if (!message || typeof message !== 'string' || message.trim().length < 5) {
    res.status(400).json({ error: 'Please include a message describing your inquiry (minimum 5 characters).', code: 'INVALID_MESSAGE' });
    return;
  }

  const sanitizedData = {
    name: name.trim(),
    businessName: businessName.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    businessCategory: (businessCategory || 'OTHER').toString().toUpperCase(),
    branches: branches ? String(branches).trim() : '1',
    message: message.trim(),
    ipAddress: ip,
    createdAt: new Date().toISOString(),
  };

  logger.info('Public contact enquiry received', sanitizedData);

  try {
    // Record in AuditLog if database is accessible
    await prisma.auditLog.create({
      data: {
        action: 'PUBLIC_CONTACT_ENQUIRY',
        entityType: 'ContactEnquiry',
        entityId: sanitizedData.email,
        newState: sanitizedData,
        ipAddress: ip,
      },
    });

    // Create system notification for platform admins
    await prisma.notification.create({
      data: {
        title: `New Sales Inquiry: ${sanitizedData.businessName}`,
        body: `From ${sanitizedData.name} (${sanitizedData.email}, ${sanitizedData.phone}). Category: ${sanitizedData.businessCategory}. Branches: ${sanitizedData.branches}. Message: "${sanitizedData.message}"`,
        type: 'BUSINESS_ALERT',
        channel: 'IN_APP',
      },
    });
  } catch (dbErr: any) {
    // If DB is offline in staging/test without local Postgres, we still safely log and acknowledge
    logger.warn('Could not persist contact enquiry to database; recorded in structured logs', {
      error: dbErr.message,
    });
  }

  res.status(200).json({
    success: true,
    message: 'Thank you for reaching out! A Reployty specialist will contact you within 24 hours.',
  });
});


