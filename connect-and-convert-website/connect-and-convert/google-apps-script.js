// Google Apps Script: paste into Extensions > Apps Script in your lead Google Sheet.
// Set Script Property LEAD_WEBHOOK_SECRET to the same secret used in Vercel.
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const secret = PropertiesService.getScriptProperties().getProperty('LEAD_WEBHOOK_SECRET');
    if (!secret || body.secret !== secret) return json({ok:false, message:'Unauthorised'});
    const l = body.lead || {};
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Leads') || SpreadsheetApp.getActiveSpreadsheet().insertSheet('Leads');
    if (sheet.getLastRow() === 0) sheet.appendRow(['Submitted At','Name','Business / Institution','Phone','Email','Industry','Service','Requirement','Source']);
    sheet.appendRow([new Date(), safe(l.name), safe(l.business), safe(l.phone), safe(l.email), safe(l.industry), safe(l.service), safe(l.message), safe(l.source)]);
    return json({ok:true});
  } catch (err) {
    return json({ok:false, message:'Unable to save lead'});
  }
}
function safe(value) {
  const s = String(value || '').slice(0,1000);
  return /^[=+\-@]/.test(s) ? "'" + s : s; // reduce spreadsheet formula injection risk
}
function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}