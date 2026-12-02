import React, { useState, useEffect } from 'react';
import {
  Check,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useScrollReveal } from '../../utils/useScrollReveal';

export interface PricingViewProps {
  onNavigate: (route: string) => void;
}

interface PlanData {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  priceMinor: number;
  yearlyPriceMinor: number | null;
  currency: string;
  maxCustomers: number;
  maxBranches: number;
  maxStaff: number;
  features: string[];
  limits?: {
    maxRewards?: number;
    maxOffers?: number;
    monthlyAiDrafts?: number;
    exportsAllowed?: boolean;
  } | null;
}

const FALLBACK_PLANS: PlanData[] = [
  {
    id: 'plan_free_starter',
    name: 'Free Starter',
    slug: 'free',
    description: 'Essential digital loyalty card and customer CRM for single-location businesses.',
    priceMinor: 0,
    yearlyPriceMinor: 0,
    currency: 'INR',
    maxCustomers: 100,
    maxBranches: 1,
    maxStaff: 2,
    features: ['CUSTOMER_CRM', 'LOYALTY', 'CATALOG', 'BRANCHES', 'STAFF'],
    limits: { maxRewards: 2, maxOffers: 1, monthlyAiDrafts: 0, exportsAllowed: false },
  },
  {
    id: 'plan_starter_regulars',
    name: 'Starter Regulars',
    slug: 'starter',
    description: 'Core loyalty engine with rewards, customer reviews, and staff terminal.',
    priceMinor: 149900,
    yearlyPriceMinor: 1499000,
    currency: 'INR',
    maxCustomers: 1000,
    maxBranches: 2,
    maxStaff: 5,
    features: ['CUSTOMER_CRM', 'LOYALTY', 'REWARDS', 'OFFERS', 'REVIEWS', 'CATALOG', 'BRANCHES', 'STAFF', 'ANALYTICS', 'EXPORTS'],
    limits: { maxRewards: 50, maxOffers: 25, monthlyAiDrafts: 10, exportsAllowed: true },
  },
  {
    id: 'plan_growth_retention',
    name: 'Growth Retention',
    slug: 'growth',
    description: 'Multi-branch operations, automated retention workflows, and AI review replies.',
    priceMinor: 299900,
    yearlyPriceMinor: 2999000,
    currency: 'INR',
    maxCustomers: 5000,
    maxBranches: 5,
    maxStaff: 15,
    features: ['CUSTOMER_CRM', 'LOYALTY', 'REWARDS', 'OFFERS', 'REVIEWS', 'CATALOG', 'BRANCHES', 'STAFF', 'ANALYTICS', 'EXPORTS', 'RETENTION_WORKFLOWS', 'AI_REVIEW_ASSISTANT', 'CAMPAIGNS'],
    limits: { maxRewards: 200, maxOffers: 100, monthlyAiDrafts: 100, exportsAllowed: true },
  },
  {
    id: 'plan_enterprise_scale',
    name: 'Enterprise Scale',
    slug: 'enterprise',
    description: 'Full custom retention infrastructure, dedicated support, and enterprise scale.',
    priceMinor: 999900,
    yearlyPriceMinor: 9999000,
    currency: 'INR',
    maxCustomers: 50000,
    maxBranches: 50,
    maxStaff: 100,
    features: ['CUSTOMER_CRM', 'LOYALTY', 'REWARDS', 'OFFERS', 'REVIEWS', 'CATALOG', 'BRANCHES', 'STAFF', 'ANALYTICS', 'EXPORTS', 'RETENTION_WORKFLOWS', 'AI_REVIEW_ASSISTANT', 'CAMPAIGNS', 'AUTOMATIONS', 'CUSTOM_NFC'],
    limits: { maxRewards: 1000, maxOffers: 500, monthlyAiDrafts: 1000, exportsAllowed: true },
  },
];

export const PricingView: React.FC<PricingViewProps> = ({ onNavigate }) => {
  useScrollReveal();
  const [billingPeriod, setBillingPeriod] = useState<'MONTHLY' | 'YEARLY'>('MONTHLY');
  const [plans, setPlans] = useState<PlanData[]>(FALLBACK_PLANS);

  useEffect(() => {
    let mounted = true;
    fetch('/api/public/plans')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data?.plans && Array.isArray(data.plans) && data.plans.length > 0) {
          setPlans(data.plans);
        }
      })
      .catch(() => {
        // Fall back gracefully to canonical plans
      });
    return () => {
      mounted = false;
    };
  }, []);

  const formatPrice = (minor: number) => {
    if (minor === 0) return '₹0';
    const amount = Math.floor(minor / 100);
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  return (
    <div style={{ width: '100%', backgroundColor: 'var(--color-bg)' }}>
      {/* Header Banner */}
      <section
        style={{
          padding: 'var(--space-16) var(--space-4) var(--space-10)',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid var(--color-border)',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: 880, margin: '0 auto' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-primary-subtle)',
              color: 'var(--color-primary)',
              fontSize: 'var(--font-size-sm)',
              fontWeight: 600,
              marginBottom: 'var(--space-4)',
            }}
          >
            <Sparkles size={16} />
            Official Commercial Packages
          </div>
          <h1
            style={{
              fontSize: 'clamp(2.2rem, 4.5vw, 3.5rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: 'var(--color-text-primary)',
              marginBottom: 'var(--space-4)',
            }}
          >
            Transparent, predictable pricing.
          </h1>
          <p
            style={{
              fontSize: 'var(--font-size-lg)',
              color: 'var(--color-text-secondary)',
              lineHeight: 1.6,
              maxWidth: 640,
              margin: '0 auto var(--space-8)',
            }}
          >
            Start free, then scale as your regular customer community expands. All plans include digital loyalty passes and counter cashier terminal access.
          </p>

          {/* Billing Interval Toggle */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '4px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-surface-muted)',
              border: '1px solid var(--color-border)',
              gap: '4px',
            }}
          >
            <button
              onClick={() => setBillingPeriod('MONTHLY')}
              style={{
                padding: '8px 20px',
                borderRadius: 'var(--radius-full)',
                fontSize: 'var(--font-size-sm)',
                fontWeight: billingPeriod === 'MONTHLY' ? 600 : 500,
                color: billingPeriod === 'MONTHLY' ? '#FFFFFF' : 'var(--color-text-secondary)',
                backgroundColor: billingPeriod === 'MONTHLY' ? 'var(--color-primary)' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingPeriod('YEARLY')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 20px',
                borderRadius: 'var(--radius-full)',
                fontSize: 'var(--font-size-sm)',
                fontWeight: billingPeriod === 'YEARLY' ? 600 : 500,
                color: billingPeriod === 'YEARLY' ? '#FFFFFF' : 'var(--color-text-secondary)',
                backgroundColor: billingPeriod === 'YEARLY' ? 'var(--color-primary)' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <span>Annual Billing</span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: billingPeriod === 'YEARLY' ? 'rgba(255, 255, 255, 0.25)' : '#DCFCE7',
                  color: billingPeriod === 'YEARLY' ? '#FFFFFF' : '#15803D',
                }}
              >
                2 Months Free
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Pricing Cards Grid */}
      <section style={{ maxWidth: 1240, margin: '0 auto', padding: 'var(--space-12) var(--space-4)' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 'var(--space-6)',
            alignItems: 'stretch',
            marginBottom: 'var(--space-16)',
          }}
        >
          {plans.map((plan) => {
            const isPopular = plan.slug === 'starter';
            const price = billingPeriod === 'YEARLY' && plan.yearlyPriceMinor !== null
              ? plan.yearlyPriceMinor
              : plan.priceMinor;

            const periodLabel = billingPeriod === 'YEARLY' ? '/ year' : '/ month';

            return (
              <div
                key={plan.id}
                className="interactive-card reveal-on-scroll"
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-card)',
                  border: isPopular ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                  padding: 'var(--space-8) var(--space-6)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  boxShadow: isPopular ? '0 12px 30px rgba(79, 107, 255, 0.12)' : 'var(--shadow-card)',
                }}
              >
                {isPopular && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -12,
                      right: 24,
                      backgroundColor: 'var(--color-primary)',
                      color: '#FFFFFF',
                      padding: '3px 12px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '11px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}
                  >
                    Recommended
                  </div>
                )}

                <div>
                  <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--color-text-primary)', margin: '0 0 6px' }}>
                    {plan.name}
                  </h3>
                  <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', minHeight: 40, margin: '0 0 20px', lineHeight: 1.5 }}>
                    {plan.description}
                  </p>

                  <div style={{ marginBottom: '24px' }}>
                    <span style={{ fontSize: '36px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                      {formatPrice(price)}
                    </span>
                    <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>
                      {' '}{periodLabel}
                    </span>
                  </div>

                  {/* Core Capacity Limits */}
                  <div
                    style={{
                      padding: '12px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--color-bg)',
                      border: '1px solid var(--color-border)',
                      marginBottom: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      fontSize: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)' }}>
                      <span>Max Regular Customers:</span>
                      <strong style={{ color: 'var(--color-text-primary)' }}>{plan.maxCustomers.toLocaleString()}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)' }}>
                      <span>Store Branches:</span>
                      <strong style={{ color: 'var(--color-text-primary)' }}>{plan.maxBranches}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)' }}>
                      <span>Staff Members:</span>
                      <strong style={{ color: 'var(--color-text-primary)' }}>{plan.maxStaff}</strong>
                    </div>
                  </div>

                  {/* Included Features Bullet Points */}
                  <div style={{ marginBottom: '24px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.04em' }}>
                      Included In Plan
                    </div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                        <Check size={16} color="var(--color-success)" style={{ flexShrink: 0 }} />
                        <span>Digital PWA Loyalty Card</span>
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                        <Check size={16} color="var(--color-success)" style={{ flexShrink: 0 }} />
                        <span>Counter Cashier Terminal</span>
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                        <Check size={16} color="var(--color-success)" style={{ flexShrink: 0 }} />
                        <span>High-Res Print QR Stand Generator</span>
                      </li>

                      {plan.limits?.maxRewards ? (
                        <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                          <Check size={16} color="var(--color-success)" style={{ flexShrink: 0 }} />
                          <span>Up to {plan.limits.maxRewards} Active Rewards</span>
                        </li>
                      ) : null}

                      {plan.features.includes('REVIEWS') ? (
                        <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                          <Check size={16} color="var(--color-success)" style={{ flexShrink: 0 }} />
                          <span>Google Review Collection</span>
                        </li>
                      ) : null}

                      {plan.features.includes('AI_REVIEW_ASSISTANT') ? (
                        <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                          <Check size={16} color="var(--color-success)" style={{ flexShrink: 0 }} />
                          <span>AI Review Assistant Drafts</span>
                        </li>
                      ) : null}

                      {plan.features.includes('RETENTION_WORKFLOWS') ? (
                        <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                          <Check size={16} color="var(--color-success)" style={{ flexShrink: 0 }} />
                          <span>Automated Retention Workflows</span>
                        </li>
                      ) : null}

                      {plan.features.includes('CUSTOM_NFC') ? (
                        <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                          <Check size={16} color="var(--color-success)" style={{ flexShrink: 0 }} />
                          <span>Dedicated NFC Cards & Provisioning</span>
                        </li>
                      ) : null}
                    </ul>
                  </div>
                </div>

                <div style={{ marginTop: 'auto', paddingTop: '16px' }}>
                  {plan.slug === 'enterprise' ? (
                    <Button
                      variant="outline"
                      size="md"
                      style={{ width: '100%' }}
                      onClick={() => onNavigate('contact')}
                    >
                      Contact Sales
                    </Button>
                  ) : (
                    <Button
                      variant={isPopular ? 'primary' : 'outline'}
                      size="md"
                      style={{ width: '100%' }}
                      onClick={() => onNavigate('get-started')}
                      rightIcon={<ArrowRight size={14} />}
                    >
                      {plan.priceMinor === 0 ? 'Get Started Free' : `Apply for ${plan.name}`}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Feature Comparison Matrix */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-card)',
            border: '1px solid var(--color-border)',
            padding: 'var(--space-8)',
            boxShadow: 'var(--shadow-subtle)',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
            <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-text-primary)' }}>
              Complete Feature Comparison Matrix
            </h2>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              Detailed capabilities across each Reployty tier.
            </p>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 680 }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                  <th style={{ padding: '12px 16px', fontSize: '14px', color: 'var(--color-text-primary)' }}>Platform Capability</th>
                  <th style={{ padding: '12px 16px', fontSize: '14px', color: 'var(--color-text-primary)' }}>Free Starter</th>
                  <th style={{ padding: '12px 16px', fontSize: '14px', color: 'var(--color-primary)' }}>Starter Regulars</th>
                  <th style={{ padding: '12px 16px', fontSize: '14px', color: 'var(--color-text-primary)' }}>Growth Retention</th>
                  <th style={{ padding: '12px 16px', fontSize: '14px', color: 'var(--color-text-primary)' }}>Enterprise Scale</th>
                </tr>
              </thead>
              <tbody style={{ fontSize: '13px' }}>
                <tr style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>Max Regular Customers</td>
                  <td style={{ padding: '12px 16px' }}>100</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>1,000</td>
                  <td style={{ padding: '12px 16px' }}>5,000</td>
                  <td style={{ padding: '12px 16px' }}>50,000+</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>Branches Allowed</td>
                  <td style={{ padding: '12px 16px' }}>1</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>2</td>
                  <td style={{ padding: '12px 16px' }}>5</td>
                  <td style={{ padding: '12px 16px' }}>50</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>Staff Terminal Logins</td>
                  <td style={{ padding: '12px 16px' }}>2</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>5</td>
                  <td style={{ padding: '12px 16px' }}>15</td>
                  <td style={{ padding: '12px 16px' }}>100</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>Digital Loyalty Cards (QR PWA)</td>
                  <td style={{ padding: '12px 16px' }}>✓ Included</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>✓ Included</td>
                  <td style={{ padding: '12px 16px' }}>✓ Included</td>
                  <td style={{ padding: '12px 16px' }}>✓ Included</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>Counter Cashier Terminal</td>
                  <td style={{ padding: '12px 16px' }}>✓ Included</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>✓ Included</td>
                  <td style={{ padding: '12px 16px' }}>✓ Included</td>
                  <td style={{ padding: '12px 16px' }}>✓ Included</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>Active Rewards Catalog</td>
                  <td style={{ padding: '12px 16px' }}>2 Rewards</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>50 Rewards</td>
                  <td style={{ padding: '12px 16px' }}>200 Rewards</td>
                  <td style={{ padding: '12px 16px' }}>1,000 Rewards</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>Google Review Routing</td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)' }}>—</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>✓ Included</td>
                  <td style={{ padding: '12px 16px' }}>✓ Included</td>
                  <td style={{ padding: '12px 16px' }}>✓ Included</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>AI Review Reply Assistant</td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)' }}>—</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>10 drafts/mo</td>
                  <td style={{ padding: '12px 16px' }}>100 drafts/mo</td>
                  <td style={{ padding: '12px 16px' }}>1,000 drafts/mo</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>Automated Retention Workflows</td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)' }}>—</td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)' }}>—</td>
                  <td style={{ padding: '12px 16px' }}>✓ Included</td>
                  <td style={{ padding: '12px 16px' }}>✓ Included</td>
                </tr>
                <tr>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>NFC Cards & Support</td>
                  <td style={{ padding: '12px 16px' }}>Standard QR</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>QR + NFC pass</td>
                  <td style={{ padding: '12px 16px' }}>QR + NFC pass</td>
                  <td style={{ padding: '12px 16px' }}>Custom NFC Provisioning</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
