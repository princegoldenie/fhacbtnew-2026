module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "POST") {
    res.statusCode = 405; res.setHeader("Allow", "POST");
    return res.end(JSON.stringify({ error: "Method not allowed" }));
  }
  const input = req.body || {};
  const required = ["name", "class", "subject", "score", "total", "percentage", "status"];
  if (required.some((key) => input[key] === undefined || input[key] === null || String(input[key]).trim() === "")) {
    res.statusCode = 400; return res.end(JSON.stringify({ error: "Incomplete result data." }));
  }
  const url = process.env.GOOGLE_APPS_SCRIPT_URL;
  const token = process.env.GOOGLE_SHEETS_API_TOKEN;
  if (!url || !token) {
    res.statusCode = 503; return res.end(JSON.stringify({ error: "Google Sheets connection is not configured." }));
  }
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "submit", token,
        name: String(input.name).slice(0, 160),
        class: String(input.class).slice(0, 40),
        subject: String(input.subject).slice(0, 100),
        score: Number(input.score),
        total: Number(input.total),
        percentage: Number(input.percentage),
        status: String(input.status).slice(0, 40),
        submittedAt: new Date().toISOString()
      }),
      redirect: "follow"
    });
    const result = await response.json();
    if (!response.ok || result.ok === false) throw new Error("Apps Script rejected the submission");
    res.statusCode = 200;
    return res.end(JSON.stringify({ ok: true }));
  } catch (_) {
    res.statusCode = 502;
    return res.end(JSON.stringify({ error: "The result could not be saved to Google Sheets." }));
  }
};