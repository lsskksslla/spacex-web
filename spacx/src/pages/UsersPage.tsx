import React, { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface User {
  id: number;
  username: string;
  role: string;
  avatar_url?: string;
  is_banned: boolean;
  created_at: string;
}

const ROLE_COLORS: Record<string, string> = {
  leader: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  admin: "text-blue-400 bg-blue-400/10 border-blue-400/30",
  user: "text-white/60 bg-white/5 border-white/15",
};

export default function UsersPage() {
  const { user: me, refresh } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ username: "", key: "", role: "user" });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState("");
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  async function load() {
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch {}
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreateError("");
    setCreateLoading(true);
    try {
      await api.createUser(form.username, form.key, form.role);
      setForm({ username: "", key: "", role: "user" });
      setShowCreate(false);
      await load();
    } catch (err: any) {
      setCreateError(err.message);
    }
    setCreateLoading(false);
  }

  async function handleBan(userId: number, ban: boolean) {
    setActionLoading(userId);
    try {
      await api.banUser(userId, ban);
      await load();
    } catch {}
    setActionLoading(null);
  }

  const isLeader = me?.role === "leader";

  return (
    <div className="p-6">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-white">Users</h2>
            <span className="px-2 py-0.5 bg-white/10 rounded-full text-white/50 text-xs">{users.length}</span>
          </div>
          <p className="text-white/40 text-sm ml-11">Manage API users and their roles</p>
        </div>

        {isLeader && (
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="flex items-center gap-2 bg-white text-black font-bold text-sm px-4 py-2 rounded-xl hover:bg-white/90 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New User
          </button>
        )}
      </div>

      {showCreate && isLeader && (
        <div className="bg-white/[0.04] border border-white/15 rounded-2xl p-6 mb-6">
          <h3 className="text-white font-semibold mb-5">Create New User</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-white/50 uppercase tracking-widest mb-2">Username</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="Username"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/20 focus:outline-none focus:border-white/30 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-white/50 uppercase tracking-widest mb-2">Key / Password</label>
                <input
                  type="password"
                  value={form.key}
                  onChange={(e) => setForm({ ...form, key: e.target.value })}
                  placeholder="Set a key"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/20 focus:outline-none focus:border-white/30 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-white/50 uppercase tracking-widest mb-2">Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-white/30 text-sm"
                >
                  <option value="user" className="bg-black">User</option>
                  <option value="admin" className="bg-black">Admin</option>
                  <option value="leader" className="bg-black">Leader</option>
                </select>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-xs text-white/40 space-y-1">
              <p><strong className="text-yellow-400">Leader</strong> — Full access: create users, ban, all keys, all settings</p>
              <p><strong className="text-blue-400">Admin</strong> — Block/revoke keys, view all keys and activity</p>
              <p><strong className="text-white/60">User</strong> — Generate and view own keys only</p>
            </div>

            {createError && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
                <p className="text-red-400 text-sm">{createError}</p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={createLoading}
                className="bg-white text-black font-bold text-sm px-6 py-2.5 rounded-xl hover:bg-white/90 transition-all disabled:opacity-50"
              >
                {createLoading ? "Creating..." : "Create User"}
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="text-white/40 hover:text-white transition-colors text-sm px-4 py-2.5"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-16">
          <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-3" />
          <p className="text-white/40 text-sm">Loading users...</p>
        </div>
      ) : (
        <div className="space-y-2">
          {users.map((u) => (
            <div
              key={u.id}
              className={`bg-white/[0.03] border rounded-xl p-4 flex items-center gap-4 transition-all ${
                u.is_banned ? "border-red-500/20 bg-red-500/5" : "border-white/10 hover:border-white/15"
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {u.avatar_url ? (
                  <img src={u.avatar_url} alt={u.username} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white font-bold text-sm uppercase">{u.username[0]}</span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <span className="text-white font-medium text-sm">{u.username}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium border capitalize ${ROLE_COLORS[u.role] || ROLE_COLORS.user}`}>
                    {u.role}
                  </span>
                  {u.is_banned && (
                    <span className="px-2 py-0.5 bg-red-500/15 border border-red-500/30 rounded-full text-red-400 text-xs font-medium">
                      Banned
                    </span>
                  )}
                  {u.id === me?.id && (
                    <span className="px-2 py-0.5 bg-white/5 border border-white/15 rounded-full text-white/40 text-xs">
                      You
                    </span>
                  )}
                </div>
                <p className="text-white/30 text-xs">Joined {new Date(u.created_at).toLocaleDateString()}</p>
              </div>

              {isLeader && u.id !== me?.id && (
                <div className="flex-shrink-0">
                  {u.is_banned ? (
                    <button
                      onClick={() => handleBan(u.id, false)}
                      disabled={actionLoading === u.id}
                      className="text-xs bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20 transition-all rounded-lg px-3 py-1.5 font-medium disabled:opacity-50"
                    >
                      {actionLoading === u.id ? "..." : "Unban"}
                    </button>
                  ) : u.role !== "leader" ? (
                    <button
                      onClick={() => handleBan(u.id, true)}
                      disabled={actionLoading === u.id}
                      className="text-xs bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-all rounded-lg px-3 py-1.5 font-medium disabled:opacity-50"
                    >
                      {actionLoading === u.id ? "..." : "Ban"}
                    </button>
                  ) : (
                    <span className="text-xs text-white/20 px-3 py-1.5">Protected</span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
