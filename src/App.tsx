import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TenantProvider } from './context/TenantContext';
import { ToastProvider } from './context/ToastContext';
import { AppShell } from './components/layout/AppShell';
import { DashboardView } from './views/DashboardView';
import { DesignSystemView } from './views/DesignSystemView';
import { CustomerPreviewView } from './views/CustomerPreviewView';
import { PlaceholderView } from './views/PlaceholderView';
import { LoginView } from './views/LoginView';
import { ForgotPasswordView } from './views/ForgotPasswordView';
import { AdminRoute } from './types/loyalty';
import { SuperAdminRoute } from './types/admin';
import { AdminAppShell } from './components/admin/AdminAppShell';
import { AdminOverviewView } from './views/admin/AdminOverviewView';
import { AdminBusinessesView } from './views/admin/AdminBusinessesView';
import { AdminBusinessDetailView } from './views/admin/AdminBusinessDetailView';
import { AdminUsersView } from './views/admin/AdminUsersView';
import { AdminStaffView } from './views/admin/AdminStaffView';
import { AdminRolesView } from './views/admin/AdminRolesView';
import { AdminAuditLogsView } from './views/admin/AdminAuditLogsView';
import { AdminAnalyticsView } from './views/admin/AdminAnalyticsView';
import { OnboardingView } from './views/OnboardingView';
import { BusinessProfileView } from './views/settings/BusinessProfileView';
import { BranchesView } from './views/settings/BranchesView';
import { StaffManagementView } from './views/settings/StaffManagementView';
import { BrandingView } from './views/settings/BrandingView';
import { BusinessSettingsView } from './views/settings/BusinessSettingsView';
import { BusinessMessagingView } from './views/settings/BusinessMessagingView';
import { CustomerPwaView } from './views/customer/CustomerPwaView';
import { BusinessLoyaltyView } from './views/business/BusinessLoyaltyView';
import { BusinessRewardsView } from './views/business/BusinessRewardsView';
import { BusinessCustomersView } from './views/business/BusinessCustomersView';
import { BusinessCatalogView } from './views/business/BusinessCatalogView';
import { BusinessOffersView } from './views/business/BusinessOffersView';
import { BusinessReviewsView } from './views/business/BusinessReviewsView';
import { BusinessAnalyticsView } from './views/business/BusinessAnalyticsView';
import { BusinessBillingView } from './views/business/BusinessBillingView';
import { BusinessCampaignsView } from './views/business/BusinessCampaignsView';
import { BusinessAutomationsView } from './views/business/BusinessAutomationsView';
import { BusinessNfcCardsView } from './views/business/BusinessNfcCardsView';
import { AdminPlansView } from './views/admin/AdminPlansView';
import { AdminBillingView } from './views/admin/AdminBillingView';
import { GetStartedView } from './views/public/GetStartedView';
import { SetupPasswordView } from './views/public/SetupPasswordView';
import { AdminApplicationsView } from './views/admin/AdminApplicationsView';
import { ApplicationTrackingView } from './views/business/ApplicationTrackingView';
import { PublicLayout } from './components/public/PublicLayout';
import { HomeView } from './views/public/HomeView';
import { FeaturesView } from './views/public/FeaturesView';
import { HowItWorksView } from './views/public/HowItWorksView';
import { SolutionsView } from './views/public/SolutionsView';
import { DemoView } from './views/public/DemoView';
import { PricingView } from './views/public/PricingView';
import { AboutView } from './views/public/AboutView';
import { ContactView } from './views/public/ContactView';
import { Button } from './components/ui/Button';
import { Award, Shield, AlertTriangle } from 'lucide-react';
import { parsePassFromUrlOrPayload } from './utils/qrPassParser';

export type AppRoute = AdminRoute | SuperAdminRoute;

export type PublicPage =
  | 'home'
  | 'features'
  | 'how-it-works'
  | 'solutions'
  | 'demo'
  | 'pricing'
  | 'about'
  | 'contact';

export const AppContent: React.FC = () => {
  const { user, currentBusiness, memberships, switchBusiness, isAuthenticated, isLoading } = useAuth();
  const [currentRoute, setCurrentRoute] = useState<AppRoute>('dashboard');
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);
  const [authView, setAuthView] = useState<'login' | 'forgot-password'>('login');
  const [publicView, setPublicView] = useState<'none' | 'get-started' | 'setup-password' | 'application-status'>('none');
  const [trackingParams, setTrackingParams] = useState<{ ref?: string; email?: string }>({});

  const [publicPage, setPublicPage] = useState<PublicPage>('home');
  const [isPublicWebsite, setIsPublicWebsite] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const rawHash = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
    const pathname = window.location.pathname.replace(/^\//, '').split('?')[0].toLowerCase();
    const clean = rawHash || pathname;
    if (
      clean === 'login' ||
      clean === 'forgot-password' ||
      clean === 'get-started' ||
      clean === 'setup-password' ||
      clean === 'application-status' ||
      clean === 'track-application'
    ) {
      return false;
    }
    const validTenantRoutes = [
      'dashboard', 'customers', 'business-customers', 'loyalty', 'terminal',
      'rewards', 'offers', 'menu', 'reviews', 'campaigns', 'automations',
      'analytics', 'staff', 'settings', 'onboarding', 'settings-business',
      'settings-branches', 'branches', 'settings-staff', 'settings-branding',
      'settings-messaging', 'nfc-cards', 'design-system', 'customer-preview'
    ];
    const validSuperAdminRoutes = [
      'admin-overview', 'admin-applications', 'admin-businesses',
      'admin-business-detail', 'admin-users', 'admin-staff', 'admin-roles',
      'admin-audit-logs', 'admin-analytics', 'admin-plans', 'admin-billing'
    ];
    if (validTenantRoutes.includes(clean) || validSuperAdminRoutes.includes(clean)) {
      return false;
    }
    return true;
  });

  // Helper to determine customer route from either hash or pathname (e.g. from QR scans)
  const resolveCustomerRoute = useCallback(() => {
    if (typeof window === 'undefined') {
      return { isCustomer: false, qrToken: '', tab: 'home' as const };
    }

    const rawHash = window.location.hash.replace(/^#\/?/, '');
    const pathname = window.location.pathname.replace(/^\//, '');
    const search = window.location.search;

    // Prefer hash if present, fallback to pathname
    const routeString = rawHash || pathname;
    const [routePart, queryFromRoute] = routeString.split('?');

    const params = new URLSearchParams(queryFromRoute || search);
    let token = params.get('qr') || params.get('nfc') || '';
    let tab: 'home' | 'loyalty' | 'rewards' | 'activity' | 'profile' | 'landing' | 'review' = 'home';

    const isCustomer =
      routePart !== 'nfc-cards' &&
      (routePart.startsWith('join') ||
        routePart === 'customer' ||
        routePart.startsWith('customer/') ||
        routePart.startsWith('customer?') ||
        routePart.startsWith('customer-review') ||
        routePart.startsWith('nfc/'));

    if (isCustomer) {
      if (routePart.startsWith('nfc/')) {
        const extracted = routePart.replace('nfc/', '').split('?')[0];
        if (extracted) token = extracted;
      } else if (routePart.startsWith('join/')) {
        const extracted = routePart.replace('join/', '').split('?')[0];
        if (extracted) token = extracted;
        tab = 'landing';
      } else if (routePart === 'join' || routePart.startsWith('join?')) {
        tab = 'landing';
      } else if (routePart.startsWith('customer-review/')) {
        const extracted = routePart.replace('customer-review/', '').split('?')[0];
        if (extracted) token = extracted;
        tab = 'review';
      } else if (routePart.startsWith('customer/review/')) {
        const extracted = routePart.replace('customer/review/', '').split('?')[0];
        if (extracted) token = extracted;
        tab = 'review';
      } else if (
        routePart === 'customer-review' ||
        routePart.startsWith('customer-review?') ||
        routePart === 'customer/review' ||
        routePart.startsWith('customer/review?')
      ) {
        tab = 'review';
      } else if (routePart === 'customer/loyalty') {
        tab = 'loyalty';
      } else if (routePart === 'customer/rewards') {
        tab = 'rewards';
      } else if (routePart === 'customer/activity') {
        tab = 'activity';
      } else if (routePart === 'customer/profile') {
        tab = 'profile';
      } else if (routePart === 'customer' || routePart.startsWith('customer?')) {
        tab = 'landing';
      }

      if (token) {
        try {
          sessionStorage.setItem('reployty_active_qr', token);
        } catch {
          // Ignore storage issues
        }
      } else {
        try {
          token = sessionStorage.getItem('reployty_active_qr') || '';
        } catch {
          // Ignore
        }
      }

      return { isCustomer: true, qrToken: token, tab };
    }

    return { isCustomer: false, qrToken: '', tab: 'home' as const };
  }, []);

  const [customerRoute, setCustomerRoute] = useState<{
    isCustomer: boolean;
    qrToken: string;
    tab: 'home' | 'loyalty' | 'rewards' | 'activity' | 'profile' | 'landing' | 'review';
  }>(() => resolveCustomerRoute());

  // Synchronize with URL hash & pathname if present
  useEffect(() => {
    const handleHashChange = () => {
      const custState = resolveCustomerRoute();
      if (custState.isCustomer) {
        setPublicView('none');
        setIsPublicWebsite(false);
        setCustomerRoute(custState);
        return;
      } else {
        setCustomerRoute(prev => (prev.isCustomer ? { ...prev, isCustomer: false } : prev));
      }

      const rawHash = window.location.hash.replace(/^#\/?/, '');
      const pathname = window.location.pathname.replace(/^\//, '');
      const [routePart, queryPart] = (rawHash || pathname).split('?');
      const cleanRoute = (routePart || '').trim().toLowerCase();

      // 1. Check Homepage & Root Route FIRST - ALWAYS Public unconditionally
      if (cleanRoute === '' || cleanRoute === '/' || cleanRoute === 'home') {
        setPublicPage('home');
        setIsPublicWebsite(true);
        setPublicView('none');
        return;
      }

      // 2. Check Public Website Main Routes
      if (['features', 'how-it-works', 'solutions', 'demo', 'pricing', 'about', 'contact'].includes(cleanRoute)) {
        setPublicPage(cleanRoute as PublicPage);
        setIsPublicWebsite(true);
        setPublicView('none');
        return;
      }

      // 3. Check Public Client Onboarding, Tracking & Invitation routes
      if (cleanRoute === 'get-started' || rawHash.startsWith('get-started?')) {
        setIsPublicWebsite(false);
        setPublicView('get-started');
        return;
      } else if (cleanRoute === 'setup-password' || rawHash.startsWith('setup-password')) {
        setIsPublicWebsite(false);
        setPublicView('setup-password');
        return;
      } else if (
        cleanRoute === 'application-status' ||
        rawHash.startsWith('application-status?') ||
        cleanRoute === 'track-application' ||
        rawHash.startsWith('track-application?')
      ) {
        const queryParams = new URLSearchParams(queryPart || (typeof window !== 'undefined' ? window.location.search : ''));
        setTrackingParams({
          ref: queryParams.get('ref') || queryParams.get('app') || '',
          email: queryParams.get('email') || '',
        });
        setIsPublicWebsite(false);
        setPublicView('application-status');
        return;
      }

      // 4. Check Business Login / Auth Routes
      if (cleanRoute === 'login') {
        setIsPublicWebsite(false);
        setPublicView('none');
        setAuthView('login');
        return;
      } else if (cleanRoute === 'forgot-password') {
        setIsPublicWebsite(false);
        setPublicView('none');
        setAuthView('forgot-password');
        return;
      }

      const validTenantRoutes: AdminRoute[] = [
        'dashboard',
        'customers',
        'business-customers',
        'loyalty',
        'terminal',
        'rewards',
        'offers',
        'menu',
        'reviews',
        'campaigns',
        'automations',
        'analytics',
        'staff',
        'settings',
        'onboarding',
        'settings-business',
        'settings-branches',
        'branches',
        'settings-staff',
        'settings-branding',
        'settings-messaging',
        'nfc-cards',
        'design-system',
        'customer-preview',
      ];

      const validSuperAdminRoutes: SuperAdminRoute[] = [
        'admin-overview',
        'admin-applications',
        'admin-businesses',
        'admin-business-detail',
        'admin-users',
        'admin-staff',
        'admin-roles',
        'admin-audit-logs',
        'admin-analytics',
        'admin-plans',
        'admin-billing',
      ];

      // Extract ID query param if present
      if (queryPart) {
        const searchParams = new URLSearchParams(queryPart);
        const id = searchParams.get('id');
        if (id) {
          setSelectedBusinessId(id);
        }
      }

      // 5. Check Protected Business Admin & Super Admin Routes
      if (
        validTenantRoutes.includes(cleanRoute as AdminRoute) ||
        validSuperAdminRoutes.includes(cleanRoute as SuperAdminRoute)
      ) {
        setPublicView('none');
        setIsPublicWebsite(false);
        setCurrentRoute(cleanRoute as AppRoute);
        return;
      }

      // 6. Unknown / Unspecified Route Fallback: Default to Public Homepage
      setPublicPage('home');
      setIsPublicWebsite(true);
      setPublicView('none');
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, [resolveCustomerRoute, isAuthenticated]);

  // Direct Super Admin routing: Automatically route Super Admin to admin-overview when specifically loading dashboard
  const hasAutoNavigatedSuperAdminRef = useRef(false);
  useEffect(() => {
    if (!isLoading && isAuthenticated && user?.isSuperAdmin && !hasAutoNavigatedSuperAdminRef.current) {
      hasAutoNavigatedSuperAdminRef.current = true;
      const rawHash = window.location.hash.replace(/^#\/?/, '').split('?')[0];
      if (rawHash === 'dashboard') {
        setCurrentRoute('admin-overview');
        window.location.hash = 'admin-overview';
      }
    } else if (!isAuthenticated) {
      hasAutoNavigatedSuperAdminRef.current = false;
    }
  }, [isLoading, isAuthenticated, user?.isSuperAdmin]);

  // QR-driven Authorized Business Navigation State
  const [qrTenantState, setQrTenantState] = useState<{
    status: 'idle' | 'switching' | 'denied';
    targetBusinessId?: string;
    targetBusinessName?: string;
    errorMessage?: string;
  }>({ status: 'idle' });

  const handledQrRef = useRef<string | null>(null);

  // Monitor QR scans from mobile camera or deep links
  useEffect(() => {
    if (isLoading || !isAuthenticated || !currentBusiness) return;

    const checkQrTenant = async () => {
      const hash = typeof window !== 'undefined' ? window.location.hash : '';
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const fullUrlTarget = hash || search;
      if (!fullUrlTarget) return;

      const parsed = parsePassFromUrlOrPayload(fullUrlTarget);
      if (!parsed.isValidPass || !parsed.issuedBusinessId) return;

      // Only act if the pass was issued by a different business than the active one
      if (parsed.issuedBusinessId !== currentBusiness.id) {
        const checkKey = `${parsed.issuedBusinessId}:${currentBusiness.id}`;
        if (handledQrRef.current === checkKey && qrTenantState.status !== 'idle') return;
        handledQrRef.current = checkKey;

        const isAuthorized = memberships.some(
          m => m.businessId === parsed.issuedBusinessId && m.status === 'ACTIVE'
        ) || Boolean(user?.isSuperAdmin);

        if (isAuthorized) {
          const mem = memberships.find(m => m.businessId === parsed.issuedBusinessId);
          setQrTenantState({
            status: 'switching',
            targetBusinessId: parsed.issuedBusinessId,
            targetBusinessName: mem?.businessName || 'authorized business',
          });

          // Perform verified server-side tenant switch
          const switchResult = await switchBusiness(parsed.issuedBusinessId);
          if (switchResult.success) {
            setQrTenantState({ status: 'idle' });
            setCurrentRoute('terminal');
          } else {
            setQrTenantState({
              status: 'denied',
              targetBusinessId: parsed.issuedBusinessId,
              errorMessage: switchResult.error || 'Failed to switch to the authorized business workspace.',
            });
          }
        } else {
          // User is NOT authorized for the issuing business: reject and explain
          let targetName = '';
          try {
            const res = await fetch(`/api/auth/business-info/${parsed.issuedBusinessId}`);
            if (res.ok) {
              const data = await res.json();
              targetName = data.name;
            }
          } catch {}

          setQrTenantState({
            status: 'denied',
            targetBusinessId: parsed.issuedBusinessId,
            targetBusinessName: targetName || 'another business',
          });
        }
      }
    };

    checkQrTenant();
    window.addEventListener('hashchange', checkQrTenant);
    return () => window.removeEventListener('hashchange', checkQrTenant);
  }, [isLoading, isAuthenticated, currentBusiness?.id, memberships, user?.isSuperAdmin, switchBusiness, qrTenantState.status]);

  const handleRouteChange = useCallback((route: AppRoute, params?: { id?: string }) => {
    setIsPublicWebsite(false);
    setPublicView('none');
    if (params?.id) {
      setSelectedBusinessId(params.id);
      window.location.hash = `${route}?id=${params.id}`;
    } else {
      window.location.hash = route;
    }
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigatePublic = useCallback((route: string) => {
    const cleanRoute = route.replace(/^\/?#?\/?/, '').split('?')[0].toLowerCase();
    if (cleanRoute === 'home' || cleanRoute === '') {
      if (typeof window !== 'undefined') {
        if (window.location.pathname !== '/' && window.location.pathname !== '') {
          try {
            window.history.pushState(null, '', '/');
          } catch {
            // ignore
          }
        }
        if (window.location.hash) {
          window.location.hash = '';
        }
      }
      setPublicPage('home');
      setIsPublicWebsite(true);
      setPublicView('none');
    } else if (cleanRoute === 'login') {
      window.location.hash = 'login';
      setAuthView('login');
      setIsPublicWebsite(false);
      setPublicView('none');
    } else if (cleanRoute === 'get-started') {
      window.location.hash = 'get-started';
      setIsPublicWebsite(false);
      setPublicView('get-started');
    } else if (cleanRoute === 'application-status' || cleanRoute === 'track-application') {
      window.location.hash = 'application-status';
      setIsPublicWebsite(false);
      setPublicView('application-status');
    } else if (['features', 'how-it-works', 'solutions', 'demo', 'pricing', 'about', 'contact'].includes(cleanRoute)) {
      window.location.hash = cleanRoute;
      setPublicPage(cleanRoute as PublicPage);
      setIsPublicWebsite(true);
      setPublicView('none');
    } else if (cleanRoute === 'dashboard' || cleanRoute === 'admin-overview') {
      setIsPublicWebsite(false);
      setPublicView('none');
      handleRouteChange(cleanRoute as AppRoute);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [handleRouteChange]);

  // 1. Session Loading Splash Screen
  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--color-bg-canvas)',
          gap: 'var(--space-4)',
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 'var(--radius-xl)',
            backgroundColor: 'var(--color-primary)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-primary-glow)',
            animation: 'pulse 1.8s infinite',
          }}
        >
          <Award size={26} strokeWidth={2.5} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 600, fontSize: 'var(--font-size-md)', color: 'var(--color-text-primary)' }}>
            Reployty
          </div>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
            Verifying secure session...
          </div>
        </div>
      </div>
    );
  }

  // 2. Customer PWA Experience (Isolated from business staff authentication)
  if (customerRoute.isCustomer) {
    return (
      <CustomerPwaView
        initialQrToken={customerRoute.qrToken}
        initialTab={customerRoute.tab}
      />
    );
  }

  // 3. Public Client Onboarding & Owner Setup Pages (Unauthenticated)
  if (publicView === 'get-started') {
    return (
      <GetStartedView
        onNavigateHome={() => navigatePublic('home')}
        onNavigateLogin={() => {
          window.location.hash = 'login';
          setPublicView('none');
          setAuthView('login');
          setIsPublicWebsite(false);
        }}
      />
    );
  }

  if (publicView === 'setup-password') {
    return (
      <SetupPasswordView
        onComplete={() => {
          window.location.hash = 'onboarding';
          setPublicView('none');
        }}
      />
    );
  }

  if (publicView === 'application-status') {
    return (
      <ApplicationTrackingView
        initialRef={trackingParams.ref}
        initialEmail={trackingParams.email}
        onNavigateLogin={() => {
          window.location.hash = 'login';
          setPublicView('none');
          setAuthView('login');
          setIsPublicWebsite(false);
        }}
        onNavigateDashboard={() => {
          window.location.hash = 'dashboard';
          setPublicView('none');
          setIsPublicWebsite(false);
          handleRouteChange('dashboard');
        }}
      />
    );
  }

  // 4. Public Marketing Website Pages (Home, Features, How It Works, Solutions, Demo, Pricing, About, Contact)
  if (isPublicWebsite) {
    let pageContent = <HomeView onNavigate={navigatePublic} />;
    let pageTitle = 'Turn Customers into Regulars';
    let pageDesc = 'Reployty - Digital Customer Loyalty, Rewards & Retention Platform for Local Businesses.';

    if (publicPage === 'features') {
      pageContent = <FeaturesView onNavigate={navigatePublic} />;
      pageTitle = 'Platform Features & Capabilities';
      pageDesc = 'Explore Reployty’s digital loyalty passes, cashier terminals, customer CRM, and AI reviews.';
    } else if (publicPage === 'how-it-works') {
      pageContent = <HowItWorksView onNavigate={navigatePublic} />;
      pageTitle = 'How It Works';
      pageDesc = 'The complete journey: from business workspace setup to everyday cashier stamp redemptions.';
    } else if (publicPage === 'solutions') {
      pageContent = <SolutionsView onNavigate={navigatePublic} />;
      pageTitle = 'Industry Solutions';
      pageDesc = 'Tailored customer retention solutions for cafés, restaurants, salons, bakeries, gyms, and retail.';
    } else if (publicPage === 'demo') {
      pageContent = <DemoView onNavigate={navigatePublic} />;
      pageTitle = 'Interactive Product Demo';
      pageDesc = 'Test digital loyalty cards, cashier terminals, customer CRM, and AI reviews in a safe simulated playground.';
    } else if (publicPage === 'pricing') {
      pageContent = <PricingView onNavigate={navigatePublic} />;
      pageTitle = 'Transparent Pricing Plans';
      pageDesc = 'Simple plans for growing stores. Compare Free Starter, Starter Regulars, Growth Retention, and Enterprise Scale.';
    } else if (publicPage === 'about') {
      pageContent = <AboutView onNavigate={navigatePublic} />;
      pageTitle = 'About Reployty';
      pageDesc = 'Why Reployty exists and our product philosophy of helping brick-and-mortar stores turn customers into regulars.';
    } else if (publicPage === 'contact') {
      pageContent = <ContactView onNavigate={navigatePublic} />;
      pageTitle = 'Contact Us';
      pageDesc = 'Get in touch with the Reployty team for sales inquiries, custom NFC setups, and multi-branch support.';
    }

    return (
      <PublicLayout
        currentRoute={publicPage}
        onNavigate={navigatePublic}
        title={pageTitle}
        description={pageDesc}
      >
        {pageContent}
      </PublicLayout>
    );
  }

  // 5. Business Staff Unauthenticated Gate
  if (!isAuthenticated) {
    if (authView === 'forgot-password') {
      return (
        <ForgotPasswordView
          onBackToLogin={() => setAuthView('login')}
        />
      );
    }
    return (
      <LoginView
        onNavigateForgotPassword={() => setAuthView('forgot-password')}
        onNavigateHome={() => navigatePublic('home')}
        onNavigateGetStarted={() => navigatePublic('get-started')}
      />
    );
  }

  // 4B. QR-driven Tenant Switching Screen
  if (qrTenantState.status === 'switching') {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--color-bg-canvas)',
          padding: 'var(--space-4)',
        }}
      >
        <div
          style={{
            maxWidth: 440,
            width: '100%',
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #E2E8F0',
            padding: '36px 32px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              backgroundColor: '#EEF2FF',
              color: '#4F6BFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <Award size={24} strokeWidth={2.2} />
          </div>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 700,
              color: '#0F172A',
              marginBottom: '8px',
              letterSpacing: '-0.02em',
            }}
          >
            Switching Workspace
          </h2>
          <p
            style={{
              fontSize: '14px',
              color: '#64748B',
              marginBottom: '20px',
              lineHeight: 1.5,
            }}
          >
            Opening {qrTenantState.targetBusinessName || 'issuing business'} staff terminal...
          </p>
          <div
            style={{
              display: 'inline-block',
              width: 24,
              height: 24,
              border: '3px solid #E2E8F0',
              borderTopColor: '#4F6BFF',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
            }}
          />
        </div>
      </div>
    );
  }

  // 4C. QR-driven Tenant Access Denied Screen
  if (qrTenantState.status === 'denied') {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--color-bg-canvas)',
          padding: 'var(--space-4)',
        }}
      >
        <div
          style={{
            maxWidth: 440,
            width: '100%',
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #FEE2E2',
            padding: '36px 32px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              backgroundColor: '#FEF2F2',
              color: '#EF4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <Shield size={24} strokeWidth={2.2} />
          </div>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 700,
              color: '#991B1B',
              marginBottom: '8px',
              letterSpacing: '-0.02em',
            }}
          >
            Access Denied
          </h2>
          <p
            style={{
              fontSize: '14px',
              color: '#7F1D1D',
              marginBottom: '24px',
              lineHeight: 1.5,
            }}
          >
            This member pass was issued by{' '}
            <strong>{qrTenantState.targetBusinessName || 'another business'}</strong>. Your account does not have staff permissions to access this business workspace.
          </p>
          <Button
            variant="primary"
            style={{ width: '100%', height: 42 }}
            onClick={() => {
              setQrTenantState({ status: 'idle' });
              handledQrRef.current = null;
              window.location.hash = 'dashboard';
            }}
          >
            Return to {currentBusiness?.name || 'your workspace'}
          </Button>
        </div>
      </div>
    );
  }

  // 3. Super Admin Route Gate & Rendering
  const isSuperAdminRoute = (currentRoute as string).startsWith('admin-');

  if (isSuperAdminRoute) {
    // Non-SuperAdmin trying to access super admin routes
    if (!user?.isSuperAdmin) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--color-bg-canvas)',
            padding: 'var(--space-6)',
          }}
        >
          <div
            style={{
              maxWidth: 440,
              width: '100%',
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '36px 32px',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                backgroundColor: '#EEF2FF',
                color: '#4F6BFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}
            >
              <Shield size={24} strokeWidth={2.2} />
            </div>
            <h2
              style={{
                fontSize: '20px',
                fontWeight: 700,
                color: '#0F172A',
                marginBottom: '8px',
                letterSpacing: '-0.02em',
              }}
            >
              Access restricted
            </h2>
            <p
              style={{
                fontSize: '14px',
                color: '#64748B',
                marginBottom: '24px',
                lineHeight: 1.5,
              }}
            >
              This area is available to Reployty platform administrators.
            </p>
            <Button
              variant="primary"
              style={{ width: '100%', height: 42 }}
              onClick={() => handleRouteChange('dashboard')}
            >
              Return to your workspace
            </Button>
          </div>
        </div>
      );
    }

    // Authenticated Super Admin Views
    const renderSuperAdminView = () => {
      switch (currentRoute) {
        case 'admin-overview':
          return <AdminOverviewView onNavigate={handleRouteChange as any} />;
        case 'admin-applications':
          return <AdminApplicationsView onNavigate={handleRouteChange as any} />;
        case 'admin-businesses':
          return <AdminBusinessesView onNavigate={handleRouteChange as any} />;
        case 'admin-business-detail':
          if (!selectedBusinessId) {
            return (
              <div style={{ padding: 'var(--space-6)', textAlign: 'center' }}>
                <AlertTriangle size={36} color="var(--color-warning)" style={{ marginBottom: 'var(--space-3)' }} />
                <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 600 }}>No Business Selected</h3>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-4)' }}>
                  Please select a business from the business management directory.
                </p>
                <Button variant="primary" onClick={() => handleRouteChange('admin-businesses')}>
                  Go to Business Directory
                </Button>
              </div>
            );
          }
          return (
            <AdminBusinessDetailView
              businessId={selectedBusinessId}
              onNavigate={handleRouteChange as any}
            />
          );
        case 'admin-users':
          return <AdminUsersView onNavigate={handleRouteChange as any} />;
        case 'admin-staff':
          return <AdminStaffView onNavigate={handleRouteChange as any} />;
        case 'admin-roles':
          return <AdminRolesView onNavigate={handleRouteChange as any} />;
        case 'admin-audit-logs':
          return <AdminAuditLogsView onNavigate={handleRouteChange as any} />;
        case 'admin-analytics':
          return <AdminAnalyticsView onNavigate={handleRouteChange as any} />;
        case 'admin-plans':
          return <AdminPlansView />;
        case 'admin-billing':
          return <AdminBillingView />;
        default:
          return <AdminOverviewView onNavigate={handleRouteChange as any} />;
      }
    };

    return (
      <AdminAppShell
        currentRoute={currentRoute as SuperAdminRoute}
        onRouteChange={(route) => handleRouteChange(route)}
        onExitToBusiness={() => handleRouteChange('dashboard')}
      >
        {renderSuperAdminView()}
      </AdminAppShell>
    );
  }

  // 4. Authenticated Business Tenant App Views
  const renderTenantView = () => {
    switch (currentRoute) {
      case 'dashboard':
        return <DashboardView onNavigate={handleRouteChange as any} />;
      case 'customers':
      case 'business-customers':
        return <BusinessCustomersView onNavigate={handleRouteChange as any} />;
      case 'onboarding':
        return <OnboardingView onNavigate={handleRouteChange as any} />;
      case 'settings':
        return <BusinessSettingsView onNavigate={handleRouteChange as any} />;
      case 'settings-business':
        return <BusinessProfileView onNavigate={handleRouteChange as any} />;
      case 'settings-branches':
      case 'branches':
        return <BranchesView onNavigate={handleRouteChange as any} />;
      case 'settings-staff':
      case 'staff':
        return <StaffManagementView onNavigate={handleRouteChange as any} />;
      case 'settings-branding':
        return <BrandingView onNavigate={handleRouteChange as any} />;
      case 'settings-messaging':
        return <BusinessMessagingView onNavigate={handleRouteChange as any} />;
      case 'billing':
        return <BusinessBillingView onNavigate={handleRouteChange as any} />;
      case 'loyalty':
      case 'terminal':
        return <BusinessLoyaltyView />;
      case 'rewards':
        return <BusinessRewardsView />;
      case 'offers':
        return <BusinessOffersView onNavigate={handleRouteChange as any} />;
      case 'menu':
        return <BusinessCatalogView onNavigate={handleRouteChange as any} />;
      case 'reviews':
        return <BusinessReviewsView />;
      case 'campaigns':
        return <BusinessCampaignsView onNavigate={handleRouteChange as any} />;
      case 'automations':
        return <BusinessAutomationsView onNavigate={handleRouteChange as any} />;
      case 'nfc-cards':
        return <BusinessNfcCardsView />;
      case 'analytics':
        return <BusinessAnalyticsView onNavigate={handleRouteChange as any} />;
      case 'design-system':
        return <DesignSystemView />;
      case 'customer-preview':
        return <CustomerPreviewView />;
      default:
        return (
          <PlaceholderView
            route={currentRoute as AdminRoute}
            onNavigateHome={() => handleRouteChange('dashboard')}
          />
        );
    }
  };

  return (
    <AppShell currentRoute={currentRoute as AdminRoute} onRouteChange={handleRouteChange as any}>
      {renderTenantView()}
    </AppShell>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <TenantProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </TenantProvider>
    </AuthProvider>
  );
};

export default App;
