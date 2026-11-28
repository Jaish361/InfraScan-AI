import React, { useState } from 'react';
import Sidebar from './Sidebar';
import TopNav from './TopNav';

export default function AppShell({
  activeTab,
  onSelectTab,
  onNewInspection,
  onOpenSettings,
  health,
  onRefreshHealth,
  children
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#070B14] text-[#F8FAFC]">
      {/* Persistent Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        onNewInspection={onNewInspection}
        onOpenSettings={onOpenSettings}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area (Offset by sidebar width on large screens) */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Top Navigation */}
        <TopNav
          activeTab={activeTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          health={health}
          onRefreshHealth={onRefreshHealth}
        />

        {/* Dynamic Page Content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
