const BASE = "/api";

async function req(method: string, path: string, body?: unknown) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const api = {
  login: (username: string, key: string) =>
    req("POST", "/spacx/login", { username, key }),
  logout: () => req("POST", "/spacx/logout"),
  me: () => req("GET", "/spacx/me"),
  generateKeys: (duration: number, amount: number, unit: "days" | "hours" = "days") =>
    req("POST", "/spacx/keys/generate", {
      ...(unit === "hours" ? { durationHours: duration } : { durationDays: duration }),
      amount,
    }),
  getKeys: () => req("GET", "/spacx/keys"),
  useKey: (keyValue: string, deviceUid: string) =>
    req("POST", "/spacx/keys/use", { keyValue, deviceUid }),
  resetKey: (keyValue: string) =>
    req("POST", "/spacx/keys/reset", { keyValue }),
  blockKey: (keyId: number, action: "block" | "revoke" | "unblock") =>
    req("POST", "/spacx/keys/block", { keyId, action }),
  clearAll: () => req("DELETE", "/spacx/keys/clear"),
  getActivity: () => req("GET", "/spacx/activity"),
  getUsers: () => req("GET", "/spacx/users"),
  createUser: (username: string, key: string, role: string) =>
    req("POST", "/spacx/users", { username, key, role }),
  banUser: (id: number, ban: boolean) =>
    req("POST", `/spacx/users/${id}/ban`, { ban }),
  updateAvatar: (avatarUrl: string) =>
    req("PUT", "/spacx/users/avatar", { avatarUrl }),
};
