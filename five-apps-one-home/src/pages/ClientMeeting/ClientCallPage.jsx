import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  PhoneCall,
  Mail,
  MapPin,
  MessageSquareQuote,
  AlertCircle,
  Clock,
  CheckCircle2,
  Circle,
  FolderKanban,
  Wallet,
  UserPlus,
  TrendingUp,
  Send,
  ArrowRight,
  Star,
  Plus,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import {
  Card,
  CardHeader,
  Button,
  Badge,
  StatusBadge,
  WaitingBadge,
  ProgressBar,
  Avatar,
  Select,
  Input,
  Textarea,
  EmptyState,
  Alert,
} from '../../components/ui';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  relativeDueLabel,
  calcProjectProgress,
} from '../../utils/formatters';

export function ClientCallPage() {
  const { clientId } = useParams();
  const navigate = useNavigate();

  const {
    clients,
    projects,
    invoices,
    positions,
    candidates,
    deals,
    toggleApprovalResolved,
    togglePreCallAction,
    addPreCallAction,
    markInvoiceStatus,
    sendInvoiceReminder,
    logClientMessage,
  } = useAppData();

  const activeClient =
    clients.find((c) => c.id === clientId) || clients[0];

  const [newActionText, setNewActionText] = useState('');
  const [noteText, setNoteText] = useState('');
  const [noteDirection, setNoteDirection] = useState('inbound');
  const [noteChannel, setNoteChannel] = useState('Call Note');
  const [feedback, setFeedback] = useState(null);

  const clientProjects = useMemo(
    () => projects.filter((p) => p.clientId === activeClient?.id),
    [projects, activeClient]
  );

  const clientInvoices = useMemo(
    () => invoices.filter((i) => i.clientId === activeClient?.id),
    [invoices, activeClient]
  );

  const clientPositions = useMemo(
    () => positions.filter((p) => p.clientId === activeClient?.id),
    [positions, activeClient]
  );

  const clientCandidates = useMemo(
    () => candidates.filter((c) => c.clientId === activeClient?.id),
    [candidates, activeClient]
  );

  const clientDeals = useMemo(
    () => deals.filter((d) => d.clientId === activeClient?.id),
    [deals, activeClient]
  );

  if (!activeClient) {
    return (
      <EmptyState
        title="No client selected"
        description="Add a client first to generate a call brief."
      />
    );
  }

  const waitingOnUs = activeClient.approvals.filter(
    (a) => !a.resolved && a.waitingOn === 'us'
  );
  const waitingOnClient = activeClient.approvals.filter(
    (a) => !a.resolved && a.waitingOn === 'client'
  );

  const overdueInvoices = clientInvoices.filter((i) => i.status === 'overdue');
  const pendingInvoices = clientInvoices.filter((i) => i.status === 'pending');
  const paidInvoices = clientInvoices.filter((i) => i.status === 'paid');
  const outstandingTotal = [...overdueInvoices, ...pendingInvoices].reduce(
    (sum, i) => sum + i.amount,
    0
  );

  const openDeals = clientDeals.filter((d) => !['Won', 'Lost'].includes(d.stage));
  const potentialRevenue = openDeals.reduce((sum, d) => sum + d.value, 0);

  const flash = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2600);
  };

  const handleAddAction = (e) => {
    e.preventDefault();
    if (!newActionText.trim()) return;
    addPreCallAction(activeClient.id, newActionText);
    setNewActionText('');
  };

  const handleLogNote = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    logClientMessage(activeClient.id, {
      sender: noteDirection === 'inbound' ? activeClient.name : activeClient.accountOwner,
      channel: noteChannel,
      direction: noteDirection,
      text: noteText,
      urgency: 'Medium',
    });
    setNoteText('');
    flash(
      noteDirection === 'inbound'
        ? 'Updated latest client message at top of brief.'
        : 'Logged outbound note to communication timeline.'
    );
  };

  const preCallDoneCount = activeClient.preCallActions.filter((a) => a.done).length;

  return (
    <div className="space-y-5">
      {/* Compact Sticky-Style Client Context Header */}
      <div className="rounded-card border border-surface-border bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5 min-w-0">
            <Avatar name={activeClient.company} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="danger" icon={PhoneCall} size="xs" className="font-semibold">
                  Before the Client Call · {activeClient.nextMeetingCountdown}
                </Badge>
                <StatusBadge status={activeClient.health} size="xs" />
                <Badge tone="neutral" size="xs">{activeClient.tier} Tier</Badge>
              </div>
              <h1 className="mt-1.5 text-xl font-semibold tracking-tight text-ink">
                {activeClient.company}{' '}
                <span className="font-normal text-ink-muted">— {activeClient.nextMeetingTitle}</span>
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary">
                <span className="font-medium text-ink">
                  {activeClient.name} ({activeClient.role})
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5 text-ink-muted" />
                  {activeClient.email}
                </span>
                <span className="inline-flex items-center gap-1">
                  <PhoneCall className="h-3.5 w-3.5 text-ink-muted" />
                  {activeClient.phone}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-ink-muted" />
                  {activeClient.location}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="w-56">
              <Select
                value={activeClient.id}
                onChange={(e) => navigate(`/clients/${e.target.value}/call`)}
                options={clients.map((c) => ({
                  value: c.id,
                  label: `${c.company} (${c.nextMeetingCountdown})`,
                }))}
                aria-label="Switch client"
              />
            </div>
          </div>
        </div>
      </div>

      {feedback && (
        <Alert variant="success" onDismiss={() => setFeedback(null)}>
          {feedback}
        </Alert>
      )}

      {/* ================================================================
          ABOVE-THE-FOLD HERO ROW — Critical info visible WITHOUT scrolling
          1) Latest client message   2) Waiting on Us vs Client   3) Next actions
          ================================================================ */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Latest Client Message (Prominent!) */}
        <div className="xl:col-span-5 flex flex-col justify-between rounded-card border-2 border-brand-200 bg-gradient-to-br from-brand-50/90 via-white to-white p-5 shadow-sm">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-700">
                <MessageSquareQuote className="h-4 w-4" />
                Latest Thing The Client Said
              </div>
              <div className="flex items-center gap-1.5">
                <Badge tone={activeClient.latestMessage?.urgency === 'High' ? 'danger' : 'info'} size="xs">
                  {activeClient.latestMessage?.urgency} Urgency
                </Badge>
                <Badge tone="primary" size="xs">{activeClient.latestMessage?.channel}</Badge>
              </div>
            </div>

            <blockquote className="text-[15px] font-medium leading-relaxed text-ink">
              &ldquo;{activeClient.latestMessage?.text}&rdquo;
            </blockquote>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-brand-100 pt-3 text-xs">
            <div className="flex items-center gap-2">
              <Avatar name={activeClient.latestMessage?.sender || activeClient.name} size="xs" />
              <span className="font-semibold text-ink">
                {activeClient.latestMessage?.sender}
              </span>
              <span className="text-ink-muted">· {activeClient.latestMessage?.role}</span>
            </div>
            <span className="text-ink-muted">
              {formatDateTime(activeClient.latestMessage?.timestamp)}
            </span>
          </div>
        </div>

        {/* Ball-in-Court Split Card: Waiting on Us vs Waiting on Client */}
        <div className="xl:col-span-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Waiting on Us */}
          <div className="flex flex-col rounded-card border border-red-200 bg-red-50/55 p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <WaitingBadge owner="us" count={waitingOnUs.length} size="xs" />
            </div>
            <p className="mb-2 text-[11px] text-red-900/80 font-medium">
              Our team owes these before/after call:
            </p>
            <div className="space-y-1.5 flex-1">
              {waitingOnUs.length === 0 ? (
                <p className="rounded-md bg-white/70 px-2.5 py-3 text-xs text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> Nothing owed by us!
                </p>
              ) : (
                waitingOnUs.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      toggleApprovalResolved(activeClient.id, item.id);
                      flash(`Resolved: "${item.title}"`);
                    }}
                    className="group flex w-full items-start gap-2 rounded-lg border border-red-200/80 bg-white p-2.5 text-left text-xs transition hover:border-red-300"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />
                    <div className="min-w-0">
                      <p className="font-medium text-ink leading-snug group-hover:line-through">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[10px] text-ink-muted">
                        Owner: {item.owner} · Click to resolve
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Waiting on Client */}
          <div className="flex flex-col rounded-card border border-amber-200 bg-amber-50/55 p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <WaitingBadge owner="client" count={waitingOnClient.length} size="xs" />
            </div>
            <p className="mb-2 text-[11px] text-amber-900/80 font-medium">
              Ask the client for these on the call:
            </p>
            <div className="space-y-1.5 flex-1">
              {waitingOnClient.length === 0 ? (
                <p className="rounded-md bg-white/70 px-2.5 py-3 text-xs text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> Nothing pending from client!
                </p>
              ) : (
                waitingOnClient.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      toggleApprovalResolved(activeClient.id, item.id);
                      flash(`Marked received: "${item.title}"`);
                    }}
                    className="group flex w-full items-start gap-2 rounded-lg border border-amber-200/80 bg-white p-2.5 text-left text-xs transition hover:border-amber-300"
                  >
                    <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <div className="min-w-0">
                      <p className="font-medium text-ink leading-snug group-hover:line-through">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[10px] text-ink-muted">
                        From: {item.owner} · Click when received
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Next Actions Before the Call Checklist */}
        <Card className="xl:col-span-3 flex flex-col" padding="sm">
          <div className="mb-2.5 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-ink">Next Actions Before Call</h3>
              <p className="text-[11px] text-ink-muted tabular-nums">
                {preCallDoneCount}/{activeClient.preCallActions.length} ready
              </p>
            </div>
            <Badge tone={preCallDoneCount === activeClient.preCallActions.length ? 'success' : 'info'} size="xs">
              Prep
            </Badge>
          </div>
          <div className="space-y-1.5 flex-1">
            {activeClient.preCallActions.map((act) => (
              <button
                key={act.id}
                type="button"
                onClick={() => togglePreCallAction(activeClient.id, act.id)}
                className="flex w-full items-start gap-2 rounded-lg border border-surface-border px-2.5 py-2 text-left text-xs transition hover:bg-surface-hover"
              >
                {act.done ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                ) : (
                  <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300" />
                )}
                <span className={act.done ? 'line-through text-ink-muted' : 'text-ink font-medium'}>
                  {act.text}
                </span>
              </button>
            ))}
          </div>
          <form onSubmit={handleAddAction} className="mt-2.5 flex gap-1.5">
            <Input
              placeholder="Add prep item..."
              value={newActionText}
              onChange={(e) => setNewActionText(e.target.value)}
              inputClassName="h-8 text-xs"
            />
            <Button type="submit" size="sm" variant="secondary" icon={Plus} aria-label="Add action" />
          </form>
        </Card>
      </div>

      {/* ================================================================
          CROSS-MODULE SNAPSHOT — Pulled live from all 5 apps
          ================================================================ */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* 1. PROJECTS */}
        <Card>
          <CardHeader
            title="Projects & Deliverables"
            subtitle={`${clientProjects.length} connected projects`}
            action={
              <Button size="xs" variant="ghost" onClick={() => navigate('/projects')}>
                <FolderKanban className="h-3.5 w-3.5" /> Open Projects <ArrowRight className="h-3 w-3" />
              </Button>
            }
          />
          {clientProjects.length === 0 ? (
            <EmptyState compact title="No active projects" description="Create a project linked to this client." />
          ) : (
            <div className="space-y-3">
              {clientProjects.map((p) => {
                const pct = calcProjectProgress(p);
                const pendingTasks = p.tasks.filter((t) => !t.completed);
                return (
                  <div key={p.id} className="rounded-lg border border-surface-border p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-ink">{p.name}</p>
                        <p className="text-xs text-ink-muted">
                          PM: {p.manager} · Due {formatDate(p.deadline)} ({relativeDueLabel(p.deadline)})
                        </p>
                      </div>
                      <StatusBadge status={p.status} size="xs" />
                    </div>
                    <ProgressBar value={pct} tone="auto" showLabel size="xs" className="mt-2.5" />
                    {pendingTasks.length > 0 && (
                      <div className="mt-2.5 border-t border-surface-border pt-2">
                        <p className="text-[11px] font-semibold text-ink-muted mb-1">
                          Pending deliverables ({pendingTasks.length}):
                        </p>
                        <ul className="space-y-0.5">
                          {pendingTasks.slice(0, 3).map((t) => (
                            <li key={t.id} className="text-xs text-ink-secondary flex items-center gap-1.5">
                              <span className="h-1 w-1 rounded-full bg-amber-500 shrink-0" />
                              {t.title}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* 2. FINANCE */}
        <Card>
          <CardHeader
            title="Finance & Invoices"
            subtitle={`Outstanding: ${formatCurrency(outstandingTotal)} · ${paidInvoices.length} paid`}
            action={
              <Button size="xs" variant="ghost" onClick={() => navigate('/finance')}>
                <Wallet className="h-3.5 w-3.5" /> Open Finance <ArrowRight className="h-3 w-3" />
              </Button>
            }
          />
          {overdueInvoices.length > 0 && (
            <Alert variant="danger" title={`${overdueInvoices.length} Overdue Invoice${overdueInvoices.length > 1 ? 's' : ''} — Be Ready to Address`} className="mb-3">
              Confirm payment status directly on the call or mark paid once finance verifies ACH wire.
            </Alert>
          )}
          {clientInvoices.length === 0 ? (
            <EmptyState compact title="No invoices yet" description="No billing records linked to this client." />
          ) : (
            <div className="space-y-2">
              {clientInvoices.map((inv) => (
                <div
                  key={inv.id}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-xs ${
                    inv.status === 'overdue'
                      ? 'border-red-200 bg-red-50/40'
                      : inv.status === 'pending'
                      ? 'border-amber-200 bg-amber-50/30'
                      : 'border-surface-border bg-white'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-ink">{inv.id}</span>
                      <StatusBadge status={inv.status} size="xs" />
                    </div>
                    <p className="mt-0.5 truncate text-ink-secondary">{inv.description}</p>
                    <p className="text-[11px] text-ink-muted">
                      {inv.status === 'paid'
                        ? `Paid ${formatDate(inv.paidDate)}`
                        : `Due ${formatDate(inv.dueDate)}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                      {formatCurrency(inv.amount)}
                    </span>
                    {inv.status !== 'paid' && (
                      <div className="flex gap-1">
                        <Button
                          size="xs"
                          variant="secondary"
                          onClick={() => {
                            sendInvoiceReminder(inv.id);
                            flash(`Reminder sent for ${inv.id}.`);
                          }}
                        >
                          Remind
                        </Button>
                        <Button
                          size="xs"
                          variant="success"
                          onClick={() => {
                            markInvoiceStatus(inv.id, 'paid');
                            flash(`${inv.id} marked Paid across Finance & Home.`);
                          }}
                        >
                          Mark Paid
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* 3. HIRING */}
        <Card>
          <CardHeader
            title="Hiring & Staffing Updates"
            subtitle="Roles and candidates connected to this client"
            action={
              <Button size="xs" variant="ghost" onClick={() => navigate('/hiring')}>
                <UserPlus className="h-3.5 w-3.5" /> Open Hiring <ArrowRight className="h-3 w-3" />
              </Button>
            }
          />
          {clientPositions.length === 0 ? (
            <EmptyState
              compact
              icon={UserPlus}
              title="No client-linked hiring roles"
              description="Open positions tied to this client will appear here automatically."
            />
          ) : (
            <div className="space-y-3">
              {clientPositions.map((pos) => (
                <div key={pos.id} className="rounded-lg border border-surface-border bg-surface-muted/40 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ink">{pos.title}</p>
                    <StatusBadge status={pos.status} size="xs" />
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">{pos.clientNote}</p>
                </div>
              ))}
              {clientCandidates.length > 0 && (
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Top Candidates ({clientCandidates.length})
                  </p>
                  {clientCandidates.map((cand) => (
                    <div key={cand.id} className="flex items-center justify-between gap-2 rounded-lg border border-surface-border px-3 py-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar name={cand.name} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-ink">{cand.name}</p>
                          <p className="truncate text-[11px] text-ink-muted">{cand.notes}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-amber-700">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {cand.rating}
                        </span>
                        <StatusBadge status={cand.stage} size="xs" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card>

        {/* 4. SALES */}
        <Card>
          <CardHeader
            title="Sales & Expansion Opportunities"
            subtitle={`Active potential revenue: ${formatCurrency(potentialRevenue)}`}
            action={
              <Button size="xs" variant="ghost" onClick={() => navigate('/sales')}>
                <TrendingUp className="h-3.5 w-3.5" /> Open Sales <ArrowRight className="h-3 w-3" />
              </Button>
            }
          />
          {clientDeals.length === 0 ? (
            <EmptyState compact icon={TrendingUp} title="No linked opportunities" description="Expansion or renewal deals for this client appear here." />
          ) : (
            <div className="space-y-2.5">
              {clientDeals.map((d) => (
                <div key={d.id} className="rounded-lg border border-surface-border p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">{d.title}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        Owner: {d.owner} · Close {formatDate(d.expectedClose)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-sm font-semibold text-ink tabular-nums">
                        {formatCurrency(d.value)}
                      </p>
                      <StatusBadge status={d.stage} size="xs" className="mt-1" />
                    </div>
                  </div>
                  <p className="mt-2 border-t border-surface-border pt-2 text-xs text-ink-secondary">
                    {d.notes}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* 5. COMMUNICATION HISTORY + QUICK CALL NOTE LOGGER */}
      <Card>
        <CardHeader
          title="Communication History & Live Call Notes"
          subtitle="Log what happens on the call — inbound updates instantly replace the top quote card."
        />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <form onSubmit={handleLogNote} className="space-y-3 rounded-lg border border-surface-border bg-surface-muted/40 p-4 h-fit">
            <p className="text-xs font-semibold text-ink">Quick Log Entry</p>
            <div className="grid grid-cols-2 gap-2">
              <Select
                value={noteDirection}
                onChange={(e) => setNoteDirection(e.target.value)}
                options={[
                  { value: 'inbound', label: 'Client Said' },
                  { value: 'outbound', label: 'Our Team Note' },
                ]}
              />
              <Select
                value={noteChannel}
                onChange={(e) => setNoteChannel(e.target.value)}
                options={['Call Note', 'Slack', 'Email', 'Meeting Summary']}
              />
            </div>
            <Textarea
              rows={3}
              placeholder="Capture the client's exact words or key takeaway..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />
            <Button type="submit" variant="primary" size="sm" icon={Send} className="w-full">
              Save to Brief & Timeline
            </Button>
          </form>

          <div className="space-y-2.5 lg:col-span-2">
            {activeClient.communications.map((cm, idx) => (
              <div
                key={cm.id}
                className={`rounded-lg border p-3.5 text-xs ${
                  idx === 0
                    ? 'border-brand-200 bg-brand-50/40'
                    : 'border-surface-border bg-white'
                }`}
              >
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Avatar name={cm.sender} size="xs" />
                    <span className="font-semibold text-ink">{cm.sender}</span>
                    <Badge tone={cm.direction === 'inbound' ? 'primary' : 'neutral'} size="xs">
                      {cm.channel}
                    </Badge>
                    {idx === 0 && (
                      <Badge tone="success" size="xs">Latest</Badge>
                    )}
                  </div>
                  <span className="text-[11px] text-ink-muted">
                    {formatDateTime(cm.timestamp)}
                  </span>
                </div>
                <p className="pl-8 text-xs leading-relaxed text-ink-secondary">
                  {cm.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
