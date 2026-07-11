"use client";

import { useState } from "react";
import { verifyMFALogin } from "@/lib/api/mfa";
import { handleMFALoginSuccess } from "@/lib/actions/auth-action";
import { ShieldCheck } from "lucide-react";

interface MFAVerifyFormProps {
  tempToken: string;
  onSuccess: (role: string) => void;
  onCancel: () => void;
}

export default function MFAVerifyForm({ tempToken, onSuccess, onCancel }: MFAVerifyFormProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (code.length !== 6) {
      setError("Please enter the 6-digit code");
      return;
    }

    setLoading(true);
    try {
      const response = await verifyMFALogin(tempToken, code);
      if (!response.success) {
        throw new Error(response.message);
      }
      // store the tokens now that both factors are verified
      await handleMFALoginSuccess(response.token, response.data);
      onSuccess(response.data?.role);
    } catch (err: Error | any) {
      setError(err.message || "Invalid code");
      setCode("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-md mx-auto space-y-5 p-6 border rounded-lg bg-white shadow-sm">
      <div className="text-center space-y-2">
        <div className="mx-auto w-12 h-12 rounded-full bg-green-50 flex items-center justify-center">
          <ShieldCheck className="text-green-600" size={24} />
        </div>
        <h2 className="text-lg font-bold text-gray-900">Two-Factor Authentication</h2>
        <p className="text-sm text-gray-500">
          Enter the 6-digit code from your authenticator app
        </p>
      </div>

      <div className="space-y-1">
        <label htmlFor="mfaCode" className="sr-only">Authentication code</label>
        <input
          id="mfaCode"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          placeholder="000000"
          autoFocus
          aria-describedby={error ? "mfa-error" : undefined}
          className="w-full border rounded px-3 py-3 text-center text-2xl tracking-[0.5em] font-mono focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </div>

      {error && (
        <p id="mfa-error" role="alert" className="text-center text-sm text-red-600 bg-red-50 py-2 px-4 rounded-lg">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || code.length !== 6}
        className="w-full py-2 bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50"
      >
        {loading ? "Verifying..." : "Verify"}
      </button>

      <button
        type="button"
        onClick={onCancel}
        className="w-full text-sm text-gray-500 hover:text-gray-700 hover:underline"
      >
        Back to login
      </button>
    </form>
  );
}