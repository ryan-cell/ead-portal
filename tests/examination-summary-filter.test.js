const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

test("status filters match summary counts and combine with period and search", () => {
  const root = path.join(__dirname, "..");
  const source = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const filter = source.slice(source.indexOf("function getFilteredMonitoringRecords()"), source.indexOf("const recordActionIcons"));
  const render = source.slice(source.indexOf("function renderExaminationSummary()"), source.indexOf("function renderWeighbridgeSummary()"));
  const statuses = [...html.matchAll(/data-examination-status="([^"]*)"/g)].map((match) => match[1]);
  const buttons = statuses.map((status) => ({
    dataset: { examinationStatus: status },
    count: { textContent: "" },
    querySelector() { return this.count; },
    setAttribute(name, value) { this[name] = value; }
  }));
  const records = statuses.slice(1).map((status, index) => ({
    column0: "in", column32: ` ${status.toLowerCase()} `, permit: `permit-${index}`
  }));
  records.push({ column0: "out", column32: "COMPLETED", permit: "outside" });
  records.push({ column0: "in", column32: "UNLISTED", permit: "other" });
  const summary = { classList: { toggle() {} }, querySelectorAll: () => buttons };
  const context = vm.createContext({
    document: { querySelector: () => summary },
    currentView: "examinations",
    currentRecords: records,
    fabSheetRecords: records,
    views: { examinations: { columns: [["permit"]] }, weighbridge: { columns: [["permit"]] } },
    searchInput: { value: "" },
    examinationStatusFilter: "",
    weighbridgeTareOutFilter: "",
    currentMonitoringRange: () => "in",
    monitoringDateInRange: (date, range) => date === range,
    weighSlipNumber: () => ""
  });
  vm.runInContext(`${filter}\n${render}`, context);
  for (const button of buttons) {
    context.examinationStatusFilter = button.dataset.examinationStatus;
    context.renderExaminationSummary();
    assert.equal(context.getFilteredMonitoringRecords().length, Number(button.count.textContent));
    assert.equal(button["aria-pressed"], "true");
  }
  context.examinationStatusFilter = "COMPLETED";
  context.searchInput.value = "other";
  assert.equal(context.getFilteredMonitoringRecords().length, 0);
  context.currentView = "weighbridge";
  assert.equal(context.getFilteredMonitoringRecords().length, 1);
  context.searchInput.value = "";
  records[0].column13 = "0";
  context.weighbridgeTareOutFilter = "with";
  assert.equal(context.getFilteredMonitoringRecords().length, 1);
  context.weighbridgeTareOutFilter = "without";
  assert.equal(context.getFilteredMonitoringRecords().length, records.length - 2);
});
