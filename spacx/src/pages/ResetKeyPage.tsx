import React, { useState } from "react";
import { api } from "@/lib/api";

export default function ResetKeyPage() {
  const [keyValue, setKeyValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [error, setError] = useState("");

  async function handleReset() {
    if (!keyValue.trim()) return;
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await api.resetKey(keyValue.trim());
      setResult({ ok: true, message: res.message });
      setKeyValue("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-lg mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center">
            <svg className="w-4 h-4 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white">Reset Key</h2>
        </div>
        <p className="text-white/40 text-sm ml-11">
          Reset a key to remove its device binding. A 3-hour cooldown applies.
        </p>
      </div>

      <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-6 space-y-5">
        <div className="bg-orange-500/5 border border-orange-500/20 rounded-xl p-4 flex items-start gap-3">
          <svg className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div className="text-sm text-white/50">
            <p className="font-medium text-orange-400 mb-1">Warning</p>
            <p>After resetting, the key will be unbound from its current device but cannot be used for <strong className="text-white/70">3 hours</strong> to prevent abuse.</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2">
            Key to Reset
          </label>
          <input
            type="text"
            value={keyValue}
            onChange={(e) => setKeyValue(e.target.value.toUpperCase())}
            placeholder="XXXXXXXXXXXX"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-mono placeholder-white/20 focus:outline-none focus:border-white/30 transition-all text-sm tracking-widest"
          />
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {result?.ok && (
          <div className="bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-green-400 text-sm">{result.message}</p>
          </div>
        )}

        <button
          onClick={handleReset}
          disabled={loading || !keyValue.trim()}
          className="w-full bg-orange-500 text-white font-bold py-3.5 rounded-xl hover:bg-orange-400 transition-all text-sm tracking-wider uppercase disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {loading ? "Resetting..." : "Reset Key"}
        </button>
      </div>

      <div className="mt-6 bg-white/[0.04] border border-white/10 rounded-2xl p-6">
        <h3 className="text-white/60 text-xs uppercase tracking-widest font-semibold mb-4">How it works</h3>
        <div className="space-y-3">
          {[
            { step: "1", text: "Enter the key you want to reset" },
            { step: "2", text: "The key is unbound from its current device" },
            { step: "3", text: "A 3-hour cooldown begins before the key can be re-used" },
            { step: "4", text: "After 3 hours, the key works on any new device" },
          ].map(({ step, text }) => (
            <div key={step} className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-white/10 text-white/60 text-xs font-bold flex items-center justify-center flex-shrink-0">
                {step}
              </span>
              <p className="text-white/50 text-sm">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
