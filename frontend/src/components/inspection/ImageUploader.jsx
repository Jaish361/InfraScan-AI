import React, { useState, useRef } from 'react';
import { UploadCloud, AlertCircle, FileImage } from 'lucide-react';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/jpg', 'image/bmp', 'image/webp'];

export default function ImageUploader({ onFileSelected, disabled = false }) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const validateAndPass = (file) => {
    setError(null);
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type) && !file.name.match(/\.(jpg|jpeg|png|bmp|webp)$/i)) {
      setError('Unsupported file type. Please upload a standard image (JPG, PNG, JPEG, BMP).');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError(`File size exceeds 10 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`);
      return;
    }

    onFileSelected(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (disabled) return;
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndPass(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndPass(e.target.files[0]);
    }
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/jpg,image/bmp,image/webp"
        onChange={handleFileChange}
        disabled={disabled}
        className="hidden"
      />

      <div
        onClick={() => !disabled && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer ${
          isDragging
            ? 'border-cyan-400 bg-cyan-500/10 shadow-[0_0_25px_rgba(6,182,212,0.25)] scale-[1.01]'
            : 'border-[#1E2D4A] hover:border-cyan-500/40 bg-[#0F172A]/70 hover:bg-[#111C2F]'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {/* Upload Icon */}
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/15 to-teal-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
          <UploadCloud className="w-7 h-7" />
        </div>

        <div className="text-sm font-semibold text-white tracking-wide text-center">
          Drag & drop an image here
        </div>
        <div className="text-xs text-cyan-400 font-medium mt-0.5 text-center">
          or click to browse from device
        </div>

        <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-400 font-mono">
          <span>Supported: JPG, PNG, JPEG, BMP</span>
          <span>•</span>
          <span>Max: 10 MB</span>
        </div>
      </div>

      {error && (
        <div className="mt-2.5 flex items-center gap-2 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
