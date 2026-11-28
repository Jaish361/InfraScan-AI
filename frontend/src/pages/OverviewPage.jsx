import React from 'react';
import { motion } from 'framer-motion';
import WelcomeBanner from '../components/dashboard/WelcomeBanner';
import DatasetStats from '../components/dashboard/DatasetStats';
import BenchmarkCards from '../components/dashboard/BenchmarkCards';
import ClassDistribution from '../components/dashboard/ClassDistribution';
import RecentInspections from '../components/dashboard/RecentInspections';

export default function OverviewPage({ onNavigateInspection, onNavigateHistory, metrics, loadingMetrics }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* 1. Welcome Header Banner with Bridge Artwork */}
      <WelcomeBanner onStartInspection={onNavigateInspection} />

      {/* 2. Dataset Quick Stats Grid (4 Cards) */}
      <DatasetStats />

      {/* 3. Model Benchmark Highlights (CNN vs YOLO) */}
      <BenchmarkCards metrics={metrics} />

      {/* 4. Bottom Grid: Class Distribution Donut & Real Recent Inspections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        <ClassDistribution />
        <RecentInspections
          onNavigateInspection={onNavigateInspection}
          onNavigateHistory={onNavigateHistory}
        />
      </div>
    </motion.div>
  );
}
