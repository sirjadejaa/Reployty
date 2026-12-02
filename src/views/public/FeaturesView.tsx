import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useScrollReveal } from '../../utils/useScrollReveal';
import { InteractiveFeaturePreview } from '../../components/public/InteractiveFeaturePreview';

export interface FeaturesViewProps {
  onNavigate: (route: string) => void;
}

export const FeaturesView: React.FC<FeaturesViewProps> = ({ onNavigate }) => {
  useScrollReveal();
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Capabilities' },
    { id: 'loyalty', label: 'Loyalty Management' },
    { id: 'rewards', label: 'Rewards & Redemption' },
    { id: 'crm', label: 'Customer Management' },
    { id: 'qr-nfc', label: 'QR & NFC Access' },
    { id: 'engagement', label: 'Offers & Engagement' },
    { id: 'reviews', label: 'Reputation & AI Reviews' },
    { id: 'operations', label: 'Business Operations' },
  ];

  const featureList = [
    // 1. Loyalty Management
    {
      category: 'loyalty',
      title: 'Digital Loyalty Passes',
      availability: 'AVAILABLE',
      demoType: 'pass',
      whatItDoes: 'Generates instant, branded Progressive Web App passes that open in the customer’s phone browser. Works with zero app download or registration friction.',
      benefit: 'Eliminates lost paper cards, guarantees a 100% card-in-pocket rate, and gives your business direct engagement channels.',
      highlights: [
        'Dynamic 10-stamp punch card visualization',
        'Custom brand color styling & logo embedding',
        'Real-time balance updates on stamp award',
        'Add to Home Screen PWA shortcut support',
      ],
    },
    {
      category: 'loyalty',
      title: 'Dual Engine: Stamps & Points',
      availability: 'AVAILABLE',
      demoType: 'dual-engine',
      whatItDoes: 'Choose between visual 10-stamp punch cards (ideal for cafés, bakeries, and barbers) or spend-to-points accumulation (ideal for retail, restaurants, and salons).',
      benefit: 'Aligns the reward mechanism with your store’s transaction size and frequency without complicated math.',
      highlights: [
        'Custom points per currency unit configuration',
        'Automated reward unlocking upon reaching point thresholds',
        'Flexible reward tier configuration',
      ],
    },
    {
      category: 'loyalty',
      title: 'Customer Participation Tracking',
      availability: 'AVAILABLE',
      demoType: 'audit',
      whatItDoes: 'Logs customer enrollment, scan velocity, active passes, and stamp collection history in an immutable audit ledger.',
      benefit: 'Know exactly how many walk-in customers convert into active loyalty program participants.',
      highlights: [
        'Track daily, weekly, and monthly pass scans',
        'Audited timestamps on every stamp transaction',
        'Identify dormant participants for re-engagement',
      ],
    },

    // 2. Rewards
    {
      category: 'rewards',
      title: 'Milestone Rewards Catalog',
      availability: 'AVAILABLE',
      demoType: 'rewards',
      whatItDoes: 'Lets store owners create, configure, and publish specific rewards (e.g. "Free Flat White on 5th stamp", "20% Off Main Course on 10th stamp").',
      benefit: 'Creates clear, compelling incentives that motivate visitors to complete repeat visits faster.',
      highlights: [
        'Custom voucher expiration dates & redemption quotas',
        'Multiple active rewards per loyalty program',
        'Visible reward previews on the customer pass',
      ],
    },
    {
      category: 'rewards',
      title: 'Cashier Verification & Redemption Terminal',
      availability: 'AVAILABLE',
      demoType: 'terminal',
      whatItDoes: 'A dedicated staff terminal running on any smartphone or tablet that verifies single-use customer vouchers with one click.',
      benefit: 'Prevents coupon fraud, ensures rewards cannot be redeemed twice, and speeds up checkout under 3 seconds.',
      highlights: [
        'Cryptographic single-use barcode validation',
        'Cashier PIN / staff membership authorization',
        'Immediate voucher burn and inventory decrement',
      ],
    },

    // 3. Customer Management
    {
      category: 'crm',
      title: 'Unified Customer CRM Profiles',
      availability: 'AVAILABLE',
      demoType: 'crm-profiles',
      whatItDoes: 'Maintains rich customer cards containing phone number, email, total visits, lifetime spend, favorite location, and staff notes.',
      benefit: 'Gives staff context to greet regular customers personally and recognize top spenders.',
      highlights: [
        'Complete chronological visit history',
        'Private cashier notes for dietary preferences or styling history',
        'Searchable by name, phone, or member pass ID',
      ],
    },
    {
      category: 'crm',
      title: 'Customer Segmentation & Cohorts',
      availability: 'AVAILABLE',
      demoType: 'crm-cohorts',
      whatItDoes: 'Automatically categorizes customers into actionable cohorts: VIP regulars, New Members, Consistent Regulars, and At-Risk (no visit in 30+ days).',
      benefit: 'Enables targeted win-back campaigns and special perks for your highest-value customers.',
      highlights: [
        'Automated activity-based segment tagging',
        'Filterable customer directory table',
        'One-click export to CSV for accounting and records',
      ],
    },

    // 4. QR and NFC
    {
      category: 'qr-nfc',
      title: 'Counter & Table QR Code Passes',
      availability: 'AVAILABLE',
      demoType: 'qr-stand',
      whatItDoes: 'Provides high-resolution downloadable QR codes for tabletop acrylic stands, counter displays, and print receipts.',
      benefit: 'Enables 100% self-serve customer enrollment during natural checkout wait times without cashier delay.',
      highlights: [
        'Store-specific joining links with automatic tenant binding',
        'High-contrast SVG and PNG export ready for print',
        'Works with native iOS and Android camera apps',
      ],
    },
    {
      category: 'qr-nfc',
      title: 'Physical NFC Card Support with QR Fallback',
      availability: 'OPERATIONAL',
      demoType: 'nfc-tap',
      whatItDoes: 'Enables physical contactless NFC member cards for VIP or premium customers. Includes instant QR pass fallback for older phones without NFC.',
      benefit: 'Offers a premium physical touchpoint while ensuring 100% digital compatibility and zero member lock-out.',
      highlights: [
        'Tap-to-pass contactless identification',
        'Full cryptographic card registration & tenant isolation',
        'Automated QR fallback on every NFC pass URL',
      ],
    },

    // 5. Engagement
    {
      category: 'engagement',
      title: 'Special Promotional Offers',
      availability: 'AVAILABLE',
      demoType: 'flash-offers',
      whatItDoes: 'Create time-limited flash deals, slow-day discounts, and holiday specials visible on your customer loyalty passes.',
      benefit: 'Drives store footfall on traditionally quiet days (e.g. Tuesday morning 2-for-1 specials).',
      highlights: [
        'Scheduled start and end dates with automatic expiration',
        'Redemption limits per customer pass',
        'Prominently highlighted inside customer PWA feed',
      ],
    },
    {
      category: 'engagement',
      title: 'Automated Retention Workflows',
      availability: 'AVAILABLE',
      demoType: 'automation',
      whatItDoes: 'Configurable event triggers that detect when a regular customer hasn’t visited within their normal cycle and triggers a re-engagement perk.',
      benefit: 'Rescues at-risk customers before they permanently defect to competitors.',
      highlights: [
        'Inactivity window triggers (e.g., 21 or 45 days)',
        'Automated bonus stamp or welcome-back voucher delivery',
        'Detailed attribution metrics on returning regulars',
      ],
    },

    // 6. Reputation & AI Reviews
    {
      category: 'reviews',
      title: 'Google Review Collection Flow',
      availability: 'AVAILABLE',
      demoType: 'reviews-prompt',
      whatItDoes: 'Directs satisfied customers (4 and 5 stars) directly to your official Google Business Profile to leave a public review, while internal feedback captures private constructive notes.',
      benefit: 'Elevates your local Google Maps search ranking, drives new organic foot traffic, and protects your reputation.',
      highlights: [
        'Smart 1-5 star customer rating fork',
        'Direct link to your verified Google Place review URL',
        'Private in-app feedback capture for concerns',
      ],
    },
    {
      category: 'reviews',
      title: 'AI-Assisted Review Reply Drafter',
      availability: 'AVAILABLE',
      demoType: 'reviews-ai',
      whatItDoes: 'Leverages AI to generate warm, professional, and on-brand draft responses to customer reviews in seconds.',
      benefit: 'Saves busy owners hours each week while maintaining an active, responsive online brand presence.',
      highlights: [
        'Generates polite, customized replies based on customer comments',
        'Owner review & approval before posting',
        'Tone adjustments for friendly or formal business styles',
      ],
    },

    // 7. Business Operations
    {
      category: 'operations',
      title: 'Real-Time Business Dashboard',
      availability: 'AVAILABLE',
      demoType: 'dashboard',
      whatItDoes: 'A centralized executive dashboard tracking live store visits, stamp velocity, reward redemption rate, and regular customer retention.',
      benefit: 'Provides clear operational intelligence to evaluate marketing success and cashier efficiency.',
      highlights: [
        'Daily, weekly, and monthly comparison charts',
        'Top performing staff and cashier rankings',
        'Multi-branch aggregated view',
      ],
    },
    {
      category: 'operations',
      title: 'Multi-Branch & Role-Based Staff Access',
      availability: 'AVAILABLE',
      demoType: 'multi-branch',
      whatItDoes: 'Manage multiple storefronts with fine-grained role permissions: Owners (full billing & settings), Managers (programs & customers), and Cashiers (terminal only).',
      benefit: 'Keeps financial and billing data strictly secure while empowering counter staff to award stamps and redeem rewards effortlessly.',
      highlights: [
        'Strict tenant and branch isolation',
        'Cashier staff invitation & instant access revocation',
        'Granular audit trails on all operational actions',
      ],
    },
  ];

  const filteredFeatures = activeCategory === 'all'
    ? featureList
    : featureList.filter(f => f.category === activeCategory);

  return (
    <div style={{ width: '100%', backgroundColor: 'var(--color-bg)' }}>
      {/* Header Banner */}
      <section
        style={{
          padding: 'var(--space-16) var(--space-4) var(--space-12)',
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
            Platform Capabilities & Feature Matrix
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(2.2rem, 4.5vw, 3.5rem)',
              fontWeight: 800,
              letterSpacing: '-0.035em',
              color: 'var(--color-text-primary)',
              marginBottom: 'var(--space-4)',
            }}
          >
            Everything you need to turn customers into regulars.
          </h1>
          <p
            style={{
              fontSize: 'var(--font-size-lg)',
              color: 'var(--color-text-secondary)',
              lineHeight: 1.6,
              maxWidth: 680,
              margin: '0 auto var(--space-8)',
            }}
          >
            Explore all verified tools and engines included in the Reployty operating system for local businesses.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-4)' }}>
            <Button
              variant="primary"
              size="md"
              onClick={() => onNavigate('demo')}
              rightIcon={<ArrowRight size={16} />}
            >
              Test Features in Live Demo
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => onNavigate('pricing')}
            >
              View Plan Inclusions
            </Button>
          </div>
        </div>
      </section>

      {/* Category Filter Pills */}
      <div
        style={{
          position: 'sticky',
          top: 64,
          zIndex: 90,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--color-border)',
          padding: 'var(--space-3) var(--space-4)',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            overflowX: 'auto',
            paddingBottom: '2px',
          }}
        >
          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: active ? 600 : 500,
                  whiteSpace: 'nowrap',
                  color: active ? '#FFFFFF' : 'var(--color-text-secondary)',
                  backgroundColor: active ? 'var(--color-primary)' : 'var(--color-surface-muted)',
                  border: '1px solid',
                  borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Features Content Grid */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: 'var(--space-12) var(--space-4)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {filteredFeatures.map((feature, idx) => (
            <div
              key={idx}
              className="interactive-card reveal-on-scroll"
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--color-border)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-card)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                alignItems: 'stretch',
              }}
            >
              {/* Feature Details Column */}
              <div
                style={{
                  padding: 'var(--space-8)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--space-2)' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        padding: '3px 8px',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: feature.availability === 'AVAILABLE' ? 'var(--color-success-subtle)' : 'var(--color-primary-subtle)',
                        color: feature.availability === 'AVAILABLE' ? 'var(--color-success-text)' : 'var(--color-primary)',
                        border: '1px solid',
                        borderColor: feature.availability === 'AVAILABLE' ? 'var(--color-success-border)' : 'rgba(79, 107, 255, 0.25)',
                      }}
                    >
                      ● {feature.availability}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>
                      {feature.category.replace('-', ' & ')}
                    </span>
                  </div>

                  <h2
                    style={{
                      fontSize: 'var(--font-size-2xl)',
                      fontWeight: 700,
                      color: 'var(--color-text-primary)',
                      marginBottom: 'var(--space-3)',
                    }}
                  >
                    {feature.title}
                  </h2>

                  <div style={{ marginBottom: 'var(--space-4)' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                      What it does
                    </div>
                    <p style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text-secondary)', lineHeight: 1.55, margin: 0 }}>
                      {feature.whatItDoes}
                    </p>
                  </div>

                  <div style={{ marginBottom: 'var(--space-4)' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                      Business benefit
                    </div>
                    <p style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text-primary)', fontWeight: 500, lineHeight: 1.55, margin: 0 }}>
                      {feature.benefit}
                    </p>
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                      Key capabilities
                    </div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {feature.highlights.map((h, hIdx) => (
                        <li key={hIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                          <CheckCircle2 size={15} color="var(--color-success)" style={{ flexShrink: 0 }} />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div style={{ marginTop: 'var(--space-6)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--color-border-subtle)' }}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onNavigate('demo')}
                    rightIcon={<ArrowRight size={14} />}
                  >
                    Try this feature in Demo
                  </Button>
                </div>
              </div>

              {/* Live Interactive Feature Demonstration Column */}
              <div
                style={{
                  backgroundColor: 'var(--color-surface-muted)',
                  borderLeft: '1px solid var(--color-border)',
                  padding: 'var(--space-6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <InteractiveFeaturePreview
                  demoType={(feature as any).demoType}
                  title={feature.title}
                  onNavigateDemo={() => onNavigate('demo')}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div
          style={{
            marginTop: 'var(--space-12)',
            padding: 'var(--space-10)',
            borderRadius: 'var(--radius-card)',
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--color-border)',
            textAlign: 'center',
          }}
        >
          <h3 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginBottom: 'var(--space-3)' }}>
            Ready to explore Reployty in action?
          </h3>
          <p style={{ color: 'var(--color-text-secondary)', maxWidth: 540, margin: '0 auto var(--space-6)' }}>
            Launch our simulated demo environment to interact with customer passes, cashier terminal scanning, and customer management.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-4)' }}>
            <Button
              variant="primary"
              size="lg"
              onClick={() => onNavigate('demo')}
              rightIcon={<ArrowRight size={16} />}
            >
              Explore Live Demo
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => onNavigate('pricing')}
            >
              Compare Plans
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
