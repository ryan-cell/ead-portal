const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");

function backend() {
  const rows = [];
  const files = [];
  const failures = { create: false, flush: false };
  const sheet = {
    getLastRow: () => rows.length,
    getRange(row) {
      return {
        setValues: (values) => { rows[row - 1] = values[0]; },
        getDisplayValues: () => [rows[row - 1]]
      };
    }
  };
  const context = vm.createContext({
    Utilities: {
      DigestAlgorithm: { SHA_256: "sha256" }, Charset: { UTF_8: "utf8" },
      computeDigest: (_, value) => crypto.createHash("sha256").update(value).digest(),
      base64Encode: (value) => Buffer.from(value).toString("base64"),
      base64Decode: (value) => [...Buffer.from(value, "base64")],
      getUuid: () => "record-1",
      formatDate: () => "2026-12-14",
      newBlob: (bytes, type, name) => ({ bytes, type, name })
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => "private-folder" }) },
    DriveApp: { getFolderById: () => ({ createFile: (blob) => {
      if (failures.create && files.length === 1) throw new Error("Drive failure");
      const file = { blob, id: `file-${files.length + 1}`, trashed: false };
      files.push(file);
      return { getId: () => file.id, setTrashed: (value) => { file.trashed = value; } };
    } }) },
    CacheService: { getScriptCache: () => ({ get: () => null, put() {} }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    SpreadsheetApp: { flush() { if (failures.flush) throw new Error("Flush failure"); } }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "google-apps-script", "Code.gs"), "utf8"), context);
  context.getScrapTraderSheet_ = () => sheet;
  context.nextScrapTraderApplicationNumber_ = () => "STC-0001-26";
  context.findScrapTraderRow_ = () => 2;
  return { context, files, failures };
}

function application() {
  const ids = ["applicationForm", "businessPermit", "birRegistration", "secretaryCertificate",
    "previousAccreditation", "denrEcc", "financialDocuments", "goodStanding",
    "denrNoViolation", "transporterRegistration", "tsdRegistration"];
  return {
    applicationType: "New", ownershipType: "Partnership", companyName: "Example",
    addressStreet: "Street", addressBarangay: "Village", addressCity: "City",
    addressProvince: "Province", addressZip: "1234", cellphone: "123",
    companyEmail: "test@example.invalid", materialsAndUses: "Use", signatoryName: "Name",
    signatoryFirstName: "First", signatureTypedName: "Name", signatoryDesignation: "Owner",
    idPresented: "ID", idNumber: "123", scrapMaterials: ["Aluminum"], hazardousWaste: false,
    tsdFacility: false, authorizationLetterAttached: false, declarationAccepted: true,
    requirements: ids.map((id) => ({ id, status: "Submitted" }))
  };
}

function uploads() {
  return ["applicationForm", "businessPermit", "birRegistration", "denrEcc", "financialDocuments", "goodStanding"]
    .map((requirementId) => ({ requirementId, type: "image/jpeg", data: Buffer.from([255, 216, 255, 1]).toString("base64") }));
}

test("requires every applicable general document and validates file contents", () => {
  const { context } = backend();
  const record = context.normalizeScrapTraderApplication_(application(), true);
  assert.throws(() => context.validateScrapTraderUploads_(uploads().slice(1), record), /every applicable general requirement/);
  assert.throws(() => context.validateScrapTraderUploads_([...uploads().slice(1), { ...uploads()[0], type: "application/pdf" }], record), /does not match/);
  assert.throws(() => context.validateScrapTraderUploads_(uploads(), { ...record, ownershipType: "Corporation" }), /every applicable general requirement/);
  assert.equal(context.validateScrapTraderUploads_(uploads(), record).length, 6);
});

test("stores documents with the application and preserves them on staff edits", () => {
  const { context, files } = backend();
  const saved = context.submitScrapTraderApplication_({ record: application(), uploads: uploads() });
  assert.equal(files.length, 6);
  assert.equal(saved.requirements.find((item) => item.id === "businessPermit").attachmentIds[0], "file-2");
  const edited = context.saveScrapTraderApplication_({ recordId: saved.recordId, expectedRevision: 1, record: saved });
  assert.equal(edited.requirements.find((item) => item.id === "businessPermit").attachmentIds[0], "file-2");
});

test("cleans up incomplete uploads but preserves files when the sheet write is uncertain", () => {
  const failedUpload = backend();
  failedUpload.failures.create = true;
  assert.throws(() => failedUpload.context.submitScrapTraderApplication_({ record: application(), uploads: uploads() }), /Drive failure/);
  assert.equal(failedUpload.files[0].trashed, true);

  const failedConfirmation = backend();
  failedConfirmation.failures.flush = true;
  assert.throws(() => failedConfirmation.context.submitScrapTraderApplication_({ record: application(), uploads: uploads() }), /may have been saved.*Contact EAD/);
  assert.ok(failedConfirmation.files.every((file) => !file.trashed));
});
