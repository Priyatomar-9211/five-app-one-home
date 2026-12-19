import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  INITIAL_CLIENTS,
  INITIAL_PROJECTS,
  INITIAL_INVOICES,
  INITIAL_EXPENSES,
  INITIAL_POSITIONS,
  INITIAL_CANDIDATES,
  INITIAL_DEALS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ACTIVITIES,
} from '../data/seedData';
import { calcProjectProgress } from '../utils/formatters';

const STORAGE_KEY = 'onehome_app_state_v1';

const defaultState = {
  clients: INITIAL_CLIENTS,
  projects: INITIAL_PROJECTS,
  invoices: INITIAL_INVOICES,
  expenses: INITIAL_EXPENSES,
  positions: INITIAL_POSITIONS,
  candidates: INITIAL_CANDIDATES,
  deals: INITIAL_DEALS,
  notifications: INITIAL_NOTIFICATIONS,
  activities: INITIAL_ACTIVITIES,
};

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.clients) && Array.isArray(parsed.projects)) {
      return { ...defaultState, ...parsed };
    }
    return defaultState;
  } catch {
    return defaultState;
  }
}

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const pushActivity = useCallback((module, actor, text, link = '/') => {
    setState((prev) => ({
      ...prev,
      activities: [
        {
          id: `act-${Date.now()}`,
          module,
          actor,
          text,
          time: 'Just now',
          link,
        },
        ...prev.activities.slice(0, 19),
      ],
    }));
  }, []);

  const pushNotification = useCallback((module, severity, title, detail, link = '/') => {
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          id: `n-${Date.now()}`,
          module,
          severity,
          title,
          detail,
          time: 'Just now',
          link,
          read: false,
        },
        ...prev.notifications.slice(0, 24),
      ],
    }));
  }, []);

  // ---------- PROJECTS ----------
  const addProject = useCallback((payload) => {
    const id = `prj-${Date.now()}`;
    const newProject = {
      id,
      status: 'In Progress',
      priority: 'Medium',
      team: [payload.manager || 'Ananya Sharma'],
      tasks: payload.tasks?.length
        ? payload.tasks
        : [{ id: `t-${Date.now()}`, title: 'Kickoff & scope alignment', completed: false, assignee: payload.manager || 'Ananya Sharma' }],
      activity: [{ id: `pa-${Date.now()}`, text: 'Project created in OneHome', time: 'Just now' }],
      ...payload,
    };
    setState((prev) => ({ ...prev, projects: [newProject, ...prev.projects] }));
    pushActivity('projects', newProject.manager, `created project "${newProject.name}"`, '/projects');
    return newProject;
  }, [pushActivity]);

  const updateProject = useCallback((projectId, patch) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, ...patch } : p
      ),
    }));
  }, []);

  const toggleProjectTask = useCallback((projectId, taskId) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const tasks = p.tasks.map((t) =>
          t.id === taskId ? { ...t, completed: !t.completed } : t
        );
        const pct = calcProjectProgress({ tasks });
        return {
          ...p,
          tasks,
          status: pct === 100 ? 'Completed' : p.status === 'Completed' ? 'In Progress' : p.status,
          activity: [
            { id: `pa-${Date.now()}`, text: `Updated task checklist (${pct}% complete)`, time: 'Just now' },
            ...(p.activity || []).slice(0, 9),
          ],
        };
      }),
    }));
  }, []);

  const addProjectTask = useCallback((projectId, title, assignee) => {
    if (!title.trim()) return;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          tasks: [
            ...p.tasks,
            { id: `t-${Date.now()}`, title: title.trim(), completed: false, assignee: assignee || p.manager },
          ],
          activity: [
            { id: `pa-${Date.now()}`, text: `Added task: "${title.trim()}"`, time: 'Just now' },
            ...(p.activity || []).slice(0, 9),
          ],
        };
      }),
    }));
  }, []);

  // ---------- CLIENTS ----------
  const addClient = useCallback((payload) => {
    const id = `cl-${Date.now()}`;
    const newClient = {
      id,
      health: 'Healthy',
      tier: 'Growth',
      retainer: Number(payload.retainer) || 0,
      since: new Date().toISOString().slice(0, 10),
      lastInteraction: new Date().toISOString(),
      nextMeeting: payload.nextMeeting || '',
      nextMeetingTitle: payload.nextMeetingTitle || 'Kickoff Sync',
      nextMeetingCountdown: 'Scheduled',
      latestMessage: {
        sender: payload.name,
        role: payload.role || 'Primary Contact',
        channel: 'Email',
        timestamp: new Date().toISOString(),
        urgency: 'Low',
        text: payload.initialNote || 'Excited to kick off our engagement in OneHome.',
      },
      requirements: payload.requirements || [],
      approvals: [],
      preCallActions: [{ id: `pca-${Date.now()}`, text: 'Confirm kickoff agenda & milestones', done: false }],
      communications: [
        {
          id: `cm-${Date.now()}`,
          direction: 'inbound',
          sender: payload.name,
          channel: 'Email',
          timestamp: new Date().toISOString(),
          summary: payload.initialNote || 'Excited to kick off our engagement in OneHome.',
        },
      ],
      ...payload,
    };
    setState((prev) => ({ ...prev, clients: [newClient, ...prev.clients] }));
    pushActivity('clients', newClient.accountOwner || 'Ananya Sharma', `added client ${newClient.company}`, '/clients');
    return newClient;
  }, [pushActivity]);

  const toggleApprovalResolved = useCallback((clientId, approvalId) => {
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => {
        if (c.id !== clientId) return c;
        return {
          ...c,
          approvals: c.approvals.map((a) =>
            a.id === approvalId ? { ...a, resolved: !a.resolved } : a
          ),
        };
      }),
    }));
  }, []);

  const switchApprovalOwner = useCallback((clientId, approvalId) => {
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => {
        if (c.id !== clientId) return c;
        return {
          ...c,
          approvals: c.approvals.map((a) =>
            a.id === approvalId
              ? { ...a, waitingOn: a.waitingOn === 'us' ? 'client' : 'us' }
              : a
          ),
        };
      }),
    }));
  }, []);

  const addClientApproval = useCallback((clientId, payload) => {
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => {
        if (c.id !== clientId) return c;
        return {
          ...c,
          approvals: [
            {
              id: `ap-${Date.now()}`,
              resolved: false,
              ...payload,
            },
            ...c.approvals,
          ],
        };
      }),
    }));
  }, []);

  const togglePreCallAction = useCallback((clientId, actionId) => {
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => {
        if (c.id !== clientId) return c;
        return {
          ...c,
          preCallActions: c.preCallActions.map((a) =>
            a.id === actionId ? { ...a, done: !a.done } : a
          ),
        };
      }),
    }));
  }, []);

  const addPreCallAction = useCallback((clientId, text) => {
    if (!text.trim()) return;
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => {
        if (c.id !== clientId) return c;
        return {
          ...c,
          preCallActions: [
            ...c.preCallActions,
            { id: `pca-${Date.now()}`, text: text.trim(), done: false },
          ],
        };
      }),
    }));
  }, []);

  const logClientMessage = useCallback((clientId, { sender, channel = 'Call Note', direction = 'inbound', text, urgency = 'Medium' }) => {
    if (!text.trim()) return;
    const now = new Date().toISOString();
    let companyName = '';
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => {
        if (c.id !== clientId) return c;
        companyName = c.company;
        const msg = {
          id: `cm-${Date.now()}`,
          direction,
          sender: sender || (direction === 'inbound' ? c.name : c.accountOwner),
          channel,
          timestamp: now,
          summary: text.trim(),
        };
        return {
          ...c,
          lastInteraction: now,
          latestMessage:
            direction === 'inbound'
              ? {
                  sender: msg.sender,
                  role: c.role,
                  channel,
                  timestamp: now,
                  urgency,
                  text: text.trim(),
                }
              : c.latestMessage,
          communications: [msg, ...c.communications],
        };
      }),
    }));
    pushActivity('clients', sender || 'Team', `logged a ${channel.toLowerCase()} for ${companyName || 'client'}`, `/clients/${clientId}/call`);
  }, [pushActivity]);

  // ---------- FINANCE ----------
  const addInvoice = useCallback((payload) => {
    const num = 2047 + Math.floor(Math.random() * 90);
    const inv = {
      id: `INV-${num}`,
      issueDate: new Date().toISOString().slice(0, 10),
      status: 'pending',
      ...payload,
      amount: Number(payload.amount) || 0,
    };
    setState((prev) => ({ ...prev, invoices: [inv, ...prev.invoices] }));
    pushActivity('finance', 'Sofia Morales', `issued ${inv.id} ($${inv.amount.toLocaleString()})`, '/finance');
    return inv;
  }, [pushActivity]);

  const markInvoiceStatus = useCallback((invoiceId, status) => {
    setState((prev) => {
      const target = prev.invoices.find((i) => i.id === invoiceId);
      const client = target ? prev.clients.find((c) => c.id === target.clientId) : null;
      return {
        ...prev,
        invoices: prev.invoices.map((inv) =>
          inv.id === invoiceId
            ? {
                ...inv,
                status,
                paidDate: status === 'paid' ? new Date().toISOString().slice(0, 10) : inv.paidDate,
              }
            : inv
        ),
        activities: target
          ? [
              {
                id: `act-${Date.now()}`,
                module: 'finance',
                actor: 'Sofia Morales',
                text: `marked ${invoiceId} (${client?.company || 'Client'}) as ${status}`,
                time: 'Just now',
                link: '/finance',
              },
              ...prev.activities.slice(0, 19),
            ]
          : prev.activities,
      };
    });
  }, []);

  const addExpense = useCallback((payload) => {
    const exp = {
      id: `EXP-${110 + Math.floor(Math.random() * 890)}`,
      date: new Date().toISOString().slice(0, 10),
      type: 'expense',
      ...payload,
      amount: Number(payload.amount) || 0,
    };
    setState((prev) => ({ ...prev, expenses: [exp, ...prev.expenses] }));
    pushActivity('finance', 'Sofia Morales', `recorded expense "${exp.title}" ($${exp.amount.toLocaleString()})`, '/finance');
  }, [pushActivity]);

  const sendInvoiceReminder = useCallback((invoiceId) => {
    const target = state.invoices.find((i) => i.id === invoiceId);
    if (!target) return;
    const client = state.clients.find((c) => c.id === target.clientId);
    pushNotification(
      'finance',
      'info',
      `Reminder sent for ${invoiceId}`,
      `Payment reminder emailed to ${client?.email || 'client billing contact'}.`,
      '/finance'
    );
    pushActivity('finance', 'Sofia Morales', `sent payment reminder for ${invoiceId}`, '/finance');
  }, [state.invoices, state.clients, pushNotification, pushActivity]);

  // ---------- HIRING ----------
  const addPosition = useCallback((payload) => {
    const pos = {
      id: `job-${Date.now()}`,
      status: 'Open',
      openedDate: new Date().toISOString().slice(0, 10),
      ...payload,
    };
    setState((prev) => ({ ...prev, positions: [pos, ...prev.positions] }));
    pushActivity('hiring', 'Rohan Mehta', `opened position "${pos.title}"`, '/hiring');
  }, [pushActivity]);

  const addCandidate = useCallback((payload) => {
    const pos = state.positions.find((p) => p.id === payload.positionId);
    const cand = {
      id: `cand-${Date.now()}`,
      stage: 'Applied',
      rating: Number(payload.rating) || 4.0,
      role: pos?.title || payload.role || 'Candidate',
      clientId: pos?.clientId || null,
      ...payload,
    };
    setState((prev) => ({ ...prev, candidates: [cand, ...prev.candidates] }));
    pushActivity('hiring', 'Rohan Mehta', `added candidate ${cand.name} for ${cand.role}`, '/hiring');
  }, [state.positions, pushActivity]);

  const updateCandidateStage = useCallback((candidateId, stage) => {
    setState((prev) => {
      const target = prev.candidates.find((c) => c.id === candidateId);
      return {
        ...prev,
        candidates: prev.candidates.map((c) =>
          c.id === candidateId ? { ...c, stage } : c
        ),
        activities: target
          ? [
              {
                id: `act-${Date.now()}`,
                module: 'hiring',
                actor: 'Rohan Mehta',
                text: `moved ${target.name} to ${stage} stage`,
                time: 'Just now',
                link: '/hiring',
              },
              ...prev.activities.slice(0, 19),
            ]
          : prev.activities,
      };
    });
  }, []);

  // ---------- SALES ----------
  const addDeal = useCallback((payload) => {
    const deal = {
      id: `dl-${Date.now()}`,
      stage: payload.stage || 'Lead',
      probability: Number(payload.probability) || 30,
      value: Number(payload.value) || 0,
      owner: payload.owner || 'Claire Bennett',
      lastTouch: new Date().toISOString().slice(0, 10),
      ...payload,
    };
    setState((prev) => ({ ...prev, deals: [deal, ...prev.deals] }));
    pushActivity('sales', deal.owner, `created deal "${deal.title}" ($${deal.value.toLocaleString()})`, '/sales');
  }, [pushActivity]);

  const updateDealStage = useCallback((dealId, stage) => {
    const probMap = {
      Lead: 25,
      Qualified: 45,
      Proposal: 65,
      Negotiation: 80,
      Won: 100,
      Lost: 0,
    };
    setState((prev) => {
      const target = prev.deals.find((d) => d.id === dealId);
      return {
        ...prev,
        deals: prev.deals.map((d) =>
          d.id === dealId
            ? {
                ...d,
                stage,
                probability: probMap[stage] ?? d.probability,
                lastTouch: new Date().toISOString().slice(0, 10),
              }
            : d
        ),
        activities: target
          ? [
              {
                id: `act-${Date.now()}`,
                module: 'sales',
                actor: target.owner,
                text: `moved deal "${target.title}" to ${stage}`,
                time: 'Just now',
                link: '/sales',
              },
              ...prev.activities.slice(0, 19),
            ]
          : prev.activities,
      };
    });
  }, []);

  // ---------- NOTIFICATIONS ----------
  const markNotificationRead = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(defaultState);
  }, []);

  return (
    <AppDataContext.Provider
      value={{
        ...state,
        addProject,
        updateProject,
        toggleProjectTask,
        addProjectTask,
        addClient,
        toggleApprovalResolved,
        switchApprovalOwner,
        addClientApproval,
        togglePreCallAction,
        addPreCallAction,
        logClientMessage,
        addInvoice,
        markInvoiceStatus,
        addExpense,
        sendInvoiceReminder,
        addPosition,
        addCandidate,
        updateCandidateStage,
        addDeal,
        updateDealStage,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
