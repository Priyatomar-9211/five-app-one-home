import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppDataProvider } from './context/AppDataContext';
import { AppLayout } from './layouts/AppLayout';
import { HomePage } from './pages/Home/HomePage';
import { ProjectsPage } from './pages/Projects/ProjectsPage';
import { ClientsPage } from './pages/Clients/ClientsPage';
import { FinancePage } from './pages/Finance/FinancePage';
import { HiringPage } from './pages/Hiring/HiringPage';
import { SalesPage } from './pages/Sales/SalesPage';
import { ClientCallPage } from './pages/ClientMeeting/ClientCallPage';
import { DesignSystemPage } from './pages/DesignSystem/DesignSystemPage';

export default function App() {
  return (
    <AppDataProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/clients" element={<ClientsPage />} />
            <Route path="/clients/:clientId/call" element={<ClientCallPage />} />
            <Route path="/client-call" element={<Navigate to="/clients/cl-northwind/call" replace />} />
            <Route path="/finance" element={<FinancePage />} />
            <Route path="/hiring" element={<HiringPage />} />
            <Route path="/sales" element={<SalesPage />} />
            <Route path="/design-system" element={<DesignSystemPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppDataProvider>
  );
}
