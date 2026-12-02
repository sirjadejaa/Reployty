import crypto from 'crypto';
import QRCode from 'qrcode';
import { prisma } from '../db/client';
import { TenantContext, PermissionDeniedError } from '../auth/tenantContext';
import { createAuditLog } from './auditService';
import { NfcCardStatus, NfcCardPurpose } from '@prisma/client';

export class NfcCardError extends Error {
  constructor(message: string, public code: string = 'NFC_CARD_ERROR', public statusCode: number = 400) {
    super(message);
    this.name = 'NfcCardError';
  }
}

export class NfcNotFoundError extends NfcCardError {
  constructor(message: string = 'NFC card not found') {
    super(message, 'NFC_NOT_FOUND', 404);
  }
}

export class NfcResolutionError extends NfcCardError {
  constructor(message: string, code: string = 'NFC_RESOLUTION_ERROR') {
    super(message, code, 404);
  }
}

export interface ListNfcCardsFilters {
  status?: NfcCardStatus;
  purpose?: NfcCardPurpose;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateNfcCardInput {
  label?: string;
  purpose?: NfcCardPurpose;
  customerId?: string | null;
  status?: NfcCardStatus;
  metadata?: any;
}

export interface UpdateNfcCardInput {
  label?: string;
  purpose?: NfcCardPurpose;
  status?: NfcCardStatus;
  metadata?: any;
}

/**
 * Generate an opaque, non-guessable, cryptographically secure token.
 * E.g. 'rep_nfc_9f3a1bc4028de74836f1b29a00cd43e1'
 */
export function generateOpaqueNfcToken(): string {
  const bytes = crypto.randomBytes(16);
  return `rep_nfc_${bytes.toString('hex')}`;
}

/**
 * Generate a friendly short code for physical card labeling.
 * E.g. 'NFC-4D9A1B'
 */
export function generateNfcShortCode(): string {
  const bytes = crypto.randomBytes(3);
  return `NFC-${bytes.toString('hex').toUpperCase()}`;
}

/**
 * Derives the base tap URL for an NFC card.
 */
export function buildNfcTapUrl(cardToken: string): string {
  const baseUrl = process.env.APP_URL || 'https://reployty.com';
  const cleanBase = baseUrl.replace(/\/$/, '');
  return `${cleanBase}/nfc/${encodeURIComponent(cardToken)}`;
}

/**
 * Generates a high-resolution QR code data URL for printing or fallback scanning.
 */
export async function generateQrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    width: 480,
    margin: 2,
    color: {
      dark: '#111827',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'H',
  });
}

/**
 * Permission check helper for card management.
 */
function assertCardManagePermission(ctx: TenantContext): void {
  const hasAuth =
    ctx.isOwner ||
    ctx.isSuperAdmin ||
    ctx.hasPermission('LOYALTY_MANAGE') ||
    ctx.hasPermission('SETTINGS_MANAGE') ||
    ctx.hasPermission('CUSTOMERS_EDIT');

  if (!hasAuth) {
    throw new PermissionDeniedError('LOYALTY_MANAGE');
  }
}

/**
 * Lists NFC cards belonging strictly to the verified business tenant.
 */
export async function listBusinessNfcCards(ctx: TenantContext, filters: ListNfcCardsFilters = {}) {
  const where: any = {
    businessId: ctx.businessId,
  };

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.purpose) {
    where.purpose = filters.purpose;
  }

  if (filters.search && filters.search.trim()) {
    const s = filters.search.trim();
    where.OR = [
      { label: { contains: s, mode: 'insensitive' } },
      { shortCode: { contains: s, mode: 'insensitive' } },
      { cardToken: { contains: s, mode: 'insensitive' } },
      { customer: { name: { contains: s, mode: 'insensitive' } } },
      { customer: { phone: { contains: s } } },
    ];
  }

  const page = Math.max(1, filters.page || 1);
  const limit = Math.min(100, Math.max(1, filters.limit || 50));
  const skip = (page - 1) * limit;

  const [cards, totalCount] = await Promise.all([
    prisma.nfcCard.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            stampsBalance: true,
            pointsBalance: true,
            totalVisits: true,
          },
        },
      },
    }),
    prisma.nfcCard.count({ where }),
  ]);

  return {
    cards: cards.map(c => ({
      ...c,
      tapUrl: buildNfcTapUrl(c.cardToken),
    })),
    totalCount,
    page,
    limit,
    totalPages: Math.ceil(totalCount / limit),
  };
}

/**
 * Retrieves a single card ensuring strict tenant isolation.
 */
export async function getNfcCardById(ctx: TenantContext, cardId: string) {
  if (!cardId) {
    throw new NfcNotFoundError();
  }

  const card = await prisma.nfcCard.findFirst({
    where: {
      id: cardId,
      businessId: ctx.businessId,
    },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          stampsBalance: true,
          pointsBalance: true,
          totalVisits: true,
        },
      },
    },
  });

  if (!card) {
    throw new NfcNotFoundError(`NFC card ${cardId} not found in this business`);
  }

  return {
    ...card,
    tapUrl: buildNfcTapUrl(card.cardToken),
  };
}

/**
 * Creates and registers a new NFC card for the verified business.
 */
export async function createNfcCard(ctx: TenantContext, input: CreateNfcCardInput) {
  assertCardManagePermission(ctx);

  let verifiedCustomerId: string | null = null;
  if (input.customerId) {
    const customer = await prisma.customer.findFirst({
      where: {
        id: input.customerId,
        businessId: ctx.businessId,
      },
      select: { id: true, name: true, phone: true },
    });

    if (!customer) {
      throw new NfcCardError(
        'Selected customer does not exist in this business tenant',
        'CUSTOMER_NOT_FOUND',
        404
      );
    }
    verifiedCustomerId = customer.id;
  }

  // Generate unique tokens with collision safety
  let cardToken = generateOpaqueNfcToken();
  let shortCode = generateNfcShortCode();

  // Guard against collisions (extremely rare)
  const existing = await prisma.nfcCard.findFirst({
    where: {
      OR: [{ cardToken }, { shortCode }],
    },
  });
  if (existing) {
    cardToken = generateOpaqueNfcToken();
    shortCode = generateNfcShortCode();
  }

  const card = await prisma.nfcCard.create({
    data: {
      businessId: ctx.businessId,
      cardToken,
      shortCode,
      label: input.label?.trim() || null,
      purpose: input.purpose || NfcCardPurpose.LOYALTY_MEMBER,
      status: input.status || NfcCardStatus.ACTIVE,
      customerId: verifiedCustomerId,
      metadata: input.metadata || {},
    },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          phone: true,
        },
      },
    },
  });

  // Record audit log
  await createAuditLog(ctx, {
    action: 'NFC_CARD_CREATED',
    entityType: 'NfcCard',
    entityId: card.id,
    newState: {
      id: card.id,
      shortCode: card.shortCode,
      label: card.label,
      purpose: card.purpose,
      status: card.status,
      customerId: card.customerId,
    },
  });

  return {
    ...card,
    tapUrl: buildNfcTapUrl(card.cardToken),
  };
}

/**
 * Updates card details (label, purpose, status).
 * Once a card is REVOKED, it cannot be modified or reactivated.
 */
export async function updateNfcCard(ctx: TenantContext, cardId: string, input: UpdateNfcCardInput) {
  assertCardManagePermission(ctx);

  const existing = await prisma.nfcCard.findFirst({
    where: {
      id: cardId,
      businessId: ctx.businessId,
    },
  });

  if (!existing) {
    throw new NfcNotFoundError();
  }

  if (existing.status === NfcCardStatus.REVOKED) {
    throw new NfcCardError(
      'This NFC card has been revoked and cannot be modified',
      'CARD_REVOKED',
      400
    );
  }

  // Prevent changing status directly to REVOKED via update; use revokeNfcCard instead
  let newStatus = existing.status;
  if (input.status && input.status !== NfcCardStatus.REVOKED) {
    newStatus = input.status;
  }

  const updated = await prisma.nfcCard.update({
    where: { id: existing.id },
    data: {
      label: input.label !== undefined ? (input.label ? input.label.trim() : null) : existing.label,
      purpose: input.purpose !== undefined ? input.purpose : existing.purpose,
      status: newStatus,
      metadata: input.metadata !== undefined ? input.metadata : existing.metadata,
    },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          phone: true,
        },
      },
    },
  });

  await createAuditLog(ctx, {
    action: 'NFC_CARD_UPDATED',
    entityType: 'NfcCard',
    entityId: updated.id,
    previousState: {
      label: existing.label,
      purpose: existing.purpose,
      status: existing.status,
    },
    newState: {
      label: updated.label,
      purpose: updated.purpose,
      status: updated.status,
    },
  });

  return {
    ...updated,
    tapUrl: buildNfcTapUrl(updated.cardToken),
  };
}

/**
 * Assigns or unassigns an NFC card to an eligible customer of the business.
 * Strictly verifies that the customer belongs to the authenticated business tenant.
 */
export async function assignNfcCard(ctx: TenantContext, cardId: string, customerId: string | null) {
  assertCardManagePermission(ctx);

  const existing = await prisma.nfcCard.findFirst({
    where: {
      id: cardId,
      businessId: ctx.businessId,
    },
    include: { customer: true },
  });

  if (!existing) {
    throw new NfcNotFoundError();
  }

  if (existing.status === NfcCardStatus.REVOKED) {
    throw new NfcCardError('Cannot assign a revoked NFC card', 'CARD_REVOKED', 400);
  }

  let verifiedCustomerId: string | null = null;
  if (customerId) {
    const customer = await prisma.customer.findFirst({
      where: {
        id: customerId,
        businessId: ctx.businessId,
      },
    });

    if (!customer) {
      throw new NfcCardError(
        'Selected customer does not exist in this business tenant',
        'CUSTOMER_NOT_FOUND',
        404
      );
    }
    verifiedCustomerId = customer.id;
  }

  const updated = await prisma.nfcCard.update({
    where: { id: existing.id },
    data: {
      customerId: verifiedCustomerId,
    },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          stampsBalance: true,
          pointsBalance: true,
        },
      },
    },
  });

  await createAuditLog(ctx, {
    action: verifiedCustomerId ? 'NFC_CARD_ASSIGNED' : 'NFC_CARD_UNASSIGNED',
    entityType: 'NfcCard',
    entityId: updated.id,
    previousState: {
      customerId: existing.customerId,
      customerName: existing.customer?.name,
    },
    newState: {
      customerId: verifiedCustomerId,
      customerName: updated.customer?.name,
    },
  });

  return {
    ...updated,
    tapUrl: buildNfcTapUrl(updated.cardToken),
  };
}

/**
 * Revokes a lost or compromised card.
 * Revocation is permanent; records are preserved for audit and safety.
 */
export async function revokeNfcCard(ctx: TenantContext, cardId: string, reason?: string) {
  assertCardManagePermission(ctx);

  const existing = await prisma.nfcCard.findFirst({
    where: {
      id: cardId,
      businessId: ctx.businessId,
    },
  });

  if (!existing) {
    throw new NfcNotFoundError();
  }

  if (existing.status === NfcCardStatus.REVOKED) {
    return {
      ...existing,
      tapUrl: buildNfcTapUrl(existing.cardToken),
    };
  }

  const revoked = await prisma.nfcCard.update({
    where: { id: existing.id },
    data: {
      status: NfcCardStatus.REVOKED,
      revokedAt: new Date(),
      revokedReason: reason?.trim() || 'Revoked by business administrator',
    },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          phone: true,
        },
      },
    },
  });

  await createAuditLog(ctx, {
    action: 'NFC_CARD_REVOKED',
    entityType: 'NfcCard',
    entityId: revoked.id,
    previousState: {
      status: existing.status,
      customerId: existing.customerId,
    },
    newState: {
      status: revoked.status,
      revokedAt: revoked.revokedAt,
      revokedReason: revoked.revokedReason,
    },
  });

  return {
    ...revoked,
    tapUrl: buildNfcTapUrl(revoked.cardToken),
  };
}

/**
 * Generates a printable QR fallback code for the NFC tap destination.
 */
export async function getNfcCardQrDataUrl(ctx: TenantContext, cardId: string) {
  const card = await getNfcCardById(ctx, cardId);
  const qrDataUrl = await generateQrDataUrl(card.tapUrl);
  return {
    cardId: card.id,
    shortCode: card.shortCode,
    tapUrl: card.tapUrl,
    qrDataUrl,
  };
}

/**
 * Public resolver for NFC taps.
 * Invoked when any phone taps a programmed NFC tag.
 * 
 * INVARIANT:
 * A tap alone must NOT automatically award loyalty stamps, add points,
 * redeem rewards, or mutate customer state.
 */
export async function resolvePublicNfcTap(token: string) {
  if (!token || !token.trim()) {
    throw new NfcResolutionError('Missing NFC card token', 'INVALID_TOKEN');
  }

  const cleanToken = token.trim();

  const card = await prisma.nfcCard.findUnique({
    where: { cardToken: cleanToken },
    include: {
      business: {
        select: {
          id: true,
          name: true,
          slug: true,
          category: true,
          description: true,
          logo: true,
          coverImage: true,
          primaryColor: true,
          secondaryColor: true,
          themePreset: true,
          phone: true,
          email: true,
          address: true,
          city: true,
          status: true,
          googleReviewUrl: true,
          instagramUrl: true,
          facebookUrl: true,
        },
      },
      customer: {
        select: {
          id: true,
          name: true,
          phone: true,
          stampsBalance: true,
          pointsBalance: true,
          totalVisits: true,
          status: true,
          loyaltyCards: {
            where: { status: 'ACTIVE' },
            take: 1,
            include: {
              program: {
                select: {
                  id: true,
                  name: true,
                  type: true,
                  targetStamps: true,
                  rewardTitle: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!card) {
    throw new NfcResolutionError('Unrecognized NFC card token', 'CARD_NOT_FOUND');
  }

  if (card.status === NfcCardStatus.REVOKED) {
    throw new NfcResolutionError(
      'This NFC card has been revoked and is no longer valid.',
      'CARD_REVOKED'
    );
  }

  if (card.status === NfcCardStatus.INACTIVE) {
    throw new NfcResolutionError(
      'This NFC card is temporarily inactive. Please contact the business.',
      'CARD_INACTIVE'
    );
  }

  if (card.business.status !== 'ACTIVE') {
    throw new NfcResolutionError(
      'This business account is currently inactive.',
      'BUSINESS_INACTIVE'
    );
  }

  // Safely increment tap count asynchronously without blocking the response
  prisma.nfcCard
    .update({
      where: { id: card.id },
      data: {
        tapCount: { increment: 1 },
        lastTappedAt: new Date(),
      },
    })
    .catch(() => {});

  // Determine client destination experience
  let destinationRoute = `/#customer?nfc=${encodeURIComponent(cleanToken)}`;
  let experienceType: 'LOYALTY_MEMBER' | 'STORE_LANDING' | 'CUSTOMER_REVIEW' = card.purpose;
  let memberDetails: any = null;

  if (card.purpose === NfcCardPurpose.LOYALTY_MEMBER) {
    if (card.customer && card.customer.status === 'ACTIVE') {
      const activeCard = card.customer.loyaltyCards[0] || null;
      // Mask phone for safe public tap display (show last 4 digits only)
      const rawPhone = card.customer.phone || '';
      const maskedPhone = rawPhone.length > 4 ? `••••••${rawPhone.slice(-4)}` : '••••';

      memberDetails = {
        name: card.customer.name,
        maskedPhone,
        stampsBalance: card.customer.stampsBalance,
        pointsBalance: card.customer.pointsBalance,
        totalVisits: card.customer.totalVisits,
        activeProgram: activeCard?.program
          ? {
              name: activeCard.program.name,
              type: activeCard.program.type,
              targetStamps: activeCard.program.targetStamps || 10,
              stampsCollected: activeCard.stampsCollected,
              rewardTitle: activeCard.program.rewardTitle,
            }
          : null,
      };
      destinationRoute = `/#customer/loyalty?nfc=${encodeURIComponent(cleanToken)}`;
    } else {
      // Card is unassigned: direct to membership enrollment / join
      destinationRoute = `/#join/${card.business.slug}?nfc=${encodeURIComponent(cleanToken)}`;
    }
  } else if (card.purpose === NfcCardPurpose.CUSTOMER_REVIEW) {
    destinationRoute = `/#customer-review/${card.business.slug}?nfc=${encodeURIComponent(cleanToken)}`;
  } else if (card.purpose === NfcCardPurpose.STORE_LANDING) {
    destinationRoute = `/#join/${card.business.slug}?nfc=${encodeURIComponent(cleanToken)}`;
  }

  return {
    card: {
      id: card.id,
      shortCode: card.shortCode,
      purpose: card.purpose,
      status: card.status,
      tapCount: card.tapCount + 1,
    },
    business: {
      id: card.business.id,
      name: card.business.name,
      slug: card.business.slug,
      category: card.business.category,
      description: card.business.description,
      logo: card.business.logo,
      coverImage: card.business.coverImage,
      primaryColor: card.business.primaryColor,
      secondaryColor: card.business.secondaryColor,
      themePreset: card.business.themePreset,
      phone: card.business.phone,
      email: card.business.email,
      address: card.business.address,
      city: card.business.city,
      googleReviewUrl: card.business.googleReviewUrl,
      instagramUrl: card.business.instagramUrl,
      facebookUrl: card.business.facebookUrl,
    },
    experienceType,
    isAssigned: Boolean(card.customerId && card.customer),
    member: memberDetails,
    destinationRoute,
  };
}
