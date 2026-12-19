import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  CheckCircle2,
  Circle,
  Calendar,
  AlertTriangle,
  FolderKanban,
  Activity,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { TEAM_MEMBERS } from '../../data/seedData';
import { PageHeader } from '../../components/shared/PageHeader';
import { KpiCard } from '../../components/shared/KpiCard';
import {
  Card,
  Button,
  Input,
  Select,
  StatusBadge,
  Badge,
  ProgressBar,
  Avatar,
  AvatarGroup,
  Table,
  TableHead,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
  Modal,
  EmptyState,
} from '../../components/ui';
import {
  calcProjectProgress,
  formatDate,
  formatCurrency,
  relativeDueLabel,
} from '../../utils/formatters';

export function ProjectsPage() {
  const {
    projects,
    clients,
    addProject,
    updateProject,
    toggleProjectTask,
    addProjectTask,
  } = useAppData();

  const [view, setView] = useState('table');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');

  const [form, setForm] = useState({
    name: '',
    clientId: clients[0]?.id || '',
    manager: TEAM_MEMBERS[1].name,
    priority: 'High',
    status: 'In Progress',
    startDate: '2026-12-19',
    deadline: '2027-01-30',
    budget: '35000',
  });

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const client = clients.find((c) => c.id === p.clientId);
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.manager.toLowerCase().includes(q) ||
        (client?.company || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || p.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [projects, clients, search, statusFilter, priorityFilter]);

  const selectedProject = projects.find((p) => p.id === selectedId) || null;

  const avgCompletion = useMemo(() => {
    if (!projects.length) return 0;
    const sum = projects.reduce((s, p) => s + calcProjectProgress(p), 0);
    return Math.round(sum / projects.length);
  }, [projects]);

  const pendingTasksTotal = projects.reduce(
    (sum, p) => sum + p.tasks.filter((t) => !t.completed).length,
    0
  );
  const completedTasksTotal = projects.reduce(
    (sum, p) => sum + p.tasks.filter((t) => t.completed).length,
    0
  );

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addProject({
      ...form,
      budget: Number(form.budget) || 0,
      team: [form.manager, 'Priya Nair', 'Daniel Brooks'].filter((v, i, a) => a.indexOf(v) === i),
    });
    setCreateOpen(false);
    setForm({
      name: '',
      clientId: clients[0]?.id || '',
      manager: TEAM_MEMBERS[1].name,
      priority: 'High',
      status: 'In Progress',
      startDate: '2026-12-19',
      deadline: '2027-01-30',
      budget: '35000',
    });
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!selectedProject || !newTaskText.trim()) return;
    addProjectTask(selectedProject.id, newTaskText, selectedProject.manager);
    setNewTaskText('');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 1 of 5 · Delivery"
        title="Projects"
        description="Track deliverables, milestones, task completion, team ownership, and project health across every client."
        actions={
          <Button variant="primary" icon={Plus} onClick={() => setCreateOpen(true)}>
            New Project
          </Button>
        }
      />

      {/* Summary KPIs */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Projects"
          value={projects.length}
          subtext={`${projects.filter((p) => p.status !== 'Completed').length} active`}
          icon={FolderKanban}
          tone="primary"
        />
        <KpiCard
          label="At Risk"
          value={projects.filter((p) => p.status === 'At Risk').length}
          subtext="Need deadline or scope attention"
          icon={AlertTriangle}
          tone="warning"
        />
        <KpiCard
          label="Average Completion"
          value={`${avgCompletion}%`}
          subtext="Live from task checklists"
          icon={Activity}
          tone="success"
        />
        <KpiCard
          label="Tasks Status"
          value={`${completedTasksTotal} / ${completedTasksTotal + pendingTasksTotal}`}
          subtext={`${pendingTasksTotal} pending tasks remaining`}
          icon={CheckCircle2}
          tone="info"
        />
      </div>

      {/* Filters Toolbar */}
      <Card className="mb-5" padding="sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
            <Input
              icon={Search}
              placeholder="Search projects, clients, or managers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="sm:max-w-xs"
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={['All', 'On Track', 'In Progress', 'In Review', 'At Risk', 'Completed']}
              className="sm:w-40"
            />
            <Select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              options={['All', 'High', 'Medium', 'Low']}
              className="sm:w-36"
            />
          </div>

          <div className="inline-flex items-center rounded-lg border border-surface-border bg-surface-muted p-0.5 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setView('table')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                view === 'table' ? 'bg-white text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <List className="h-3.5 w-3.5" /> Table
            </button>
            <button
              type="button"
              onClick={() => setView('cards')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                view === 'cards' ? 'bg-white text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Cards
            </button>
          </div>
        </div>
      </Card>

      {/* Projects View */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No matching projects"
          description="Try clearing your search or status filter, or create a new project."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setStatusFilter('All');
                setPriorityFilter('All');
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : view === 'table' ? (
        <Card padding="none" className="overflow-hidden">
          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>Project & Client</TableHeaderCell>
                <TableHeaderCell>Manager</TableHeaderCell>
                <TableHeaderCell>Team</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Priority</TableHeaderCell>
                <TableHeaderCell>Progress</TableHeaderCell>
                <TableHeaderCell>Tasks</TableHeaderCell>
                <TableHeaderCell>Deadline</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {filtered.map((p) => {
                const client = clients.find((c) => c.id === p.clientId);
                const pct = calcProjectProgress(p);
                const done = p.tasks.filter((t) => t.completed).length;
                return (
                  <TableRow key={p.id} onClick={() => setSelectedId(p.id)}>
                    <TableCell>
                      <p className="font-semibold text-ink">{p.name}</p>
                      <p className="text-xs text-ink-muted">{client?.company || 'Internal'}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar name={p.manager} size="xs" />
                        <span className="text-xs text-ink-secondary">{p.manager}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <AvatarGroup names={p.team} max={3} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={p.status} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={p.priority} size="xs" />
                    </TableCell>
                    <TableCell className="min-w-[140px]">
                      <ProgressBar value={pct} tone="auto" showLabel size="xs" />
                    </TableCell>
                    <TableCell className="text-xs text-ink-secondary tabular-nums whitespace-nowrap">
                      {done}/{p.tasks.length} done
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <p className="text-xs font-medium text-ink">{formatDate(p.deadline)}</p>
                      <p className="text-[11px] text-ink-muted">{relativeDueLabel(p.deadline)}</p>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => {
            const client = clients.find((c) => c.id === p.clientId);
            const pct = calcProjectProgress(p);
            const done = p.tasks.filter((t) => t.completed).length;
            const pending = p.tasks.length - done;
            return (
              <Card key={p.id} interactive onClick={() => setSelectedId(p.id)}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-ink-muted">
                      {client?.company || 'Internal'}
                    </p>
                    <h3 className="mt-0.5 text-sm font-semibold text-ink truncate">
                      {p.name}
                    </h3>
                  </div>
                  <StatusBadge status={p.priority} size="xs" />
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <StatusBadge status={p.status} size="xs" />
                  <Badge tone="neutral" size="xs" icon={Calendar}>
                    {relativeDueLabel(p.deadline)}
                  </Badge>
                </div>

                <div className="mt-4">
                  <div className="mb-1 flex items-center justify-between text-xs text-ink-muted">
                    <span>Completion</span>
                    <span className="font-medium text-ink tabular-nums">
                      {done} done · {pending} pending
                    </span>
                  </div>
                  <ProgressBar value={pct} tone="auto" showLabel size="sm" />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-surface-border pt-3">
                  <div className="flex items-center gap-2">
                    <AvatarGroup names={p.team} max={3} />
                    <span className="text-xs text-ink-muted">PM: {p.manager.split(' ')[0]}</span>
                  </div>
                  <span className="font-mono text-xs font-medium text-ink-secondary">
                    {formatCurrency(p.budget)}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Project Detail Slide-Over Drawer */}
      <Modal
        open={Boolean(selectedProject)}
        onClose={() => setSelectedId(null)}
        variant="drawer"
        size="lg"
        title={selectedProject?.name || ''}
        subtitle={
          selectedProject
            ? `${clients.find((c) => c.id === selectedProject.clientId)?.company || 'Internal'} · PM: ${selectedProject.manager}`
            : ''
        }
        footer={
          <Button variant="secondary" onClick={() => setSelectedId(null)}>
            Close
          </Button>
        }
      >
        {selectedProject && (
          <div className="space-y-6">
            {/* Status & Priority quick controls */}
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-surface-border bg-surface-muted/50 p-3.5">
              <Select
                label="Status"
                value={selectedProject.status}
                onChange={(e) => updateProject(selectedProject.id, { status: e.target.value })}
                options={['On Track', 'In Progress', 'In Review', 'At Risk', 'Completed']}
              />
              <Select
                label="Priority"
                value={selectedProject.priority}
                onChange={(e) => updateProject(selectedProject.id, { priority: e.target.value })}
                options={['High', 'Medium', 'Low']}
              />
            </div>

            {/* Meta Grid */}
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-lg border border-surface-border p-3">
                <p className="text-ink-muted">Start Date</p>
                <p className="mt-1 font-semibold text-ink">{formatDate(selectedProject.startDate)}</p>
              </div>
              <div className="rounded-lg border border-surface-border p-3">
                <p className="text-ink-muted">Deadline</p>
                <p className="mt-1 font-semibold text-ink">{formatDate(selectedProject.deadline)}</p>
              </div>
              <div className="rounded-lg border border-surface-border p-3">
                <p className="text-ink-muted">Budget</p>
                <p className="mt-1 font-semibold text-ink font-mono">{formatCurrency(selectedProject.budget)}</p>
              </div>
            </div>

            {/* Progress */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">Project Progress</span>
                <span className="text-ink-muted tabular-nums">
                  {selectedProject.tasks.filter((t) => t.completed).length} of {selectedProject.tasks.length} tasks completed
                </span>
              </div>
              <ProgressBar value={calcProjectProgress(selectedProject)} tone="auto" showLabel size="md" />
            </div>

            {/* Interactive Task Checklist */}
            <div>
              <h4 className="mb-2.5 text-sm font-semibold text-ink">Tasks Checklist</h4>
              <div className="space-y-1.5">
                {selectedProject.tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => toggleProjectTask(selectedProject.id, task.id)}
                    className="flex w-full items-center gap-3 rounded-lg border border-surface-border px-3 py-2.5 text-left transition hover:bg-surface-hover"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                    )}
                    <span
                      className={`flex-1 text-xs font-medium ${
                        task.completed ? 'line-through text-ink-muted' : 'text-ink'
                      }`}
                    >
                      {task.title}
                    </span>
                    <span className="text-[11px] text-ink-muted">{task.assignee}</span>
                  </button>
                ))}
              </div>

              <form onSubmit={handleAddTask} className="mt-3 flex gap-2">
                <Input
                  placeholder="Add a new deliverable task..."
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                />
                <Button type="submit" variant="primary" size="md">
                  Add
                </Button>
              </form>
            </div>

            {/* Activity */}
            <div>
              <h4 className="mb-2.5 text-sm font-semibold text-ink">Project Activity</h4>
              <div className="space-y-2 border-l-2 border-surface-border pl-4">
                {(selectedProject.activity || []).map((act) => (
                  <div key={act.id} className="text-xs">
                    <p className="text-ink">{act.text}</p>
                    <p className="text-[11px] text-ink-muted">{act.time}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* New Project Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Project"
        subtitle="Link the project to a client so it updates Home and Before the Client Call automatically."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="new-project-form">
              Create Project
            </Button>
          </>
        }
      >
        <form id="new-project-form" onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Project Name"
            required
            placeholder="e.g. Q1 Mobile Onboarding Redesign"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Client"
              value={form.clientId}
              onChange={(e) => setForm({ ...form, clientId: e.target.value })}
              options={clients.map((c) => ({ value: c.id, label: c.company }))}
            />
            <Select
              label="Project Manager"
              value={form.manager}
              onChange={(e) => setForm({ ...form, manager: e.target.value })}
              options={TEAM_MEMBERS.map((m) => m.name)}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={['On Track', 'In Progress', 'In Review', 'At Risk']}
            />
            <Select
              label="Priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              options={['High', 'Medium', 'Low']}
            />
            <Input
              label="Budget (USD)"
              type="number"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Start Date"
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
            <Input
              label="Deadline"
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
