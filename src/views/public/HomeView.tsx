import React, { useState } from 'react';
import {
  Award,
  ArrowRight,
  Sparkles,
  QrCode,
  Smartphone,
  Gift,
  Users,
  Star,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Store,
  Coffee,
  Utensils,
  Scissors,
  Dumbbell,
  ShoppingBag,
  Zap,
  Check,
  Plus,
  Search,
  RotateCcw,
  Lock,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useScrollReveal } from '../../utils/useScrollReveal';

export interface HomeViewProps {
  onNavigate: (route: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  // Activate scroll reveal animations across sections
  useScrollReveal();

  // Hero interactive studio preview tab
  const [heroPreviewTab, setHeroPreviewTab] = useState<'dashboard' | 'customers' | 'loyalty' | 'rewards' | 'reviews'>('dashboard');

  // Dashboard preview state
  const [activeMetric, setActiveMetric] = useState<'regulars' | 'retention' | 'stamps' | 'revenue'>('regulars');

  // Customer CRM preview state
  const [crmSearch, setCrmSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('1');

  // Hero interactive customer pass state (allows visitors to test stamping right on the homepage!)
  const [heroStamps, setHeroStamps] = useState<number>(7);
  const [heroStampToast, setHeroStampToast] = useState<string | null>(null);

  // Rewards redemption simulator state
  const [selectedReward, setSelectedReward] = useState<'coffee' | 'brunch'>('coffee');
  const [cashierPin, setCashierPin] = useState('1234');
  const [rewardRedeemed, setRewardRedeemed] = useState(false);

  // AI Reviews preview state
  const [reviewTone, setReviewTone] = useState<'friendly' | 'professional' | 'promotional'>('friendly');
  const [reviewPosted, setReviewPosted] = useState(false);

  // FAQ Accordion
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Interactive ROI Calculator State
  const [dailyCustomers, setDailyCustomers] = useState<number>(140);
  const [averageSpend, setAverageSpend] = useState<number>(320);

  const handleHeroAwardStamp = () => {
    const next = heroStamps >= 10 ? 1 : heroStamps + 1;
    setHeroStamps(next);
    if (next === 10) {
      setHeroStampToast('🎉 10th Stamp! Free Artisan Beverage milestone unlocked!');
    } else if (next === 5) {
      setHeroStampToast('✨ 5th Stamp! Halfway milestone reward unlocked!');
    } else {
      setHeroStampToast(`✓ Stamp #${next} awarded on live pass.`);
    }
    setTimeout(() => setHeroStampToast(null), 3000);
  };

  // Retention ROI Calculations (5% increase in retention = ~25% to 40% repeat revenue boost)
  const monthlyRevenue = dailyCustomers * averageSpend * 30;
  const estimatedRetentionGainMonthly = Math.round(monthlyRevenue * 0.18);
  const estimatedAnnualBoost = estimatedRetentionGainMonthly * 12;

  const businessProblems = [
    {
      title: '70% of walk-in guests visit once and never return',
      desc: 'Local storefronts invest heavily in location, interior design, and staff, but lack any structured mechanism to re-engage first-time customers after they step out the door.',
      impact: 'Leaking customer acquisition investment every month.',
    },
    {
      title: 'Paper loyalty punch cards fail to capture data',
      desc: 'Paper stamp cards are frequently lost, forgotten at home, or laundered in pockets. Crucially, they leave store owners with zero customer phone numbers, names, or visit timestamps.',
      impact: 'Zero actionable customer CRM data.',
    },
    {
      title: 'Traditional loyalty apps suffer high drop-off',
      desc: 'Demanding that guests download a 80MB native mobile app and register an account while standing at a busy counter creates friction that line customers refuse to tolerate.',
      impact: '92% abandonment rate at checkout counters.',
    },
    {
      title: 'Zero visibility into regular customer retention',
      desc: 'Store owners have no dashboard tracking who their top 20% regulars are, when consistent guests become at-risk of churning, or what revenue retention programs actually generate.',
      impact: 'Inability to measure customer lifetime value.',
    },
  ];

  const platformCapabilities = [
    {
      icon: <Smartphone size={22} color="var(--color-primary)" />,
      badge: 'Zero App Store Friction',
      title: 'Instant Digital Loyalty Passes',
      desc: 'Mobile passes that open in Safari and Chrome upon scanning your counter QR code. Can be saved directly to Apple Wallet or mobile home screens.',
    },
    {
      icon: <Award size={22} color="var(--color-primary)" />,
      badge: 'Dual Loyalty Engines',
      title: 'Stamps & Spend-to-Points',
      desc: 'Choose between a visual 10-stamp punch card (ideal for cafés and salons) or a points-to-cashback system with tiered VIP status levels.',
    },
    {
      icon: <Zap size={22} color="var(--color-primary)" />,
      badge: 'Fast Checkout',
      title: '3-Second Cashier Terminal',
      desc: 'Staff access the cashier terminal on any existing iPad, Android tablet, phone, or POS browser. Single tap awards stamps without hardware lock-in.',
    },
    {
      icon: <Gift size={22} color="var(--color-primary)" />,
      badge: 'Fraud-Proof Security',
      title: 'Single-Use Reward Vouchers',
      desc: 'When customers hit a milestone, staff verify a cryptographic single-use PIN and burn the voucher. Prevents screenshot sharing and fraud.',
    },
    {
      icon: <Users size={22} color="var(--color-primary)" />,
      badge: 'Rich Guest Insights',
      title: 'Customer CRM & At-Risk Alerts',
      desc: 'Unified guest directories tracking lifetime visits, total spend, and favorite orders. Automated alerts flag customers who have not returned in 30 days.',
    },
    {
      icon: <Star size={22} color="var(--color-primary)" />,
      badge: 'Reputation Engine',
      title: 'Google Reviews & AI Replies',
      desc: 'Channel satisfied regular customer appreciation into 5-star Google ratings. Store managers can draft thoughtful, on-brand AI replies in seconds.',
    },
  ];

  const industrySolutions = [
    { name: 'Cafés & Coffee Shops', icon: <Coffee size={20} />, text: 'Punch cards for morning commuter flat whites and 10th milestone pastries.' },
    { name: 'Restaurants & Bistros', icon: <Utensils size={20} />, text: 'Dining points, special off-peak dinner perks, and VIP reservation notes.' },
    { name: 'Bakeries & Patisseries', icon: <Store size={20} />, text: 'Fresh bake punch passes and weekend recurring customer incentives.' },
    { name: 'Salons & Hair Studios', icon: <Scissors size={20} />, text: 'Repeat service tracking, stylist formulas, and tiered package passes.' },
    { name: 'Gyms & Boutique Fitness', icon: <Dumbbell size={20} />, text: 'Check-in milestone passes, workout streaks, and retail merchandise perks.' },
    { name: 'Retail & Specialty Boutiques', icon: <ShoppingBag size={20} />, text: 'Spend-tier rewards, seasonal flash drops, and VIP customer profiles.' },
  ];

  const faqs = [
    {
      q: 'What is Reployty?',
      a: 'Reployty is an all-in-one customer retention and digital loyalty platform designed specifically for brick-and-mortar local businesses. It combines instant digital loyalty passes, automated rewards, customer CRM, staff cashier terminals, and review management into one intuitive business workspace.',
    },
    {
      q: 'Do customers need to download an app from the App Store or Google Play?',
      a: 'No. Reployty uses an instant Progressive Web App (PWA) pass. When customers scan a QR code at your counter, their pass opens instantly in Safari or Chrome in under 3 seconds. Zero memory usage, zero passwords, and zero friction.',
    },
    {
      q: 'How does the cashier terminal work during busy rush hours?',
      a: 'Staff open the cashier terminal on any phone, tablet, or POS web browser. When a customer presents their digital pass barcode or physical NFC card, staff tap once to award stamps or burn vouchers in under 3 seconds. It works alongside your existing POS without hardware changes.',
    },
    {
      q: 'Can I manage multiple branch storefronts?',
      a: 'Yes. Reployty includes multi-branch management. You can configure individual branch details, assign staff members to specific registers, and allow customers to carry a single universal pass across all your locations.',
    },
    {
      q: 'Does Reployty support both QR codes and physical NFC cards?',
      a: 'Yes. QR-based customer joining is standard across all plans and works on every modern smartphone. Physical NFC member cards are also fully supported with automated QR fallback so customers never hit a dead end.',
    },
    {
      q: 'How does Google Review management work?',
      a: 'After a customer earns a stamp or redeems a reward, you can invite them to rate their experience. Satisfied regulars are directed straight to your Google Business Profile to leave a public review, and our AI assistant helps you draft thoughtful, professional replies.',
    },
    {
      q: 'How does pricing work?',
      a: 'We offer straightforward tiers starting with a Free Starter plan for single-location businesses, followed by affordable monthly or yearly plans (Starter Regulars, Growth Retention, and Enterprise Scale) that scale with your customer volume and branches.',
    },
  ];

  return (
    <div style={{ width: '100%' }}>
      {/* ======================================================================
          SECTION 1: HERO — DISTINCTIVE SAAS COMPOSITION
          ====================================================================== */}
      <section
        style={{
          position: 'relative',
          padding: 'var(--space-16) var(--space-4) var(--space-16)',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid var(--color-border)',
          overflow: 'hidden',
        }}
      >
        {/* Subtle architectural background rule lines */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(79, 107, 255, 0.05) 0%, transparent 60%)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ maxWidth: 1240, margin: '0 auto', position: 'relative' }}>
          {/* Header Typography Group */}
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-10)' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '5px 14px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-primary-subtle)',
                color: 'var(--color-primary)',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                marginBottom: 'var(--space-4)',
                border: '1px solid rgba(79, 107, 255, 0.25)',
              }}
            >
              <Sparkles size={14} />
              <span>Customer Retention & Loyalty Platform</span>
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2.75rem, 6vw, 4.25rem)',
                fontWeight: 800,
                color: 'var(--color-text-primary)',
                letterSpacing: 'var(--letter-spacing-tighter)',
                lineHeight: 1.08,
                margin: '0 auto var(--space-5)',
                maxWidth: 880,
              }}
            >
              Turn customers into regulars.
            </h1>

            <p
              style={{
                fontSize: 'clamp(1.1rem, 2vw, 1.25rem)',
                color: 'var(--color-text-secondary)',
                maxWidth: 640,
                margin: '0 auto var(--space-8)',
                lineHeight: 1.65,
              }}
            >
              Everything your business needs to build loyalty, understand customers, and create reasons to come back.
            </p>

            {/* CTAs */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 'var(--space-3)',
                marginBottom: 'var(--space-8)',
              }}
            >
              <Button
                variant="primary"
                size="lg"
                onClick={() => onNavigate('demo')}
                rightIcon={<ArrowRight size={18} />}
                style={{
                  fontSize: '15px',
                  padding: '0 28px',
                  boxShadow: 'var(--shadow-primary-glow)',
                }}
              >
                Explore Live Demo
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => onNavigate('features')}
                style={{ fontSize: '15px', padding: '0 24px' }}
              >
                Explore Features
              </Button>
            </div>

            {/* Proof Badges */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 'var(--space-6)',
                fontSize: '13px',
                color: 'var(--color-text-secondary)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={16} color="var(--color-success)" />
                <span>Instant QR Joining — No App Store Download</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={16} color="var(--color-success)" />
                <span>3-Second Cashier Terminal on Any Tablet</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={16} color="var(--color-success)" />
                <span>Multi-Branch & Role-Based Access</span>
              </div>
            </div>
          </div>

          {/* ==================================================================
              PRODUCT PREVIEW CENTERPIECE — INTERACTIVE LIVE INTERFACE STUDIO
              ================================================================== */}
          <div
            className="interactive-card reveal-on-scroll"
            style={{
              maxWidth: 1080,
              margin: '0 auto',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              backgroundColor: '#FFFFFF',
              boxShadow: 'var(--shadow-float)',
              overflow: 'hidden',
            }}
          >
            {/* Window Header Chrome */}
            <div
              style={{
                backgroundColor: 'var(--color-surface-muted)',
                padding: '12px 20px',
                borderBottom: '1px solid var(--color-border)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 'var(--space-3)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#EF4444' }} />
                <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#10B981' }} />
                <span style={{ marginLeft: 10, fontSize: '12px', color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>
                  reployty.com / demo-cafe / {heroPreviewTab}
                </span>
              </div>

              {/* View Switcher Tabs inside Header */}
              <div
                style={{
                  display: 'inline-flex',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  padding: '2px',
                  gap: '2px',
                }}
              >
                {[
                  { id: 'dashboard', label: 'Dashboard' },
                  { id: 'customers', label: 'Customers' },
                  { id: 'loyalty', label: 'Loyalty' },
                  { id: 'rewards', label: 'Rewards' },
                  { id: 'reviews', label: 'Reviews' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setHeroPreviewTab(tab.id as any)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '12px',
                      fontWeight: heroPreviewTab === tab.id ? 700 : 500,
                      backgroundColor: heroPreviewTab === tab.id ? 'var(--color-primary)' : 'transparent',
                      color: heroPreviewTab === tab.id ? '#FFFFFF' : 'var(--color-text-secondary)',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab 1: Live Interactive Business Dashboard Preview */}
            {heroPreviewTab === 'dashboard' && (
              <div style={{ position: 'relative', width: '100%', backgroundColor: '#F8FAFC' }}>
                {/* Stats interactive drilldown strip */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '1px',
                    backgroundColor: 'var(--color-border)',
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  {[
                    { id: 'regulars', label: 'Active Regulars', val: '1,280', delta: '+14% this month', col: 'var(--color-primary)', hint: 'Walk-ins with 2+ visits' },
                    { id: 'retention', label: '30-Day Retention', val: '68.4%', delta: '+5.2% vs industry', col: '#16A34A', hint: 'Repeat visit rate' },
                    { id: 'stamps', label: 'Stamps Awarded', val: '4,892', delta: '280 this week', col: 'var(--color-primary)', hint: 'Total scan volume' },
                    { id: 'revenue', label: 'Attributed Revenue', val: '₹3,84,000', delta: '14x platform ROI', col: '#F59E0B', hint: 'Loyalty-driven sales' },
                  ].map((s) => {
                    const isSelected = activeMetric === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveMetric(s.id as any)}
                        style={{
                          backgroundColor: isSelected ? '#FFFFFF' : '#FAFAFA',
                          padding: '16px 20px',
                          border: 'none',
                          textAlign: 'left',
                          cursor: 'pointer',
                          transition: 'background-color 0.15s ease',
                          position: 'relative',
                        }}
                      >
                        {isSelected && (
                          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, backgroundColor: 'var(--color-primary)' }} />
                        )}
                        <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                          {s.label}
                        </div>
                        <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--color-text-primary)', margin: '2px 0' }}>
                          {s.val}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: '11px', fontWeight: 600, color: s.col }}>{s.delta}</span>
                          <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>{s.hint}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Dashboard Main Interactive Canvas */}
                <div style={{ padding: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                  {/* Left Column: Interactive Retention Activity Chart */}
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      padding: '20px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                          Customer Return Velocity & Repeat Visits
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                          Daily walk-in scans across Demo Café branches
                        </div>
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A', backgroundColor: '#F0FDF4', padding: '3px 8px', borderRadius: 'var(--radius-full)' }}>
                        Live Simulation
                      </span>
                    </div>

                    {/* SVG Interactive Chart */}
                    <div style={{ width: '100%', height: 160, position: 'relative' }}>
                      <svg width="100%" height="160" viewBox="0 0 460 160" preserveAspectRatio="none" style={{ overflow: 'visible' }}>
                        <defs>
                          <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#4F6BFF" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#4F6BFF" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        {/* Horizontal Grid lines */}
                        <line x1="0" y1="30" x2="460" y2="30" stroke="#F1F5F9" strokeWidth="1" />
                        <line x1="0" y1="75" x2="460" y2="75" stroke="#F1F5F9" strokeWidth="1" />
                        <line x1="0" y1="120" x2="460" y2="120" stroke="#F1F5F9" strokeWidth="1" />

                        {/* Area Fill */}
                        <polygon
                          points="20,130 80,105 140,85 200,92 260,65 320,40 380,52 440,25 440,150 20,150"
                          fill="url(#chartGrad)"
                        />

                        {/* Smooth Line */}
                        <polyline
                          fill="none"
                          stroke="#4F6BFF"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points="20,130 80,105 140,85 200,92 260,65 320,40 380,52 440,25"
                        />

                        {/* Interactive Data Nodes */}
                        {[
                          { cx: 20, cy: 130, val: '42 scans', day: 'Mon' },
                          { cx: 80, cy: 105, val: '58 scans', day: 'Tue' },
                          { cx: 140, cy: 85, val: '72 scans', day: 'Wed' },
                          { cx: 200, cy: 92, val: '68 scans', day: 'Thu' },
                          { cx: 260, cy: 65, val: '94 scans', day: 'Fri' },
                          { cx: 320, cy: 40, val: '128 scans', day: 'Sat' },
                          { cx: 380, cy: 52, val: '110 scans', day: 'Sun' },
                          { cx: 440, cy: 25, val: '142 scans', day: 'Today' },
                        ].map((pt, idx) => (
                          <g key={idx}>
                            <circle
                              cx={pt.cx}
                              cy={pt.cy}
                              r={idx === 7 ? 6 : 4}
                              fill={idx === 7 ? '#10B981' : '#4F6BFF'}
                              stroke="#FFFFFF"
                              strokeWidth="2"
                            />
                            <text
                              x={pt.cx}
                              y={155}
                              textAnchor="middle"
                              fontSize="10"
                              fill="#64748B"
                              fontFamily="inherit"
                            >
                              {pt.day}
                            </text>
                          </g>
                        ))}
                      </svg>
                    </div>

                    <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid var(--color-border-subtle)' }}>
                      <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                        Peak scan velocity: <strong>Saturdays 10:00 - 14:00</strong>
                      </span>
                      <button
                        onClick={() => setHeroPreviewTab('customers')}
                        style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '12px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                      >
                        Inspect customer directory →
                      </button>
                    </div>
                  </div>

                  {/* Right Column: Live Walk-in Activity Feed */}
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      padding: '20px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                        Recent Customer Redemptions
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Real-time audit</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {[
                        { name: 'Sophia Chen', action: 'Awarded Stamp #7', time: '2m ago', branch: 'Downtown Flagship', badge: 'VIP Regular', col: '#4F6BFF' },
                        { name: 'Marcus Vance', action: 'Redeemed Free Flat White', time: '14m ago', branch: 'Metro Hub', badge: 'Reward Burned', col: '#16A34A' },
                        { name: 'Elena Rostova', action: 'Awarded Stamp #10', time: '42m ago', branch: 'Downtown Flagship', badge: 'Reward Unlocked', col: '#F59E0B' },
                        { name: 'David Kim', action: 'Pass Joined via QR', time: '1h ago', branch: 'Uptown Branch', badge: 'New Regular', col: '#6366F1' },
                      ].map((item, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: '10px 12px',
                            backgroundColor: '#F8FAFC',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--color-border-subtle)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>{item.name}</span>
                              <span style={{ fontSize: '10px', fontWeight: 600, color: item.col, backgroundColor: '#FFFFFF', padding: '1px 6px', borderRadius: '4px', border: '1px solid var(--color-border-subtle)' }}>
                                {item.badge}
                              </span>
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                              {item.action} • {item.branch}
                            </div>
                          </div>
                          <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>{item.time}</span>
                        </div>
                      ))}
                    </div>

                    <div style={{ marginTop: '14px', display: 'flex', gap: '8px' }}>
                      <Button
                        variant="outline"
                        size="sm"
                        style={{ flex: 1, fontSize: '12px' }}
                        onClick={() => setHeroPreviewTab('loyalty')}
                      >
                        Simulate Customer Pass
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        style={{ flex: 1, fontSize: '12px' }}
                        onClick={() => onNavigate('demo')}
                      >
                        Launch Full Demo
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Live Searchable Customers CRM Preview */}
            {heroPreviewTab === 'customers' && (
              <div style={{ padding: '24px', backgroundColor: '#F8FAFC' }}>
                <div style={{ maxWidth: 860, margin: '0 auto' }}>
                  {/* Search Bar & Header */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                    <div>
                      <h4 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 2px', color: 'var(--color-text-primary)' }}>
                        Demo Café Customer Retention CRM
                      </h4>
                      <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', margin: 0 }}>
                        Inspect regular customer loyalty tiers, lifetime stamps, and branch visit patterns.
                      </p>
                    </div>

                    {/* Live Search Input */}
                    <div style={{ position: 'relative', width: 280 }}>
                      <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: '#94A3B8' }} />
                      <input
                        type="text"
                        value={crmSearch}
                        onChange={(e) => setCrmSearch(e.target.value)}
                        placeholder="Search name, phone or VIP..."
                        style={{
                          width: '100%',
                          padding: '7px 12px 7px 32px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--color-border)',
                          fontSize: '12px',
                          backgroundColor: '#FFFFFF',
                          outline: 'none',
                        }}
                      />
                    </div>
                  </div>

                  {/* Customer Rows */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {[
                      { id: '1', name: 'Sophia Chen', phone: '+91 98210 44219', tier: 'VIP Regular', visits: 14, stamps: 7, spend: '₹4,200', branch: 'Downtown Flagship', last: 'Today 14:32' },
                      { id: '2', name: 'Marcus Vance', phone: '+91 99301 88120', tier: 'Regular', visits: 8, stamps: 4, spend: '₹2,400', branch: 'Metro Hub', last: 'Today 12:15' },
                      { id: '3', name: 'Elena Rostova', phone: '+91 97112 00394', tier: 'Super VIP', visits: 22, stamps: 10, spend: '₹7,100', branch: 'Downtown Flagship', last: 'Yesterday' },
                      { id: '4', name: 'David Kim', phone: '+91 98450 11928', tier: 'New Member', visits: 3, stamps: 2, spend: '₹950', branch: 'Uptown Branch', last: '3 days ago' },
                    ]
                      .filter((c) =>
                        crmSearch === '' ||
                        c.name.toLowerCase().includes(crmSearch.toLowerCase()) ||
                        c.tier.toLowerCase().includes(crmSearch.toLowerCase()) ||
                        c.branch.toLowerCase().includes(crmSearch.toLowerCase())
                      )
                      .map((cust) => {
                        const isSelected = selectedCustomerId === cust.id;
                        return (
                          <div
                            key={cust.id}
                            onClick={() => setSelectedCustomerId(cust.id)}
                            style={{
                              backgroundColor: isSelected ? '#EEF2FF' : '#FFFFFF',
                              border: isSelected ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
                              borderRadius: 'var(--radius-md)',
                              padding: '12px 16px',
                              display: 'flex',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '12px',
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div
                                style={{
                                  width: 38,
                                  height: 38,
                                  borderRadius: '50%',
                                  backgroundColor: isSelected ? 'var(--color-primary)' : '#E2E8F0',
                                  color: isSelected ? '#FFFFFF' : '#475569',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 700,
                                  fontSize: '13px',
                                }}
                              >
                                {cust.name.split(' ').map((n) => n[0]).join('')}
                              </div>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-text-primary)' }}>{cust.name}</span>
                                  <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--color-primary)', backgroundColor: '#EEF2FF', padding: '1px 6px', borderRadius: '4px' }}>
                                    {cust.tier}
                                  </span>
                                </div>
                                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                                  {cust.phone} • Primary: {cust.branch}
                                </div>
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                              <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                                  {cust.stamps} / 10 Stamps
                                </div>
                                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                                  {cust.visits} visits • {cust.spend}
                                </div>
                              </div>
                              <span style={{ fontSize: '11px', color: '#64748B', backgroundColor: '#F1F5F9', padding: '3px 8px', borderRadius: 'var(--radius-sm)' }}>
                                {cust.last}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFFFFF', padding: '12px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                    <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                      💡 Click any customer row to review their profile details or simulate awarding loyalty stamps.
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setHeroPreviewTab('loyalty')}
                    >
                      View Digital Pass →
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Interactive Customer Mobile Pass Preview */}
            {heroPreviewTab === 'loyalty' && (
              <div
                style={{
                  padding: 'var(--space-8)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 'var(--space-8)',
                  backgroundColor: 'var(--color-bg)',
                }}
              >
                {/* Visual iPhone Pass */}
                <div
                  style={{
                    width: 310,
                    borderRadius: '28px',
                    border: '8px solid #0F172A',
                    backgroundColor: '#FFFFFF',
                    boxShadow: '0 20px 40px -10px rgba(0,0,0,0.2)',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ backgroundColor: '#4F6BFF', color: '#FFFFFF', padding: '18px 16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', opacity: 0.9 }}>
                      Demo Café • Digital Pass
                    </div>
                    <div style={{ fontSize: '17px', fontWeight: 800, margin: '2px 0' }}>
                      Sophia Chen
                    </div>
                    <div style={{ fontSize: '11px', opacity: 0.85 }}>
                      VIP Regular Member • Downtown Flagship
                    </div>
                  </div>

                  <div style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, marginBottom: '10px' }}>
                      <span>Stamps: {heroStamps} / 10</span>
                      <span style={{ color: 'var(--color-primary)' }}>
                        {heroStamps >= 10 ? 'Free Beverage Unlocked!' : `${10 - heroStamps} to free coffee`}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px', marginBottom: '14px' }}>
                      {Array.from({ length: 10 }).map((_, idx) => {
                        const isStamped = idx < heroStamps;
                        const isMilestone = idx === 4 || idx === 9;
                        return (
                          <button
                            key={idx}
                            onClick={() => {
                              setHeroStamps(idx + 1);
                              setHeroStampToast(`Stamp #${idx + 1} selected.`);
                              setTimeout(() => setHeroStampToast(null), 2500);
                            }}
                            style={{
                              aspectRatio: '1',
                              borderRadius: '8px',
                              backgroundColor: isStamped ? 'var(--color-primary)' : isMilestone ? '#FEF3C7' : '#F1F5F9',
                              color: isStamped ? '#FFFFFF' : isMilestone ? '#D97706' : 'var(--color-text-muted)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '11px',
                              border: '1px dashed',
                              borderColor: isStamped ? 'var(--color-primary)' : isMilestone ? '#F59E0B' : '#CBD5E1',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              padding: 0,
                            }}
                            title={`Click to stamp up to #${idx + 1}`}
                          >
                            {isStamped ? <Check size={14} strokeWidth={3} /> : isMilestone ? <Gift size={13} /> : idx + 1}
                          </button>
                        );
                      })}
                    </div>

                    <div style={{ textAlign: 'center', padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '10px', border: '1px solid var(--color-border)' }}>
                      <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>
                        COUNTER SCAN BARCODE
                      </div>
                      <div style={{ display: 'inline-flex', padding: '6px', backgroundColor: '#FFFFFF', borderRadius: '6px' }}>
                        <QrCode size={70} color="#0F172A" />
                      </div>
                      <div style={{ fontSize: '10px', fontFamily: 'monospace', color: '#64748B', marginTop: '2px' }}>
                        DEMO-PASS-SOPHIA-7821
                      </div>
                    </div>
                  </div>
                </div>

                {/* Interactive Controls Column */}
                <div style={{ maxWidth: 420 }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Interactive Live Card Demonstration
                  </div>
                  <h3 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, margin: '0 0 10px' }}>
                    Test the digital stamp card right now
                  </h3>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', lineHeight: 1.6, marginBottom: '16px' }}>
                    Click the buttons below or click any stamp slot on the phone pass to simulate a coffee purchase. The digital card updates instantly without reloading.
                  </p>

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
                    <Button
                      variant="primary"
                      size="md"
                      onClick={handleHeroAwardStamp}
                      leftIcon={<Plus size={16} />}
                    >
                      Award Stamp (+1)
                    </Button>
                    <Button
                      variant="outline"
                      size="md"
                      onClick={() => {
                        setHeroStamps(0);
                        setHeroStampToast('Card reset to 0 stamps for testing.');
                        setTimeout(() => setHeroStampToast(null), 2500);
                      }}
                      leftIcon={<RotateCcw size={14} />}
                    >
                      Reset Pass
                    </Button>
                    <Button
                      variant="outline"
                      size="md"
                      onClick={() => setHeroPreviewTab('rewards')}
                      rightIcon={<Gift size={14} />}
                    >
                      Test Rewards
                    </Button>
                  </div>

                  {heroStampToast && (
                    <div style={{ padding: '8px 12px', borderRadius: '8px', backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', color: '#15803D', fontSize: '13px', fontWeight: 600 }}>
                      {heroStampToast}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 4: Interactive Rewards Catalog & Cashier Burn Simulator */}
            {heroPreviewTab === 'rewards' && (
              <div style={{ padding: '24px', backgroundColor: '#F8FAFC' }}>
                <div style={{ maxWidth: 860, margin: '0 auto' }}>
                  <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-text-primary)', margin: '0 0 4px' }}>
                      Milestone Rewards & Fraud-Proof Burning
                    </h4>
                    <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', margin: 0 }}>
                      Single-use vouchers with cryptographic verification. Test the cashier burn action below.
                    </p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                    {/* Reward Card 1: Free Coffee */}
                    <div
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: 'var(--radius-md)',
                        border: selectedReward === 'coffee' ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                        padding: '20px',
                        cursor: 'pointer',
                        position: 'relative',
                      }}
                      onClick={() => {
                        setSelectedReward('coffee');
                        setRewardRedeemed(false);
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary)', backgroundColor: '#EEF2FF', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>
                          Milestone: 5 Stamps
                        </span>
                        <span style={{ fontSize: '11px', color: '#16A34A', fontWeight: 600 }}>142 redeemed this month</span>
                      </div>
                      <h5 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 4px', color: 'var(--color-text-primary)' }}>
                        Free Flat White or Artisan Beverage
                      </h5>
                      <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: '0 0 14px' }}>
                        Valid for any espresso-based drink or cold brew at any Demo Café location.
                      </p>
                      <div style={{ padding: '8px 12px', backgroundColor: '#F8FAFC', borderRadius: '6px', fontSize: '11px', fontFamily: 'monospace', color: '#64748B', display: 'flex', justifyContent: 'space-between' }}>
                        <span>VOUCHER ID: RW-BEAN-4491</span>
                        <span>STATUS: ACTIVE</span>
                      </div>
                    </div>

                    {/* Reward Card 2: Brunch */}
                    <div
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: 'var(--radius-md)',
                        border: selectedReward === 'brunch' ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                        padding: '20px',
                        cursor: 'pointer',
                        position: 'relative',
                      }}
                      onClick={() => {
                        setSelectedReward('brunch');
                        setRewardRedeemed(false);
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#D97706', backgroundColor: '#FEF3C7', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>
                          Milestone: 10 Stamps
                        </span>
                        <span style={{ fontSize: '11px', color: '#16A34A', fontWeight: 600 }}>68 redeemed this month</span>
                      </div>
                      <h5 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 4px', color: 'var(--color-text-primary)' }}>
                        20% Off Weekend Brunch Platter
                      </h5>
                      <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: '0 0 14px' }}>
                        Applies to full food menu on visits following 10 completed stamp card punches.
                      </p>
                      <div style={{ padding: '8px 12px', backgroundColor: '#F8FAFC', borderRadius: '6px', fontSize: '11px', fontFamily: 'monospace', color: '#64748B', display: 'flex', justifyContent: 'space-between' }}>
                        <span>VOUCHER ID: RW-BEAN-9812</span>
                        <span>STATUS: ACTIVE</span>
                      </div>
                    </div>
                  </div>

                  {/* Cashier Redemption Terminal Simulator Box */}
                  <div
                    style={{
                      marginTop: '20px',
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      padding: '16px 20px',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '14px',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                        Staff Redemption Terminal Simulation
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                        Selected: <strong>{selectedReward === 'coffee' ? 'Free Flat White (RW-BEAN-4491)' : '20% Off Brunch (RW-BEAN-9812)'}</strong>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Lock size={14} color="#64748B" />
                        <input
                          type="text"
                          value={cashierPin}
                          onChange={(e) => setCashierPin(e.target.value)}
                          placeholder="Cashier PIN"
                          style={{
                            width: 100,
                            padding: '6px 8px',
                            borderRadius: '4px',
                            border: '1px solid var(--color-border)',
                            fontSize: '12px',
                            fontFamily: 'monospace',
                            textAlign: 'center',
                          }}
                        />
                      </div>

                      {rewardRedeemed ? (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#F0FDF4', color: '#15803D', padding: '6px 14px', borderRadius: 'var(--radius-sm)', fontWeight: 700, fontSize: '12px', border: '1px solid #BBF7D0' }}>
                          <CheckCircle2 size={16} /> VOUCHER BURNED & INVALIDATED
                        </div>
                      ) : (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setRewardRedeemed(true)}
                        >
                          Verify & Burn Voucher
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 5: Interactive Customer Reviews & AI Reply Studio */}
            {heroPreviewTab === 'reviews' && (
              <div style={{ padding: '24px', backgroundColor: '#F8FAFC' }}>
                <div style={{ maxWidth: 860, margin: '0 auto' }}>
                  <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <h4 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-text-primary)', margin: '0 0 4px' }}>
                      Reputation Management & AI Response Assistant
                    </h4>
                    <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', margin: 0 }}>
                      Collect 5-star Google & direct reviews after positive loyalty milestones. Test AI tone responses below.
                    </p>
                  </div>

                  {/* Review Card */}
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      padding: '20px',
                      marginBottom: '16px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', backgroundColor: '#4F6BFF', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '12px' }}>
                          MV
                        </div>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 700 }}>Marcus Vance</div>
                          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Verified Regular • Visited Metro Hub</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '2px', color: '#F59E0B' }}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={15} fill="#F59E0B" />
                        ))}
                      </div>
                    </div>

                    <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: '0 0 12px' }}>
                      "Hands down the best oat flat white in the neighborhood. Love how effortless the digital loyalty pass is at checkout—no cards to lose and my 5th stamp free coffee unlocked automatically."
                    </p>

                    {/* AI Reply Builder */}
                    <div style={{ backgroundColor: '#F8FAFC', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', padding: '14px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)' }}>
                          <Sparkles size={14} /> AI Assistant Tone:
                        </div>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          {(['friendly', 'professional', 'promotional'] as const).map((tone) => (
                            <button
                              key={tone}
                              onClick={() => {
                                setReviewTone(tone);
                                setReviewPosted(false);
                              }}
                              style={{
                                padding: '3px 10px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: reviewTone === tone ? 700 : 500,
                                backgroundColor: reviewTone === tone ? 'var(--color-primary)' : '#FFFFFF',
                                color: reviewTone === tone ? '#FFFFFF' : 'var(--color-text-secondary)',
                                border: '1px solid var(--color-border)',
                                cursor: 'pointer',
                                textTransform: 'capitalize',
                              }}
                            >
                              {tone}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Generated Text */}
                      <div
                        style={{
                          backgroundColor: '#FFFFFF',
                          padding: '10px 12px',
                          borderRadius: '4px',
                          border: '1px solid var(--color-border-subtle)',
                          fontSize: '13px',
                          color: '#334155',
                          lineHeight: 1.5,
                          marginBottom: '10px',
                          fontStyle: 'italic',
                        }}
                      >
                        {reviewTone === 'friendly' &&
                          "\"Hey Marcus, thank you so much! Our baristas take huge pride in that oat flat white. So glad you're loving the digital pass—see you soon for your next coffee! — The Demo Café Team\""}
                        {reviewTone === 'professional' &&
                          "\"Dear Marcus, thank you for the wonderful feedback. We are committed to frictionless guest service and high-grade specialty coffee. We look forward to welcoming you back to Metro Hub.\" — Store Management"}
                        {reviewTone === 'promotional' &&
                          "\"Marcus, thanks for being an awesome regular! Since you loved the coffee, don't miss our weekend pastry pairing specials. Show this response for a special treat on your next visit!\""}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        {reviewPosted ? (
                          <span style={{ fontSize: '12px', fontWeight: 700, color: '#16A34A', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle2 size={14} /> Response Published to Google Reviews
                          </span>
                        ) : (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => setReviewPosted(true)}
                          >
                            Approve & Post Response
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Global Demo CTA Bar */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                padding: '16px 24px',
                borderTop: '1px solid var(--color-border)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10B981' }} />
                <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                  Interactive Demo Mode: explore all 8 modules with realistic sample data from <strong>Demo Café</strong>.
                </span>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onNavigate('demo')}
                rightIcon={<ArrowRight size={14} />}
              >
                Explore Full Live Demo
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================================
          SECTION 2: BUSINESS PROBLEMS — EDITORIAL BEFORE / AFTER CONTRAST
          ====================================================================== */}
      <section
        style={{
          padding: 'var(--space-20) var(--space-4)',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div style={{ maxWidth: 1160, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: 'var(--color-primary)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: 'var(--space-2)',
              }}
            >
              The Problem We Solve
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2rem, 4vw, 2.75rem)',
                fontWeight: 800,
                color: 'var(--color-text-primary)',
                letterSpacing: 'var(--letter-spacing-tight)',
                margin: '0 auto var(--space-3)',
                maxWidth: 720,
              }}
            >
              Why traditional local business loyalty fails
            </h2>
            <p
              style={{
                fontSize: 'var(--font-size-md)',
                color: 'var(--color-text-secondary)',
                maxWidth: 620,
                margin: '0 auto',
                lineHeight: 1.6,
              }}
            >
              Brick-and-mortar storefronts work hard to attract walk-in guests, but paper punch cards and disconnected tools leak customers every single day.
            </p>
          </div>

          {/* Asymmetrical 2-Column Comparison Layout */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
              gap: 'var(--space-8)',
              alignItems: 'stretch',
            }}
          >
            {/* Column A: The Broken Status Quo */}
            <div
              className="interactive-card reveal-on-scroll"
              style={{
                backgroundColor: '#FEF2F2',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid #FECACA',
                padding: 'var(--space-8)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#B91C1C',
                    backgroundColor: '#FEE2E2',
                    padding: '3px 10px',
                    borderRadius: 'var(--radius-full)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  The Broken Status Quo
                </span>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#991B1B', margin: '12px 0 16px' }}>
                  Paper cards & disconnected cash registers
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {businessProblems.map((prob, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '10px' }}>
                      <span style={{ color: '#DC2626', fontWeight: 800, fontSize: '16px', lineHeight: 1.2 }}>✕</span>
                      <div>
                        <div style={{ fontWeight: 700, color: '#7F1D1D', fontSize: '14px' }}>{prob.title}</div>
                        <div style={{ fontSize: '13px', color: '#991B1B', opacity: 0.9, lineHeight: 1.5 }}>{prob.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Column B: The Reployty Digital System */}
            <div
              className="interactive-card reveal-on-scroll delay-1"
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-lg)',
                border: '2px solid var(--color-primary)',
                padding: 'var(--space-8)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--color-primary)',
                    backgroundColor: 'var(--color-primary-subtle)',
                    padding: '3px 10px',
                    borderRadius: 'var(--radius-full)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  The Reployty System
                </span>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--color-text-primary)', margin: '12px 0 16px' }}>
                  Instant digital passes with automated retention
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {[
                    { title: 'Zero app installation required', desc: 'Passes live directly in mobile Safari/Chrome. 100% of smartphone owners can join in 5 seconds.' },
                    { title: 'Unified guest CRM data captured automatically', desc: 'Every stamp records phone numbers, visit frequencies, and lifetime order values.' },
                    { title: 'Single-use cryptographic fraud prevention', desc: 'Vouchers burn permanently upon cashier scan. Impossible to screenshot or falsify.' },
                    { title: 'Automated 30-day win-back triggers', desc: 'Re-engage slipping regulars automatically before they switch to a local competitor.' },
                  ].map((sol, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '10px' }}>
                      <span style={{ color: 'var(--color-primary)', fontWeight: 800, fontSize: '16px', lineHeight: 1.2 }}>✓</span>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--color-text-primary)', fontSize: '14px' }}>{sol.title}</div>
                        <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>{sol.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: 'var(--space-6)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--color-border)' }}>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => onNavigate('demo')}
                  rightIcon={<ArrowRight size={16} />}
                >
                  Experience the Difference in Live Demo
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================================
          SECTION 3: PLATFORM CAPABILITIES SHOWCASE
          ====================================================================== */}
      <section
        style={{
          padding: 'var(--space-20) var(--space-4)',
          backgroundColor: 'var(--color-bg)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div style={{ maxWidth: 1160, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: 'var(--color-primary)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: 'var(--space-2)',
              }}
            >
              Complete Platform Architecture
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2rem, 4vw, 2.75rem)',
                fontWeight: 800,
                color: 'var(--color-text-primary)',
                letterSpacing: 'var(--letter-spacing-tight)',
                margin: '0 auto var(--space-3)',
                maxWidth: 760,
              }}
            >
              Engineered specifically for brick-and-mortar storefronts
            </h2>
            <p
              style={{
                fontSize: 'var(--font-size-md)',
                color: 'var(--color-text-secondary)',
                maxWidth: 620,
                margin: '0 auto',
                lineHeight: 1.6,
              }}
            >
              Replace messy paper logs, fragmented punch cards, and expensive hardware with one cohesive digital ecosystem.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 'var(--space-6)',
            }}
          >
            {platformCapabilities.map((cap, idx) => (
              <div
                key={idx}
                className="interactive-card reveal-on-scroll"
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-card)',
                  border: '1px solid var(--color-border)',
                  padding: 'var(--space-6)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 'var(--space-3)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--color-primary-subtle)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {cap.icon}
                    </div>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: 'var(--color-primary)',
                        backgroundColor: 'var(--color-bg)',
                        padding: '3px 8px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--color-border)',
                      }}
                    >
                      {cap.badge}
                    </span>
                  </div>

                  <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-primary)', margin: '0 0 6px' }}>
                    {cap.title}
                  </h3>
                  <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.55, margin: 0 }}>
                    {cap.desc}
                  </p>
                </div>

                <div style={{ paddingTop: 'var(--space-4)', borderTop: '1px solid var(--color-border-subtle)' }}>
                  <button
                    onClick={() => onNavigate('features')}
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      color: 'var(--color-primary)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    <span>Learn more</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================================
          SECTION 4: INTERACTIVE RETENTION ROI CALCULATOR
          ====================================================================== */}
      <section
        style={{
          padding: 'var(--space-20) var(--space-4)',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div style={{ maxWidth: 1040, margin: '0 auto' }}>
          <div
            className="interactive-card reveal-on-scroll"
            style={{
              backgroundColor: '#0F172A',
              color: '#FFFFFF',
              borderRadius: 'var(--radius-xl)',
              padding: 'clamp(24px, 5vw, 48px)',
              boxShadow: 'var(--shadow-float)',
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#4F6BFF',
                  backgroundColor: 'rgba(79, 107, 255, 0.15)',
                  padding: '3px 10px',
                  borderRadius: 'var(--radius-full)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Retention Economics Calculator
              </span>
              <h2
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)',
                  fontWeight: 800,
                  color: '#FFFFFF',
                  letterSpacing: 'var(--letter-spacing-tight)',
                  margin: '10px 0 6px',
                }}
              >
                Calculate your repeat revenue boost
              </h2>
              <p style={{ color: '#94A3B8', fontSize: '14px', maxWidth: 540, margin: '0 auto' }}>
                Bain & Company research proves increasing customer retention by just 5% lifts overall store profitability by 25% to 95%.
              </p>
            </div>

            {/* Slider controls & Output grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 'var(--space-8)',
                alignItems: 'center',
              }}
            >
              {/* Sliders */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '13px', color: '#CBD5E1', fontWeight: 600 }}>Daily Walk-in Customers:</span>
                    <span style={{ fontSize: '16px', color: '#FFFFFF', fontWeight: 800 }}>{dailyCustomers} guests / day</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={500}
                    step={10}
                    value={dailyCustomers}
                    onChange={(e) => setDailyCustomers(parseInt(e.target.value, 10))}
                    style={{ width: '100%', cursor: 'pointer' }}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '13px', color: '#CBD5E1', fontWeight: 600 }}>Average Ticket Spend:</span>
                    <span style={{ fontSize: '16px', color: '#FFFFFF', fontWeight: 800 }}>₹{averageSpend} / order</span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={1200}
                    step={20}
                    value={averageSpend}
                    onChange={(e) => setAverageSpend(parseInt(e.target.value, 10))}
                    style={{ width: '100%', cursor: 'pointer' }}
                  />
                </div>
              </div>

              {/* Output Box */}
              <div
                style={{
                  backgroundColor: '#1E293B',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid #334155',
                  padding: 'var(--space-6)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '12px', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Projected Annual Repeat Customer Revenue Boost:
                </div>
                <div
                  style={{
                    fontSize: 'clamp(2rem, 4vw, 3rem)',
                    fontWeight: 800,
                    color: '#4F6BFF',
                    margin: '8px 0 4px',
                    fontFamily: 'var(--font-heading)',
                  }}
                >
                  +₹{estimatedAnnualBoost.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '12px', color: '#CBD5E1', marginBottom: '16px' }}>
                  ~₹{estimatedRetentionGainMonthly.toLocaleString('en-IN')} monthly incremental revenue
                </div>

                <Button
                  variant="primary"
                  size="md"
                  style={{ width: '100%' }}
                  onClick={() => onNavigate('pricing')}
                  rightIcon={<ArrowRight size={16} />}
                >
                  View Scaling Plans
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================================
          SECTION 5: INDUSTRY SOLUTIONS MATRIX
          ====================================================================== */}
      <section
        style={{
          padding: 'var(--space-20) var(--space-4)',
          backgroundColor: 'var(--color-bg)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div style={{ maxWidth: 1160, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: 'var(--color-primary)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: 'var(--space-2)',
              }}
            >
              Tailored Store Solutions
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2rem, 4vw, 2.75rem)',
                fontWeight: 800,
                color: 'var(--color-text-primary)',
                letterSpacing: 'var(--letter-spacing-tight)',
                margin: '0 auto var(--space-3)',
                maxWidth: 720,
              }}
            >
              Built for your specific store category
            </h2>
            <p
              style={{
                fontSize: 'var(--font-size-md)',
                color: 'var(--color-text-secondary)',
                maxWidth: 620,
                margin: '0 auto',
                lineHeight: 1.6,
              }}
            >
              Pre-built program templates customized for your store's transaction rhythm, customer habits, and average ticket size.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 'var(--space-6)',
            }}
          >
            {industrySolutions.map((ind, idx) => (
              <div
                key={idx}
                className="interactive-card reveal-on-scroll"
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-card)',
                  border: '1px solid var(--color-border)',
                  padding: 'var(--space-6)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px',
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--color-primary-subtle)',
                    color: 'var(--color-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {ind.icon}
                </div>
                <div>
                  <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-text-primary)', margin: '0 0 4px' }}>
                    {ind.name}
                  </h3>
                  <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                    {ind.text}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 'var(--space-10)' }}>
            <Button
              variant="outline"
              size="md"
              onClick={() => onNavigate('solutions')}
              rightIcon={<ArrowRight size={16} />}
            >
              Explore All Industry Solutions
            </Button>
          </div>
        </div>
      </section>

      {/* ======================================================================
          SECTION 6: FAQ ACCORDION
          ====================================================================== */}
      <section
        style={{
          padding: 'var(--space-20) var(--space-4)',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div style={{ maxWidth: 840, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-10)' }}>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: 'var(--color-primary)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: 'var(--space-2)',
                display: 'block',
              }}
            >
              Frequently Asked Questions
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2rem, 3.5vw, 2.5rem)',
                fontWeight: 800,
                color: 'var(--color-text-primary)',
                letterSpacing: 'var(--letter-spacing-tight)',
                margin: '0 0 8px',
              }}
            >
              Everything you need to know about Reployty
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  style={{
                    borderRadius: 'var(--radius-card)',
                    border: '1px solid',
                    borderColor: isOpen ? 'var(--color-primary)' : 'var(--color-border)',
                    backgroundColor: isOpen ? 'var(--color-bg)' : '#FFFFFF',
                    overflow: 'hidden',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    style={{
                      width: '100%',
                      padding: '18px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textAlign: 'left',
                      cursor: 'pointer',
                      border: 'none',
                      background: 'none',
                    }}
                  >
                    <span style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                      {faq.q}
                    </span>
                    {isOpen ? <ChevronUp size={18} color="var(--color-primary)" /> : <ChevronDown size={18} color="var(--color-text-muted)" />}
                  </button>

                  {isOpen && (
                    <div style={{ padding: '0 20px 20px', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ======================================================================
          SECTION 7: FINAL CONVERSION CTA
          ====================================================================== */}
      <section
        style={{
          padding: 'var(--space-20) var(--space-4)',
          backgroundColor: 'var(--color-bg)',
        }}
      >
        <div style={{ maxWidth: 960, margin: '0 auto', textAlign: 'center' }}>
          <div
            className="interactive-card reveal-on-scroll"
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--color-border)',
              padding: 'clamp(32px, 6vw, 64px)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-primary)',
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 'var(--space-4)',
                boxShadow: 'var(--shadow-primary-glow)',
              }}
            >
              <Award size={30} strokeWidth={2.5} />
            </div>

            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2rem, 4vw, 3rem)',
                fontWeight: 800,
                color: 'var(--color-text-primary)',
                letterSpacing: 'var(--letter-spacing-tight)',
                margin: '0 auto var(--space-3)',
                maxWidth: 680,
              }}
            >
              Start turning walk-ins into regulars today.
            </h2>

            <p
              style={{
                fontSize: 'var(--font-size-md)',
                color: 'var(--color-text-secondary)',
                maxWidth: 580,
                margin: '0 auto var(--space-8)',
                lineHeight: 1.6,
              }}
            >
              Apply for your business workspace in minutes. Set up custom digital loyalty cards and explore your customer retention analytics.
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 'var(--space-4)',
              }}
            >
              <Button
                variant="primary"
                size="lg"
                onClick={() => onNavigate('get-started')}
                rightIcon={<ArrowRight size={18} />}
                style={{ fontSize: '16px', padding: '0 32px' }}
              >
                Get Started with Reployty
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => onNavigate('demo')}
                style={{ fontSize: '16px', padding: '0 28px' }}
              >
                Explore Live Demo First
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
