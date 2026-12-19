import React from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  FolderKanban,
  Users,
  Wallet,
  UserPlus,
  TrendingUp,
  PhoneCall,
  Calendar,
  AlertCircle,
  Clock,
  ArrowRight,
  CheckCircle2,
  Bell,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { REVENUE_SERIES } from '../../data/seedData';
import { PageHeader } from '../../components/shared/PageHeader';
import { KpiCard } from '../../components/shared/KpiCard';
import {
  Card,
  CardHeader,
  Button,
  Badge,
  StatusBadge,
  WaitingBadge,
  ProgressBar,
  Avatar,
} from '../../components/ui';
import {
  formatCurrency,
  formatShortDate,
  relativeDueLabel,
  calcProjectProgress,
  getClientBallStatus,
  daysUntil,
} from '../../utils/formatters';

export function HomePage() {
  const navigate = useNavigate();
  const outlet = useOutletContext() || { activeModules: ['projects', 'clients', 'finance', 'hiring', 'sales'] };
  const activeModules = outlet.activeModules || ['projects', 'clients', 'finance', 'hiring', 'sales'];
  const show = (mod) => activeModules.includes(mod);

  const {
    projects,
    clients,
    invoices,
    positions,
    candidates,
    deals,
    notifications,
    activities,
  } = useAppData();

  // Derived cross-module metrics
  const activeProjects = projects.filter((p) => p.status !== 'Completed');
  const atRiskProjects = projects.filter((p) => p.status === 'At Risk');

  const allOpenApprovals = clients.flatMap((c) =>
    c.approvals
      .filter((a) => !a.resolved)
      .map((a) => ({ ...a, clientId: c.id, company: c.company }))
  );
  const waitingOnUs = allOpenApprovals.filter((a) => a.waitingOn === 'us');
  const waitingOnClient = allOpenApprovals.filter((a) => a.waitingOn === 'client');

  const paidRevenue = invoices
    .filter((i) => i.status === 'paid')
    .reduce((sum, i) => sum + i.amount, 0);
  const pendingInvoices = invoices.filter((i) => i.status === 'pending');
  const overdueInvoices = invoices.filter((i) => i.status === 'overdue');
  const pendingTotal = pendingInvoices.reduce((sum, i) => sum + i.amount, 0);
  const overdueTotal = overdueInvoices.reduce((sum, i) => sum + i.amount, 0);

  const openPositions = positions.filter((p) => p.status !== 'Paused');
  const candidatesAwaitingReview = candidates.filter((c) =>
    ['Applied', 'Screening'].includes(c.stage)
  );

  const openDeals = deals.filter((d) => !['Won', 'Lost'].includes(d.stage));
  const pipelineValue = openDeals.reduce((sum, d) => sum + d.value, 0);
  const wonValue = deals
    .filter((d) => d.stage === 'Won')
    .reduce((sum, d) => sum + d.value, 0);

  const upcomingDeadlines = [...activeProjects]
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5);

  const upcomingMeetings = [...clients]
    .filter((c) => c.nextMeeting)
    .sort((a, b) => new Date(a.nextMeeting) - new Date(b.nextMeeting))
    .slice(0, 4);

  const urgentNotifications = notifications.filter((n) => !n.read).slice(0, 4);

  const pipelineStages = ['Lead', 'Qualified', 'Proposal', 'Negotiation'].map((stage) => {
    const items = deals.filter((d) => d.stage === stage);
    return {
      stage,
      count: items.length,
      value: items.reduce((s, d) => s + d.value, 0),
    };
  });
  const maxStageValue = Math.max(1, ...pipelineStages.map((s) => s.value));

  return (
    <div>
      <PageHeader
        eyebrow="Saturday, December 19, 2026 · Unified Command Center"
        title="Good evening, Ananya"
        description="Everything requiring your attention across Projects, Clients, Finance, Hiring, and Sales — in one home."
        actions={
          <>
            <Button
              variant="secondary"
              icon={Users}
              onClick={() => navigate('/clients')}
            >
              Client Directory
            </Button>
            <Button
              variant="dark"
              icon={PhoneCall}
              onClick={() => navigate('/clients/cl-northwind/call')}
            >
              Prep Northwind Call (10m)
            </Button>
          </>
        }
      />

      {/* Immediate Attention Strip */}
      <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        <button
          type="button"
          onClick={() => navigate('/clients/cl-northwind/call')}
          className="group flex items-center gap-3.5 rounded-card border border-red-200 bg-red-50/70 p-4 text-left transition hover:border-red-300 hover:bg-red-50 focus-ring"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-xs">
            <PhoneCall className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-red-700">
                Call in 10 mins
              </span>
            </div>
            <p className="truncate text-sm font-semibold text-ink">
              Northwind Labs · Elena Vance
            </p>
            <p className="truncate text-xs text-ink-secondary">
              Open 1-screen call brief across all 5 modules
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-red-600 transition group-hover:translate-x-0.5 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/clients')}
          className="group flex items-center gap-3.5 rounded-card border border-amber-200 bg-amber-50/70 p-4 text-left transition hover:border-amber-300 hover:bg-amber-50 focus-ring"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
              Ball in Court
            </p>
            <p className="text-sm font-semibold text-ink tabular-nums">
              {waitingOnUs.length} waiting on us · {waitingOnClient.length} on client
            </p>
            <p className="truncate text-xs text-ink-secondary">
              {allOpenApprovals.length} pending client approvals total
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-amber-700 transition group-hover:translate-x-0.5 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/finance')}
          className="group flex items-center gap-3.5 rounded-card border border-surface-border bg-white p-4 text-left shadow-xs transition hover:border-surface-border-strong hover:shadow-sm focus-ring"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-xs">
            <Wallet className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">
              Billing Attention
            </p>
            <p className="text-sm font-semibold text-ink tabular-nums">
              {overdueInvoices.length} overdue ({formatCurrency(overdueTotal)})
            </p>
            <p className="truncate text-xs text-ink-secondary tabular-nums">
              Plus {pendingInvoices.length} pending ({formatCurrency(pendingTotal)})
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-ink-muted transition group-hover:translate-x-0.5 shrink-0" />
        </button>
      </div>

      {/* 5-Module KPI Strip */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {show('projects') && (
          <KpiCard
            label="Active Projects"
            value={activeProjects.length}
            subtext={`${atRiskProjects.length} at risk · ${projects.length} total`}
            icon={FolderKanban}
            tone={atRiskProjects.length > 0 ? 'warning' : 'primary'}
            onClick={() => navigate('/projects')}
          />
        )}
        {show('clients') && (
          <KpiCard
            label="Pending Approvals"
            value={allOpenApprovals.length}
            subtext={`${waitingOnUs.length} waiting on us`}
            icon={Users}
            tone={waitingOnUs.length > 0 ? 'danger' : 'success'}
            onClick={() => navigate('/clients')}
          />
        )}
        {show('finance') && (
          <KpiCard
            label="Collected Revenue"
            value={formatCurrency(paidRevenue, { compact: true })}
            trend="+14.2%"
            subtext={`${pendingInvoices.length + overdueInvoices.length} open invoices`}
            icon={Wallet}
            tone="success"
            onClick={() => navigate('/finance')}
          />
        )}
        {show('hiring') && (
          <KpiCard
            label="Open Positions"
            value={openPositions.length}
            subtext={`${candidatesAwaitingReview.length} awaiting review`}
            icon={UserPlus}
            tone="info"
            onClick={() => navigate('/hiring')}
          />
        )}
        {show('sales') && (
          <KpiCard
            label="Sales Pipeline"
            value={formatCurrency(pipelineValue, { compact: true })}
            trend="+22%"
            subtext={`${openDeals.length} active · ${formatCurrency(wonValue, { compact: true })} won`}
            icon={TrendingUp}
            tone="primary"
            onClick={() => navigate('/sales')}
          />
        )}
      </div>

      {/* Row: Revenue Overview + Sales Pipeline */}
      <div className="mb-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Revenue vs Expenses Overview"
            subtitle="6-month financial performance across client retainers & milestones"
            action={
              <Button size="xs" variant="ghost" onClick={() => navigate('/finance')}>
                Open Finance <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            }
          />
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_SERIES} margin={{ top: 6, right: 12, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="homeRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="homeExpGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#94A3B8" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#94A3B8" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F4" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => `$${v / 1000}k`}
                  tick={{ fontSize: 12, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E6E8EE',
                    boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#4F46E5" strokeWidth={2.2} fill="url(#homeRevGrad)" />
                <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#64748B" strokeWidth={1.8} strokeDasharray="4 4" fill="url(#homeExpGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Sales Pipeline Overview"
            subtitle="Active opportunity value by deal stage"
            action={
              <Button size="xs" variant="ghost" onClick={() => navigate('/sales')}>
                Pipeline <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            }
          />
          <div className="space-y-4">
            {pipelineStages.map((s) => (
              <div key={s.stage}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">
                    {s.stage}{' '}
                    <span className="text-ink-muted font-normal">({s.count})</span>
                  </span>
                  <span className="font-semibold text-ink tabular-nums">
                    {formatCurrency(s.value)}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all duration-300"
                    style={{
                      width: `${Math.max(8, Math.round((s.value / maxStageValue) * 100))}%`,
                      opacity: s.stage === 'Lead' ? 0.45 : s.stage === 'Qualified' ? 0.65 : s.stage === 'Proposal' ? 0.85 : 1,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between rounded-lg border border-surface-border bg-surface-muted/60 px-3.5 py-2.5">
            <div>
              <p className="text-[11px] font-medium text-ink-muted">Total Active Pipeline</p>
              <p className="text-base font-semibold text-ink tabular-nums">
                {formatCurrency(pipelineValue)}
              </p>
            </div>
            <Badge tone="success" dot>
              {formatCurrency(wonValue, { compact: true })} Won
            </Badge>
          </div>
        </Card>
      </div>

      {/* Row: Upcoming Meetings, Upcoming Deadlines, Hiring Snapshot */}
      <div className="mb-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader
            title="Upcoming Meetings"
            subtitle="Jump straight into each client's call brief"
            action={<Calendar className="h-4 w-4 text-ink-muted" />}
          />
          <div className="space-y-2.5">
            {upcomingMeetings.map((c, idx) => {
              const ball = getClientBallStatus(c.approvals);
              return (
                <div
                  key={c.id}
                  className="flex flex-col gap-2 rounded-lg border border-surface-border p-3 transition hover:border-surface-border-strong"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{c.company}</p>
                      <p className="truncate text-xs text-ink-muted">{c.nextMeetingTitle}</p>
                    </div>
                    <Badge tone={idx === 0 ? 'danger' : 'info'} size="xs">
                      {c.nextMeetingCountdown}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <WaitingBadge owner={ball.primary} count={ball.primary === 'us' ? ball.waitingOnUs : ball.waitingOnClient} size="xs" />
                    <Button
                      size="xs"
                      variant={idx === 0 ? 'primary' : 'secondary'}
                      onClick={() => navigate(`/clients/${c.id}/call`)}
                    >
                      Call Brief
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Upcoming Deadlines"
            subtitle="Soonest active project milestones"
            action={
              <Button size="xs" variant="ghost" onClick={() => navigate('/projects')}>
                All <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            }
          />
          <div className="space-y-3">
            {upcomingDeadlines.map((p) => {
              const pct = calcProjectProgress(p);
              const client = clients.find((c) => c.id === p.clientId);
              const d = daysUntil(p.deadline);
              return (
                <div
                  key={p.id}
                  onClick={() => navigate('/projects')}
                  className="cursor-pointer rounded-lg border border-surface-border p-3 transition hover:bg-surface-hover"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{p.name}</p>
                      <p className="text-xs text-ink-muted">{client?.company || 'Internal'}</p>
                    </div>
                    <Badge tone={d !== null && d <= 5 ? 'danger' : 'neutral'} size="xs" icon={Clock}>
                      {relativeDueLabel(p.deadline)}
                    </Badge>
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <ProgressBar value={pct} tone="auto" showLabel size="xs" />
                    <StatusBadge status={p.status} size="xs" />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Candidates Awaiting Review"
            subtitle="Pipeline actions needed across open roles"
            action={
              <Button size="xs" variant="ghost" onClick={() => navigate('/hiring')}>
                Hiring <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            }
          />
          <div className="space-y-2.5">
            {candidatesAwaitingReview.slice(0, 5).map((cand) => (
              <div
                key={cand.id}
                onClick={() => navigate('/hiring')}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-surface-border p-2.5 transition hover:bg-surface-hover"
              >
                <Avatar name={cand.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{cand.name}</p>
                  <p className="truncate text-xs text-ink-muted">{cand.role}</p>
                </div>
                <StatusBadge status={cand.stage} size="xs" />
              </div>
            ))}
            {candidatesAwaitingReview.length === 0 && (
              <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                All candidates reviewed!
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Row: Important Notifications + Recent Activities */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Important Notifications"
            subtitle="Unread alerts prioritized by urgency"
            action={<Bell className="h-4 w-4 text-ink-muted" />}
          />
          <div className="divide-y divide-surface-border">
            {urgentNotifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => navigate(n.link)}
                className="flex w-full items-start gap-3 py-3 text-left transition hover:bg-surface-hover/80 -mx-2 px-2 rounded-lg"
              >
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                    n.severity === 'danger'
                      ? 'bg-red-600'
                      : n.severity === 'warning'
                      ? 'bg-amber-500'
                      : 'bg-brand-600'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">{n.title}</p>
                  <p className="text-xs text-ink-secondary">{n.detail}</p>
                </div>
                <span className="shrink-0 text-[11px] text-ink-muted">{n.time}</span>
              </button>
            ))}
            {urgentNotifications.length === 0 && (
              <p className="py-6 text-center text-sm text-ink-muted">You’re all caught up.</p>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Recent Cross-Module Activity"
            subtitle="Live updates from Projects, Clients, Finance, Hiring & Sales"
          />
          <div className="divide-y divide-surface-border">
            {activities.slice(0, 6).map((act) => (
              <button
                key={act.id}
                type="button"
                onClick={() => navigate(act.link || '/')}
                className="flex w-full items-center gap-3 py-2.5 text-left transition hover:bg-surface-hover/80 -mx-2 px-2 rounded-lg"
              >
                <Avatar name={act.actor} size="xs" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs text-ink">
                    <span className="font-semibold">{act.actor}</span>{' '}
                    <span className="text-ink-secondary">{act.text}</span>
                  </p>
                  <p className="text-[11px] text-ink-muted capitalize">
                    {act.module} · {act.time}
                  </p>
                </div>
                <span className="text-[11px] text-ink-muted shrink-0">
                  {formatShortDate('2026-12-19')}
                </span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
