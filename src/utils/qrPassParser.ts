/**
 * QR Pass URL and Token Parser for Reployty Member Identification Passes
 * 
 * Extracts issuing business ID, customer ID, phone, and tokens from:
 * - Full URLs: https://domain/#terminal?pass=REP:PASS:<bizId>:<custId>&customer=<phone>
 * - Encoded URLs: ...#terminal?pass=REP%3APASS%3A<bizId>%3A<custId>&customer=%2B<phone>
 * - Query fragments: pass=REP:PASS:...&customer=...
 * - Raw pass tokens: REP:PASS:<bizId>:<custId> or REPLOYTY:PASS:<bizId>:<custId>
 */

export interface ParsedPassInfo {
  raw: string;
  passToken: string | null;
  issuedBusinessId: string | null;
  targetCustomerId: string | null;
  targetCustomer: string | null;
  isValidPass: boolean;
}

export function parsePassFromUrlOrPayload(input: string): ParsedPassInfo {
  if (!input || typeof input !== 'string') {
    return {
      raw: '',
      passToken: null,
      issuedBusinessId: null,
      targetCustomerId: null,
      targetCustomer: null,
      isValidPass: false,
    };
  }

  const raw = input.trim();
  let queryStr = '';

  if (raw.includes('?')) {
    queryStr = raw.substring(raw.indexOf('?') + 1);
  } else if (raw.includes('pass=') || raw.includes('customer=')) {
    queryStr = raw;
  }

  let passParam = '';
  let customerParam = '';

  if (queryStr) {
    try {
      const params = new URLSearchParams(queryStr);
      passParam = params.get('pass') || '';
      customerParam =
        params.get('customer') ||
        params.get('phone') ||
        params.get('id') ||
        params.get('code') ||
        '';
    } catch {
      // Fall through to regex
    }
  }

  // Handle direct tokens or decodeURIComponent
  let effectivePass = passParam ? decodeURIComponent(passParam).trim() : '';
  if (!effectivePass) {
    const directMatch = raw.match(/(?:REP|REPLOYTY):PASS:[a-f0-9\-]+:[a-f0-9\-]+/i);
    if (directMatch) {
      effectivePass = directMatch[0].trim();
    }
  }

  let issuedBusinessId: string | null = null;
  let targetCustomerId: string | null = null;

  if (effectivePass) {
    const match = effectivePass.match(/^(?:REP|REPLOYTY):PASS:([^:]+):([^:]+)$/i);
    if (match) {
      issuedBusinessId = match[1].trim();
      targetCustomerId = match[2].trim();
    }
  }

  return {
    raw,
    passToken: effectivePass || null,
    issuedBusinessId,
    targetCustomerId,
    targetCustomer: customerParam ? decodeURIComponent(customerParam).trim() : null,
    isValidPass: Boolean(issuedBusinessId && targetCustomerId),
  };
}
