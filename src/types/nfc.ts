export type NfcCardStatus = 'ACTIVE' | 'INACTIVE' | 'REVOKED';
export type NfcCardPurpose = 'LOYALTY_MEMBER' | 'STORE_LANDING' | 'CUSTOMER_REVIEW';

export interface NfcCardItem {
  id: string;
  businessId: string;
  cardToken: string;
  shortCode: string;
  label: string | null;
  status: NfcCardStatus;
  purpose: NfcCardPurpose;
  customerId: string | null;
  tapCount: number;
  lastTappedAt: string | null;
  revokedAt: string | null;
  revokedReason: string | null;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
  tapUrl: string;
  customer?: {
    id: string;
    name: string;
    phone: string;
    email?: string | null;
    stampsBalance: number;
    pointsBalance: number;
    totalVisits: number;
  } | null;
}

export interface NfcCardsResponse {
  cards: NfcCardItem[];
  totalCount: number;
  page: number;
  limit: number;
  totalPages: number;
}
