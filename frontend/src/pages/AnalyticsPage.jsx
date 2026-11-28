import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Info,
  Layers,
  ArrowLeft,
  Percent,
  TrendingUp,
  Cpu,
  Target,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';
import { getModelMetrics } from '../services/api';

export default function AnalyticsPage({ onBackToOverview, metrics: initialMetrics }) {
  const [metrics, setMetrics] = useState(initialMetrics || null);
  const [loading, setLoading] = useState(!initialMetrics);

  useEffect(() => {
    if (!initialMetrics) {
      loadMetrics();
    }
  }, [initialMetrics]);

  const loadMetrics = async () => {
    setLoading(true);
    try {
      const data = await getModelMetrics();
      if (data) setMetrics(data);
    } catch (e) {
      console.error('Failed to load metrics:', e);
    } finally {
      setLoading(false);
    }
  };

  const cnnData = metrics?.models?.baseline_cnn;
  const yoloData = metrics?.models?.yolo_clean;

  // Exact metrics from reports
  const cnnAcc = cnnData?.test_accuracy ? (cnnData.test_accuracy * 100).toFixed(2) : '98.67';
  const yoloAcc = yoloData?.accuracy ? (yoloData.accuracy * 100).toFixed(2) : '99.50';

  const cnnPrec = cnnData?.precision ? (cnnData.precision * 100).toFixed(2) : '99.32';
  const yoloPrec = yoloData?.positive_precision ? (yoloData.positive_precision * 100).toFixed(2) : '99.33';
  const avgPrec = ((parseFloat(cnnPrec) + parseFloat(yoloPrec)) / 2).toFixed(2);

  const cnnRec = cnnData?.recall ? (cnnData.recall * 100).toFixed(2) : '98.00';
  const yoloRec = yoloData?.positive_recall ? (yoloData.positive_recall * 100).toFixed(2) : '99.67';
  const avgRec = ((parseFloat(cnnRec) + parseFloat(yoloRec)) / 2).toFixed(2);

  const cnnF1 = cnnData?.f1_score ? (cnnData.f1_score * 100).toFixed(2) : '98.66';
  const yoloF1 = yoloData?.positive_f1_score ? (yoloData.positive_f1_score * 100).toFixed(2) : '99.50';
  const avgF1 = ((parseFloat(cnnF1) + parseFloat(yoloF1)) / 2).toFixed(2);

  // Data for Recharts comparison
  const chartData = [
    {
      metric: 'Accuracy',
      CNN: parseFloat(cnnAcc),
      YOLO: parseFloat(yoloAcc)
    },
    {
      metric: 'Precision',
      CNN: parseFloat(cnnPrec),
      YOLO: parseFloat(yoloPrec)
    },
    {
      metric: 'Recall',
      CNN: parseFloat(cnnRec),
      YOLO: parseFloat(yoloRec)
    },
    {
      metric: 'F1-Score',
      CNN: parseFloat(cnnF1),
      YOLO: parseFloat(yoloF1)
    }
  ];

  // Confusion Matrix definitions from reports
  const cnnMatrix = cnnData?.confusion_matrix || [[298, 2], [6, 294]];
  const yoloMatrix = [[297, 0], [3, 297]]; // 597 clean test split

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 max-w-7xl mx-auto"
    >
      {/* Top Header matching Mockup Panel 4 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E2D4A]">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Analytics & Performance
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Model evaluation results from Milestone 2 (test splits).
          </p>
        </div>

        {/* Top Right Badges */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-[#111C2F] text-slate-300 border border-[#1E2D4A]">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span>Data: Milestone 2</span>
          </div>

          <button
            onClick={loadMetrics}
            disabled={loading}
            className="p-1.5 rounded-lg bg-[#111C2F] hover:bg-[#172338] border border-[#1E2D4A] text-slate-400 hover:text-white transition-colors"
            title="Refresh Metrics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 5 Top Summary Metric Cards matching Panel 4 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {/* 1. Accuracy (CNN) */}
        <div className="infra-card p-4 space-y-1.5 border hover:border-cyan-500/40 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Accuracy</span>
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono">
            {cnnAcc}%
          </div>
          <div className="text-[11px] text-cyan-400 font-mono font-medium">
            (CNN)
          </div>
        </div>

        {/* 2. Accuracy (YOLO11n) */}
        <div className="infra-card p-4 space-y-1.5 border hover:border-purple-500/40 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Accuracy</span>
            <Target className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono">
            {yoloAcc}%
          </div>
          <div className="text-[11px] text-purple-400 font-mono font-medium">
            (YOLO11n)
          </div>
        </div>

        {/* 3. Precision (Avg.) */}
        <div className="infra-card p-4 space-y-1.5 border hover:border-teal-500/40 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Precision</span>
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono">
            {avgPrec}%
          </div>
          <div className="text-[11px] text-teal-400 font-mono font-medium">
            (Avg.)
          </div>
        </div>

        {/* 4. Recall (Avg.) */}
        <div className="infra-card p-4 space-y-1.5 border hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Recall</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono">
            {avgRec}%
          </div>
          <div className="text-[11px] text-emerald-400 font-mono font-medium">
            (Avg.)
          </div>
        </div>

        {/* 5. F1-Score (Avg.) */}
        <div className="infra-card p-4 space-y-1.5 border hover:border-blue-500/40 transition-all col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>F1-Score</span>
            <Percent className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono">
            {avgF1}%
          </div>
          <div className="text-[11px] text-blue-400 font-mono font-medium">
            (Avg.)
          </div>
        </div>
      </div>

      {/* Two Confusion Matrices Side-by-Side matching Panel 4 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Matrix 1: Baseline CNN */}
        <div className="infra-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#1E2D4A] pb-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white tracking-wide">
                Confusion Matrix — Baseline CNN
              </h3>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">
              600 Test Samples
            </span>
          </div>

          {/* Matrix Grid Visualization */}
          <div className="overflow-x-auto">
            <div className="min-w-[280px]">
              {/* Header column predictions */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono text-slate-400 mb-2">
                <div />
                <div className="py-1">Predicted Negative</div>
                <div className="py-1">Predicted Positive</div>
              </div>

              {/* Row 1: Actual Negative */}
              <div className="grid grid-cols-3 gap-2 mb-2 items-center">
                <div className="text-xs font-mono text-slate-300 font-medium text-right pr-2">
                  Actual Negative
                </div>
                {/* True Negative */}
                <div className="p-4 rounded-xl bg-blue-600/30 border border-blue-500/50 text-center font-mono">
                  <div className="text-2xl font-extrabold text-cyan-300">
                    {cnnMatrix[0][0]}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    True Negative (99.3%)
                  </div>
                </div>
                {/* False Positive */}
                <div className="p-4 rounded-xl bg-[#0A0F1D] border border-[#1E2D4A] text-center font-mono">
                  <div className="text-2xl font-extrabold text-slate-400">
                    {cnnMatrix[0][1]}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    False Positive (0.7%)
                  </div>
                </div>
              </div>

              {/* Row 2: Actual Positive */}
              <div className="grid grid-cols-3 gap-2 items-center">
                <div className="text-xs font-mono text-slate-300 font-medium text-right pr-2">
                  Actual Positive
                </div>
                {/* False Negative */}
                <div className="p-4 rounded-xl bg-[#0A0F1D] border border-[#1E2D4A] text-center font-mono">
                  <div className="text-2xl font-extrabold text-slate-400">
                    {cnnMatrix[1][0]}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    False Negative (2.0%)
                  </div>
                </div>
                {/* True Positive */}
                <div className="p-4 rounded-xl bg-blue-600/30 border border-blue-500/50 text-center font-mono">
                  <div className="text-2xl font-extrabold text-cyan-300">
                    {cnnMatrix[1][1]}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    True Positive (98.0%)
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Matrix 2: YOLO11n-cls (Clean) */}
        <div className="infra-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#1E2D4A] pb-3">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white tracking-wide">
                Confusion Matrix — YOLO11n-cls (Clean)
              </h3>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">
              597 Clean Samples
            </span>
          </div>

          {/* Matrix Grid Visualization */}
          <div className="overflow-x-auto">
            <div className="min-w-[280px]">
              {/* Header column predictions */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono text-slate-400 mb-2">
                <div />
                <div className="py-1">Predicted Negative</div>
                <div className="py-1">Predicted Positive</div>
              </div>

              {/* Row 1: Actual Negative */}
              <div className="grid grid-cols-3 gap-2 mb-2 items-center">
                <div className="text-xs font-mono text-slate-300 font-medium text-right pr-2">
                  Actual Negative
                </div>
                {/* True Negative */}
                <div className="p-4 rounded-xl bg-teal-600/30 border border-teal-500/50 text-center font-mono">
                  <div className="text-2xl font-extrabold text-teal-300">
                    {yoloMatrix[0][0]}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    True Negative (100.0%)
                  </div>
                </div>
                {/* False Positive */}
                <div className="p-4 rounded-xl bg-[#0A0F1D] border border-[#1E2D4A] text-center font-mono">
                  <div className="text-2xl font-extrabold text-slate-400">
                    {yoloMatrix[0][1]}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    False Positive (0.0%)
                  </div>
                </div>
              </div>

              {/* Row 2: Actual Positive */}
              <div className="grid grid-cols-3 gap-2 items-center">
                <div className="text-xs font-mono text-slate-300 font-medium text-right pr-2">
                  Actual Positive
                </div>
                {/* False Negative */}
                <div className="p-4 rounded-xl bg-[#0A0F1D] border border-[#1E2D4A] text-center font-mono">
                  <div className="text-2xl font-extrabold text-slate-400">
                    {yoloMatrix[1][0]}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    False Negative (1.0%)
                  </div>
                </div>
                {/* True Positive */}
                <div className="p-4 rounded-xl bg-teal-600/30 border border-teal-500/50 text-center font-mono">
                  <div className="text-2xl font-extrabold text-teal-300">
                    {yoloMatrix[1][1]}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    True Positive (99.0%)
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Benchmark Visualizations (Recharts Bar Chart) */}
      <div className="infra-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#1E2D4A] pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white tracking-wide">
              Comparative Benchmark Visualizations
            </h3>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-cyan-300">
              <span className="w-3 h-3 rounded bg-cyan-500 inline-block" />
              <span>Baseline CNN</span>
            </span>
            <span className="flex items-center gap-1.5 text-purple-300">
              <span className="w-3 h-3 rounded bg-purple-500 inline-block" />
              <span>YOLO11n-cls</span>
            </span>
          </div>
        </div>

        {/* Recharts Container */}
        <div className="w-full h-72 sm:h-80 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D4A" vertical={false} />
              <XAxis
                dataKey="metric"
                stroke="#64748B"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                domain={[95, 100]}
                stroke="#64748B"
                fontSize={11}
                tickFormatter={(v) => `${v}%`}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  borderColor: '#1E2D4A',
                  borderRadius: '0.75rem',
                  color: '#F8FAFC',
                  fontSize: '12px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)'
                }}
                formatter={(val, name) => [`${val.toFixed(2)}%`, name === 'CNN' ? 'Baseline CNN' : 'YOLO11n-cls']}
              />
              <Bar
                dataKey="CNN"
                fill="#06B6D4"
                radius={[6, 6, 0, 0]}
                maxBarSize={45}
              />
              <Bar
                dataKey="YOLO"
                fill="#A855F7"
                radius={[6, 6, 0, 0]}
                maxBarSize={45}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Prominent Methodology Callout Note matching Panel 4 */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#0E2838] via-[#0F172A] to-[#0F172A] border border-cyan-500/30 flex items-start gap-3.5 shadow-sm">
        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
          <Info className="w-4 h-4" />
        </div>
        <div className="space-y-1">
          <h4 className="text-xs sm:text-sm font-bold text-white tracking-wide">
            Note on Model Comparison
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            The CNN (98.67%) and YOLO11n (99.50%) results are from independent Milestone 2 test splits (CNN: 600 images; YOLO: 597 deduplicated images) and are indicative, not a controlled head-to-head comparison. While YOLO11n demonstrates higher sensitivity to fine fissure textures, both architectures achieved exceptional individual convergence on concrete surface evaluation.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
