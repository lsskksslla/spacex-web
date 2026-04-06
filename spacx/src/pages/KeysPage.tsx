import React, { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface Key {
  id: number;
  key_value: string;
  duration_days: number | null;
  duration_hours: number | null;
  status: string;
  created_at: string;
  expires_at: string;
  device_uid?: string;
  activated_at?: string;
  creator_name?: string;
}

const STATUS_COLORS: Record<string, string> = {
  active: "text-green-400 bg-green-400/10 border-green-400/30",
  blocked: "text-orange-400 bg-orange-400/10 border-orange-400/30",
  revoked: "text-red-400 bg-red-400/10 border-red-400/30",
  expired: "text-white/30 bg-white/5 border-white/10",
};

export default function KeysPage() {
  const { user } = useAuth();
  const [keys, setKeys] = useState<Key[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [copied, setCopied] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [clearLoading, setClearLoading] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  async function load() {
    try {
      const data = await api.getKeys();
      setKeys(data);
    } catch {}
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleAction(key: Key, action: "block" | "revoke" | "unblock") {
    setActionLoading(key.id);
    try {
      await api.blockKey(key.id, action);
      await load();
    } catch {}
    setActionLoading(null);
  }

  async function handleClear() {
    setClearLoading(true);
    try {
      await api.clearAll();
      setKeys([]);
    } catch {}
    setClearLoading(false);
    setConfirmClear(false);
  }

  function copyKey(k: string) {
    navigator.clipboard.writeText(k);
    setCopied(k);
    setTimeout(() => setCopied(null), 2000);
  }

  const filtered = filter === "all" ? keys : keys.filter((k) => k.status === filter);
  const canManage = user?.role === "leader" || user?.role === "admin";

  return (
    <div className="p-6">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-white">Keys</h2>
            <span className="px-2 py-0.5 bg-white/10 rounded-full text-white/50 text-xs">{keys.length}</span>
          </div>
          <p className="text-white/40 text-sm ml-11">History of all generated keys</p>
        </div>

        {user?.role === "leader" && (
          <div>
            {!confirmClear ? (
              <button
                onClick={() => setConfirmClear(true)}
                className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-all rounded-xl px-4 py-2 text-sm font-medium"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Clear All
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/50">Are you sure?</span>
                <button
                  onClick={handleClear}
                  disabled={clearLoading}
                  className="bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-red-400 transition-all disabled:opacity-50"
                >
                  {clearLoading ? "..." : "Yes, Clear"}
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="text-white/40 text-xs hover:text-white transition-colors px-2 py-1.5"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {["all", "active", "blocked", "revoked", "expired"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-xl text-sm font-medium capitalize transition-all border ${
              filter === f
                ? "bg-white text-black border-white"
                : "bg-white/5 text-white/50 border-white/10 hover:border-white/20 hover:text-white"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16">
          <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-3" />
          <p className="text-white/40 text-sm">Loading keys...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white/[0.02] border border-white/5 rounded-2xl">
          <svg className="w-12 h-12 text-white/10 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
              d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
          <p className="text-white/30 text-sm">No keys found</p>
        </div>
      ) : (
        <>
        <p className="text-white/30 text-xs mb-3">Tap a key to copy it</p>
        <div className="space-y-2">
          {filtered.map((k) => (
            <div
              key={k.id}
              className={`border rounded-xl p-4 flex items-center gap-4 transition-all ${
                copied === k.key_value
                  ? "bg-green-500/10 border-green-500/30"
                  : "bg-white/[0.03] border-white/10 hover:border-white/20"
              }`}
            >
              {/* Tap area — copies the key */}
              <button
                onClick={() => copyKey(k.key_value)}
                className="flex-1 min-w-0 text-left"
              >
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <span className="font-mono text-white text-sm tracking-widest">{k.key_value}</span>
                  {copied === k.key_value ? (
                    <span className="flex items-center gap-1 text-green-400 text-xs font-medium">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                      Copied!
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-white/25 text-xs">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Copy
                    </span>
                  )}
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium border capitalize ${STATUS_COLORS[k.status] || STATUS_COLORS.expired}`}>
                    {k.status}
                  </span>
                  <span className="text-white/30 text-xs">
                    {k.duration_hours != null ? `${k.duration_hours}h` : `${k.duration_days}d`}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-white/30 text-xs flex-wrap">
                  <span>Created: {new Date(k.created_at).toLocaleDateString()}</span>
                  <span>Expires: {new Date(k.expires_at).toLocaleDateString()}</span>
                  {k.device_uid && <span className="font-mono">UID: {k.device_uid.slice(0, 12)}...</span>}
                  {k.creator_name && <span>By: {k.creator_name}</span>}
                </div>
              </button>

              {canManage && (
                <div className="flex items-center gap-2 flex-shrink-0">
                  {k.status === "active" && (
                    <>
                      <button
                        onClick={() => handleAction(k, "block")}
                        disabled={actionLoading === k.id}
                        className="text-xs bg-orange-500/10 border border-orange-500/30 text-orange-400 hover:bg-orange-500/20 transition-all rounded-lg px-3 py-1.5 font-medium disabled:opacity-50"
                      >
                        Block
                      </button>
                      <button
                        onClick={() => handleAction(k, "revoke")}
                        disabled={actionLoading === k.id}
                        className="text-xs bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-all rounded-lg px-3 py-1.5 font-medium disabled:opacity-50"
                      >
                        Revoke
                      </button>
                    </>
                  )}
                  {k.status === "blocked" && (
                    <button
                      onClick={() => handleAction(k, "unblock")}
                      disabled={actionLoading === k.id}
                      className="text-xs bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20 transition-all rounded-lg px-3 py-1.5 font-medium disabled:opacity-50"
                    >
                      Unblock
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        </>
      )}
    </div>
  );
}
