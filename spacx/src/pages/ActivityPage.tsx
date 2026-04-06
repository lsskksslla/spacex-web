import React, { useState, useEffect } from "react";
import { api } from "@/lib/api";

interface Activity {
  id: number;
  key_value: string;
  action: string;
  device_uid?: string;
  created_at: string;
  note?: string;
  performed_by_name?: string;
}

const ACTION_COLORS: Record<string, string> = {
  created: "text-blue-400 bg-blue-400/10 border-blue-400/30",
  activated: "text-green-400 bg-green-400/10 border-green-400/30",
  reset: "text-orange-400 bg-orange-400/10 border-orange-400/30",
  blocked: "text-orange-400 bg-orange-400/10 border-orange-400/30",
  unblocked: "text-green-400 bg-green-400/10 border-green-400/30",
  revoked: "text-red-400 bg-red-400/10 border-red-400/30",
};

const ACTION_ICONS: Record<string, JSX.Element> = {
  created: (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  ),
  activated: (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  reset: (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  ),
  blocked: (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
    </svg>
  ),
  revoked: (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
};

export default function ActivityPage() {
  const [activity, setActivity] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  async function load() {
    try {
      const data = await api.getActivity();
      setActivity(data);
    } catch {}
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const filtered = filter === "all" ? activity : activity.filter((a) => a.action === filter);
  const actions = ["all", "created", "activated", "reset", "blocked", "revoked"];

  const stats = {
    activated: activity.filter((a) => a.action === "activated").length,
    reset: activity.filter((a) => a.action === "reset").length,
    blocked: activity.filter((a) => a.action === "blocked").length,
    revoked: activity.filter((a) => a.action === "revoked").length,
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
            <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white">Activity</h2>
          <span className="px-2 py-0.5 bg-white/10 rounded-full text-white/50 text-xs">{activity.length}</span>
        </div>
        <p className="text-white/40 text-sm ml-11">Track key usage and events</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Activated", value: stats.activated, color: "text-green-400", bg: "bg-green-400/10 border-green-400/20" },
          { label: "Reset", value: stats.reset, color: "text-orange-400", bg: "bg-orange-400/10 border-orange-400/20" },
          { label: "Blocked", value: stats.blocked, color: "text-orange-400", bg: "bg-orange-400/10 border-orange-400/20" },
          { label: "Revoked", value: stats.revoked, color: "text-red-400", bg: "bg-red-400/10 border-red-400/20" },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`${bg} border rounded-xl p-4`}>
            <p className={`${color} text-2xl font-bold`}>{value}</p>
            <p className="text-white/40 text-xs mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {actions.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize transition-all border ${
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
          <p className="text-white/40 text-sm">Loading activity...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white/[0.02] border border-white/5 rounded-2xl">
          <svg className="w-12 h-12 text-white/10 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-white/30 text-sm">No activity yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((a) => (
            <div
              key={a.id}
              className="bg-white/[0.03] border border-white/10 rounded-xl p-4 flex items-center gap-4 hover:border-white/15 transition-all"
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 border ${ACTION_COLORS[a.action] || "text-white/40 bg-white/5 border-white/10"}`}>
                {ACTION_ICONS[a.action] || (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01" />
                  </svg>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <span className="font-mono text-white text-sm tracking-wider">{a.key_value}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium border capitalize ${ACTION_COLORS[a.action] || "text-white/40 bg-white/5 border-white/10"}`}>
                    {a.action}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-white/30 text-xs flex-wrap">
                  <span>{new Date(a.created_at).toLocaleString()}</span>
                  {a.device_uid && <span className="font-mono">UID: {a.device_uid.slice(0, 12)}...</span>}
                  {a.performed_by_name && <span>By: {a.performed_by_name}</span>}
                  {a.note && <span className="italic">{a.note}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
