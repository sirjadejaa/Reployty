import React, { useState, useEffect, useCallback } from 'react';
import {
  Nfc,
  Plus,
  Copy,
  Check,
  QrCode,
  UserCheck,
  AlertTriangle,
  HelpCircle,
  RefreshCw,
  Download,
  Printer,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SearchInput } from '../../components/ui/SearchInput';
import { Avatar } from '../../components/ui/Avatar';
import { useIsMobile } from '../../hooks/useIsMobile';
import { useTenant } from '../../context/TenantContext';
import { useToast } from '../../context/ToastContext';
import { NfcCardItem, NfcCardStatus, NfcCardPurpose } from '../../types/nfc';

export const BusinessNfcCardsView: React.FC = () => {
  const isMobile = useIsMobile();
  const { currentBusiness } = useTenant();
  const { addToast } = useToast();

  // State: Card List & Metrics
  const [cards, setCards] = useState<NfcCardItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [purposeFilter, setPurposeFilter] = useState<string>('ALL');

  // Customer List for Assignment Dropdowns
  const [customers, setCustomers] = useState<Array<{ id: string; name: string; phone: string; stampsBalance: number }>>([]);

  // Modals
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isRevokeModalOpen, setIsRevokeModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);

  // Selected Card for Actions
  const [selectedCard, setSelectedCard] = useState<NfcCardItem | null>(null);

  // Form States
  const [registerForm, setRewardForm] = useState({
    label: '',
    purpose: 'LOYALTY_MEMBER' as NfcCardPurpose,
    customerId: '',
    status: 'ACTIVE' as NfcCardStatus,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Assign Form
  const [assignCustomerId, setAssignCustomerId] = useState<string>('');
  const [isAssigning, setIsAssigning] = useState(false);

  // Revoke Form
  const [revokeReason, setRevokeReason] = useState('');
  const [isRevoking, setIsRevoking] = useState(false);

  // QR Modal State
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [isLoadingQr, setIsLoadingQr] = useState(false);

  // Copy Feedback Tracking
  const [copiedCardId, setCopiedCardId] = useState<string | null>(null);

  // Fetch Business Cards
  const fetchCards = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'ALL') params.append('status', statusFilter);
      if (purposeFilter !== 'ALL') params.append('purpose', purposeFilter);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());

      const res = await fetch(`/api/business/nfc-cards?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setCards(data.cards || []);
        setTotalCount(data.totalCount || 0);
      } else {
        const err = await res.json().catch(() => ({}));
        addToast({
          type: 'error',
          title: 'Error loading NFC cards',
          message: err.error || 'Failed to fetch business NFC cards',
        });
      }
    } catch (err: any) {
      console.error('Failed to load NFC cards:', err);
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, purposeFilter, searchQuery, addToast]);

  // Fetch Customers for assignment
  const fetchCustomers = useCallback(async (query: string = '') => {
    try {
      const url = query ? `/api/customers?search=${encodeURIComponent(query)}` : '/api/customers';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setCustomers(data || []);
      }
    } catch (err) {
      console.error('Failed to fetch customers for assignment', err);
    }
  }, []);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  useEffect(() => {
    if (isRegisterModalOpen || isAssignModalOpen) {
      fetchCustomers();
    }
  }, [isRegisterModalOpen, isAssignModalOpen, fetchCustomers]);

  // Copy URL with clipboard feedback
  const handleCopyUrl = async (card: NfcCardItem) => {
    try {
      await navigator.clipboard.writeText(card.tapUrl);
      setCopiedCardId(card.id);
      addToast({
        type: 'success',
        title: 'Tap URL Copied',
        message: `Copied destination URL for ${card.shortCode} to clipboard.`,
      });
      setTimeout(() => {
        setCopiedCardId(null);
      }, 2500);
    } catch {
      addToast({
        type: 'error',
        title: 'Clipboard error',
        message: 'Could not copy to clipboard. Please select and copy manually.',
      });
    }
  };

  // Open QR modal and fetch high-res data URL
  const handleOpenQrModal = async (card: NfcCardItem) => {
    setSelectedCard(card);
    setIsQrModalOpen(true);
    setIsLoadingQr(true);
    try {
      const res = await fetch(`/api/business/nfc-cards/${card.id}/qr`);
      if (res.ok) {
        const data = await res.json();
        setQrDataUrl(data.qrDataUrl);
      }
    } catch (err) {
      console.error('Failed to fetch QR fallback', err);
    } finally {
      setIsLoadingQr(false);
    }
  };

  // Handle Create Card
  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFormError(null);

    try {
      const res = await fetch('/api/business/nfc-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: registerForm.label.trim() || undefined,
          purpose: registerForm.purpose,
          customerId: registerForm.customerId || undefined,
          status: registerForm.status,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to register NFC card');
      }

      const created = await res.json();
      addToast({
        type: 'success',
        title: 'NFC Card Registered',
        message: `Registered card ${created.shortCode}. Program it with the generated URL.`,
      });
      setIsRegisterModalOpen(false);
      setRewardForm({
        label: '',
        purpose: 'LOYALTY_MEMBER',
        customerId: '',
        status: 'ACTIVE',
      });
      fetchCards();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save card');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Assign / Unassign
  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCard) return;
    setIsAssigning(true);

    try {
      const res = await fetch(`/api/business/nfc-cards/${selectedCard.id}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: assignCustomerId || null,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to update card assignment');
      }

      addToast({
        type: 'success',
        title: assignCustomerId ? 'Card Assigned' : 'Card Unassigned',
        message: `Card ${selectedCard.shortCode} assignment updated.`,
      });
      setIsAssignModalOpen(false);
      setSelectedCard(null);
      fetchCards();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Assignment Failed',
        message: err.message,
      });
    } finally {
      setIsAssigning(false);
    }
  };

  // Handle Revoke Card
  const handleRevokeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCard) return;
    setIsRevoking(true);

    try {
      const res = await fetch(`/api/business/nfc-cards/${selectedCard.id}/revoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: revokeReason.trim() || undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to revoke card');
      }

      addToast({
        type: 'info',
        title: 'Card Revoked',
        message: `Card ${selectedCard.shortCode} is now permanently revoked.`,
      });
      setIsRevokeModalOpen(false);
      setSelectedCard(null);
      setRevokeReason('');
      fetchCards();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Revocation Failed',
        message: err.message,
      });
    } finally {
      setIsRevoking(false);
    }
  };

  // Handle Quick Toggle Status (Active <-> Inactive)
  const handleToggleStatus = async (card: NfcCardItem) => {
    if (card.status === 'REVOKED') return;
    const nextStatus = card.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    try {
      const res = await fetch(`/api/business/nfc-cards/${card.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.ok) {
        addToast({
          type: 'success',
          title: `Card ${nextStatus === 'ACTIVE' ? 'Activated' : 'Deactivated'}`,
          message: `Card ${card.shortCode} status is now ${nextStatus}.`,
        });
        fetchCards();
      }
    } catch (err) {
      console.error('Failed to toggle card status', err);
    }
  };

  // Metrics Calculation
  const activeCount = cards.filter(c => c.status === 'ACTIVE').length;
  const assignedCount = cards.filter(c => Boolean(c.customerId)).length;
  const totalTaps = cards.reduce((sum, c) => sum + (c.tapCount || 0), 0);

  return (
    <div style={{ padding: isMobile ? 'var(--space-3)' : 'var(--space-6)', maxWidth: 1400, margin: '0 auto' }}>
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'flex-start' : 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-6)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary-subtle)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Nfc size={18} />
            </div>
            <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, margin: 0, color: 'var(--color-text-primary)' }}>
              NFC Cards & Physical Tags
            </h1>
          </div>
          <p style={{ margin: '4px 0 0', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
            Manage contactless physical loyalty cards and programmable NFC passes for {currentBusiness.name}.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-2)', width: isMobile ? '100%' : 'auto' }}>
          <Button
            variant="outline"
            onClick={() => setIsGuideModalOpen(true)}
            style={{ flex: isMobile ? 1 : 'initial', gap: 6 }}
          >
            <HelpCircle size={16} />
            <span>Setup Instructions</span>
          </Button>

          <Button
            variant="primary"
            onClick={() => {
              setRewardForm({
                label: '',
                purpose: 'LOYALTY_MEMBER',
                customerId: '',
                status: 'ACTIVE',
              });
              setFormError(null);
              setIsRegisterModalOpen(true);
            }}
            style={{ flex: isMobile ? 1 : 'initial', gap: 6 }}
          >
            <Plus size={16} />
            <span>Register Card</span>
          </Button>
        </div>
      </div>

      {/* Metric Stat Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-6)',
        }}
      >
        <Card style={{ padding: 'var(--space-4)' }}>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
            Total Registered
          </div>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginTop: 4, color: 'var(--color-text-primary)' }}>
            {totalCount}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: 2 }}>
            Across all statuses
          </div>
        </Card>

        <Card style={{ padding: 'var(--space-4)' }}>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
            Active Cards
          </div>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginTop: 4, color: 'var(--color-success-text)' }}>
            {activeCount}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: 2 }}>
            Ready for customer tap
          </div>
        </Card>

        <Card style={{ padding: 'var(--space-4)' }}>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
            Assigned Members
          </div>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginTop: 4, color: 'var(--color-primary)' }}>
            {assignedCount}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: 2 }}>
            Bound to VIP & customers
          </div>
        </Card>

        <Card style={{ padding: 'var(--space-4)' }}>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
            Total Card Taps
          </div>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginTop: 4, color: 'var(--color-text-primary)' }}>
            {totalTaps}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: 2 }}>
            Measured contactless visits
          </div>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card style={{ padding: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
        <div
          style={{
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            alignItems: isMobile ? 'stretch' : 'center',
            gap: 'var(--space-3)',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ flex: 1, minWidth: 240 }}>
            <SearchInput
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
              placeholder="Search by card code, label, or customer..."
            />
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <div style={{ minWidth: 140 }}>
              <Select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Statuses' },
                  { value: 'ACTIVE', label: 'Active' },
                  { value: 'INACTIVE', label: 'Inactive' },
                  { value: 'REVOKED', label: 'Revoked' },
                ]}
              />
            </div>

            <div style={{ minWidth: 170 }}>
              <Select
                value={purposeFilter}
                onChange={e => setPurposeFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Purposes' },
                  { value: 'LOYALTY_MEMBER', label: 'Loyalty Pass' },
                  { value: 'STORE_LANDING', label: 'Store Landing' },
                  { value: 'CUSTOMER_REVIEW', label: 'Customer Review' },
                ]}
              />
            </div>

            <Button variant="ghost" onClick={fetchCards} title="Refresh cards list">
              <RefreshCw size={16} />
            </Button>
          </div>
        </div>
      </Card>

      {/* Cards Table or List */}
      <Card style={{ overflow: 'hidden', padding: 0 }}>
        {isLoading ? (
          <div style={{ padding: 'var(--space-12)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginBottom: 'var(--space-2)' }}>
              <RefreshCw size={24} />
            </div>
            <div>Loading business NFC cards...</div>
          </div>
        ) : cards.length === 0 ? (
          <div style={{ padding: 'var(--space-12)', textAlign: 'center' }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                backgroundColor: 'var(--color-surface-muted)',
                color: 'var(--color-text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto var(--space-3)',
              }}
            >
              <Nfc size={24} />
            </div>
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600, color: 'var(--color-text-primary)' }}>
              No NFC Cards Found
            </h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', maxWidth: 420, margin: '6px auto var(--space-4)' }}>
              {searchQuery || statusFilter !== 'ALL' || purposeFilter !== 'ALL'
                ? 'No cards match your filter criteria. Try clearing filters.'
                : 'Register your first physical contactless card or tag to give members a seamless tap-to-open experience.'}
            </p>
            <Button
              variant="primary"
              onClick={() => setIsRegisterModalOpen(true)}
              style={{ gap: 6 }}
            >
              <Plus size={16} />
              <span>Register First NFC Card</span>
            </Button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-subtle)' }}>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    Card Code & Label
                  </th>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    Purpose
                  </th>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    Assigned Customer
                  </th>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    Status
                  </th>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    Activity
                  </th>
                  <th style={{ textAlign: 'right', padding: '12px 16px', fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {cards.map(card => {
                  const isCopied = copiedCardId === card.id;
                  const isRevoked = card.status === 'REVOKED';

                  return (
                    <tr
                      key={card.id}
                      style={{
                        borderBottom: '1px solid var(--color-border)',
                        opacity: isRevoked ? 0.65 : 1,
                        backgroundColor: isRevoked ? 'var(--color-surface-subtle)' : 'transparent',
                      }}
                    >
                      {/* Code & Label */}
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                          <span
                            style={{
                              fontFamily: 'monospace',
                              fontWeight: 700,
                              fontSize: '13px',
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-sm)',
                              backgroundColor: 'var(--color-surface-muted)',
                              color: 'var(--color-text-primary)',
                              border: '1px solid var(--color-border)',
                            }}
                          >
                            {card.shortCode}
                          </span>
                          {card.label && (
                            <span style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)' }}>
                              {card.label}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: 2, fontFamily: 'monospace' }}>
                          Token: {card.cardToken.slice(0, 16)}...
                        </div>
                      </td>

                      {/* Purpose */}
                      <td style={{ padding: '12px 16px' }}>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 600,
                            padding: '3px 8px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor:
                              card.purpose === 'LOYALTY_MEMBER'
                                ? 'var(--color-primary-subtle)'
                                : card.purpose === 'CUSTOMER_REVIEW'
                                ? 'var(--color-warning-subtle)'
                                : 'var(--color-surface-muted)',
                            color:
                              card.purpose === 'LOYALTY_MEMBER'
                                ? 'var(--color-primary)'
                                : card.purpose === 'CUSTOMER_REVIEW'
                                ? 'var(--color-warning-text)'
                                : 'var(--color-text-secondary)',
                          }}
                        >
                          {card.purpose === 'LOYALTY_MEMBER'
                            ? 'Member Pass'
                            : card.purpose === 'CUSTOMER_REVIEW'
                            ? 'Review Landing'
                            : 'Store Landing'}
                        </span>
                      </td>

                      {/* Assigned Customer */}
                      <td style={{ padding: '12px 16px' }}>
                        {card.customer ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                            <Avatar name={card.customer.name} size="sm" />
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)' }}>
                                {card.customer.name}
                              </div>
                              <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                                {card.customer.phone} · {card.customer.stampsBalance} stamps
                              </div>
                            </div>
                          </div>
                        ) : (
                          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                            Unassigned
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td style={{ padding: '12px 16px' }}>
                        <StatusBadge
                          status={
                            card.status === 'ACTIVE'
                              ? 'active'
                              : card.status === 'REVOKED'
                              ? 'failed'
                              : 'inactive'
                          }
                          label={card.status}
                        />
                        {card.revokedReason && (
                          <div style={{ fontSize: '10px', color: 'var(--color-danger-text)', marginTop: 2 }}>
                            {card.revokedReason}
                          </div>
                        )}
                      </td>

                      {/* Activity */}
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                          {card.tapCount} {card.tapCount === 1 ? 'tap' : 'taps'}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                          {card.lastTappedAt
                            ? `Last: ${new Date(card.lastTappedAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`
                            : 'Never tapped'}
                        </div>
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopyUrl(card)}
                            title="Copy NFC Tap URL for programming"
                            style={{ padding: '6px 8px' }}
                          >
                            {isCopied ? <Check size={14} color="var(--color-success-text)" /> : <Copy size={14} />}
                            <span style={{ marginLeft: 4, fontSize: '12px' }}>{isCopied ? 'Copied' : 'Copy URL'}</span>
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenQrModal(card)}
                            title="Printable QR Code fallback"
                            style={{ padding: '6px 8px' }}
                          >
                            <QrCode size={14} />
                          </Button>

                          {!isRevoked && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedCard(card);
                                  setAssignCustomerId(card.customerId || '');
                                  setIsAssignModalOpen(true);
                                }}
                                title="Assign or reassign member"
                                style={{ padding: '6px 8px' }}
                              >
                                {card.customerId ? <UserCheck size={14} /> : <Plus size={14} />}
                                <span style={{ marginLeft: 4, fontSize: '12px' }}>
                                  {card.customerId ? 'Reassign' : 'Assign'}
                                </span>
                              </Button>

                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleToggleStatus(card)}
                                title={card.status === 'ACTIVE' ? 'Deactivate Card' : 'Activate Card'}
                                style={{
                                  padding: '6px 8px',
                                  color: card.status === 'ACTIVE' ? 'var(--color-warning-text)' : 'var(--color-success-text)',
                                }}
                              >
                                {card.status === 'ACTIVE' ? 'Pause' : 'Enable'}
                              </Button>

                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedCard(card);
                                  setRevokeReason('');
                                  setIsRevokeModalOpen(true);
                                }}
                                title="Revoke lost card"
                                style={{ padding: '6px 8px', color: 'var(--color-danger-text)' }}
                              >
                                Revoke
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* MODAL 1: REGISTER NFC CARD */}
      <Modal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        title="Register New NFC Card"
      >
        <form onSubmit={handleCreateCard}>
          {formError && (
            <div
              style={{
                padding: 'var(--space-3)',
                backgroundColor: 'var(--color-danger-subtle)',
                color: 'var(--color-danger-text)',
                borderRadius: 'var(--radius-sm)',
                marginBottom: 'var(--space-3)',
                fontSize: 'var(--font-size-sm)',
              }}
            >
              {formError}
            </div>
          )}

          <div style={{ marginBottom: 'var(--space-3)' }}>
            <label style={{ display: 'block', fontSize: 'var(--font-size-xs)', fontWeight: 600, marginBottom: 4 }}>
              Card Label (Optional)
            </label>
            <Input
              value={registerForm.label}
              onChange={e => setRewardForm(prev => ({ ...prev, label: e.target.value }))}
              placeholder="e.g. VIP Gold Pass #01, Counter Table Stand"
            />
          </div>

          <div style={{ marginBottom: 'var(--space-3)' }}>
            <label style={{ display: 'block', fontSize: 'var(--font-size-xs)', fontWeight: 600, marginBottom: 4 }}>
              Card Destination & Purpose
            </label>
            <Select
              value={registerForm.purpose}
              onChange={e => setRewardForm(prev => ({ ...prev, purpose: e.target.value as NfcCardPurpose }))}
              options={[
                { value: 'LOYALTY_MEMBER', label: 'Customer Loyalty Pass (Stamp/Points Card)' },
                { value: 'CUSTOMER_REVIEW', label: 'Customer Review & Feedback Flow' },
                { value: 'STORE_LANDING', label: 'Public Store Landing & Join Page' },
              ]}
            />
          </div>

          {registerForm.purpose === 'LOYALTY_MEMBER' && (
            <div style={{ marginBottom: 'var(--space-3)' }}>
              <label style={{ display: 'block', fontSize: 'var(--font-size-xs)', fontWeight: 600, marginBottom: 4 }}>
                Initial Customer Assignment (Optional)
              </label>
              <Select
                value={registerForm.customerId}
                onChange={e => setRewardForm(prev => ({ ...prev, customerId: e.target.value }))}
                options={[
                  { value: '', label: 'Leave Unassigned (Can be bound later)' },
                  ...customers.map(c => ({
                    value: c.id,
                    label: `${c.name} (${c.phone}) - ${c.stampsBalance} stamps`,
                  })),
                ]}
              />
              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'block', marginTop: 4 }}>
                Unassigned cards can be handed to new customers to enroll on their first tap.
              </span>
            </div>
          )}

          <div style={{ marginBottom: 'var(--space-4)' }}>
            <label style={{ display: 'block', fontSize: 'var(--font-size-xs)', fontWeight: 600, marginBottom: 4 }}>
              Initial Status
            </label>
            <Select
              value={registerForm.status}
              onChange={e => setRewardForm(prev => ({ ...prev, status: e.target.value as NfcCardStatus }))}
              options={[
                { value: 'ACTIVE', label: 'Active (Ready for programming and tap)' },
                { value: 'INACTIVE', label: 'Inactive (Disabled until activated)' },
              ]}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button variant="outline" type="button" onClick={() => setIsRegisterModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={isSaving}>
              {isSaving ? 'Registering...' : 'Register NFC Card'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: ASSIGN / REASSIGN CUSTOMER */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => {
          setIsAssignModalOpen(false);
          setSelectedCard(null);
        }}
        title={`Assign Card: ${selectedCard?.shortCode}`}
      >
        <form onSubmit={handleAssignSubmit}>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-4)' }}>
            Select an authorized customer for this business to bind this physical card to their loyalty account.
          </p>

          <div style={{ marginBottom: 'var(--space-4)' }}>
            <label style={{ display: 'block', fontSize: 'var(--font-size-xs)', fontWeight: 600, marginBottom: 4 }}>
              Select Customer
            </label>
            <Select
              value={assignCustomerId}
              onChange={e => setAssignCustomerId(e.target.value)}
              options={[
                { value: '', label: '— Unassign Card (Clear Member Binding) —' },
                ...customers.map(c => ({
                  value: c.id,
                  label: `${c.name} (${c.phone}) - ${c.stampsBalance} stamps`,
                })),
              ]}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                setIsAssignModalOpen(false);
                setSelectedCard(null);
              }}
            >
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={isAssigning}>
              {isAssigning ? 'Updating...' : assignCustomerId ? 'Assign Customer' : 'Unassign Card'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: REVOKE CARD */}
      <Modal
        isOpen={isRevokeModalOpen}
        onClose={() => {
          setIsRevokeModalOpen(false);
          setSelectedCard(null);
        }}
        title={`Revoke Card: ${selectedCard?.shortCode}`}
      >
        <form onSubmit={handleRevokeSubmit}>
          <div
            style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--color-danger-subtle)',
              border: '1px solid var(--color-danger-border)',
              borderRadius: 'var(--radius-sm)',
              marginBottom: 'var(--space-4)',
              display: 'flex',
              gap: 'var(--space-2)',
            }}
          >
            <AlertTriangle size={20} color="var(--color-danger-text)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-danger-text)' }}>
              <strong>Permanent Action:</strong> Revoking this card immediately disables the unique tap URL. Any physical card with this token will stop functioning. This action cannot be undone.
            </div>
          </div>

          <div style={{ marginBottom: 'var(--space-4)' }}>
            <label style={{ display: 'block', fontSize: 'var(--font-size-xs)', fontWeight: 600, marginBottom: 4 }}>
              Reason for Revocation (Optional)
            </label>
            <Input
              value={revokeReason}
              onChange={e => setRevokeReason(e.target.value)}
              placeholder="e.g. Card lost by customer, physically damaged, or compromised"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                setIsRevokeModalOpen(false);
                setSelectedCard(null);
              }}
            >
              Cancel
            </Button>
            <Button variant="danger" type="submit" disabled={isRevoking}>
              {isRevoking ? 'Revoking...' : 'Permanently Revoke Card'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 4: PRINTABLE QR CODE FALLBACK */}
      <Modal
        isOpen={isQrModalOpen}
        onClose={() => {
          setIsQrModalOpen(false);
          setSelectedCard(null);
          setQrDataUrl(null);
        }}
        title={`Printable Fallback: ${selectedCard?.shortCode}`}
      >
        <div style={{ textAlign: 'center', padding: 'var(--space-2) 0' }}>
          {isLoadingQr || !qrDataUrl ? (
            <div style={{ padding: 'var(--space-8)', color: 'var(--color-text-muted)' }}>
              <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
              <div style={{ marginTop: 8 }}>Generating printable QR...</div>
            </div>
          ) : (
            <>
              <div
                style={{
                  display: 'inline-block',
                  padding: 'var(--space-3)',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <img
                  src={qrDataUrl}
                  alt={`QR fallback for ${selectedCard?.shortCode}`}
                  style={{ width: 220, height: 220, display: 'block' }}
                />
              </div>

              <div style={{ marginTop: 'var(--space-3)' }}>
                <div style={{ fontWeight: 700, fontSize: 'var(--font-size-md)', color: 'var(--color-text-primary)' }}>
                  {selectedCard?.shortCode} {selectedCard?.label ? `— ${selectedCard.label}` : ''}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', wordBreak: 'break-all', marginTop: 4 }}>
                  {selectedCard?.tapUrl}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
                <Button
                  variant="outline"
                  onClick={() => {
                    const win = window.open('', '_blank');
                    if (win) {
                      win.document.write(`
                        <html>
                          <head><title>${selectedCard?.shortCode} QR Code</title></head>
                          <body style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100vh; font-family:sans-serif;">
                            <h2>${currentBusiness.name}</h2>
                            <img src="${qrDataUrl}" width="300" height="300" />
                            <h3>${selectedCard?.shortCode}</h3>
                            <p style="font-size:12px; color:#666;">${selectedCard?.tapUrl}</p>
                            <script>window.print();</script>
                          </body>
                        </html>
                      `);
                      win.document.close();
                    }
                  }}
                  style={{ gap: 6 }}
                >
                  <Printer size={16} />
                  <span>Print Card Pass</span>
                </Button>

                <a
                  href={qrDataUrl}
                  download={`${currentBusiness.slug}-${selectedCard?.shortCode}-qr.png`}
                  className="btn btn-primary"
                  style={{ textDecoration: 'none', gap: 6 }}
                >
                  <Download size={16} />
                  <span>Download PNG</span>
                </a>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* MODAL 5: PHYSICAL NFC PROGRAMMING INSTRUCTIONS */}
      <Modal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
        title="Physical NFC Card Setup Instructions"
      >
        <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
          <div
            style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--color-primary-subtle)',
              border: '1px solid var(--color-primary-border)',
              borderRadius: 'var(--radius-sm)',
              marginBottom: 'var(--space-4)',
              color: 'var(--color-text-primary)',
            }}
          >
            <strong>Hardware Setup:</strong> Reployty works with standard programmable NFC tags and cards (NTAG213, NTAG215, or NTAG216). Blank tags must be programmed with their unique Reployty tap URL before customers can tap them.
          </div>

          <h4 style={{ fontWeight: 600, color: 'var(--color-text-primary)', margin: 'var(--space-3) 0 4px' }}>
            Recommended Hardware
          </h4>
          <ul style={{ paddingLeft: 20, margin: '0 0 var(--space-4)' }}>
            <li><strong>NTAG213:</strong> 144 bytes user memory. Perfect for Reployty URLs (lowest cost).</li>
            <li><strong>NTAG215:</strong> 504 bytes user memory. Widely available plastic card format.</li>
            <li><strong>NTAG216:</strong> 888 bytes user memory. High capacity.</li>
          </ul>

          <h4 style={{ fontWeight: 600, color: 'var(--color-text-primary)', margin: 'var(--space-3) 0 4px' }}>
            Programming Steps (Using Smartphone App)
          </h4>
          <ol style={{ paddingLeft: 20, margin: '0 0 var(--space-4)' }}>
            <li>Download a free NFC writing app, such as <strong>NFC Tools</strong> (available on Apple App Store and Google Play).</li>
            <li>In Reployty, click <strong>Copy URL</strong> on the desired registered card record.</li>
            <li>In the NFC Tools app:
              <ul style={{ paddingLeft: 16, marginTop: 4 }}>
                <li>Tap <strong>Write</strong></li>
                <li>Tap <strong>Add a record</strong></li>
                <li>Select <strong>URL / URI</strong></li>
                <li>Paste the copied Reployty tap URL (e.g., <code>https://.../nfc/rep_nfc_...</code>)</li>
                <li>Tap <strong>OK</strong></li>
              </ul>
            </li>
            <li>Tap <strong>Write / [bytes]</strong> and hold the physical blank NFC card against the top back of your smartphone until a checkmark appears.</li>
            <li>Label the physical card with its matching short reference code (e.g. <code>NFC-XXXXXX</code>).</li>
          </ol>

          <div
            style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--color-surface-subtle)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '12px',
              border: '1px solid var(--color-border)',
            }}
          >
            <strong>Note on tag locking:</strong> Leave the card writable while testing. Once deployed in high-traffic commercial environments, you may choose to make the tag read-only via the writer app to prevent accidental overwrites.
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-4)' }}>
            <Button variant="primary" onClick={() => setIsGuideModalOpen(false)}>
              Got it
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
