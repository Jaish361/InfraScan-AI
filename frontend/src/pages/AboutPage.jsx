import React from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  ShieldCheck,
  Cpu,
  Target,
  Database,
  Layers,
  Code2,
  Workflow,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Server,
  Monitor
} from 'lucide-react';

export default function AboutPage({ onBackToOverview }) {
  const workflowSteps = [
    {
      step: '01',
      title: 'Image Acquisition',
      desc: 'Raw concrete surface photographs uploaded via inspection dropzone or selected from verified dataset samples.'
    },
    {
      step: '02',
      title: 'Tensor Preprocessing',
      desc: 'Pillow converts images to RGB, validates format & headers, then resizes to 128×128 (CNN) and 224×224 (YOLO).'
    },
    {
      step: '03',
      title: 'In-Memory Inference',
      desc: 'Single-instance preloaded models execute forward passes in inference-only mode without reloading weights.'
    },
    {
      step: '04',
      title: 'Consensus & Telemetry',
      desc: 'Predictions, class probabilities, consensus agreement, and millisecond latencies computed and rendered.'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 max-w-5xl mx-auto"
    >
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E2D4A]">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Award className="w-4 h-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              About InfraScan Intelligence
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Infosys Springboard Virtual Internship 7.0 — Technical Specifications & Documentation
          </p>
        </div>

        <button
          onClick={onBackToOverview}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111C2F] hover:bg-[#172338] border border-[#1E2D4A] text-xs font-medium text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Dashboard</span>
        </button>
      </div>

      {/* Project Overview Card */}
      <div className="infra-card p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white tracking-wide">
              Automated Structural Health Monitoring for Civil Infrastructure
            </h3>
            <p className="text-xs text-cyan-400 font-mono mt-0.5">
              Infosys Springboard Virtual Internship 7.0 Deliverable
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          <strong>InfraScan</strong> is an artificial intelligence-driven civil infrastructure inspection platform developed to accelerate crack detection across critical concrete structures such as bridges, tunnels, roadways, and high-rise foundations. By leveraging high-throughput computer vision models, InfraScan eliminates subjective human visual estimation and provides deterministic binary classification with sub-50 millisecond inference response times.
        </p>
      </div>

      {/* Dataset Specifications & Preprocessing */}
      <div className="infra-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-white font-bold text-sm tracking-wide uppercase">
          <Database className="w-4 h-4 text-cyan-400" />
          <span>Dataset Architecture & Preprocessing Pipeline</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-[#0A0F1D] border border-[#1E2D4A] space-y-2">
            <div className="text-cyan-300 font-semibold font-mono">
              Dataset Provenance & Distribution
            </div>
            <ul className="space-y-1.5 text-slate-400 list-disc list-inside leading-relaxed text-[11px]">
              <li><strong className="text-slate-200">Source:</strong> Middle East Technical University / SDNET2018 benchmark concrete crack dataset.</li>
              <li><strong className="text-slate-200">Total Scale:</strong> 40,000 images balanced 1:1 (20,000 Positive cracked, 20,000 Negative uncracked).</li>
              <li><strong className="text-slate-200">Training Subset:</strong> 4,000 sample representative subset selected for Milestone 2 development.</li>
              <li><strong className="text-slate-200">Deduplicated Clean Set:</strong> 3,978 clean samples after exact SHA-256 duplicate removal.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-[#0A0F1D] border border-[#1E2D4A] space-y-2">
            <div className="text-teal-300 font-semibold font-mono">
              Dual Preprocessing Pipeline
            </div>
            <ul className="space-y-1.5 text-slate-400 list-disc list-inside leading-relaxed text-[11px]">
              <li><strong className="text-slate-200">Image Ingestion:</strong> BytesIO streaming via Pillow with strict image corruption verification.</li>
              <li><strong className="text-slate-200">Color Normalization:</strong> Forced RGB conversion ensuring consistent 3-channel input arrays.</li>
              <li><strong className="text-slate-200">CNN Tensor:</strong> Bilinear interpolation to 128×128 pixels with [0.0, 1.0] float32 normalization.</li>
              <li><strong className="text-slate-200">YOLO Tensor:</strong> Ultralytics automated transform resizing to 224×224 pixels with ImageNet standardization.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Model Architectures Side-by-Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Baseline CNN Card */}
        <div className="infra-card p-6 space-y-3 border-t-2 border-t-blue-500">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Baseline CNN (Custom Keras 3)</h4>
              <p className="text-[11px] text-slate-400 font-mono">Milestone 2 Milestone Model</p>
            </div>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Constructed from first principles using modern Keras 3 with a sequential convolutional topology designed for efficient binary surface defect classification.
          </p>
          <div className="space-y-1.5 text-xs font-mono text-slate-400 pt-2 border-t border-[#1E2D4A]">
            <div className="flex justify-between"><span>Input Shape:</span><span className="text-slate-200">128 × 128 × 3</span></div>
            <div className="flex justify-between"><span>Convolution Stack:</span><span className="text-slate-200">Conv2D(32) → Conv2D(64) → Conv2D(128)</span></div>
            <div className="flex justify-between"><span>Regularization:</span><span className="text-slate-200">Dropout(0.50) + MaxPool(2×2)</span></div>
            <div className="flex justify-between"><span>Activation:</span><span className="text-slate-200">ReLU (hidden) + Sigmoid (output)</span></div>
            <div className="flex justify-between"><span>Test Accuracy:</span><span className="text-cyan-300 font-bold">98.67% (600 images)</span></div>
          </div>
        </div>

        {/* YOLO11n-cls Card */}
        <div className="infra-card p-6 space-y-3 border-t-2 border-t-purple-500">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Target className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">YOLO11n-cls (Ultralytics)</h4>
              <p className="text-[11px] text-slate-400 font-mono">Fine-Tuned Deep Classifier</p>
            </div>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Transfer-learned from the state-of-the-art YOLO11 nano classification architecture, leveraging CSPDarknet with C3k2 modules for deep feature representation.
          </p>
          <div className="space-y-1.5 text-xs font-mono text-slate-400 pt-2 border-t border-[#1E2D4A]">
            <div className="flex justify-between"><span>Backbone:</span><span className="text-slate-200">CSPDarknet + SPPF Pooling</span></div>
            <div className="flex justify-between"><span>Fine-Tuning:</span><span className="text-slate-200">10 epochs on clean 3,978 dataset</span></div>
            <div className="flex justify-between"><span>Inference Engine:</span><span className="text-slate-200">PyTorch in-memory singleton</span></div>
            <div className="flex justify-between"><span>Typical Latency:</span><span className="text-slate-200">&lt; 15 ms on modern CPU</span></div>
            <div className="flex justify-between"><span>Test Accuracy:</span><span className="text-purple-300 font-bold">99.50% (597 clean images)</span></div>
          </div>
        </div>
      </div>

      {/* End-to-End Workflow Diagram */}
      <div className="infra-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-white font-bold text-sm tracking-wide uppercase">
          <Workflow className="w-4 h-4 text-cyan-400" />
          <span>End-to-End Inspection Pipeline</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {workflowSteps.map((step) => (
            <div
              key={step.step}
              className="p-4 rounded-xl bg-[#0A0F1D] border border-[#1E2D4A] space-y-2 relative"
            >
              <div className="text-2xl font-extrabold text-cyan-400 font-mono">
                {step.step}
              </div>
              <h5 className="text-xs font-bold text-white">{step.title}</h5>
              <p className="text-[11px] text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Software Architecture: FastAPI & React */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-[#0F172A] border border-[#1E2D4A] space-y-2">
          <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs">
            <Server className="w-4 h-4" />
            <span>FastAPI ASGI Backend</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Engineered with FastAPI lifespan management to preload both neural models once during application startup. Handlers execute concurrent in-memory prediction without disk writes, returning standardized JSON payloads.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0F172A] border border-[#1E2D4A] space-y-2">
          <div className="flex items-center gap-2 text-teal-300 font-bold text-xs">
            <Monitor className="w-4 h-4" />
            <span>React + Vite Frontend</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Constructed with React 18, Vite, and Tailwind CSS. Features persistent client-side session auditing with canvas thumbnails, Framer Motion transitions, and Recharts metric visualizations.
          </p>
        </div>
      </div>

      {/* Crucial Engineering & Academic Limitations */}
      <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
        <div className="flex items-center gap-2.5 text-amber-300 font-bold text-sm">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
          <span>Project Scope & Engineering Limitations</span>
        </div>

        <ul className="space-y-2 text-xs text-slate-300 list-disc list-inside leading-relaxed">
          <li>
            <strong className="text-white">Image-Level Classification Only:</strong> The system classifies whether an image contains a crack or not. It does not output bounding boxes (object detection) or pixel-level segmentation masks.
          </li>
          <li>
            <strong className="text-white">No Structural Safety Assessment:</strong> Output predictions indicate the visual presence of concrete surface fissures. InfraScan does not calculate load-bearing capacity, rebar corrosion depth, or replace certified human civil engineering structural inspections.
          </li>
          <li>
            <strong className="text-white">Dataset Deduplication Bounds:</strong> Exact bit-for-bit duplicate images were removed across splits using cryptographic SHA-256 hashes. However, spatially overlapping image crops or near-duplicate patches originating from the same physical concrete structure may still be present across training and validation splits.
          </li>
          <li>
            <strong className="text-white">Independent Benchmark Test Splits:</strong> The CNN (98.67%) and YOLO11n (99.50%) metrics were obtained on independent Milestone 2 test splits and serve as individual convergence benchmarks rather than an uncontrolled head-to-head comparison.
          </li>
        </ul>
      </div>
    </motion.div>
  );
}
