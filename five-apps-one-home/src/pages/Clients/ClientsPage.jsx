import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  PhoneCall,
  Mail,
  Building2,
  Calendar,
  AlertCircle,
  Clock,
  CheckCircle2,
  ArrowLeftRight,
  Send,
  Users,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { PageHeader } from '../../components/shared/PageHeader';
import { KpiCard } from '../../components/shared/KpiCard';
import {
  Card,
  Button,
  Input,
  Textarea,
  Select,
  Badge,
  StatusBadge,
  WaitingBadge,
  Avatar,
  Tabs,
  Modal,
  ProgressBar,
  EmptyState,
} from '../../components/ui';
import {
  formatCurrency,
  formatDateTime,
  getClientBallStatus,
  calcProjectProgress,
} from '../../utils/formatters';

export function ClientsPage() {
  const navigate = useNavigate();
  const {
    clients,
    projects,
    invoices,
    addClient,
    toggleApprovalResolved,
    switchApprovalOwner,
    addClientApproval,
    logClientMessage,
  } = useAppData();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [drawerTab, setDrawerTab] = useState('approvals');
  const [addOpen, setAddOpen] = useState(false);

  const [msgText, setMsgText] = useState('');
  const [msgChannel, setMsgChannel] = useState('Email');
  const [msgDirection, setMsgDirection] = useState('inbound');

  const [newApproval, setNewApproval] = useState({ title: '', waitingOn: 'us', owner: 'Ananya Sharma' });

  const [form, setForm] = useState({
    company: '',
    name: '',
    role: '',
    industry: '',
    email: '',
    phone: '',
    retainer: '12000',
    initialNote: '',
  });

  const stats = useMemo(() => {
    let us = 0;
    let client = 0;
    clients.forEach((c) => {
      const s = getClientBallStatus(c.approvals);
      us += s.waitingOnUs;
      client += s.waitingOnClient;
    });
    return {
      total: clients.length,
      waitingOnUs: us,
      waitingOnClient: client,
      mrr: clients.reduce((sum, c) => sum + (c.retainer || 0), 0),
    };
  }, [clients]);

  const filtered = useMemo(() => {
    return clients.filter((c) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        c.company.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q);
      const ball = getClientBallStatus(c.approvals);
      if (filter === 'waiting_us') return matchesSearch && ball.waitingOnUs > 0;
      if (filter === 'waiting_client') return matchesSearch && ball.waitingOnClient > 0;
      if (filter === 'needs_attention') return matchesSearch && c.health === 'Needs Attention';
      return matchesSearch;
    });
  }, [clients, search, filter]);

  const selectedClient = clients.find((c) => c.id === selectedId) || null;
  const clientProjects = selectedClient ? projects.filter((p) => p.clientId === selectedClient.id) : [];
  const clientInvoices = selectedClient ? invoices.filter((i) => i.clientId === selectedClient.id) : [];

  const handleAddClient = (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.name.trim()) return;
    addClient(form);
    setAddOpen(false);
    setForm({ company: '', name: '', role: '', industry: '', email: '', phone: '', retainer: '12000', initialNote: '' });
  };

  const handleLogMessage = (e) => {
    e.preventDefault();
    if (!selectedClient || !msgText.trim()) return;
    logClientMessage(selectedClient.id, {
      sender: msgDirection === 'inbound' ? selectedClient.name : selectedClient.accountOwner,
      channel: msgChannel,
      direction: msgDirection,
      text: msgText,
      urgency: 'Medium',
    });
    setMsgText('');
  };

  const handleAddApproval = (e) => {
    e.preventDefault();
    if (!selectedClient || !newApproval.title.trim()) return;
    addClientApproval(selectedClient.id, {
      ...newApproval,
      dueDate: '2026-12-23',
    });
    setNewApproval({ title: '', waitingOn: 'us', owner: 'Ananya Sharma' });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 2 of 5 · Relationships"
        title="Clients"
        description="Complete client directory with crystal-clear ownership showing what is waiting on our team vs waiting on the client."
        actions={
          <>
            <Button
              variant="secondary"
              icon={PhoneCall}
              onClick={() => navigate('/clients/cl-northwind/call')}
            >
              Open Call Brief
            </Button>
            <Button variant="primary" icon={Plus} onClick={() => setAddOpen(true)}>
              Add Client
            </Button>
          </>
        }
      />

      {/* KPIs */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Active Clients" value={stats.total} subtext="Enterprise & growth accounts" icon={Users} tone="primary" />
        <KpiCard label="Waiting on Us" value={stats.waitingOnUs} subtext="Team owes deliverables or replies" icon={AlertCircle} tone="danger" />
        <KpiCard label="Waiting on Client" value={stats.waitingOnClient} subtext="Awaiting feedback or approvals" icon={Clock} tone="warning" />
        <KpiCard label="Monthly Retainers" value={formatCurrency(stats.mrr)} subtext="Recurring client base" icon={Building2} tone="success" />
      </div>

      {/* Filters & Ball-in-Court Legend */}
      <Card className="mb-5" padding="sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
            <Input
              icon={Search}
              placeholder="Search company, contact, or industry..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="sm:max-w-xs"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: 'All Clients' },
                { id: 'waiting_us', label: 'Waiting on Us' },
                { id: 'waiting_client', label: 'Waiting on Client' },
                { id: 'needs_attention', label: 'Needs Attention' },
              ].map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilter(chip.id)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    filter === chip.id
                      ? chip.id === 'waiting_us'
                        ? 'border-red-300 bg-red-50 text-red-800'
                        : chip.id === 'waiting_client'
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-brand-200 bg-brand-50 text-brand-700'
                      : 'border-surface-border bg-white text-ink-secondary hover:bg-surface-muted'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <div className="hidden xl:flex items-center gap-2 text-[11px] text-ink-muted">
            <span>Status key:</span>
            <WaitingBadge owner="us" size="xs" />
            <WaitingBadge owner="client" size="xs" />
          </div>
        </div>
      </Card>

      {/* Client Cards Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No clients match this filter"
          description="Try showing all clients or adding a new account."
          action={<Button onClick={() => { setSearch(''); setFilter('all'); }}>Show all</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((client) => {
            const ball = getClientBallStatus(client.approvals);
            const projCount = projects.filter((p) => p.clientId === client.id && p.status !== 'Completed').length;
            const openBalance = invoices
              .filter((i) => i.clientId === client.id && i.status !== 'paid')
              .reduce((sum, i) => sum + i.amount, 0);

            return (
              <Card
                key={client.id}
                className={`flex flex-col ${
                  ball.waitingOnUs > 0
                    ? 'border-red-200/90'
                    : ball.waitingOnClient > 0
                    ? 'border-amber-200/90'
                    : 'border-surface-border'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={client.company} size="lg" />
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-ink">
                        {client.company}
                      </h3>
                      <p className="truncate text-xs text-ink-muted">
                        {client.name} · {client.role}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={client.health} size="xs" />
                </div>

                {/* Explicit Ball-in-Court Badges */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {ball.waitingOnUs > 0 && <WaitingBadge owner="us" count={ball.waitingOnUs} size="xs" />}
                  {ball.waitingOnClient > 0 && <WaitingBadge owner="client" count={ball.waitingOnClient} size="xs" />}
                  {ball.waitingOnUs === 0 && ball.waitingOnClient === 0 && <WaitingBadge owner="clear" size="xs" />}
                </div>

                {/* Latest Message Preview */}
                <div className="mt-3.5 rounded-lg border border-surface-border bg-surface-muted/50 p-3">
                  <div className="mb-1 flex items-center justify-between text-[11px] text-ink-muted">
                    <span className="font-medium text-ink-secondary">
                      Latest via {client.latestMessage?.channel}
                    </span>
                    <span>{formatDateTime(client.lastInteraction)}</span>
                  </div>
                  <p className="line-clamp-2 text-xs text-ink leading-relaxed">
                    &ldquo;{client.latestMessage?.text}&rdquo;
                  </p>
                </div>

                {/* Quick metrics */}
                <div className="mt-3.5 grid grid-cols-3 gap-2 border-y border-surface-border py-2.5 text-center text-xs">
                  <div>
                    <p className="text-ink-muted text-[11px]">Projects</p>
                    <p className="font-semibold text-ink tabular-nums">{projCount} active</p>
                  </div>
                  <div>
                    <p className="text-ink-muted text-[11px]">Open Balance</p>
                    <p className={`font-semibold tabular-nums ${openBalance > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {formatCurrency(openBalance)}
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-muted text-[11px]">Next Call</p>
                    <p className="font-semibold text-ink truncate">{client.nextMeetingCountdown}</p>
                  </div>
                </div>

                <div className="mt-3.5 flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => {
                      setSelectedId(client.id);
                      setDrawerTab('approvals');
                    }}
                  >
                    View Profile
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    icon={PhoneCall}
                    className="flex-1"
                    onClick={() => navigate(`/clients/${client.id}/call`)}
                  >
                    Before Call
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Client Profile Drawer */}
      <Modal
        open={Boolean(selectedClient)}
        onClose={() => setSelectedId(null)}
        variant="drawer"
        size="lg"
        title={selectedClient?.company || ''}
        subtitle={
          selectedClient
            ? `${selectedClient.name} · ${selectedClient.role} · ${selectedClient.industry}`
            : ''
        }
        footer={
          selectedClient && (
            <>
              <Button variant="secondary" onClick={() => setSelectedId(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                icon={PhoneCall}
                onClick={() => navigate(`/clients/${selectedClient.id}/call`)}
              >
                Open Before the Call Brief
              </Button>
            </>
          )
        }
      >
        {selectedClient && (
          <div className="space-y-5">
            {/* Contact Info Strip */}
            <div className="grid grid-cols-1 gap-2.5 rounded-lg border border-surface-border bg-surface-muted/40 p-3.5 text-xs sm:grid-cols-2">
              <div className="flex items-center gap-2 text-ink-secondary">
                <Mail className="h-3.5 w-3.5 text-ink-muted" />
                <span>{selectedClient.email}</span>
              </div>
              <div className="flex items-center gap-2 text-ink-secondary">
                <PhoneCall className="h-3.5 w-3.5 text-ink-muted" />
                <span>{selectedClient.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-ink-secondary">
                <Building2 className="h-3.5 w-3.5 text-ink-muted" />
                <span>{selectedClient.location} · {selectedClient.tier} Tier</span>
              </div>
              <div className="flex items-center gap-2 text-ink-secondary">
                <Calendar className="h-3.5 w-3.5 text-ink-muted" />
                <span>Next: {selectedClient.nextMeetingCountdown}</span>
              </div>
            </div>

            <Tabs
              activeTab={drawerTab}
              onChange={setDrawerTab}
              tabs={[
                { id: 'approvals', label: 'Approvals', count: selectedClient.approvals.filter((a) => !a.resolved).length },
                { id: 'projects', label: 'Projects', count: clientProjects.length },
                { id: 'comms', label: 'Communication', count: selectedClient.communications.length },
                { id: 'reqs', label: 'Requirements', count: selectedClient.requirements.length },
              ]}
            />

            {drawerTab === 'approvals' && (
              <div className="space-y-3">
                {selectedClient.approvals.map((ap) => (
                  <div
                    key={ap.id}
                    className={`rounded-lg border p-3 transition ${
                      ap.resolved
                        ? 'border-surface-border bg-surface-muted/40 opacity-65'
                        : ap.waitingOn === 'us'
                        ? 'border-red-200 bg-red-50/40'
                        : 'border-amber-200 bg-amber-50/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleApprovalResolved(selectedClient.id, ap.id)}
                        className="flex items-start gap-2.5 text-left"
                      >
                        <CheckCircle2
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            ap.resolved ? 'text-emerald-600' : 'text-slate-300'
                          }`}
                        />
                        <span className={`text-xs font-medium ${ap.resolved ? 'line-through text-ink-muted' : 'text-ink'}`}>
                          {ap.title}
                        </span>
                      </button>
                      {!ap.resolved && (
                        <button
                          type="button"
                          onClick={() => switchApprovalOwner(selectedClient.id, ap.id)}
                          title="Switch waiting on owner"
                          className="inline-flex items-center gap-1 rounded border border-surface-border bg-white px-2 py-1 text-[10px] font-medium text-ink-secondary hover:bg-surface-muted"
                        >
                          <ArrowLeftRight className="h-3 w-3" />
                          Switch
                        </button>
                      )}
                    </div>
                    <div className="mt-2 flex items-center justify-between pl-6">
                      <WaitingBadge owner={ap.resolved ? 'clear' : ap.waitingOn} size="xs" />
                      <span className="text-[11px] text-ink-muted">Owner: {ap.owner}</span>
                    </div>
                  </div>
                ))}

                <form onSubmit={handleAddApproval} className="space-y-2 rounded-lg border border-dashed border-surface-border-strong p-3">
                  <p className="text-xs font-semibold text-ink">Add Pending Item</p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      placeholder="e.g. Send revised contract terms"
                      value={newApproval.title}
                      onChange={(e) => setNewApproval({ ...newApproval, title: e.target.value })}
                    />
                    <Select
                      value={newApproval.waitingOn}
                      onChange={(e) => setNewApproval({ ...newApproval, waitingOn: e.target.value })}
                      options={[
                        { value: 'us', label: 'Waiting on Us' },
                        { value: 'client', label: 'Waiting on Client' },
                      ]}
                      className="sm:w-44"
                    />
                    <Button type="submit" variant="primary" size="md">
                      Add
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {drawerTab === 'projects' && (
              <div className="space-y-3">
                {clientProjects.map((p) => (
                  <div key={p.id} className="rounded-lg border border-surface-border p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-ink">{p.name}</p>
                      <StatusBadge status={p.status} size="xs" />
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      PM: {p.manager} · Budget: {formatCurrency(p.budget)}
                    </p>
                    <ProgressBar value={calcProjectProgress(p)} tone="auto" showLabel size="xs" className="mt-2.5" />
                  </div>
                ))}
                {clientInvoices.length > 0 && (
                  <div className="pt-2">
                    <p className="mb-2 text-xs font-semibold text-ink">Recent Invoices</p>
                    <div className="space-y-1.5">
                      {clientInvoices.map((inv) => (
                        <div key={inv.id} className="flex items-center justify-between rounded-lg bg-surface-muted/50 px-3 py-2 text-xs">
                          <span className="font-mono font-medium text-ink">{inv.id}</span>
                          <span className="truncate mx-2 text-ink-secondary flex-1">{inv.description}</span>
                          <span className="font-mono font-semibold mr-2">{formatCurrency(inv.amount)}</span>
                          <StatusBadge status={inv.status} size="xs" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {drawerTab === 'comms' && (
              <div className="space-y-4">
                <form onSubmit={handleLogMessage} className="space-y-2.5 rounded-lg border border-surface-border bg-surface-muted/40 p-3">
                  <div className="grid grid-cols-2 gap-2">
                    <Select
                      value={msgDirection}
                      onChange={(e) => setMsgDirection(e.target.value)}
                      options={[
                        { value: 'inbound', label: 'Client said (updates Call Brief)' },
                        { value: 'outbound', label: 'Our team replied' },
                      ]}
                    />
                    <Select
                      value={msgChannel}
                      onChange={(e) => setMsgChannel(e.target.value)}
                      options={['Email', 'Slack', 'Call Note', 'Meeting Summary']}
                    />
                  </div>
                  <Textarea
                    rows={2}
                    placeholder="Log message or key call note..."
                    value={msgText}
                    onChange={(e) => setMsgText(e.target.value)}
                  />
                  <div className="flex justify-end">
                    <Button type="submit" size="sm" variant="primary" icon={Send}>
                      Log Communication
                    </Button>
                  </div>
                </form>

                <div className="space-y-2.5">
                  {selectedClient.communications.map((cm) => (
                    <div
                      key={cm.id}
                      className={`rounded-lg border p-3 text-xs ${
                        cm.direction === 'inbound'
                          ? 'border-brand-100 bg-brand-50/35'
                          : 'border-surface-border bg-white'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="font-semibold text-ink">
                          {cm.sender} <Badge size="xs" tone={cm.direction === 'inbound' ? 'primary' : 'neutral'} className="ml-1">{cm.channel}</Badge>
                        </span>
                        <span className="text-[11px] text-ink-muted">{formatDateTime(cm.timestamp)}</span>
                      </div>
                      <p className="text-ink-secondary leading-relaxed">{cm.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {drawerTab === 'reqs' && (
              <ul className="space-y-2">
                {selectedClient.requirements.map((req, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-lg border border-surface-border p-3 text-xs text-ink"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-semibold text-brand-700">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{req}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Modal>

      {/* Add Client Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Client"
        subtitle="Creates a unified client profile connected to Projects, Finance, Hiring, Sales, and Call Briefs."
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="add-client-form">Add Client</Button>
          </>
        }
      >
        <form id="add-client-form" onSubmit={handleAddClient} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Company Name" required value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="e.g. Lattice Robotics" />
            <Input label="Industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="e.g. Industrial SaaS" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Primary Contact Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Priya Rao" />
            <Input label="Contact Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="e.g. VP Product" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@company.com" />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 (555)..." />
            <Input label="Monthly Retainer ($)" type="number" value={form.retainer} onChange={(e) => setForm({ ...form, retainer: e.target.value })} />
          </div>
          <Textarea label="Initial Client Message / Context" rows={2} value={form.initialNote} onChange={(e) => setForm({ ...form, initialNote: e.target.value })} placeholder="Optional kickoff note..." />
        </form>
      </Modal>
    </div>
  );
}
