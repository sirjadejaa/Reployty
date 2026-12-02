import React from 'react';
import {
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';

export interface AboutViewProps {
  onNavigate: (route: string) => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onNavigate }) => {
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
        <div style={{ maxWidth: 840, margin: '0 auto' }}>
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
            Our Mission & Product Philosophy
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
            Turn customers into regulars.
          </h1>
          <p
            style={{
              fontSize: 'var(--font-size-lg)',
              color: 'var(--color-text-secondary)',
              lineHeight: 1.6,
              maxWidth: 640,
              margin: '0 auto var(--space-6)',
            }}
          >
            Reployty exists to solve one fundamental challenge: helping independent brick-and-mortar businesses build lifelong customer loyalty without complex hardware or paper waste.
          </p>
        </div>
      </section>

      {/* Main Narrative Content */}
      <section style={{ maxWidth: 960, margin: '0 auto', padding: 'var(--space-16) var(--space-4)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>
          {/* 1. What is Reployty */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--color-border)',
              padding: 'var(--space-10)',
              boxShadow: 'var(--shadow-subtle)',
            }}
          >
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
              The Product
            </span>
            <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, margin: '8px 0 16px', color: 'var(--color-text-primary)' }}>
              What is Reployty?
            </h2>
            <p style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: '16px' }}>
              Reployty is a multi-tenant software-as-a-service platform built specifically for local storefronts — including coffee shops, bakeries, salons, wellness spas, gyms, and retail boutiques.
            </p>
            <p style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text-secondary)', lineHeight: 1.7, margin: 0 }}>
              Instead of forcing store owners to juggle fragmented tools for punch cards, contact sheets, and review management, Reployty unifies digital loyalty passes, automated reward catalogs, cashier redemption terminals, and customer relationship management into a single, cohesive business workspace.
            </p>
          </div>

          {/* 2. Why Reployty Exists */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--color-border)',
              padding: 'var(--space-10)',
              boxShadow: 'var(--shadow-subtle)',
            }}
          >
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
              The Challenge
            </span>
            <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, margin: '8px 0 16px', color: 'var(--color-text-primary)' }}>
              The Customer Retention Problem
            </h2>
            <p style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: '16px' }}>
              In retail and food service, acquiring a new customer is up to five times more expensive than retaining an existing one. Yet the majority of independent storefronts rely on paper punch cards that get lost, forgotten, or thrown away.
            </p>
            <p style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: '24px' }}>
              Paper punch cards provide zero customer visibility: owners cannot know who their regulars are, how often they return, or when a valuable guest has stopped visiting. Reployty closes this gap by transforming anonymous transactions into meaningful, long-term relationships.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 'var(--space-4)',
              }}
            >
              <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px', color: 'var(--color-text-primary)' }}>Zero Friction</div>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.5 }}>
                  Passes open instantly in standard mobile browsers. Customers never have to install an app from an app store.
                </p>
              </div>
              <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px', color: 'var(--color-text-primary)' }}>Sub-3-Second Checkout</div>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.5 }}>
                  Cashier terminals award stamps and burn voucher codes in under 3 seconds to preserve fast counter lines.
                </p>
              </div>
              <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px', color: 'var(--color-text-primary)' }}>Tenant Isolation</div>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.5 }}>
                  Every business operates in strict isolation. Your customer and financial data are never shared or mixed.
                </p>
              </div>
            </div>
          </div>

          {/* 3. Product Philosophy */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--color-border)',
              padding: 'var(--space-10)',
              boxShadow: 'var(--shadow-subtle)',
            }}
          >
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
              Guiding Principles
            </span>
            <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, margin: '8px 0 16px', color: 'var(--color-text-primary)' }}>
              Our Product Philosophy
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              <div>
                <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '4px' }}>
                  1. Respect the counter rush.
                </h3>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: 0 }}>
                  Software that slows down the morning line will quickly be abandoned by baristas and cashiers. Every action in Reployty is engineered for speed, high contrast, and minimal taps.
                </p>
              </div>

              <div>
                <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '4px' }}>
                  2. Honest utility over hype.
                </h3>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: 0 }}>
                  We don’t promise overnight revenue miracles. We build reliable, beautifully crafted tools that help attentive business owners treat their best customers like true regulars.
                </p>
              </div>

              <div>
                <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '4px' }}>
                  3. Ownership of customer relationships.
                </h3>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: 0 }}>
                  Third-party aggregator apps hold customer data hostage and charge hefty commissions. Reployty gives local businesses direct, private ownership over their customer records and communication.
                </p>
              </div>
            </div>
          </div>

          {/* Callout to Action */}
          <div
            style={{
              padding: 'var(--space-10)',
              borderRadius: 'var(--radius-card)',
              backgroundColor: 'var(--color-primary-subtle)',
              border: '1px solid rgba(79, 107, 255, 0.25)',
              textAlign: 'center',
            }}
          >
            <h3 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: 'var(--space-3)' }}>
              Experience the platform firsthand.
            </h3>
            <p style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text-secondary)', maxWidth: 540, margin: '0 auto var(--space-6)' }}>
              Launch our interactive demo to test digital loyalty cards, cashier terminals, and customer CRM tools in a safe sample environment.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-4)' }}>
              <Button
                variant="primary"
                size="md"
                onClick={() => onNavigate('demo')}
                rightIcon={<ArrowRight size={16} />}
              >
                Launch Interactive Demo
              </Button>
              <Button
                variant="outline"
                size="md"
                onClick={() => onNavigate('contact')}
              >
                Contact the Reployty Team
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
