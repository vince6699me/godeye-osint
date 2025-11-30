
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { ToolPage } from './pages/ToolPage';
import { ReportsPage } from './pages/ReportsPage';
import { LocationPage } from './pages/LocationPage';
import { SettingsPage } from './pages/SettingsPage';

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="location" element={<LocationPage />} />
          <Route path="tools/:category" element={<ToolPage />} />
          <Route path="settings" element={<SettingsPage />} />
          {/* Default redirect for unknown routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

export default App;
