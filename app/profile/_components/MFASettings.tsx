"use client";

import { useState } from "react";
import { setupMFA, verifyAndEnableMFA, disableMFA } from "@/lib/api/mfa";
import { toast } from "react-toastify";
import { ShieldCheck, ShieldOff, Loader2, X } from "lucide-react";

interface MFASettingsProps {
  mfaEnabled: boolean;
  onStatusChange: () => void; // refresh user data after enable/disable
}

export default function MFASettings({ mfaEnabled, onStatusChange }: MFASettingsProps) {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDisable, setShowDisable] = useState(false);

  // ===== STEP 1: generate QR code =====
  const handleSetup = async () => {
    setLoading(true);
    try {
      const response = await setupMFA();
      if (response.success) {
        setQrCode(response.data.qrCode);
        setSecret(response.data.secret);
      }
    } catch (err: Error | any) {
      toast.error(err.message || "Failed to start MFA setup");
    } finally {
      setLoading(false);
    }
  };

  // ===== STEP 2: verify the code and enable =====
  const handleEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      toast.error("Enter the 6-digit code");
      return;
    }
    setLoading(true);
    try {
      const response = await verifyAndEnableMFA(code);
      if (response.success) {
        toast.success("Two-factor authentication enabled");
        setQrCode(null);
        setSecret(null);
        setCode("");
        onStatusChange();
      }
    } catch (err: Error | any) {
      toast.error(err.message || "Invalid code");
      setCode("");
    } finally {
      setLoading(false);
    }
  };

  // ===== DISABLE MFA (requires a valid code) =====
  const handleDisable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      toast.error("Enter the 6-digit code to confirm");
      return;
    }
    setLoading(true);
    try {
      const response = await disableMFA(code);
      if (response.success) {
        toast.success("Two-factor authentication disabled");
        setShowDisable(false);
        setCode("");
        onStatusChange();
      }
    } catch (err: Error | any) {
      toast.error(err.message || "Invalid code");
      setCode("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 p-6 rounded-2xl bg-gray-50 border border-gray-100">
      <div className="flex items-start gap-4">
        <div className="p-3 bg-white rounded-xl shadow-sm">
          {mfaEnabled ? (
            <ShieldCheck className="text-green-600" size={24} />
          ) : (
            <ShieldOff className="text-gray-400" size={24} />
          )}
        </div>

        <div className="flex-1">
          <h4 className="font-bold text-gray-900">Two-Factor Authentication (2FA)</h4>
          <p className="text-sm text-gray-500 mt-1">
            {mfaEnabled
              ? "Your account is protected with an authenticator app."
              : "Add an extra layer of security using an authenticator app such as Google Authenticator."}
          </p>

          {/* ===== STATUS BADGE ===== */}
          <div className="mt-3">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              mfaEnabled
                ? "bg-green-100 text-green-700"
                : "bg-gray-200 text-gray-600"
            }`}>
              {mfaEnabled ? "Enabled" : "Disabled"}
            </span>
          </div>

          {/* ===== NOT ENABLED: show setup button ===== */}
          {!mfaEnabled && !qrCode && (
            <button
              onClick={handleSetup}
              disabled={loading}
              className="mt-4 bg-[#142725] text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-[#1e3a37] disabled:opacity-50 transition-all inline-flex items-center gap-2"
            >
              {loading ? <><Loader2 size={16} className="animate-spin" /> Loading...</> : "Enable 2FA"}
            </button>
          )}

          {/* ===== QR CODE SHOWN: scan and verify ===== */}
          {qrCode && (
            <div className="mt-6 p-5 bg-white rounded-xl border border-gray-200 space-y-4">
              <div>
                <p className="text-sm font-bold text-gray-900 mb-1">Step 1 — Scan this QR code</p>
                <p className="text-xs text-gray-500 mb-3">
                  Open Google Authenticator (or any TOTP app) and scan the code below.
                </p>
                <img src={qrCode} alt="MFA QR code for authenticator app setup" className="w-44 h-44 border rounded-lg" />
              </div>

              {secret && (
                <div>
                  <p className="text-xs text-gray-500">
                    Can't scan? Enter this key manually:
                  </p>
                  <code className="text-xs font-mono bg-gray-100 px-2 py-1 rounded break-all inline-block mt-1">
                    {secret}
                  </code>
                </div>
              )}

              <form onSubmit={handleEnable} className="space-y-3 pt-2 border-t border-gray-100">
                <div>
                  <label htmlFor="enableCode" className="text-sm font-bold text-gray-900 block mb-1">
                    Step 2 — Enter the 6-digit code
                  </label>
                  <input
                    id="enableCode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="000000"
                    className="w-40 border rounded-lg px-3 py-2 text-center text-lg tracking-widest font-mono focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={loading || code.length !== 6}
                    className="bg-green-600 text-white px-5 py-2 rounded-lg font-bold text-sm hover:bg-green-700 disabled:opacity-50 transition"
                  >
                    {loading ? "Verifying..." : "Verify & Enable"}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setQrCode(null); setSecret(null); setCode(""); }}
                    className="px-5 py-2 rounded-lg font-bold text-sm text-gray-600 hover:bg-gray-100 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ===== ENABLED: show disable option ===== */}
          {mfaEnabled && !showDisable && (
            <button
              onClick={() => setShowDisable(true)}
              className="mt-4 border-2 border-red-100 text-red-600 px-6 py-3 rounded-xl font-bold text-sm hover:bg-red-50 transition-all"
            >
              Disable 2FA
            </button>
          )}

          {mfaEnabled && showDisable && (
            <form onSubmit={handleDisable} className="mt-4 p-5 bg-white rounded-xl border border-red-100 space-y-3">
              <p className="text-sm font-bold text-gray-900">
                Enter your current 6-digit code to confirm
              </p>
              <p className="text-xs text-gray-500">
                Disabling 2FA will make your account less secure.
              </p>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                aria-label="Confirmation code to disable two-factor authentication"
                className="w-40 border rounded-lg px-3 py-2 text-center text-lg tracking-widest font-mono focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading || code.length !== 6}
                  className="bg-red-600 text-white px-5 py-2 rounded-lg font-bold text-sm hover:bg-red-700 disabled:opacity-50 transition"
                >
                  {loading ? "Disabling..." : "Confirm Disable"}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowDisable(false); setCode(""); }}
                  className="px-5 py-2 rounded-lg font-bold text-sm text-gray-600 hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}