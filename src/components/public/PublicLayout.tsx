import React, { useEffect } from 'react';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';

export interface PublicLayoutProps {
  currentRoute: string;
  onNavigate: (route: string) => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({
  currentRoute,
  onNavigate,
  title,
  description,
  children,
}) => {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | Reployty - Turn Customers into Regulars`
      : 'Reployty - Turn Customers into Regulars | Customer Loyalty & Retention Platform';
    document.title = fullTitle;

    if (description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', description);
      }
    }
  }, [title, description]);

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--color-bg)',
        color: 'var(--color-text-primary)',
        width: '100%',
        overflowX: 'hidden',
      }}
    >
      <PublicHeader currentRoute={currentRoute} onNavigate={onNavigate} />
      <main
        key={currentRoute}
        className="public-page-transition"
        style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
      >
        {children}
      </main>
      <PublicFooter onNavigate={onNavigate} />
    </div>
  );
};
