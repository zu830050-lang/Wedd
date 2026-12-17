import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  KeyRound,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildWhatsAppMessage,
  formatGuestGreeting,
  GREETING_STYLE_LABELS,
} from '../shared/greetings';
import type { GreetingStyle } from '../shared/greetings';

interface GuestItem {
  id: string;
  token: string;
  name: string;
  greetingStyle: GreetingStyle;
  familyName: string;
  customGreeting: string;
  phone: string;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  firstOpenedAt: string | null;
  lastOpenedAt: string | null;
  openCount: number;
}

interface DashboardStats {
  totalGuests: number;
  invitationsGenerated: number;
  invitationsOpened: number;
  invitationsUnopened: number;
  totalOpens: number;
  recentGuests: GuestItem[];
}

interface AdminDashboardProps {
  onNavigateHome: () => void;
}

type FilterStatus = 'all' | 'opened' | 'unopened' | 'demo';

interface GuestFormState {
  name: string;
  greetingStyle: GreetingStyle;
  familyName: string;
  customGreeting: string;
  phone: string;
}

const EMPTY_FORM: GuestFormState = {
  name: '',
  greetingStyle: 'mr_and_family',
  familyName: '',
  customGreeting: '',
  phone: '',
};

function formatTimestamp(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getInviteUrl(token: string): string {
  if (typeof window === 'undefined') return `/invite/${token}`;
  return `${window.location.origin}/invite/${token}`;
}

function buildWhatsAppHref(guest: GuestItem): string {
  const inviteUrl = getInviteUrl(guest.token);
  const message = buildWhatsAppMessage(
    {
      name: guest.name,
      greetingStyle: guest.greetingStyle,
      familyName: guest.familyName,
      customGreeting: guest.customGreeting,
    },
    inviteUrl
  );
  const encoded = encodeURIComponent(message);
  const digits = guest.phone.replace(/[^\d]/g, '');
  if (digits.length >= 7) {
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

export function AdminDashboard({ onNavigateHome }: AdminDashboardProps) {
  const [authChecking, setAuthChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);

  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [guests, setGuests] = useState<GuestItem[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalGuests: 0,
    invitationsGenerated: 0,
    invitationsOpened: 0,
    invitationsUnopened: 0,
    totalOpens: 0,
    recentGuests: [],
  });
  const [loadingGuests, setLoadingGuests] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedGuest, setSelectedGuest] = useState<GuestItem | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGuestId, setEditingGuestId] = useState<string | null>(null);
  const [formState, setFormState] = useState<GuestFormState>(EMPTY_FORM);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [busyGuestId, setBusyGuestId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = 'en';
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/admin/auth/status')
      .then(async (res) => {
        if (!res.ok) throw new Error('Unable to check admin status');
        return (await res.json()) as { needsSetup: boolean; envConfigured: boolean };
      })
      .then((data) => {
        if (cancelled) return;
        setNeedsSetup(data.needsSetup);
        setEnvConfigured(data.envConfigured);
        setAuthChecking(false);
      })
      .catch(() => {
        if (cancelled) return;
        setAuthError('Unable to reach server authentication service.');
        setAuthChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchGuests = useCallback(async (token: string) => {
    setLoadingGuests(true);
    setDashboardError(null);
    try {
      const res = await fetch('/api/admin/guests', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAuthToken(null);
        return;
      }
      if (!res.ok) {
        throw new Error('Failed to load guests');
      }
      const data = (await res.json()) as { guests: GuestItem[]; stats: DashboardStats };
      setGuests(data.guests);
      setStats(data.stats);
    } catch {
      setDashboardError('Unable to load guest records. Please refresh.');
    } finally {
      setLoadingGuests(false);
    }
  }, []);

  useEffect(() => {
    if (authToken) {
      void fetchGuests(authToken);
    }
  }, [authToken, fetchGuests]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (needsSetup) {
      if (passwordInput.trim().length < 8) {
        setAuthError('Please choose a password of at least 8 characters.');
        return;
      }
      if (passwordInput.trim() !== confirmPasswordInput.trim()) {
        setAuthError('Passwords do not match.');
        return;
      }
    } else if (!passwordInput.trim()) {
      setAuthError('Please enter your admin passcode.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setNeedsSetup(false);
      setPasswordInput('');
      setConfirmPasswordInput('');
      setAuthToken(data.token);
    } catch {
      setAuthError('Network error while authenticating.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const filteredGuests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return guests.filter((g) => {
      if (statusFilter === 'opened' && g.openCount === 0) return false;
      if (statusFilter === 'unopened' && g.openCount > 0) return false;
      if (statusFilter === 'demo' && !g.isDemo) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.familyName.toLowerCase().includes(q) ||
        g.phone.toLowerCase().includes(q) ||
        g.token.toLowerCase().includes(q)
      );
    });
  }, [guests, searchQuery, statusFilter]);

  const demoCount = useMemo(() => guests.filter((g) => g.isDemo).length, [guests]);

  const handleCopy = async (text: string, labelId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(labelId);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === labelId ? null : prev));
      }, 2000);
    } catch {
      setDashboardError('Clipboard access was blocked by your browser.');
    }
  };

  const openAddModal = () => {
    setEditingGuestId(null);
    setFormState(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (guest: GuestItem) => {
    setEditingGuestId(guest.id);
    setFormState({
      name: guest.name,
      greetingStyle: guest.greetingStyle,
      familyName: guest.familyName,
      customGreeting: guest.customGreeting,
      phone: guest.phone,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    if (!formState.name.trim()) {
      setFormError('Guest name is required.');
      return;
    }
    if (formState.greetingStyle === 'custom' && !formState.customGreeting.trim()) {
      setFormError('Please provide the custom greeting text.');
      return;
    }

    setFormSaving(true);
    setFormError(null);
    try {
      const url = editingGuestId
        ? `/api/admin/guests/${encodeURIComponent(editingGuestId)}`
        : '/api/admin/guests';
      const method = editingGuestId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(formState),
      });
      const data = (await res.json()) as { guest?: GuestItem; error?: string };
      if (!res.ok) {
        setFormError(data.error || 'Could not save guest.');
        return;
      }
      setModalOpen(false);
      await fetchGuests(authToken);
    } catch {
      setFormError('Network error while saving guest.');
    } finally {
      setFormSaving(false);
    }
  };

  const handleRegenerateToken = async (guestId: string) => {
    if (!authToken) return;
    setBusyGuestId(guestId);
    try {
      const res = await fetch(`/api/admin/guests/${encodeURIComponent(guestId)}/regenerate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        await fetchGuests(authToken);
      }
    } finally {
      setBusyGuestId(null);
    }
  };

  const handleDeleteGuest = async (guestId: string) => {
    if (!authToken) return;
    setBusyGuestId(guestId);
    try {
      const res = await fetch(`/api/admin/guests/${encodeURIComponent(guestId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        setConfirmDeleteId(null);
        if (selectedGuest?.id === guestId) {
          setSelectedGuest(null);
        }
        await fetchGuests(authToken);
      }
    } finally {
      setBusyGuestId(null);
    }
  };

  const handleSeedDemo = async () => {
    if (!authToken) return;
    setLoadingGuests(true);
    try {
      await fetch('/api/admin/demo-seed', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      await fetchGuests(authToken);
    } finally {
      setLoadingGuests(false);
    }
  };

  const handleClearDemo = async () => {
    if (!authToken) return;
    setLoadingGuests(true);
    try {
      await fetch('/api/admin/demo-clear', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (statusFilter === 'demo') setStatusFilter('all');
      await fetchGuests(authToken);
    } finally {
      setLoadingGuests(false);
    }
  };

  const livePreviewGreeting = useMemo(() => {
    return formatGuestGreeting({
      name: formState.name || 'Ahmed',
      greetingStyle: formState.greetingStyle,
      familyName: formState.familyName,
      customGreeting: formState.customGreeting,
    });
  }, [formState]);

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#FFF9F0] flex items-center justify-center p-6">
        <p className="font-display text-2xl text-[#514233]">Loading host portal...</p>
      </div>
    );
  }

  if (!authToken) {
    return (
      <div className="min-h-screen bg-[#FFF9F0] text-[#514233] flex flex-col justify-between p-4 sm:p-8">
        <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3 sm:gap-8 py-2">
          <span className="font-display text-lg sm:text-xl font-semibold text-[#514233] whitespace-nowrap shrink-0">
            Mishal &amp; Hassan
          </span>
          <button
            type="button"
            onClick={onNavigateHome}
            className="text-sm font-medium text-[#514233]/80 hover:text-[#514233] underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Invitation
          </button>
        </header>

        <main className="w-full max-w-md mx-auto my-10 rounded-2xl border border-[#D6B36A]/65 bg-[#FFF9F0] p-7 sm:p-10 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-lg bg-[#234A38]/10 flex items-center justify-center text-[#234A38]">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#514233]">
                {needsSetup ? 'Set Admin Password' : 'Private Host Portal'}
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#514233]/80 mb-6 leading-relaxed">
            {needsSetup
              ? 'Create an admin password to protect Mishal & Hassan’s guest list and invitation links.'
              : envConfigured
                ? 'Enter the configured admin passcode to manage guest invitations.'
                : 'Sign in with your admin password to manage personalized wedding invitations.'}
          </p>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium text-[#514233] mb-1.5">
                {needsSetup ? 'Create Password (min. 8 characters)' : 'Admin Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
                className="w-full min-h-[44px] rounded-lg border border-[#B89652]/45 bg-white px-3.5 py-2 text-sm text-[#514233] focus:outline-none focus:ring-2 focus:ring-[#234A38]"
                placeholder="Enter password"
                required
              />
            </div>

            {needsSetup && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-xs font-medium text-[#514233] mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  autoComplete="new-password"
                  className="w-full min-h-[44px] rounded-lg border border-[#B89652]/45 bg-white px-3.5 py-2 text-sm text-[#514233] focus:outline-none focus:ring-2 focus:ring-[#234A38]"
                  placeholder="Confirm password"
                  required
                />
              </div>
            )}

            {authError && (
              <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full min-h-[44px] rounded-lg bg-[#234A38] text-[#FFF9F0] hover:bg-[#1a382a] disabled:opacity-60 transition-colors text-sm font-medium cursor-pointer"
            >
              {authSubmitting
                ? 'Please wait...'
                : needsSetup
                  ? 'Save Password & Enter Dashboard'
                  : 'Sign In'}
            </button>
          </form>
        </main>

        <footer className="text-center text-xs text-[#514233]/60">
          Private Invitation Management · Mishal &amp; Hassan
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#514233]">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#D6B36A]/35 bg-[#FFF9F0]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-3 sm:gap-8">
          <span className="font-display text-lg sm:text-2xl font-semibold text-[#514233] whitespace-nowrap shrink-0">
            Mishal &amp; Hassan
          </span>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#514233]/80">
            <button
              type="button"
              onClick={onNavigateHome}
              className="hover:text-[#514233] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Public Preview
            </button>
            <button
              type="button"
              onClick={() => void fetchGuests(authToken)}
              className="hover:text-[#514233] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Refresh Stats
            </button>
            <button
              type="button"
              onClick={() => setAuthToken(null)}
              className="hover:text-[#514233] transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openAddModal}
              className="min-h-[44px] px-4 py-2 rounded-lg bg-[#234A38] text-[#FFF9F0] hover:bg-[#1a382a] transition-colors text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Guest</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#514233]">
              Invitation Management
            </h1>
            <p className="text-sm text-[#514233]/75 mt-1">
              Create personalized WhatsApp links and track guest invitation opens.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {demoCount === 0 ? (
              <button
                type="button"
                onClick={handleSeedDemo}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-[#B89652]/55 text-xs font-medium text-[#514233] hover:bg-[#EDE0CC]/55 transition-colors whitespace-nowrap cursor-pointer"
              >
                Load Sample Guests
              </button>
            ) : (
              <button
                type="button"
                onClick={handleClearDemo}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-[#B89652]/55 text-xs font-medium text-[#514233] hover:bg-[#EDE0CC]/55 transition-colors whitespace-nowrap cursor-pointer"
              >
                Clear Sample Guests ({demoCount})
              </button>
            )}
            <button
              type="button"
              onClick={onNavigateHome}
              className="md:hidden min-h-[44px] px-4 py-2 rounded-lg border border-[#D6B36A]/55 text-xs font-medium text-[#514233] whitespace-nowrap cursor-pointer"
            >
              Public Preview
            </button>
            <button
              type="button"
              onClick={() => setAuthToken(null)}
              className="md:hidden min-h-[44px] px-4 py-2 rounded-lg border border-[#D6B36A]/55 text-xs font-medium text-[#514233] whitespace-nowrap cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>

        {dashboardError && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {dashboardError}
          </div>
        )}

        {/* Overview KPI Strip */}
        <section aria-label="Invitation Statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-xl border border-[#D6B36A]/45 bg-white/80 p-3.5 sm:p-5">
            <p className="text-xs text-[#514233]/70">Total Guests</p>
            <p className="font-display text-2xl sm:text-4xl font-semibold text-[#514233] mt-1.5 sm:mt-2 tabular-nums">
              {stats.totalGuests}
            </p>
          </div>
          <div className="rounded-xl border border-[#D6B36A]/45 bg-white/80 p-3.5 sm:p-5">
            <p className="text-xs text-[#514233]/70">Invitations Generated</p>
            <p className="font-display text-2xl sm:text-4xl font-semibold text-[#514233] mt-1.5 sm:mt-2 tabular-nums">
              {stats.invitationsGenerated}
            </p>
          </div>
          <div className="rounded-xl border border-[#234A38]/25 bg-white/80 p-3.5 sm:p-5">
            <p className="text-xs text-[#234A38]">Invitations Opened</p>
            <p className="font-display text-2xl sm:text-4xl font-semibold text-[#234A38] mt-1.5 sm:mt-2 tabular-nums">
              {stats.invitationsOpened}
            </p>
          </div>
          <div className="rounded-xl border border-[#D6B36A]/45 bg-white/80 p-3.5 sm:p-5">
            <p className="text-xs text-[#514233]/70">Not Yet Opened</p>
            <p className="font-display text-2xl sm:text-4xl font-semibold text-[#B89652] mt-1.5 sm:mt-2 tabular-nums">
              {stats.invitationsUnopened}
            </p>
          </div>
        </section>

        {/* Search + Filter Controls */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="h-4 w-4 text-[#514233]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guest name, family, phone, or token..."
              aria-label="Search guests"
              className="w-full min-h-[44px] rounded-lg border border-[#D6B36A]/55 bg-white pl-10 pr-4 py-2 text-sm text-[#514233] focus:outline-none focus:ring-2 focus:ring-[#234A38]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#EDE0CC]/65 rounded-lg overflow-x-auto">
            {(['all', 'opened', 'unopened', ...(demoCount > 0 ? (['demo'] as const) : [])] as FilterStatus[]).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === tab
                      ? 'bg-white text-[#514233] shadow-sm'
                      : 'text-[#514233]/70 hover:text-[#514233]'
                  }`}
                >
                  {tab === 'all'
                    ? 'All Guests'
                    : tab === 'opened'
                      ? 'Opened'
                      : tab === 'unopened'
                        ? 'Not Opened'
                        : 'Sample Data'}
                </button>
              )
            )}
          </div>
        </section>

        {/* Guest Directory + Recently Added Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
          {/* Guest List */}
          <div className="xl:col-span-3 rounded-xl border border-[#D6B36A]/45 bg-white overflow-hidden">
            {loadingGuests ? (
              <div className="p-10 text-center text-sm text-[#514233]/70">Loading guests...</div>
            ) : filteredGuests.length === 0 ? (
              <div className="p-10 sm:p-14 text-center max-w-md mx-auto">
                <h2 className="font-display text-2xl font-semibold text-[#514233]">
                  {guests.length === 0 ? 'No Guests Added Yet' : 'No Matching Guests'}
                </h2>
                <p className="text-sm text-[#514233]/75 mt-2">
                  {guests.length === 0
                    ? 'Add your first guest to generate a personalized invitation link and WhatsApp message.'
                    : 'Try adjusting your search query or status filter.'}
                </p>
                {guests.length === 0 && (
                  <button
                    type="button"
                    onClick={openAddModal}
                    className="mt-6 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#234A38] text-[#FFF9F0] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add First Guest</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#D6B36A]/30 bg-[#FFF9F0]/80 text-xs font-medium text-[#514233]/75">
                        <th className="py-3.5 px-4">Guest &amp; Greeting</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Opens</th>
                        <th className="py-3.5 px-4">Last Opened</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D6B36A]/20 text-sm">
                      {filteredGuests.map((guest) => {
                        const inviteUrl = getInviteUrl(guest.token);
                        const greeting = formatGuestGreeting({
                          name: guest.name,
                          greetingStyle: guest.greetingStyle,
                          familyName: guest.familyName,
                          customGreeting: guest.customGreeting,
                        });
                        const opened = guest.openCount > 0;

                        return (
                          <tr
                            key={guest.id}
                            className="hover:bg-[#FFF9F0]/60 transition-colors align-middle"
                          >
                            <td className="py-3.5 px-4">
                              <button
                                type="button"
                                onClick={() => setSelectedGuest(guest)}
                                className="text-left group cursor-pointer"
                              >
                                <div className="font-medium text-[#514233] group-hover:underline">
                                  {greeting.en}
                                </div>
                                <div className="text-xs text-[#514233]/65 mt-0.5 flex items-center gap-2">
                                  <span>{guest.name}</span>
                                  {guest.phone && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="tabular-nums">{guest.phone}</span>
                                    </>
                                  )}
                                  {guest.isDemo && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-[#B89652]">Sample</span>
                                    </>
                                  )}
                                </div>
                              </button>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                                  opened ? 'text-[#234A38]' : 'text-[#514233]/65'
                                }`}
                              >
                                {opened ? (
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                ) : (
                                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                                <span>{opened ? 'Opened' : 'Not Opened'}</span>
                              </span>
                            </td>

                            <td className="py-3.5 px-4 text-right tabular-nums text-xs font-medium text-[#514233]">
                              {guest.openCount}
                            </td>

                            <td className="py-3.5 px-4 text-xs text-[#514233]/75 whitespace-nowrap tabular-nums">
                              {formatTimestamp(guest.lastOpenedAt)}
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => void handleCopy(inviteUrl, `link-${guest.id}`)}
                                  title="Copy Invitation Link"
                                  className="min-h-[36px] px-2.5 py-1.5 rounded-md border border-[#D6B36A]/55 text-xs font-medium text-[#514233] hover:bg-[#EDE0CC]/50 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                                >
                                  {copiedId === `link-${guest.id}` ? (
                                    <Check className="h-3.5 w-3.5 text-[#234A38]" aria-hidden="true" />
                                  ) : (
                                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  )}
                                  <span>{copiedId === `link-${guest.id}` ? 'Copied' : 'Copy Link'}</span>
                                </button>

                                <a
                                  href={buildWhatsAppHref(guest)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Send WhatsApp Message"
                                  className="min-h-[36px] px-2.5 py-1.5 rounded-md bg-[#234A38] text-[#FFF9F0] hover:bg-[#1a382a] text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>WhatsApp</span>
                                </a>

                                <a
                                  href={`/invite/${guest.token}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Preview invitation for ${guest.name}`}
                                  className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-md border border-[#D6B36A]/45 text-[#514233]/80 hover:bg-[#EDE0CC]/50"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>

                                <button
                                  type="button"
                                  onClick={() => openEditModal(guest)}
                                  aria-label={`Edit ${guest.name}`}
                                  className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-md border border-[#D6B36A]/45 text-[#514233]/80 hover:bg-[#EDE0CC]/50 cursor-pointer"
                                >
                                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>

                                {confirmDeleteId === guest.id ? (
                                  <button
                                    type="button"
                                    disabled={busyGuestId === guest.id}
                                    onClick={() => void handleDeleteGuest(guest.id)}
                                    className="min-h-[36px] px-2.5 py-1.5 rounded-md bg-red-700 text-white text-xs font-medium cursor-pointer whitespace-nowrap"
                                  >
                                    Confirm
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(guest.id)}
                                    aria-label={`Delete ${guest.name}`}
                                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-md border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-[#D6B36A]/25">
                  {filteredGuests.map((guest) => {
                    const inviteUrl = getInviteUrl(guest.token);
                    const greeting = formatGuestGreeting({
                      name: guest.name,
                      greetingStyle: guest.greetingStyle,
                      familyName: guest.familyName,
                      customGreeting: guest.customGreeting,
                    });
                    const opened = guest.openCount > 0;
                    const waMsg = buildWhatsAppMessage(
                      {
                        name: guest.name,
                        greetingStyle: guest.greetingStyle,
                        familyName: guest.familyName,
                        customGreeting: guest.customGreeting,
                      },
                      inviteUrl
                    );

                    return (
                      <div key={guest.id} className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => setSelectedGuest(guest)}
                              className="text-left font-medium text-[#514233] text-base break-words w-full"
                            >
                              {greeting.en}
                            </button>
                            <div className="text-xs text-[#514233]/70 mt-0.5 flex flex-wrap items-center gap-2">
                              <span className={opened ? 'text-[#234A38] font-medium' : ''}>
                                {opened ? `Opened (${guest.openCount})` : 'Not Opened'}
                              </span>
                              {guest.lastOpenedAt && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">{formatTimestamp(guest.lastOpenedAt)}</span>
                                </>
                              )}
                              {guest.isDemo && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[#B89652]">Sample</span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditModal(guest)}
                              aria-label={`Edit ${guest.name}`}
                              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#D6B36A]/45"
                            >
                              <Edit3 className="h-4 w-4" aria-hidden="true" />
                            </button>
                            {confirmDeleteId === guest.id ? (
                              <button
                                type="button"
                                disabled={busyGuestId === guest.id}
                                onClick={() => void handleDeleteGuest(guest.id)}
                                className="min-h-[44px] px-3 py-2 rounded-lg bg-red-700 text-white text-xs font-medium"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(guest.id)}
                                aria-label={`Delete ${guest.name}`}
                                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-red-200 text-red-700"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => void handleCopy(inviteUrl, `mlink-${guest.id}`)}
                            className="min-h-[44px] px-3 py-2 rounded-lg border border-[#D6B36A]/55 text-xs font-medium inline-flex items-center justify-center gap-1.5"
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{copiedId === `mlink-${guest.id}` ? 'Copied Link' : 'Copy Link'}</span>
                          </button>

                          <a
                            href={buildWhatsAppHref(guest)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[44px] px-3 py-2 rounded-lg bg-[#234A38] text-[#FFF9F0] text-xs font-medium inline-flex items-center justify-center gap-1.5"
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Send WhatsApp</span>
                          </a>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => void handleCopy(waMsg, `mwa-${guest.id}`)}
                            className="text-xs text-[#514233]/80 underline underline-offset-4 min-h-[36px]"
                          >
                            {copiedId === `mwa-${guest.id}` ? 'Message Copied' : 'Copy WhatsApp Message'}
                          </button>
                          <a
                            href={`/invite/${guest.token}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-[#234A38] font-medium inline-flex items-center gap-1 min-h-[36px]"
                          >
                            <span>Preview</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Right Sidebar: Selected Guest Details OR Recently Added */}
          <aside className="rounded-xl border border-[#D6B36A]/45 bg-white p-5 space-y-5">
            {selectedGuest ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#514233]">
                      Guest Details
                    </h2>
                    <p className="text-xs text-[#514233]/65 mt-0.5">{selectedGuest.name}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedGuest(null)}
                    aria-label="Close guest details"
                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-md hover:bg-[#EDE0CC]/50 cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="space-y-2 text-xs border-t border-[#D6B36A]/25 pt-3">
                  <div>
                    <span className="text-[#514233]/65 block">English Greeting</span>
                    <span className="font-medium text-[#514233]">
                      {
                        formatGuestGreeting({
                          name: selectedGuest.name,
                          greetingStyle: selectedGuest.greetingStyle,
                          familyName: selectedGuest.familyName,
                          customGreeting: selectedGuest.customGreeting,
                        }).en
                      }
                    </span>
                  </div>
                  <div>
                    <span className="text-[#514233]/65 block">Urdu Greeting</span>
                    <span dir="rtl" className="font-urdu text-sm text-[#514233] block">
                      {
                        formatGuestGreeting({
                          name: selectedGuest.name,
                          greetingStyle: selectedGuest.greetingStyle,
                          familyName: selectedGuest.familyName,
                          customGreeting: selectedGuest.customGreeting,
                        }).ur
                      }
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1 tabular-nums">
                    <div>
                      <span className="text-[#514233]/65 block">Created</span>
                      <span>{formatTimestamp(selectedGuest.createdAt)}</span>
                    </div>
                    <div>
                      <span className="text-[#514233]/65 block">Open Count</span>
                      <span>{selectedGuest.openCount}</span>
                    </div>
                    <div>
                      <span className="text-[#514233]/65 block">First Opened</span>
                      <span>{formatTimestamp(selectedGuest.firstOpenedAt)}</span>
                    </div>
                    <div>
                      <span className="text-[#514233]/65 block">Last Opened</span>
                      <span>{formatTimestamp(selectedGuest.lastOpenedAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 border-t border-[#D6B36A]/25 pt-3">
                  <span className="text-xs text-[#514233]/65 block">Unique Invitation Link</span>
                  <p className="font-mono text-[11px] break-all bg-[#FFF9F0] border border-[#D6B36A]/35 rounded-lg p-2.5 text-[#514233]">
                    {getInviteUrl(selectedGuest.token)}
                  </p>
                  <div className="grid grid-cols-1 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy(
                          buildWhatsAppMessage(
                            {
                              name: selectedGuest.name,
                              greetingStyle: selectedGuest.greetingStyle,
                              familyName: selectedGuest.familyName,
                              customGreeting: selectedGuest.customGreeting,
                            },
                            getInviteUrl(selectedGuest.token)
                          ),
                          `detail-wa-${selectedGuest.id}`
                        )
                      }
                      className="min-h-[40px] px-3 py-2 rounded-lg border border-[#D6B36A]/55 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#EDE0CC]/50 cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {copiedId === `detail-wa-${selectedGuest.id}`
                          ? 'WhatsApp Message Copied'
                          : 'Copy WhatsApp Message'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={busyGuestId === selectedGuest.id}
                      onClick={() => void handleRegenerateToken(selectedGuest.id)}
                      className="min-h-[40px] px-3 py-2 rounded-lg border border-[#B89652]/55 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#EDE0CC]/50 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Regenerate Invitation Link</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#514233]">
                  Recently Added Guests
                </h2>
                <p className="text-xs text-[#514233]/65 mt-1">
                  Click any guest row to inspect tracking timestamps or regenerate their link.
                </p>

                {stats.recentGuests.length === 0 ? (
                  <p className="text-xs text-[#514233]/65 mt-6">No recent guests yet.</p>
                ) : (
                  <ul className="mt-4 divide-y divide-[#D6B36A]/20">
                    {stats.recentGuests.map((rg) => (
                      <li key={rg.id} className="py-3">
                        <button
                          type="button"
                          onClick={() => setSelectedGuest(rg)}
                          className="w-full text-left hover:underline cursor-pointer"
                        >
                          <p className="text-sm font-medium text-[#514233]">{rg.name}</p>
                          <p className="text-xs text-[#514233]/65 mt-0.5 flex items-center gap-2 tabular-nums">
                            <span>{rg.openCount > 0 ? 'Opened' : 'Not Opened'}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatTimestamp(rg.createdAt)}</span>
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </aside>
        </div>
      </main>

      {/* Add / Edit Guest Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guest-modal-title"
          className="fixed inset-0 z-50 bg-[#514233]/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#D6B36A]/65 bg-[#FFF9F0] p-6 sm:p-8 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 id="guest-modal-title" className="font-display text-2xl sm:text-3xl font-semibold text-[#514233]">
                {editingGuestId ? 'Edit Guest' : 'Add New Guest'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg hover:bg-[#EDE0CC]/60 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveGuest} className="space-y-4">
              <div>
                <label htmlFor="guest-name" className="block text-xs font-medium text-[#514233] mb-1.5">
                  Guest Name
                </label>
                <input
                  id="guest-name"
                  type="text"
                  maxLength={80}
                  required
                  value={formState.name}
                  onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Ahmed"
                  className="w-full min-h-[44px] rounded-lg border border-[#D6B36A]/60 bg-white px-3.5 py-2 text-sm text-[#514233]"
                />
              </div>

              <div>
                <label htmlFor="greeting-style" className="block text-xs font-medium text-[#514233] mb-1.5">
                  Greeting Style
                </label>
                <select
                  id="greeting-style"
                  value={formState.greetingStyle}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      greetingStyle: e.target.value as GreetingStyle,
                    }))
                  }
                  className="w-full min-h-[44px] rounded-lg border border-[#D6B36A]/60 bg-white px-3.5 py-2 text-sm text-[#514233]"
                >
                  {(Object.keys(GREETING_STYLE_LABELS) as GreetingStyle[]).map((style) => (
                    <option key={style} value={style}>
                      {GREETING_STYLE_LABELS[style]}
                    </option>
                  ))}
                </select>
              </div>

              {formState.greetingStyle === 'custom' ? (
                <div>
                  <label htmlFor="custom-greeting" className="block text-xs font-medium text-[#514233] mb-1.5">
                    Custom Greeting Line
                  </label>
                  <input
                    id="custom-greeting"
                    type="text"
                    maxLength={160}
                    required
                    value={formState.customGreeting}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, customGreeting: e.target.value }))
                    }
                    placeholder="e.g., Chaudhary Ahmed & Family, You Are Cordially Invited"
                    className="w-full min-h-[44px] rounded-lg border border-[#D6B36A]/60 bg-white px-3.5 py-2 text-sm text-[#514233]"
                  />
                </div>
              ) : (
                <div>
                  <label htmlFor="family-name" className="block text-xs font-medium text-[#514233] mb-1.5">
                    Family Name (Optional)
                  </label>
                  <input
                    id="family-name"
                    type="text"
                    maxLength={80}
                    value={formState.familyName}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, familyName: e.target.value }))
                    }
                    placeholder="Leave blank for '& Family' or enter specific family name"
                    className="w-full min-h-[44px] rounded-lg border border-[#D6B36A]/60 bg-white px-3.5 py-2 text-sm text-[#514233]"
                  />
                </div>
              )}

              <div>
                <label htmlFor="guest-phone" className="block text-xs font-medium text-[#514233] mb-1.5">
                  WhatsApp Phone Number (Optional)
                </label>
                <input
                  id="guest-phone"
                  type="tel"
                  maxLength={30}
                  value={formState.phone}
                  onChange={(e) => setFormState((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="e.g., +923001234567"
                  className="w-full min-h-[44px] rounded-lg border border-[#D6B36A]/60 bg-white px-3.5 py-2 text-sm text-[#514233]"
                />
              </div>

              {/* Live Greeting Preview */}
              <div className="rounded-xl border border-[#D6B36A]/45 bg-white p-4 space-y-1.5">
                <p className="text-[11px] font-medium text-[#B89652]">Envelope Greeting Preview</p>
                <p className="font-display text-lg font-semibold text-[#514233]">
                  {livePreviewGreeting.en}
                </p>
                <p dir="rtl" className="font-urdu text-sm text-[#514233]/85">
                  {livePreviewGreeting.ur}
                </p>
              </div>

              {formError && (
                <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[#D6B36A]/55 text-sm font-medium text-[#514233] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSaving}
                  className="min-h-[44px] px-6 py-2 rounded-lg bg-[#234A38] text-[#FFF9F0] hover:bg-[#1a382a] disabled:opacity-60 text-sm font-medium cursor-pointer"
                >
                  {formSaving ? 'Saving...' : editingGuestId ? 'Save Changes' : 'Create Invitation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
