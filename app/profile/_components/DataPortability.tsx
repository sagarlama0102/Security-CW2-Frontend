"use client";

import { useState, useRef } from "react";
import { exportUserData, importUserData } from "@/lib/api/data";
import { toast } from "react-toastify";
import { Download, Upload, Loader2, FileJson } from "lucide-react";

interface DataPortabilityProps {
  onImportComplete: () => void;
}

export default function DataPortability({ onImportComplete }: DataPortabilityProps) {
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ===== EXPORT: download user data as JSON file =====
  const handleExport = async () => {
    setExporting(true);
    try {
      const data = await exportUserData();

      // turn the JSON into a downloadable file in the browser
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `rentease-my-data-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success("Your data has been downloaded");
    } catch (err: Error | any) {
      toast.error(err.message || "Export failed");
    } finally {
      setExporting(false);
    }
  };

  // ===== IMPORT: read a JSON file and send it to the server =====
  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // basic client-side validation
    if (file.type !== "application/json" && !file.name.endsWith(".json")) {
      toast.error("Please select a valid JSON file");
      return;
    }
    if (file.size > 1024 * 1024) { // 1MB limit
      toast.error("File is too large (max 1MB)");
      return;
    }

    setImporting(true);
    try {
      const text = await file.text();

      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        throw new Error("The file is not valid JSON");
      }

      const response = await importUserData(parsed);
      if (response.success) {
        toast.success("Your data has been imported");
        onImportComplete();
      }
    } catch (err: Error | any) {
      toast.error(err.message || "Import failed");
    } finally {
      setImporting(false);
      // reset so the same file can be selected again
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="mt-8 p-6 rounded-2xl bg-gray-50 border border-gray-100">
      <div className="flex items-start gap-4">
        <div className="p-3 bg-white rounded-xl shadow-sm">
          <FileJson className="text-[#142725]" size={24} />
        </div>

        <div className="flex-1">
          <h4 className="font-bold text-gray-900">Your Data</h4>
          <p className="text-sm text-gray-500 mt-1">
            You have the right to obtain a copy of your personal data and to move it elsewhere.
            Exported files exclude passwords and security tokens.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            {/* EXPORT */}
            <button
              onClick={handleExport}
              disabled={exporting}
              className="inline-flex items-center gap-2 bg-[#142725] text-white px-5 py-3 rounded-xl font-bold text-sm hover:bg-[#1e3a37] disabled:opacity-50 transition-all"
            >
              {exporting ? (
                <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Preparing...</>
              ) : (
                <><Download size={16} aria-hidden="true" /> Export my data</>
              )}
            </button>

            {/* IMPORT */}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
              className="inline-flex items-center gap-2 border-2 border-gray-200 text-gray-700 px-5 py-3 rounded-xl font-bold text-sm hover:bg-gray-100 disabled:opacity-50 transition-all"
            >
              {importing ? (
                <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Importing...</>
              ) : (
                <><Upload size={16} aria-hidden="true" /> Import data</>
              )}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              hidden
              aria-label="Select a JSON file to import your data"
            />
          </div>

          <p className="text-xs text-gray-400 mt-3">
            Import only accepts profile fields. Your role, password and security settings cannot be changed by import.
          </p>
        </div>
      </div>
    </div>
  );
}