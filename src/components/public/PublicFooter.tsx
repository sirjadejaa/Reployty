import React from 'react';
import { Award, ShieldCheck } from 'lucide-react';

export interface PublicFooterProps {
  onNavigate: (route: string) => void;
}

export const PublicFooter: React.FC<PublicFooterProps> = ({ onNavigate }) => {
  return (
    <footer
      style={{
        backgroundColor: '#FFFFFF',
        borderTop: '1px solid var(--color-border)',
        padding: 'var(--space-12) var(--space-4) var(--space-8)',
        marginTop: 'auto',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 'var(--space-8)',
          marginBottom: 'var(--space-10)',
        }}
      >
        {/* Brand Column */}
        <div style={{ maxWidth: 320 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              marginBottom: 'var(--space-3)',
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Award size={18} strokeWidth={2.5} />
            </div>
            <span
              style={{
                fontSize: 'var(--font-size-xl)',
                fontWeight: 700,
                color: 'var(--color-text-primary)',
                letterSpacing: '-0.02em',
              }}
            >
              Reployty
            </span>
          </div>

          <p
            style={{
              fontSize: 'var(--font-size-sm)',
              color: 'var(--color-text-secondary)',
              lineHeight: 1.6,
              marginBottom: 'var(--space-4)',
            }}
          >
            Turn customers into regulars. The unified digital loyalty, rewards, customer CRM, and retention platform built specifically for local businesses.
          </p>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-surface-muted)',
              fontSize: '12px',
              color: 'var(--color-text-secondary)',
            }}
          >
            <ShieldCheck size={14} style={{ color: 'var(--color-success)' }} />
            Enterprise-Grade Multi-Tenant SaaS
          </div>
        </div>

        {/* Product Navigation */}
        <div>
          <div
            style={{
              fontSize: 'var(--font-size-sm)',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--color-text-primary)',
              marginBottom: 'var(--space-4)',
            }}
          >
            Product
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <li>
              <button
                onClick={() => onNavigate('features')}
                style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer', textAlign: 'left' }}
              >
                Features Overview
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('how-it-works')}
                style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer', textAlign: 'left' }}
              >
                How It Works
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('demo')}
                style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-primary)', fontWeight: 600, fontSize: 'var(--font-size-sm)', cursor: 'pointer', textAlign: 'left' }}
              >
                Interactive Product Demo
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('pricing')}
                style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer', textAlign: 'left' }}
              >
                Pricing Plans
              </button>
            </li>
          </ul>
        </div>

        {/* Solutions Column */}
        <div>
          <div
            style={{
              fontSize: 'var(--font-size-sm)',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--color-text-primary)',
              marginBottom: 'var(--space-4)',
            }}
          >
            Solutions
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <li>
              <button
                onClick={() => onNavigate('solutions')}
                style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer', textAlign: 'left' }}
              >
                Cafés & Coffee Shops
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('solutions')}
                style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer', textAlign: 'left' }}
              >
                Restaurants & Dining
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('solutions')}
                style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer', textAlign: 'left' }}
              >
                Bakeries & Pastry
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('solutions')}
                style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer', textAlign: 'left' }}
              >
                Salons, Spas & Beauty
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('solutions')}
                style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer', textAlign: 'left' }}
              >
                Gyms, Fitness & Retail
              </button>
            </li>
          </ul>
        </div>

        {/* Access & Platform */}
        <div>
          <div
            style={{
              fontSize: 'var(--font-size-sm)',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--color-text-primary)',
              marginBottom: 'var(--space-4)',
            }}
          >
            Access & Company
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <li>
              <button
                onClick={() => onNavigate('get-started')}
                style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer', textAlign: 'left' }}
              >
                Apply for Workspace
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('application-status')}
                style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer', textAlign: 'left' }}
              >
                Track Application
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('login')}
                style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer', textAlign: 'left' }}
              >
                Business Staff Login
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('about')}
                style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer', textAlign: 'left' }}
              >
                About Reployty
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('contact')}
                style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', cursor: 'pointer', textAlign: 'left' }}
              >
                Contact Us
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          paddingTop: 'var(--space-6)',
          borderTop: '1px solid var(--color-border)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-4)',
          fontSize: 'var(--font-size-xs)',
          color: 'var(--color-text-muted)',
        }}
      >
        <div>
          © {new Date().getFullYear()} Reployty Platform. All rights reserved.
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
          <button
            onClick={() => onNavigate('about')}
            style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: 'inherit' }}
          >
            Privacy Policy
          </button>
          <span>•</span>
          <button
            onClick={() => onNavigate('about')}
            style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: 'inherit' }}
          >
            Terms of Service
          </button>
          <span>•</span>
          <button
            onClick={() => onNavigate('contact')}
            style={{ background: 'none', border: 'none', padding: 0, color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: 'inherit' }}
          >
            Support
          </button>
        </div>
      </div>
    </footer>
  );
};
