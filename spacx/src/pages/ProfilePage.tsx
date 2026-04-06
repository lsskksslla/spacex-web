import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

const ROLE_COLORS: Record<string, string> = {
  leader: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  admin: "text-blue-400 bg-blue-400/10 border-blue-400/30",
  user: "text-white/60 bg-white/5 border-white/15",
};

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || "");
  const [previewUrl, setPreviewUrl] = useState(user?.avatar_url || "");
  const [previewError, setPreviewError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  function handleUrlChange(val: string) {
    setAvatarUrl(val);
    setPreviewError(false);
    if (val.startsWith("http")) {
      setPreviewUrl(val);
    }
  }

  async function handleSave() {
    setError("");
    setSuccess(false);
    setLoading(true);
    try {
      await api.updateAvatar(avatarUrl);
      await refresh();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message);
    }
    setLoading(false);
  }

  async function handleRemove() {
    setError("");
    setLoading(true);
    try {
      await api.updateAvatar("");
      setAvatarUrl("");
      setPreviewUrl("");
      await refresh();
    } catch (err: any) {
      setError(err.message);
    }
    setLoading(false);
  }

  if (!user) return null;

  const displayAvatar = previewUrl && !previewError ? previewUrl : null;

  return (
    <div className="p-6 max-w-lg mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <svg className="w-4 h-4 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white">Profile</h2>
        </div>
        <p className="text-white/40 text-sm ml-11">Your account information</p>
      </div>

      <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-6 space-y-6">
        {/* Avatar section */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-24 h-24 rounded-2xl bg-white/10 border-2 border-white/15 flex items-center justify-center overflow-hidden">
              {displayAvatar ? (
                <img
                  src={displayAvatar}
                  alt={user.username}
                  className="w-full h-full object-cover"
                  onError={() => setPreviewError(true)}
                />
              ) : (
                <span className="text-white font-bold text-3xl uppercase">{user.username[0]}</span>
              )}
            </div>
            {displayAvatar && (
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-black flex items-center justify-center">
                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
          </div>
          <div className="text-center">
            <h3 className="text-white font-bold text-lg">{user.username}</h3>
            <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium border capitalize mt-1 ${ROLE_COLORS[user.role] || ROLE_COLORS.user}`}>
              {user.role}
            </span>
          </div>
        </div>

        {/* Photo URL input */}
        <div className="border-t border-white/10 pt-6 space-y-3">
          <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest">
            Change Profile Photo
          </label>
          <p className="text-white/30 text-xs">
            Paste the URL of any image from the internet (must start with https://)
          </p>
          <input
            type="url"
            value={avatarUrl}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="https://example.com/your-photo.jpg"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-white/30 transition-all text-sm"
          />

          {previewError && avatarUrl && (
            <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl px-4 py-3">
              <p className="text-orange-400 text-xs">Could not load image from that URL. Try a different link.</p>
            </div>
          )}

          {/* Preview hint */}
          {!avatarUrl && (
            <div className="bg-white/3 border border-white/8 rounded-xl p-4 space-y-2">
              <p className="text-white/40 text-xs font-medium">Where to find a photo URL:</p>
              <ul className="text-white/30 text-xs space-y-1 list-disc list-inside">
                <li>Right-click any profile photo online → "Copy image address"</li>
                <li>Upload to <span className="text-white/50">imgur.com</span> and copy the link</li>
                <li>Use a Discord avatar URL</li>
              </ul>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-green-400 text-sm">Profile photo updated successfully!</p>
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={loading || !avatarUrl}
            className="flex-1 bg-white text-black font-bold py-3 rounded-xl hover:bg-white/90 transition-all text-sm tracking-wider uppercase disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Photo"}
          </button>
          {user.avatar_url && (
            <button
              onClick={handleRemove}
              disabled={loading}
              className="bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-all font-medium py-3 px-4 rounded-xl text-sm disabled:opacity-50"
            >
              Remove
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 bg-white/[0.04] border border-white/10 rounded-2xl p-6">
        <h3 className="text-white/60 text-xs uppercase tracking-widest font-semibold mb-4">Role Permissions</h3>
        <div className="space-y-3">
          {[
            { role: "leader", color: "text-yellow-400", perms: "Full access — create users, ban, all keys, all settings" },
            { role: "admin", color: "text-blue-400", perms: "Block/revoke keys, view all keys and activity" },
            { role: "user", color: "text-white/60", perms: "Generate and view your own keys only" },
          ].map(({ role, color, perms }) => (
            <div key={role} className={`flex items-start gap-3 p-3 rounded-xl ${user.role === role ? "bg-white/5" : ""}`}>
              <span className={`${color} font-semibold text-sm capitalize min-w-[60px]`}>{role}</span>
              <p className="text-white/40 text-sm">{perms}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
