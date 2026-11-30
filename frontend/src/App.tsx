import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import EvidenceIngest from './pages/EvidenceIngest';
import Timeline from './pages/Timeline';
import GraphView from './pages/GraphView';
import AIChat from './pages/AIChat';
import Reports from './pages/Reports';
import CinematicExperience from './pages/CinematicExperience';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      {/* Global Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#070A12',
            color: '#f8fafc',
            border: '1px solid #1e293b',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.7)',
            fontSize: '13px',
            fontFamily: 'Inter, sans-serif',
          },
        }}
      />

      <Routes>
        {/* Cinematic Scroll-Driven Storytelling Experience */}
        <Route path="/" element={<CinematicExperience />} />
        <Route path="/cinematic" element={<CinematicExperience />} />

        {/* SOC Operational Platform Routes */}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/cases/:caseId/evidence" element={<EvidenceIngest />} />
          <Route path="/cases/:caseId/timeline" element={<Timeline />} />
          <Route path="/cases/:caseId/graph" element={<GraphView />} />
          <Route path="/cases/:caseId/ai" element={<AIChat />} />
          <Route path="/cases/:caseId/report" element={<Reports />} />

          {/* Convenience redirect: /cases/:caseId -> /cases/:caseId/evidence */}
          <Route
            path="/cases/:caseId"
            element={<Navigate to="evidence" replace />}
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
