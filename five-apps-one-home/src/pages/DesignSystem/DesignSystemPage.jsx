import React, { useState } from 'react';
import {
  Check,
  Copy,
  Search,
  Plus,
  Mail,
  Trash2,
  FolderOpen,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '../../components/shared/PageHeader';
import {
  Card,
  CardHeader,
  Button,
  Input,
  Select,
  Badge,
  StatusBadge,
  WaitingBadge,
  Tabs,
  Table,
  TableHead,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
  EmptyState,
  Alert,
} from '../../components/ui';

const COLOR_GROUPS = [
  {
    title: 'Brand & Neutral Palette',
    colors: [
      { name: 'Primary (Indigo 600)', hex: '#4F46E5', token: '--color-primary', usage: 'Primary CTAs, active nav, key charts' },
      { name: 'Primary Soft', hex: '#EEF2FF', token: '--color-primary-soft', usage: 'Active pills, soft highlight surfaces' },
      { name: 'Secondary (Slate 900)', hex: '#0F172A', token: '--color-secondary', usage: 'Headings, dark action CTAs' },
      { name: 'App Background', hex: '#F7F8FA', token: '--color-bg', usage: 'Main workspace backdrop' },
      { name: 'Card Surface', hex: '#FFFFFF', token: '--color-surface', usage: 'Cards, modals, table rows' },
      { name: 'Hairline Border', hex: '#E6E8EE', token: '--color-border', usage: '1px dividers and card outlines' },
    ],
  },
  {
    title: 'Text & Semantic Colors',
    colors: [
      { name: 'Text Primary', hex: '#0F172A', token: '--color-text-primary', usage: 'Titles, values, strong labels' },
      { name: 'Text Secondary', hex: '#475569', token: '--color-text-secondary', usage: 'Body copy, table cells' },
      { name: 'Text Muted', hex: '#64748B', token: '--color-text-muted', usage: 'Captions, metadata, icons' },
      { name: 'Success (Emerald)', hex: '#059669', token: '--color-success', usage: 'Paid, Won, Completed, On Track' },
      { name: 'Warning (Amber)', hex: '#D97706', token: '--color-warning', usage: 'Waiting on Client, Pending, At Risk' },
      { name: 'Error (Red)', hex: '#DC2626', token: '--color-danger', usage: 'Waiting on Us, Overdue, Blocked' },
    ],
  },
];

const TYPE_SCALE = [
  { role: 'Display / Page Title', spec: '24px · 600 Semibold · -0.02em', sample: 'Five Apps, One Home', cls: 'text-2xl font-semibold tracking-tight' },
  { role: 'Section Heading', spec: '18px · 600 Semibold · -0.01em', sample: 'Before the Client Call', cls: 'text-lg font-semibold tracking-tight' },
  { role: 'Card Title', spec: '14px · 600 Semibold', sample: 'Revenue vs Expenses Overview', cls: 'text-sm font-semibold' },
  { role: 'Body Default', spec: '14px · 400 Regular · 1.5 lh', sample: 'Eliminate context switching between Projects, Clients, Finance, Hiring, and Sales.', cls: 'text-sm text-ink-secondary' },
  { role: 'Caption / Meta', spec: '12px · 500 Medium', sample: 'Updated 10 minutes ago · Northwind Labs', cls: 'text-xs font-medium text-ink-muted' },
  { role: 'Monospace / Tabular', spec: '13px · JetBrains Mono · 500', sample: 'INV-2041 · $18,500 · +14.2%', cls: 'font-mono text-[13px] font-medium tabular-nums' },
];

const SPACING_SCALE = [
  { token: '4px', name: 'space-1', usage: 'Tight icon gaps, chip spacing', px: 4 },
  { token: '8px', name: 'space-2', usage: 'Inline button & badge gaps', px: 8 },
  { token: '12px', name: 'space-3', usage: 'Compact list rows & form rows', px: 12 },
  { token: '16px', name: 'space-4', usage: 'Default card padding & grid gutter', px: 16 },
  { token: '20px', name: 'space-5', usage: 'Standard card interior padding', px: 20 },
  { token: '24px', name: 'space-6', usage: 'Section spacing & header bottom margin', px: 24 },
  { token: '32px', name: 'space-8', usage: 'Major page section separation', px: 32 },
  { token: '48px', name: 'space-12', usage: 'Empty state vertical padding', px: 48 },
];

export function DesignSystemPage() {
  const [copiedHex, setCopiedHex] = useState(null);
  const [demoTab, setDemoTab] = useState('overview');
  const [pillTab, setPillTab] = useState('active');
  const [showAlert, setShowAlert] = useState(true);

  const copyColor = (hex) => {
    navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Foundation · Single Source of Truth"
        title="Design System"
        description="Every button, input, table row, badge, card, tab, empty state, and alert shown here is the exact shared component rendered across all 5 modules."
        meta={
          <>
            <Badge tone="primary" icon={Sparkles}>OneHome UI v1.0</Badge>
            <Badge tone="neutral">Inter + JetBrains Mono</Badge>
            <Badge tone="success" dot>8 Core Components</Badge>
          </>
        }
      />

      {/* A. COLORS */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight text-ink">A. Colors</h2>
        {COLOR_GROUPS.map((group) => (
          <div key={group.title} className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              {group.title}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.colors.map((c) => (
                <button
                  key={c.hex + c.name}
                  type="button"
                  onClick={() => copyColor(c.hex)}
                  className="group flex items-center gap-3.5 rounded-card border border-surface-border bg-white p-3.5 text-left shadow-xs transition hover:border-surface-border-strong hover:shadow-sm"
                >
                  <div
                    className="h-12 w-12 shrink-0 rounded-lg border border-black/10 shadow-inner"
                    style={{ backgroundColor: c.hex }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-ink">{c.name}</p>
                      {copiedHex === c.hex ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-ink-muted opacity-0 transition group-hover:opacity-100 shrink-0" />
                      )}
                    </div>
                    <p className="font-mono text-[11px] text-brand-700">
                      {c.hex} · {c.token}
                    </p>
                    <p className="truncate text-[11px] text-ink-muted">{c.usage}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* B. TYPOGRAPHY */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight text-ink">B. Typography</h2>
        <Card padding="none" className="divide-y divide-surface-border overflow-hidden">
          {TYPE_SCALE.map((t) => (
            <div
              key={t.role}
              className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="sm:w-64 shrink-0">
                <p className="text-xs font-semibold text-ink">{t.role}</p>
                <p className="font-mono text-[11px] text-ink-muted">{t.spec}</p>
              </div>
              <p className={`flex-1 ${t.cls}`}>{t.sample}</p>
            </div>
          ))}
        </Card>
      </section>

      {/* C. SPACING */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight text-ink">C. Spacing Scale</h2>
        <Card>
          <div className="space-y-3">
            {SPACING_SCALE.map((s) => (
              <div key={s.name} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
                <div className="flex items-center gap-2 sm:w-44 shrink-0">
                  <span className="font-mono text-xs font-semibold text-ink w-10">{s.token}</span>
                  <span className="font-mono text-[11px] text-ink-muted">{s.name}</span>
                </div>
                <div className="w-40 shrink-0">
                  <div
                    className="h-3 rounded bg-brand-600/85"
                    style={{ width: `${Math.min(140, s.px * 2.5)}px` }}
                  />
                </div>
                <span className="text-xs text-ink-secondary">{s.usage}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-surface-border pt-4 text-xs sm:grid-cols-3">
            <div className="rounded-lg bg-surface-muted/60 p-3">
              <p className="font-semibold text-ink">Radii</p>
              <p className="mt-0.5 text-ink-secondary">Cards: 12px · Controls: 8px · Pills: 9999px</p>
            </div>
            <div className="rounded-lg bg-surface-muted/60 p-3">
              <p className="font-semibold text-ink">Card Padding</p>
              <p className="mt-0.5 text-ink-secondary">Compact: 16px · Default: 20px · Modal: 24px</p>
            </div>
            <div className="rounded-lg bg-surface-muted/60 p-3">
              <p className="font-semibold text-ink">Component Gaps</p>
              <p className="mt-0.5 text-ink-secondary">Grid gutter: 16–20px · Form fields: 16px</p>
            </div>
          </div>
        </Card>
      </section>

      {/* D. 8 CORE REUSABLE COMPONENTS */}
      <section className="space-y-5">
        <h2 className="text-lg font-semibold tracking-tight text-ink">D. 8 Core Reusable Components</h2>

        {/* 1. Buttons */}
        <Card>
          <CardHeader title="1. Buttons" subtitle="Primary, Secondary, Dark, Ghost, Danger, Success, sizes & loading states" />
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="primary" icon={Plus}>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="dark" iconRight={ArrowRight}>Dark CTA</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="success">Mark Paid</Button>
            <Button variant="danger-soft" icon={Trash2}>Remove</Button>
            <Button variant="primary" loading>Saving</Button>
            <Button variant="secondary" disabled>Disabled</Button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-surface-border pt-4">
            <Button variant="primary" size="xs">Extra Small</Button>
            <Button variant="primary" size="sm">Small</Button>
            <Button variant="primary" size="md">Medium</Button>
            <Button variant="primary" size="lg">Large</Button>
          </div>
        </Card>

        {/* 2. Input Fields */}
        <Card>
          <CardHeader title="2. Input Fields & Selects" subtitle="Consistent heights (36px), focus rings, helper & error states" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Input label="Search Input" icon={Search} placeholder="Search records..." />
            <Input label="Email Field" type="email" icon={Mail} helperText="Used for invoice reminders." placeholder="elena@northwind.io" />
            <Input label="Error State" defaultValue="invalid@" error="Please enter a valid email address." />
            <Select label="Select Dropdown" options={['Waiting on Us', 'Waiting on Client', 'All Clear']} />
          </div>
        </Card>

        {/* 3. Table Rows */}
        <Card padding="none" className="overflow-hidden">
          <div className="p-5 pb-3">
            <CardHeader title="3. Table Rows" subtitle="Clean tabular layout with hover feedback, tabular numbers, and aligned actions" className="mb-0" />
          </div>
          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>ID</TableHeaderCell>
                <TableHeaderCell>Item</TableHeaderCell>
                <TableHeaderCell>Ownership</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell align="right">Value</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              <TableRow onClick={() => {}}>
                <TableCell className="font-mono text-xs font-semibold">INV-2041</TableCell>
                <TableCell className="font-medium">Northwind Billing Milestone 2</TableCell>
                <TableCell><WaitingBadge owner="us" size="xs" /></TableCell>
                <TableCell><StatusBadge status="overdue" size="xs" /></TableCell>
                <TableCell align="right" className="font-mono font-semibold tabular-nums">$18,500</TableCell>
              </TableRow>
              <TableRow onClick={() => {}} selected>
                <TableCell className="font-mono text-xs font-semibold">INV-2042</TableCell>
                <TableCell className="font-medium">Enterprise SSO Deposit (Selected Row)</TableCell>
                <TableCell><WaitingBadge owner="client" size="xs" /></TableCell>
                <TableCell><StatusBadge status="pending" size="xs" /></TableCell>
                <TableCell align="right" className="font-mono font-semibold tabular-nums">$14,000</TableCell>
              </TableRow>
              <TableRow onClick={() => {}}>
                <TableCell className="font-mono text-xs font-semibold">INV-2039</TableCell>
                <TableCell className="font-medium">Helios Fleet Command Center</TableCell>
                <TableCell><WaitingBadge owner="clear" size="xs" /></TableCell>
                <TableCell><StatusBadge status="paid" size="xs" /></TableCell>
                <TableCell align="right" className="font-mono font-semibold tabular-nums">$32,000</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Card>

        {/* 4. Status Tags */}
        <Card>
          <CardHeader title="4. Status Tags & Ball-in-Court Badges" subtitle="Instant visual distinction across all 5 modules" />
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-28 text-xs font-medium text-ink-muted">Ownership:</span>
              <WaitingBadge owner="us" count={2} />
              <WaitingBadge owner="client" count={3} />
              <WaitingBadge owner="clear" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-28 text-xs font-medium text-ink-muted">Module states:</span>
              <StatusBadge status="On Track" />
              <StatusBadge status="At Risk" />
              <StatusBadge status="Blocked" />
              <StatusBadge status="paid" />
              <StatusBadge status="pending" />
              <StatusBadge status="overdue" />
              <StatusBadge status="Negotiation" />
              <StatusBadge status="Won" />
              <StatusBadge status="Offer" />
            </div>
          </div>
        </Card>

        {/* 5. Cards */}
        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold text-ink px-1">5. Cards</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card>
              <p className="text-xs font-semibold text-ink">Standard Surface Card</p>
              <p className="mt-1 text-xs text-ink-secondary">White background, 1px `#E6E8EE` border, subtle shadow-xs, 12px radius.</p>
            </Card>
            <Card interactive>
              <p className="text-xs font-semibold text-ink">Interactive Hover Card</p>
              <p className="mt-1 text-xs text-ink-secondary">Subtle border strengthening and elevation shift on hover for clickable items.</p>
            </Card>
            <Card className="border-brand-200 bg-brand-50/40">
              <p className="text-xs font-semibold text-brand-900">Highlighted Context Card</p>
              <p className="mt-1 text-xs text-brand-800/80">Reserved sparingly for critical moments like the latest client message.</p>
            </Card>
          </div>
        </div>

        {/* 6. Tabs */}
        <Card>
          <CardHeader title="6. Tabs" subtitle="Underline navigation tabs and segmented pill switchers" />
          <div className="space-y-5">
            <Tabs
              activeTab={demoTab}
              onChange={setDemoTab}
              tabs={[
                { id: 'overview', label: 'Overview', count: 8 },
                { id: 'approvals', label: 'Approvals', count: 4 },
                { id: 'history', label: 'History' },
              ]}
            />
            <Tabs
              activeTab={pillTab}
              onChange={setPillTab}
              variant="pills"
              tabs={[
                { id: 'active', label: 'Active', count: 6 },
                { id: 'archived', label: 'Archived', count: 2 },
                { id: 'all', label: 'All' },
              ]}
            />
          </div>
        </Card>

        {/* 7. Empty States */}
        <Card>
          <CardHeader title="7. Empty States" subtitle="Friendly guidance with a clear recovery action" />
          <EmptyState
            icon={FolderOpen}
            title="No client-linked roles yet"
            description="When a client requests embedded staffing, link the open position and it will appear right inside their Call Brief."
            action={<Button variant="primary" size="sm" icon={Plus}>Link Position</Button>}
          />
        </Card>

        {/* 8. Alerts */}
        <Card>
          <CardHeader title="8. Alerts" subtitle="Semantic feedback banners with optional dismiss or action buttons" />
          <div className="space-y-3">
            <Alert variant="info" title="Info — Unified Workspace">
              Switching roles updates navigation without hiding underlying project data.
            </Alert>
            <Alert variant="success" title="Success — Synced Across Modules">
              INV-2041 marked Paid. Finance KPIs and Northwind Call Brief updated automatically.
            </Alert>
            <Alert variant="warning" title="Warning — Waiting on Client">
              Northwind Labs has not confirmed SSO metadata XML (due Dec 22).
            </Alert>
            {showAlert ? (
              <Alert
                variant="danger"
                title="Urgent — Call in 10 Minutes"
                onDismiss={() => setShowAlert(false)}
                action={<Button size="xs" variant="danger-soft">Open Brief</Button>}
              >
                Review Checkout v3 legal copy and overdue invoice INV-2041 before joining.
              </Alert>
            ) : (
              <Button size="xs" variant="secondary" onClick={() => setShowAlert(true)}>
                Restore dismissed alert
              </Button>
            )}
          </div>
        </Card>
      </section>
    </div>
  );
}
