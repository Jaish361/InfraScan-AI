import React, { useState } from 'react';
import AppShell from './components/layout/AppShell';
import InspectionPage from './pages/InspectionPage';
import HistoryPage from './pages/HistoryPage';
import SettingsModal from './components/common/SettingsModal';
import { useBackendStatus } from './hooks/useBackendStatus';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [resetInspectionKey, setResetInspectionKey] = useState(0);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { health, refresh } = useBackendStatus();

  const handleNewInspection = () => {
    setResetInspectionKey((prev) => prev + 1);
    setActiveTab('dashboard');
  };

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onNewInspection={handleNewInspection}
        onOpenSettings={() => setIsSettingsOpen(true)}
        health={health}
        onRefreshHealth={refresh}
      >
        {/* Flagship Dashboard: AI Concrete Crack Inspection Workstation */}
        {(activeTab === 'dashboard' || activeTab === 'inspection' || activeTab === 'overview') && (
          <InspectionPage
            key={resetInspectionKey}
            resetKey={resetInspectionKey}
          />
        )}

        {/* Audit Session History */}
        {activeTab === 'history' && (
          <HistoryPage
            onNavigateInspection={() => setActiveTab('dashboard')}
          />
        )}
      </AppShell>

      {/* System Settings & Diagnostics Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  );
}
