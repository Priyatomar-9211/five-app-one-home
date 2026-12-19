import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Plus,
  TrendingUp,
  Trophy,
  XCircle,
  Target,
  Briefcase,
  Search,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { PageHeader } from '../../components/shared/PageHeader';
import { KpiCard } from '../../components/shared/KpiCard';
import {
  Card,
  CardHeader,
  Button,
  Input,
  Textarea,
  Select,
  Tabs,
  StatusBadge,
  Badge,
  Table,
  TableHead,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
  Modal,
} from '../../components/ui';
import { formatCurrency, formatDate } from '../../utils/formatters';

const OPEN_STAGES = ['Lead', 'Qualified', 'Proposal', 'Negotiation'];
const ALL_STAGES = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'];

export function SalesPage() {
  const { deals, clients, activities, addDeal, updateDealStage } = useAppData();

  const [tab, setTab] = useState('pipeline');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    company: '',
    clientId: '',
    value: '45000',
    stage: 'Lead',
    expectedClose: '2027-02-15',
    owner: 'Claire Bennett',
    notes: '',
  });

  const stats = useMemo(() => {
    const open = deals.filter((d) => !['Won', 'Lost'].includes(d.stage));
    const won = deals.filter((d) => d.stage === 'Won');
    const lost = deals.filter((d) => d.stage === 'Lost');
    const pipeline = open.reduce((s, d) => s + d.value, 0);
    const weighted = open.reduce((s, d) => s + (d.value * (d.probability || 50)) / 100, 0);
    const wonValue = won.reduce((s, d) => s + d.value, 0);
    const closedCount = won.length + lost.length;
    const winRate = closedCount ? Math.round((won.length / closedCount) * 100) : 0;
    return {
      total: deals.length,
      openCount: open.length,
      wonCount: won.length,
      lostCount: lost.length,
      pipeline,
      weighted,
      wonValue,
      winRate,
    };
  }, [deals]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return deals.filter(
      (d) =>
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.company.toLowerCase().includes(q) ||
        d.owner.toLowerCase().includes(q)
    );
  }, [deals, search]);

  const chartData = ALL_STAGES.map((stage) => ({
    stage,
    value: deals.filter((d) => d.stage === stage).reduce((s, d) => s + d.value, 0),
    count: deals.filter((d) => d.stage === stage).length,
  }));

  const handleAddDeal = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const linkedClient = clients.find((c) => c.id === form.clientId);
    addDeal({
      ...form,
      company: linkedClient?.company || form.company || 'Prospect',
      clientId: form.clientId || null,
    });
    setModalOpen(false);
    setForm({ title: '', company: '', clientId: '', value: '45000', stage: 'Lead', expectedClose: '2027-02-15', owner: 'Claire Bennett', notes: '' });
  };

  const salesActivities = activities.filter((a) => a.module === 'sales');

  return (
    <div>
      <PageHeader
        eyebrow="Module 5 of 5 · Revenue Growth"
        title="Sales"
        description="Track active leads, expansion opportunities, deal velocity, win rates, and forecasted revenue."
        actions={
          <Button variant="primary" icon={Plus} onClick={() => setModalOpen(true)}>
            New Deal
          </Button>
        }
      />

      {/* KPIs */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard label="Total Deals" value={stats.total} subtext={`${stats.openCount} active leads & opps`} icon={Briefcase} tone="primary" />
        <KpiCard label="Potential Revenue" value={formatCurrency(stats.pipeline, { compact: true })} subtext={`Weighted: ${formatCurrency(stats.weighted, { compact: true })}`} icon={TrendingUp} tone="info" />
        <KpiCard label="Won Revenue" value={formatCurrency(stats.wonValue, { compact: true })} subtext={`${stats.wonCount} won deals`} icon={Trophy} tone="success" />
        <KpiCard label="Lost Deals" value={stats.lostCount} subtext="Deferred or closed-lost" icon={XCircle} tone="danger" />
        <KpiCard label="Win Rate" value={`${stats.winRate}%`} subtext="Closed-won ratio" icon={Target} tone="success" />
      </div>

      {/* Tabs + Search */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          activeTab={tab}
          onChange={setTab}
          variant="pills"
          tabs={[
            { id: 'pipeline', label: 'Pipeline Board', count: stats.openCount },
            { id: 'table', label: 'All Deals', count: filtered.length },
            { id: 'analytics', label: 'Performance', count: null },
          ]}
        />
        <Input
          icon={Search}
          placeholder="Search deals or companies..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:w-60"
        />
      </div>

      {/* Pipeline Board */}
      {tab === 'pipeline' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {OPEN_STAGES.map((stage) => {
            const list = filtered.filter((d) => d.stage === stage);
            const sum = list.reduce((s, d) => s + d.value, 0);
            return (
              <div
                key={stage}
                className="flex flex-col rounded-card border border-surface-border bg-surface-muted/50 p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={stage} size="xs" />
                    <span className="text-xs font-semibold text-ink-muted tabular-nums">{list.length}</span>
                  </div>
                  <span className="font-mono text-xs font-semibold text-ink tabular-nums">
                    {formatCurrency(sum, { compact: true })}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {list.map((deal) => (
                    <div
                      key={deal.id}
                      className="rounded-lg border border-surface-border bg-white p-3.5 shadow-xs"
                    >
                      <p className="text-[11px] font-medium text-ink-muted">{deal.company}</p>
                      <h4 className="mt-0.5 text-sm font-semibold text-ink leading-snug">
                        {deal.title}
                      </h4>
                      <div className="mt-2.5 flex items-center justify-between">
                        <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                          {formatCurrency(deal.value)}
                        </span>
                        <Badge tone="neutral" size="xs">{deal.probability}% prob</Badge>
                      </div>
                      <p className="mt-2 text-[11px] text-ink-secondary line-clamp-2">
                        {deal.notes}
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-surface-border pt-2.5 text-[11px] text-ink-muted">
                        <span>Close {formatDate(deal.expectedClose)}</span>
                        <span>{deal.owner.split(' ')[0]}</span>
                      </div>
                      <div className="mt-2">
                        <Select
                          value={deal.stage}
                          onChange={(e) => updateDealStage(deal.id, e.target.value)}
                          options={ALL_STAGES}
                          selectClassName="h-7 text-[11px] py-0"
                        />
                      </div>
                    </div>
                  ))}
                  {list.length === 0 && (
                    <p className="rounded-lg border border-dashed border-surface-border py-8 text-center text-xs text-ink-muted">
                      No deals in {stage}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* All Deals Table */}
      {tab === 'table' && (
        <Card padding="none" className="overflow-hidden">
          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>Deal</TableHeaderCell>
                <TableHeaderCell>Company</TableHeaderCell>
                <TableHeaderCell>Owner</TableHeaderCell>
                <TableHeaderCell>Expected Close</TableHeaderCell>
                <TableHeaderCell>Stage</TableHeaderCell>
                <TableHeaderCell align="right">Value</TableHeaderCell>
                <TableHeaderCell>Update Stage</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {filtered.map((d) => (
                <TableRow key={d.id}>
                  <TableCell>
                    <p className="font-semibold text-ink">{d.title}</p>
                    <p className="text-[11px] text-ink-muted line-clamp-1">{d.notes}</p>
                  </TableCell>
                  <TableCell className="text-xs text-ink-secondary">{d.company}</TableCell>
                  <TableCell className="text-xs text-ink-secondary">{d.owner}</TableCell>
                  <TableCell className="text-xs text-ink-muted whitespace-nowrap">
                    {formatDate(d.expectedClose)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={d.stage} />
                  </TableCell>
                  <TableCell align="right" className="font-mono font-semibold text-ink tabular-nums">
                    {formatCurrency(d.value)}
                  </TableCell>
                  <TableCell className="w-36">
                    <Select
                      value={d.stage}
                      onChange={(e) => updateDealStage(d.id, e.target.value)}
                      options={ALL_STAGES}
                      selectClassName="h-8 text-xs"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Analytics */}
      {tab === 'analytics' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader title="Deal Value by Stage" subtitle="Total value distribution across the sales funnel" />
            <div className="h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 6, right: 12, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F4" vertical={false} />
                  <XAxis dataKey="stage" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => `$${v / 1000}k`} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(v) => formatCurrency(v)}
                    contentStyle={{ borderRadius: '10px', border: '1px solid #E6E8EE', fontSize: '12px' }}
                  />
                  <Bar dataKey="value" fill="#4F46E5" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <CardHeader title="Recent Sales Activity" subtitle="Latest pipeline movement" />
            <div className="space-y-3">
              {(salesActivities.length ? salesActivities : [{ id: 's0', actor: 'Claire Bennett', text: 'sent Dallas Warehouse proposal ($62,000) to Helios Freight', time: '1d ago' }]).map((a) => (
                <div key={a.id} className="border-l-2 border-emerald-200 pl-3 text-xs">
                  <p className="text-ink">
                    <strong>{a.actor}</strong> {a.text}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">{a.time}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* New Deal Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Deal"
        subtitle="Link to an existing client to surface expansion deals inside Before the Client Call."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="deal-form">Create Deal</Button>
          </>
        }
      >
        <form id="deal-form" onSubmit={handleAddDeal} className="space-y-4">
          <Input label="Deal Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Q2 Analytics Add-on" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Existing Client (Optional)"
              value={form.clientId}
              onChange={(e) => setForm({ ...form, clientId: e.target.value })}
              options={[{ value: '', label: 'New Prospect' }, ...clients.map((c) => ({ value: c.id, label: c.company }))]}
            />
            <Input
              label="Company Name"
              disabled={Boolean(form.clientId)}
              value={form.clientId ? clients.find((c) => c.id === form.clientId)?.company || '' : form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              placeholder="e.g. Vertex Labs"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input label="Value (USD)" type="number" required value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
            <Select label="Stage" value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })} options={OPEN_STAGES} />
            <Input label="Expected Close" type="date" value={form.expectedClose} onChange={(e) => setForm({ ...form, expectedClose: e.target.value })} />
          </div>
          <Textarea label="Discussion Notes" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Context from last sales conversation..." />
        </form>
      </Modal>
    </div>
  );
}
