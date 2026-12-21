const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

test("examination form groups request and staff fields separately", () => {
  const root = path.join(__dirname, "..");
  const source = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const formBuilder = source.slice(source.indexOf("function buildExaminationForm()"),
    source.indexOf("function getLocalDateValue()"));
  const container = { innerHTML: "" };
  const context = vm.createContext({
    window: {},
    document: { querySelector: () => container },
    fabSheetHeaders: Array.from({ length: 34 }, (_, index) => `Field ${index}`),
    fabSheetRecords: [],
    getExaminationStatuses: () => [],
    getExaminationAttendees: () => [],
    escapeHtml: String
  });
  vm.runInContext(fs.readFileSync(path.join(root, "examination-config.js"), "utf8"), context);
  vm.runInContext(`${formBuilder}\nbuildExaminationForm();`, context);

  const staffStart = container.innerHTML.indexOf("<legend>Staff processing details</legend>");
  assert.ok(container.innerHTML.includes("<legend>Client request and filing details</legend>"));
  assert.ok(staffStart > 0);
  const client = container.innerHTML.slice(0, staffStart);
  const staff = container.innerHTML.slice(staffStart);
  for (const index of [...Array.from({ length: 14 }, (_, value) => value), 19, 20, 21, 22]) {
    assert.ok(client.includes(`name="column${index}"`), `client column${index}`);
    assert.ok(!staff.includes(`name="column${index}"`), `staff column${index}`);
  }
  assert.ok(client.includes('name="truckType"'));
  for (let index = 23; index <= 33; index += 1) {
    if ([27, 28, 32].includes(index)) {
      assert.ok(!staff.includes(`name="column${index}"`), `removed column${index}`);
    } else {
      assert.ok(staff.includes(`name="column${index}"`), `staff column${index}`);
    }
    assert.ok(!client.includes(`name="column${index}"`), `client column${index}`);
  }
  assert.ok(staff.indexOf('name="column29"') < staff.indexOf('name="column30"'));
  assert.ok(staff.indexOf('name="column30"') < staff.indexOf('name="column31"'));
  assert.match(staff, /name="column29" type="date"/);
});

test("saving preserves or explicitly replaces legacy tagged dates and hidden fields", async () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
  const submitHandler = source.slice(source.indexOf("async function handleExaminationFormSubmit("),
    source.indexOf("const accreditationModal ="));
  const record = Object.fromEntries(Array.from({ length: 34 }, (_, index) => [`column${index}`, ""]));
  Object.assign(record, {
    recordId: "record-1", column8: "IMPORT", column12: "MICP",
    column27: "08:45", column28: "09:15", column29: "CANCELLED", column30: "10:00", column32: "COMPLETED"
  });
  const controls = Object.fromEntries([1, 22, 24, 25, 30, 31].map((index) =>
    [`column${index}`, { value: "", dataset: { initialTime: "" } }]));
  controls.column29 = { value: "", dataset: { initialDate: "" } };
  controls.column30 = { value: "10:45", dataset: { initialTime: "10:00" } };
  const values = new Map([["truckType", "LCL"], ["column29", ""]]);
  let saved;
  const context = vm.createContext({
    window: { EAD_EXAMINATION_FORM: {
      staffTimeIndexes: [24, 25, 27, 28, 30, 31],
      truckTypes: ["LCL", "20 footer", "40 footer", "45 footer", "Vessel"],
      validateTimeField: () => true,
      formatTimeField() {},
      parseTime: (value) => value
    } },
    FormData: class {
      has(name) { return values.has(name); }
      get(name) { return values.get(name); }
    },
    examinationForm: {
      elements: { namedItem: (name) => controls[name] || null },
      querySelectorAll: () => []
    },
    editingExaminationRecordId: record.recordId,
    examinationInitialTruckType: "LCL",
    fabSheetHeaders: Array(34).fill(""),
    fabSheetRecords: [record],
    fabLastControlNumber: "ERF-00001-26",
    fabControlNumberIndex: 2,
    saveFabExaminationRecords: async (records) => { saved = records[0]; return true; },
    closeExaminationModal() {},
    refreshFabExaminationData() {},
    searchInput: { value: "" },
    currentPage: 1,
    showToast() {},
    isSheetsConnected: () => false
  });
  vm.runInContext(submitHandler, context);
  await context.handleExaminationFormSubmit({ preventDefault() {} });
  for (const index of [27, 28, 32]) {
    assert.equal(saved[`column${index}`], record[`column${index}`], `column${index}`);
  }
  assert.equal(saved.column30, "10:45");
  assert.equal(saved.column29, "CANCELLED");

  context.fabSheetRecords = [record];
  controls.column29.value = "2026-12-21";
  values.set("column29", "2026-12-21");
  await context.handleExaminationFormSubmit({ preventDefault() {} });
  assert.equal(saved.column29, "2026-12-21");

  context.fabSheetRecords = [record];
  controls.column29.value = "";
  values.set("column29", "");
  values.set("clearLegacyTaggedDate", "on");
  await context.handleExaminationFormSubmit({ preventDefault() {} });
  assert.equal(saved.column29, "");
});
