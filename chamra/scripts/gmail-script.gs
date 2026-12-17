// Hide-N-Stitch order emails.
// This runs inside the store's own Google account (script.google.com) and sends the
// emails the website asks for. Setup steps are in chamra/README.md.

var STORE_EMAIL = 'hideandstitch259@gmail.com';

// The website calls this when an order is confirmed.
function doPost(e) {
  var result;
  try {
    var mail = JSON.parse(e.postData.contents);
    MailApp.sendEmail({
      to: mail.to,
      subject: mail.subject,
      body: mail.text,
      htmlBody: mail.html,
      name: 'Hide-N-Stitch',
      replyTo: STORE_EMAIL
    });
    result = { ok: true };
  } catch (err) {
    result = { ok: false, error: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the editor: Google asks for permission, then emails you a test.
function testEmail() {
  MailApp.sendEmail(STORE_EMAIL, 'Hide-N-Stitch test email', 'It works. Your website can now send order emails.');
}
