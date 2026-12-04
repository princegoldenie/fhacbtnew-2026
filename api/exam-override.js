const crypto = require("crypto");

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

module.exports = (req, res) => {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  const expected = process.env.EXAM_OVERRIDE_PASSWORD;
  const supplied = req.body && req.body.password;
  if (!expected) return send(res, 503, { error: "Staff resume password is not configured on the server." });
  if (typeof supplied !== "string") return send(res, 401, { error: "Incorrect staff password." });
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return send(res, 401, { error: "Incorrect staff password." });
  }
  return send(res, 200, { ok: true });
};
