// ECON 321 shocks practice: receives submissions from the website and saves
// them in this Google Sheet, one row per submission, on the "Submissions" tab.

// The spreadsheet that collects submissions. Leave "" if this script was made
// from the sheet itself (Extensions -> Apps Script); otherwise paste the ID from
// the sheet's address: docs.google.com/spreadsheets/d/<ID>/edit
const SHEET_ID = "1mXJXseMopBMqgZskZCxktkWACduldsf8JAqGwylPkg4";
const TAB = "Submissions";
const HEADERS = ["Timestamp", "Name", "Comments & Feedback"];

function doPost(e) {
  let p;
  try { p = JSON.parse(e.postData.contents); } catch (err) { return json({ ok: false, error: "Bad request." }); }

  const name = String(p.name || "").trim().slice(0, 100);
  const comments = String(p.comments || "").trim().slice(0, 3000);
  if (!name) return json({ ok: false, error: "Please enter your name." });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return json({ ok: false, error: "The sheet is busy. Please try again in a few seconds." });
  try {
    sheet().appendRow([new Date(), safe(name), safe(comments)]);
    return json({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// Visiting the Web App URL in a browser shows this, which confirms the deployment works.
function doGet() {
  return json({ ok: true, message: "ECON 321 shocks practice is connected." });
}

function sheet() {
  const ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(TAB);
  if (!sh) {
    sh = ss.insertSheet(TAB);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  }
  return sh;
}

// Text starting with = + - @ would be read by Sheets as a formula; store it as text.
function safe(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the Apps Script editor (select "setup" -> Run) to create
// the tab ahead of time. Optional; it's also created on the first submission.
function setup() {
  sheet();
}
