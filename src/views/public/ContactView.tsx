import React, { useState } from 'react';
import {
  Mail,
  Send,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Select } from '../../components/ui/Select';

export interface ContactViewProps {
  onNavigate: (route: string) => void;
}

export const ContactView: React.FC<ContactViewProps> = ({ onNavigate }) => {
  const [formData, setFormData] = useState({
    name: '',
    businessName: '',
    email: '',
    phone: '',
    businessCategory: 'CAFE',
    branches: '1',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const categoryOptions = [
    { value: 'CAFE', label: 'Café / Coffee Shop' },
    { value: 'RESTAURANT', label: 'Restaurant / Dining' },
    { value: 'BAKERY', label: 'Bakery / Patisserie' },
    { value: 'SALON', label: 'Salon / Hair Studio' },
    { value: 'BEAUTY', label: 'Beauty Bar / Aesthetics' },
    { value: 'SPA', label: 'Spa / Wellness' },
    { value: 'GYM', label: 'Gym / Fitness' },
    { value: 'GAMEZONE', label: 'Game Zone / Arcade' },
    { value: 'RETAIL', label: 'Retail Boutique' },
    { value: 'OTHER', label: 'Other Local Business' },
  ];

  const branchOptions = [
    { value: '1', label: '1 Branch (Single Location)' },
    { value: '2-5', label: '2 to 5 Branches' },
    { value: '6-10', label: '6 to 10 Branches' },
    { value: '11-25', label: '11 to 25 Branches' },
    { value: '25+', label: '25+ Branches (Enterprise)' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Client-side quick checks
    if (!formData.name.trim()) {
      setError('Please provide your full name.');
      return;
    }
    if (!formData.businessName.trim()) {
      setError('Please provide your store or company name.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setError('Please provide a valid email address.');
      return;
    }
    if (formData.phone.trim().length < 7) {
      setError('Please provide a valid phone number with area code.');
      return;
    }
    if (formData.message.trim().length < 5) {
      setError('Please include a brief message or question.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit contact enquiry.');
      }

      setSuccessMessage(data.message || 'Thank you for reaching out! A Reployty specialist will contact you within 24 hours.');
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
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
            <Mail size={16} />
            Direct Support & Enterprise Sales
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
            Get in touch with Reployty.
          </h1>
          <p
            style={{
              fontSize: 'var(--font-size-lg)',
              color: 'var(--color-text-secondary)',
              lineHeight: 1.6,
              maxWidth: 620,
              margin: '0 auto',
            }}
          >
            Have questions about digital loyalty passes, multi-branch setups, or custom NFC cards? Our team responds within 24 business hours.
          </p>
        </div>
      </section>

      {/* Main Form Section */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: 'var(--space-12) var(--space-4)' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 'var(--space-10)',
            alignItems: 'start',
          }}
        >
          {/* Left: Contact Form Card */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--color-border)',
              padding: 'var(--space-8)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            {successMessage ? (
              <div style={{ textAlign: 'center', padding: 'var(--space-8) var(--space-4)' }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-success-subtle)',
                    color: 'var(--color-success-text)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto var(--space-4)',
                  }}
                >
                  <CheckCircle2 size={32} />
                </div>
                <h3 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, marginBottom: 'var(--space-2)' }}>
                  Message Received!
                </h3>
                <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: 'var(--space-6)' }}>
                  {successMessage}
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-3)' }}>
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => {
                      setSuccessMessage(null);
                      setFormData({
                        name: '',
                        businessName: '',
                        email: '',
                        phone: '',
                        businessCategory: 'CAFE',
                        branches: '1',
                        message: '',
                      });
                    }}
                  >
                    Send Another Message
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => onNavigate('demo')}
                  >
                    Explore Demo While You Wait
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div>
                  <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, marginBottom: '4px' }}>
                    Send an Inquiry
                  </h2>
                  <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', margin: 0 }}>
                    Fill out the form below and we’ll prepare specific recommendations for your store.
                  </p>
                </div>

                {error && (
                  <div
                    style={{
                      padding: '12px 16px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--color-danger-subtle)',
                      border: '1px solid var(--color-danger-border)',
                      color: 'var(--color-danger-text)',
                      fontSize: 'var(--font-size-sm)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                    <span>{error}</span>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
                  <Input
                    label="Your Full Name *"
                    placeholder="e.g. Marcus Vance"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                  <Input
                    label="Business / Store Name *"
                    placeholder="e.g. The Roasted Bean Café"
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
                  <Input
                    label="Work Email Address *"
                    type="email"
                    placeholder="marcus@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                  <Input
                    label="Phone Number *"
                    placeholder="+1 (555) 234-5678"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
                  <Select
                    label="Business Category *"
                    options={categoryOptions}
                    value={formData.businessCategory}
                    onChange={(e) => setFormData({ ...formData, businessCategory: e.target.value })}
                  />
                  <Select
                    label="Number of Branches *"
                    options={branchOptions}
                    value={formData.branches}
                    onChange={(e) => setFormData({ ...formData, branches: e.target.value })}
                  />
                </div>

                <Textarea
                  label="How can we help your business? *"
                  placeholder="Tell us about your current loyalty setup, questions about cashier terminals, or custom requirements..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  rows={4}
                  required
                />

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={loading}
                  rightIcon={<Send size={16} />}
                  style={{ width: '100%', marginTop: 'var(--space-2)' }}
                >
                  Submit Inquiry
                </Button>
              </form>
            )}
          </div>

          {/* Right: Helpful Context & Direct Channels */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--color-border)',
                padding: 'var(--space-6)',
              }}
            >
              <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, marginBottom: 'var(--space-3)' }}>
                Ready to start immediately?
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: 'var(--space-4)' }}>
                If you already know your store category and want to apply for a business workspace, you can submit your details directly through our verified onboarding workflow.
              </p>
              <Button
                variant="outline"
                size="md"
                onClick={() => onNavigate('get-started')}
                rightIcon={<ArrowRight size={15} />}
                style={{ width: '100%' }}
              >
                Apply for Business Workspace
              </Button>
            </div>

            <div
              style={{
                backgroundColor: 'var(--color-primary-subtle)',
                borderRadius: 'var(--radius-card)',
                border: '1px solid rgba(79, 107, 255, 0.25)',
                padding: 'var(--space-6)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
                <Clock size={16} />
                <span>Response Time Guarantee</span>
              </div>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)', lineHeight: 1.5, margin: 0 }}>
                Every inquiry is reviewed by our engineering and product team. We reply within 24 business hours to help you evaluate Reployty for your storefront.
              </p>
            </div>

            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--color-border)',
                padding: 'var(--space-6)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 700, color: 'var(--color-success-text)', marginBottom: '8px' }}>
                <ShieldCheck size={18} />
                <span>Privacy & Data Protection</span>
              </div>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                Your submitted contact information is used exclusively to respond to your inquiry. We never sell or share business contact data with third parties or advertisers.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
