/*
  Web app for the PineBrook enquiry sheet. Deploy as a web app and put its URL in
  GOOGLE_SHEETS_WEBHOOK_URL. api/inquire.ts posts one JSON body per submission.

  Sheet columns, in order:
    A  ID               row number, starting at 1
    B  Date             yyyy-MM-dd, IST
    C  Time (IST)       HH:mm:ss
    D  First Name
    E  Last Name
    F  Email
    G  Phone Extension
    H  Phone Number
    I  Company Name
    J  Location
    K  Kind             "inquiry" (contact form or modal) or "lead" (DPDPA checklist or guide request)
    L  Topic            page or button that opened the form, for example "industries" or "dpdpa-sector-checklist"
    M  Sector           DPDPA sector page the lead came from, empty otherwise

  Columns A to J are the original layout. K to M were added later, so an existing sheet keeps its
  data and the script adds the three headers to row 1 the first time it runs.
*/

var HEADERS = [
  "ID",
  "Date",
  "Time (IST)",
  "First Name",
  "Last Name",
  "Email",
  "Phone Extension",
  "Phone Number",
  "Company Name",
  "Location",
  "Kind",
  "Topic",
  "Sector"
];

// Stops a value such as =HYPERLINK(...) from running as a formula when the sheet is opened.
function safe(value) {
  var text = value == null ? "" : String(value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function ensureHeaders(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    return;
  }
  var current = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  for (var i = 0; i < HEADERS.length; i++) {
    if (!current[i]) {
      sheet.getRange(1, i + 1).setValue(HEADERS[i]);
    }
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var data = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    ensureHeaders(sheet);

    var nextId = sheet.getLastRow();
    var now = new Date();
    var dateString = Utilities.formatDate(now, "GMT+5:30", "yyyy-MM-dd");
    var timeString = Utilities.formatDate(now, "GMT+5:30", "HH:mm:ss");

    sheet.appendRow([
      nextId,
      dateString,
      timeString,
      safe(data.firstname),
      safe(data.lastname),
      safe(data.email),
      safe(data.phoneExtension),
      safe(data.phoneNumber),
      safe(data.companyName),
      safe(data.location),
      safe(data.kind || "inquiry"),
      safe(data.topic),
      safe(data.sector)
    ]);
    return ContentService.createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
