import React, { useState } from 'react';
import {
  FileText,
  ShieldCheck,
  Sliders,
  Award,
  QrCode,
  Smartphone,
  Gift,
  Users,
  CheckCircle2,
  ArrowRight,
  Store,
  Sparkles,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useScrollReveal } from '../../utils/useScrollReveal';
import { InteractiveStepPreview } from '../../components/public/InteractiveStepPreview';

export interface HowItWorksViewProps {
  onNavigate: (route: string) => void;
}

export const HowItWorksView: React.FC<HowItWorksViewProps> = ({ onNavigate }) => {
  useScrollReveal();
  const [activePerspective, setActivePerspective] = useState<'business' | 'customer'>('business');

  const steps = [
    {
      num: '01',
      title: 'Business Registration & Application',
      icon: <FileText size={22} color="#4F6BFF" />,
      businessPerspective: 'Submit your business details via our public onboarding portal (Name, Store Category, Branches, and Owner Contact). Your request is automatically validated and assigned a unique reference number.',
      customerPerspective: 'Customers aren’t involved yet — your isolated business workspace is prepared securely behind the scenes.',
      details: [
        'Multi-step verified application submission',
        'Automatic rate-limiting & anti-spam checks',
        'Instant reference number for application tracking',
      ],
    },
    {
      num: '02',
      title: 'Super Admin Approval & Verification',
      icon: <ShieldCheck size={22} color="#4F6BFF" />,
      businessPerspective: 'Reployty platform administrators review your storefront information, ensure clean tenant isolation, and provision your dedicated business workspace.',
      customerPerspective: 'Zero data leakage — multi-tenant isolation guarantees your customer and financial records remain 100% private.',
      details: [
        'Secure cryptographic owner invitation link issued',
        'Automated database seeding of roles (Owner, Manager, Cashier)',
        'Initial primary branch provisioned',
      ],
    },
    {
      num: '03',
      title: 'Workspace & Branding Setup',
      icon: <Sliders size={22} color="#4F6BFF" />,
      businessPerspective: 'The store owner sets up their password, uploads the store logo, configures brand hex colors (primary/accent), and verifies branch addresses and phone numbers.',
      customerPerspective: 'When customers open your pass, it reflects your exact brand colors, logo, and store identity — not generic third-party branding.',
      details: [
        'Interactive live digital card preview in settings',
        'Multi-branch address & operating hours setup',
        'Cashier and staff invitation management',
      ],
    },
    {
      num: '04',
      title: 'Loyalty Program & Reward Rules',
      icon: <Award size={22} color="#4F6BFF" />,
      businessPerspective: 'Select your program model: a visual 10-stamp punch pass or a flexible spend-to-points system. Define milestone rewards (e.g., Free Cold Brew on 5th stamp, 25% Off on 10th stamp).',
      customerPerspective: 'Customers see transparent reward goals right on their digital pass. Every visit clearly moves them closer to the next treat.',
      details: [
        'Configurable reward limits and expiration dates',
        'Custom stamp artwork & completion milestones',
        'Automatic reward voucher generation upon completion',
      ],
    },
    {
      num: '05',
      title: 'Deploy Store QR Codes & NFC',
      icon: <QrCode size={22} color="#4F6BFF" />,
      businessPerspective: 'Download official high-res QR codes for tabletop acrylic stands, counter cards, and checkout registers. Staff open the Cashier Terminal on their mobile phone or POS.',
      customerPerspective: 'Customers simply point their standard iPhone or Android camera at the counter QR code. No downloading apps from the App Store or Google Play.',
      details: [
        'Instant Progressive Web App (PWA) pass generation',
        'One-click "Add to Home Screen" shortcut',
        'Optional physical NFC member tap card compatibility',
      ],
    },
    {
      num: '06',
      title: 'Counter Stamping & Daily Visits',
      icon: <Smartphone size={22} color="#4F6BFF" />,
      businessPerspective: 'During checkout, staff scan the customer’s pass barcode or look up their phone number in the Cashier Terminal. Stamps are awarded in under 3 seconds.',
      customerPerspective: 'The customer’s phone vibrates and updates in real time with an animated stamp filling their digital card.',
      details: [
        'Sub-3-second cashier checkout flow',
        'Anti-fraud single-use cryptographic barcode validation',
        'Audited staff member attribution on every stamp',
      ],
    },
    {
      num: '07',
      title: 'Fraud-Proof Reward Redemption',
      icon: <Gift size={22} color="#4F6BFF" />,
      businessPerspective: 'When an unlocked reward is presented, the cashier verifies the single-use voucher code in the Terminal. The voucher is instantly burned so it cannot be used again.',
      customerPerspective: 'Customers enjoy their well-earned reward seamlessly at the register with immediate visual confirmation on their pass.',
      details: [
        'Real-time voucher state update (ACTIVE -> REDEEMED)',
        'Automatic redemption limits per customer',
        'Complete accounting records for cost attribution',
      ],
    },
    {
      num: '08',
      title: 'CRM, Google Reviews & Repeat Regulars',
      icon: <Users size={22} color="#4F6BFF" />,
      businessPerspective: 'Owners analyze visit velocity, identify at-risk regulars, collect 5-star Google reviews with AI-assisted replies, and launch targeted promotional offers.',
      customerPerspective: 'Regulars feel valued and recognized by name, receive relevant perks on quiet days, and recommend their favorite local spot to friends.',
      details: [
        'Rich customer profiles with lifetime visit counts',
        'Smart 1-5 star Google review prompting',
        'Automated retention re-engagement for dormant guests',
      ],
    },
  ];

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
            The Complete Product Journey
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
            How Reployty works from day one.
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
            A step-by-step breakdown of how store owners set up their loyalty program, how cashiers award stamps, and how customers enjoy their passes.
          </p>

          {/* Perspective Toggle Buttons */}
          <div
            style={{
              display: 'inline-flex',
              padding: '4px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-surface-muted)',
              border: '1px solid var(--color-border)',
              gap: '4px',
            }}
          >
            <button
              onClick={() => setActivePerspective('business')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 20px',
                borderRadius: 'var(--radius-full)',
                fontSize: 'var(--font-size-sm)',
                fontWeight: activePerspective === 'business' ? 600 : 500,
                color: activePerspective === 'business' ? '#FFFFFF' : 'var(--color-text-secondary)',
                backgroundColor: activePerspective === 'business' ? 'var(--color-primary)' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <Store size={16} />
              Business-Side Experience
            </button>
            <button
              onClick={() => setActivePerspective('customer')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 20px',
                borderRadius: 'var(--radius-full)',
                fontSize: 'var(--font-size-sm)',
                fontWeight: activePerspective === 'customer' ? 600 : 500,
                color: activePerspective === 'customer' ? '#FFFFFF' : 'var(--color-text-secondary)',
                backgroundColor: activePerspective === 'customer' ? 'var(--color-primary)' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <Smartphone size={16} />
              Customer-Side Experience
            </button>
          </div>
        </div>
      </section>

      {/* Step by Step Timeline */}
      <section style={{ maxWidth: 1160, margin: '0 auto', padding: 'var(--space-16) var(--space-4)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>
          {steps.map((step, idx) => (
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
              {/* Step Info */}
              <div
                style={{
                  padding: 'var(--space-8)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: 'var(--space-3)' }}>
                    <span
                      style={{
                        fontSize: 'var(--font-size-2xl)',
                        fontWeight: 800,
                        color: 'var(--color-primary)',
                      }}
                    >
                      {step.num}
                    </span>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--color-primary-subtle)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {step.icon}
                    </div>
                  </div>

                  <h2
                    style={{
                      fontSize: 'var(--font-size-xl)',
                      fontWeight: 700,
                      color: 'var(--color-text-primary)',
                      marginBottom: 'var(--space-3)',
                    }}
                  >
                    {step.title}
                  </h2>

                  {/* Active Perspective Callout */}
                  <div
                    style={{
                      padding: 'var(--space-4)',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: activePerspective === 'business' ? 'var(--color-primary-subtle)' : '#F0FDF4',
                      border: '1px solid',
                      borderColor: activePerspective === 'business' ? 'rgba(79, 107, 255, 0.25)' : 'var(--color-success-border)',
                      marginBottom: 'var(--space-4)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: activePerspective === 'business' ? 'var(--color-primary)' : 'var(--color-success-text)',
                        marginBottom: '4px',
                      }}
                    >
                      {activePerspective === 'business' ? 'Business Perspective' : 'Customer Perspective'}
                    </div>
                    <p
                      style={{
                        fontSize: 'var(--font-size-sm)',
                        color: 'var(--color-text-primary)',
                        lineHeight: 1.55,
                        margin: 0,
                      }}
                    >
                      {activePerspective === 'business' ? step.businessPerspective : step.customerPerspective}
                    </p>
                  </div>

                  {/* Operational Details List */}
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                      Operational Highlights
                    </div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {step.details.map((d, dIdx) => (
                        <li key={dIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                          <CheckCircle2 size={15} color="var(--color-success)" style={{ flexShrink: 0 }} />
                          <span>{d}</span>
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
                    Experience Step in Live Demo
                  </Button>
                </div>
              </div>

              {/* Live Interactive Step Demonstration */}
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
                <InteractiveStepPreview
                  stepNum={step.num}
                  title={step.title}
                  onNavigateDemo={() => onNavigate('demo')}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Action Callout */}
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
            Start your business onboarding today
          </h3>
          <p style={{ color: 'var(--color-text-secondary)', maxWidth: 540, margin: '0 auto var(--space-6)' }}>
            Join local cafés, salons, bakeries, and retail stores building lifelong customer relationships.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-4)' }}>
            <Button
              variant="primary"
              size="lg"
              onClick={() => onNavigate('get-started')}
              rightIcon={<ArrowRight size={16} />}
            >
              Get Started with Reployty
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => onNavigate('demo')}
            >
              Explore Live Demo First
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
