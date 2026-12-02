import React, { useState } from 'react';
import {
  Coffee,
  Utensils,
  Store,
  Scissors,
  Sparkles,
  Heart,
  Dumbbell,
  Gamepad2,
  ShoppingBag,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useScrollReveal } from '../../utils/useScrollReveal';

export interface SolutionsViewProps {
  onNavigate: (route: string) => void;
}

export const SolutionsView: React.FC<SolutionsViewProps> = ({ onNavigate }) => {
  useScrollReveal();
  const [selectedIndustry, setSelectedIndustry] = useState<string>('cafe');

  const industries = [
    {
      id: 'cafe',
      name: 'Cafés & Coffee Shops',
      icon: <Coffee size={20} />,
      badge: 'High Frequency',
      tagline: 'Turn the daily morning commute coffee run into guaranteed lifelong loyalty.',
      challenges: [
        'Paper punch cards are frequently forgotten or lost in bags and wallets.',
        'Morning rush lines mean cashiers don’t have time to fill out slow customer registration forms.',
        'High competition from nearby commercial chains and independent specialty coffee bars.',
      ],
      capabilities: [
        'Visual 10-stamp punch card (e.g., Buy 9 coffees, get the 10th free).',
        'Sub-3-second cashier scanning during rapid peak morning checkout.',
        'Milestone reward vouchers for seasonal pastry pairings and alternative milk upgrades.',
      ],
      customerJourney: 'Sarah visits for her daily morning flat white. She taps the counter QR card once to open her digital pass. The barista stamps her card in 2 seconds. On visit #10, her phone unlocks a "Free Drink" voucher redeemed with one tap.',
      benefits: [
        'Encourages repeat morning coffee purchases at your store instead of competing chains.',
        'Provides owners with exact daily visit counts and busiest repeat hours.',
        'Prompts top 5-stamp regulars for 5-star Google Maps reviews.',
      ],
    },
    {
      id: 'restaurant',
      name: 'Restaurants & Dining',
      icon: <Utensils size={20} />,
      badge: 'High Ticket',
      tagline: 'Incentivize return dining visits and fill tables during slow weekday shifts.',
      challenges: [
        'Diners often visit once for an anniversary or special dinner and never return.',
        'High customer acquisition costs through third-party food and booking apps.',
        'Empty tables on Monday through Wednesday dinner services.',
      ],
      capabilities: [
        'Spend-to-points loyalty model linked to total bill amounts.',
        'Weekday flash promo vouchers (e.g. Free chef appetizer on Tuesday evenings).',
        'Customer anniversary and birthday re-engagement workflows.',
      ],
      customerJourney: 'A couple enjoys dinner on Saturday. The bill folder features a discreet table QR code. They scan and join in seconds to earn 150 points. Two weeks later, they receive an invite for a complimentary dessert on their next visit.',
      benefits: [
        'Builds a direct guest database independent of third-party reservation platforms.',
        'Drives weekday table occupancy through targeted milestone perks.',
        'Channels positive dining feedback directly to Google Business reviews.',
      ],
    },
    {
      id: 'bakery',
      name: 'Bakeries & Patisseries',
      icon: <Store size={20} />,
      badge: 'Artisan & Fresh',
      tagline: 'Reward neighborhood regulars for their morning sourdough and weekend pastries.',
      challenges: [
        'Large basket sizes on weekends, but low foot traffic mid-week.',
        'Customers often buy bread elsewhere if no habitual loyalty loop exists.',
        'High perishability requires predictable customer visit rhythms.',
      ],
      capabilities: [
        'Fresh bake 8-stamp pass with reward tiers for artisan loaves or pastry boxes.',
        'Counter display QR stands positioned directly at the checkout register.',
        'Pre-weekend notification passes spotlighting seasonal specials.',
      ],
      customerJourney: 'A neighborhood resident stops for fresh sourdough. Scanning the counter QR code adds the bakery’s digital card to their phone. Every 6th bread loaf rewards a complimentary croissant.',
      benefits: [
        'Fosters consistent neighborhood habits for daily and weekly bakery needs.',
        'Fast counter operations that keep morning queues moving quickly.',
        'Eliminates paper card waste while capturing customer contact details.',
      ],
    },
    {
      id: 'salon',
      name: 'Salons & Hair Studios',
      icon: <Scissors size={20} />,
      badge: 'Repeat Service',
      tagline: 'Keep clients loyal to your salon chair rather than bouncing between stylists.',
      challenges: [
        'Clients wait too long between haircut and color appointments (8–12 weeks).',
        'When stylists leave, they often take regular clients with them.',
        'Difficult to incentivize clients to try high-margin add-on treatments.',
      ],
      capabilities: [
        'Tiered service loyalty passes rewarding appointments and botanical treatments.',
        'Private CRM notes for stylist formulas, color notes, and personal preferences.',
        'Automated 6-week rebooking reminder workflows with bonus perk incentives.',
      ],
      customerJourney: 'A client completes a cut and styling. The receptionist looks up her profile in the Reployty Terminal and records 100 service points. The client sees a perk for 20% off an organic gloss on her next booking.',
      benefits: [
        'Shortens the average interval between client salon appointments.',
        'Centralizes client formulas and history securely in your business workspace.',
        'Elevates salon review ratings through post-appointment Google review prompts.',
      ],
    },
    {
      id: 'beauty',
      name: 'Beauty Bars & Aesthetics',
      icon: <Sparkles size={20} />,
      badge: 'Treatment Series',
      tagline: 'Encourage complete treatment packages and consistent repeat appointments.',
      challenges: [
        'High initial consultation drop-off before completing multi-session treatments.',
        'Price-sensitive clients chasing one-off competitor discounts.',
        'Need to build high trust and track detailed client treatment records.',
      ],
      capabilities: [
        'Multi-session digital package tracking (e.g. 5-session laser or facial pass).',
        'VIP tier tags in customer CRM for clients investing in signature regimens.',
        'Private consultation notes and visit history tracking.',
      ],
      customerJourney: 'A client purchases a 4-treatment skincare package. Her digital card tracks completed sessions and unlocks a complimentary hydration booster on her final milestone visit.',
      benefits: [
        'Increases completion rate for multi-session beauty courses.',
        'Builds client confidence through transparent digital package tracking.',
        'Delivers personalized service through integrated customer CRM notes.',
      ],
    },
    {
      id: 'spa',
      name: 'Spas & Wellness Studios',
      icon: <Heart size={20} />,
      badge: 'Wellness & Relaxation',
      tagline: 'Transform occasional massage visitors into monthly wellness regulars.',
      challenges: [
        'Guests view spa treatments as an annual indulgence rather than a regular routine.',
        'Gift card recipients rarely convert into returning self-paying clients.',
        'Strict requirement for quiet, elegant front desk interactions without friction.',
      ],
      capabilities: [
        'Minimalist, elegant digital membership pass tailored to your spa aesthetic.',
        'Monthly return bonus credits that reward consistent wellness appointments.',
        'Cashier terminal lookup by phone or name for discreet check-in.',
      ],
      customerJourney: 'A guest finishes an aromatherapy massage. The front desk welcomes them into the wellness rewards circle. Their pass reflects their visit and offers an aromatherapy oil gift on their next visit within 30 days.',
      benefits: [
        'Builds recurring monthly self-care routines among neighborhood residents.',
        'Ensures an upscale, paperless check-in process that matches your tranquil vibe.',
        'Captures valuable client preferences for customized massage therapists.',
      ],
    },
    {
      id: 'gym',
      name: 'Gyms & Boutique Fitness',
      icon: <Dumbbell size={20} />,
      badge: 'Milestone Visits',
      tagline: 'Celebrate member consistency, workout streaks, and retail merchandise.',
      challenges: [
        'High new-year dropout rates after 30 to 60 days of membership.',
        'Members feel unacknowledged when attending classes consistently.',
        'Secondary revenue from branded apparel and supplements remains low.',
      ],
      capabilities: [
        'Check-in visit streak cards (e.g. 20 gym visits = Free shaker bottle or class pass).',
        'Staff front desk scanning via NFC card or mobile QR pass.',
        'Merchandise reward catalog for community branding and apparel.',
      ],
      customerJourney: 'A member checks in at the front desk using their phone. At visit #25, they hit a milestone badge and receive a voucher for free gym merchandise at the counter.',
      benefits: [
        'Reinforces workout habits and reduces monthly membership cancellations.',
        'Builds strong community pride through branded milestone merchandise.',
        'Provides front desk staff with an instant way to greet and congratulate members.',
      ],
    },
    {
      id: 'gamezone',
      name: 'Game Zones & Arcades',
      icon: <Gamepad2 size={20} />,
      badge: 'Family & Teens',
      tagline: 'Boost repeat play sessions and turn weekend visitors into gaming regulars.',
      challenges: [
        'Families and young gamers visit during holidays but drop off during school terms.',
        'Token and card balances are easily misplaced or discarded.',
        'High competition from home consoles and mobile entertainment.',
      ],
      capabilities: [
        'Play-session stamp passes (e.g. 5 game zone visits = 1 free hour pass).',
        'Bonus credit vouchers for off-peak weekday afternoon sessions.',
        'Quick cashier lookup by parent phone number.',
      ],
      customerJourney: 'A group of friends visits the arcade for laser tag. Scanning the pass on their phone gives them stamp #1. A notification reminds them of 50% bonus credits for Thursday after-school gaming.',
      benefits: [
        'Increases off-peak arcade utilization on weekday afternoons.',
        'Creates an exciting collection mechanic that appeals directly to gamers.',
        'Zero physical cards to print, reload, or throw away.',
      ],
    },
    {
      id: 'retail',
      name: 'Retail Boutiques & Specialty Stores',
      icon: <ShoppingBag size={20} />,
      badge: 'Basket Value',
      tagline: 'Compete against online giants by creating a personal in-store VIP community.',
      challenges: [
        'Shoppers browse in-store ("showrooming") then buy online for slight discounts.',
        'Store associates lack context about the customer’s purchase history or taste.',
        'Seasonal inventory clearances cut deeply into retail profit margins.',
      ],
      capabilities: [
        'Spend-to-points loyalty engine with VIP customer tiering.',
        'Exclusive early-access promotional vouchers for upcoming seasonal collections.',
        'Customer profile notes capturing sizing, fit preferences, and favorite brands.',
      ],
      customerJourney: 'A customer purchases a designer jacket. The associate enrolls her with a single QR scan, awarding 250 points. The customer reaches VIP status and receives private invitations to seasonal private sales.',
      benefits: [
        'Protects local brick-and-mortar sales against faceless e-commerce websites.',
        'Increases average transaction size by encouraging point-threshold purchases.',
        'Equips retail staff with personal customer context to boost sales conversions.',
      ],
    },
  ];

  const current = industries.find((i) => i.id === selectedIndustry) || industries[0];

  return (
    <div style={{ width: '100%', backgroundColor: 'var(--color-bg)' }}>
      {/* Hero Header */}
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
            Sector-Specific Solutions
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
            Built for how your customers visit and buy.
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
            Explore how Reployty solves specific customer retention problems for cafés, salons, bakeries, gyms, restaurants, and retail boutiques.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-4)' }}>
            <Button
              variant="primary"
              size="md"
              onClick={() => onNavigate('demo')}
              rightIcon={<ArrowRight size={16} />}
            >
              Explore Interactive Demo
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => onNavigate('get-started')}
            >
              Get Started with Your Store
            </Button>
          </div>
        </div>
      </section>

      {/* Industry Selector Grid */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: 'var(--space-10) var(--space-4) 0' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 'var(--space-3)',
            marginBottom: 'var(--space-10)',
          }}
        >
          {industries.map((ind) => {
            const active = selectedIndustry === ind.id;
            return (
              <button
                key={ind.id}
                onClick={() => setSelectedIndustry(ind.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-card)',
                  backgroundColor: active ? 'var(--color-primary)' : '#FFFFFF',
                  color: active ? '#FFFFFF' : 'var(--color-text-primary)',
                  border: '1px solid',
                  borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  boxShadow: active ? '0 4px 12px rgba(79, 107, 255, 0.25)' : 'var(--shadow-subtle)',
                  transition: 'all 0.15s ease',
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: active ? 'rgba(255, 255, 255, 0.2)' : 'var(--color-primary-subtle)',
                    color: active ? '#FFFFFF' : 'var(--color-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {ind.icon}
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600, lineHeight: 1.2 }}>{ind.name}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Industry Deep Dive Card */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-card)',
            border: '1px solid var(--color-border)',
            padding: 'var(--space-10)',
            boxShadow: 'var(--shadow-card)',
            marginBottom: 'var(--space-16)',
          }}
        >
          {/* Top Banner */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-4)',
              paddingBottom: 'var(--space-6)',
              borderBottom: '1px solid var(--color-border)',
              marginBottom: 'var(--space-8)',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    padding: '3px 8px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--color-primary-subtle)',
                    color: 'var(--color-primary)',
                  }}
                >
                  {current.badge}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Tailored Solution</span>
              </div>
              <h2 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-text-primary)', margin: 0 }}>
                {current.name}
              </h2>
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={() => onNavigate('get-started')}
              rightIcon={<ArrowRight size={16} />}
            >
              Start for {current.name}
            </Button>
          </div>

          <p style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: 'var(--space-8)', maxWidth: 840 }}>
            {current.tagline}
          </p>

          {/* 3-Column Comparison Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 'var(--space-6)',
              marginBottom: 'var(--space-8)',
            }}
          >
            {/* Column 1: Specific Challenges */}
            <div
              style={{
                backgroundColor: 'var(--color-bg)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-6)',
                border: '1px solid var(--color-border)',
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-danger)', textTransform: 'uppercase', marginBottom: 'var(--space-3)' }}>
                Industry Challenges
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {current.challenges.map((c, idx) => (
                  <li key={idx} style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                    • {c}
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: Reployty Capabilities */}
            <div
              style={{
                backgroundColor: 'var(--color-primary-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-6)',
                border: '1px solid rgba(79, 107, 255, 0.25)',
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', marginBottom: 'var(--space-3)' }}>
                Targeted Reployty Capabilities
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {current.capabilities.map((cap, idx) => (
                  <li key={idx} style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)', fontWeight: 500, lineHeight: 1.5, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                    <CheckCircle2 size={16} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Business Benefits */}
            <div
              style={{
                backgroundColor: '#F0FDF4',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-6)',
                border: '1px solid var(--color-success-border)',
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-success-text)', textTransform: 'uppercase', marginBottom: 'var(--space-3)' }}>
                Expected Business Benefits
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {current.benefits.map((b, idx) => (
                  <li key={idx} style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)', lineHeight: 1.5, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                    <CheckCircle2 size={16} color="var(--color-success)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Customer Journey Example Box */}
          <div
            style={{
              padding: 'var(--space-6)',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-surface-muted)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
              Example Regular Customer Journey
            </div>
            <p style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text-primary)', fontStyle: 'italic', lineHeight: 1.6, margin: 0 }}>
              "{current.customerJourney}"
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
