import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  FolderKanban,
  Users,
  Wallet,
  UserPlus,
  TrendingUp,
  Palette,
  PhoneCall,
  Search,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  SlidersHorizontal,
  Check,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useRoleFocus, ALL_MODULES } from '../hooks/useRoleFocus';
import { QuickSearchModal } from '../components/shared/QuickSearchModal';
import { NotificationsPanel } from '../components/shared/NotificationsPanel';
import { Avatar } from '../components/ui';
import { cn, getClientBallStatus } from '../utils/formatters';

const MODULE_META = {
  projects: { label: 'Projects', icon: FolderKanban, to: '/projects' },
  clients: { label: 'Clients', icon: Users, to: '/clients' },
  finance: { label: 'Finance', icon: Wallet, to: '/finance' },
  hiring: { label: 'Hiring', icon: UserPlus, to: '/hiring' },
  sales: { label: 'Sales', icon: TrendingUp, to: '/sales' },
};

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [focusMenuOpen, setFocusMenuOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { projects, clients, invoices, candidates, notifications, resetDemoData } = useAppData();
  const {
    roleId,
    preset,
    activeModules,
    isFocused,
    isModuleVisible,
    setRolePreset,
    toggleCustomModule,
    presets,
  } = useRoleFocus();

  // Ctrl+K / Cmd+K quick search
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Dynamic live badges for sidebar items
  const overdueInvoices = invoices.filter((i) => i.status === 'overdue').length;
  const waitingOnUsTotal = clients.reduce(
    (sum, c) => sum + getClientBallStatus(c.approvals).waitingOnUs,
    0
  );
  const atRiskProjects = projects.filter((p) => p.status === 'At Risk').length;
  const newApplicants = candidates.filter((c) => c.stage === 'Applied').length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const badgeCount = {
    projects: atRiskProjects || null,
    clients: waitingOnUsTotal || null,
    finance: overdueInvoices || null,
    hiring: newApplicants || null,
    sales: null,
  };

  const renderSidebarContent = (isMobile = false) => {
    const compact = collapsed && !isMobile;

    return (
      <div className="flex h-full flex-col bg-white border-r border-surface-border">
        {/* Brand header */}
        <div
          className={cn(
            'flex h-14 shrink-0 items-center border-b border-surface-border px-3',
            compact ? 'justify-center' : 'justify-between'
          )}
        >
          <NavLink to="/" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white shadow-xs">
              <Sparkles className="h-4 w-4" strokeWidth={2.2} />
            </div>
            {!compact && (
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold text-ink tracking-tight">
                  OneHome
                </p>
                <p className="truncate text-[10px] font-medium text-ink-muted">
                  Five Apps, One Home
                </p>
              </div>
            )}
          </NavLink>

          {!isMobile && !compact && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="rounded-md p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink focus-ring"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-md p-1.5 text-ink-muted hover:bg-surface-muted"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
          {/* Core section */}
          <div className="space-y-0.5">
            {!compact && (
              <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                Workspace
              </p>
            )}
            <NavItem
              to="/"
              end
              icon={Home}
              label="Home"
              compact={compact}
            />
            {preset.showCallBrief !== false && (
              <NavItem
                to="/clients/cl-northwind/call"
                icon={PhoneCall}
                label="Before Call"
                compact={compact}
                highlight
                badge="10m"
                badgeTone="danger"
              />
            )}
          </div>

          {/* 5 Modules section (filtered cleanly by role focus!) */}
          <div className="space-y-0.5">
            {!compact && (
              <div className="flex items-center justify-between px-2.5 pb-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  Modules
                </span>
                <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-ink-muted tabular-nums">
                  {activeModules.length}/5
                </span>
              </div>
            )}
            {ALL_MODULES.filter((key) => isModuleVisible(key)).map((key) => {
              const meta = MODULE_META[key];
              return (
                <NavItem
                  key={key}
                  to={meta.to}
                  icon={meta.icon}
                  label={meta.label}
                  compact={compact}
                  badge={badgeCount[key]}
                  badgeTone={key === 'finance' || key === 'clients' ? 'danger' : 'warning'}
                />
              );
            })}

            {isFocused && !compact && (
              <button
                type="button"
                onClick={() => setFocusMenuOpen(true)}
                className="mt-2 flex w-full items-center gap-2 rounded-lg border border-dashed border-brand-200 bg-brand-50/50 px-2.5 py-2 text-left text-[11px] text-brand-700 transition hover:bg-brand-50"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                <span className="leading-snug">
                  Focused on <strong>{preset.shortLabel}</strong> view ({activeModules.length}/5). Edit modules
                </span>
              </button>
            )}
          </div>

          {/* System section */}
          <div className="space-y-0.5">
            {!compact && (
              <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                Foundation
              </p>
            )}
            <NavItem
              to="/design-system"
              icon={Palette}
              label="Design System"
              compact={compact}
            />
          </div>
        </nav>

        {/* Bottom Profile & Role Switcher trigger */}
        <div className="border-t border-surface-border p-2.5 space-y-2">
          {compact ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="flex w-full items-center justify-center rounded-lg p-2 text-ink-muted hover:bg-surface-muted hover:text-ink"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setFocusMenuOpen(true)}
              className="flex w-full items-center gap-2.5 rounded-lg border border-surface-border bg-surface-muted/50 p-2 text-left transition hover:bg-surface-muted focus-ring"
            >
              <Avatar name="Ananya Sharma" size="sm" />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-xs font-semibold text-ink">Ananya Sharma</p>
                <p className="truncate text-[11px] text-ink-muted">{preset.label}</p>
              </div>
              <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-surface-canvas flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-[width] duration-200 sticky top-0 h-screen z-20',
          collapsed ? 'w-[72px]' : 'w-[244px]'
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[85vw]">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-3 border-b border-surface-border bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-ink-secondary hover:bg-surface-muted lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-9 w-full sm:w-80 items-center gap-2 rounded-lg border border-surface-border bg-surface-muted/60 px-3 text-xs text-ink-muted transition hover:border-surface-border-strong hover:bg-white focus-ring"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Search across 5 modules...</span>
              <span className="ml-auto hidden sm:inline rounded border border-surface-border bg-white px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                Ctrl K
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Role Focus Switcher pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setFocusMenuOpen((v) => !v)}
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition focus-ring',
                  isFocused
                    ? 'border-brand-200 bg-brand-50 text-brand-700'
                    : 'border-surface-border bg-white text-ink-secondary hover:bg-surface-muted'
                )}
                title="Switch role or focus navigation on specific modules"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{preset.shortLabel}</span>
                <span className="text-[11px] opacity-80 tabular-nums">
                  ({activeModules.length}/5)
                </span>
              </button>

              {focusMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setFocusMenuOpen(false)}
                  />
                  <div className="animate-modal-in fixed right-4 top-16 sm:absolute sm:right-0 sm:top-10 z-40 w-[300px] rounded-xl border border-surface-border bg-white p-3 shadow-lg">
                    <div className="mb-2 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-ink">Role Focus Navigation</p>
                        <p className="text-[11px] text-ink-muted">
                          Show only the modules a team member needs
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFocusMenuOpen(false)}
                        className="rounded p-1 text-ink-muted hover:bg-surface-muted"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1">
                      {presets.map((p) => {
                        const active = roleId === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setRolePreset(p.id);
                              setFocusMenuOpen(false);
                            }}
                            className={cn(
                              'flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition',
                              active
                                ? 'bg-brand-50 text-brand-900'
                                : 'hover:bg-surface-muted text-ink'
                            )}
                          >
                            <span
                              className={cn(
                                'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
                                active
                                  ? 'border-brand-600 bg-brand-600 text-white'
                                  : 'border-surface-border-strong bg-white'
                              )}
                            >
                              {active && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold leading-tight">{p.label}</p>
                              <p className="mt-0.5 text-[11px] text-ink-muted">{p.description}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 border-t border-surface-border pt-2.5">
                      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                        Pin Custom Modules
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {ALL_MODULES.map((key) => {
                          const enabled = activeModules.includes(key);
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => toggleCustomModule(key)}
                              className={cn(
                                'rounded-md border px-2 py-1 text-[11px] font-medium capitalize transition',
                                enabled
                                  ? 'border-brand-200 bg-brand-50 text-brand-700'
                                  : 'border-surface-border bg-white text-ink-muted hover:text-ink'
                              )}
                            >
                              {key}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-3 border-t border-surface-border pt-2 flex justify-between items-center">
                      <button
                        type="button"
                        onClick={() => {
                          resetDemoData();
                          setFocusMenuOpen(false);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-ink-muted hover:text-ink"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Reset demo data
                      </button>
                      <button
                        type="button"
                        onClick={() => setFocusMenuOpen(false)}
                        className="text-[11px] font-semibold text-brand-700 hover:underline"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Prep Call Quick Button */}
            <button
              type="button"
              onClick={() => navigate('/clients/cl-northwind/call')}
              className="hidden md:inline-flex h-8 items-center gap-1.5 rounded-lg bg-ink px-3 text-xs font-medium text-white shadow-xs transition hover:bg-slate-800 focus-ring"
            >
              <PhoneCall className="h-3.5 w-3.5 text-red-400" />
              <span>Northwind Call · 10m</span>
            </button>

            {/* Notifications */}
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-surface-border bg-white text-ink-secondary transition hover:bg-surface-muted hover:text-ink focus-ring"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifs > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white tabular-nums ring-2 ring-white">
                  {unreadNotifs}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Focused mode subtle banner */}
        {isFocused && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-100 bg-brand-50/70 px-4 py-1.5 text-xs text-brand-900 sm:px-6">
            <span>
              <strong>{preset.label}</strong> active — showing{' '}
              <strong className="capitalize">{activeModules.join(' & ')}</strong> to keep your workspace clutter-free.
            </span>
            <button
              type="button"
              onClick={() => setRolePreset('admin')}
              className="font-semibold text-brand-700 hover:underline"
            >
              Show all 5 modules
            </button>
          </div>
        )}

        {/* Route Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet context={{ activeModules, isFocused, preset, setRolePreset }} />
        </main>
      </div>

      <QuickSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  );
}

function NavItem({ to, end, icon: Icon, label, compact, badge, badgeTone = 'neutral', highlight = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      title={compact ? label : undefined}
      className={({ isActive }) =>
        cn(
          'group flex items-center rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-100 focus-ring',
          compact ? 'justify-center' : 'gap-2.5',
          isActive
            ? 'bg-brand-50 text-brand-700'
            : highlight
            ? 'bg-slate-900 text-white hover:bg-slate-800'
            : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn(
              'h-4 w-4 shrink-0',
              isActive
                ? 'text-brand-600'
                : highlight
                ? 'text-red-400'
                : 'text-ink-muted group-hover:text-ink-secondary'
            )}
            strokeWidth={1.9}
          />
          {!compact && <span className="flex-1 truncate">{label}</span>}
          {!compact && badge ? (
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums leading-none',
                highlight
                  ? 'bg-red-500/20 text-red-200 border border-red-400/30'
                  : badgeTone === 'danger'
                  ? 'bg-red-50 text-red-700'
                  : 'bg-amber-50 text-amber-800'
              )}
            >
              {badge}
            </span>
          ) : null}
        </>
      )}
    </NavLink>
  );
}
