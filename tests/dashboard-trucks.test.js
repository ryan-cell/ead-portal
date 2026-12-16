const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const context = vm.createContext({ window: {} });
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "examination-config.js"), "utf8"), context);
const form = context.window.EAD_EXAMINATION_FORM;
const dateValue = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value || "") ? value : null;
const all = () => true;
const row = (control, type, date, transport = {}) => ({
  column2: control, column8: type, column0: date, column32: "COMPLETED", ...transport
});

test("shipment truck counts include only the selected statuses before grouping", () => {
  const rows = [
    row("A", "IMPORT", "2026-01-01", { column14: "1", column20: "2", column32: " completed " }),
    row("A", "IMPORT", "2026-01-01", { column15: "1", column20: "99", column32: "CANCELLED" }),
    row("B", "IMPORT", "2026-01-01", { column15: "1", column20: "3", column32: "PARTIAL SHIPMENTS" }),
    row("C", "IMPORT", "2026-01-01", { column16: "1", column20: "4", column32: "PETRON SHIPMENTS" }),
    row("D", "IMPORT", "2026-01-01", { column17: "1", column20: "50", column32: "SUBMITTED" }),
    row("E", "IMPORT", "2026-01-01", { column17: "1", column20: "60", column32: "" }),
    row("F", "IMPORT", "2026-01-01", { column17: "1", column20: "70", column32: "COMPLETED WITH PENDING COMPLIANCE" })
  ];
  const result = form.truckBreakdown(rows, dateValue, all);
  assert.deepEqual(JSON.parse(JSON.stringify(result.breakdown[0].counts)), [2, 3, 4, null]);
  assert.equal(result.warnings.conflicting, 0);
});

test("counts each request once per category and applies the period to complete groups", () => {
  const rows = [
    row("A", "IMPORT", "2026-01-01", { column14: "1", column20: "2" }),
    row("a", "IMPORT", "2026-01-01", { column14: "1", column20: "2" }),
    row("A", "EXPORT", "2026-01-01", { column15: "1", column20: "3" }),
    row("B", "FARM-OUT", "2026-01-01", { column16: "1", column20: "4" }),
    row("C", "FARM-IN", "2026-01-01", { column17: "1", column20: "5" }),
    row("D", "INTRA ZONE SALE/TRANSFER", "2026-01-01", { column14: "1", column20: "6" }),
    row("G", "IMPORT", "2026-01-01", { column14: "3" }),
    row("H", "IMPORT", "2026-01-01", { column14: "2", column15: "1", column20: "3" }),
    row("E", "IMPORT", "2025-01-01", { column14: "1", column20: "20" }),
    row("F", "IMPORT", "2026-01-01", { column14: "1", column20: "1" }),
    row("F", "IMPORT", "2025-01-01", { column14: "1", column20: "1" })
  ];
  const result = form.truckBreakdown(rows, dateValue, (date) => date === "2026-01-01");
  assert.deepEqual(JSON.parse(JSON.stringify(result.breakdown.map((item) => item.counts))), [
    [7, 1, null, null], [null, 3, null, null], [null, null, 4, null],
    [null, null, null, 5], [6, null, null, null]
  ]);
  assert.equal(result.warnings.invalidDate, 1);
});

test("reports excluded and ambiguous transport without treating unavailable counts as zero", () => {
  const rows = [
    row("", "IMPORT", "2026-01-01", { column14: "1", column20: "2" }),
    row("A", "IMPORT", "", { column14: "1", column20: "2" }),
    row("B", "IMPORT", "2026-01-01", { column14: "1", column20: "2" }),
    row("B", "IMPORT", "2026-01-01", { column15: "1", column20: "2" }),
    row("C", "IMPORT", "2026-01-01", { column14: "1", column15: "1", column20: "3" }),
    row("D", "IMPORT", "2026-01-01", {}),
    row("E", "IMPORT", "2026-01-01", { column18: "1" }),
    row("F", "IMPORT", "2026-01-01", { column14: "bad", column20: "1" })
  ];
  const result = form.truckBreakdown(rows, dateValue, all);
  assert.deepEqual(JSON.parse(JSON.stringify(result.breakdown[0].counts)), [null, null, null, null]);
  assert.deepEqual(JSON.parse(JSON.stringify(result.warnings)), {
    missingControl: 1, invalidDate: 1, conflicting: 1, unknown: 3, vessels: 1
  });
});

test("calendar periods use complete weeks, months, half-years, and years", () => {
  const selected = Date.UTC(2024, 1, 29);
  const toDates = (period) => {
    const range = form.calendarPeriodRange(period, selected);
    return [range.start, range.end].map((value) => new Date(value).toISOString().slice(0, 10));
  };
  assert.deepEqual(toDates("day"), ["2024-02-29", "2024-02-29"]);
  assert.deepEqual(toDates("week"), ["2024-02-26", "2024-03-03"]);
  assert.deepEqual(toDates("month"), ["2024-02-01", "2024-02-29"]);
  assert.deepEqual(toDates("half"), ["2024-01-01", "2024-06-30"]);
  assert.deepEqual(toDates("year"), ["2024-01-01", "2024-12-31"]);
  const secondHalf = form.calendarPeriodRange("half", Date.UTC(2026, 11, 31));
  assert.equal(new Date(secondHalf.start).toISOString().slice(0, 10), "2026-07-01");
  assert.equal(new Date(secondHalf.end).toISOString().slice(0, 10), "2026-12-31");
  assert.equal(form.calendarPeriodRange("day", null).missingDate, true);
});

test("counts port requests and trucks once per direction and reports incomplete data", () => {
  const rows = [
    row("A", "IMPORT", "2026-01-01", { column12: " subic ", column14: "2", column15: "1", column20: "3" }),
    row("a", "IMPORT", "2026-01-01", { column12: "SUBIC", column14: "2", column15: "1", column20: "3" }),
    row("A", "EXPORT", "2026-01-01", { column12: "SUBIC", column14: "1", column20: "2" }),
    row("B", "IMPORT", "2026-01-01", { column12: "SUBIC" }),
    row("C", "IMPORT", "2026-01-01", { column12: "MICP", column18: "1" }),
    row("D", "IMPORT", "2026-01-01", { column12: "NAIA", column14: "1" }),
    row("D", "IMPORT", "2026-01-01", { column12: "MICP", column14: "1" }),
    row("E", "IMPORT", "2026-01-01", { column14: "1" }),
    row("", "EXPORT", "2026-01-01", { column12: "SUBIC", column14: "1" }),
    row("F", "IMPORT", "", { column12: "SUBIC", column14: "1" }),
    row("G", "FARM-IN", "2026-01-01", { column12: "SUBIC", column14: "1" }),
    row("H", "IMPORT", "2025-01-01", { column12: "SUBIC", column14: "1" })
  ];
  const result = form.portBreakdown(rows, dateValue, (date) => date === "2026-01-01");
  assert.deepEqual(JSON.parse(JSON.stringify(result.ports)), [
    { name: "MICP", requests: 1, trucks: 0 },
    { name: "SUBIC", requests: 3, trucks: 5 }
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(result.warnings)), {
    missingControl: 1, invalidDate: 0, missingPort: 1, conflictingPort: 1, unknownTrucks: 1
  });
  assert.equal(form.portBreakdown(rows, dateValue, all).warnings.invalidDate, 1);
});

test("port counts use only completed rows before grouping", () => {
  const rows = [
    row("A", "IMPORT", "2026-01-01", { column12: "SUBIC", column14: "1", column20: "2", column32: " completed " }),
    row("A", "IMPORT", "2026-01-01", { column12: "NAIA", column14: "1", column20: "99", column32: "PARTIAL SHIPMENTS" }),
    row("B", "EXPORT", "2026-01-01", { column12: "SUBIC", column15: "1", column20: "3" }),
    row("C", "IMPORT", "2026-01-01", { column12: "SUBIC", column14: "1", column20: "20", column32: "PETRON SHIPMENTS" }),
    row("D", "EXPORT", "2026-01-01", { column12: "SUBIC", column14: "1", column20: "30", column32: "" }),
    row("", "IMPORT", "2026-01-01", { column12: "SUBIC", column32: "CANCELLED" })
  ];
  const result = form.portBreakdown(rows, dateValue, all);
  assert.deepEqual(JSON.parse(JSON.stringify(result.ports)), [{ name: "SUBIC", requests: 2, trucks: 5 }]);
  assert.equal(result.warnings.conflictingPort, 0);
  assert.equal(result.warnings.missingControl, 0);
});
