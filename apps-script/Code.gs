// Backend for wishlists.html. Paste this into a Google Sheet's Apps Script
// editor (Extensions > Apps Script) and deploy it as a web app. See README.md
// in this folder.
//
// Wishlists live in the sheet's first tab: column A = name, column B = list.
// Edit codes live in the script property CODES as {"Jean": "AB3K", ...}, so
// they never reach the browser.

const MAX_FAILS = 10;           // wrong codes allowed per name...
const LOCKOUT_SECONDS = 3600;   // ...per hour
const MAX_LENGTH = 5000;

function doGet() {
  return json({ ok: true, wishlists: readAll() });
}

// the page posts text/plain JSON (avoids a CORS preflight):
// { action: "check" | "save", name, code, wishlist }
function doPost(e) {
  let req;
  try {
    req = JSON.parse(e.postData.contents);
  } catch (err) {
    return json({ ok: false, error: "bad request" });
  }

  const name = String(req.name || "");
  const codes = JSON.parse(PropertiesService.getScriptProperties().getProperty("CODES") || "{}");
  if (!Object.prototype.hasOwnProperty.call(codes, name)) {
    return json({ ok: false, error: "unknown name" });
  }

  // 4 characters is guessable, so cap the wrong tries
  const cache = CacheService.getScriptCache();
  const failKey = "fails:" + name;
  const fails = Number(cache.get(failKey) || 0);
  if (fails >= MAX_FAILS) {
    return json({ ok: false, error: "too many wrong tries, try again in an hour" });
  }

  if (normalize(req.code) !== normalize(codes[name])) {
    cache.put(failKey, String(fails + 1), LOCKOUT_SECONDS);
    return json({ ok: false, error: "wrong code" });
  }

  if (req.action === "save") {
    write(name, String(req.wishlist || "").slice(0, MAX_LENGTH));
  }
  return json({ ok: true });
}

function normalize(code) {
  return String(code || "").toUpperCase().replace(/[\s-]/g, "");
}

function sheet() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
}

function readAll() {
  const lists = {};
  for (const [name, wishlist] of sheet().getDataRange().getValues()) {
    if (name) lists[name] = String(wishlist);
  }
  return lists;
}

function write(name, text) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const s = sheet();
    const names = s.getDataRange().getValues().map(row => row[0]);
    let row = names.indexOf(name) + 1;
    if (row === 0) {
      row = s.getLastRow() + 1;
      s.getRange(row, 1).setValue(name);
    }
    // plain-text format so a list starting with "=" isn't run as a formula
    s.getRange(row, 2).setNumberFormat("@").setValue(text);
  } finally {
    lock.releaseLock();
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
