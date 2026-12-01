module.exports = (req, res) => {
  if (req.method !== "POST") { res.statusCode = 405; res.setHeader("Allow", "POST"); return res.end(); }
  res.statusCode = 200;
  res.setHeader("Set-Cookie", "fha_admin=; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=0");
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ ok: true }));
};