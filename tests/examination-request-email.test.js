const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function backend({ failPdf = false, failEmail = false } = {}) {
  const saved = [];
  const emails = [];
  const pdfs = [];
  const sheet = {
    getLastRow: () => 1,
    getRange: () => ({
      getDisplayValue: () => "",
      setValue() {},
      setNumberFormat() {},
      setValues(rows) { saved.push(...rows); }
    })
  };
  const context = vm.createContext({
    Utilities: {
      formatDate: (_, __, format) => format === "yyyy-MM-dd" ? "2026-12-16" : "09:00:00",
      DigestAlgorithm: { SHA_256: "SHA_256" }, Charset: { UTF_8: "UTF_8" },
      computeDigest: () => [1], base64Encode: () => "digest", getUuid: () => "record-id",
      newBlob(html, contentType, name) {
        assert.equal(contentType, "text/html");
        return {
          getAs(type) {
            assert.equal(type, "application/pdf");
            if (failPdf) throw new Error("Conversion failed");
            const pdf = { html, name, type, setName(value) { this.name = value; return this; } };
            pdfs.push(pdf);
            return pdf;
          }
        };
      }
    },
    CacheService: { getScriptCache: () => ({ get: () => null, put() {} }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    SpreadsheetApp: { flush() {}, openById: () => ({}) },
    MailApp: { sendEmail(message) { if (failEmail) throw new Error("Mail failed"); emails.push(message); } },
    Logger: { log() {} }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "google-apps-script", "Code.gs"), "utf8"), context);
  context.getDataSheet_ = () => sheet;
  context.ensureRecordIdColumn_ = () => 38;
  context.nextExaminationControlNumber_ = () => "ERF-00042-26";
  context.ensureTab_ = () => ({ appendRow() {} });
  return { submit: (request) => context.submitPublicRequest_(request), saved, emails, pdfs };
}

function request() {
  const fields = Array(37).fill("");
  Object.assign(fields, {
    3: "A & B COMPANY", 4: "BROKER", 5: "<REP>", 6: "123", 7: "No",
    10: "No", 12: "MICP", 14: "2", 15: "1", 20: "3", 21: "FAB ANNEX",
    22: "13:30", 34: "09:00", 35: "2", 36: "2026-12-17"
  });
  return {
    clientEmail: "client@example.invalid", fields,
    permits: [
      { number: "AFAB01234526E", shipmentType: "IMPORT" },
      { number: "PBI-0123-26", shipmentType: "FARM-IN" }
    ]
  };
}

test("emails a printable PDF generated from the saved reference and request", () => {
  const service = backend();
  const result = service.submit(request());
  assert.equal(result.controlNumber, "ERF-00042-26");
  assert.equal(result.emailSent, true);
  assert.equal(result.requestVersion, 8);
  assert.equal(service.saved.length, 2);
  assert.equal(service.saved[0][2], result.controlNumber);
  assert.equal(service.emails.length, 1);
  assert.equal(service.emails[0].to, "client@example.invalid");
  assert.equal(service.emails[0].attachments[0], service.pdfs[0]);
  assert.equal(service.pdfs[0].name, "ERF-00042-26.pdf");
  const html = service.pdfs[0].html;
  for (const text of ["ERF-00042-26", "A &amp; B COMPANY", "&lt;REP&gt;", "AFAB01234526E", "PBI-0123-26", "2026-12-17", "Code 39 barcode"]) {
    assert.ok(html.includes(text), text);
  }
  assert.ok(!html.includes("<REP>"));
});

for (const failure of ["failPdf", "failEmail"]) {
  test(`reports ${failure} after saving without sending a success-shaped response`, () => {
    const service = backend({ [failure]: true });
    const result = service.submit(request());
    assert.equal(result.controlNumber, "ERF-00042-26");
    assert.equal(result.emailSent, false);
    assert.equal(service.saved.length, 2);
    assert.equal(service.emails.length, 0);
  });
}
