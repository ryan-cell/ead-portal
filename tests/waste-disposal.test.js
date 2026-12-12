const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");

function backend() {
  class Sheet {
    constructor(id, rows = []) { this.id = id; this.rows = rows; }
    getSheetId() { return this.id; }
    getLastRow() { return this.rows.length; }
    getRange(row, column, height, width) {
      const sheet = this;
      return {
        getDisplayValues() {
          return Array.from({ length: height }, (_, i) =>
            Array.from({ length: width }, (_, j) => String(sheet.rows[row - 1 + i]?.[column - 1 + j] ?? "")));
        },
        setValues(values) {
          values.forEach((valuesRow, i) => {
            const target = sheet.rows[row - 1 + i] || (sheet.rows[row - 1 + i] = []);
            valuesRow.forEach((value, j) => { target[column - 1 + j] = value; });
          });
        },
        createTextFinder(value) {
          return { matchEntireCell() { return this; }, findNext() {
            const index = sheet.rows.findIndex((entry, i) => i >= row - 1 && i < row - 1 + height && entry[column - 1] === value);
            return index < 0 ? null : { getRow: () => index + 1 };
          } };
        }
      };
    }
  }
  const examination = new Sheet(740496544, [["", "", "", "Enterprise"], ["", "", "", "Example Enterprise"]]);
  const tabs = new Map();
  const properties = new Map();
  const cache = new Map();
  const spreadsheet = {
    getSheets: () => [examination],
    getSheetByName: (name) => tabs.get(name) || null,
    insertSheet: (name) => { const sheet = new Sheet(0); tabs.set(name, sheet); return sheet; }
  };
  const context = vm.createContext({
    SpreadsheetApp: { openById: () => spreadsheet, flush() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (key) => properties.get(key), setProperty: (key, value) => properties.set(key, value) }) },
    CacheService: { getScriptCache: () => ({ get: (key) => cache.get(key), put: (key, value) => cache.set(key, value) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: "sha256" }, Charset: { UTF_8: "utf8" },
      computeDigest: (_, value) => crypto.createHash("sha256").update(value).digest(),
      base64Encode: (value) => Buffer.from(value).toString("base64"),
      getUuid: () => crypto.randomUUID(),
      formatDate: (date, zone, pattern) => pattern === "yyyy" ? "2026" : "26"
    }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "google-apps-script", "Code.gs"), "utf8"), context);
  return {
    submit: (record) => context.submitWasteDisposal_({ record }),
    list: () => context.readWasteDisposal_().records,
    review: (id, revision, review) => context.saveWasteDisposalReview_({ recordId: id, expectedRevision: revision, review }, { name: "Staff" }),
    companies: () => context.wasteDisposalCompanies_()
  };
}

function application() {
  return {
    company: "Example Enterprise", enterpriseContact: "Contact", enterprisePhone: "123",
    email: "test@example.invalid", buyer: "Buyer", buyerContact: "Buyer contact", buyerPhone: "456",
    disposalDate: "2026-12-15", carrierCount: "1", plates: "TEST-1", officialName: "Official",
    hazardous: [{ description: "Material", quantity: "1 kg" }], nonHazardous: [], declarationAccepted: true
  };
}

function approval() {
  return {
    status: "Approved for disposal", approvedHazardous: true, approvedNonHazardous: false,
    endorsementOfficial: "External official", endorsementDate: "2026-12-11",
    denialReason: "", examinationFindings: "", examiner: ""
  };
}

test("validates submissions and assigns distinct references from examination companies", () => {
  const api = backend();
  assert.equal(api.companies()[0], "Example Enterprise");
  assert.throws(() => api.submit({ ...application(), company: "Unknown" }), /current examination/);
  assert.throws(() => api.submit({ ...application(), hazardous: [] }), /at least one material/);
  assert.throws(() => api.submit({ ...application(), disposalDate: "2026-02-30" }), /valid calendar date/);
  const first = api.submit(application());
  const second = api.submit(application());
  assert.equal(first.referenceNumber, "SWDF-0001-26");
  assert.equal(second.referenceNumber, "SWDF-0002-26");
  assert.equal(api.list()[0].status, "Pending endorsement");
});

test("records external decisions and rejects invalid categories and stale reviews", () => {
  const api = backend();
  const submitted = api.submit(application());
  assert.throws(() => api.review(submitted.recordId, 1, { ...approval(), approvedHazardous: false }), /at least one approved/);
  assert.throws(() => api.review(submitted.recordId, 1, { ...approval(), approvedNonHazardous: true }), /Only declared/);
  const saved = api.review(submitted.recordId, 1, approval());
  assert.equal(saved.revision, 2);
  assert.equal(api.list()[0].endorsementOfficial, "External official");
  assert.throws(() => api.review(submitted.recordId, 1, approval()), /changed in another session/);
});
