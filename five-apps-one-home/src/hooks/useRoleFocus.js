import { useState, useEffect, useCallback } from 'react';

const FOCUS_STORAGE_KEY = 'onehome_role_focus_v1';

export const ALL_MODULES = ['projects', 'clients', 'finance', 'hiring', 'sales'];

export const ROLE_PRESETS = [
  {
    id: 'admin',
    label: 'Workspace Admin',
    shortLabel: 'Admin',
    description: 'Full access to all 5 modules & Design System',
    modules: ['projects', 'clients', 'finance', 'hiring', 'sales'],
    showDesignSystem: true,
    showCallBrief: true,
  },
  {
    id: 'editor',
    label: 'Editor (Focused)',
    shortLabel: 'Editor',
    description: 'Only needs Projects & Clients — distractions hidden',
    modules: ['projects', 'clients'],
    showDesignSystem: false,
    showCallBrief: true,
  },
  {
    id: 'finance',
    label: 'Finance Manager',
    shortLabel: 'Finance',
    description: 'Focused on Finance & Client billing',
    modules: ['clients', 'finance'],
    showDesignSystem: false,
    showCallBrief: true,
  },
  {
    id: 'recruiter',
    label: 'Talent Partner',
    shortLabel: 'Hiring',
    description: 'Focused on Hiring & active Projects',
    modules: ['projects', 'hiring'],
    showDesignSystem: false,
    showCallBrief: false,
  },
  {
    id: 'sales',
    label: 'Account Executive',
    shortLabel: 'Sales',
    description: 'Focused on Sales & Client accounts',
    modules: ['clients', 'sales'],
    showDesignSystem: false,
    showCallBrief: true,
  },
];

function loadFocusState() {
  try {
    const raw = localStorage.getItem(FOCUS_STORAGE_KEY);
    if (!raw) return { roleId: 'admin', customModules: ALL_MODULES };
    return JSON.parse(raw);
  } catch {
    return { roleId: 'admin', customModules: ALL_MODULES };
  }
}

export function useRoleFocus() {
  const [focus, setFocus] = useState(loadFocusState);

  useEffect(() => {
    try {
      localStorage.setItem(FOCUS_STORAGE_KEY, JSON.stringify(focus));
    } catch {
      // ignore
    }
  }, [focus]);

  const preset =
    ROLE_PRESETS.find((r) => r.id === focus.roleId) || ROLE_PRESETS[0];

  const activeModules =
    focus.roleId === 'custom' ? focus.customModules : preset.modules;

  const setRolePreset = useCallback((roleId) => {
    const found = ROLE_PRESETS.find((r) => r.id === roleId);
    if (!found) return;
    setFocus({ roleId, customModules: found.modules });
  }, []);

  const toggleCustomModule = useCallback((moduleKey) => {
    setFocus((prev) => {
      const current =
        prev.roleId === 'custom'
          ? prev.customModules
          : (ROLE_PRESETS.find((r) => r.id === prev.roleId)?.modules || ALL_MODULES);
      const exists = current.includes(moduleKey);
      // Always keep at least one module enabled
      if (exists && current.length <= 1) return prev;
      const next = exists
        ? current.filter((m) => m !== moduleKey)
        : [...current, moduleKey];
      return { roleId: 'custom', customModules: next };
    });
  }, []);

  const isModuleVisible = useCallback(
    (moduleKey) => activeModules.includes(moduleKey),
    [activeModules]
  );

  return {
    roleId: focus.roleId,
    preset:
      focus.roleId === 'custom'
        ? {
            id: 'custom',
            label: 'Custom Focus',
            shortLabel: 'Custom',
            description: `${activeModules.length} of 5 modules pinned`,
            modules: activeModules,
            showDesignSystem: true,
            showCallBrief: activeModules.includes('clients'),
          }
        : preset,
    activeModules,
    isFocused: activeModules.length < ALL_MODULES.length,
    isModuleVisible,
    setRolePreset,
    toggleCustomModule,
    presets: ROLE_PRESETS,
  };
}
