import React, { useState, useEffect } from 'react';
import { Award, Menu, X, ArrowRight, Sparkles, LogIn, LayoutDashboard } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';

export interface PublicHeaderProps {
  currentRoute: string;
  onNavigate: (route: string) => void;
}

export const PublicHeader: React.FC<PublicHeaderProps> = ({ currentRoute, onNavigate }) => {
  const { isAuthenticated, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Home', route: 'home' },
    { label: 'Features', route: 'features' },
    { label: 'Solutions', route: 'solutions' },
    { label: 'How It Works', route: 'how-it-works' },
    { label: 'Pricing', route: 'pricing' },
  ];

  const handleNavClick = (route: string) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  const isCurrentActive = (itemRoute: string) => {
    if (itemRoute === 'home') {
      return currentRoute === 'home' || currentRoute === '' || currentRoute === '/';
    }
    return currentRoute === itemRoute;
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        width: '100%',
        backgroundColor: scrolled ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.98)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        borderBottom: '1px solid var(--color-border)',
        transition: 'background-color 0.2s ease, box-shadow 0.2s ease',
        boxShadow: scrolled ? '0 4px 12px rgba(15, 23, 42, 0.05)' : 'none',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 var(--space-4)',
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-4)',
        }}
      >
        {/* Left: Reployty Brand Wordmark */}
        <button
          onClick={() => handleNavClick('home')}
          aria-label="Reployty Home"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
            textDecoration: 'none',
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-primary)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(79, 107, 255, 0.35)',
            }}
          >
            <Award size={22} strokeWidth={2.5} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <span
              style={{
                fontSize: 'var(--font-size-xl)',
                fontWeight: 700,
                color: 'var(--color-text-primary)',
                letterSpacing: '-0.025em',
                lineHeight: 1.1,
                display: 'block',
              }}
            >
              Reployty
            </span>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 500,
                color: 'var(--color-text-muted)',
                letterSpacing: '0.02em',
                textTransform: 'uppercase',
                display: 'block',
              }}
            >
              Turn customers into regulars
            </span>
          </div>
        </button>

        {/* Center: Desktop Navigation Links */}
        <nav
          className="desktop-nav-links"
          aria-label="Main Navigation"
          style={{
            display: 'none',
            alignItems: 'center',
            gap: 'var(--space-1)',
          }}
        >
          {navItems.map((item) => {
            const active = isCurrentActive(item.route);
            return (
              <button
                key={item.route}
                onClick={() => handleNavClick(item.route)}
                style={{
                  position: 'relative',
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-md)',
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'var(--font-size-base)',
                  fontWeight: active ? 700 : 500,
                  color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  backgroundColor: active ? 'var(--color-primary-subtle)' : 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all var(--duration-fast) var(--ease-standard)',
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.color = 'var(--color-text-primary)';
                    e.currentTarget.style.backgroundColor = 'rgba(79, 107, 255, 0.05)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.color = 'var(--color-text-secondary)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Desktop Action Buttons */}
        <div
          className="desktop-nav-actions"
          style={{
            display: 'none',
            alignItems: 'center',
            gap: 'var(--space-3)',
          }}
        >
          {/* Explore Demo CTA */}
          <button
            onClick={() => handleNavClick('demo')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: isCurrentActive('demo') ? 'var(--color-primary)' : 'var(--color-primary-subtle)',
              color: isCurrentActive('demo') ? '#FFFFFF' : 'var(--color-primary)',
              fontSize: 'var(--font-size-sm)',
              fontWeight: 700,
              border: '1px solid rgba(79, 107, 255, 0.28)',
              cursor: 'pointer',
              boxShadow: isCurrentActive('demo') ? 'var(--shadow-primary-glow)' : 'none',
              transition: 'all var(--duration-fast) var(--ease-spring)',
            }}
          >
            <Sparkles size={14} />
            Explore Demo
          </button>

          {/* Authenticated Workspace link OR Login */}
          {isAuthenticated ? (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<LayoutDashboard size={15} />}
              onClick={() => onNavigate(user?.isSuperAdmin ? 'admin-overview' : 'dashboard')}
            >
              Workspace
            </Button>
          ) : (
            <button
              onClick={() => handleNavClick('login')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'transparent',
                color: 'var(--color-text-secondary)',
                fontSize: 'var(--font-size-base)',
                fontWeight: 500,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <LogIn size={15} />
              Login
            </button>
          )}

          {/* Get Started CTA */}
          <Button
            variant="primary"
            size="sm"
            onClick={() => handleNavClick('get-started')}
            rightIcon={<ArrowRight size={14} />}
          >
            Get Started
          </Button>
        </div>

        {/* Mobile: Hamburger Menu Button */}
        <button
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
          aria-expanded={mobileMenuOpen}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-text-primary)',
            cursor: 'pointer',
          }}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Navigation Drawer / Dropdown */}
      {mobileMenuOpen && (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderTop: '1px solid var(--color-border)',
            padding: 'var(--space-4)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-3)',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
            {navItems.map((item) => {
              const active = isCurrentActive(item.route);
              return (
                <button
                  key={item.route}
                  onClick={() => handleNavClick(item.route)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    fontSize: 'var(--font-size-md)',
                    fontWeight: active ? 600 : 500,
                    color: active ? 'var(--color-primary)' : 'var(--color-text-primary)',
                    backgroundColor: active ? 'var(--color-primary-subtle)' : 'transparent',
                    border: 'none',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  {item.label}
                  {active && <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--color-primary)' }} />}
                </button>
              );
            })}
          </div>

          <div
            style={{
              paddingTop: 'var(--space-3)',
              borderTop: '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-2)',
            }}
          >
            <button
              onClick={() => handleNavClick('demo')}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary-subtle)',
                color: 'var(--color-primary)',
                fontWeight: 600,
                fontSize: 'var(--font-size-base)',
                border: '1px solid rgba(79, 107, 255, 0.3)',
                cursor: 'pointer',
              }}
            >
              <Sparkles size={16} />
              Explore Live Demo
            </button>

            {isAuthenticated ? (
              <Button
                variant="outline"
                size="lg"
                style={{ width: '100%' }}
                onClick={() => onNavigate(user?.isSuperAdmin ? 'admin-overview' : 'dashboard')}
              >
                Go to Workspace
              </Button>
            ) : (
              <Button
                variant="outline"
                size="lg"
                style={{ width: '100%' }}
                onClick={() => handleNavClick('login')}
              >
                Business Login
              </Button>
            )}

            <Button
              variant="primary"
              size="lg"
              style={{ width: '100%' }}
              onClick={() => handleNavClick('get-started')}
              rightIcon={<ArrowRight size={16} />}
            >
              Get Started with Reployty
            </Button>
          </div>
        </div>
      )}

      {/* Responsive Breakpoint CSS */}
      <style>{`
        @media (min-width: 820px) {
          .desktop-nav-links {
            display: flex !important;
          }
          .desktop-nav-actions {
            display: flex !important;
          }
          .mobile-menu-toggle {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
};
