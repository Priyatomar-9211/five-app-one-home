import React, { useState, useMemo } from 'react';
import {
  Plus,
  Briefcase,
  Users,
  UserCheck,
  Calendar,
  Star,
  MapPin,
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
  Select,
  Tabs,
  Badge,
  StatusBadge,
  Avatar,
  Table,
  TableHead,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
  Modal,
} from '../../components/ui';
import { formatDateTime } from '../../utils/formatters';

const STAGES = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired'];

export function HiringPage() {
  const {
    positions,
    candidates,
    clients,
    activities,
    addPosition,
    addCandidate,
    updateCandidateStage,
  } = useAppData();

  const [tab, setTab] = useState('pipeline');
  const [search, setSearch] = useState('');
  const [posModal, setPosModal] = useState(false);
  const [candModal, setCandModal] = useState(false);

  const [posForm, setPosForm] = useState({
    title: '',
    department: 'Engineering',
    location: 'Remote',
    type: 'Full-time',
    compensation: '$120k – $140k',
    clientId: '',
    clientNote: '',
  });

  const [candForm, setCandForm] = useState({
    name: '',
    email: '',
    positionId: positions[0]?.id || '',
    experience: '5 yrs',
    location: 'Remote',
    notes: '',
  });

  const filteredCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.stage.toLowerCase().includes(q)
    );
  }, [candidates, search]);

  const interviews = useMemo(
    () =>
      candidates
        .filter((c) => c.interviewDate && ['Screening', 'Interview', 'Offer'].includes(c.stage))
        .sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate)),
    [candidates]
  );

  const handleAddPosition = (e) => {
    e.preventDefault();
    if (!posForm.title.trim()) return;
    addPosition({ ...posForm, clientId: posForm.clientId || null });
    setPosModal(false);
    setPosForm({ title: '', department: 'Engineering', location: 'Remote', type: 'Full-time', compensation: '$120k – $140k', clientId: '', clientNote: '' });
  };

  const handleAddCandidate = (e) => {
    e.preventDefault();
    if (!candForm.name.trim()) return;
    addCandidate(candForm);
    setCandModal(false);
    setCandForm({ name: '', email: '', positionId: positions[0]?.id || '', experience: '5 yrs', location: 'Remote', notes: '' });
  };

  const hiringActivities = activities.filter((a) => a.module === 'hiring');

  return (
    <div>
      <PageHeader
        eyebrow="Module 4 of 5 · Talent & Staffing"
        title="Hiring"
        description="Manage open internal and client-embedded positions, candidate pipeline stages, and upcoming interviews."
        actions={
          <>
            <Button variant="secondary" icon={Plus} onClick={() => setCandModal(true)}>
              Add Candidate
            </Button>
            <Button variant="primary" icon={Plus} onClick={() => setPosModal(true)}>
              Open Position
            </Button>
          </>
        }
      />

      {/* KPIs */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Open Positions" value={positions.length} subtext={`${positions.filter((p) => p.status === 'Urgent Hiring').length} urgent client roles`} icon={Briefcase} tone="primary" />
        <KpiCard label="Total Applicants" value={candidates.length} subtext="Across all active pipelines" icon={Users} tone="info" />
        <KpiCard label="Under Review" value={candidates.filter((c) => ['Applied', 'Screening'].includes(c.stage)).length} subtext="Waiting on recruiter action" icon={UserCheck} tone="warning" />
        <KpiCard label="Interviews Scheduled" value={interviews.length} subtext="Next 7 days" icon={Calendar} tone="success" />
      </div>

      {/* Tabs + Search */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          activeTab={tab}
          onChange={setTab}
          variant="pills"
          tabs={[
            { id: 'pipeline', label: 'Recruitment Pipeline', count: candidates.length },
            { id: 'positions', label: 'Open Positions', count: positions.length },
            { id: 'candidates', label: 'Candidates Table', count: filteredCandidates.length },
            { id: 'interviews', label: 'Interviews', count: interviews.length },
          ]}
        />
        <Input
          icon={Search}
          placeholder="Search candidates or roles..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:w-60"
        />
      </div>

      {/* Pipeline Board */}
      {tab === 'pipeline' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {STAGES.map((stage) => {
            const list = filteredCandidates.filter((c) => c.stage === stage);
            return (
              <div
                key={stage}
                className="flex flex-col rounded-card border border-surface-border bg-surface-muted/50 p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <StatusBadge status={stage} size="xs" />
                  <span className="text-xs font-semibold text-ink-muted tabular-nums">
                    {list.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {list.map((c) => {
                    const client = clients.find((cl) => cl.id === c.clientId);
                    return (
                      <div
                        key={c.id}
                        className="rounded-lg border border-surface-border bg-white p-3 shadow-xs"
                      >
                        <div className="flex items-start gap-2.5">
                          <Avatar name={c.name} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-ink">{c.name}</p>
                            <p className="truncate text-[11px] text-ink-muted">{c.role}</p>
                          </div>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-ink-muted">
                          <span className="inline-flex items-center gap-0.5 text-amber-600 font-medium">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {c.rating}
                          </span>
                          <span>{c.experience}</span>
                        </div>
                        {client && (
                          <Badge tone="primary" size="xs" className="mt-2">
                            For: {client.company}
                          </Badge>
                        )}
                        <div className="mt-2.5 pt-2 border-t border-surface-border">
                          <Select
                            value={c.stage}
                            onChange={(e) => updateCandidateStage(c.id, e.target.value)}
                            options={STAGES}
                            selectClassName="h-7 text-[11px] py-0"
                          />
                        </div>
                      </div>
                    );
                  })}
                  {list.length === 0 && (
                    <p className="rounded-lg border border-dashed border-surface-border py-6 text-center text-[11px] text-ink-muted">
                      No candidates
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Open Positions */}
      {tab === 'positions' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {positions.map((pos) => {
            const client = clients.find((c) => c.id === pos.clientId);
            const count = candidates.filter((c) => c.positionId === pos.id).length;
            return (
              <Card key={pos.id}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">
                      {pos.department}
                    </p>
                    <h3 className="mt-0.5 text-sm font-semibold text-ink">{pos.title}</h3>
                  </div>
                  <StatusBadge status={pos.status} size="xs" />
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-ink-secondary">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-ink-muted" />
                    {pos.location}
                  </span>
                  <span>·</span>
                  <span>{pos.type}</span>
                </div>
                <p className="mt-2 font-mono text-xs font-medium text-ink">{pos.compensation}</p>
                {client && (
                  <div className="mt-3 rounded-lg border border-brand-100 bg-brand-50/50 px-2.5 py-2 text-[11px] text-brand-900">
                    <strong>Client-linked ({client.company}):</strong> {pos.clientNote}
                  </div>
                )}
                <div className="mt-3.5 flex items-center justify-between border-t border-surface-border pt-3 text-xs">
                  <span className="font-medium text-ink tabular-nums">{count} applicants</span>
                  <span className="text-ink-muted">Opened {pos.openedDate}</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Candidates Table */}
      {tab === 'candidates' && (
        <Card padding="none" className="overflow-hidden">
          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>Candidate</TableHeaderCell>
                <TableHeaderCell>Role</TableHeaderCell>
                <TableHeaderCell>Client Link</TableHeaderCell>
                <TableHeaderCell>Experience</TableHeaderCell>
                <TableHeaderCell>Rating</TableHeaderCell>
                <TableHeaderCell>Stage</TableHeaderCell>
                <TableHeaderCell>Move Stage</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {filteredCandidates.map((c) => {
                const client = clients.find((cl) => cl.id === c.clientId);
                return (
                  <TableRow key={c.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={c.name} size="sm" />
                        <div>
                          <p className="font-medium text-ink">{c.name}</p>
                          <p className="text-[11px] text-ink-muted">{c.location}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-ink-secondary">{c.role}</TableCell>
                    <TableCell>
                      {client ? <Badge tone="primary" size="xs">{client.company}</Badge> : <span className="text-xs text-ink-muted">Internal</span>}
                    </TableCell>
                    <TableCell className="text-xs text-ink-secondary">{c.experience}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {c.rating}
                      </span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={c.stage} />
                    </TableCell>
                    <TableCell className="w-36">
                      <Select
                        value={c.stage}
                        onChange={(e) => updateCandidateStage(c.id, e.target.value)}
                        options={STAGES}
                        selectClassName="h-8 text-xs"
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Interviews */}
      {tab === 'interviews' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {interviews.map((c) => {
              const client = clients.find((cl) => cl.id === c.clientId);
              return (
                <Card key={c.id} padding="sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar name={c.name} size="md" />
                      <div>
                        <p className="text-sm font-semibold text-ink">{c.name}</p>
                        <p className="text-xs text-ink-muted">
                          {c.role} {client ? `· ${client.company}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone="info" icon={Calendar}>
                        {formatDateTime(c.interviewDate)}
                      </Badge>
                      <StatusBadge status={c.stage} />
                    </div>
                  </div>
                  {c.notes && (
                    <p className="mt-2.5 border-t border-surface-border pt-2 text-xs text-ink-secondary">
                      {c.notes}
                    </p>
                  )}
                </Card>
              );
            })}
          </div>
          <Card>
            <CardHeader title="Recent Recruitment Activity" subtitle="Latest stage updates" />
            <div className="space-y-3">
              {(hiringActivities.length ? hiringActivities : [{ id: 'h0', actor: 'Rohan Mehta', text: 'scheduled finalist interviews for Northwind Labs', time: '2h ago' }]).map((a) => (
                <div key={a.id} className="text-xs border-l-2 border-brand-200 pl-3">
                  <p className="text-ink">
                    <strong>{a.actor}</strong> {a.text}
                  </p>
                  <p className="text-[11px] text-ink-muted mt-0.5">{a.time}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Add Position Modal */}
      <Modal
        open={posModal}
        onClose={() => setPosModal(false)}
        title="Open New Position"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPosModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="pos-form">Publish Role</Button>
          </>
        }
      >
        <form id="pos-form" onSubmit={handleAddPosition} className="space-y-4">
          <Input label="Job Title" required value={posForm.title} onChange={(e) => setPosForm({ ...posForm, title: e.target.value })} placeholder="e.g. Senior React Native Engineer" />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Department" value={posForm.department} onChange={(e) => setPosForm({ ...posForm, department: e.target.value })} options={['Engineering', 'Design', 'Product', 'Content', 'Sales']} />
            <Select label="Employment Type" value={posForm.type} onChange={(e) => setPosForm({ ...posForm, type: e.target.value })} options={['Full-time', 'Contract', 'Contract-to-Hire', 'Part-time']} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Location" value={posForm.location} onChange={(e) => setPosForm({ ...posForm, location: e.target.value })} />
            <Input label="Compensation Range" value={posForm.compensation} onChange={(e) => setPosForm({ ...posForm, compensation: e.target.value })} />
          </div>
          <Select
            label="Link to Client (Optional — shows on Call Brief)"
            value={posForm.clientId}
            onChange={(e) => setPosForm({ ...posForm, clientId: e.target.value })}
            options={[{ value: '', label: 'Internal Role' }, ...clients.map((c) => ({ value: c.id, label: c.company }))]}
          />
        </form>
      </Modal>

      {/* Add Candidate Modal */}
      <Modal
        open={candModal}
        onClose={() => setCandModal(false)}
        title="Add Candidate"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCandModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit" form="cand-form">Add Candidate</Button>
          </>
        }
      >
        <form id="cand-form" onSubmit={handleAddCandidate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Full Name" required value={candForm.name} onChange={(e) => setCandForm({ ...candForm, name: e.target.value })} placeholder="e.g. Elena Kim" />
            <Input label="Email" type="email" value={candForm.email} onChange={(e) => setCandForm({ ...candForm, email: e.target.value })} />
          </div>
          <Select
            label="Position"
            value={candForm.positionId}
            onChange={(e) => setCandForm({ ...candForm, positionId: e.target.value })}
            options={positions.map((p) => ({ value: p.id, label: p.title }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Experience" value={candForm.experience} onChange={(e) => setCandForm({ ...candForm, experience: e.target.value })} />
            <Input label="Location" value={candForm.location} onChange={(e) => setCandForm({ ...candForm, location: e.target.value })} />
          </div>
          <Input label="Recruiter Notes" value={candForm.notes} onChange={(e) => setCandForm({ ...candForm, notes: e.target.value })} placeholder="Initial screening impression..." />
        </form>
      </Modal>
    </div>
  );
}
