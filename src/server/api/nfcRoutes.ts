import { Router, Response } from 'express';
import { TenantRequest } from './app';
import {
  listBusinessNfcCards,
  getNfcCardById,
  createNfcCard,
  updateNfcCard,
  assignNfcCard,
  revokeNfcCard,
  getNfcCardQrDataUrl,
  resolvePublicNfcTap,
} from '../services/nfcService';
import { NfcCardStatus, NfcCardPurpose } from '@prisma/client';

export const nfcBusinessRouter = Router();
export const nfcPublicRouter = Router();

// ============================================================================
// BUSINESS TENANT NFC CARD MANAGEMENT (Protected by requireAuthTenant)
// ============================================================================

/**
 * GET /api/business/nfc-cards
 * List business NFC cards with optional search and filters.
 */
nfcBusinessRouter.get('/', async (req: TenantRequest, res: Response) => {
  try {
    const ctx = req.tenantContext!;
    const status = req.query.status as NfcCardStatus | undefined;
    const purpose = req.query.purpose as NfcCardPurpose | undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const page = req.query.page ? parseInt(String(req.query.page), 10) : undefined;
    const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : undefined;

    const result = await listBusinessNfcCards(ctx, {
      status,
      purpose,
      search,
      page,
      limit,
    });

    res.json(result);
  } catch (err: any) {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({ error: err.message, code: err.code || 'NFC_ERROR' });
  }
});

/**
 * POST /api/business/nfc-cards
 * Register/create a new NFC card.
 */
nfcBusinessRouter.post('/', async (req: TenantRequest, res: Response) => {
  try {
    const ctx = req.tenantContext!;
    const { label, purpose, customerId, status, metadata } = req.body;

    const card = await createNfcCard(ctx, {
      label,
      purpose,
      customerId,
      status,
      metadata,
    });

    res.status(201).json(card);
  } catch (err: any) {
    const statusCode = err.statusCode || (err.name === 'PermissionDeniedError' ? 403 : 400);
    res.status(statusCode).json({ error: err.message, code: err.code || 'NFC_ERROR' });
  }
});

/**
 * GET /api/business/nfc-cards/:id
 * Retrieve a specific card with tenant isolation.
 */
nfcBusinessRouter.get('/:id', async (req: TenantRequest, res: Response) => {
  try {
    const ctx = req.tenantContext!;
    const card = await getNfcCardById(ctx, req.params.id as string);
    res.json(card);
  } catch (err: any) {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({ error: err.message, code: err.code || 'NFC_ERROR' });
  }
});

/**
 * PUT /api/business/nfc-cards/:id
 * Update card label, status (ACTIVE/INACTIVE), or purpose.
 */
nfcBusinessRouter.put('/:id', async (req: TenantRequest, res: Response) => {
  try {
    const ctx = req.tenantContext!;
    const { label, purpose, status, metadata } = req.body;

    const card = await updateNfcCard(ctx, req.params.id as string, {
      label,
      purpose,
      status,
      metadata,
    });

    res.json(card);
  } catch (err: any) {
    const statusCode = err.statusCode || (err.name === 'PermissionDeniedError' ? 403 : 400);
    res.status(statusCode).json({ error: err.message, code: err.code || 'NFC_ERROR' });
  }
});

/**
 * POST /api/business/nfc-cards/:id/assign
 * Assign or reassign card to a customer (or pass customerId: null to unassign).
 */
nfcBusinessRouter.post('/:id/assign', async (req: TenantRequest, res: Response) => {
  try {
    const ctx = req.tenantContext!;
    const { customerId } = req.body;

    const card = await assignNfcCard(ctx, req.params.id as string, customerId || null);
    res.json(card);
  } catch (err: any) {
    const statusCode = err.statusCode || (err.name === 'PermissionDeniedError' ? 403 : 400);
    res.status(statusCode).json({ error: err.message, code: err.code || 'NFC_ERROR' });
  }
});

/**
 * POST /api/business/nfc-cards/:id/revoke
 * Revoke a lost or compromised card.
 */
nfcBusinessRouter.post('/:id/revoke', async (req: TenantRequest, res: Response) => {
  try {
    const ctx = req.tenantContext!;
    const { reason } = req.body;

    const card = await revokeNfcCard(ctx, req.params.id as string, reason);
    res.json(card);
  } catch (err: any) {
    const statusCode = err.statusCode || (err.name === 'PermissionDeniedError' ? 403 : 400);
    res.status(statusCode).json({ error: err.message, code: err.code || 'NFC_ERROR' });
  }
});

/**
 * GET /api/business/nfc-cards/:id/qr
 * Generate printable QR fallback for this card.
 */
nfcBusinessRouter.get('/:id/qr', async (req: TenantRequest, res: Response) => {
  try {
    const ctx = req.tenantContext!;
    const qrResult = await getNfcCardQrDataUrl(ctx, req.params.id as string);
    res.json(qrResult);
  } catch (err: any) {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({ error: err.message, code: err.code || 'NFC_ERROR' });
  }
});

// ============================================================================
// PUBLIC NFC TAP RESOLVER
// ============================================================================

/**
 * GET /api/public/nfc/resolve/:token
 * Public endpoint to resolve an NFC tap into the safe customer journey.
 */
nfcPublicRouter.get('/resolve/:token', async (req, res: Response) => {
  try {
    const token = req.params.token as string;
    const result = await resolvePublicNfcTap(token);
    res.json(result);
  } catch (err: any) {
    const statusCode = err.statusCode || 404;
    res.status(statusCode).json({
      error: err.message || 'Unable to resolve NFC tap',
      code: err.code || 'NFC_RESOLUTION_ERROR',
    });
  }
});
