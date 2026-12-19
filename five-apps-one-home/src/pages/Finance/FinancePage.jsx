import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  Plus,
  Search,
  Wallet,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingDown,
  TrendingUp,
  Send,
  Receipt,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { REVENUE_SERIES } from '../../data/seedData';
import { PageHeader } from '../../components/shared/PageHeader';
import { KpiCard } from '../../components/shared/KpiCard';
import {
  Card,
  CardHeader,
  Button,
  Input,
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
  EmptyState,
} from '../../components/ui';
import { formatCurrency, formatDate } from '../../utils/formatters';

export function FinancePage() {
  const {
    invoices,
    expenses,
    clients,
    projects,
    addInvoice,
    markInvoiceStatus,
    addExpense,
    sendInvoiceReminder,
  } = useAppData();

  const [tab, setTab] = useState('invoices');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [invoiceModal, setInvoiceModal] = useState(false);
  const [expenseModal, setExpenseModal] = useState(false);
  const [toast, setToast] = useState(null);

  const [invForm, setInvForm] = useState({
    clientId: clients[0]?.id || '',
    projectId: projects[0]?.id || '',
    description: '',
    amount: '15000',
    dueDate: '2027-01-15',
  });

  const [expForm, setExpForm] = useState({
    title: '',
    vendor: '',
    category: 'Software',
    amount: '1200',
  });

  const totals = useMemo(() => {
    const paid = invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + i.amount, 0);
    const pending = invoices.filter((i) => i.status === 'pending').reduce((s, i) => s + i.amount, 0);
    const overdue = invoices.filter((i) => i.status === 'overdue').reduce((s, i) => s + i.amount, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    return {
      totalRevenue: paid + pending + overdue,
      paid,
      pending,
      overdue,
      totalExpenses,
      profit: paid - totalExpenses,
    };
  }, [invoices, expenses]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((i) => {
      const client = clients.find((c) => c.id === i.clientId);
      const q = search.trim().toLowerCase();
      const matchQ =
        !q ||
        i.id.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        (client?.company || '').toLowerCase().includes(q);
      const matchS = statusFilter === 'all' || i.status === statusFilter;
      return matchQ && matchS;
    });
  }, [invoices, clients, search, statusFilter]);

  const transactions = useMemo(() => {
    const paidTx = invoices
      .filter((i) => i.status === 'paid')
      .map((i) => ({
        id: i.id,
        date: i.paidDate || i.issueDate,
        title: `${i.id} — ${i.description}`,
        counterparty: clients.find((c) => c.id === i.clientId)?.company || 'Client',
        category: 'Client Invoice',
        amount: i.amount,
        kind: 'inflow',
      }));
    const expTx = expenses.map((e) => ({
      id: e.id,
      date: e.date,
      title: e.title,
      counterparty: e.vendor,
      category: e.category,
      amount: e.amount,
      kind: 'outflow',
    }));
    return [...paidTx, ...expTx].sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [invoices, expenses, clients]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handleAddInvoice = (e) => {
    e.preventDefault();
    if (!invForm.description.trim()) return;
    addInvoice(invForm);
    setInvoiceModal(false);
    setInvForm({ clientId: clients[0]?.id || '', projectId: projects[0]?.id || '', description: '', amount: '15000', dueDate: '2027-01-15' });
    showToast('Invoice created and linked to client.');
  };

  const handleAddExpense = (e) => {
    e.preventDefault();
    if (!expForm.title.trim()) return;
    addExpense(expForm);
    setExpenseModal(false);
    setExpForm({ title: '', vendor: '', category: 'Software', amount: '1200' });
    showToast('Expense recorded.');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 3 of 5 · Billing & Cashflow"
        title="Finance"
        description="Monitor revenue, paid and overdue invoices, operating expenses, profit margin, and transaction history."
        actions={
          <>
            <Button variant="secondary" icon={TrendingDown} onClick={() => setExpenseModal(true)}>
              Record Expense
            </Button>
            <Button variant="primary" icon={Plus} onClick={() => setInvoiceModal(true)}>
              New Invoice
            </Button>
          </>
        }
      />

      {toast && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {toast}
        </div>
      )}

      {/* Financial KPI Grid */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total Billed" value={formatCurrency(totals.totalRevenue, { compact: true })} icon={Wallet} tone="primary" />
        <KpiCard label="Paid Invoices" value={formatCurrency(totals.paid, { compact: true })} icon={CheckCircle2} tone="success" />
        <KpiCard label="Pending" value={formatCurrency(totals.pending, { compact: true })} icon={Clock} tone="warning" />
        <KpiCard label="Overdue" value={formatCurrency(totals.overdue, { compact: true })} icon={AlertCircle} tone="danger" />
        <KpiCard label="Expenses" value={formatCurrency(totals.totalExpenses, { compact: true })} icon={TrendingDown} tone="default" />
        <KpiCard
          label="Net Profit"
          value={formatCurrency(totals.profit, { compact: true })}
          subtext="Collected minus expenses"
          icon={TrendingUp}
          tone={totals.profit >= 0 ? 'success' : 'danger'}
        />
      </div>

      {/* Chart */}
      <Card className="mb-6">
        <CardHeader
          title="Revenue vs Expenses (6 Months)"
          subtitle="Monthly cashflow comparison across active accounts"
        />
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={REVENUE_SERIES} margin={{ top: 6, right: 12, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F4" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => `$${v / 1000}k`} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(v) => formatCurrency(v)}
                contentStyle={{ borderRadius: '10px', border: '1px solid #E6E8EE', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="revenue" name="Revenue" fill="#4F46E5" radius={[6, 6, 0, 0]} maxBarSize={36} />
              <Bar dataKey="expenses" name="Expenses" fill="#CBD5E1" radius={[6, 6, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Tabs */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          activeTab={tab}
          onChange={setTab}
          variant="pills"
          tabs={[
            { id: 'invoices', label: 'Invoices', count: invoices.length },
            { id: 'transactions', label: 'Transactions', count: transactions.length },
            { id: 'expenses', label: 'Expenses', count: expenses.length },
          ]}
        />

        {tab === 'invoices' && (
          <div className="flex items-center gap-2">
            <Input
              icon={Search}
              placeholder="Search invoices..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-52"
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'paid', label: 'Paid' },
                { value: 'pending', label: 'Pending' },
                { value: 'overdue', label: 'Overdue' },
              ]}
              className="w-36"
            />
          </div>
        )}
      </div>

      {/* Invoices Table */}
      {tab === 'invoices' && (
        filteredInvoices.length === 0 ? (
          <EmptyState icon={Receipt} title="No invoices found" description="Adjust filters or create a new invoice." />
        ) : (
          <Card padding="none" className="overflow-hidden">
            <Table>
              <TableHead>
                <tr>
                  <TableHeaderCell>Invoice</TableHeaderCell>
                  <TableHeaderCell>Client</TableHeaderCell>
                  <TableHeaderCell>Description</TableHeaderCell>
                  <TableHeaderCell>Due Date</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell align="right">Amount</TableHeaderCell>
                  <TableHeaderCell align="right">Actions</TableHeaderCell>
                </tr>
              </TableHead>
              <TableBody>
                {filteredInvoices.map((inv) => {
                  const client = clients.find((c) => c.id === inv.clientId);
                  return (
                    <TableRow key={inv.id}>
                      <TableCell className="font-mono text-xs font-semibold text-ink">
                        {inv.id}
                      </TableCell>
                      <TableCell className="font-medium text-ink">
                        {client?.company || '—'}
                      </TableCell>
                      <TableCell className="text-xs text-ink-secondary">
                        {inv.description}
                      </TableCell>
                      <TableCell className="text-xs text-ink-secondary whitespace-nowrap">
                        {formatDate(inv.dueDate)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={inv.status} />
                      </TableCell>
                      <TableCell align="right" className="font-mono text-sm font-semibold text-ink tabular-nums">
                        {formatCurrency(inv.amount)}
                      </TableCell>
                      <TableCell align="right">
                        <div className="flex items-center justify-end gap-1.5">
                          {inv.status !== 'paid' ? (
                            <>
                              <Button
                                size="xs"
                                variant="ghost"
                                icon={Send}
                                onClick={() => {
                                  sendInvoiceReminder(inv.id);
                                  showToast(`Reminder sent to ${client?.company || 'client'} for ${inv.id}.`);
                                }}
                              >
                                Remind
                              </Button>
                              <Button
                                size="xs"
                                variant="success"
                                onClick={() => {
                                  markInvoiceStatus(inv.id, 'paid');
                                  showToast(`${inv.id} marked Paid — Home & Client Call Brief updated.`);
                                }}
                              >
                                Mark Paid
                              </Button>
                            </>
                          ) : (
                            <span className="text-xs text-ink-muted">
                              Paid {formatDate(inv.paidDate)}
                            </span>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        )
      )}

      {/* Transactions Table */}
      {tab === 'transactions' && (
        <Card padding="none" className="overflow-hidden">
          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>Date</TableHeaderCell>
                <TableHeaderCell>Description</TableHeaderCell>
                <TableHeaderCell>Counterparty</TableHeaderCell>
                <TableHeaderCell>Category</TableHeaderCell>
                <TableHeaderCell>Type</TableHeaderCell>
                <TableHeaderCell align="right">Amount</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={`${tx.kind}-${tx.id}`}>
                  <TableCell className="text-xs text-ink-muted whitespace-nowrap">
                    {formatDate(tx.date)}
                  </TableCell>
                  <TableCell className="font-medium text-ink">{tx.title}</TableCell>
                  <TableCell className="text-xs text-ink-secondary">{tx.counterparty}</TableCell>
                  <TableCell>
                    <Badge tone="neutral" size="xs">{tx.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge tone={tx.kind === 'inflow' ? 'success' : 'danger'} size="xs">
                      {tx.kind === 'inflow' ? 'Inflow' : 'Outflow'}
                    </Badge>
                  </TableCell>
                  <TableCell
                    align="right"
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      tx.kind === 'inflow' ? 'text-emerald-700' : 'text-ink'
                    }`}
                  >
                    {tx.kind === 'inflow' ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Expenses Table */}
      {tab === 'expenses' && (
        <Card padding="none" className="overflow-hidden">
          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>ID</TableHeaderCell>
                <TableHeaderCell>Expense Title</TableHeaderCell>
                <TableHeaderCell>Vendor</TableHeaderCell>
                <TableHeaderCell>Category</TableHeaderCell>
                <TableHeaderCell>Date</TableHeaderCell>
                <TableHeaderCell align="right">Amount</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {expenses.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-mono text-xs text-ink-muted">{e.id}</TableCell>
                  <TableCell className="font-medium text-ink">{e.title}</TableCell>
                  <TableCell className="text-xs text-ink-secondary">{e.vendor}</TableCell>
                  <TableCell>
                    <Badge tone="neutral" size="xs">{e.category}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-ink-muted">{formatDate(e.date)}</TableCell>
                  <TableCell align="right" className="font-mono font-semibold text-ink tabular-nums">
                    {formatCurrency(e.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* New Invoice Modal */}
      <Modal
        open={invoiceModal}
        onClose={() => setInvoiceModal(false)}
        title="Create New Invoice"
        subtitle="New invoices instantly appear in Finance, Home, and the client's Call Brief."
        footer={
          <>
            <Button variant="secondary" onClick={() => setInvoiceModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="inv-form">Issue Invoice</Button>
          </>
        }
      >
        <form id="inv-form" onSubmit={handleAddInvoice} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Client"
              value={invForm.clientId}
              onChange={(e) => setInvForm({ ...invForm, clientId: e.target.value })}
              options={clients.map((c) => ({ value: c.id, label: c.company }))}
            />
            <Select
              label="Project"
              value={invForm.projectId}
              onChange={(e) => setInvForm({ ...invForm, projectId: e.target.value })}
              options={projects.map((p) => ({ value: p.id, label: p.name }))}
            />
          </div>
          <Input
            label="Line Item / Description"
            required
            placeholder="e.g. Phase 2 Design Milestone"
            value={invForm.description}
            onChange={(e) => setInvForm({ ...invForm, description: e.target.value })}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Amount (USD)"
              type="number"
              required
              value={invForm.amount}
              onChange={(e) => setInvForm({ ...invForm, amount: e.target.value })}
            />
            <Input
              label="Due Date"
              type="date"
              required
              value={invForm.dueDate}
              onChange={(e) => setInvForm({ ...invForm, dueDate: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* New Expense Modal */}
      <Modal
        open={expenseModal}
        onClose={() => setExpenseModal(false)}
        title="Record Operating Expense"
        footer={
          <>
            <Button variant="secondary" onClick={() => setExpenseModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="exp-form">Save Expense</Button>
          </>
        }
      >
        <form id="exp-form" onSubmit={handleAddExpense} className="space-y-4">
          <Input label="Description" required value={expForm.title} onChange={(e) => setExpForm({ ...expForm, title: e.target.value })} placeholder="e.g. Analytics SaaS renewal" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Vendor" required value={expForm.vendor} onChange={(e) => setExpForm({ ...expForm, vendor: e.target.value })} placeholder="e.g. Amplitude" />
            <Select label="Category" value={expForm.category} onChange={(e) => setExpForm({ ...expForm, category: e.target.value })} options={['Software', 'Payroll', 'Compliance', 'Operations', 'Hiring']} />
          </div>
          <Input label="Amount (USD)" type="number" required value={expForm.amount} onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })} />
        </form>
      </Modal>
    </div>
  );
}
