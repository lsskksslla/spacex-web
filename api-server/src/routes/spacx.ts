import { Router } from "express";
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { pool } from "@workspace/db";

const router = Router();

// Add duration_hours column if it doesn't exist yet
pool.query(`ALTER TABLE spacx_keys ADD COLUMN IF NOT EXISTS duration_hours integer`).catch(() => {});

function generateKey(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 16; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function requireAuth(req: Request, res: Response, next: Function) {
  const sess = (req as any).session;
  if (!sess || !sess.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

function requireRole(roles: string[]) {
  return (req: Request, res: Response, next: Function) => {
    const sess = (req as any).session;
    if (!sess || !roles.includes(sess.role)) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    next();
  };
}

router.post("/spacx/login", async (req: Request, res: Response) => {
  const { username, key } = req.body;
  if (!username || !key) {
    res.status(400).json({ error: "Username and key required" });
    return;
  }
  try {
    const result = await pool.query(
      "SELECT * FROM spacx_users WHERE username = $1",
      [username]
    );
    if (result.rows.length === 0) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const user = result.rows[0];
    if (user.is_banned) {
      res.status(403).json({ error: "Account banned" });
      return;
    }
    const valid = await bcrypt.compare(key, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const sess = (req as any).session;
    sess.userId = user.id;
    sess.username = user.username;
    sess.role = user.role;
    res.json({
      id: user.id,
      username: user.username,
      role: user.role,
      avatar_url: user.avatar_url,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/spacx/logout", (req: Request, res: Response) => {
  (req as any).session.destroy(() => {
    res.json({ ok: true });
  });
});

router.get("/spacx/me", requireAuth, async (req: Request, res: Response) => {
  const sess = (req as any).session;
  try {
    const result = await pool.query(
      "SELECT id, username, role, avatar_url, is_banned FROM spacx_users WHERE id = $1",
      [sess.userId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    const user = result.rows[0];
    if (user.is_banned) {
      sess.destroy(() => {});
      res.status(403).json({ error: "Account banned" });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/spacx/keys/generate", requireAuth, async (req: Request, res: Response) => {
  const sess = (req as any).session;
  const { durationDays, durationHours, amount } = req.body;
  const count = Math.min(Math.max(1, parseInt(amount) || 1), 100);

  const isHours = durationHours != null && !durationDays;
  const hours = isHours ? Math.min(Math.max(1, parseInt(durationHours) || 1), 744) : null;
  const days = isHours ? null : Math.min(Math.max(1, parseInt(durationDays) || 1), 31);

  const expiresAt = new Date();
  if (isHours) {
    expiresAt.setTime(expiresAt.getTime() + (hours! * 60 * 60 * 1000));
  } else {
    expiresAt.setDate(expiresAt.getDate() + days!);
  }

  const label = isHours
    ? `${hours} hora${hours === 1 ? "" : "s"}`
    : `${days} día${days === 1 ? "" : "s"}`;

  const generatedKeys: string[] = [];

  try {
    for (let i = 0; i < count; i++) {
      let keyVal = generateKey();
      let attempts = 0;
      while (attempts < 10) {
        const exists = await pool.query(
          "SELECT id FROM spacx_keys WHERE key_value = $1",
          [keyVal]
        );
        if (exists.rows.length === 0) break;
        keyVal = generateKey();
        attempts++;
      }
      await pool.query(
        `INSERT INTO spacx_keys (key_value, duration_days, duration_hours, status, created_by, expires_at)
         VALUES ($1, $2, $3, 'active', $4, $5)`,
        [keyVal, days, hours, sess.userId, expiresAt]
      );
      await pool.query(
        `INSERT INTO spacx_activity (key_value, action, performed_by, note)
         VALUES ($1, 'created', $2, $3)`,
        [keyVal, sess.userId, `Generada con duración de ${label}`]
      );
      generatedKeys.push(keyVal);
    }
    res.json({ keys: generatedKeys });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/spacx/keys", requireAuth, async (req: Request, res: Response) => {
  const sess = (req as any).session;
  try {
    let query: string;
    let params: any[];
    if (sess.role === "leader" || sess.role === "admin") {
      query = `SELECT k.*, u.username as creator_name FROM spacx_keys k
               LEFT JOIN spacx_users u ON k.created_by = u.id
               ORDER BY k.created_at DESC`;
      params = [];
    } else {
      query = `SELECT k.*, u.username as creator_name FROM spacx_keys k
               LEFT JOIN spacx_users u ON k.created_by = u.id
               WHERE k.created_by = $1
               ORDER BY k.created_at DESC`;
      params = [sess.userId];
    }
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/spacx/keys/use", async (req: Request, res: Response) => {
  const { keyValue, deviceUid } = req.body;
  if (!keyValue || !deviceUid) {
    res.status(400).json({ error: "Key and device UID required" });
    return;
  }
  try {
    const result = await pool.query(
      "SELECT * FROM spacx_keys WHERE key_value = $1",
      [keyValue]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Key not found" });
      return;
    }
    const key = result.rows[0];
    if (key.status !== "active") {
      res.status(403).json({ error: `Key is ${key.status}` });
      return;
    }
    if (new Date(key.expires_at) < new Date()) {
      await pool.query(
        "UPDATE spacx_keys SET status = 'expired' WHERE id = $1",
        [key.id]
      );
      res.status(403).json({ error: "Key has expired" });
      return;
    }
    if (key.reset_expires_at && new Date(key.reset_expires_at) > new Date()) {
      res.status(403).json({ error: "Key is in reset cooldown period" });
      return;
    }
    if (key.device_uid && key.device_uid !== deviceUid) {
      res.status(403).json({ error: "Key already bound to another device" });
      return;
    }
    if (!key.device_uid) {
      await pool.query(
        "UPDATE spacx_keys SET device_uid = $1, activated_at = NOW() WHERE id = $2",
        [deviceUid, key.id]
      );
      await pool.query(
        `INSERT INTO spacx_activity (key_id, key_value, action, device_uid, note)
         VALUES ($1, $2, 'activated', $3, $4)`,
        [key.id, keyValue, deviceUid, "First activation"]
      );
    }
    res.json({ valid: true, message: "Key is valid" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/spacx/keys/reset", requireAuth, async (req: Request, res: Response) => {
  const sess = (req as any).session;
  const { keyValue } = req.body;
  if (!keyValue) {
    res.status(400).json({ error: "Key required" });
    return;
  }
  try {
    const result = await pool.query(
      "SELECT * FROM spacx_keys WHERE key_value = $1",
      [keyValue]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Key not found" });
      return;
    }
    const key = result.rows[0];
    if (sess.role !== "leader" && key.created_by !== sess.userId) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    const resetExpiresAt = new Date();
    resetExpiresAt.setHours(resetExpiresAt.getHours() + 3);
    await pool.query(
      `UPDATE spacx_keys SET device_uid = NULL, activated_at = NULL,
       reset_at = NOW(), reset_expires_at = $1 WHERE id = $2`,
      [resetExpiresAt, key.id]
    );
    await pool.query(
      `INSERT INTO spacx_activity (key_id, key_value, action, device_uid, performed_by, note)
       VALUES ($1, $2, 'reset', $3, $4, $5)`,
      [key.id, keyValue, key.device_uid, sess.userId, "Key reset — available in 3h"]
    );
    res.json({ ok: true, message: "Key reset. Available in 3 hours." });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/spacx/keys/block", requireAuth, requireRole(["leader", "admin"]), async (req: Request, res: Response) => {
  const sess = (req as any).session;
  const { keyId, action } = req.body;
  if (!keyId || !["block", "revoke", "unblock"].includes(action)) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  try {
    const statusMap: Record<string, string> = {
      block: "blocked",
      revoke: "revoked",
      unblock: "active",
    };
    const newStatus = statusMap[action];
    const result = await pool.query(
      "UPDATE spacx_keys SET status = $1 WHERE id = $2 RETURNING *",
      [newStatus, keyId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Key not found" });
      return;
    }
    const key = result.rows[0];
    await pool.query(
      `INSERT INTO spacx_activity (key_id, key_value, action, performed_by)
       VALUES ($1, $2, $3, $4)`,
      [key.id, key.key_value, action === "unblock" ? "unblocked" : action + "ed", sess.userId]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/spacx/keys/clear", requireAuth, requireRole(["leader"]), async (req: Request, res: Response) => {
  try {
    await pool.query("DELETE FROM spacx_activity");
    await pool.query("DELETE FROM spacx_keys");
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/spacx/activity", requireAuth, async (req: Request, res: Response) => {
  const sess = (req as any).session;
  try {
    let query: string;
    let params: any[];
    if (sess.role === "leader" || sess.role === "admin") {
      query = `SELECT a.*, u.username as performed_by_name
               FROM spacx_activity a
               LEFT JOIN spacx_users u ON a.performed_by = u.id
               ORDER BY a.created_at DESC LIMIT 200`;
      params = [];
    } else {
      query = `SELECT a.*, u.username as performed_by_name
               FROM spacx_activity a
               LEFT JOIN spacx_users u ON a.performed_by = u.id
               WHERE a.key_id IN (SELECT id FROM spacx_keys WHERE created_by = $1)
               ORDER BY a.created_at DESC LIMIT 200`;
      params = [sess.userId];
    }
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/spacx/users", requireAuth, requireRole(["leader", "admin"]), async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      "SELECT id, username, role, avatar_url, is_banned, created_at FROM spacx_users ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/spacx/users", requireAuth, requireRole(["leader"]), async (req: Request, res: Response) => {
  const sess = (req as any).session;
  const { username, key, role } = req.body;
  if (!username || !key || !role) {
    res.status(400).json({ error: "Username, key, and role required" });
    return;
  }
  if (!["user", "admin", "leader"].includes(role)) {
    res.status(400).json({ error: "Invalid role" });
    return;
  }
  try {
    const existing = await pool.query(
      "SELECT id FROM spacx_users WHERE username = $1",
      [username]
    );
    if (existing.rows.length > 0) {
      res.status(409).json({ error: "Username already exists" });
      return;
    }
    const hash = await bcrypt.hash(key, 10);
    const result = await pool.query(
      `INSERT INTO spacx_users (username, password_hash, role, created_by)
       VALUES ($1, $2, $3, $4) RETURNING id, username, role, avatar_url, is_banned, created_at`,
      [username, hash, role, sess.userId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/spacx/users/:id/ban", requireAuth, requireRole(["leader"]), async (req: Request, res: Response) => {
  const sess = (req as any).session;
  const targetId = parseInt(req.params.id);
  const { ban } = req.body;
  try {
    const target = await pool.query(
      "SELECT * FROM spacx_users WHERE id = $1",
      [targetId]
    );
    if (target.rows.length === 0) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    const targetUser = target.rows[0];
    if (targetUser.role === "leader" && targetUser.id !== sess.userId) {
      res.status(403).json({ error: "Cannot ban another leader" });
      return;
    }
    if (targetId === sess.userId) {
      res.status(400).json({ error: "Cannot ban yourself" });
      return;
    }
    await pool.query(
      "UPDATE spacx_users SET is_banned = $1 WHERE id = $2",
      [ban, targetId]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/spacx/users/avatar", requireAuth, async (req: Request, res: Response) => {
  const sess = (req as any).session;
  const { avatarUrl } = req.body;
  if (!avatarUrl) {
    res.status(400).json({ error: "Avatar URL required" });
    return;
  }
  try {
    await pool.query(
      "UPDATE spacx_users SET avatar_url = $1 WHERE id = $2",
      [avatarUrl, sess.userId]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
