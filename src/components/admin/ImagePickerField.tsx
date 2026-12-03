"use client";

import React, { useRef, useState } from "react";
import { ImageIcon, Upload, X } from "lucide-react";

export function ImagePickerField({
  label,
  value,
  onChange,
  uploadedFiles,
  onUploaded,
  helperText,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  uploadedFiles: Array<{ filename: string; url: string }>;
  onUploaded: (file: { filename: string; url: string }) => void;
  helperText?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [showPicker, setShowPicker] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/cms/upload", { method: "POST", body: fd });
      const data = (await res.json()) as {
        filename?: string;
        url?: string;
        error?: string;
      };
      if (!res.ok || !data.url || !data.filename) {
        setError(data.error || "Upload failed");
      } else {
        onUploaded({ filename: data.filename, url: data.url });
        onChange(data.url);
      }
    } catch {
      setError("Network error uploading file.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]">
        {label}
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Upload a file or paste image URL..."
          className="min-w-0 flex-1 border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917]"
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/svg+xml,image/avif"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 border border-[#1C1917] bg-white px-3 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#1C1917] hover:text-white disabled:opacity-60"
        >
          <Upload className="h-3.5 w-3.5" />
          {uploading ? "Uploading..." : "Upload Photo"}
        </button>
        {uploadedFiles.length > 0 && (
          <button
            type="button"
            onClick={() => setShowPicker((p) => !p)}
            className="inline-flex items-center gap-1.5 border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-[#44403C] hover:border-[#1C1917]"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Choose Uploaded ({uploadedFiles.length})
          </button>
        )}
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear image"
            className="inline-flex items-center border border-[#D8CFC0] bg-white p-2 text-[#78716C] hover:text-[#8B1E1E]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {value && (
        <div className="mt-2 flex items-center gap-3">
          <img
            src={value}
            alt="Preview"
            className="h-14 w-20 border border-[#E4DBCD] bg-white object-cover"
          />
          <span className="truncate text-xs text-[#57534E]">{value}</span>
        </div>
      )}

      {showPicker && uploadedFiles.length > 0 && (
        <div className="mt-2 grid max-h-48 grid-cols-3 gap-2 overflow-y-auto border border-[#D8CFC0] bg-[#FAF7F2] p-2 sm:grid-cols-5">
          {uploadedFiles.map((f) => (
            <button
              key={f.filename}
              type="button"
              onClick={() => {
                onChange(f.url);
                setShowPicker(false);
              }}
              className="group overflow-hidden border border-[#E4DBCD] bg-white text-left hover:border-[#8B1E1E]"
            >
              <img
                src={f.url}
                alt={f.filename}
                className="h-16 w-full object-cover"
              />
              <p className="truncate px-1.5 py-1 text-[10px] text-[#44403C]">
                {f.filename}
              </p>
            </button>
          ))}
        </div>
      )}

      {error && <p className="text-xs text-[#8B1E1E]">{error}</p>}
      {helperText && <p className="text-xs text-[#78716C]">{helperText}</p>}
    </div>
  );
}
