function jsonOutput(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
function getResultsSheet_() {
  const props = PropertiesService.getScriptProperties();
  const spreadsheetId = props.getProperty("SPREADSHEET_ID");
  const ss = spreadsheetId ? SpreadsheetApp.openById(spreadsheetId) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("Set the SPREADSHEET_ID script property to the results spreadsheet ID.");
  const sheetName = props.getProperty("RESULTS_SHEET_NAME") || "Results";
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.getSheets()[0] || ss.insertSheet(sheetName);
    sheet.appendRow(["Timestamp", "Name", "Class", "Subject", "Score", "Total", "Percentage", "Status"]);
  }
  if (sheet.getLastRow() === 0) sheet.appendRow(["Timestamp", "Name", "Class", "Subject", "Score", "Total", "Percentage", "Status"]);
  return sheet;
}
function isAuthorized_(token) {
  const expected = PropertiesService.getScriptProperties().getProperty("API_TOKEN");
  return !!expected && !!token && token === expected;
}
function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (!isAuthorized_(data.token)) return jsonOutput({ ok: false, error: "Unauthorized" });
    if (data.action !== "submit") return jsonOutput({ ok: false, error: "Unsupported action" });
    getResultsSheet_().appendRow([
      data.submittedAt ? new Date(data.submittedAt) : new Date(),
      data.name || "", data.class || "", data.subject || "",
      Number(data.score) || 0, Number(data.total) || 0,
      Number(data.percentage) || 0, data.status || ""
    ]);
    return jsonOutput({ ok: true });
  } catch (error) { return jsonOutput({ ok: false, error: String(error) }); }
}
function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (!isAuthorized_(p.token)) return jsonOutput({ ok: false, error: "Unauthorized" });
    if (p.action !== "results") return jsonOutput({ ok: false, error: "Unsupported action" });
    const values = getResultsSheet_().getDataRange().getValues();
    const results = values.slice(1).filter(row => row.some(cell => cell !== "")).map(row => ({
      submittedAt: row[0] instanceof Date ? row[0].toISOString() : String(row[0] || ""),
      name: String(row[1] || ""), class: String(row[2] || ""),
      subject: String(row[3] || ""), score: Number(row[4]) || 0,
      total: Number(row[5]) || 0, percentage: Number(row[6]) || 0,
      status: String(row[7] || "")
    })).reverse();
    return jsonOutput({ ok: true, results });
  } catch (error) { return jsonOutput({ ok: false, error: String(error) }); }
}