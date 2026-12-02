import React, { useState } from 'react';
import {
  Check,
  Gift,
  QrCode,
  Star,
  Wifi,
} from 'lucide-react';
import { Button } from '../ui/Button';

export interface InteractiveFeaturePreviewProps {
  demoType:
    | 'pass'
    | 'dual-engine'
    | 'audit'
    | 'rewards'
    | 'terminal'
    | 'crm-profiles'
    | 'crm-cohorts'
    | 'qr-stand'
    | 'nfc-tap'
    | 'flash-offers'
    | 'automation'
    | 'reviews-prompt'
    | 'reviews-ai'
    | 'dashboard'
    | 'multi-branch';
  title?: string;
  onNavigateDemo?: () => void;
}

export const InteractiveFeaturePreview: React.FC<InteractiveFeaturePreviewProps> = ({
  demoType,
  onNavigateDemo,
}) => {
  // State for pass
  const [stamps, setStamps] = useState(7);
  const [stampToast, setStampToast] = useState<string | null>(null);

  // State for dual-engine
  const [engineMode, setEngineMode] = useState<'stamps' | 'points'>('stamps');
  const [spendAmount, setSpendAmount] = useState(350);

  // State for audit log
  const [auditLogs, setAuditLogs] = useState([
    { id: '1', time: '14:32:10', user: 'Sophia Chen', action: '+1 Stamp Awarded', cashier: 'Leo M.' },
    { id: '2', time: '14:15:02', user: 'Marcus Vance', action: 'Free Coffee Burned', cashier: 'Anna S.' },
    { id: '3', time: '13:58:44', user: 'Elena Rostova', action: 'Digital Pass Created', cashier: 'Self-serve QR' },
  ]);

  // State for rewards
  const [selectedReward, setSelectedReward] = useState<'coffee' | 'brunch'>('coffee');

  // State for terminal
  const [pin, setPin] = useState('1234');
  const [isBurned, setIsBurned] = useState(false);

  // State for CRM profiles
  const [activeProfile, setActiveProfile] = useState<'sophia' | 'marcus' | 'elena'>('sophia');

  // State for CRM cohorts
  const [activeCohort, setActiveCohort] = useState<'vip' | 'at-risk' | 'new'>('vip');

  // State for QR stand
  const [qrScanned, setQrScanned] = useState(false);

  // State for NFC
  const [nfcTapped, setNfcTapped] = useState(false);

  // State for flash offers
  const [offerActive, setOfferActive] = useState(true);

  // State for automation
  const [autoTriggered, setAutoTriggered] = useState(false);

  // State for review prompt
  const [selectedRating, setSelectedRating] = useState<number | null>(5);

  // State for AI reviews
  const [reviewTone, setReviewTone] = useState<'friendly' | 'formal' | 'promo'>('friendly');
  const [reviewSent, setReviewSent] = useState(false);

  // State for dashboard
  const [dashRange, setDashRange] = useState<'7d' | '30d'>('7d');

  // State for multi-branch
  const [activeBranch, setActiveBranch] = useState<'downtown' | 'metro'>('downtown');
  const [activeRole, setActiveRole] = useState<'owner' | 'cashier'>('cashier');

  return (
    <div
      style={{
        width: '100%',
        maxWidth: 440,
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        border: '1px solid var(--color-border)',
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
        backgroundColor: '#FFFFFF',
      }}
    >
      {/* Interactive Feature Demo Canvas */}
      <div style={{ padding: '16px', minHeight: 280, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {/* 1. Digital Loyalty Passes */}
        {demoType === 'pass' && (
          <div>
            <div style={{ backgroundColor: '#4F6BFF', color: '#FFFFFF', padding: '12px 14px', borderRadius: '10px 10px 0 0', textAlign: 'center' }}>
              <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.9 }}>
                Demo Café • Member Pass
              </div>
              <div style={{ fontSize: '15px', fontWeight: 800 }}>Sophia Chen</div>
              <div style={{ fontSize: '11px', opacity: 0.85 }}>VIP Regular • {stamps} / 10 Stamps</div>
            </div>

            <div style={{ padding: '14px', border: '1px solid #E2E8F0', borderTop: 'none', borderRadius: '0 0 10px 10px', backgroundColor: '#F8FAFC' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px', marginBottom: '12px' }}>
                {Array.from({ length: 10 }).map((_, i) => {
                  const isStamped = i < stamps;
                  const isMilestone = i === 4 || i === 9;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setStamps(i + 1);
                        setStampToast(`Stamp #${i + 1} marked.`);
                        setTimeout(() => setStampToast(null), 2000);
                      }}
                      style={{
                        aspectRatio: '1',
                        borderRadius: '6px',
                        backgroundColor: isStamped ? '#4F6BFF' : isMilestone ? '#FEF3C7' : '#FFFFFF',
                        color: isStamped ? '#FFFFFF' : isMilestone ? '#D97706' : '#94A3B8',
                        border: '1px dashed',
                        borderColor: isStamped ? '#4F6BFF' : isMilestone ? '#F59E0B' : '#CBD5E1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                      title={`Click stamp #${i + 1}`}
                    >
                      {isStamped ? <Check size={13} strokeWidth={3} /> : isMilestone ? <Gift size={12} /> : i + 1}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: '#64748B' }}>
                  {stamps >= 10 ? '🎉 Free reward unlocked!' : `${10 - stamps} stamps to free coffee`}
                </span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      const next = stamps >= 10 ? 1 : stamps + 1;
                      setStamps(next);
                      setStampToast(next === 10 ? '🎉 Reward unlocked!' : `Stamp #${next} added.`);
                      setTimeout(() => setStampToast(null), 2000);
                    }}
                    style={{ fontSize: '11px', height: 28, padding: '0 10px' }}
                  >
                    +1 Stamp
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setStamps(0)}
                    style={{ fontSize: '11px', height: 28, padding: '0 8px' }}
                  >
                    Reset
                  </Button>
                </div>
              </div>

              {stampToast && (
                <div style={{ marginTop: '8px', padding: '4px 8px', backgroundColor: '#F0FDF4', color: '#16A34A', fontSize: '11px', borderRadius: '4px', textAlign: 'center', fontWeight: 600 }}>
                  {stampToast}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. Dual Engine: Stamps & Points */}
        {demoType === 'dual-engine' && (
          <div>
            <div style={{ display: 'flex', backgroundColor: '#F1F5F9', borderRadius: '8px', padding: '3px', marginBottom: '14px' }}>
              <button
                type="button"
                onClick={() => setEngineMode('stamps')}
                style={{
                  flex: 1,
                  padding: '6px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '11px',
                  fontWeight: engineMode === 'stamps' ? 700 : 500,
                  backgroundColor: engineMode === 'stamps' ? '#FFFFFF' : 'transparent',
                  color: engineMode === 'stamps' ? '#4F6BFF' : '#64748B',
                  cursor: 'pointer',
                }}
              >
                10-Stamp Card Engine
              </button>
              <button
                type="button"
                onClick={() => setEngineMode('points')}
                style={{
                  flex: 1,
                  padding: '6px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '11px',
                  fontWeight: engineMode === 'points' ? 700 : 500,
                  backgroundColor: engineMode === 'points' ? '#FFFFFF' : 'transparent',
                  color: engineMode === 'points' ? '#4F6BFF' : '#64748B',
                  cursor: 'pointer',
                }}
              >
                Points per Currency Engine
              </button>
            </div>

            {engineMode === 'stamps' ? (
              <div style={{ padding: '14px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Rule: 1 Stamp per Coffee Transaction</div>
                <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '10px' }}>5 Stamps = Free Flat White • 10 Stamps = 25% Off Brunch</div>
                <div style={{ height: 10, backgroundColor: '#E2E8F0', borderRadius: '5px', overflow: 'hidden', marginBottom: '10px' }}>
                  <div style={{ width: '60%', height: '100%', backgroundColor: '#4F6BFF' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#475569' }}>
                  <span>Current: 6 / 10 stamps</span>
                  <span style={{ color: '#16A34A', fontWeight: 600 }}>Milestone 1 unlocked</span>
                </div>
              </div>
            ) : (
              <div style={{ padding: '14px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700 }}>Simulate Bill Amount:</span>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#4F6BFF' }}>₹{spendAmount}</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="1000"
                  step="50"
                  value={spendAmount}
                  onChange={(e) => setSpendAmount(Number(e.target.value))}
                  style={{ width: '100%', marginBottom: '10px' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#475569', paddingTop: '6px', borderTop: '1px solid #E2E8F0' }}>
                  <span>Rate: 10 Pts per ₹100</span>
                  <span style={{ fontWeight: 700, color: '#16A34A' }}>Earns: {Math.round(spendAmount / 10)} Points</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. Customer Participation Tracking */}
        {demoType === 'audit' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>Audited Scan Ledger</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const now = new Date();
                  const timeStr = now.toTimeString().split(' ')[0];
                  setAuditLogs([
                    { id: Date.now().toString(), time: timeStr, user: 'Priya Patel', action: '+1 Stamp Awarded', cashier: 'Terminal #1' },
                    ...auditLogs.slice(0, 2),
                  ]);
                }}
                style={{ fontSize: '10px', height: 26, padding: '0 8px' }}
              >
                + Walk-in Scan
              </Button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {auditLogs.map((log) => (
                <div key={log.id} style={{ padding: '8px 10px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px' }}>
                  <div>
                    <span style={{ fontWeight: 700, color: '#0F172A' }}>{log.user}</span>
                    <span style={{ color: '#4F6BFF', marginLeft: '6px' }}>{log.action}</span>
                  </div>
                  <span style={{ color: '#94A3B8', fontFamily: 'monospace' }}>{log.time}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '8px', fontSize: '10px', color: '#64748B', textAlign: 'center' }}>
              Immutable audit ledger guarantees zero discrepancy in staff award metrics.
            </div>
          </div>
        )}

        {/* 4. Milestone Rewards Catalog */}
        {demoType === 'rewards' && (
          <div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <button
                type="button"
                onClick={() => setSelectedReward('coffee')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '6px',
                  border: selectedReward === 'coffee' ? '2px solid #4F6BFF' : '1px solid #E2E8F0',
                  backgroundColor: selectedReward === 'coffee' ? '#EEF2FF' : '#FFFFFF',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#4F6BFF' }}>5 Stamps</div>
                <div style={{ fontSize: '12px', fontWeight: 800 }}>Free Flat White</div>
              </button>
              <button
                type="button"
                onClick={() => setSelectedReward('brunch')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '6px',
                  border: selectedReward === 'brunch' ? '2px solid #4F6BFF' : '1px solid #E2E8F0',
                  backgroundColor: selectedReward === 'brunch' ? '#EEF2FF' : '#FFFFFF',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#D97706' }}>10 Stamps</div>
                <div style={{ fontSize: '12px', fontWeight: 800 }}>20% Off Brunch</div>
              </button>
            </div>

            <div style={{ padding: '10px 12px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
              <div style={{ fontSize: '10px', color: '#64748B', marginBottom: '4px' }}>SINGLE-USE REDEMPTION CODE</div>
              <div style={{ fontSize: '13px', fontFamily: 'monospace', fontWeight: 800, color: '#0F172A', letterSpacing: '0.05em' }}>
                {selectedReward === 'coffee' ? 'RW-BEAN-4491' : 'RW-BEAN-9812'}
              </div>
              <div style={{ fontSize: '11px', color: '#16A34A', marginTop: '4px', fontWeight: 600 }}>
                ✓ Validated in Cashier Terminal
              </div>
            </div>
          </div>
        )}

        {/* 5. Cashier Verification & Redemption Terminal */}
        {demoType === 'terminal' && (
          <div>
            <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', marginBottom: '10px' }}>
              <div style={{ fontSize: '11px', color: '#64748B' }}>DETECTED VOUCHER:</div>
              <div style={{ fontSize: '13px', fontWeight: 800, textDecoration: isBurned ? 'line-through' : 'none', color: isBurned ? '#94A3B8' : '#0F172A' }}>
                RW-BEAN-4491 • Free Flat White
              </div>
              <div style={{ fontSize: '11px', color: isBurned ? '#EF4444' : '#16A34A', fontWeight: 700, marginTop: '2px' }}>
                {isBurned ? 'STATUS: BURNED & INVALIDATED' : 'STATUS: READY FOR REDEMPTION'}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                type="text"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="PIN"
                style={{ width: 80, padding: '6px', borderRadius: '4px', border: '1px solid #CBD5E1', fontSize: '12px', textAlign: 'center', fontFamily: 'monospace' }}
              />
              {isBurned ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsBurned(false)}
                  style={{ flex: 1, fontSize: '11px' }}
                >
                  Reset Voucher
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsBurned(true)}
                  style={{ flex: 1, fontSize: '11px' }}
                >
                  Verify & Burn Voucher
                </Button>
              )}
            </div>
          </div>
        )}

        {/* 6. Unified Customer CRM Profiles */}
        {demoType === 'crm-profiles' && (
          <div>
            <div style={{ display: 'flex', gap: '4px', marginBottom: '10px' }}>
              {[
                { id: 'sophia', label: 'Sophia Chen', visits: 14, spend: '₹4,200', tier: 'VIP Regular' },
                { id: 'marcus', label: 'Marcus Vance', visits: 8, spend: '₹2,400', tier: 'Regular' },
                { id: 'elena', label: 'Elena Rostova', visits: 22, spend: '₹7,100', tier: 'Super VIP' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActiveProfile(p.id as any)}
                  style={{
                    flex: 1,
                    padding: '5px',
                    borderRadius: '4px',
                    border: activeProfile === p.id ? '1px solid #4F6BFF' : '1px solid #E2E8F0',
                    backgroundColor: activeProfile === p.id ? '#EEF2FF' : '#FFFFFF',
                    fontSize: '11px',
                    fontWeight: activeProfile === p.id ? 700 : 500,
                    color: activeProfile === p.id ? '#4F6BFF' : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  {p.label.split(' ')[0]}
                </button>
              ))}
            </div>

            <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '13px', fontWeight: 800 }}>
                  {activeProfile === 'sophia' && 'Sophia Chen (VIP)'}
                  {activeProfile === 'marcus' && 'Marcus Vance (Regular)'}
                  {activeProfile === 'elena' && 'Elena Rostova (Super VIP)'}
                </span>
                <span style={{ fontSize: '10px', color: '#16A34A', fontWeight: 700, backgroundColor: '#F0FDF4', padding: '2px 6px', borderRadius: '4px' }}>
                  ACTIVE
                </span>
              </div>
              <div style={{ fontSize: '11px', color: '#64748B', lineHeight: 1.5 }}>
                {activeProfile === 'sophia' && '14 visits • ₹4,200 lifetime spend • Prefers oat milk flat white, extra hot.'}
                {activeProfile === 'marcus' && '8 visits • ₹2,400 lifetime spend • Weekend brunch regular at Metro Hub.'}
                {activeProfile === 'elena' && '22 visits • ₹7,100 lifetime spend • Top 1% regular; invites corporate groups.'}
              </div>
            </div>
          </div>
        )}

        {/* 7. Customer Segmentation & Cohorts */}
        {demoType === 'crm-cohorts' && (
          <div>
            <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
              {[
                { id: 'vip', label: 'VIP Regulars (248)', col: '#4F6BFF' },
                { id: 'at-risk', label: 'At-Risk 30d (84)', col: '#EF4444' },
                { id: 'new', label: 'New Signups (92)', col: '#10B981' },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCohort(c.id as any)}
                  style={{
                    flex: 1,
                    padding: '6px 4px',
                    borderRadius: '4px',
                    border: activeCohort === c.id ? `1px solid ${c.col}` : '1px solid #E2E8F0',
                    backgroundColor: activeCohort === c.id ? '#FFFFFF' : '#F8FAFC',
                    fontSize: '10px',
                    fontWeight: activeCohort === c.id ? 700 : 500,
                    color: activeCohort === c.id ? c.col : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '11px' }}>
              {activeCohort === 'vip' && (
                <div>
                  <div style={{ fontWeight: 700, color: '#4F6BFF', marginBottom: '2px' }}>Cohort: 4+ visits per month</div>
                  <div style={{ color: '#475569' }}>Generates 62% of store repeat revenue. Automated trigger sends monthly tasting invites.</div>
                </div>
              )}
              {activeCohort === 'at-risk' && (
                <div>
                  <div style={{ fontWeight: 700, color: '#EF4444', marginBottom: '2px' }}>Cohort: No visit in 21-45 days</div>
                  <div style={{ color: '#475569' }}>Win-back automation delivers a 20% bounce-back perk to recover dormant regulars.</div>
                </div>
              )}
              {activeCohort === 'new' && (
                <div>
                  <div style={{ fontWeight: 700, color: '#10B981', marginBottom: '2px' }}>Cohort: Joined in last 7 days</div>
                  <div style={{ color: '#475569' }}>Onboarding trigger sends 2nd-visit reminder within 72 hours for fast habit-forming.</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 8. Counter & Table QR Code Passes */}
        {demoType === 'qr-stand' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', marginBottom: '10px' }}>
              <QrCode size={70} color="#0F172A" />
            </div>
            <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>Counter Acrylic Stand Preview</div>
            <Button
              variant={qrScanned ? 'outline' : 'primary'}
              size="sm"
              onClick={() => setQrScanned(!qrScanned)}
              style={{ fontSize: '11px' }}
            >
              {qrScanned ? '✓ Member Pass Opened in Safari (0.8s)' : 'Simulate Guest Camera Scan'}
            </Button>
            {qrScanned && (
              <div style={{ marginTop: '8px', fontSize: '11px', color: '#16A34A', fontWeight: 600 }}>
                Zero App Download Friction • Instant Pass Issued
              </div>
            )}
          </div>
        )}

        {/* 9. Physical NFC Card Support with QR Fallback */}
        {demoType === 'nfc-tap' && (
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                maxWidth: 240,
                margin: '0 auto 12px',
                padding: '16px',
                borderRadius: '12px',
                backgroundColor: '#0F172A',
                color: '#FFFFFF',
                boxShadow: '0 8px 16px rgba(0,0,0,0.15)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.06em' }}>REPLOYTY NFC PASS</span>
                <Wifi size={14} />
              </div>
              <div style={{ fontSize: '14px', fontWeight: 800, textAlign: 'left' }}>VIP MEMBER</div>
              <div style={{ fontSize: '10px', color: '#94A3B8', textAlign: 'left' }}>Tap back of phone</div>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setNfcTapped(true);
                setTimeout(() => setNfcTapped(false), 3000);
              }}
              style={{ fontSize: '11px' }}
            >
              {nfcTapped ? '✓ NFC Read: Member Pass Active' : 'Tap Phone (Simulate Contactless NFC)'}
            </Button>
          </div>
        )}

        {/* 10. Special Promotional Offers */}
        {demoType === 'flash-offers' && (
          <div>
            <div style={{ padding: '12px', backgroundColor: offerActive ? '#EEF2FF' : '#F1F5F9', borderRadius: '8px', border: offerActive ? '1px solid #4F6BFF' : '1px solid #CBD5E1', marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, color: offerActive ? '#4F6BFF' : '#64748B', backgroundColor: '#FFFFFF', padding: '1px 6px', borderRadius: '4px' }}>
                  {offerActive ? 'FLASH DEAL ACTIVE' : 'PROMO PAUSED'}
                </span>
                <span style={{ fontSize: '11px', color: '#64748B' }}>Tuesdays 08:00 - 12:00</span>
              </div>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>
                2-for-1 Flat White on Slow Mornings
              </div>
              <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                Automatically visible in customer mobile wallet feed.
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setOfferActive(!offerActive)}
              style={{ width: '100%', fontSize: '11px' }}
            >
              {offerActive ? 'Pause Promotional Deal' : 'Publish Promotional Deal'}
            </Button>
          </div>
        )}

        {/* 11. Automated Retention Workflows */}
        {demoType === 'automation' && (
          <div>
            <div style={{ padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', marginBottom: '10px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#4F6BFF', marginBottom: '4px' }}>
                TRIGGER RULE: INACTIVITY DETECTED
              </div>
              <div style={{ fontSize: '12px', color: '#0F172A', lineHeight: 1.4 }}>
                If Customer Visit Gap &gt; 21 Days &rarr; Auto-send Free Pastry Perk
              </div>
            </div>

            <Button
              variant={autoTriggered ? 'outline' : 'primary'}
              size="sm"
              onClick={() => {
                setAutoTriggered(true);
                setTimeout(() => setAutoTriggered(false), 3000);
              }}
              style={{ width: '100%', fontSize: '11px' }}
            >
              {autoTriggered ? '✓ Win-Back Trigger Fired to Marcus Vance' : 'Simulate Inactivity Check Execution'}
            </Button>
          </div>
        )}

        {/* 12. Google Review Collection Flow */}
        {demoType === 'reviews-prompt' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>How was your visit at Demo Café?</div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginBottom: '12px' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setSelectedRating(star)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
                >
                  <Star
                    size={22}
                    fill={(selectedRating || 0) >= star ? '#F59E0B' : 'transparent'}
                    color={(selectedRating || 0) >= star ? '#F59E0B' : '#CBD5E1'}
                  />
                </button>
              ))}
            </div>

            <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '11px' }}>
              {(selectedRating || 0) >= 4 ? (
                <span style={{ color: '#16A34A', fontWeight: 600 }}>
                  ★ 4-5 Stars: Directs guest to official Google Maps review page!
                </span>
              ) : (
                <span style={{ color: '#D97706', fontWeight: 600 }}>
                  1-3 Stars: Routes feedback privately to owner inbox without public rating damage.
                </span>
              )}
            </div>
          </div>
        )}

        {/* 13. AI-Assisted Review Reply Drafter */}
        {demoType === 'reviews-ai' && (
          <div>
            <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
              {(['friendly', 'formal', 'promo'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setReviewTone(t);
                    setReviewSent(false);
                  }}
                  style={{
                    flex: 1,
                    padding: '4px',
                    borderRadius: '4px',
                    border: reviewTone === t ? '1px solid #4F6BFF' : '1px solid #E2E8F0',
                    backgroundColor: reviewTone === t ? '#EEF2FF' : '#FFFFFF',
                    fontSize: '10px',
                    fontWeight: reviewTone === t ? 700 : 500,
                    color: reviewTone === t ? '#4F6BFF' : '#64748B',
                    textTransform: 'capitalize',
                    cursor: 'pointer',
                  }}
                >
                  {t} Tone
                </button>
              ))}
            </div>

            <div style={{ padding: '8px 10px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '11px', fontStyle: 'italic', color: '#334155', marginBottom: '8px' }}>
              {reviewTone === 'friendly' && '"Thanks so much for the love! Our team is thrilled you enjoyed the flat white. See you again soon!"'}
              {reviewTone === 'formal' && '"Thank you for your review. We are dedicated to providing excellent hospitality and look forward to your next visit."'}
              {reviewTone === 'promo' && '"Thanks! Next time you drop in, try our weekend pastries—they pair perfectly with your favorite coffee!"'}
            </div>

            <Button
              variant={reviewSent ? 'outline' : 'primary'}
              size="sm"
              onClick={() => setReviewSent(true)}
              style={{ width: '100%', fontSize: '11px' }}
            >
              {reviewSent ? '✓ Response Published to Google Reviews' : 'Approve & Publish AI Reply'}
            </Button>
          </div>
        )}

        {/* 14. Real-Time Business Dashboard */}
        {demoType === 'dashboard' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700 }}>Demo Café Performance</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                {(['7d', '30d'] as const).map((range) => (
                  <button
                    key={range}
                    type="button"
                    onClick={() => setDashRange(range)}
                    style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '10px',
                      fontWeight: dashRange === range ? 700 : 500,
                      backgroundColor: dashRange === range ? '#4F6BFF' : '#F1F5F9',
                      color: dashRange === range ? '#FFFFFF' : '#64748B',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {range === '7d' ? '7 Days' : '30 Days'}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
              <div style={{ padding: '8px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '10px', color: '#64748B' }}>RETENTION RATE</div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#16A34A' }}>68.4%</div>
              </div>
              <div style={{ padding: '8px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '10px', color: '#64748B' }}>ATTRIBUTED REVENUE</div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#4F6BFF' }}>
                  {dashRange === '7d' ? '₹84,200' : '₹3,84,000'}
                </div>
              </div>
            </div>
            <div style={{ fontSize: '10px', color: '#64748B', textAlign: 'center' }}>
              Aggregated live metrics across all branch POS terminals.
            </div>
          </div>
        )}

        {/* 15. Multi-Branch & Role-Based Staff Access */}
        {demoType === 'multi-branch' && (
          <div>
            <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
              <button
                type="button"
                onClick={() => setActiveBranch('downtown')}
                style={{
                  flex: 1,
                  padding: '4px',
                  borderRadius: '4px',
                  border: activeBranch === 'downtown' ? '1px solid #4F6BFF' : '1px solid #E2E8F0',
                  backgroundColor: activeBranch === 'downtown' ? '#EEF2FF' : '#FFFFFF',
                  fontSize: '10px',
                  fontWeight: activeBranch === 'downtown' ? 700 : 500,
                  color: activeBranch === 'downtown' ? '#4F6BFF' : '#64748B',
                  cursor: 'pointer',
                }}
              >
                Downtown Flagship
              </button>
              <button
                type="button"
                onClick={() => setActiveBranch('metro')}
                style={{
                  flex: 1,
                  padding: '4px',
                  borderRadius: '4px',
                  border: activeBranch === 'metro' ? '1px solid #4F6BFF' : '1px solid #E2E8F0',
                  backgroundColor: activeBranch === 'metro' ? '#EEF2FF' : '#FFFFFF',
                  fontSize: '10px',
                  fontWeight: activeBranch === 'metro' ? 700 : 500,
                  color: activeBranch === 'metro' ? '#4F6BFF' : '#64748B',
                  cursor: 'pointer',
                }}
              >
                Metro Hub Branch
              </button>
            </div>

            <div style={{ padding: '8px 10px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #E2E8F0', fontSize: '11px', marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontWeight: 700 }}>Active Role:</span>
                <span style={{ color: activeRole === 'owner' ? '#4F6BFF' : '#16A34A', fontWeight: 700 }}>
                  {activeRole === 'owner' ? 'Owner (Full Access)' : 'Cashier (Terminal Only)'}
                </span>
              </div>
              <div style={{ fontSize: '10px', color: '#64748B' }}>
                {activeRole === 'cashier'
                  ? 'Cashier PIN access enabled for stamping and reward burns. Billing & customer exports locked.'
                  : 'Full access to billing, pricing tiers, branch creation, and audit trails.'}
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveRole(activeRole === 'owner' ? 'cashier' : 'owner')}
              style={{ width: '100%', fontSize: '11px' }}
            >
              Switch Role to {activeRole === 'owner' ? 'Cashier' : 'Owner'}
            </Button>
          </div>
        )}
      </div>

      {/* Verified Interactive Footer Bar */}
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
          Live Interactive Demo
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
          Open in Demo Playground &rarr;
        </button>
      </div>
    </div>
  );
};
