const crypto = require("crypto");

function send(res, status, body, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  Object.entries(extraHeaders).forEach(([k, v]) => res.setHeader(k, v));
  res.end(JSON.stringify(body));
}

function sign(payload, secret) {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  return data + "." + sig;
}

module.exports = (req, res) => {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" }, { Allow: "POST" });
  const { password } = req.body || {};
  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET) {
    return send(res, 503, { error: "Admin authentication is not configured on the server." });
  }
  if (typeof password !== "string" || password !== process.env.ADMIN_PASSWORD) {
    return send(res, 401, { error: "Incorrect password." });
  }
  const token = sign({ exp: Date.now() + 4 * 60 * 60 * 1000 }, process.env.ADMIN_SESSION_SECRET);
  return send(res, 200, { ok: true }, {
    "Set-Cookie": "fha_admin=" + token + "; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=14400"
  });
};