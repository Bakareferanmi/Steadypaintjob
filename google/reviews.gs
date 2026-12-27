// Columns: Date | Name | Rating | Review | Approved
function sheet() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

// The website reads only ticked reviews
function doGet() {
  var rows = sheet().getDataRange().getValues();
  var list = [];
  for (var i = rows.length - 1; i >= 0 && list.length < 12; i--) {
    if (rows[i][4] === true) {
      list.push({ id: i, name: String(rows[i][1]), rating: Number(rows[i][2]), message: String(rows[i][3]) });
    }
  }
  return reply(list);
}

// New reviews arrive unticked
function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  // stop text being treated as a spreadsheet formula
  var clean = function (v, max) {
    return String(v || '').trim().slice(0, max).replace(/^([=+\-@])/, "'$1");
  };
  var name = clean(d.name, 60);
  var message = clean(d.message, 600);
  var rating = Math.round(Number(d.rating));
  if (!name || !message || !(rating >= 1 && rating <= 5)) return reply({ ok: false });

  var s = sheet();
  s.appendRow([new Date(), name, rating, message, false]);
  s.getRange(s.getLastRow(), 5).insertCheckboxes();
  return reply({ ok: true });
}
