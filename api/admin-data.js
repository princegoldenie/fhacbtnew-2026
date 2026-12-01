const crypto = require("crypto");

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

function validSession(req) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  const cookie = req.headers.cookie || "";
  const match = cookie.match(/(?:^|;\\s*)fha_admin=([^;]+)/);
  if (!secret || !match) return false;
  const parts = match[1].split(".");
  if (parts.length !== 2) return false;
  const expected = crypto.createHmac("sha256", secret).update(parts[0]).digest("base64url");
  const a = Buffer.from(parts[1]);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try { return JSON.parse(Buffer.from(parts[0], "base64url").toString()).exp > Date.now(); }
  catch (_) { return false; }
}

module.exports = async (req, res) => {
  if (req.method !== "GET") return send(res, 405, { error: "Method not allowed" });
  if (!validSession(req)) return send(res, 401, { error: "Please sign in again." });
  const url = process.env.GOOGLE_APPS_SCRIPT_URL;
  const token = process.env.GOOGLE_SHEETS_API_TOKEN;
  if (!url || !token) return send(res, 503, { error: "Google Sheets connection is not configured." });
  try {
    const target = new URL(url);
    target.searchParams.set("action", "results");
    target.searchParams.set("token", token);
    const response = await fetch(target.toString(), { redirect: "follow" });
    const payload = await response.json();
    if (!response.ok || payload.ok === false) return send(res, 502, { error: payload.error || "Could not retrieve results from Google Sheets." });
    return send(res, 200, payload);
  } catch (error) {
    return send(res, 502, { error: "Google Sheets could not be reached." });
  }
};