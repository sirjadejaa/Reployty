import React, { useState } from 'react';
import {
  Award,
  Sparkles,
  Gift,
  Users,
  Star,
  Building2,
  ArrowRight,
  RotateCcw,
  LogOut,
  Smartphone,
  QrCode,
  Check,
  TrendingUp,
  Coffee,
  Plus,
  CheckCircle,
  MapPin,
  AlertCircle,
  Sliders,
  DollarSign,
  ChevronRight,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { SearchInput } from '../../components/ui/SearchInput';
import { Input } from '../../components/ui/Input';

export interface DemoViewProps {
  onNavigate: (route: string) => void;
}

// ---------------------------------------------------------------------------
// DATA CONTRACTS & INTERFACES
// ---------------------------------------------------------------------------

export interface DemoCustomer {
  id: string;
  name: string;
  phone: string;
  stamps: number;
  maxStamps: number;
  points: number;
  totalVisits: number;
  totalSpend: string;
  tag: 'VIP Regular' | 'Consistent Regular' | 'New Member' | 'At-Risk';
  lastVisit: string;
  notes: string;
  history: Array<{ id: string; date: string; action: string; amount?: string }>;
}

export interface DemoReward {
  id: string;
  title: string;
  stampsRequired: number;
  pointsRequired: number;
  status: 'LOCKED' | 'READY' | 'REDEEMED';
  description: string;
  terms: string;
  pin: string;
  expiryDays: number;
}

export interface DemoReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  aiDraft: string | null;
  status: 'PENDING' | 'DRAFTED';
  customerCohort: string;
  visitCount: number;
}

export interface DemoBranch {
  id: string;
  name: string;
  address: string;
  staffCount: number;
  monthlyVisits: number;
  hours: string;
  terminals: number;
}

export interface DemoStaff {
  id: string;
  name: string;
  email: string;
  role: 'Store Manager' | 'Head Barista' | 'Cashier' | 'Owner / Admin';
  branchId: string;
  branchName: string;
  shift: string;
}

export interface DemoActivityEvent {
  id: string;
  time: string;
  customerName: string;
  action: string;
  branchName: string;
  type: 'STAMP' | 'REWARD' | 'JOIN' | 'REVIEW';
}

// ---------------------------------------------------------------------------
// INITIAL SAMPLE DATA — DEMO CAFÉ (ISOLATED PLAYGROUND)
// ---------------------------------------------------------------------------

const INITIAL_CUSTOMERS: DemoCustomer[] = [
  {
    id: 'cust-1',
    name: 'Liam Gallagher',
    phone: '+1 (555) 234-5678',
    stamps: 7,
    maxStamps: 10,
    points: 420,
    totalVisits: 24,
    totalSpend: '₹9,450',
    tag: 'VIP Regular',
    lastVisit: 'Today at 08:42 AM',
    notes: 'Prefers oat milk flat white, no extra sugar. Visits every Tuesday and Thursday morning.',
    history: [
      { id: 'h-1', date: 'Today at 08:42 AM', action: 'Earned Stamp #7 (Order: Oat Flat White)', amount: '₹220' },
      { id: 'h-2', date: '3 days ago', action: 'Earned Stamp #6 (Order: Double Espresso + Croissant)', amount: '₹340' },
      { id: 'h-3', date: '1 week ago', action: 'Redeemed Free Artisan Beverage voucher', amount: '₹0 (Reward)' },
      { id: 'h-4', date: '2 weeks ago', action: 'Earned Stamp #5', amount: '₹220' },
    ],
  },
  {
    id: 'cust-2',
    name: 'Elena Rostova',
    phone: '+1 (555) 876-5432',
    stamps: 9,
    maxStamps: 10,
    points: 680,
    totalVisits: 31,
    totalSpend: '₹14,200',
    tag: 'VIP Regular',
    lastVisit: 'Yesterday at 04:15 PM',
    notes: 'Brings office colleagues for Friday afternoon pastry meetings. Loves cold brew & matcha.',
    history: [
      { id: 'h-5', date: 'Yesterday at 04:15 PM', action: 'Earned Stamp #9 (Order: Nitro Cold Brew x 2)', amount: '₹560' },
      { id: 'h-6', date: '4 days ago', action: 'Earned Stamp #8 (Order: Matcha Latte)', amount: '₹260' },
      { id: 'h-7', date: 'Oct 22', action: 'Earned Stamp #7 (Order: Cold Brew + Lemon Tart)', amount: '₹380' },
    ],
  },
  {
    id: 'cust-3',
    name: 'Marcus Vance',
    phone: '+1 (555) 432-1098',
    stamps: 2,
    maxStamps: 10,
    points: 90,
    totalVisits: 2,
    totalSpend: '₹840',
    tag: 'New Member',
    lastVisit: '3 days ago',
    notes: 'Joined via counter QR stand. Commutes to tech hub down the street.',
    history: [
      { id: 'h-8', date: '3 days ago', action: 'Earned Stamp #2 (Order: Americano)', amount: '₹180' },
      { id: 'h-9', date: '5 days ago', action: 'Scanned Counter QR & Joined (Earned 1 Welcome Stamp)', amount: '₹0 (Welcome)' },
    ],
  },
  {
    id: 'cust-4',
    name: 'Chloe Baker',
    phone: '+1 (555) 321-9876',
    stamps: 4,
    maxStamps: 10,
    points: 180,
    totalVisits: 9,
    totalSpend: '₹3,600',
    tag: 'At-Risk',
    lastVisit: '38 days ago',
    notes: 'Previously came 3x/week. Automated 30-day win-back notification sent last Monday.',
    history: [
      { id: 'h-10', date: '38 days ago', action: 'Earned Stamp #4 (Order: Cinnamon Roll + Iced Latte)', amount: '₹320' },
      { id: 'h-11', date: '45 days ago', action: 'Earned Stamp #3 (Order: Iced Latte)', amount: '₹210' },
    ],
  },
];

const INITIAL_REWARDS: DemoReward[] = [
  {
    id: 'rew-1',
    title: 'Free Artisan Beverage',
    stampsRequired: 5,
    pointsRequired: 250,
    status: 'READY',
    description: 'Any signature handcrafted coffee, matcha latte, cold brew, or organic loose-leaf tea up to 16oz.',
    terms: 'Valid at all Demo Café branches. Single-use voucher. Excludes retail coffee beans.',
    pin: '4829',
    expiryDays: 30,
  },
  {
    id: 'rew-2',
    title: 'Fresh Bakery Treat',
    stampsRequired: 8,
    pointsRequired: 400,
    status: 'READY',
    description: 'Choice of warm almond croissant, fresh cinnamon roll, blueberry muffin, or pain au chocolat.',
    terms: 'Valid for in-store pickup until 5:00 PM daily. Subject to daily bakery stock.',
    pin: '7391',
    expiryDays: 30,
  },
  {
    id: 'rew-3',
    title: 'VIP 25% Off Store Merch',
    stampsRequired: 10,
    pointsRequired: 600,
    status: 'LOCKED',
    description: '25% discount on custom ceramic mugs, branded tumblers, and 250g whole-bean single origin bags.',
    terms: 'Requires completing full 10-stamp card milestone. One redemption per member cycle.',
    pin: '9104',
    expiryDays: 60,
  },
  {
    id: 'rew-4',
    title: 'Welcome Free Mini Cookie',
    stampsRequired: 0,
    pointsRequired: 0,
    status: 'REDEEMED',
    description: 'Complimentary dark chocolate sea salt mini cookie on your first QR join.',
    terms: 'Auto-granted upon QR registration. Single redemption per new customer phone number.',
    pin: '1029',
    expiryDays: 14,
  },
];

const INITIAL_REVIEWS: DemoReview[] = [
  {
    id: 'rev-1',
    author: 'Elena Rostova',
    rating: 5,
    date: '2 hours ago',
    comment: 'The digital stamp card makes morning coffee so easy! Love the friendly baristas and the nitro cold brew is honestly the best in the downtown district.',
    aiDraft: null,
    status: 'PENDING',
    customerCohort: 'VIP Regular (31 visits)',
    visitCount: 31,
  },
  {
    id: 'rev-2',
    author: 'David Chen',
    rating: 5,
    date: 'Yesterday',
    comment: 'Redeemed my free 10th coffee yesterday at the counter in 2 seconds. No clunky app to install from the App Store, just scanned my digital pass on my phone.',
    aiDraft: 'Thank you so much, David! We are thrilled you enjoyed reaching your milestone 10th coffee. We love having you as a regular and look forward to brewing your next cup!',
    status: 'DRAFTED',
    customerCohort: 'Consistent Regular (18 visits)',
    visitCount: 18,
  },
  {
    id: 'rev-3',
    author: 'Sarah Jenkins-M.',
    rating: 4,
    date: '3 days ago',
    comment: 'Great pour-over coffee and lovely cozy seating. Was slightly crowded at 9 AM, but the counter QR pass kept the payment line moving fast.',
    aiDraft: null,
    status: 'PENDING',
    customerCohort: 'Regular (8 visits)',
    visitCount: 8,
  },
];

const INITIAL_BRANCHES: DemoBranch[] = [
  {
    id: 'branch-1',
    name: 'Downtown Flagship (Main)',
    address: '452 Market Street, Suite 100, Downtown',
    staffCount: 4,
    monthlyVisits: 284,
    hours: 'Mon-Sun: 07:00 AM - 08:00 PM',
    terminals: 2,
  },
  {
    id: 'branch-2',
    name: 'Westside Kiosk & Counter',
    address: '880 West Boulevard, Kiosk B-4, Westside',
    staffCount: 2,
    monthlyVisits: 144,
    hours: 'Mon-Fri: 06:30 AM - 05:00 PM',
    terminals: 1,
  },
  {
    id: 'branch-3',
    name: 'Uptown Roastery & Café',
    address: '120 North Avenue, Uptown Arts District',
    staffCount: 3,
    monthlyVisits: 198,
    hours: 'Tue-Sun: 08:00 AM - 09:00 PM',
    terminals: 2,
  },
];

const INITIAL_STAFF: DemoStaff[] = [
  {
    id: 'staff-1',
    name: 'Sarah Jenkins',
    email: 'sarah@democafe.example.com',
    role: 'Owner / Admin',
    branchId: 'branch-1',
    branchName: 'Downtown Flagship (Main)',
    shift: 'Morning & All Shifts',
  },
  {
    id: 'staff-2',
    name: 'Marcus Vance',
    email: 'marcus.mgr@democafe.example.com',
    role: 'Store Manager',
    branchId: 'branch-1',
    branchName: 'Downtown Flagship (Main)',
    shift: '07:00 AM - 03:30 PM',
  },
  {
    id: 'staff-3',
    name: 'Carlos Mendez',
    email: 'carlos.barista@democafe.example.com',
    role: 'Head Barista',
    branchId: 'branch-1',
    branchName: 'Downtown Flagship (Main)',
    shift: '06:30 AM - 02:30 PM',
  },
  {
    id: 'staff-4',
    name: 'Maya Patel',
    email: 'maya.cashier@democafe.example.com',
    role: 'Cashier',
    branchId: 'branch-2',
    branchName: 'Westside Kiosk & Counter',
    shift: '08:00 AM - 04:00 PM',
  },
];

const INITIAL_ACTIVITY: DemoActivityEvent[] = [
  {
    id: 'act-1',
    time: '12 mins ago',
    customerName: 'Liam Gallagher',
    action: 'Earned Stamp #7 at Terminal #1 (Oat Flat White)',
    branchName: 'Downtown Flagship (Main)',
    type: 'STAMP',
  },
  {
    id: 'act-2',
    time: '45 mins ago',
    customerName: 'Elena Rostova',
    action: 'Unlocked Milestone Reward: Free Bakery Treat',
    branchName: 'Downtown Flagship (Main)',
    type: 'REWARD',
  },
  {
    id: 'act-3',
    time: '2 hours ago',
    customerName: 'Marcus Vance',
    action: 'Joined via Counter QR Stand (Table #2)',
    branchName: 'Downtown Flagship (Main)',
    type: 'JOIN',
  },
  {
    id: 'act-4',
    time: '3 hours ago',
    customerName: 'David Chen',
    action: 'Burned Single-Use Voucher for Free 10th Coffee',
    branchName: 'Westside Kiosk & Counter',
    type: 'REWARD',
  },
];

// ---------------------------------------------------------------------------
// MAIN DEMO VIEW COMPONENT
// ---------------------------------------------------------------------------

export const DemoView: React.FC<DemoViewProps> = ({ onNavigate }) => {
  // Navigation & Modules
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'customer' | 'loyalty' | 'rewards' | 'crm' | 'reviews' | 'qr' | 'branches'
  >('dashboard');

  // Business Template (Demo Café default)
  const businessName = 'Demo Café (The Roasted Bean)';

  // Date filter for Dashboard
  const [dashboardDateRange, setDashboardDateRange] = useState<'today' | '7days' | '30days'>('today');

  // Isolated Demo Data State
  const [customers, setCustomers] = useState<DemoCustomer[]>(INITIAL_CUSTOMERS);
  const [rewards, setRewards] = useState<DemoReward[]>(INITIAL_REWARDS);
  const [reviews, setReviews] = useState<DemoReview[]>(INITIAL_REVIEWS);
  const [branches, setBranches] = useState<DemoBranch[]>(INITIAL_BRANCHES);
  const [staff, setStaff] = useState<DemoStaff[]>(INITIAL_STAFF);
  const [activityFeed, setActivityFeed] = useState<DemoActivityEvent[]>(INITIAL_ACTIVITY);

  // Selected entities
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('cust-1');
  const [activeBranchId, setActiveBranchId] = useState<string>('branch-1');

  // Filters & Search
  const [customerSearch, setCustomerSearch] = useState<string>('');
  const [selectedCohortTag, setSelectedCohortTag] = useState<string>('ALL');
  const [selectedReviewFilter, setSelectedReviewFilter] = useState<'ALL' | 'PENDING' | 'DRAFTED'>('ALL');

  // Loyalty Program Simulator State
  const [programType, setProgramType] = useState<'stamps' | 'points'>('stamps');
  const [simulatorVisits, setSimulatorVisits] = useState<number>(7);

  // QR Stand Customizer State
  const [qrPlacement, setQrPlacement] = useState<string>('Counter Register Stand #1');
  const [qrIncentive, setQrIncentive] = useState<string>('1 Free Welcome Stamp');

  // Modals Management
  const [activeModal, setActiveModal] = useState<
    | null
    | 'customer-profile'
    | 'add-customer'
    | 'reward-details'
    | 'redeem-success'
    | 'review-detail'
    | 'qr-scan-flow'
    | 'branch-details'
    | 'add-staff'
    | 'barcode-enlarge'
  >(null);

  // Modal Context State
  const [modalCustomer, setModalCustomer] = useState<DemoCustomer | null>(null);
  const [modalReward, setModalReward] = useState<DemoReward | null>(null);
  const [modalReview, setModalReview] = useState<DemoReview | null>(null);
  const [modalBranch, setModalBranch] = useState<DemoBranch | null>(null);
  const [editingStaffNote, setEditingStaffNote] = useState<string>('');
  const [activeRedeemedTitle, setActiveRedeemedTitle] = useState<string>('');

  // AI Review generator state
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [aiReviewTone, setAiReviewTone] = useState<'friendly' | 'professional' | 'promotional'>('friendly');
  const [editableAiDraft, setEditableAiDraft] = useState<string>('');

  // New Customer Form State
  const [newCustomerName, setNewCustomerName] = useState<string>('');
  const [newCustomerPhone, setNewCustomerPhone] = useState<string>('');
  const [newCustomerTag, setNewCustomerTag] = useState<'VIP Regular' | 'Consistent Regular' | 'New Member' | 'At-Risk'>('New Member');
  const [newCustomerStamps, setNewCustomerStamps] = useState<number>(1);
  const [newCustomerError, setNewCustomerError] = useState<string | null>(null);

  // New Staff Form State
  const [newStaffName, setNewStaffName] = useState<string>('');
  const [newStaffEmail, setNewStaffEmail] = useState<string>('');
  const [newStaffRole, setNewStaffRole] = useState<'Store Manager' | 'Head Barista' | 'Cashier'>('Cashier');
  const [newStaffBranchId, setNewStaffBranchId] = useState<string>('branch-1');
  const [newStaffError, setNewStaffError] = useState<string | null>(null);

  // QR Scan Flow State
  const [qrScanStep, setQrScanStep] = useState<1 | 2 | 3>(1);
  const [qrScanPhone, setQrScanPhone] = useState<string>('+1 (555) 789-0123');
  const [qrScanName, setQrScanName] = useState<string>('Maya Lin');

  // Interactive Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  // Active customer & branch computed objects
  const activeCustomer = customers.find((c) => c.id === selectedCustomerId) || customers[0];
  const activeBranch = branches.find((b) => b.id === activeBranchId) || branches[0];

  // -------------------------------------------------------------------------
  // RESET DEMO TO INITIAL SAMPLE STATE
  // -------------------------------------------------------------------------
  const handleResetDemo = () => {
    setCustomers(INITIAL_CUSTOMERS);
    setRewards(INITIAL_REWARDS);
    setReviews(INITIAL_REVIEWS);
    setBranches(INITIAL_BRANCHES);
    setStaff(INITIAL_STAFF);
    setActivityFeed(INITIAL_ACTIVITY);
    setSelectedCustomerId('cust-1');
    setActiveBranchId('branch-1');
    setCustomerSearch('');
    setSelectedCohortTag('ALL');
    setSelectedReviewFilter('ALL');
    setDashboardDateRange('today');
    setActiveModal(null);
    triggerToast('Demo reset successfully! All sample customers, stamps, and rewards restored.');
  };

  // -------------------------------------------------------------------------
  // AWARD STAMP SIMULATION
  // -------------------------------------------------------------------------
  const handleAwardStamp = (customerId?: string, orderAmount: string = '₹220') => {
    const targetId = customerId || activeCustomer.id;
    let awardedCustomerName = '';
    let updatedStamps = 0;

    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === targetId) {
          awardedCustomerName = c.name;
          const nextStamps = c.stamps >= c.maxStamps ? 1 : c.stamps + 1;
          updatedStamps = nextStamps;
          const nextPoints = c.points + 25;
          const nextVisits = c.totalVisits + 1;
          const newHistoryItem = {
            id: `h-${Date.now()}`,
            date: 'Just now (Demo)',
            action: `Earned Stamp #${nextStamps} at ${activeBranch.name}`,
            amount: orderAmount,
          };
          return {
            ...c,
            stamps: nextStamps,
            points: nextPoints,
            totalVisits: nextVisits,
            lastVisit: 'Just now (Demo)',
            history: [newHistoryItem, ...c.history],
          };
        }
        return c;
      })
    );

    // Append to live activity log
    const newActivity: DemoActivityEvent = {
      id: `act-${Date.now()}`,
      time: 'Just now',
      customerName: awardedCustomerName || 'Guest',
      action: `Earned Stamp #${updatedStamps} at cashier terminal`,
      branchName: activeBranch.name,
      type: 'STAMP',
    };
    setActivityFeed((prev) => [newActivity, ...prev.slice(0, 9)]);

    // Check reward unlock milestones
    if (updatedStamps >= 10) {
      setRewards((prev) =>
        prev.map((r) => (r.id === 'rew-3' ? { ...r, status: 'READY' } : r))
      );
      triggerToast(`🎉 10th Stamp milestone! VIP 25% Off unlocked for ${awardedCustomerName}!`);
    } else {
      triggerToast(`✓ Stamp #${updatedStamps} awarded to ${awardedCustomerName} at ${activeBranch.name}.`);
    }
  };

  // -------------------------------------------------------------------------
  // REDEEM REWARD SIMULATION
  // -------------------------------------------------------------------------
  const handleRedeemReward = (reward: DemoReward) => {
    setRewards((prev) =>
      prev.map((r) => (r.id === reward.id ? { ...r, status: 'REDEEMED' } : r))
    );

    // Record in active customer history
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === activeCustomer.id) {
          const redemptionHistory = {
            id: `h-red-${Date.now()}`,
            date: 'Just now (Demo)',
            action: `Redeemed voucher: ${reward.title} (PIN: ${reward.pin})`,
            amount: '₹0 (Voucher Burned)',
          };
          return {
            ...c,
            history: [redemptionHistory, ...c.history],
          };
        }
        return c;
      })
    );

    // Append to live feed
    const newActivity: DemoActivityEvent = {
      id: `act-red-${Date.now()}`,
      time: 'Just now',
      customerName: activeCustomer.name,
      action: `Redeemed ${reward.title} (Single-use PIN ${reward.pin} burned)`,
      branchName: activeBranch.name,
      type: 'REWARD',
    };
    setActivityFeed((prev) => [newActivity, ...prev.slice(0, 9)]);

    setActiveRedeemedTitle(reward.title);
    setActiveModal('redeem-success');
  };

  // -------------------------------------------------------------------------
  // AI REVIEW RESPONSE GENERATOR
  // -------------------------------------------------------------------------
  const handleGenerateAiReply = (review: DemoReview, tone: 'friendly' | 'professional' | 'promotional') => {
    setIsGeneratingAi(true);
    setTimeout(() => {
      let draftText = '';
      if (tone === 'friendly') {
        draftText = `Thank you so much, ${review.author}! 😊 We are delighted to hear you love our coffee and that our digital pass makes your visits effortless. The baristas always look forward to seeing you at ${activeBranch.name}!`;
      } else if (tone === 'professional') {
        draftText = `Dear ${review.author}, thank you for taking the time to share your feedback. We are committed to prompt service and a seamless digital experience. We appreciate your patronage and look forward to welcoming you back soon.`;
      } else {
        draftText = `Hi ${review.author}, thank you for the wonderful 5-star review! As one of our cherished regulars, make sure to check your digital pass next week—we have a seasonal cold brew feature coming up just for pass holders!`;
      }
      setEditableAiDraft(draftText);
      setIsGeneratingAi(false);
      triggerToast('AI generated a response tailored to this review! (Demo mode: never sent to Google).');
    }, 600);
  };

  const handleSaveReviewDraft = (reviewId: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId ? { ...r, aiDraft: editableAiDraft, status: 'DRAFTED' } : r
      )
    );
    setActiveModal(null);
    triggerToast('✓ Reply draft saved to local demo memory! (Notice: Never published to Google in demo).');
  };

  // -------------------------------------------------------------------------
  // ADD SIMULATED CUSTOMER
  // -------------------------------------------------------------------------
  const handleAddCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName.trim()) {
      setNewCustomerError('Customer name is required.');
      return;
    }
    if (!newCustomerPhone.trim() || newCustomerPhone.length < 7) {
      setNewCustomerError('Please enter a valid phone number (at least 7 digits).');
      return;
    }

    const newCust: DemoCustomer = {
      id: `cust-${Date.now()}`,
      name: newCustomerName.trim(),
      phone: newCustomerPhone.trim(),
      stamps: newCustomerStamps,
      maxStamps: 10,
      points: newCustomerStamps * 30,
      totalVisits: Math.max(1, newCustomerStamps),
      totalSpend: `₹${newCustomerStamps * 220}`,
      tag: newCustomerTag,
      lastVisit: 'Just now (Demo)',
      notes: 'Added via Demo Customer CRM directory.',
      history: [
        {
          id: `h-${Date.now()}`,
          date: 'Just now',
          action: `Enrolled in Demo Café loyalty program with ${newCustomerStamps} initial stamps`,
          amount: '₹0',
        },
      ],
    };

    setCustomers((prev) => [newCust, ...prev]);
    setSelectedCustomerId(newCust.id);
    setActiveModal(null);
    setNewCustomerName('');
    setNewCustomerPhone('');
    setNewCustomerError(null);
    triggerToast(`✓ New customer ${newCust.name} added to demo CRM!`);
  };

  // -------------------------------------------------------------------------
  // ADD SIMULATED STAFF MEMBER
  // -------------------------------------------------------------------------
  const handleAddStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName.trim()) {
      setNewStaffError('Staff member name is required.');
      return;
    }
    if (!newStaffEmail.trim() || !newStaffEmail.includes('@')) {
      setNewStaffError('Please enter a valid email address.');
      return;
    }

    const assignedBranch = branches.find((b) => b.id === newStaffBranchId) || branches[0];
    const newStaffMember: DemoStaff = {
      id: `staff-${Date.now()}`,
      name: newStaffName.trim(),
      email: newStaffEmail.trim(),
      role: newStaffRole,
      branchId: assignedBranch.id,
      branchName: assignedBranch.name,
      shift: '08:00 AM - 04:30 PM',
    };

    setStaff((prev) => [...prev, newStaffMember]);
    setActiveModal(null);
    setNewStaffName('');
    setNewStaffEmail('');
    setNewStaffError(null);
    triggerToast(`✓ Added ${newStaffMember.name} as ${newStaffMember.role} at ${assignedBranch.name}!`);
  };

  // -------------------------------------------------------------------------
  // SAVE CUSTOMER NOTE
  // -------------------------------------------------------------------------
  const handleSaveCustomerNote = (customerId: string) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, notes: editingStaffNote } : c))
    );
    if (modalCustomer) {
      setModalCustomer({ ...modalCustomer, notes: editingStaffNote });
    }
    triggerToast('✓ Private staff note saved to customer profile in demo memory.');
  };

  // -------------------------------------------------------------------------
  // COMPLETE QR SCAN SIMULATION (STEP 3 -> ADD TO CRM)
  // -------------------------------------------------------------------------
  const handleCompleteQrScan = () => {
    const scannedCustomer: DemoCustomer = {
      id: `cust-qr-${Date.now()}`,
      name: qrScanName || 'Maya Lin',
      phone: qrScanPhone || '+1 (555) 789-0123',
      stamps: 1, // 1 welcome stamp
      maxStamps: 10,
      points: 50,
      totalVisits: 1,
      totalSpend: '₹240',
      tag: 'New Member',
      lastVisit: 'Just now (QR Scan)',
      notes: `Joined via ${qrPlacement} QR scan. Received ${qrIncentive}.`,
      history: [
        {
          id: `h-qr-${Date.now()}`,
          date: 'Just now',
          action: `Scanned counter QR at ${activeBranch.name}. Received ${qrIncentive}.`,
          amount: '₹0 (Welcome Gift)',
        },
      ],
    };

    setCustomers((prev) => [scannedCustomer, ...prev]);
    setSelectedCustomerId(scannedCustomer.id);

    const newActivity: DemoActivityEvent = {
      id: `act-qr-${Date.now()}`,
      time: 'Just now',
      customerName: scannedCustomer.name,
      action: `Scanned counter QR & joined loyalty pass (${qrIncentive})`,
      branchName: activeBranch.name,
      type: 'JOIN',
    };
    setActivityFeed((prev) => [newActivity, ...prev.slice(0, 9)]);

    setActiveModal(null);
    setQrScanStep(1);
    setActiveTab('crm');
    triggerToast(`🎉 Welcome pass generated! ${scannedCustomer.name} has been enrolled in Demo Café CRM.`);
  };

  // Filtered lists
  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.phone.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.tag.toLowerCase().includes(customerSearch.toLowerCase());
    const matchesTag = selectedCohortTag === 'ALL' || c.tag === selectedCohortTag;
    return matchesSearch && matchesTag;
  });

  const filteredReviews = reviews.filter((r) => {
    if (selectedReviewFilter === 'ALL') return true;
    return r.status === selectedReviewFilter;
  });

  // Dynamic dashboard stats based on date filter
  const getStatsForDateRange = () => {
    if (dashboardDateRange === 'today') {
      return {
        visits: 48,
        visitsDelta: '+12% vs yesterday',
        returnRate: '68.4%',
        returnDelta: '+5.2% retention rate',
        activePasses: '1,280',
        passesDelta: '84 enrolled this month',
        rewardsRedeemed: rewards.filter((r) => r.status === 'REDEEMED').length + 12,
        revenue: '₹14,800',
      };
    } else if (dashboardDateRange === '7days') {
      return {
        visits: 342,
        visitsDelta: '+18% vs prior 7 days',
        returnRate: '71.2%',
        returnDelta: '+6.1% retention rate',
        activePasses: '1,280',
        passesDelta: '24 enrolled this week',
        rewardsRedeemed: rewards.filter((r) => r.status === 'REDEEMED').length + 42,
        revenue: '₹98,400',
      };
    } else {
      return {
        visits: 1450,
        visitsDelta: '+24% vs prior month',
        returnRate: '74.8%',
        returnDelta: '+8.4% retention rate',
        activePasses: '1,280',
        passesDelta: '142 enrolled this month',
        rewardsRedeemed: rewards.filter((r) => r.status === 'REDEEMED').length + 94,
        revenue: '₹412,000',
      };
    }
  };

  const currentStats = getStatsForDateRange();

  return (
    <div style={{ width: '100%', minHeight: '100vh', backgroundColor: 'var(--color-bg)' }}>
      {/* ======================================================================
          1. DEMO PERSISTENT TOP BANNER & ISOLATION INDICATOR
          ====================================================================== */}
      <div
        style={{
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          padding: '12px var(--space-4)',
          borderBottom: '1px solid #1E293B',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-3)',
          fontSize: 'var(--font-size-sm)',
          position: 'sticky',
          top: 0,
          zIndex: 90,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: '#10B981',
                boxShadow: '0 0 8px #10B981',
                display: 'inline-block',
              }}
            />
            <span
              style={{
                padding: '3px 10px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: '#4F6BFF',
                color: '#FFFFFF',
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              DEMO ENVIRONMENT
            </span>
          </div>
          <span style={{ fontWeight: 700, color: '#F8FAFC' }}>
            {businessName}
          </span>
          <span style={{ color: '#94A3B8', fontSize: '12px' }}>
            • 100% Client-side sandbox • Zero production customer data accessed
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          {/* Branch Quick Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={14} color="#94A3B8" />
            <select
              value={activeBranchId}
              onChange={(e) => {
                setActiveBranchId(e.target.value);
                const b = branches.find((branch) => branch.id === e.target.value);
                triggerToast(`Active terminal switched to ${b?.name || 'Selected branch'}`);
              }}
              style={{
                backgroundColor: '#1E293B',
                color: '#FFFFFF',
                border: '1px solid #334155',
                borderRadius: 'var(--radius-md)',
                padding: '4px 8px',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleResetDemo}
            leftIcon={<RotateCcw size={14} />}
            style={{ color: '#E2E8F0', border: '1px solid #334155' }}
          >
            Reset Demo
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('home')}
            leftIcon={<LogOut size={14} />}
            style={{ color: '#94A3B8' }}
          >
            Exit Demo
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => onNavigate('get-started')}
            rightIcon={<ArrowRight size={14} />}
          >
            Get Started
          </Button>
        </div>
      </div>

      {/* Floating Interactive Toast */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 9999,
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            padding: '14px 20px',
            borderRadius: 'var(--radius-lg)',
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: 'var(--font-size-sm)',
            borderLeft: '4px solid var(--color-primary)',
            maxWidth: '420px',
          }}
        >
          <Sparkles size={18} color="var(--color-primary)" style={{ flexShrink: 0 }} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Content Workspace */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: 'var(--space-6) var(--space-4)' }}>
        {/* Navigation Tabs Bar — 8 Modules */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-card)',
            border: '1px solid var(--color-border)',
            padding: '8px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
            marginBottom: 'var(--space-6)',
            boxShadow: 'var(--shadow-subtle)',
          }}
        >
          {[
            { id: 'dashboard', label: '1. Dashboard', icon: <TrendingUp size={16} /> },
            { id: 'customer', label: '2. Customer Pass', icon: <Smartphone size={16} /> },
            { id: 'loyalty', label: '3. Loyalty Stamping', icon: <Award size={16} /> },
            { id: 'rewards', label: '4. Rewards Catalog', icon: <Gift size={16} /> },
            { id: 'crm', label: '5. Customer CRM', icon: <Users size={16} /> },
            { id: 'reviews', label: '6. AI Reviews', icon: <Star size={16} /> },
            { id: 'qr', label: '7. QR Experience', icon: <QrCode size={16} /> },
            { id: 'branches', label: '8. Branches & Staff', icon: <Building2 size={16} /> },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '9px 15px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: active ? 700 : 500,
                  color: active ? '#FFFFFF' : 'var(--color-text-secondary)',
                  backgroundColor: active ? 'var(--color-primary)' : 'transparent',
                  boxShadow: active ? '0 2px 8px rgba(79, 107, 255, 0.28)' : 'none',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all var(--duration-fast) var(--ease-out-expo)',
                }}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ====================================================================
            MODULE A: BUSINESS DASHBOARD
            ==================================================================== */}
        {activeTab === 'dashboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            {/* Header info card */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--color-border)',
                padding: 'var(--space-6)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 'var(--space-4)',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: 'var(--color-primary)',
                      backgroundColor: 'var(--color-primary-subtle)',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      textTransform: 'uppercase',
                    }}
                  >
                    Simulated Business Workspace
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                    • Active Branch: {activeBranch.name}
                  </span>
                </div>
                <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, margin: '4px 0 2px' }}>
                  {businessName}
                </h1>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', margin: 0 }}>
                  Live register shift • 100% synthetic demo records • Customer retention analytics
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                {/* Date range filter */}
                <div
                  style={{
                    display: 'inline-flex',
                    backgroundColor: 'var(--color-bg)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    padding: '2px',
                  }}
                >
                  {(['today', '7days', '30days'] as const).map((range) => (
                    <button
                      key={range}
                      onClick={() => {
                        setDashboardDateRange(range);
                        triggerToast(`Dashboard filtered to: ${range === 'today' ? 'Today' : range === '7days' ? 'Last 7 Days' : 'Last 30 Days'}`);
                      }}
                      style={{
                        padding: '6px 12px',
                        border: 'none',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '12px',
                        fontWeight: dashboardDateRange === range ? 700 : 500,
                        backgroundColor: dashboardDateRange === range ? '#FFFFFF' : 'transparent',
                        color: dashboardDateRange === range ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                        boxShadow: dashboardDateRange === range ? 'var(--shadow-subtle)' : 'none',
                        cursor: 'pointer',
                      }}
                    >
                      {range === 'today' ? 'Today' : range === '7days' ? 'Last 7 Days' : 'Last 30 Days'}
                    </button>
                  ))}
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleAwardStamp()}
                  leftIcon={<Plus size={16} />}
                >
                  Quick Stamp Award (+1)
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab('customer')}
                  rightIcon={<ArrowRight size={14} />}
                >
                  View Mobile Pass
                </Button>
              </div>
            </div>

            {/* Metrics Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 'var(--space-4)',
              }}
            >
              {[
                {
                  label: 'Walk-in Visits',
                  value: currentStats.visits,
                  delta: currentStats.visitsDelta,
                  icon: <Users size={20} color="#4F6BFF" />,
                },
                {
                  label: 'Regular Return Rate',
                  value: currentStats.returnRate,
                  delta: currentStats.returnDelta,
                  icon: <TrendingUp size={20} color="#16A34A" />,
                },
                {
                  label: 'Active Loyalty Passes',
                  value: currentStats.activePasses,
                  delta: currentStats.passesDelta,
                  icon: <Smartphone size={20} color="#4F6BFF" />,
                },
                {
                  label: 'Rewards Redeemed',
                  value: currentStats.rewardsRedeemed,
                  delta: `${currentStats.revenue} tracked revenue`,
                  icon: <Gift size={20} color="#F59E0B" />,
                },
              ].map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 'var(--radius-card)',
                    border: '1px solid var(--color-border)',
                    padding: 'var(--space-5)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-2)',
                    boxShadow: 'var(--shadow-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                      {m.label}
                    </span>
                    {m.icon}
                  </div>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                    {m.value}
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-success-text)' }}>
                    {m.delta}
                  </span>
                </div>
              ))}
            </div>

            {/* Program Status & Live Activity Row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
                gap: 'var(--space-6)',
              }}
            >
              {/* Program Overview Card */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-card)',
                  border: '1px solid var(--color-border)',
                  padding: 'var(--space-6)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                    <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, margin: 0 }}>
                      Active Loyalty Program Rules
                    </h3>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        backgroundColor: 'var(--color-success-subtle)',
                        color: 'var(--color-success-text)',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)',
                      }}
                    >
                      LIVE & OPERATIONAL
                    </span>
                  </div>

                  <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                    Demo Café operates a 10-stamp digital punch card. Every walk-in order awards 1 stamp. Customers also earn 25 points per visit towards milestone tier vouchers.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', margin: '18px 0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                      <span style={{ color: 'var(--color-text-secondary)' }}>Stamp Milestone 1 (5 Stamps):</span>
                      <span style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>Free Artisan Beverage</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                      <span style={{ color: 'var(--color-text-secondary)' }}>Stamp Milestone 2 (8 Stamps):</span>
                      <span style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>Fresh Bakery Treat</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                      <span style={{ color: 'var(--color-text-secondary)' }}>Full Milestone (10 Stamps):</span>
                      <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>VIP 25% Off Store Merch</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab('loyalty')}
                    leftIcon={<Sliders size={14} />}
                  >
                    Adjust Program Rules
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab('qr')}
                    leftIcon={<QrCode size={14} />}
                  >
                    Counter QR Stand
                  </Button>
                </div>
              </div>

              {/* Live Activity Feed */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-card)',
                  border: '1px solid var(--color-border)',
                  padding: 'var(--space-6)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                  <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, margin: 0 }}>
                    Live Terminal Stamping & Redemptions
                  </h3>
                  <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                    Real-time demo updates
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {activityFeed.map((act) => (
                    <div
                      key={act.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--color-bg)',
                        border: '1px solid var(--color-border)',
                        fontSize: 'var(--font-size-sm)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            backgroundColor:
                              act.type === 'STAMP'
                                ? 'var(--color-primary)'
                                : act.type === 'REWARD'
                                ? '#16A34A'
                                : '#F59E0B',
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                            {act.customerName}
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                            {act.action}
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                        {act.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            MODULE B: CUSTOMER LOYALTY EXPERIENCE (SMARTPHONE PASS)
            ==================================================================== */}
        {activeTab === 'customer' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 'var(--space-8)',
              alignItems: 'start',
            }}
          >
            {/* Phone Mockup Container */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  width: 360,
                  borderRadius: '36px',
                  border: '10px solid #1E293B',
                  backgroundColor: '#FFFFFF',
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {/* Phone Speaker Notch */}
                <div style={{ backgroundColor: '#1E293B', height: 22, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <div style={{ width: 60, height: 4, borderRadius: 2, backgroundColor: '#334155' }} />
                </div>

                {/* Card Branding Banner */}
                <div
                  style={{
                    backgroundColor: '#4F6BFF',
                    color: '#FFFFFF',
                    padding: '22px 20px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 700, opacity: 0.9, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Digital Loyalty Pass
                  </div>
                  <h3 style={{ fontSize: '20px', fontWeight: 800, margin: '4px 0 2px' }}>
                    The Roasted Bean
                  </h3>
                  <div style={{ fontSize: '12px', opacity: 0.9 }}>
                    Pass Holder: {activeCustomer.name} ({activeCustomer.tag})
                  </div>
                </div>

                {/* 10-Stamp Visual Punch Card */}
                <div style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                      Stamp Progress ({activeCustomer.stamps}/{activeCustomer.maxStamps})
                    </span>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary)' }}>
                      {Math.max(0, activeCustomer.maxStamps - activeCustomer.stamps)} to 10th milestone
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(5, 1fr)',
                      gap: '8px',
                      marginBottom: '16px',
                    }}
                  >
                    {Array.from({ length: 10 }).map((_, i) => {
                      const isStamped = i < activeCustomer.stamps;
                      const isMilestone = i === 4 || i === 9;
                      return (
                        <div
                          key={i}
                          style={{
                            aspectRatio: '1',
                            borderRadius: '12px',
                            backgroundColor: isStamped
                              ? 'var(--color-primary)'
                              : isMilestone
                              ? 'var(--color-primary-subtle)'
                              : '#F1F5F9',
                            color: isStamped ? '#FFFFFF' : 'var(--color-primary)',
                            border: '1.5px dashed',
                            borderColor: isStamped ? 'var(--color-primary)' : '#CBD5E1',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '12px',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          {isStamped ? (
                            <Check size={18} strokeWidth={3} />
                          ) : isMilestone ? (
                            <Gift size={16} />
                          ) : (
                            <span>{i + 1}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Points Bar */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--color-bg)',
                      border: '1px solid var(--color-border)',
                      marginBottom: '16px',
                      fontSize: '12px',
                    }}
                  >
                    <span style={{ color: 'var(--color-text-secondary)' }}>Loyalty Points:</span>
                    <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                      {activeCustomer.points} pts (₹{(activeCustomer.points / 10).toFixed(2)} value)
                    </span>
                  </div>

                  {/* Cashier Counter Barcode */}
                  <div
                    style={{
                      backgroundColor: '#F8FAFC',
                      borderRadius: '14px',
                      border: '1px solid var(--color-border)',
                      padding: '14px',
                      textAlign: 'center',
                      marginBottom: '16px',
                    }}
                  >
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Counter Cashier Scan Barcode
                    </div>
                    <div
                      onClick={() => setActiveModal('barcode-enlarge')}
                      style={{
                        display: 'inline-flex',
                        padding: '8px',
                        backgroundColor: '#FFFFFF',
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0',
                        cursor: 'pointer',
                      }}
                      title="Click to enlarge"
                    >
                      <QrCode size={95} color="#0F172A" />
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '6px', fontFamily: 'monospace' }}>
                      REP-PASS-{activeCustomer.id.toUpperCase()}-SECURE
                    </div>
                    <button
                      onClick={() => setActiveModal('barcode-enlarge')}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--color-primary)',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        marginTop: '4px',
                      }}
                    >
                      Tap to enlarge full-screen
                    </button>
                  </div>

                  {/* Ready Rewards Banner inside pass */}
                  <div
                    onClick={() => setActiveTab('rewards')}
                    style={{
                      padding: '12px',
                      borderRadius: '12px',
                      backgroundColor: '#F0FDF4',
                      border: '1px solid var(--color-success-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Gift size={18} color="var(--color-success-text)" />
                      <div>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-success-text)' }}>
                          Vouchers Available!
                        </div>
                        <div style={{ fontSize: '11px', color: '#166534' }}>
                          Free Artisan Beverage ready to redeem
                        </div>
                      </div>
                    </div>
                    <ChevronRight size={16} color="var(--color-success-text)" />
                  </div>
                </div>
              </div>
            </div>

            {/* Explanation & Customer Switcher */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--color-border)',
                padding: 'var(--space-8)',
              }}
            >
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                Customer Experience Controls
              </span>
              <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, margin: '8px 0 12px' }}>
                Instant PWA pass in mobile phone browser
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '20px' }}>
                When customers scan your counter QR stand, this pass displays immediately in their mobile browser (Safari, Chrome). Zero App Store download required, zero passwords, and zero friction.
              </p>

              {/* Customer Switcher */}
              <div style={{ marginBottom: 'var(--space-6)' }}>
                <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>
                  Select Sample Customer to Inspect:
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {customers.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        setSelectedCustomerId(c.id);
                        triggerToast(`Now inspecting pass for ${c.name} (${c.tag})`);
                      }}
                      style={{
                        padding: '8px 14px',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '12px',
                        fontWeight: selectedCustomerId === c.id ? 700 : 500,
                        backgroundColor: selectedCustomerId === c.id ? 'var(--color-primary)' : 'var(--color-bg)',
                        color: selectedCustomerId === c.id ? '#FFFFFF' : 'var(--color-text-primary)',
                        border: '1px solid',
                        borderColor: selectedCustomerId === c.id ? 'var(--color-primary)' : 'var(--color-border)',
                        cursor: 'pointer',
                      }}
                    >
                      {c.name} ({c.stamps}/10 stamps)
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive Actions */}
              <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', marginBottom: 'var(--space-6)' }}>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => handleAwardStamp(activeCustomer.id)}
                  leftIcon={<Plus size={16} />}
                >
                  Simulate Stamp (+1)
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => {
                    handleAwardStamp(activeCustomer.id, '₹340');
                    triggerToast(`Added ₹340 spend (+34 points) for ${activeCustomer.name}!`);
                  }}
                  leftIcon={<DollarSign size={16} />}
                >
                  Simulate Purchase (₹340)
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setActiveTab('rewards')}
                  leftIcon={<Gift size={16} />}
                >
                  Redeem Reward Voucher
                </Button>
              </div>

              <div
                style={{
                  padding: '14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                  fontSize: '12px',
                  color: 'var(--color-text-secondary)',
                  lineHeight: 1.5,
                }}
              >
                💡 <strong>Try this:</strong> Click "Simulate Stamp (+1)" above and watch the punch slot light up instantly on the phone mockup. When stamps reach 10, the milestone reward unlocks automatically!
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            MODULE C: LOYALTY PROGRAM & CASHIER TERMINAL
            ==================================================================== */}
        {activeTab === 'loyalty' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--color-border)',
                padding: 'var(--space-6)',
              }}
            >
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                Counter Cashier Terminal Simulation
              </span>
              <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, margin: '6px 0 8px' }}>
                Award stamps in under 3 seconds at checkout
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                Store staff access this terminal from any web browser, iPad, Android tablet, or smartphone without hardware lock-in.
              </p>
            </div>

            {/* Terminal Interface Container */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
                gap: 'var(--space-6)',
              }}
            >
              {/* Terminal Box */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-card)',
                  border: '2px solid var(--color-primary)',
                  padding: 'var(--space-6)',
                  boxShadow: 'var(--shadow-subtle)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#16A34A' }} />
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                      Register Terminal #1 • {activeBranch.name}
                    </span>
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A', backgroundColor: 'var(--color-success-subtle)', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>
                    ONLINE & READY
                  </span>
                </div>

                {/* Detected Customer */}
                <div
                  style={{
                    backgroundColor: 'var(--color-bg)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    padding: '16px',
                    marginBottom: '20px',
                  }}
                >
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                    Customer Pass Detected via Scanner
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                        {activeCustomer.name}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                        {activeCustomer.phone} • {activeCustomer.tag}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--color-primary)' }}>
                        {activeCustomer.stamps} / 10
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                        Stamps Collected
                      </div>
                    </div>
                  </div>
                </div>

                {/* Menu items quick punch */}
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-secondary)', marginBottom: '8px', textTransform: 'uppercase' }}>
                    Quick Checkout Items:
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                    {[
                      { item: 'Oat Flat White', price: '₹220' },
                      { item: 'Cold Brew + Muffin', price: '₹340' },
                      { item: 'Matcha Latte', price: '₹260' },
                      { item: 'Espresso + Pastry', price: '₹290' },
                    ].map((entry, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleAwardStamp(activeCustomer.id, entry.price)}
                        style={{
                          padding: '10px',
                          borderRadius: 'var(--radius-md)',
                          backgroundColor: '#FFFFFF',
                          border: '1px solid var(--color-border)',
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '12px',
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>{entry.item}</span>
                        <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{entry.price}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: '10px' }}>
                  <Button
                    variant="primary"
                    size="lg"
                    style={{ flex: 1 }}
                    onClick={() => handleAwardStamp(activeCustomer.id)}
                    leftIcon={<Plus size={18} />}
                  >
                    Award +1 Stamp
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      setCustomers((prev) =>
                        prev.map((c) => (c.id === activeCustomer.id ? { ...c, stamps: Math.max(0, c.stamps - 1) } : c))
                      );
                      triggerToast(`Reversed 1 stamp for ${activeCustomer.name}.`);
                    }}
                  >
                    Undo (-1)
                  </Button>
                </div>
              </div>

              {/* Program Rule Simulator */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-card)',
                  border: '1px solid var(--color-border)',
                  padding: 'var(--space-6)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, margin: '0 0 8px' }}>
                    Loyalty Program Model & Progress Simulator
                  </h3>
                  <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: '0 0 16px' }}>
                    Explore how customer engagement and automated WhatsApp/SMS alerts respond as visits and purchases accumulate.
                  </p>

                  {/* Program Model Selector */}
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                    <button
                      type="button"
                      onClick={() => setProgramType('stamps')}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '12px',
                        fontWeight: programType === 'stamps' ? 700 : 500,
                        backgroundColor: programType === 'stamps' ? 'var(--color-primary)' : 'var(--color-bg)',
                        color: programType === 'stamps' ? '#FFFFFF' : 'var(--color-text-secondary)',
                        border: '1px solid var(--color-border)',
                        cursor: 'pointer',
                      }}
                    >
                      10-Stamp Card Model
                    </button>
                    <button
                      type="button"
                      onClick={() => setProgramType('points')}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '12px',
                        fontWeight: programType === 'points' ? 700 : 500,
                        backgroundColor: programType === 'points' ? 'var(--color-primary)' : 'var(--color-bg)',
                        color: programType === 'points' ? '#FFFFFF' : 'var(--color-text-secondary)',
                        border: '1px solid var(--color-border)',
                        cursor: 'pointer',
                      }}
                    >
                      Spend-to-Points Model
                    </button>
                  </div>

                  {/* Simulator Slider */}
                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600 }}>
                        {programType === 'stamps' ? 'Simulate Customer Visit Count:' : 'Simulate Customer Purchases (₹):'}
                      </span>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--color-primary)' }}>
                        {programType === 'stamps' ? `${simulatorVisits} Visits` : `₹${simulatorVisits * 250} Spent (${simulatorVisits * 25} pts)`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={simulatorVisits}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setSimulatorVisits(val);
                        setCustomers((prev) =>
                          prev.map((c) => (c.id === activeCustomer.id ? { ...c, stamps: val } : c))
                        );
                      }}
                      style={{ width: '100%', cursor: 'pointer' }}
                    />
                  </div>

                  {/* Dynamic Notification Simulation Box */}
                  <div
                    style={{
                      padding: '14px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--color-bg)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', marginBottom: '4px' }}>
                      Automated Customer Messaging Triggered
                    </div>
                    {simulatorVisits >= 10 ? (
                      <div style={{ fontSize: '13px', color: '#166534', fontWeight: 600 }}>
                        🎉 Congratulations Liam! You just unlocked your VIP 25% Off Store Merch milestone voucher at Demo Café!
                      </div>
                    ) : simulatorVisits >= 9 ? (
                      <div style={{ fontSize: '13px', color: 'var(--color-text-primary)' }}>
                        💬 "Hey Liam! You are only 1 stamp away from your milestone reward at Demo Café. See you for morning coffee!"
                      </div>
                    ) : simulatorVisits >= 5 ? (
                      <div style={{ fontSize: '13px', color: 'var(--color-text-primary)' }}>
                        ☕ "Milestone Unlocked! Your Free Artisan Beverage voucher is now active on your digital pass!"
                      </div>
                    ) : (
                      <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                        📱 Welcome visit recorded. Stamps automatically tracked on customer's mobile browser pass.
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ marginTop: 'var(--space-6)', display: 'flex', gap: 'var(--space-3)' }}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab('customer')}
                    rightIcon={<ArrowRight size={14} />}
                  >
                    Verify on Customer Pass
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            MODULE D: REWARDS CATALOG & SIMULATED REDEMPTION
            ==================================================================== */}
        {activeTab === 'rewards' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--color-border)',
                padding: 'var(--space-6)',
              }}
            >
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                Reward Catalog & Redemption Terminal
              </span>
              <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, margin: '6px 0 8px' }}>
                Fraud-Proof Voucher Unlocking & Burning
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                Test the staff counter redemption flow. When a customer reaches a reward milestone, staff verify the single-use PIN and burn the voucher.
              </p>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 'var(--space-6)',
              }}
            >
              {rewards.map((r) => (
                <div
                  key={r.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 'var(--radius-card)',
                    border: '1px solid',
                    borderColor: r.status === 'READY' ? 'var(--color-success-border)' : 'var(--color-border)',
                    padding: 'var(--space-6)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: r.status === 'READY' ? '0 4px 12px rgba(22, 163, 74, 0.08)' : 'none',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor:
                            r.status === 'READY'
                              ? 'var(--color-success-subtle)'
                              : r.status === 'REDEEMED'
                              ? 'var(--color-surface-muted)'
                              : 'var(--color-primary-subtle)',
                          color:
                            r.status === 'READY'
                              ? 'var(--color-success-text)'
                              : r.status === 'REDEEMED'
                              ? 'var(--color-text-muted)'
                              : 'var(--color-primary)',
                        }}
                      >
                        {r.status === 'READY' ? '● READY TO REDEEM' : r.status === 'REDEEMED' ? '✓ REDEEMED / BURNED' : '🔒 LOCKED'}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                        {r.stampsRequired} Stamps Target
                      </span>
                    </div>

                    <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, color: 'var(--color-text-primary)', margin: '0 0 6px' }}>
                      {r.title}
                    </h3>
                    <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                      {r.description}
                    </p>
                  </div>

                  <div style={{ marginTop: 'var(--space-6)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--color-border-subtle)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setModalReward(r);
                        setActiveModal('reward-details');
                      }}
                    >
                      View Details & Terms
                    </Button>

                    {r.status === 'READY' ? (
                      <Button
                        variant="success"
                        size="md"
                        onClick={() => handleRedeemReward(r)}
                        leftIcon={<CheckCircle size={16} />}
                      >
                        Simulate Staff Voucher Burn
                      </Button>
                    ) : r.status === 'REDEEMED' ? (
                      <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500, padding: '6px' }}>
                        Single-use voucher burned
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="md"
                        onClick={() => {
                          setCustomers((prev) =>
                            prev.map((c) => (c.id === activeCustomer.id ? { ...c, stamps: 10 } : c))
                          );
                          setRewards((prev) =>
                            prev.map((item) => (item.id === r.id ? { ...item, status: 'READY' } : item))
                          );
                          triggerToast('Fast-forwarded stamps to 10! Reward unlocked for redemption.');
                        }}
                      >
                        Fast-Forward to Unlock
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ====================================================================
            MODULE E: CUSTOMER CRM DIRECTORY
            ==================================================================== */}
        {activeTab === 'crm' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--color-border)',
                padding: 'var(--space-6)',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-4)' }}>
                <div>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                    Customer Relationship Management (CRM)
                  </span>
                  <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, margin: '4px 0 0' }}>
                    Regular Guest Profiles & Activity History
                  </h2>
                </div>

                <Button
                  variant="primary"
                  size="md"
                  onClick={() => setActiveModal('add-customer')}
                  leftIcon={<Plus size={16} />}
                >
                  Add Simulated Customer
                </Button>
              </div>

              {/* Search & Cohort Filter Row */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', marginTop: 'var(--space-4)', alignItems: 'center' }}>
                <div style={{ flex: '1 1 280px' }}>
                  <SearchInput
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    onClear={() => setCustomerSearch('')}
                    placeholder="Search by customer name, phone, or cohort tag..."
                  />
                </div>

                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {['ALL', 'VIP Regular', 'Consistent Regular', 'New Member', 'At-Risk'].map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setSelectedCohortTag(tag)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '12px',
                        fontWeight: selectedCohortTag === tag ? 700 : 500,
                        backgroundColor: selectedCohortTag === tag ? 'var(--color-primary)' : 'var(--color-surface-muted)',
                        color: selectedCohortTag === tag ? '#FFFFFF' : 'var(--color-text-secondary)',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Customer Directory Table */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--color-border)',
                overflowX: 'auto',
                boxShadow: 'var(--shadow-subtle)',
              }}
            >
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 640 }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--color-bg)', borderBottom: '1px solid var(--color-border)', fontSize: '12px', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                    <th style={{ padding: '12px 16px' }}>Customer Name</th>
                    <th style={{ padding: '12px 16px' }}>Phone / Pass ID</th>
                    <th style={{ padding: '12px 16px' }}>Cohort</th>
                    <th style={{ padding: '12px 16px' }}>Visits</th>
                    <th style={{ padding: '12px 16px' }}>Total Spend</th>
                    <th style={{ padding: '12px 16px' }}>Last Seen</th>
                    <th style={{ padding: '12px 16px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ padding: '32px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                        No customers match the current search filter.
                      </td>
                    </tr>
                  ) : (
                    filteredCustomers.map((c) => (
                      <tr
                        key={c.id}
                        style={{
                          borderBottom: '1px solid var(--color-border-subtle)',
                          fontSize: 'var(--font-size-sm)',
                        }}
                      >
                        <td style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                          {c.name}
                        </td>
                        <td style={{ padding: '14px 16px', color: 'var(--color-text-secondary)', fontFamily: 'monospace' }}>
                          {c.phone}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor:
                                c.tag === 'VIP Regular'
                                  ? 'var(--color-primary-subtle)'
                                  : c.tag === 'At-Risk'
                                  ? '#FEF2F2'
                                  : 'var(--color-surface-muted)',
                              color:
                                c.tag === 'VIP Regular'
                                  ? 'var(--color-primary)'
                                  : c.tag === 'At-Risk'
                                  ? 'var(--color-danger)'
                                  : 'var(--color-text-secondary)',
                            }}
                          >
                            {c.tag}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', fontWeight: 600 }}>{c.totalVisits} visits</td>
                        <td style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--color-text-primary)' }}>{c.totalSpend}</td>
                        <td style={{ padding: '14px 16px', color: 'var(--color-text-muted)' }}>{c.lastVisit}</td>
                        <td style={{ padding: '14px 16px', display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => {
                              setModalCustomer(c);
                              setEditingStaffNote(c.notes);
                              setActiveModal('customer-profile');
                            }}
                            style={{
                              padding: '4px 10px',
                              borderRadius: 'var(--radius-sm)',
                              backgroundColor: 'var(--color-primary-subtle)',
                              color: 'var(--color-primary)',
                              border: 'none',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            View Profile
                          </button>
                          <button
                            onClick={() => {
                              setSelectedCustomerId(c.id);
                              setActiveTab('customer');
                            }}
                            style={{
                              padding: '4px 10px',
                              borderRadius: 'var(--radius-sm)',
                              backgroundColor: 'var(--color-bg)',
                              color: 'var(--color-text-secondary)',
                              border: '1px solid var(--color-border)',
                              fontSize: '12px',
                              fontWeight: 500,
                              cursor: 'pointer',
                            }}
                          >
                            Pass
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ====================================================================
            MODULE F: REVIEW MANAGEMENT & AI REPLIES
            ==================================================================== */}
        {activeTab === 'reviews' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--color-border)',
                padding: 'var(--space-6)',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-4)' }}>
                <div>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                    Reputation & AI-Assisted Google Replies
                  </span>
                  <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, margin: '6px 0 8px' }}>
                    Channel regular appreciation into 5-star ratings
                  </h2>
                  <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                    Test our one-click AI response generator. Store owners can review, fine-tune, and approve replies in seconds. (Replies are never published to Google in demo mode).
                  </p>
                </div>

                {/* Review filter */}
                <div style={{ display: 'flex', gap: '6px' }}>
                  {(['ALL', 'PENDING', 'DRAFTED'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setSelectedReviewFilter(filter)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '12px',
                        fontWeight: selectedReviewFilter === filter ? 700 : 500,
                        backgroundColor: selectedReviewFilter === filter ? 'var(--color-primary)' : 'var(--color-surface-muted)',
                        color: selectedReviewFilter === filter ? '#FFFFFF' : 'var(--color-text-secondary)',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      {filter === 'ALL' ? 'All Reviews' : filter === 'PENDING' ? 'Pending Draft' : 'Drafted'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {filteredReviews.map((rev) => (
                <div
                  key={rev.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 'var(--radius-card)',
                    border: '1px solid var(--color-border)',
                    padding: 'var(--space-6)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-3)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ display: 'flex', gap: '2px' }}>
                        {Array.from({ length: 5 }).map((_, s) => (
                          <Star
                            key={s}
                            size={16}
                            color={s < rev.rating ? '#F59E0B' : '#CBD5E1'}
                            fill={s < rev.rating ? '#F59E0B' : 'none'}
                          />
                        ))}
                      </div>
                      <span style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)' }}>
                        {rev.author}
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          color: 'var(--color-text-muted)',
                          backgroundColor: 'var(--color-bg)',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-sm)',
                        }}
                      >
                        {rev.customerCohort}
                      </span>
                    </div>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{rev.date}</span>
                  </div>

                  <p style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                    "{rev.comment}"
                  </p>

                  {/* AI Reply Drafting Area */}
                  {rev.aiDraft ? (
                    <div
                      style={{
                        marginTop: 'var(--space-2)',
                        padding: 'var(--space-4)',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--color-primary-subtle)',
                        border: '1px solid rgba(79, 107, 255, 0.25)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)' }}>
                          <Sparkles size={14} />
                          AI-Generated Response Draft
                        </div>
                        <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                          Saved in Demo Memory
                        </span>
                      </div>
                      <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)', lineHeight: 1.5, margin: 0 }}>
                        {rev.aiDraft}
                      </p>
                      <div style={{ marginTop: '10px' }}>
                        <button
                          onClick={() => {
                            setModalReview(rev);
                            setEditableAiDraft(rev.aiDraft || '');
                            setActiveModal('review-detail');
                          }}
                          style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            backgroundColor: 'transparent',
                            color: 'var(--color-primary)',
                            border: '1px solid var(--color-primary)',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Edit or Regenerate Draft
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setModalReview(rev);
                          setEditableAiDraft('');
                          setActiveModal('review-detail');
                        }}
                        leftIcon={<Sparkles size={14} />}
                      >
                        Draft AI Reply
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ====================================================================
            MODULE G: QR JOIN & COUNTER STAND EXPERIENCE
            ==================================================================== */}
        {activeTab === 'qr' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 'var(--space-8)',
              alignItems: 'start',
            }}
          >
            {/* Visual Acrylic Counter Stand */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  width: 320,
                  backgroundColor: '#FFFFFF',
                  borderRadius: '16px',
                  border: '1px solid var(--color-border)',
                  boxShadow: '0 20px 40px -15px rgba(0,0,0,0.15)',
                  padding: '24px 20px',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                {/* Stand Header */}
                <div style={{ width: 44, height: 44, borderRadius: '50%', backgroundColor: 'var(--color-primary-subtle)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                  <Coffee size={24} />
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-text-primary)', margin: '0 0 4px' }}>
                  The Roasted Bean
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: '0 0 16px' }}>
                  {qrPlacement}
                </p>

                {/* QR Code Container */}
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    padding: '16px',
                    borderRadius: '16px',
                    border: '2px solid var(--color-border)',
                    boxShadow: 'var(--shadow-subtle)',
                    marginBottom: '16px',
                  }}
                >
                  <QrCode size={160} color="#0F172A" />
                </div>

                <div
                  style={{
                    backgroundColor: 'var(--color-primary-subtle)',
                    color: 'var(--color-primary)',
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '12px',
                    fontWeight: 700,
                    marginBottom: '8px',
                  }}
                >
                  🎁 {qrIncentive}
                </div>

                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                  Point camera to join • No app download required
                </div>
              </div>
            </div>

            {/* QR Customizer & Phone Scan Simulator */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--color-border)',
                padding: 'var(--space-8)',
              }}
            >
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                Counter & Table QR Customizer
              </span>
              <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, margin: '8px 0 12px' }}>
                Frictionless in-store customer onboarding
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '24px' }}>
                Generate branch-specific QR counter displays and table tent cards. Customers point their smartphone camera to instantly create their digital loyalty card in under 5 seconds.
              </p>

              {/* Placement selection */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  Stand Placement Location:
                </label>
                <select
                  value={qrPlacement}
                  onChange={(e) => setQrPlacement(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    fontSize: 'var(--font-size-sm)',
                  }}
                >
                  <option value="Counter Register Stand #1">Counter Register Stand #1 (Main Cashier)</option>
                  <option value="Table Tent #4">Table Tent #4 (Indoor Seating)</option>
                  <option value="Takeaway Pickup Window">Takeaway Pickup Window</option>
                  <option value="Outdoor Patio Bar">Outdoor Patio Bar</option>
                </select>
              </div>

              {/* Incentive selection */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  Welcome Join Incentive:
                </label>
                <select
                  value={qrIncentive}
                  onChange={(e) => setQrIncentive(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    fontSize: 'var(--font-size-sm)',
                  }}
                >
                  <option value="1 Free Welcome Stamp">1 Free Welcome Stamp (Instant Punch)</option>
                  <option value="10% Off First Beverage">10% Off First Beverage</option>
                  <option value="Free Mini Biscotti with Coffee">Free Mini Biscotti with Coffee</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    setQrScanStep(1);
                    setActiveModal('qr-scan-flow');
                  }}
                  leftIcon={<Smartphone size={16} />}
                >
                  Simulate Customer Phone Scan Flow
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => triggerToast('High-resolution printable PDF mockup generated for counter stand!')}
                >
                  Print Acrylic Stand (PDF)
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            MODULE H: MULTI-BRANCH & STAFF MANAGEMENT
            ==================================================================== */}
        {activeTab === 'branches' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--color-border)',
                padding: 'var(--space-6)',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-4)' }}>
                <div>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                    Multi-Branch & Role-Based Access Control
                  </span>
                  <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, margin: '6px 0 8px' }}>
                    Storefronts & Staff Operations
                  </h2>
                  <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                    Manage multiple locations with individual registers while customers carry a single universal loyalty pass across all your stores.
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="md"
                  onClick={() => setActiveModal('add-staff')}
                  leftIcon={<Plus size={16} />}
                >
                  Add Simulated Staff
                </Button>
              </div>
            </div>

            {/* Branches Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: 'var(--space-6)',
              }}
            >
              {branches.map((b) => {
                const isCurrentActive = b.id === activeBranchId;
                return (
                  <div
                    key={b.id}
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-card)',
                      border: '1px solid',
                      borderColor: isCurrentActive ? 'var(--color-primary)' : 'var(--color-border)',
                      padding: 'var(--space-6)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      boxShadow: isCurrentActive ? '0 4px 16px rgba(79, 107, 255, 0.12)' : 'none',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, margin: 0 }}>
                          {b.name}
                        </h3>
                        {isCurrentActive ? (
                          <span style={{ fontSize: '11px', fontWeight: 700, color: '#FFFFFF', backgroundColor: 'var(--color-primary)', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>
                            ACTIVE IN DEMO
                          </span>
                        ) : (
                          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-success-text)', backgroundColor: 'var(--color-success-subtle)', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>
                            ONLINE
                          </span>
                        )}
                      </div>

                      <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>
                        {b.address}
                      </div>

                      <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '14px' }}>
                        {b.hours} • {b.terminals} Cashier Terminals • {b.staffCount} Staff Members
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', marginTop: 'var(--space-4)' }}>
                      {!isCurrentActive ? (
                        <Button
                          variant="outline"
                          size="sm"
                          style={{ flex: 1 }}
                          onClick={() => {
                            setActiveBranchId(b.id);
                            triggerToast(`Switched active terminal location to ${b.name}!`);
                          }}
                        >
                          Select as Active
                        </Button>
                      ) : (
                        <div style={{ flex: 1, fontSize: '12px', color: 'var(--color-primary)', fontWeight: 700, display: 'flex', alignItems: 'center' }}>
                          ✓ Current active branch
                        </div>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setModalBranch(b);
                          setActiveModal('branch-details');
                        }}
                      >
                        Details
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Staff Members Table */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-card)',
                border: '1px solid var(--color-border)',
                overflowX: 'auto',
                boxShadow: 'var(--shadow-subtle)',
              }}
            >
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, margin: 0 }}>
                  Staff Members & Access Permissions
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  Total {staff.length} staff members enrolled
                </span>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 600 }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--color-bg)', borderBottom: '1px solid var(--color-border)', fontSize: '12px', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                    <th style={{ padding: '12px 16px' }}>Staff Name</th>
                    <th style={{ padding: '12px 16px' }}>Email</th>
                    <th style={{ padding: '12px 16px' }}>Role</th>
                    <th style={{ padding: '12px 16px' }}>Assigned Branch</th>
                    <th style={{ padding: '12px 16px' }}>Shift</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map((s) => (
                    <tr
                      key={s.id}
                      style={{
                        borderBottom: '1px solid var(--color-border-subtle)',
                        fontSize: 'var(--font-size-sm)',
                      }}
                    >
                      <td style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                        {s.name}
                      </td>
                      <td style={{ padding: '14px 16px', color: 'var(--color-text-secondary)', fontFamily: 'monospace' }}>
                        {s.email}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor:
                              s.role === 'Owner / Admin'
                                ? 'var(--color-primary-subtle)'
                                : s.role === 'Store Manager'
                                ? '#FEF3C7'
                                : 'var(--color-surface-muted)',
                            color:
                              s.role === 'Owner / Admin'
                                ? 'var(--color-primary)'
                                : s.role === 'Store Manager'
                                ? '#92400E'
                                : 'var(--color-text-primary)',
                          }}
                        >
                          {s.role}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', color: 'var(--color-text-secondary)' }}>
                        {s.branchName}
                      </td>
                      <td style={{ padding: '14px 16px', color: 'var(--color-text-muted)' }}>
                        {s.shift}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ====================================================================
            BOTTOM CTA / EXIT PLAYGROUND BAR
            ==================================================================== */}
        <div
          style={{
            marginTop: 'var(--space-12)',
            padding: 'var(--space-8)',
            borderRadius: 'var(--radius-card)',
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--color-border)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--space-4)',
          }}
        >
          <div>
            <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, margin: '0 0 4px' }}>
              Ready to launch your own store's loyalty program?
            </h3>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', margin: 0 }}>
              Apply for your verified business workspace and set up custom digital loyalty cards in days.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
            <Button
              variant="outline"
              size="md"
              onClick={() => onNavigate('contact')}
            >
              Contact Sales
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => onNavigate('get-started')}
              rightIcon={<ArrowRight size={16} />}
            >
              Get Started with Reployty
            </Button>
          </div>
        </div>
      </div>

      {/* ======================================================================
          MODALS & DRAWERS (ALL CONTROLS WORKING)
          ====================================================================== */}

      {/* MODAL 1: CUSTOMER PROFILE & ACTIVITY DRAWER */}
      {activeModal === 'customer-profile' && modalCustomer && (
        <Modal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          title={`Customer Profile: ${modalCustomer.name}`}
          maxWidth="620px"
          footer={
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  handleAwardStamp(modalCustomer.id);
                  setModalCustomer({ ...modalCustomer, stamps: modalCustomer.stamps + 1 });
                }}
                leftIcon={<Plus size={14} />}
              >
                Award Stamp to {modalCustomer.name.split(' ')[0]}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setActiveModal(null)}>
                Close
              </Button>
            </div>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Top overview */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
              <div>
                <div style={{ fontSize: '18px', fontWeight: 800 }}>{modalCustomer.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontFamily: 'monospace' }}>
                  {modalCustomer.phone}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-primary)' }}>
                  {modalCustomer.stamps} / {modalCustomer.maxStamps} Stamps
                </div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  {modalCustomer.points} Points • {modalCustomer.totalSpend} Total Spend
                </div>
              </div>
            </div>

            {/* Private Staff Notes (Editable in demo!) */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
                Private Staff Notes:
              </label>
              <textarea
                value={editingStaffNote}
                onChange={(e) => setEditingStaffNote(e.target.value)}
                rows={3}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  fontSize: 'var(--font-size-sm)',
                  fontFamily: 'inherit',
                }}
              />
              <div style={{ marginTop: '6px', display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSaveCustomerNote(modalCustomer.id)}
                >
                  Save Note (Demo Memory)
                </Button>
              </div>
            </div>

            {/* Visit History Log */}
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px' }}>
                Visit & Stamping Activity Timeline:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
                {modalCustomer.history.map((h) => (
                  <div
                    key={h.id}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--color-bg)',
                      border: '1px solid var(--color-border-subtle)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{h.action}</div>
                      <div style={{ color: 'var(--color-text-muted)', fontSize: '11px' }}>{h.date}</div>
                    </div>
                    {h.amount && <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{h.amount}</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL 2: ADD SIMULATED CUSTOMER */}
      {activeModal === 'add-customer' && (
        <Modal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          title="Add Simulated Customer to Demo CRM"
          maxWidth="480px"
        >
          <form onSubmit={handleAddCustomerSubmit}>
            {newCustomerError && (
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FCA5A5',
                  color: 'var(--color-danger)',
                  fontSize: '13px',
                  marginBottom: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <AlertCircle size={16} />
                <span>{newCustomerError}</span>
              </div>
            )}

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
                Customer Full Name *
              </label>
              <Input
                placeholder="e.g. Maya Lin"
                value={newCustomerName}
                onChange={(e) => setNewCustomerName(e.target.value)}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
                Phone Number *
              </label>
              <Input
                placeholder="e.g. +1 (555) 789-0123"
                value={newCustomerPhone}
                onChange={(e) => setNewCustomerPhone(e.target.value)}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
                Initial Cohort Tag:
              </label>
              <select
                value={newCustomerTag}
                onChange={(e) => setNewCustomerTag(e.target.value as any)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  fontSize: 'var(--font-size-sm)',
                }}
              >
                <option value="New Member">New Member</option>
                <option value="Consistent Regular">Consistent Regular</option>
                <option value="VIP Regular">VIP Regular</option>
                <option value="At-Risk">At-Risk</option>
              </select>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
                Starting Stamp Balance: ({newCustomerStamps} / 10)
              </label>
              <input
                type="range"
                min={0}
                max={10}
                value={newCustomerStamps}
                onChange={(e) => setNewCustomerStamps(parseInt(e.target.value, 10))}
                style={{ width: '100%' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <Button type="button" variant="outline" size="md" onClick={() => setActiveModal(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md">
                Create Customer
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL 3: REWARD DETAILS & TERMS */}
      {activeModal === 'reward-details' && modalReward && (
        <Modal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          title={`Reward Voucher: ${modalReward.title}`}
          maxWidth="500px"
          footer={
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <Button variant="outline" size="sm" onClick={() => setActiveModal(null)}>
                Close
              </Button>
              {modalReward.status === 'READY' && (
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => {
                    handleRedeemReward(modalReward);
                  }}
                  leftIcon={<CheckCircle size={14} />}
                >
                  Burn Voucher Now
                </Button>
              )}
            </div>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                Single-Use Cashier Verification PIN
              </div>
              <div style={{ fontSize: '32px', fontWeight: 800, letterSpacing: '4px', color: 'var(--color-primary)', fontFamily: 'monospace' }}>
                {modalReward.pin}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                Presents on customer's phone at checkout • Burned upon redemption
              </div>
            </div>

            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>Description:</div>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', margin: 0 }}>
                {modalReward.description}
              </p>
            </div>

            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>Terms & Validity:</div>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', margin: 0 }}>
                {modalReward.terms}
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-text-muted)' }}>
              <span>Required: {modalReward.stampsRequired} Stamps</span>
              <span>Expires in {modalReward.expiryDays} days</span>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL 4: REDEEM SUCCESS CONFIRMATION */}
      {activeModal === 'redeem-success' && (
        <Modal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          title="Voucher Successfully Burned!"
          maxWidth="460px"
          footer={
            <Button variant="primary" size="md" style={{ width: '100%' }} onClick={() => setActiveModal(null)}>
              Done
            </Button>
          }
        >
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', backgroundColor: 'var(--color-success-subtle)', color: 'var(--color-success-text)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <CheckCircle size={32} />
            </div>
            <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, margin: '0 0 8px' }}>
              {activeRedeemedTitle || 'Reward Redeemed'}
            </h3>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: '0 0 16px' }}>
              The single-use PIN token has been invalidated in demo memory. Attributed to {activeBranch.name}. Customer loyalty audit log has been updated.
            </p>
            <div style={{ padding: '8px 12px', borderRadius: '8px', backgroundColor: 'var(--color-bg)', fontSize: '12px', color: 'var(--color-text-muted)' }}>
              Security guarantee: Zero PostgreSQL production balances were modified.
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL 5: REVIEW DETAIL & AI GENERATOR */}
      {activeModal === 'review-detail' && modalReview && (
        <Modal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          title={`Review from ${modalReview.author}`}
          maxWidth="560px"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Review Quote */}
            <div style={{ padding: '14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <div style={{ display: 'flex', gap: '2px' }}>
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star
                      key={s}
                      size={14}
                      color={s < modalReview.rating ? '#F59E0B' : '#CBD5E1'}
                      fill={s < modalReview.rating ? '#F59E0B' : 'none'}
                    />
                  ))}
                </div>
                <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{modalReview.customerCohort}</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--color-text-primary)', fontStyle: 'italic', margin: 0 }}>
                "{modalReview.comment}"
              </p>
            </div>

            {/* AI Generator Controls */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label style={{ fontSize: '13px', fontWeight: 700 }}>
                  Choose AI Response Tone:
                </label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {(['friendly', 'professional', 'promotional'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setAiReviewTone(t)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: aiReviewTone === t ? 700 : 500,
                        backgroundColor: aiReviewTone === t ? 'var(--color-primary)' : 'var(--color-bg)',
                        color: aiReviewTone === t ? '#FFFFFF' : 'var(--color-text-secondary)',
                        border: '1px solid var(--color-border)',
                        cursor: 'pointer',
                        textTransform: 'capitalize',
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                loading={isGeneratingAi}
                onClick={() => handleGenerateAiReply(modalReview, aiReviewTone)}
                leftIcon={<Sparkles size={14} />}
                style={{ width: '100%', marginBottom: '12px' }}
              >
                Generate Response Draft with AI
              </Button>

              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                Response Text (Review or Edit before saving):
              </label>
              <textarea
                value={editableAiDraft}
                onChange={(e) => setEditableAiDraft(e.target.value)}
                placeholder="Click 'Generate Response Draft with AI' or type your response here..."
                rows={4}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  fontSize: 'var(--font-size-sm)',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <Button variant="outline" size="md" onClick={() => setActiveModal(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                disabled={!editableAiDraft.trim()}
                onClick={() => handleSaveReviewDraft(modalReview.id)}
              >
                Save Draft (Demo Memory)
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL 6: QR SCAN & CUSTOMER JOIN JOURNEY */}
      {activeModal === 'qr-scan-flow' && (
        <Modal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          title="Customer Mobile Experience: Scan-to-Join"
          maxWidth="480px"
        >
          {qrScanStep === 1 && (
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', backgroundColor: 'var(--color-primary-subtle)', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <Smartphone size={32} />
              </div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, margin: '0 0 6px' }}>
                Step 1: Customer Points Phone Camera
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: '0 0 20px' }}>
                Customer scans the acrylic stand at {qrPlacement}. The phone opens the instant web pass URL: <code>reployty.com/join/demo-cafe</code>.
              </p>
              <Button variant="primary" size="md" style={{ width: '100%' }} onClick={() => setQrScanStep(2)}>
                Simulate Camera Scan Detected
              </Button>
            </div>
          )}

          {qrScanStep === 2 && (
            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, margin: '0 0 6px' }}>
                Step 2: Instant Join Screen
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
                Enter customer details below. No password creation, app install, or email verification needed!
              </p>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                  Customer Name:
                </label>
                <Input value={qrScanName} onChange={(e) => setQrScanName(e.target.value)} />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                  Mobile Phone Number:
                </label>
                <Input value={qrScanPhone} onChange={(e) => setQrScanPhone(e.target.value)} />
              </div>

              <Button variant="primary" size="md" style={{ width: '100%' }} onClick={() => setQrScanStep(3)}>
                Join Loyalty Program & Claim {qrIncentive}
              </Button>
            </div>
          )}

          {qrScanStep === 3 && (
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', backgroundColor: 'var(--color-success-subtle)', color: 'var(--color-success-text)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                <CheckCircle size={32} />
              </div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, margin: '0 0 6px' }}>
                Step 3: Digital Pass Activated!
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: '0 0 20px' }}>
                {qrScanName}'s pass is now live with 1 Welcome Stamp! Would you like to view this customer in the Demo Café CRM?
              </p>
              <Button variant="primary" size="md" style={{ width: '100%' }} onClick={handleCompleteQrScan}>
                Add {qrScanName} to Demo CRM
              </Button>
            </div>
          )}
        </Modal>
      )}

      {/* MODAL 7: BRANCH DETAILS */}
      {activeModal === 'branch-details' && modalBranch && (
        <Modal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          title={`Branch Details: ${modalBranch.name}`}
          maxWidth="500px"
          footer={
            <Button variant="outline" size="sm" onClick={() => setActiveModal(null)}>
              Close
            </Button>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              <strong>Physical Address:</strong> {modalBranch.address}
            </div>
            <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              <strong>Store Operating Hours:</strong> {modalBranch.hours}
            </div>
            <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              <strong>Hardware Configuration:</strong> {modalBranch.terminals} counter register terminals assigned
            </div>
            <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              <strong>Assigned Staff:</strong> {modalBranch.staffCount} staff members actively scheduled
            </div>
            <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: 'var(--color-bg)', fontSize: '12px', color: 'var(--color-text-muted)' }}>
              All branches share the same digital pass. When a guest earns a stamp here, it syncs immediately across all Demo Café locations.
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL 8: ADD SIMULATED STAFF */}
      {activeModal === 'add-staff' && (
        <Modal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          title="Add Staff Member (Simulated Access)"
          maxWidth="480px"
        >
          <form onSubmit={handleAddStaffSubmit}>
            {newStaffError && (
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FCA5A5',
                  color: 'var(--color-danger)',
                  fontSize: '13px',
                  marginBottom: '14px',
                }}
              >
                {newStaffError}
              </div>
            )}

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
                Full Name *
              </label>
              <Input
                placeholder="e.g. Alex Morgan"
                value={newStaffName}
                onChange={(e) => setNewStaffName(e.target.value)}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
                Staff Email Address *
              </label>
              <Input
                placeholder="alex@democafe.example.com"
                value={newStaffEmail}
                onChange={(e) => setNewStaffEmail(e.target.value)}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
                Role & Permission Level:
              </label>
              <select
                value={newStaffRole}
                onChange={(e) => setNewStaffRole(e.target.value as any)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  fontSize: 'var(--font-size-sm)',
                }}
              >
                <option value="Cashier">Cashier (Terminal Stamping & Redemptions only)</option>
                <option value="Head Barista">Head Barista (Terminal + Menu Items)</option>
                <option value="Store Manager">Store Manager (Terminal, CRM, Reports, AI Reviews)</option>
              </select>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
                Assigned Storefront Branch:
              </label>
              <select
                value={newStaffBranchId}
                onChange={(e) => setNewStaffBranchId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  fontSize: 'var(--font-size-sm)',
                }}
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <Button type="button" variant="outline" size="md" onClick={() => setActiveModal(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md">
                Add Staff Member
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL 9: ENLARGED PASS BARCODE */}
      {activeModal === 'barcode-enlarge' && (
        <Modal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          title="Cashier Scanner Barcode"
          maxWidth="380px"
          footer={
            <Button variant="primary" size="md" style={{ width: '100%' }} onClick={() => setActiveModal(null)}>
              Done
            </Button>
          }
        >
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <div style={{ display: 'inline-flex', padding: '16px', backgroundColor: '#FFFFFF', borderRadius: '16px', border: '2px solid var(--color-border)', marginBottom: '14px' }}>
              <QrCode size={200} color="#0F172A" />
            </div>
            <div style={{ fontSize: '13px', fontWeight: 700, fontFamily: 'monospace', color: 'var(--color-text-primary)' }}>
              REP-PASS-{activeCustomer.id.toUpperCase()}-SECURE
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '6px' }}>
              High-contrast mode for laser or camera barcode readers
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
