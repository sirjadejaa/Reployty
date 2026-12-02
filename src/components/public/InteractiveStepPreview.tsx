import React, { useState } from 'react';
import {
  QrCode,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '../ui/Button';

export interface InteractiveStepPreviewProps {
  stepNum: string;
  title?: string;
  onNavigateDemo?: () => void;
}

export const InteractiveStepPreview: React.FC<InteractiveStepPreviewProps> = ({
  stepNum,
  onNavigateDemo,
}) => {
  // Step 1: Onboarding
  const [appRefChecked, setAppRefChecked] = useState(false);

  // Step 2: Verification
  const [isolationTested, setIsolationTested] = useState(false);

  // Step 3: Branding
  const [brandColor, setBrandColor] = useState('#4F6BFF');

  // Step 4: Rules
  const [targetStamps, setTargetStamps] = useState<8 | 10>(10);

  // Step 5: QR
  const [guestScanned, setGuestScanned] = useState(false);

  // Step 6: Stamping
  const [cashierStamps, setCashierStamps] = useState(7);
  const [stampedSuccess, setStampedSuccess] = useState(false);

  // Step 7: Redemption
  const [voucherBurned, setVoucherBurned] = useState(false);

  return (
    <div
      style={{
        width: '100%',
        maxWidth: 420,
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        border: '1px solid var(--color-border)',
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
        backgroundColor: '#FFFFFF',
      }}
    >
      <div style={{ padding: '16px', minHeight: 260, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {/* Step 1: Business Registration & Application */}
        {stepNum === '01' && (
          <div>
            <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#4F6BFF', backgroundColor: '#EEF2FF', padding: '1px 6px', borderRadius: '4px' }}>
                  ONBOARDING APPLICATION
                </span>
                <span style={{ fontSize: '11px', fontFamily: 'monospace', color: '#64748B' }}>REF: APP-CAFE-8812</span>
              </div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>
                The Roasted Bean (Demo Café)
              </div>
              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                Category: Specialty Café & Bakery • 2 Branches
              </div>
            </div>

            <Button
              variant={appRefChecked ? 'outline' : 'primary'}
              size="sm"
              onClick={() => setAppRefChecked(!appRefChecked)}
              style={{ width: '100%', fontSize: '11px' }}
            >
              {appRefChecked ? '✓ Application Validated & Seeded in Database' : 'Verify Application Submission Status'}
            </Button>
          </div>
        )}

        {/* Step 2: Super Admin Approval & Verification */}
        {stepNum === '02' && (
          <div>
            <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#0F172A', marginBottom: '8px' }}>
                Multi-Tenant Isolation Safeguards:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', color: '#475569' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={13} color="#16A34A" /> Dedicated Tenant ID Binding
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={13} color="#16A34A" /> RBAC Archetypes Initialized
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={13} color="#16A34A" /> Zero Cross-Business Data Exposure
                </div>
              </div>
            </div>

            <Button
              variant={isolationTested ? 'outline' : 'primary'}
              size="sm"
              onClick={() => setIsolationTested(!isolationTested)}
              style={{ width: '100%', fontSize: '11px' }}
            >
              {isolationTested ? '✓ Isolation Verified (100% Cryptographic Security)' : 'Test Multi-Tenant Boundary Check'}
            </Button>
          </div>
        )}

        {/* Step 3: Workspace & Branding Setup */}
        {stepNum === '03' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>Select Store Brand Color:</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                {[
                  { hex: '#4F6BFF', label: 'Indigo' },
                  { hex: '#10B981', label: 'Emerald' },
                  { hex: '#F59E0B', label: 'Amber' },
                  { hex: '#8B5CF6', label: 'Purple' },
                ].map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setBrandColor(c.hex)}
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      backgroundColor: c.hex,
                      border: brandColor === c.hex ? '2px solid #0F172A' : '1px solid #CBD5E1',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                    title={c.label}
                  />
                ))}
              </div>
            </div>

            {/* Live Pass Preview reacting to color */}
            <div style={{ backgroundColor: brandColor, color: '#FFFFFF', padding: '12px', borderRadius: '8px 8px 0 0', textAlign: 'center', transition: 'background-color 0.2s ease' }}>
              <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.9 }}>
                Demo Café • Branded Mobile Pass
              </div>
              <div style={{ fontSize: '14px', fontWeight: 800 }}>Liam Gallagher</div>
            </div>
            <div style={{ padding: '8px 12px', backgroundColor: '#F8FAFC', borderRadius: '0 0 8px 8px', border: '1px solid #E2E8F0', borderTop: 'none', textAlign: 'center', fontSize: '11px', color: '#64748B' }}>
              Card reflects your exact brand colors and logo with zero 3rd-party ads.
            </div>
          </div>
        )}

        {/* Step 4: Loyalty Program & Reward Rules */}
        {stepNum === '04' && (
          <div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <button
                type="button"
                onClick={() => setTargetStamps(8)}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '6px',
                  border: targetStamps === 8 ? '2px solid #4F6BFF' : '1px solid #E2E8F0',
                  backgroundColor: targetStamps === 8 ? '#EEF2FF' : '#FFFFFF',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: targetStamps === 8 ? '#4F6BFF' : '#475569',
                  cursor: 'pointer',
                }}
              >
                8-Stamp Model
                <div style={{ fontSize: '10px', fontWeight: 500, color: '#64748B', marginTop: '2px' }}>Faster rewards</div>
              </button>
              <button
                type="button"
                onClick={() => setTargetStamps(10)}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '6px',
                  border: targetStamps === 10 ? '2px solid #4F6BFF' : '1px solid #E2E8F0',
                  backgroundColor: targetStamps === 10 ? '#EEF2FF' : '#FFFFFF',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: targetStamps === 10 ? '#4F6BFF' : '#475569',
                  cursor: 'pointer',
                }}
              >
                10-Stamp Standard
                <div style={{ fontSize: '10px', fontWeight: 500, color: '#64748B', marginTop: '2px' }}>High retention</div>
              </button>
            </div>

            <div style={{ padding: '10px 12px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '11px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontWeight: 700 }}>Milestone 1 ({Math.round(targetStamps / 2)} Stamps):</span>
                <span style={{ color: '#4F6BFF', fontWeight: 600 }}>Free Artisan Coffee</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700 }}>Milestone 2 ({targetStamps} Stamps):</span>
                <span style={{ color: '#D97706', fontWeight: 600 }}>25% Off Next Brunch</span>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Deploy Store QR Codes & NFC */}
        {stepNum === '05' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', marginBottom: '8px' }}>
              <QrCode size={64} color="#0F172A" />
            </div>
            <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '8px' }}>
              Point camera at tabletop acrylic display or counter stand
            </div>
            <Button
              variant={guestScanned ? 'outline' : 'primary'}
              size="sm"
              onClick={() => setGuestScanned(!guestScanned)}
              style={{ fontSize: '11px' }}
            >
              {guestScanned ? '✓ Instant Pass Created in Browser (Zero Install)' : 'Simulate Guest Camera Scan'}
            </Button>
          </div>
        )}

        {/* Step 6: Counter Stamping & Daily Visits */}
        {stepNum === '06' && (
          <div>
            <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '11px', color: '#64748B' }}>CUSTOMER PASS:</span>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#4F6BFF' }}>{cashierStamps} / 10 Stamps</span>
              </div>
              <div style={{ fontSize: '14px', fontWeight: 800 }}>Elena Rostova (VIP Regular)</div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const next = cashierStamps >= 10 ? 1 : cashierStamps + 1;
                  setCashierStamps(next);
                  setStampedSuccess(true);
                  setTimeout(() => setStampedSuccess(false), 2000);
                }}
                style={{ flex: 1, fontSize: '11px' }}
              >
                + Award Stamp (Cashier Scan)
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCashierStamps(1)}
                style={{ fontSize: '11px' }}
              >
                Reset
              </Button>
            </div>

            {stampedSuccess && (
              <div style={{ marginTop: '8px', fontSize: '11px', color: '#16A34A', textAlign: 'center', fontWeight: 600 }}>
                ✓ Stamp recorded in 0.4s • Sub-3-second counter checkout
              </div>
            )}
          </div>
        )}

        {/* Step 7: Fraud-Proof Reward Redemption */}
        {stepNum === '07' && (
          <div>
            <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', marginBottom: '10px' }}>
              <div style={{ fontSize: '11px', color: '#64748B' }}>PRESENTED VOUCHER:</div>
              <div style={{ fontSize: '13px', fontWeight: 800, textDecoration: voucherBurned ? 'line-through' : 'none', color: voucherBurned ? '#94A3B8' : '#0F172A' }}>
                RW-BEAN-4491 • Free Flat White
              </div>
              <div style={{ fontSize: '11px', color: voucherBurned ? '#EF4444' : '#16A34A', fontWeight: 700, marginTop: '2px' }}>
                {voucherBurned ? 'VOUCHER BURNED & DESTROYED' : 'READY FOR VERIFICATION'}
              </div>
            </div>

            <Button
              variant={voucherBurned ? 'outline' : 'primary'}
              size="sm"
              onClick={() => setVoucherBurned(!voucherBurned)}
              style={{ width: '100%', fontSize: '11px' }}
            >
              {voucherBurned ? 'Reset Voucher to Active' : 'Cashier: Burn Single-Use Voucher'}
            </Button>
          </div>
        )}

        {/* Step 8: CRM, Google Reviews & Repeat Regulars */}
        {stepNum === '08' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
              <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '10px', color: '#64748B' }}>RETENTION BOOST</div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#16A34A' }}>+38%</div>
                <div style={{ fontSize: '10px', color: '#64748B' }}>vs non-loyalty guests</div>
              </div>
              <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '10px', color: '#64748B' }}>GOOGLE 5★ REVIEWS</div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#F59E0B' }}>+48 Reviews</div>
                <div style={{ fontSize: '10px', color: '#64748B' }}>Prompted post-visit</div>
              </div>
            </div>

            <div style={{ fontSize: '11px', color: '#475569', textAlign: 'center', backgroundColor: '#F0FDF4', padding: '6px 10px', borderRadius: '4px', border: '1px solid #BBF7D0' }}>
              ✓ Turn first-time walk-ins into predictable regular foot traffic.
            </div>
          </div>
        )}
      </div>

      {/* Footer Pill */}
      <div
        style={{
          padding: '8px 12px',
          backgroundColor: '#F8FAFC',
          borderTop: '1px solid var(--color-border-subtle)',
          fontSize: '11px',
          color: 'var(--color-text-muted)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10B981' }} />
          Interactive Step Demonstration
        </span>
        <button
          type="button"
          onClick={onNavigateDemo}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--color-primary)',
            fontWeight: 600,
            fontSize: '11px',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          Open Live Demo &rarr;
        </button>
      </div>
    </div>
  );
};
