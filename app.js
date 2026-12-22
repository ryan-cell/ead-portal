const fabSheetHeaders = window.EAD_FAB_EXAMINATION.headers;
const sourceFabSheetRecords = window.EAD_FAB_EXAMINATION.rows.map((values, index) => {
  const record = {};
  values.forEach((value, index) => {
    record[`column${index}`] = value;
  });
  record.recordId = `sheet-${index}`;
  return record;
});
const fabStorageKey = "ead-fab-examination-records-v1";
let fabStorageError = "";
const fabControlNumberIndex = fabSheetHeaders.findIndex((header) => header.trim().toLowerCase() === "control no.");
let fabLastControlNumber = getLatestFabControlNumber(sourceFabSheetRecords);
let fabSheetRecords = loadFabExaminationRecords();

const examinerScheduleConfig = {
  storageKey: "ead-examiner-schedules-v1",
  employees: [
    "Louis Anthony Yarra",
    "Jonathan Gilbert Laylo",
    "Arben Cauilan",
    "Patrizia Beatrice Dela Rosa",
    "Reprym Lloyd Mendoza",
    "Joward Sayaboc",
    "Mark Anthony Khederian",
    "Rachelle Sacdalan",
    "Ryan John Mendoza",
    "Aldrei Carlos"
  ],
  shifts: [
    "08:00 AM - 05:00 PM (Day Shift)",
    "08:00 AM - 08:00 PM (Day Shift)",
    "02:00 PM - 11:00 PM (Mid Shift)",
    "08:00 PM - 08:00 AM (Night Shift)",
    "11:00 PM - 08:00 AM (Night Shift)"
  ],
  statuses: ["Scheduled", "On Leave", "Reliever"],
  areas: [
    "DEA - IMPEX",
    "DEA - LOCAL/TRANSFER",
    "PHASE 1",
    "PHASE 2/3/4",
    "FAB EXPANSION AREA"
  ]
};
let examinerScheduleStorageError = "";
let examinerSchedules = loadExaminerSchedules();
let publicExaminerSchedules = [];
let publicExaminerScheduleSource = "Browser preview · not shared";
let publicExaminerScheduleLoadId = 0;

const weighbridgeSheetHeaders = window.EAD_WEIGHBRIDGE.headers;
const sourceWeighbridgeRecords = window.EAD_WEIGHBRIDGE.rows.map((values, index) => {
  const record = {};
  values.forEach((value, index) => {
    record[`column${index}`] = value;
  });
  record.recordId = `sheet-${index}`;
  return record;
});
const weighbridgeStorageKey = "ead-weighbridge-records-v1";
const weighbridgeSequenceKey = "ead-weighbridge-sequences-v1";
let weighbridgeStorageError = "";
let weighbridgeSheetRecords = loadWeighbridgeRecords();
const weighbridgeAccreditationStorageKey = "ead-weighbridge-company-accreditation-v1";
let weighbridgeAccreditationStorageError = "";
let weighbridgeCompanyAccreditations = loadWeighbridgeCompanyAccreditations();
let manualPermitStorageError = "";
let manualPermitRecords = loadManualPermitRecords();
let scrapTraderStorageError = "";
let scrapTraderRecords = loadScrapTraderRecords();
let dashboardConnectedDataLoaded = false;

const views = {
  examinations: {
    title: "Examination Monitoring",
    eyebrow: "FAB EXAMINATION MONITORING",
    subtitle: "Exact values exported from Sheet1, columns A–AH.",
    columns: fabSheetHeaders.map((label, index) => [`column${index}`, label]),
    records: fabSheetRecords
  },
  weighbridge: {
    title: "Weighbridge Monitoring",
    eyebrow: "WEIGHBRIDGE MONITORING",
    subtitle: "Weighbridge records with combined slip control numbers.",
    columns: weighbridgeSheetHeaders.map((label, index) => [`column${index}`, label]).filter(([key]) => key !== "column3"),
    records: weighbridgeSheetRecords
  }
};

const authScreen = document.querySelector("#auth-screen");
const homeView = document.querySelector("#home-view");
const loginView = document.querySelector("#login-view");
const appScreen = document.querySelector("#app-screen");
const recordsView = document.querySelector("#records-view");
const usersView = document.querySelector("#users-view");
const manualPermitsView = document.querySelector("#manual-permits-view");
const scrapTraderView = document.querySelector("#scrap-trader-view");
const examinerScheduleView = document.querySelector("#examiner-schedule-view");
const statisticalReportView = document.querySelector("#statistical-report-view");
const overviewView = document.querySelector("#overview-view");
const recordsTable = document.querySelector("#records-table");
const searchInput = document.querySelector("#record-search");
const toast = document.querySelector("#toast");
const profileSignatureCanvas = document.querySelector("#profile-signature-canvas");
const profileSignatureContext = profileSignatureCanvas.getContext("2d");

let currentView = "overview";
let currentRecords = [];
let currentPage = 1;
let examinationStatusFilter = "";
let weighbridgeTareOutFilter = "";
const monitoringPeriods = { examinations: "all", weighbridge: "all" };
const monitoringMonths = { examinations: "", weighbridge: "" };
const pageSize = 50;
let toastTimer;
let users = [
  {
    name: "Demo Admin",
    username: "admin",
    email: "admin@ead.example",
    position: "Administrator",
    status: "Active",
    created: "Nov 11, 2026",
    password: "Admin123!"
  },
  ...[
    ["Francis Anthony B. Emata", "Division Manager A"],
    ["Menandro L. Salazar", "Enterprise Services Officer V"],
    ["Patrizia Beatrice R. Dela Rosa", "Document Examiner III"],
    ["Rachelle A. Sacdalan", "Document Examiner II"],
    ["Aldrei F. Carlos", "Document Examiner I"],
    ["Melissa N. Ramos", "Document Assistant"],
    ["Rocky R. Roldan", "Document Assistant"],
    ["Mark Ryan L. Bermejo", "Document Assistant"],
    ["Arben R. Cauilan", "Document Examiner III"],
    ["Joward E. Sayaboc", "Enterprise Services Officer III"],
    ["Mark Anthony A. Khederian", "Document Examiner II"],
    ["Louis Anthony R. Yarra", "Document Examiner III"],
    ["Ryan John G. Mendoza", "Document Examiner II"],
    ["Jonathan G. Laylo", "Document Examiner III"],
    ["Reprym Lloyd Mendoza", "Document Examiner III"]
  ].map(([name, position]) => ({
    name,
    email: "",
    position,
    status: "Pending setup",
    created: "—",
    password: ""
  }))
];
let currentUser = null;
let editingUser = null;
let profilePhotoDraft = "";
let profileSignatureHasContent = false;
let profileSignatureLoading = false;
let profileSignatureDrawing = false;
let profileSignatureGeneration = 0;
let documentSignatureGeneration = 0;
const documentSignatures = new Map();
const documentSignatureRevisions = new Map();
const documentSigningSnapshots = new Map();
let examinationPrintRecord = null;
let weighSlipPrintRecord = null;
let manualPermitPrintRecord = null;
let manualPermitPrintValues = null;
let manualPermitPrintType = "";
let manualPermitStaff = null;
let scannedExaminationRecords = [];
let examinationScanStream = null;
let examinationScanTimer = null;
let examinationScanActive = false;
const previewSessionKey = "ead-preview-session-v1";
const staffViewKey = "ead-staff-view";
const staffViews = ["overview", "examinations", "examiner-schedule", "manual-permits", "scrap-trader", "waste-disposal", "weighbridge", "statistical-report", "client-faq", "other", "users"];
let eadSessionToken = readSessionItem("ead-portal-session") || "";
let authGeneration = 0;
const examinationClearerPositions = ["Document Examiner I", "Document Examiner II", "Document Examiner III"];
const manualPermitReviewerPositions = ["Document Assistant", ...examinationClearerPositions];
const weighbridgeStaffPositions = {
  column18: ["Document Assistant", ...examinationClearerPositions],
  column19: ["Document Examiner II", "Document Examiner III", "Enterprise Services Officer III", "Enterprise Services Officer IV", "Enterprise Services Officer V"]
};

function isSheetsConnected() {
  return Boolean(String(window.EAD_SHEETS_API_URL || "").trim());
}

function readSessionItem(key) {
  try {
    return sessionStorage.getItem(key);
  } catch (error) {
    showToast(`Browser session storage is unavailable; sign-in cannot be restored after refresh: ${error.message}`);
    return null;
  }
}

function removeSessionItem(key) {
  try {
    sessionStorage.removeItem(key);
  } catch (error) {
    showToast(`Could not clear browser session data. Close this tab to finish signing out: ${error.message}`);
  }
}

function sendDatabaseRequest(action, values = {}) {
  return window.EADSheets.send(action, { ...values, token: eadSessionToken });
}

async function syncRecords(recordType, previousRecords, nextRecords) {
  const previousById = new Map(previousRecords.map((record) => [record.recordId, record]));
  const nextById = new Map(nextRecords.map((record) => [record.recordId, record]));
  const deletions = previousRecords
    .filter((record) => !nextById.has(record.recordId))
    .map(({ recordId }) => recordId);
  const changes = [];
  const newRecordChanges = [];
  const columnCount = recordType === "examination" ? fabSheetHeaders.length : weighbridgeSheetHeaders.length;
  for (const record of nextRecords) {
    const previous = previousById.get(record.recordId);
    const changed = !previous || Array.from({ length: columnCount }, (_, index) =>
      previous[`column${index}`] !== record[`column${index}`]
    ).some(Boolean) || (recordType === "weighbridge" && (previous.accreditation || "") !== (record.accreditation || ""));
    if (!changed) continue;
    const changeIndex = changes.length;
    changes.push({
      recordId: previous ? record.recordId : "",
      record
    });
    if (!previous) newRecordChanges.push({ record, changeIndex });
  }
  if (!changes.length && !deletions.length) return;
  const result = await sendDatabaseRequest("syncRecords", {
    recordType,
    changes,
    deletions
  });
  if (!Array.isArray(result.savedIds) || result.savedIds.length !== changes.length) {
    throw new Error("The database did not confirm every saved record.");
  }
  newRecordChanges.forEach(({ record, changeIndex }) => {
    record.recordId = result.savedIds[changeIndex];
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3600);
}

function loadFabExaminationRecords() {
  try {
    const savedChanges = window.localStorage.getItem(fabStorageKey);
    if (savedChanges === null) return sourceFabSheetRecords;
    const parsedChanges = JSON.parse(savedChanges);
    if (!parsedChanges || !Array.isArray(parsedChanges.overrides) || !Array.isArray(parsedChanges.deletedIds)) {
      throw new Error("Saved examination changes have an invalid format.");
    }

    if (parsedChanges.lastControlNumber !== undefined) {
      if (typeof parsedChanges.lastControlNumber !== "string" || !/^ERF-\d+-\d{2}$/i.test(parsedChanges.lastControlNumber)) {
        throw new Error("The saved examination control number has an invalid format.");
      }
      fabLastControlNumber = parsedChanges.lastControlNumber;
    }

    const sourceIds = new Set(sourceFabSheetRecords.map(({ recordId }) => recordId));
    const overrideIds = new Set();
    const overrides = parsedChanges.overrides;
    const deletedIds = parsedChanges.deletedIds;
    const validOverrides = overrides.every((record) =>
      record && typeof record.recordId === "string" && !overrideIds.has(record.recordId) &&
      fabSheetHeaders.every((_, index) => typeof record[`column${index}`] === "string") &&
      (sourceIds.has(record.recordId) || record.recordId.startsWith("local-")) &&
      overrideIds.add(record.recordId)
    );
    const validDeletedIds = deletedIds.every((recordId) => sourceIds.has(recordId));
    if (!validOverrides || !validDeletedIds || new Set(deletedIds).size !== deletedIds.length) {
      throw new Error("Saved examination changes have an invalid format.");
    }

    const overrideById = new Map(overrides.map((record) => [record.recordId, record]));
    const deletedIdSet = new Set(deletedIds);
    return [
      ...sourceFabSheetRecords
        .filter(({ recordId }) => !deletedIdSet.has(recordId))
        .map((record) => overrideById.get(record.recordId) ?? record),
      ...overrides.filter(({ recordId }) => !sourceIds.has(recordId))
    ];
  } catch (error) {
    fabStorageError = error instanceof Error ? error.message : "The saved examination changes could not be read.";
    return sourceFabSheetRecords;
  }
}

async function saveFabExaminationRecords(records, lastControlNumber = fabLastControlNumber) {
  if (isSheetsConnected()) {
    try {
      await syncRecords("examination", fabSheetRecords, records);
      return true;
    } catch (error) {
      showToast(`Could not save examination changes to Google Sheets: ${error.message}`);
      return false;
    }
  }
  try {
    const recordsById = new Map(records.map((record) => [record.recordId, record]));
    const overrides = records.filter((record) => {
      const sourceRecord = sourceFabSheetRecords.find(({ recordId }) => recordId === record.recordId);
      return !sourceRecord || fabSheetHeaders.some((_, index) => sourceRecord[`column${index}`] !== record[`column${index}`]);
    });
    const deletedIds = sourceFabSheetRecords
      .filter(({ recordId }) => !recordsById.has(recordId))
      .map(({ recordId }) => recordId);
    const changes = { overrides, deletedIds, lastControlNumber };
    window.localStorage.setItem(fabStorageKey, JSON.stringify(changes));
    return true;
  } catch (error) {
    showToast(`Could not save examination changes in this browser: ${error instanceof Error ? error.message : "Storage is unavailable."}`);
    return false;
  }
}

function loadWeighbridgeRecords() {
  try {
    return readLocalWeighbridgeRecords();
  } catch (error) {
    weighbridgeStorageError = error instanceof Error ? error.message : "The saved weighbridge records could not be read.";
    return sourceWeighbridgeRecords;
  }
}

function readLocalWeighbridgeRecords() {
  const savedRecords = window.localStorage.getItem(weighbridgeStorageKey);
  const records = savedRecords === null ? sourceWeighbridgeRecords : JSON.parse(savedRecords);
  if (!Array.isArray(records) || !records.every((record) =>
    record && typeof record.recordId === "string" &&
    weighbridgeSheetHeaders.every((_, index) => typeof record[`column${index}`] === "string") &&
    (record.accreditation === undefined || ["", "Unclassified", "Accredited", "Non-accredited"].includes(record.accreditation))
  )) throw new Error("Saved weighbridge records have an invalid format.");
  return records;
}

function weighSlipNumber(record) {
  const number = String(record.column2 || "").trim();
  const suffix = String(record.column3 || "").trim();
  return number && suffix && !number.toLowerCase().endsWith(`-${suffix.toLowerCase()}`)
    ? `${number}-${suffix}` : number || suffix;
}

function combinedWeighSlipNumber(record) {
  const number = String(record.column2 || "").trim();
  const suffix = String(record.column3 || "").trim();
  if (!suffix) return number;
  if (!/^\d{2}$/.test(suffix) || !/^WS-\d+(?:-\d{2})?$/i.test(number) ||
      (/^WS-\d+-\d{2}$/i.test(number) && !number.endsWith(`-${suffix}`))) {
    throw new Error(`Slip number "${number || "(empty)"}" and year "${suffix}" are invalid or conflicting; correct the source row before combining.`);
  }
  return weighSlipNumber(record);
}

function withWeighbridgeLocalLock(callback) {
  if (!navigator.locks) throw new Error("This browser cannot safely synchronize weighbridge records. Use a browser with Web Locks support.");
  return navigator.locks.request(weighbridgeStorageKey, callback);
}

function localWeighbridgeSequences() {
  const stored = window.localStorage.getItem(weighbridgeSequenceKey);
  const sequences = stored === null ? {} : JSON.parse(stored);
  if (!sequences || typeof sequences !== "object" || Array.isArray(sequences) ||
      Object.values(sequences).some((number) => !Number.isSafeInteger(number) || number < 0)) {
    throw new Error("Saved weigh slip sequences have an invalid format.");
  }
  return sequences;
}

function nextLocalWeighSlipNumber(records) {
  const year = window.EAD_EXAMINATION_FORM.filedDateTime().date.slice(0, 4);
  const pattern = new RegExp(`^WS-(\\d+)-${year.slice(-2)}$`, "i");
  const sequences = localWeighbridgeSequences();
  const highest = records.reduce((max, record) => {
    const match = pattern.exec(weighSlipNumber(record));
    if (!match) return max;
    const number = Number(match[1]);
    if (!Number.isSafeInteger(number)) throw new Error("An existing weigh slip number is too large.");
    return Math.max(max, number);
  }, sequences[year] || 0);
  if (highest >= Number.MAX_SAFE_INTEGER) throw new Error("The yearly weigh slip number sequence is exhausted.");
  sequences[year] = highest + 1;
  window.localStorage.setItem(weighbridgeSequenceKey, JSON.stringify(sequences));
  return `WS-${String(highest + 1).padStart(3, "0")}-${year.slice(-2)}`;
}

function rememberLocalWeighSlipNumbers(records) {
  const year = window.EAD_EXAMINATION_FORM.filedDateTime().date.slice(0, 4);
  const pattern = new RegExp(`^WS-(\\d+)-${year.slice(-2)}$`, "i");
  const sequences = localWeighbridgeSequences();
  let highest = sequences[year] || 0;
  records.forEach((record) => {
    const match = pattern.exec(weighSlipNumber(record));
    if (!match) return;
    const number = Number(match[1]);
    if (!Number.isSafeInteger(number)) throw new Error("An existing weigh slip number is too large.");
    highest = Math.max(highest, number);
  });
  if (highest > (sequences[year] || 0)) {
    sequences[year] = highest;
    window.localStorage.setItem(weighbridgeSequenceKey, JSON.stringify(sequences));
  }
}

async function saveWeighbridgeRecords(records) {
  if (isSheetsConnected()) {
    try {
      const newRecords = records.filter((record) => !weighbridgeSheetRecords.some((previous) => previous.recordId === record.recordId));
      if (newRecords.length) {
        if (newRecords.length !== 1 || records.length !== weighbridgeSheetRecords.length + 1) throw new Error("Invalid new weighbridge record update.");
        const result = await sendDatabaseRequest("createWeighbridgeRecord", { record: newRecords[0] });
        if (!result.recordId || !/^WS-\d+-\d{2}$/.test(result.controlNumber || "")) {
          throw new Error("The database did not confirm the assigned slip number. Refresh the records before retrying.");
        }
        newRecords[0].recordId = result.recordId;
        newRecords[0].column2 = result.controlNumber;
        newRecords[0].column3 = "";
      } else {
        await syncRecords("weighbridge", weighbridgeSheetRecords, records);
      }
      return records;
    } catch (error) {
      showToast(`Could not save weighbridge changes to Google Sheets: ${error.message}`);
      return null;
    }
  }
  try {
    return await withWeighbridgeLocalLock(() => {
      const latest = readLocalWeighbridgeRecords();
      const oldById = new Map(weighbridgeSheetRecords.map((record) => [record.recordId, record]));
      const nextById = new Map(records.map((record) => [record.recordId, record]));
      const deleted = weighbridgeSheetRecords.filter((record) => !nextById.has(record.recordId));
      const changed = records.filter((record) => JSON.stringify(oldById.get(record.recordId)) !== JSON.stringify(record));
      for (const previous of [...deleted, ...changed.map((record) => oldById.get(record.recordId)).filter(Boolean)]) {
        const current = latest.find((record) => record.recordId === previous.recordId);
        if (!current || JSON.stringify(current) !== JSON.stringify(previous)) {
          throw new Error("The weighbridge record changed in another tab. Reload and retry.");
        }
      }
      const additions = changed.filter((record) => !oldById.has(record.recordId));
      if (additions.length > 1) throw new Error("Only one new weighbridge record can be added at a time.");
      rememberLocalWeighSlipNumbers(deleted);
      if (additions.length) {
        additions[0].column2 = nextLocalWeighSlipNumber(latest);
        additions[0].column3 = "";
      }
      const deletedIds = new Set(deleted.map((record) => record.recordId));
      const changedById = new Map(changed.map((record) => [record.recordId, record]));
      const updated = [...additions, ...latest.filter((record) => !deletedIds.has(record.recordId))
        .map((record) => changedById.get(record.recordId) || record)];
      window.localStorage.setItem(weighbridgeStorageKey, JSON.stringify(updated));
      return updated;
    });
  } catch (error) {
    showToast(`Could not save weighbridge changes in this browser: ${error instanceof Error ? error.message : "Storage is unavailable."}`);
    return null;
  }
}

function loadWeighbridgeCompanyAccreditations() {
  try {
    const savedAccreditations = window.localStorage.getItem(weighbridgeAccreditationStorageKey);
    if (savedAccreditations === null) return {};
    const parsedAccreditations = JSON.parse(savedAccreditations);
    const isValid = parsedAccreditations && typeof parsedAccreditations === "object" &&
      !Array.isArray(parsedAccreditations) &&
      Object.entries(parsedAccreditations).every(([company, classification]) =>
        company.trim() !== "" && ["Accredited", "Non-accredited"].includes(classification)
      );
    if (!isValid) throw new Error("Saved company accreditation settings have an invalid format.");
    return parsedAccreditations;
  } catch (error) {
    weighbridgeAccreditationStorageError = error instanceof Error
      ? error.message
      : "Company accreditation settings could not be read.";
    return {};
  }
}

function loadManualPermitRecords() {
  try {
    const savedRecords = window.localStorage.getItem(window.EAD_MANUAL_PERMIT.storageKey);
    if (savedRecords === null) return [];
    const parsedRecords = JSON.parse(savedRecords);
    const valid = Array.isArray(parsedRecords) && parsedRecords.every((record) =>
      record && typeof record.recordId === "string" &&
      ["Pending Staff Review", "Returned", "Rejected", "Recommended", "Approved", "Issued", "Completed"].includes(record.status)
    );
    if (!valid) throw new Error("Saved manual permit records have an invalid format.");
    return parsedRecords;
  } catch (error) {
    manualPermitStorageError = error instanceof Error
      ? error.message
      : "Saved manual permit records could not be read.";
    return [];
  }
}

function loadScrapTraderRecords() {
  try {
    const savedRecords = window.localStorage.getItem(window.EAD_SCRAP_TRADER.storageKey);
    if (savedRecords === null) return [];
    const parsedRecords = JSON.parse(savedRecords);
    const valid = Array.isArray(parsedRecords) && parsedRecords.every((record) =>
      record && typeof record.recordId === "string" &&
      window.EAD_SCRAP_TRADER.applicationStatuses.includes(record.applicationStatus) &&
      Array.isArray(record.requirements) && Array.isArray(record.workflow)
    );
    if (!valid) throw new Error("Saved scrap trader applications have an invalid format.");
    return parsedRecords;
  } catch (error) {
    scrapTraderStorageError = error instanceof Error ? error.message : "Scrap trader applications could not be read.";
    return [];
  }
}

function loadExaminerSchedules() {
  try {
    const savedSchedules = window.localStorage.getItem(examinerScheduleConfig.storageKey);
    if (savedSchedules === null) return [];
    const parsedSchedules = JSON.parse(savedSchedules);
    const valid = Array.isArray(parsedSchedules) && parsedSchedules.every((record) =>
      record && typeof record.recordId === "string" &&
      examinerScheduleConfig.employees.includes(record.employeeName) &&
      /^\d{4}-\d{2}-\d{2}$/.test(record.shiftDate) &&
      examinerScheduleConfig.shifts.includes(record.shiftSchedule) &&
      examinerScheduleConfig.statuses.includes(record.dutyStatus) &&
      Array.isArray(record.assignedAreas) &&
      record.assignedAreas.length > 0 &&
      record.assignedAreas.every((area) => examinerScheduleConfig.areas.includes(area))
    );
    if (!valid) throw new Error("Saved examiner schedules have an invalid format.");
    return parsedSchedules;
  } catch (error) {
    examinerScheduleStorageError = error instanceof Error
      ? error.message
      : "Saved examiner schedules could not be read.";
    return [];
  }
}

async function saveWeighbridgeCompanyAccreditations(accreditations) {
  if (isSheetsConnected()) {
    try {
      await sendDatabaseRequest("saveAccreditations", { accreditations });
      return true;
    } catch (error) {
      showToast(`Could not save company accreditation settings to Google Sheets: ${error.message}`);
      return false;
    }
  }
  try {
    window.localStorage.setItem(weighbridgeAccreditationStorageKey, JSON.stringify(accreditations));
    return true;
  } catch (error) {
    showToast(`Could not save company accreditation settings: ${error instanceof Error ? error.message : "Storage is unavailable."}`);
    return false;
  }
}

function getWeighbridgeCompanies() {
  return [...new Set(weighbridgeSheetRecords.map((record) => record.column6.trim()).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right));
}

function refreshWeighbridgeData() {
  views.weighbridge.records = weighbridgeSheetRecords;
  currentRecords = weighbridgeSheetRecords;
  renderOverviewMetrics();
  renderDashboardCharts();
  renderActivity();
  renderWeighbridgeSummary();
  renderRecords();
}

function createWeighbridgeRecordId() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function refreshFabExaminationData() {
  views.examinations.records = fabSheetRecords;
  if (currentView === "examinations") currentRecords = fabSheetRecords;
  renderOverviewMetrics();
  renderDashboardCharts();
  renderActivity();
  renderRecords();
}

function createFabRecordId() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getLatestFabControlNumber(records) {
  for (let index = records.length - 1; index >= 0; index -= 1) {
    const controlNumber = records[index][`column${fabControlNumberIndex}`];
    if (/^ERF-\d+-\d{2}$/i.test(controlNumber)) return controlNumber;
  }
  return "";
}

function getNextFabControlNumber(records = fabSheetRecords) {
  const latestControlNumber = fabLastControlNumber || getLatestFabControlNumber(sourceFabSheetRecords);
  const latestMatch = latestControlNumber.match(/^ERF-(\d+)-(\d{2})$/i);
  const year = latestMatch?.[2] ?? String(new Date().getFullYear()).slice(-2);
  let latestSequence = latestMatch ? Number(latestMatch[1]) : 0;
  let sequenceWidth = latestMatch?.[1].length ?? 5;

  for (const record of [...sourceFabSheetRecords, ...records]) {
    const match = record[`column${fabControlNumberIndex}`].match(/^ERF-(\d+)-(\d{2})$/i);
    if (match && match[2] === year) {
      latestSequence = Math.max(latestSequence, Number(match[1]));
      sequenceWidth = Math.max(sequenceWidth, match[1].length);
    }
  }

  return `ERF-${String(latestSequence + 1).padStart(sequenceWidth, "0")}-${year}`;
}

function savePreviewSession() {
  if (isSheetsConnected() || !currentUser) return;
  const { name, username, email, position, status, created } = currentUser;
  try {
    if (status !== "Active") sessionStorage.removeItem(previewSessionKey);
    else sessionStorage.setItem(previewSessionKey, JSON.stringify({ name, username, email, position, status, created }));
  } catch (error) {
    showToast(`Could not keep the preview session after refresh: ${error.message}`);
  }
}

function restorePreviewSession() {
  const raw = readSessionItem(previewSessionKey);
  if (!raw) return false;
  let saved;
  try {
    saved = JSON.parse(raw);
  } catch (error) {
    throw new Error("The saved preview session is invalid. Sign in again.");
  }
  if (!saved || typeof saved !== "object" || Array.isArray(saved) ||
      ["name", "username", "email", "position", "status", "created"].some((key) => typeof saved[key] !== "string") ||
      !saved.name.trim() || !saved.username.trim() || !saved.position.trim() || saved.status !== "Active") {
    throw new Error("The saved preview session is invalid. Sign in again.");
  }
  const { name, username, email, position, status, created } = saved;
  const identity = { name, username, email, position, status, created };
  let account = users.find((user) => user.username?.toLowerCase() === saved.username.toLowerCase());
  if (!account) {
    account = { ...identity, password: "" };
    users.unshift(account);
  } else {
    Object.assign(account, identity);
  }
  currentUser = account;
  return true;
}

function restoredStaffView() {
  const view = readSessionItem(staffViewKey);
  return staffViews.includes(view) && (view !== "users" || currentUser.position.toLowerCase() === "administrator")
    ? view : "overview";
}

function enterPreview(view = "overview") {
  if (!currentUser) return;
  authScreen.classList.add("is-hidden");
  appScreen.classList.remove("is-hidden");
  document.querySelector("#preview-label").textContent = isSheetsConnected() ? "Google Sheets connected" : "Local preview";
  renderCurrentUser();
  document.querySelectorAll(".admin-only").forEach((item) => item.classList.toggle("is-hidden", currentUser.position.toLowerCase() !== "administrator"));
  renderActivity();
  setView(view);
}

function renderCurrentUser() {
  if (!currentUser) return;
  document.querySelector("#user-name").textContent = currentUser.name;
  document.querySelector("#user-position").textContent = currentUser.position;
  const initials = currentUser.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
  [document.querySelector("#user-avatar"), document.querySelector("#profile-menu-avatar"),
    document.querySelector("#account-avatar")].forEach((avatar) => {
    if (!avatar) return;
    avatar.textContent = initials;
    avatar.style.backgroundImage = currentUser.photo ? `url("${currentUser.photo}")` : "";
    avatar.classList.toggle("has-profile-image", Boolean(currentUser.photo));
  });
  document.querySelector("#profile-menu-name").textContent = currentUser.name;
  document.querySelector("#profile-menu-position").textContent = currentUser.position;
  document.querySelector("#profile-menu-toggle").setAttribute("aria-label", `Account menu for ${currentUser.name}`);
  document.querySelector("#scan-examination-request").classList.toggle("is-hidden", !canScanExaminationRequests());
}

function renderProfilePhotoPreview(photo) {
  const image = document.querySelector("#profile-photo-preview");
  const placeholder = document.querySelector("#profile-photo-placeholder");
  image.classList.toggle("is-hidden", !photo);
  placeholder.classList.toggle("is-hidden", Boolean(photo));
  if (photo) image.src = photo;
  else image.removeAttribute("src");
}

function clearProfileSignatureCanvas() {
  profileSignatureGeneration += 1;
  profileSignatureContext.clearRect(0, 0, profileSignatureCanvas.width, profileSignatureCanvas.height);
  profileSignatureHasContent = false;
  profileSignatureLoading = false;
  profileSignatureDrawing = false;
  document.querySelector("#profile-signature-input").value = "";
}

function loadProfileSignatureCanvas(signature) {
  clearProfileSignatureCanvas();
  if (!signature) return;
  profileSignatureLoading = true;
  const generation = profileSignatureGeneration;
  const image = new Image();
  image.onload = () => {
    if (generation !== profileSignatureGeneration) return;
    profileSignatureContext.drawImage(image, 0, 0, profileSignatureCanvas.width, profileSignatureCanvas.height);
    profileSignatureHasContent = true;
    profileSignatureLoading = false;
  };
  image.onerror = () => {
    if (generation !== profileSignatureGeneration) return;
    profileSignatureLoading = false;
    showToast("Could not load the saved profile signature.");
  };
  image.src = signature;
}

function profileSignatureDataUrl() {
  return profileSignatureHasContent ? profileSignatureCanvas.toDataURL("image/png") : "";
}

function removeProfileSignatureBackground(imageData) {
  const { data, width, height } = imageData;
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;
      const lightestBackground = Math.min(data[offset], data[offset + 1], data[offset + 2]);
      const opacity = Math.max(0, Math.min(1, (245 - lightestBackground) / 55));
      const alpha = Math.round(data[offset + 3] * opacity / 17) * 17;
      data[offset] = 23;
      data[offset + 1] = 36;
      data[offset + 2] = 59;
      data[offset + 3] = alpha;
      if (alpha) {
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x);
        bottom = Math.max(bottom, y);
      }
    }
  }
  return right < left ? null : { left, top, width: right - left + 1, height: bottom - top + 1 };
}

async function prepareProfileSignature(file) {
  if (!["image/jpeg", "image/png"].includes(file.type) || file.size > 10 * 1024 * 1024) {
    throw new Error("Choose a JPEG or PNG signature no larger than 10 MB.");
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = objectUrl;
    await image.decode();
    const source = document.createElement("canvas");
    const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
    source.width = Math.max(1, Math.round(image.naturalWidth * scale));
    source.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = source.getContext("2d");
    context.drawImage(image, 0, 0, source.width, source.height);
    const pixels = context.getImageData(0, 0, source.width, source.height);
    const bounds = removeProfileSignatureBackground(pixels);
    if (!bounds) throw new Error("No signature was found. Use dark ink on a plain, light background.");
    context.putImageData(pixels, 0, 0);

    const result = document.createElement("canvas");
    result.width = profileSignatureCanvas.width;
    result.height = profileSignatureCanvas.height;
    const fit = Math.min((result.width - 20) / bounds.width, (result.height - 20) / bounds.height);
    const width = bounds.width * fit;
    const height = bounds.height * fit;
    const resultContext = result.getContext("2d");
    resultContext.drawImage(source, bounds.left, bounds.top, bounds.width, bounds.height,
      (result.width - width) / 2, (result.height - height) / 2, width, height);
    const resultPixels = resultContext.getImageData(0, 0, result.width, result.height);
    for (let offset = 0; offset < resultPixels.data.length; offset += 4) {
      resultPixels.data[offset] = 23;
      resultPixels.data[offset + 1] = 36;
      resultPixels.data[offset + 2] = 59;
      resultPixels.data[offset + 3] = Math.round(resultPixels.data[offset + 3] / 17) * 17;
    }
    resultContext.putImageData(resultPixels, 0, 0);
    if (result.toDataURL("image/png").slice("data:image/png;base64,".length).length > 40000) {
      throw new Error("The processed signature is too detailed to save. Try a cleaner, closely cropped image.");
    }
    return result;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function prepareProfilePhoto(file) {
  if (!["image/jpeg", "image/png"].includes(file.type) || file.size > 10 * 1024 * 1024) {
    throw new Error("Choose a JPEG or PNG profile photo no larger than 10 MB.");
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = objectUrl;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    if (dataUrl.length > 40000) throw new Error("This photo could not be reduced to the profile size limit.");
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function canScanExaminationRequests() {
  const position = String(currentUser?.position || "").trim().toLowerCase();
  return position === "administrator" || examinationClearerPositions.some((eligible) => eligible.toLowerCase() === position);
}

function closeProfileMenu() {
  document.querySelector("#profile-menu").classList.add("is-hidden");
  document.querySelector("#profile-menu-toggle").setAttribute("aria-expanded", "false");
}

function openAccountModal() {
  if (!currentUser) return;
  document.querySelector("#account-name").textContent = currentUser.name;
  document.querySelector("#account-email").textContent = currentUser.email;
  document.querySelector("#account-username").textContent = currentUser.username || "—";
  document.querySelector("#account-position").textContent = currentUser.position;
  document.querySelector("#account-status").textContent = currentUser.status;
  document.querySelector("#account-profile-name").textContent = currentUser.name;
  document.querySelector("#account-profile-position").textContent = currentUser.position;
  document.querySelector("#account-avatar").textContent = currentUser.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
  document.querySelector("#account-avatar").style.backgroundImage = currentUser.photo ? `url("${currentUser.photo}")` : "";
  document.querySelector("#account-avatar").classList.toggle("has-profile-image", Boolean(currentUser.photo));
  const statusBadge = document.querySelector("#account-status-badge");
  statusBadge.textContent = currentUser.status;
  statusBadge.classList.toggle("is-inactive", currentUser.status.toLowerCase() !== "active");
  document.querySelector("#account-modal").classList.remove("is-hidden");
}

function closeAccountModal() {
  document.querySelector("#account-modal").classList.add("is-hidden");
}

function openSignOutModal() {
  document.querySelector("#sign-out-modal").classList.remove("is-hidden");
  document.querySelector("#confirm-sign-out").focus();
}

function closeSignOutModal() {
  document.querySelector("#sign-out-modal").classList.add("is-hidden");
}

function openProfileEditModal() {
  if (!currentUser) return;
  const form = document.querySelector("#profile-edit-form");
  form.elements.namedItem("name").value = currentUser.name;
  form.elements.namedItem("email").value = currentUser.email;
  form.elements.namedItem("position").value = currentUser.position;
  profilePhotoDraft = currentUser.photo || "";
  document.querySelector("#profile-photo-input").value = "";
  renderProfilePhotoPreview(profilePhotoDraft);
  loadProfileSignatureCanvas(currentUser.signature || "");
  closeAccountModal();
  document.querySelector("#profile-edit-modal").classList.remove("is-hidden");
}

function closeProfileEditModal() {
  document.querySelector("#profile-edit-modal").classList.add("is-hidden");
  document.querySelector("#profile-edit-form").reset();
  profilePhotoDraft = "";
  clearProfileSignatureCanvas();
}

function closePasswordModal() {
  document.querySelector("#password-modal").classList.add("is-hidden");
  document.querySelector("#password-form").reset();
}

function clearDocumentSignatureCache() {
  documentSignatureGeneration += 1;
  documentSignatures.clear();
  documentSignatureRevisions.clear();
  documentSigningSnapshots.clear();
}

function documentSignatureKey(documentType, recordId) {
  return `${documentType}:${recordId}`;
}

function documentSignatureMarkup(signature, className = "") {
  if (!signature?.signatureData || !/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(signature.signatureData)) return "";
  const signedAt = new Date(signature.signedAt);
  const timestamp = Number.isNaN(signedAt.getTime())
    ? signature.signedAt
    : signedAt.toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
  return `<span class="document-signature-mark ${className}">
    <img src="${escapeHtml(signature.signatureData)}" alt="Signature of ${escapeHtml(signature.signerName)}">
    <span>Signed by ${escapeHtml(signature.signerName)}</span>
    <span>${escapeHtml(timestamp)}</span>
  </span>`;
}

async function loadDocumentSignature(documentType, recordId) {
  if (!isSheetsConnected()) return null;
  const key = documentSignatureKey(documentType, recordId);
  if (documentSignatures.has(key) && documentSigningSnapshots.has(key)) return documentSignatures.get(key);
  const result = await sendDatabaseRequest("getDocumentSignature", { documentType, recordId });
  if (!result || typeof result.revisionHash !== "string" || !result.record) {
    throw new Error("The database returned an invalid signing record.");
  }
  documentSignatures.set(key, result.signature || null);
  documentSignatureRevisions.set(key, result.revisionHash);
  documentSigningSnapshots.set(key, result.record);
  return result.signature || null;
}

async function signDocumentRecord(documentType, recordId, record, reference) {
  if (!isSheetsConnected()) {
    throw new Error("Connect the Google Sheets backend to create authenticated signing audit records.");
  }
  if (!currentUser?.signature) throw new Error("Save a profile signature before signing documents.");
  const key = documentSignatureKey(documentType, recordId);
  if (!documentSignatureRevisions.has(key)) await loadDocumentSignature(documentType, recordId);
  const snapshot = documentSigningSnapshots.get(key);
  if (!snapshot || JSON.stringify(snapshot) !== JSON.stringify(record)) {
    throw new Error("This record changed since it was loaded. Refresh and review it again.");
  }
  if (documentSignatures.get(key)) throw new Error("This saved record revision already has a signature.");
  const confirmed = window.confirm(
    `Apply your saved signature to ${reference || "this record"}?\n\n` +
    "The portal will record your account, the record revision, and the signing time. " +
    "This does not change the record status and is not a certified or tamper-proof digital signature."
  );
  if (!confirmed) return null;
  const result = await sendDatabaseRequest("signDocument", {
    documentType,
    recordId,
    expectedRevisionHash: documentSignatureRevisions.get(key)
  });
  if (!result?.signature?.signatureData || result.signature.revisionHash !== documentSignatureRevisions.get(key)) {
    throw new Error("The database did not confirm the signature for this record revision.");
  }
  documentSignatures.set(key, result.signature);
  return result.signature;
}

async function prepareSigningButton(documentType, recordId, record, button, note, renderSignature) {
  const generation = ++documentSignatureGeneration;
  button.disabled = true;
  if (!recordId || !record) {
    note.textContent = "Save this record before applying a staff signature.";
    return null;
  }
  if (!isSheetsConnected()) {
    note.textContent = "Connect the backend to record authenticated signatures; preview signing is disabled.";
    return null;
  }
  try {
    const key = documentSignatureKey(documentType, recordId);
    if (documentSigningSnapshots.has(key) &&
        JSON.stringify(documentSigningSnapshots.get(key)) !== JSON.stringify(record)) {
      documentSignatures.delete(key);
      documentSignatureRevisions.delete(key);
      documentSigningSnapshots.delete(key);
    }
    const signature = await loadDocumentSignature(documentType, recordId);
    if (generation !== documentSignatureGeneration) return;
    if (JSON.stringify(documentSigningSnapshots.get(key)) !== JSON.stringify(record)) {
      note.textContent = "This record has changed in the connected workbook. Refresh it before signing.";
      return null;
    }
    renderSignature(signature);
    if (signature) {
      note.textContent = `Signed by ${signature.signerName} at ${new Date(signature.signedAt).toLocaleString("en-PH")}. This record revision is already signed.`;
      return signature;
    }
    if (!currentUser?.signature) {
      note.textContent = "Save a signature in your profile before signing this record.";
      return null;
    }
    if (documentType === "manual-permit" &&
        currentUser.position.toLowerCase() === "document examiner i" &&
        ["PBO", "EXGP"].includes(record?.permitType)) {
      note.textContent = "Document Examiner I accounts cannot sign PBO or EXGP permits.";
      return null;
    }
    note.textContent = "No signature is recorded for this saved revision. Applying one records the signer and time without changing status.";
    button.disabled = false;
    return null;
  } catch (error) {
    if (generation !== documentSignatureGeneration) return;
    note.textContent = `Could not load signature history: ${error.message}`;
    showToast(`Could not load signature history: ${error.message}`);
    return null;
  }
}

async function handleDocumentSignButton(documentType, recordId, record, reference, button, note, renderSignature) {
  const printButton = document.querySelector(documentType === "examination-request"
    ? "#print-request-button"
    : "#weigh-slip-print-button");
  const wasPrintDisabled = printButton.disabled;
  button.disabled = true;
  printButton.disabled = true;
  try {
    const signature = await signDocumentRecord(documentType, recordId, record, reference);
    if (!signature) {
      button.disabled = false;
      printButton.disabled = wasPrintDisabled;
      return;
    }
    renderSignature(signature);
    note.textContent = `Signature audit recorded for ${signature.signerName} at ${new Date(signature.signedAt).toLocaleString("en-PH")}.`;
    button.textContent = "Signature recorded";
    printButton.disabled = false;
    showToast("Signature recorded for this saved record revision.");
  } catch (error) {
    showToast(`Could not sign this record: ${error.message}`);
    button.disabled = false;
    printButton.disabled = wasPrintDisabled;
  }
}

function showHome() {
  loginView.classList.add("is-hidden");
  homeView.classList.remove("is-hidden");
  document.querySelector("#login-form").reset();
}

function showSignIn() {
  if (window.location.hash === "#public-request-title") {
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}`);
  }
  homeView.classList.add("is-hidden");
  loginView.classList.remove("is-hidden");
  document.querySelector("#login-username").focus();
}

function exitPreview() {
  if (window.EADMonthlyStatReport?.hasUnsavedChanges() &&
      !window.confirm("Discard the unsaved monthly report and sign out?")) return;
  closeSignOutModal();
  if (window.EADMonthlyStatReport) window.EADMonthlyStatReport.reset();
  if (window.EADFaqAdmin) window.EADFaqAdmin.reset();
  if (window.EADWasteMonitoring) window.EADWasteMonitoring.reset();
  authGeneration += 1;
  clearDocumentSignatureCache();
  const token = eadSessionToken;
  eadSessionToken = "";
  removeSessionItem("ead-portal-session");
  removeSessionItem(previewSessionKey);
  removeSessionItem(staffViewKey);
  if (isSheetsConnected() && token) {
    try {
      window.EADSheets.send("logout", { token })
        .catch((error) => showToast(`Could not end the server session: ${error.message}`));
    } catch (error) {
      showToast(`Could not end the server session: ${error.message}`);
    }
  }
  currentUser = null;
  dashboardConnectedDataLoaded = false;
  document.querySelector("#session-restore").classList.add("is-hidden");
  appScreen.classList.add("is-hidden");
  authScreen.classList.remove("is-hidden");
  document.querySelector("#sidebar").classList.remove("is-open");
  showHome();
}

function setView(view) {
  if (view === "users" && currentUser?.position.toLowerCase() !== "administrator") {
    showToast("Only an administrator can manage user accounts.");
    return;
  }
  const previousView = currentView;
  currentView = view;
  if (currentUser) {
    try {
      sessionStorage.setItem(staffViewKey, view);
    } catch (error) {
      showToast(`Could not save browser session data; refresh may not restore sign-in or the staff view: ${error.message}`);
    }
  }
  document.querySelectorAll(".nav-item[data-view]").forEach((item) => {
    item.classList.toggle("is-active", item.dataset.view === view);
  });
  const viewTitles = { overview: "Dashboard", examinations: views.examinations.title, "examiner-schedule": "Examiner Area Assignment", "manual-permits": "Manual Permit Monitoring", "scrap-trader": "Scrap Trader Accreditation", "waste-disposal": "Scrap and Waste Disposal", weighbridge: views.weighbridge.title, "statistical-report": "Statistical Report", "client-faq": "Client FAQ", other: "Other records", users: "User accounts" };
  document.querySelector("#breadcrumb-current").textContent = viewTitles[view];
  overviewView.classList.toggle("is-hidden", view !== "overview");
  recordsView.classList.toggle("is-hidden", view === "overview" || view === "users" || view === "manual-permits" || view === "scrap-trader" || view === "waste-disposal" || view === "examiner-schedule" || view === "statistical-report" || view === "client-faq");
  usersView.classList.toggle("is-hidden", view !== "users");
  manualPermitsView.classList.toggle("is-hidden", view !== "manual-permits");
  scrapTraderView.classList.toggle("is-hidden", view !== "scrap-trader");
  document.querySelector("#waste-disposal-view").classList.toggle("is-hidden", view !== "waste-disposal");
  examinerScheduleView.classList.toggle("is-hidden", view !== "examiner-schedule");
  statisticalReportView.classList.toggle("is-hidden", view !== "statistical-report");
  document.querySelector("#client-faq-view").classList.toggle("is-hidden", view !== "client-faq");
  document.querySelector("#sidebar").classList.remove("is-open");

  if (view === "overview" || view === "users" || view === "manual-permits" || view === "scrap-trader" || view === "waste-disposal" || view === "examiner-schedule" || view === "statistical-report" || view === "client-faq") {
    if (view === "overview") {
      renderOverviewMetrics();
      renderDashboardCharts();
      renderActivity();
    }
    if (view === "users") renderUsers();
    if (view === "manual-permits") renderManualPermits();
    if (view === "scrap-trader") renderScrapTraderMonitoring();
    if (view === "waste-disposal") window.EADWasteMonitoring.load({ connected: isSheetsConnected(), send: sendDatabaseRequest, userName: currentUser.name });
    if (view === "examiner-schedule") renderExaminerSchedule();
    if (view === "client-faq") {
      if (window.EADFaqAdmin) window.EADFaqAdmin.load();
      else document.querySelector("#client-faq-status").textContent = "FAQ management could not be loaded. Check that the FAQ scripts are available.";
    }
    if (view === "statistical-report") {
      if (window.EADTradeReport) window.EADTradeReport.render(fabSheetRecords, fabSheetHeaders);
      else document.querySelector("#trade-report-status").textContent = "The report could not be loaded. Check that the report scripts are available.";
    } else if (previousView === "statistical-report") {
      document.querySelector("#preview-label").textContent = isSheetsConnected() && Boolean(eadSessionToken) ? "Google Sheets connected" : "Local preview";
    }
    return;
  }
  const isPending = view === "other";
  document.querySelector("#pending-notice").classList.toggle("is-hidden", !isPending);
  document.querySelector("#records-panel").classList.toggle("is-hidden", isPending);
  document.querySelector("#records-actions").classList.toggle("is-hidden", isPending);
  document.querySelector("#manage-accreditation").classList.toggle(
    "is-hidden",
    view !== "weighbridge" || currentUser?.position.toLowerCase() !== "administrator"
  );
  document.querySelector("#records-title").textContent = isPending ? "Other records" : views[view].title;
  document.querySelector("#records-eyebrow").textContent = isPending ? "ADDITIONAL WORKBOOK" : views[view].eyebrow;
  document.querySelector("#records-subtitle").textContent = isPending
    ? "This workbook requires its own access permission. Ask your administrator to confirm that the account used to open it has access."
    : views[view].subtitle;
  if (isPending) return;

  currentRecords = views[view].records;
  document.querySelector("#record-period-filter").value = monitoringPeriods[view];
  document.querySelector("#record-month-filter").value = monitoringMonths[view];
  document.querySelector("#record-month-filter").hidden = monitoringPeriods[view] !== "specific-month";
  searchInput.placeholder = view === "examinations" ? "Search by permit number..." : "Search records...";
  searchInput.setAttribute("aria-label", view === "examinations" ? "Search by permit number" : "Search records");
  currentPage = 1;
  searchInput.value = "";
  const isSnapshot = view === "examinations" || view === "weighbridge";
  const isExamination = view === "examinations";
  const isWeighbridge = view === "weighbridge";
  document.querySelector("#migrate-weigh-slip-numbers").classList.toggle(
    "is-hidden", !isWeighbridge || currentUser?.position.toLowerCase() !== "administrator"
  );
  document.querySelector("#records-panel").classList.toggle("has-table-scroll", isExamination || isWeighbridge);
  const snapshotRange = view === "examinations" ? "A–AH" : "A–T";
  const isDatabaseConnected = isSheetsConnected() && Boolean(eadSessionToken);
  const sourceCsv = document.querySelector("#source-csv-download");
  const addRecordButton = document.querySelector("#add-record");
  addRecordButton.classList.toggle("is-hidden", !isWeighbridge && !isExamination);
  addRecordButton.innerHTML = isExamination ? "<span>＋</span> Add examination record" : "<span>＋</span> Add weighbridge entry";
  document.querySelector("#preview-label").textContent = isDatabaseConnected
    ? "Google Sheets connected"
    : isWeighbridge || isExamination ? "Local edits enabled" : isSnapshot ? "Sheet snapshot" : "Sample data";
  document.querySelector("#record-source-status").textContent = isSnapshot
    ? isWeighbridge || isExamination
      ? `${isDatabaseConnected ? "Connected Google Sheet" : "Sheet snapshot"} · ${currentRecords.length.toLocaleString()} rows · ${isDatabaseConnected ? "shared edits" : "browser-local edits"}`
      : `Google Sheets snapshot · ${currentRecords.length.toLocaleString()} rows`
    : "Sample data · not connected";
  document.querySelector("#table-mode-label").textContent = isSnapshot
    ? isWeighbridge
      ? `17 displayed columns · edits saved ${isDatabaseConnected ? "to Google Sheets" : "in this browser"}`
      : isExamination
        ? `34 sheet columns · edits saved ${isDatabaseConnected ? "to Google Sheets" : "in this browser"}`
        : `Exported ${snapshotRange} snapshot · read only`
    : "Displaying sample records";
  sourceCsv.classList.toggle("is-hidden", !isSnapshot);
  sourceCsv.href = view === "examinations" ? "data/fab-examination-A-AH.csv" : "data/weighbridge-A-T.csv";
  sourceCsv.download = view === "examinations" ? "fab-examination-A-AH.csv" : "weighbridge-A-T.csv";
  sourceCsv.textContent = isWeighbridge || isExamination ? `Download original ${snapshotRange} snapshot CSV` : `Download full ${snapshotRange} CSV`;
  document.querySelector("#snapshot-disclaimer").lastChild.textContent = isDatabaseConnected
    ? " Records and changes are read from and written to the connected Google Sheets workbook. The original CSV download remains a snapshot; use Export CSV for the current records."
    : view === "examinations"
      ? " Original FAB examination rows come from the A–AH sheet snapshot. Added, edited, and deleted rows are saved in this browser only and are not written back to Google Sheets. Export CSV to download the current edited list."
      : isWeighbridge
        ? " Original weighbridge rows come from the A–T sheet snapshot. Added, edited, and deleted rows are saved in this browser only and are not written back to Google Sheets. Export CSV to download the current edited list."
        : " Weighbridge records are an exported snapshot of columns A–T, not a live connection. Local preview changes are not written back to Google Sheets.";
  renderRecords();
}

function statusMarkup(status) {
  const statusClass = status === "Needs review" || status === "Invited" || status === "Pending setup"
    ? "review"
    : status === "In progress" ? "progress" : "";
  return `<span class="status-tag ${statusClass}">${escapeHtml(status)}</span>`;
}

function monitoringStatusColor(status) {
  const normalized = String(status ?? "").trim().toUpperCase();
  const colors = {
    "COMPLETED": "completed",
    "ISSUED": "progress",
    "FOR PBI PROCESSING": "progress",
    "PENDING STAFF REVIEW": "pending",
    "SUBMITTED": "pending",
    "PARTIAL SHIPMENTS": "pending",
    "COMPLETED WITH PENDING COMPLIANCE": "pending",
    "RETURNED": "attention",
    "CANCELLED SHIPMENT": "attention",
    "FOR RE-INSPECTION": "attention",
    "SWDF/INITIAL INSPECTION": "inspection",
    "PETRON SHIPMENTS": "shipment"
  };
  return colors[normalized] || "neutral";
}

function monitoringStatusMarkup(status) {
  const value = String(status ?? "");
  if (!value.trim()) return "";
  return `<span class="monitoring-status ${monitoringStatusColor(value)}">${escapeHtml(value)}</span>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function monitoringDate(value) {
  const text = String(value ?? "").trim();
  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  let year;
  let month;
  let day;
  if (match) {
    [, year, month, day] = match.map(Number);
  } else if ((match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text))) {
    [, month, day, year] = match.map(Number);
  } else if ((match = /^([a-z]+)\s+(\d{1,2}),?\s+(\d{4})$/i.exec(text))) {
    const parsed = new Date(text);
    if (Number.isNaN(parsed.getTime()) || parsed.getDate() !== Number(match[2]) || parsed.getFullYear() !== Number(match[3])) return null;
    year = parsed.getFullYear();
    month = parsed.getMonth() + 1;
    day = parsed.getDate();
  } else {
    return null;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.getTime();
}

function monitoringPeriodRange(period, month = "") {
  if (period === "all") return null;
  if (period === "specific-month") {
    const start = monitoringDate(`${month}-01`);
    if (start === null) return { missingMonth: true };
    const date = new Date(start);
    return { start, end: Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0) };
  }
  const today = monitoringDate(window.EAD_EXAMINATION_FORM.filedDateTime().date);
  const end = new Date(today);
  if (period === "daily") return { start: today, end: today };
  if (period === "weekly") return { start: today - 6 * 86400000, end: today };
  const months = { monthly: 1, quarterly: 3, semiannual: 6, yearly: 12 }[period];
  if (!months) throw new Error("Invalid monitoring period.");
  const day = end.getUTCDate();
  const anchor = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - months, 1));
  const lastDay = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() + 1, 0)).getUTCDate();
  anchor.setUTCDate(Math.min(day, lastDay));
  return { start: anchor.getTime() + 86400000, end: today };
}

function monitoringDateInRange(value, range) {
  if (!range) return true;
  if (range.missingMonth || range.missingDate) return false;
  const date = monitoringDate(value);
  return date !== null && date >= range.start && date <= range.end;
}

function monitoringPeriodDescription(range) {
  if (range?.missingMonth) return "Select a month to view transactions";
  if (range?.missingDate) return "Select a valid date";
  return range ? `${new Date(range.start).toISOString().slice(0, 10)} to ${new Date(range.end).toISOString().slice(0, 10)}` : "All time";
}

function currentMonitoringRange() {
  return monitoringPeriodRange(monitoringPeriods[currentView], monitoringMonths[currentView]);
}

function manualPermitMonitoringRange() {
  return monitoringPeriodRange(document.querySelector("#manual-permit-period-filter").value,
    document.querySelector("#manual-permit-month-filter").value);
}

function getFilteredMonitoringRecords() {
  const config = views[currentView];
  const query = searchInput.value.trim().toLowerCase();
  const range = currentMonitoringRange();
  return currentRecords.filter((record) =>
    monitoringDateInRange(record.column0, range) &&
    (currentView !== "examinations" || !examinationStatusFilter ||
      String(record.column32 ?? "").trim().toUpperCase() === examinationStatusFilter) &&
    (currentView !== "weighbridge" || !weighbridgeTareOutFilter ||
      Boolean(String(record.column13 ?? "").trim()) === (weighbridgeTareOutFilter === "with")) &&
    (config.columns.some(([key]) => String(record[key] ?? "").toLowerCase().includes(query)) ||
      (currentView === "weighbridge" && weighSlipNumber(record).toLowerCase().includes(query)))
  );
}

const recordActionIcons = Object.freeze({
  print: '<svg class="record-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/><path d="M18 12h.01"/></svg>',
  view: '<svg class="record-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>',
  review: '<svg class="record-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h7"/><path d="M14 2v6h6"/><path d="M14 2l6 6"/><path d="M8 13h5M8 17h3"/><circle cx="18" cy="18" r="3"/><path d="m17 18 1 1 2-2"/></svg>',
  edit: '<svg class="record-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>',
  delete: '<svg class="record-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>'
});

function renderIconActionButton(action, label, dataAttributes, isDanger = false) {
  const style = isDanger ? "button-danger" : "button-outline";
  return `<button class="button ${style} icon-action-button" type="button" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}" ${dataAttributes}>${recordActionIcons[action]}</button>`;
}

function renderRecords() {
  if (!views[currentView]) return;
  document.querySelector("#scan-examination-request").classList.toggle(
    "is-hidden",
    currentView !== "examinations" || !canScanExaminationRequests()
  );
  const config = views[currentView];
  const query = searchInput.value.trim().toLowerCase();
  const filtered = getFilteredMonitoringRecords();
  renderExaminationSummary();
  renderWeighbridgeSummary();
  if (currentView === "examinations") {
    filtered.sort((left, right) => {
      const dateOrder = (right.column0 || "").localeCompare(left.column0 || "");
      if (dateOrder) return dateOrder;
      return getTimeOfDayInSeconds(right.column1) - getTimeOfDayInSeconds(left.column1);
    });
  }
  renderPermitUpdatePanel(query);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  currentPage = Math.min(currentPage, pageCount);
  const pageRecords = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  let displayColumns = [...config.columns];
  if (currentView === "examinations") {
    [displayColumns[4], displayColumns[9]] = [displayColumns[9], displayColumns[4]];
  } else if (currentView === "weighbridge") {
    displayColumns = displayColumns.filter(([key]) => key !== "column10" && key !== "column11");
    displayColumns.push(...displayColumns.splice(3, 2));
  }
  const hasRecordActions = currentView === "weighbridge" || currentView === "examinations";
  const actionType = currentView === "examinations" ? "examination" : "weighbridge";
  const statusOptions = currentView === "examinations" ? getExaminationStatuses() : [];
  const clearerOptions = currentView === "examinations" ? getEligibleStaffByPositions(examinationClearerPositions) : [];
  recordsTable.querySelector("thead").innerHTML = `<tr>${displayColumns.map(([, label], index) => `<th scope="col">${escapeHtml(label || `Column ${String.fromCharCode(65 + index)} (unnamed)` )}</th>`).join("")}${hasRecordActions ? "<th scope=\"col\" class=\"record-actions-heading\">Actions</th>" : ""}</tr>`;
  recordsTable.querySelector("tbody").innerHTML = pageRecords.length
    ? pageRecords.map((record) => `<tr>${displayColumns.map(([key]) => `<td>${key === "status" || (currentView === "examinations" && key === "column32") ? monitoringStatusMarkup(record[key]) : escapeHtml(currentView === "weighbridge" && key === "column2" ? weighSlipNumber(record) : record[key])}</td>`).join("")}${hasRecordActions ? `<td class="record-actions">${currentView === "examinations" ? `${renderRecordStatusSelect(record, statusOptions)}${renderExaminationClearerSelect(record, clearerOptions)}${renderIconActionButton("view", "View record", `data-record-action="view" data-record-type="${actionType}" data-record-id="${escapeHtml(record.recordId)}"`)}` : renderIconActionButton("print", "Print slip", `data-record-action="print" data-record-type="${actionType}" data-record-id="${escapeHtml(record.recordId)}"`)}${renderIconActionButton("edit", "Edit record", `data-record-action="edit" data-record-type="${actionType}" data-record-id="${escapeHtml(record.recordId)}"`)}${renderIconActionButton("delete", "Delete record", `data-record-action="delete" data-record-type="${actionType}" data-record-id="${escapeHtml(record.recordId)}"`, true)}</td>` : ""}</tr>`).join("")
    : `<tr><td class="empty-cell" colspan="${displayColumns.length + (hasRecordActions ? 1 : 0)}">No matching records found.</td></tr>`;
  document.querySelector("#record-count").textContent = `${filtered.length} ${filtered.length === 1 ? "record" : "records"}`;
  const range = currentMonitoringRange();
  const missingDates = range ? currentRecords.filter((record) => monitoringDate(record.column0) === null).length : 0;
  const missingControls = currentView === "examinations" ? filtered.filter((record) => !String(record.column2 ?? "").trim()).length : 0;
  const transactionCount = currentView === "examinations"
    ? new Set(filtered.map((record) => String(record.column2 ?? "").trim().toUpperCase()).filter(Boolean)).size
    : filtered.length;
  const transactionLabel = currentView === "examinations"
    ? `${transactionCount === 1 ? "request" : "requests"} (unique control numbers)`
    : transactionCount === 1 ? "transaction" : "transactions";
  document.querySelector("#record-period-note").textContent =
    `${monitoringPeriodDescription(range)} · ${transactionCount.toLocaleString()} ${transactionLabel}${missingControls ? ` · ${missingControls.toLocaleString()} ${missingControls === 1 ? "row" : "rows"} without a control number not counted as requests` : ""}${missingDates ? ` · ${missingDates.toLocaleString()} ${missingDates === 1 ? "record" : "records"} with missing or invalid dates excluded` : ""}. Based on ${currentView === "examinations" ? "Date Filed" : "Date In"}; summary cards reflect the selected period.`;
  const firstRecord = filtered.length ? (currentPage - 1) * pageSize + 1 : 0;
  const lastRecord = Math.min(currentPage * pageSize, filtered.length);
  document.querySelector("#table-summary").textContent = `Showing ${firstRecord}–${lastRecord} of ${filtered.length.toLocaleString()} records`;
  document.querySelector("#page-indicator").textContent = `Page ${currentPage} of ${pageCount}`;
  document.querySelector("#previous-page").disabled = currentPage <= 1;
  document.querySelector("#next-page").disabled = currentPage >= pageCount;
}

function getExaminationStatuses() {
  return [...new Set(fabSheetRecords.map((record) => record.column32.trim()).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right));
}

function getExaminationAttendees() {
  return [...new Set(fabSheetRecords.map((record) => record.column26.trim()).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right));
}

function renderRecordStatusSelect(record, statuses) {
  const permit = record.column9.trim();
  const currentStatus = record.column32.trim();
  const label = permit ? `Status for permit ${permit}` : "Status unavailable without a permit number";
  const title = permit ? "Changes apply to every row with this permit number" : "A permit number is required to update status";
  return `<select class="record-status-select" data-status-color="${monitoringStatusColor(currentStatus)}" data-permit-status-record-id="${escapeHtml(record.recordId)}" aria-label="${escapeHtml(label)}" title="${escapeHtml(title)}"${permit ? "" : " disabled"}><option value="" data-status-color="neutral">Select status</option>${statuses.map((status) => `<option value="${escapeHtml(status)}" data-status-color="${monitoringStatusColor(status)}"${status === currentStatus ? " selected" : ""}>${escapeHtml(status)}</option>`).join("")}</select>`;
}

function renderExaminationClearerSelect(record, staff) {
  const current = String(record.column26 || "").trim();
  const initials = (name) => {
    const parts = name.trim().split(/\s+/);
    return parts.length === 1 ? parts[0] : parts.map((part) => part[0]).join("").toUpperCase();
  };
  const currentLabel = current ? initials(current) : "—";
  const previous = current && !staff.some((person) => person.name === current)
    ? `<option value="${escapeHtml(current)}" title="${escapeHtml(current)} (previously recorded)" selected disabled>${escapeHtml(currentLabel)}</option>`
    : "";
  const label = `Cleared by for examination ${record.column2 || record.recordId}`;
  const title = current ? `Cleared by: ${current}. Changes only this row's Attended by field.` : "Select cleared by. Changes only this row's Attended by field.";
  return `<select class="record-clearer-select" style="--clearer-letters: ${Math.max(3, currentLabel.length)}" data-examination-clearer-record-id="${escapeHtml(record.recordId)}" aria-label="${escapeHtml(label)}" title="${escapeHtml(title)}"><option value="">—</option>${previous}${staff.map((person) => `<option value="${escapeHtml(person.name)}" title="${escapeHtml(person.name)}" aria-label="${escapeHtml(person.name)}"${person.name === current ? " selected" : ""}>${escapeHtml(initials(person.name))}</option>`).join("")}</select>`;
}

function stopExaminationRequestScanner() {
  examinationScanActive = false;
  if (examinationScanTimer !== null) window.clearTimeout(examinationScanTimer);
  examinationScanTimer = null;
  if (examinationScanStream) examinationScanStream.getTracks().forEach((track) => track.stop());
  examinationScanStream = null;
  const video = document.querySelector("#examination-request-video");
  video.pause();
  video.srcObject = null;
  video.hidden = true;
}

function closeExaminationRequestScanner() {
  stopExaminationRequestScanner();
  document.querySelector("#examination-request-scan-modal").classList.add("is-hidden");
}

async function startExaminationRequestScanner() {
  const status = document.querySelector("#examination-request-scan-status");
  const video = document.querySelector("#examination-request-video");
  if (!("BarcodeDetector" in window)) {
    status.textContent = "Barcode scanning is not supported in this browser. Enter the control number below.";
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    status.textContent = "Camera access is unavailable. Use HTTPS or enter the control number below.";
    return;
  }
  try {
    const detector = new window.BarcodeDetector({ formats: ["code_39"] });
    examinationScanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } } });
    video.srcObject = examinationScanStream;
    video.hidden = false;
    await video.play();
    examinationScanActive = true;
    status.textContent = "Point the camera at the client’s request barcode.";
    const scanFrame = async () => {
      if (!examinationScanActive) return;
      try {
        const codes = await detector.detect(video);
        if (!examinationScanActive) return;
        const code = codes.find(({ rawValue }) => rawValue);
        if (code) {
          stopExaminationRequestScanner();
          findExaminationRequest(code.rawValue);
          return;
        }
      } catch (error) {
        status.textContent = `Could not read the barcode: ${error.message}`;
        stopExaminationRequestScanner();
        return;
      }
      if (examinationScanActive) examinationScanTimer = window.setTimeout(scanFrame, 250);
    };
    scanFrame();
  } catch (error) {
    status.textContent = `Camera could not be started: ${error.message} Enter the control number below.`;
    stopExaminationRequestScanner();
  }
}

function openExaminationRequestScanner() {
  if (!canScanExaminationRequests()) {
    showToast("Document Examiner access is required to scan request barcodes.");
    return;
  }
  const modal = document.querySelector("#examination-request-scan-modal");
  document.querySelector("#examination-request-scan-status").textContent = "";
  document.querySelector("#examination-request-reference").value = "";
  modal.classList.remove("is-hidden");
  startExaminationRequestScanner();
}

async function findExaminationRequest(value) {
  const controlNumber = String(value || "").trim().toUpperCase();
  if (!/^ERF-\d+-\d{2}$/.test(controlNumber)) {
    document.querySelector("#examination-request-scan-status").textContent = "Enter or scan a valid examination control number.";
    return;
  }
  let records;
  if (isSheetsConnected()) {
    const status = document.querySelector("#examination-request-scan-status");
    status.textContent = "Loading the saved request...";
    try {
      const result = await sendDatabaseRequest("getExaminationRequest", { controlNumber });
      if (result.controlNumber !== controlNumber || !Array.isArray(result.records) || !result.records.length) {
        throw new Error("The database did not return this examination request.");
      }
      records = result.records;
      const controlIndex = `column${fabControlNumberIndex}`;
      fabSheetRecords = [
        ...fabSheetRecords.filter((record) =>
          String(record[controlIndex] || "").trim().toUpperCase() !== controlNumber
        ),
        ...records
      ];
      refreshFabExaminationData();
    } catch (error) {
      status.textContent = `Could not load request details: ${error.message}`;
      return;
    }
  } else {
    records = fabSheetRecords.filter((record) =>
      String(record[`column${fabControlNumberIndex}`] || "").trim().toUpperCase() === controlNumber
    );
  }
  if (!records.length) {
    document.querySelector("#examination-request-scan-status").textContent =
      `No examination request was found for ${controlNumber}. Refresh the records and try again.`;
    return;
  }
  closeExaminationRequestScanner();
  renderExaminationRequestDetails(records);
  document.querySelector("#examination-request-detail-modal").classList.remove("is-hidden");
}

function renderExaminationRequestDetails(records, actionMessage = "") {
  scannedExaminationRecords = records;
  const firstRecord = records[0];
  const controlNumber = String(firstRecord[`column${fabControlNumberIndex}`] || "").trim();
  const statuses = [...new Set(records.map((record) => String(record.column32 || "").trim()).filter(Boolean))];
  const statusLabel = statuses.length ? statuses.join(" / ") : "No status";
  const skippedFields = new Set([2, 8, 9, 15, 16, 17, 18, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33]);
  const fieldIndexes = window.EAD_EXAMINATION_FORM.fieldOrder(fabSheetHeaders)
    .filter((index) => !skippedFields.has(index));
  const fields = [];
  if (firstRecord.clientEmail) fields.push(["Client email", firstRecord.clientEmail]);
  fieldIndexes.forEach((index) => {
    if (index >= 14 && index <= 18) {
      if (index === 14) {
        const truckType = examinationTruckType(firstRecord);
        if (truckType && truckType !== "__existing__") fields.push(["Type of truck", truckType]);
        else if (truckType === "__existing__") fields.push(["Type of truck", "Multiple sizes recorded"]);
      }
      return;
    }
    const value = records.map((record) => String(record[`column${index}`] || "").trim()).find(Boolean);
    if (value) fields.push([String(fabSheetHeaders[index] || `Column ${index + 1}`).trim(), value]);
  });
  const fieldMarkup = fields.map(([label, value]) =>
    `<div class="examination-request-field"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`
  ).join("");
  const permitMarkup = records.map((record) =>
    `<tr><td>${escapeHtml(String(record.column9 || "").trim())}</td><td>${escapeHtml(String(record.column8 || "").trim())}</td></tr>`
  ).join("");
  document.querySelector("#examination-request-detail-control").textContent = controlNumber;
  document.querySelector("#examination-request-detail-status").textContent = statusLabel;
  document.querySelector("#examination-request-detail-content").innerHTML =
    `<dl class="examination-request-fields">${fieldMarkup}</dl><section class="examination-request-permits"><h3>Permits and shipment types</h3><div class="table-wrap"><table><thead><tr><th>Permit number</th><th>Shipment type</th></tr></thead><tbody>${permitMarkup}</tbody></table></div></section>`;
  const isFinalized = statuses.some((status) => ["EXAMINED", "CANCELLED"].includes(status.toUpperCase()));
  document.querySelector("#examination-request-action-note").textContent = actionMessage ||
    (isFinalized ? "This request has already been finalized. Its status cannot be changed here." : "");
  document.querySelector("#examination-request-examined").disabled = isFinalized;
  document.querySelector("#examination-request-cancelled").disabled = isFinalized;
}

async function setScannedExaminationRequestStatus(status) {
  const records = scannedExaminationRecords.slice();
  if (!records.length || !canScanExaminationRequests()) {
    showToast("Document Examiner access is required to update this request.");
    return;
  }
  if (status === "CANCELLED" &&
      !window.confirm(`Cancel examination request ${records[0][`column${fabControlNumberIndex}`]} and all of its permits?`)) {
    return;
  }
  const buttons = [
    document.querySelector("#examination-request-examined"),
    document.querySelector("#examination-request-cancelled")
  ];
  buttons.forEach((button) => { button.disabled = true; });
  const note = document.querySelector("#examination-request-action-note");
  note.textContent = "Saving request status...";
  try {
    const controlNumber = String(records[0][`column${fabControlNumberIndex}`] || "").trim().toUpperCase();
    if (isSheetsConnected()) {
      const result = await sendDatabaseRequest("setExaminationRequestStatus", {
        controlNumber,
        status,
        expectedStatuses: records.map((record) => ({ recordId: record.recordId, status: String(record.column32 || "").trim() }))
      });
      if (result.controlNumber !== controlNumber || result.status !== status || result.updatedCount !== records.length) {
        throw new Error("The database did not confirm every permit row in this request.");
      }
    } else {
      const requestIds = new Set(records.map(({ recordId }) => recordId));
      const updatedRecords = fabSheetRecords.map((record) =>
        requestIds.has(record.recordId) ? { ...record, column32: status } : record
      );
      if (!await saveFabExaminationRecords(updatedRecords)) {
        buttons.forEach((button) => { button.disabled = false; });
        note.textContent = "The status was not saved. You can retry after checking the connection.";
        return;
      }
    }
    fabSheetRecords = fabSheetRecords.map((record) =>
      records.some(({ recordId }) => recordId === record.recordId) ? { ...record, column32: status } : record
    );
    refreshFabExaminationData();
    const updatedRecords = fabSheetRecords.filter((record) =>
      String(record[`column${fabControlNumberIndex}`] || "").trim().toUpperCase() ===
      String(records[0][`column${fabControlNumberIndex}`] || "").trim().toUpperCase()
    );
    renderRecords();
    renderExaminationRequestDetails(updatedRecords, `Request marked ${status} for all ${updatedRecords.length} permit row${updatedRecords.length === 1 ? "" : "s"}.`);
    showToast(`Examination request marked ${status}${isSheetsConnected() ? " in Google Sheets." : " in this browser."}`);
  } catch (error) {
    note.textContent = `Could not update the request: ${error.message}`;
    showToast(`Could not update examination request status: ${error.message}`);
    buttons.forEach((button) => { button.disabled = false; });
  }
}

function renderExaminationSummary() {
  const summary = document.querySelector("#examination-summary");
  const isExaminations = currentView === "examinations";
  summary.classList.toggle("is-hidden", !isExaminations);
  if (!isExaminations) return;

  const range = currentMonitoringRange();
  const periodRecords = fabSheetRecords.filter((record) => monitoringDateInRange(record.column0, range));
  const counts = new Map();
  periodRecords.forEach((record) => {
    const status = String(record.column32 ?? "").trim().toUpperCase();
    counts.set(status, (counts.get(status) || 0) + 1);
  });
  summary.querySelectorAll("[data-examination-status]").forEach((button) => {
    const status = button.dataset.examinationStatus;
    button.querySelector("strong").textContent = (status ? counts.get(status) || 0 : periodRecords.length).toLocaleString();
    button.setAttribute("aria-pressed", String(status === examinationStatusFilter));
  });
}

function renderWeighbridgeSummary() {
  const summary = document.querySelector("#weighbridge-summary");
  const isWeighbridge = currentView === "weighbridge";
  summary.classList.toggle("is-hidden", !isWeighbridge);
  if (!isWeighbridge) return;

  const range = currentMonitoringRange();
  const periodRecords = weighbridgeSheetRecords.filter((record) => monitoringDateInRange(record.column0, range));
  const counts = periodRecords.reduce((totals, record) => {
    if (String(record.column13 ?? "").trim()) totals.withTareOut += 1;
    else totals.withoutTareOut += 1;
    return totals;
  }, {
    withTareOut: 0,
    withoutTareOut: 0
  });

  document.querySelector("#weighbridge-summary-total").textContent = periodRecords.length.toLocaleString();
  document.querySelector("#weighbridge-summary-tare-out").textContent = counts.withTareOut.toLocaleString();
  document.querySelector("#weighbridge-summary-no-tare-out").textContent = counts.withoutTareOut.toLocaleString();
  summary.querySelectorAll("[data-weighbridge-tare-out]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.weighbridgeTareOut === (weighbridgeTareOutFilter || "all")));
  });
  const classifiedCompanies = getWeighbridgeCompanies().filter((company) => weighbridgeCompanyAccreditations[company]).length;
  document.querySelector("#weighbridge-summary-classification-note").textContent =
    `${classifiedCompanies} of ${getWeighbridgeCompanies().length} companies classified overall.`;
}

function getTimeOfDayInSeconds(value) {
  const match = value.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return -1;
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3] ?? 0);
}

function renderPermitUpdatePanel(query) {
  const panel = document.querySelector("#permit-update-panel");
  const exactPermitRecords = currentView === "examinations" && query
    ? fabSheetRecords.filter((record) => record.column9.trim().toLowerCase() === query)
    : [];
  panel.classList.toggle("is-hidden", exactPermitRecords.length === 0);
  if (!exactPermitRecords.length) return;

  const permitNumber = exactPermitRecords[0].column9.trim();
  panel.dataset.permitNumber = permitNumber;
  document.querySelector("#permit-update-summary").textContent =
    `${permitNumber} · ${exactPermitRecords.length} matching ${exactPermitRecords.length === 1 ? "row" : "rows"}`;

  const statusOptions = getExaminationStatuses();
  const clearerOptions = getExaminationAttendees();
  document.querySelector("#permit-status").innerHTML =
    `<option value="">Select status to apply</option>${statusOptions.map((status) => `<option value="${escapeHtml(status)}">${escapeHtml(status)}</option>`).join("")}`;
  document.querySelector("#permit-cleared-by").innerHTML =
    `<option value="">Select person to apply</option>${clearerOptions.map((person) => `<option value="${escapeHtml(person)}">${escapeHtml(person)}</option>`).join("")}`;
  document.querySelector("#permit-update-save").disabled = true;
}

async function handlePermitUpdateSubmit(event) {
  event.preventDefault();
  const permitNumber = event.currentTarget.dataset.permitNumber;
  const status = document.querySelector("#permit-status").value;
  const clearedBy = document.querySelector("#permit-cleared-by").value;
  if (!permitNumber || (!status && !clearedBy)) {
    showToast("Select a status or a cleared-by person before updating.");
    return;
  }

  await updatePermitDetails(permitNumber, status, clearedBy);
}

async function updatePermitDetails(permitNumber, status, clearedBy) {
  const matchingIds = new Set(
    fabSheetRecords
      .filter((record) => record.column9.trim().toLowerCase() === permitNumber.toLowerCase())
      .map((record) => record.recordId)
  );
  if (!matchingIds.size) {
    showToast("No examination records match that permit number. Search again and retry.");
    return;
  }

  const updatedRecords = fabSheetRecords.map((record) => {
    if (!matchingIds.has(record.recordId)) return record;
    return {
      ...record,
      column32: status || record.column32,
      column26: clearedBy || record.column26
    };
  });
  if (!await saveFabExaminationRecords(updatedRecords)) return;
  fabSheetRecords = updatedRecords;
  refreshFabExaminationData();
  showToast(`Updated status/clearance details for ${matchingIds.size} row${matchingIds.size === 1 ? "" : "s"}${isSheetsConnected() ? " in Google Sheets." : " in this browser."}`);
}

async function handleRecordPermitStatusChange(event) {
  const select = event.target.closest("[data-permit-status-record-id]");
  if (!select) return;
  const record = fabSheetRecords.find(({ recordId }) => recordId === select.dataset.permitStatusRecordId);
  if (!record) {
    showToast("That examination record could not be found. Refresh the list and try again.");
    renderRecords();
    return;
  }
  const previousStatus = record.column32.trim();
  const status = select.value;
  const permitNumber = record.column9.trim();
  if (!permitNumber || !status) {
    select.value = previousStatus;
    return;
  }
  const count = fabSheetRecords.filter((item) => item.column9.trim().toLowerCase() === permitNumber.toLowerCase()).length;
  if (count > 1 && !window.confirm(`Change the status to "${status}" for all ${count} rows with permit ${permitNumber}?`)) {
    select.value = previousStatus;
    return;
  }
  select.dataset.statusColor = monitoringStatusColor(status);
  select.disabled = true;
  await updatePermitDetails(permitNumber, status, "");
  if (select.isConnected) {
    select.value = previousStatus;
    select.dataset.statusColor = monitoringStatusColor(previousStatus);
    select.disabled = false;
  }
}

async function handleExaminationClearerChange(event) {
  const select = event.target.closest("[data-examination-clearer-record-id]");
  if (!select) return;
  const record = fabSheetRecords.find(({ recordId }) => recordId === select.dataset.examinationClearerRecordId);
  if (!record) {
    showToast("That examination record could not be found. Refresh the list and try again.");
    renderRecords();
    return;
  }
  const previous = String(record.column26 || "");
  const clearer = select.value;
  if (!clearer || clearer === previous.trim()) {
    select.value = previous.trim();
    return;
  }
  if (!getEligibleStaffByPositions(examinationClearerPositions).some((person) => person.name === clearer)) {
    showToast("Select an eligible Document Examiner I, II, or III.");
    select.value = previous.trim();
    return;
  }
  select.disabled = true;
  try {
    if (isSheetsConnected()) {
      const result = await sendDatabaseRequest("setExaminationClearer", {
        recordId: record.recordId, expectedClearer: previous, clearer
      });
      if (result.recordId !== record.recordId || result.clearer !== clearer) {
        throw new Error("The database did not confirm the cleared-by update. Refresh the records.");
      }
    } else {
      const updatedRecords = fabSheetRecords.map((item) =>
        item.recordId === record.recordId ? { ...item, column26: clearer } : item);
      if (!await saveFabExaminationRecords(updatedRecords)) return;
    }
    fabSheetRecords = fabSheetRecords.map((item) =>
      item.recordId === record.recordId ? { ...item, column26: clearer } : item);
    refreshFabExaminationData();
    showToast(`Cleared by updated for this examination row${isSheetsConnected() ? " in Google Sheets." : " in this browser."}`);
  } catch (error) {
    showToast(`Could not update cleared by: ${error.message}`);
  } finally {
    if (select.isConnected) {
      select.value = previous.trim();
      select.disabled = false;
    }
  }
}

function renderActivity() {
  const range = dashboardRange();
  const examinations = fabSheetRecords
    .map((record) => {
      const date = record.column0;
      const timestamp = monitoringDate(date);
      if (timestamp === null || !monitoringDateInRange(date, range)) return null;
      return {
        type: "exam",
        timestamp,
        title: `Examination · ${record.column2 || "No control number"}`,
        detail: `${record.column3} · ${record.column8}${record.column32 ? ` · ${record.column32}` : ""}`,
        time: new Date(timestamp).toISOString().slice(0, 10)
      };
    })
    .filter(Boolean);
  const weighbridge = weighbridgeSheetRecords
    .map((record) => {
      const timestamp = monitoringDate(record.column0);
      if (timestamp === null || !monitoringDateInRange(record.column0, range)) return null;
      const weight = String(record.column14 ?? "").trim();
      return {
        type: "scale",
        timestamp,
        title: `Weighbridge · ${weighSlipNumber(record) || "Slip"}`,
        detail: `${record.column6 || "Company not specified"} · ${weight && Number.isFinite(Number(weight)) ? `${weight} kg net` : "Net weight unavailable"}`,
        time: new Date(timestamp).toISOString().slice(0, 10)
      };
    })
    .filter(Boolean);
  const permits = manualPermitRecords.map((record) => {
    const timestamp = monitoringDate(record.applicationDate);
    if (timestamp === null || !monitoringDateInRange(record.applicationDate, range)) return null;
    return {
      type: "permit", timestamp,
      title: `Manual permit · ${record.permitType || "Type not specified"}`,
      detail: `${record.enterprise || "Enterprise not specified"} · ${record.status || "Status not specified"}`,
      time: new Date(timestamp).toISOString().slice(0, 10)
    };
  }).filter(Boolean);
  const activity = [...examinations, ...permits, ...weighbridge]
    .sort((left, right) => right.timestamp - left.timestamp)
    .slice(0, 6);
  document.querySelector("#recent-activity").innerHTML = activity.length ? activity.map((item) =>
    `<div class="activity-row"><span class="activity-icon ${item.type === "scale" ? "scale" : item.type === "permit" ? "permit" : ""}">${item.type === "scale" ? "▦" : item.type === "permit" ? "▧" : "▤"}</span><div class="activity-main"><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.detail)}</span></div><span class="activity-time">${escapeHtml(item.time)}</span></div>`
  ).join("") : '<p class="dashboard-empty">No dated records in this period.</p>';
}

function dashboardRange() {
  return monitoringPeriodRange(document.querySelector("#dashboard-period").value);
}

function dashboardTransportRange() {
  const period = document.querySelector("#dashboard-transport-period").value;
  const date = document.querySelector("#dashboard-transport-date");
  date.disabled = period === "dashboard" || period === "all";
  if (period === "dashboard") return dashboardRange();
  if (period === "all") return null;
  return window.EAD_EXAMINATION_FORM.calendarPeriodRange(period, monitoringDate(date.value));
}

function dashboardPortRange(transportRange) {
  const period = document.querySelector("#dashboard-port-period").value;
  const date = document.querySelector("#dashboard-port-date");
  date.disabled = period === "truck" || period === "all";
  if (period === "truck") return transportRange;
  if (period === "all") return null;
  return window.EAD_EXAMINATION_FORM.calendarPeriodRange(period, monitoringDate(date.value));
}

function renderOverviewMetrics() {
  const range = dashboardRange();
  const examinations = fabSheetRecords.filter((record) => monitoringDateInRange(record.column0, range));
  const permits = manualPermitRecords.filter((record) => monitoringDateInRange(record.applicationDate, range));
  const slips = weighbridgeSheetRecords.filter((record) => monitoringDateInRange(record.column0, range));
  const completed = examinations.filter((record) => String(record.column32 || "").trim().toUpperCase() === "COMPLETED").length;
  const controls = examinations.map((record) => String(record.column2 || "").trim().toUpperCase());
  const tareOut = slips.filter((record) => String(record.column13 || "").trim()).length;
  const missingWeight = slips.filter((record) => {
    const text = String(record.column14 ?? "").trim();
    const weight = Number(text);
    return !text || !Number.isFinite(weight);
  }).length;
  const completionRate = examinations.length ? Math.round((completed / examinations.length) * 1000) / 10 : 0;
  const pending = permits.filter((record) => record.status === "Pending Staff Review").length;
  const setCount = (selector, count) => { document.querySelector(selector).textContent = count.toLocaleString(); };

  setCount("#overview-examinations", examinations.length);
  setCount("#overview-permits", permits.length);
  setCount("#overview-permits-pending", pending);
  setCount("#overview-trips", slips.length);
  setCount("#overview-completed", completed);
  document.querySelector("#overview-completed-rate").textContent = `${completionRate}%`;
  setCount("#overview-requests", new Set(controls.filter(Boolean)).size);
  setCount("#overview-missing-controls", controls.filter((control) => !control).length);
  setCount("#overview-tare-out", tareOut);
  setCount("#overview-no-tare-out", slips.length - tareOut);
  setCount("#overview-missing-weight", missingWeight);
  const statuses = window.EAD_MANUAL_PERMIT.statuses.map((status) =>
    [status, permits.filter((record) => record.status === status).length]);
  const otherStatuses = permits.filter((record) => !window.EAD_MANUAL_PERMIT.statuses.includes(record.status)).length;
  if (otherStatuses) statuses.push(["Other / unspecified", otherStatuses]);
  document.querySelector("#dashboard-permit-statuses").innerHTML = statuses.map(([status, count]) =>
    `<div><dt>${escapeHtml(status)}</dt><dd>${count.toLocaleString()}</dd></div>`).join("");
  const types = window.EAD_MANUAL_PERMIT.permitTypes.map((type) =>
    [type, permits.filter((record) => record.permitType === type).length]);
  const otherTypes = permits.filter((record) => !window.EAD_MANUAL_PERMIT.permitTypes.includes(record.permitType)).length;
  if (otherTypes) types.push(["Other / unspecified", otherTypes]);
  document.querySelector("#dashboard-permit-types").innerHTML = types.map(([type, count]) =>
    `<span>${escapeHtml(type)} <strong>${count.toLocaleString()}</strong></span>`).join("");

  const transportRange = dashboardTransportRange();
  const transportInRange = (date) => monitoringDateInRange(date, transportRange);
  const transportPeriod = document.querySelector("#dashboard-transport-period").value;
  document.querySelector("#dashboard-transport-period-description").textContent =
    `${transportPeriod === "dashboard" ? "Dashboard reporting period" : "Truck period"}: ${monitoringPeriodDescription(transportRange)}${transportPeriod === "week" ? " (Monday–Sunday)" : ""}.`;
  const trucks = window.EAD_EXAMINATION_FORM.truckBreakdown(
    fabSheetRecords, monitoringDate, transportInRange
  );
  document.querySelector("#dashboard-trucks-body").innerHTML = trucks.breakdown.map(({ label, counts }) => {
    const total = counts.some((count) => count !== null) ? counts.reduce((sum, count) => sum + (count ?? 0), 0) : null;
    return `<tr><th scope="row">${escapeHtml(label)}</th>${[...counts, total].map((count) =>
      `<td>${count === null ? "—" : count.toLocaleString()}</td>`).join("")}</tr>`;
  }).join("");
  const truckChartMode = document.querySelector("#dashboard-trucks-chart-mode").value;
  const truckChartEntries = truckChartMode === "size"
    ? ["LCL", "20 footer", "40 footer", "45 footer"].map((label, index) =>
      [label, trucks.breakdown.reduce((sum, item) => sum + (item.counts[index] ?? 0), 0)])
    : trucks.breakdown.map(({ label, counts }) => [label, counts.reduce((sum, count) => sum + (count ?? 0), 0)]);
  renderDashboardPie("#dashboard-trucks-pie", "#dashboard-trucks-legend", truckChartEntries,
    truckChartMode === "size" ? "Trucks by container size" : "Trucks by shipment", "No truck counts available for this period.");
  const truckWarnings = trucks.warnings;
  document.querySelector("#dashboard-trucks-warnings").textContent =
    `Excluded: ${truckWarnings.missingControl.toLocaleString()} rows without a control number; ${truckWarnings.invalidDate.toLocaleString()} requests with missing, invalid, or conflicting dates; ${truckWarnings.conflicting.toLocaleString()} requests with conflicting transport values; ${truckWarnings.unknown.toLocaleString()} requests with missing, invalid, or inconsistent transport counts; and ${truckWarnings.vessels.toLocaleString()} vessel-only requests. Totals include available counts only.`;

  const portRange = dashboardPortRange(transportRange);
  const portPeriod = document.querySelector("#dashboard-port-period").value;
  const portUsesWeek = portPeriod === "week" || (portPeriod === "truck" && transportPeriod === "week");
  document.querySelector("#dashboard-port-period-description").textContent =
    `${portPeriod === "truck" ? "Same as truck period" : "Port period"}: ${monitoringPeriodDescription(portRange)}${portUsesWeek ? " (Monday–Sunday)" : ""}.`;
  const ports = window.EAD_EXAMINATION_FORM.portBreakdown(
    fabSheetRecords, monitoringDate, (date) => monitoringDateInRange(date, portRange)
  );
  document.querySelector("#dashboard-ports-body").innerHTML = ports.ports.length
    ? ports.ports.map(({ name, requests, trucks: count }) =>
      `<tr><th scope="row">${escapeHtml(name)}</th><td>${requests.toLocaleString()}</td><td>${count === null ? "—" : count.toLocaleString()}</td></tr>`).join("")
    : '<tr><td class="empty-cell" colspan="3">No port counts available for this period.</td></tr>';
  const portChartMode = document.querySelector("#dashboard-ports-chart-mode").value;
  renderDashboardPie("#dashboard-ports-pie", "#dashboard-ports-legend",
    ports.ports.map((port) => [port.name, port[portChartMode]]),
    portChartMode === "trucks" ? "Trucks by port" : "Requests by port",
    `No ${portChartMode === "trucks" ? "truck" : "request"} counts available for this period.`);
  const portWarnings = ports.warnings;
  document.querySelector("#dashboard-ports-warnings").textContent =
    `Excluded from port counts: ${portWarnings.missingControl.toLocaleString()} rows without a control number; ${portWarnings.invalidDate.toLocaleString()} requests with missing, invalid, or conflicting dates; ${portWarnings.missingPort.toLocaleString()} requests without a port; ${portWarnings.conflictingPort.toLocaleString()} requests with conflicting ports. ${portWarnings.unknownTrucks.toLocaleString()} counted requests have unavailable or conflicting truck counts; truck totals include available counts only.`;

  const connected = dashboardConnectedDataLoaded && isSheetsConnected() && Boolean(eadSessionToken);
  document.querySelector("#dashboard-source").textContent = connected ? "Connected Google Sheets · last loaded data" : "Browser preview · snapshots and local records";
  document.querySelector("#dashboard-source-detail").textContent = connected ? "Data loaded from Google Sheets at sign-in" : "Imported snapshots and browser-local changes";
  document.querySelector("#dashboard-source-badge").textContent = connected ? "Connected" : "Preview";
  document.querySelector("#dashboard-period-description").textContent = monitoringPeriodDescription(range);
  document.querySelector("#dashboard-examination-source-count").textContent = `${fabSheetRecords.length.toLocaleString()} rows loaded`;
  document.querySelector("#dashboard-weighbridge-source-count").textContent = `${weighbridgeSheetRecords.length.toLocaleString()} rows loaded`;
  document.querySelector("#dashboard-permit-source-count").textContent = `${manualPermitRecords.length.toLocaleString()} applications loaded`;
  const missingDates = [
    ["examination", fabSheetRecords.filter((record) => monitoringDate(record.column0) === null).length],
    ["permit", manualPermitRecords.filter((record) => monitoringDate(record.applicationDate) === null).length],
    ["weighbridge", weighbridgeSheetRecords.filter((record) => monitoringDate(record.column0) === null).length]
  ];
  document.querySelector("#dashboard-date-note").textContent =
    `Dates use Manila time: examination Date Filed, permit Application Date, and weighbridge Date In. ${range ? "Records with missing or invalid dates are excluded from this period" : "All-time totals and the status chart include undated records; the activity chart and recent records exclude them"}: ${missingDates.map(([label, count]) => `${count.toLocaleString()} ${label}`).join(", ")}. Dashboard filters are separate from the monitoring pages.`;
}

const chartColors = ["#5277e4", "#39a37c", "#e5a84e", "#8c6bd1", "#e07872", "#44a8bd", "#74859c", "#bb7eae", "#91a84e"];
const chartPeriods = {
  monthly: { count: 12, label: "Monthly totals in the reporting period", format: (year, period) => new Date(Date.UTC(year, period - 1, 1)).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }) },
  quarterly: { count: 4, label: "Quarterly totals in the reporting period", format: (year, period) => `Q${period}` },
  semiannual: { count: 2, label: "Semi-annual totals in the reporting period", format: (year, period) => `H${period}` },
  annual: { count: 1, label: "Annual totals in the reporting period", format: (year) => String(year) }
};
let selectedChartPeriod = "monthly";
let selectedDashboardAnalytics = "examinations";

function getSnapshotRows(records, dateKey, valueKey = null) {
  const range = dashboardRange();
  return records.map((record) => {
    const dateValue = record[dateKey];
    const timestamp = monitoringDate(dateValue);
    const text = valueKey ? String(record[valueKey] ?? "").trim() : "";
    if (timestamp === null || !monitoringDateInRange(dateValue, range) ||
        (valueKey && (!text || !Number.isFinite(Number(text))))) return null;
    return {
      date: new Date(timestamp),
      value: valueKey ? Number(text) : 1
    };
  }).filter(Boolean);
}

function bucketForDate(date, period) {
  const month = date.getUTCMonth();
  if (period === "monthly") return month + 1;
  if (period === "quarterly") return Math.floor(month / 3) + 1;
  if (period === "semiannual") return Math.floor(month / 6) + 1;
  return 1;
}

function getChartSeries(period, metric) {
  const rows = metric === "examinations"
    ? getSnapshotRows(fabSheetRecords, "column0")
    : metric === "permits" ? getSnapshotRows(manualPermitRecords, "applicationDate")
    : getSnapshotRows(weighbridgeSheetRecords, "column0", metric === "cargo" ? "column14" : null);
  if (metric === "cargo") rows.forEach((row) => {
    row.value /= 1000;
  });
  const periodConfig = chartPeriods[period];
  const range = dashboardRange();
  const years = [...new Set(rows.map(({ date }) => date.getUTCFullYear()))].sort((a, b) => a - b);
  const buckets = [];
  years.forEach((year) => {
    for (let index = 1; index <= periodConfig.count; index += 1) {
      const months = 12 / periodConfig.count;
      const start = Date.UTC(year, (index - 1) * months, 1);
      const end = Date.UTC(year, index * months, 0);
      if (range && (end < range.start || start > range.end)) continue;
      const value = rows.reduce((total, row) =>
        total + (row.date.getUTCFullYear() === year && bucketForDate(row.date, period) === index ? row.value : 0), 0);
      buckets.push({
        label: period === "annual" ? periodConfig.format(year) : `${periodConfig.format(year, index)} '${String(year).slice(-2)}`,
        value
      });
    }
  });
  return buckets;
}

function renderBarChart() {
  const period = selectedChartPeriod;
  const metric = document.querySelector("#chart-metric").value;
  const series = getChartSeries(period, metric);
  const title = chartPeriods[period].label;
  document.querySelector("#bar-chart-subtitle").textContent = title;
  if (!series.length) {
    document.querySelector("#bar-chart").innerHTML = '<p class="dashboard-empty">No dated data for this measure and period.</p>';
    return;
  }
  const width = Math.max(520, series.length * 52);
  const height = 228;
  const left = 44;
  const right = 10;
  const top = 14;
  const bottom = 42;
  const chartHeight = height - top - bottom;
  const chartWidth = width - left - right;
  const maxValue = Math.max(1, ...series.map((item) => item.value));
  const axisMax = Math.ceil(maxValue / (metric === "cargo" ? 100 : 10)) * (metric === "cargo" ? 100 : 10) || 1;
  const ticks = 4;
  const grid = Array.from({ length: ticks + 1 }, (_, index) => {
    const y = top + (chartHeight / ticks) * index;
    const value = axisMax - (axisMax / ticks) * index;
    return `<line x1="${left}" y1="${y}" x2="${width - right}" y2="${y}" class="chart-gridline"/><text x="${left - 7}" y="${y + 3}" text-anchor="end" class="chart-axis-label">${escapeHtml(value.toLocaleString("en-US", { maximumFractionDigits: 1 }))}</text>`;
  }).join("");
  const slot = chartWidth / Math.max(1, series.length);
  const barWidth = Math.min(28, slot * .58);
  const bars = series.map((item, index) => {
    const barHeight = (item.value / axisMax) * chartHeight;
    const x = left + slot * index + (slot - barWidth) / 2;
    const y = top + chartHeight - barHeight;
    const label = metric === "cargo" ? item.value.toLocaleString("en-US", { maximumFractionDigits: 1 }) : item.value.toLocaleString();
    return `<rect x="${x}" y="${y}" width="${barWidth}" height="${Math.max(0, barHeight)}" rx="3" fill="#5277e4"><title>${escapeHtml(item.label)}: ${escapeHtml(label)}</title></rect><text x="${x + barWidth / 2}" y="${height - 15}" text-anchor="middle" class="chart-axis-label">${escapeHtml(item.label)}</text>`;
  }).join("");
  const unit = metric === "cargo" ? "MT" : "records";
  const metricLabel = chartMetricLabel(metric);
  const accessibleSummary = `${title}. ${metricLabel}. ${series.map((item) => `${item.label}: ${item.value.toLocaleString()}`).join("; ")} ${unit}.`;
  document.querySelector("#bar-chart").innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(accessibleSummary)}"><title>${escapeHtml(accessibleSummary)}</title>${grid}${bars}</svg>`;
}

function chartMetricLabel(metric) {
  return {
    examinations: "Examination rows",
    permits: "Manual permits",
    trips: "Weighbridge slips",
    cargo: "Net cargo in metric tons"
  }[metric] || "Records";
}

function renderLineChart() {
  const period = selectedChartPeriod;
  const metric = document.querySelector("#chart-metric").value;
  const series = getChartSeries(period, metric);
  const title = chartPeriods[period].label;
  const metricLabel = chartMetricLabel(metric);
  document.querySelector("#analytics-line-chart-subtitle").textContent = `${metricLabel} · ${title}`;
  if (!series.length) {
    document.querySelector("#dashboard-line-chart").innerHTML = '<p class="dashboard-empty">No dated data for this measure and period.</p>';
    return;
  }
  const width = Math.max(520, series.length * 52);
  const height = 228;
  const left = 44;
  const right = 10;
  const top = 14;
  const bottom = 42;
  const chartHeight = height - top - bottom;
  const chartWidth = width - left - right;
  const maxValue = Math.max(1, ...series.map((item) => item.value));
  const axisStep = metric === "cargo" ? 100 : 10;
  const axisMax = Math.ceil(maxValue / axisStep) * axisStep || 1;
  const ticks = 4;
  const grid = Array.from({ length: ticks + 1 }, (_, index) => {
    const y = top + (chartHeight / ticks) * index;
    const value = axisMax - (axisMax / ticks) * index;
    return `<line x1="${left}" y1="${y}" x2="${width - right}" y2="${y}" class="chart-gridline"/><text x="${left - 7}" y="${y + 3}" text-anchor="end" class="chart-axis-label">${escapeHtml(value.toLocaleString("en-US", { maximumFractionDigits: 1 }))}</text>`;
  }).join("");
  const slot = chartWidth / Math.max(1, series.length);
  const points = series.map((item, index) => ({
    x: left + slot * index + slot / 2,
    y: top + chartHeight - (item.value / axisMax) * chartHeight
  }));
  const line = `<polyline class="dashboard-chart-line" points="${points.map(({ x, y }) => `${x},${y}`).join(" ")}" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const markers = series.map((item, index) => {
    const { x, y } = points[index];
    const value = item.value.toLocaleString("en-US", { maximumFractionDigits: metric === "cargo" ? 1 : 0 });
    return `<circle class="dashboard-chart-point" cx="${x}" cy="${y}" r="3.5"><title>${escapeHtml(item.label)}: ${escapeHtml(value)}</title></circle><text x="${x}" y="${height - 15}" text-anchor="middle" class="chart-axis-label">${escapeHtml(item.label)}</text>`;
  }).join("");
  const unit = metric === "cargo" ? "metric tons" : "records";
  const accessibleSummary = `${title}. ${metricLabel}. ${series.map((item) => `${item.label}: ${item.value.toLocaleString()}`).join("; ")} ${unit}.`;
  document.querySelector("#dashboard-line-chart").innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(accessibleSummary)}"><title>${escapeHtml(accessibleSummary)}</title>${grid}${line}${markers}</svg>`;
}

function weighbridgeDataStatus(record) {
  const tareOut = String(record.column13 || "").trim();
  const netWeightText = String(record.column14 ?? "").trim();
  if (!tareOut) return "Missing tare-out";
  if (!netWeightText || !Number.isFinite(Number(netWeightText))) return "Missing/invalid net weight";
  return "Complete";
}

function renderDashboardPie(pieSelector, legendSelector, values, description, emptyMessage) {
  const pie = document.querySelector(pieSelector);
  const legend = document.querySelector(legendSelector);
  const entries = values.filter(([, count]) => count > 0);
  const total = entries.reduce((sum, [, count]) => sum + count, 0);
  if (!total) {
    pie.style.background = "var(--line)";
    pie.setAttribute("aria-label", emptyMessage);
    legend.innerHTML = `<p class="dashboard-empty">${escapeHtml(emptyMessage)}</p>`;
    return;
  }
  let offset = 0;
  const segments = entries.map(([, count], index) => {
    const start = offset;
    offset += count / total * 100;
    return `${chartColors[index % chartColors.length]} ${start}% ${offset}%`;
  });
  pie.style.background = `conic-gradient(${segments.join(", ")})`;
  pie.setAttribute("aria-label", `${description}: ${entries.map(([label, count]) => `${label}, ${count}`).join("; ")}`);
  legend.innerHTML = entries.map(([label, count], index) =>
    `<div class="pie-legend-item"><span class="pie-swatch" style="--swatch-color:${chartColors[index % chartColors.length]}"></span><span class="pie-legend-label" title="${escapeHtml(label)}">${escapeHtml(label)}</span><strong>${count.toLocaleString()} · ${(count / total * 100).toFixed(1)}%</strong></div>`).join("");
}

function renderStatusPie() {
  const statusCounts = new Map();
  const range = dashboardRange();
  const permitsMode = selectedDashboardAnalytics === "permits";
  const weighbridgeMode = selectedDashboardAnalytics === "weighbridge";
  const records = permitsMode
    ? manualPermitRecords.filter((record) => monitoringDateInRange(record.applicationDate, range))
    : weighbridgeMode
    ? weighbridgeSheetRecords.filter((record) => monitoringDateInRange(record.column0, range))
    : fabSheetRecords.filter((record) => monitoringDateInRange(record.column0, range));
  const subject = permitsMode ? "Manual permit" : weighbridgeMode ? "Weighbridge" : "Examination";
  const statusLabel = weighbridgeMode ? "data status" : "status";
  const recordLabel = permitsMode ? "applications" : weighbridgeMode ? "slips" : "rows";
  document.querySelector("#analytics-status-title").textContent = `${subject} ${statusLabel} (pie chart)`;
  document.querySelector("#analytics-status-subtitle").textContent =
    `${recordLabel.charAt(0).toUpperCase()}${recordLabel.slice(1)} in the selected reporting period`;
  records.forEach((record) => {
    const status = permitsMode
      ? String(record.status || "").trim() || "Unspecified"
      : weighbridgeMode ? weighbridgeDataStatus(record)
      : String(record.column32 || "").trim() || "Unspecified";
    statusCounts.set(status, (statusCounts.get(status) || 0) + 1);
  });
  const entries = [...statusCounts.entries()].sort((a, b) => b[1] - a[1]);
  const emptyMessage = `No ${subject.toLowerCase()} ${permitsMode ? "applications" : weighbridgeMode ? "slips" : "records"} in this period.`;
  renderDashboardPie("#status-pie", "#status-legend", entries, `${subject} status breakdown`, emptyMessage);
}

function renderDashboardBreakdowns() {
  const range = dashboardRange();
  const permitsMode = selectedDashboardAnalytics === "permits";
  const weighbridgeMode = selectedDashboardAnalytics === "weighbridge";
  const records = permitsMode
    ? manualPermitRecords.filter((record) => monitoringDateInRange(record.applicationDate, range))
    : weighbridgeMode
    ? weighbridgeSheetRecords.filter((record) => monitoringDateInRange(record.column0, range))
    : fabSheetRecords.filter((record) => monitoringDateInRange(record.column0, range));
  const categoryCounts = new Map();
  const statusCounts = new Map();
  let missingCategoryCount = 0;
  records.forEach((record) => {
    const category = String(permitsMode ? record.permitType || "" : weighbridgeMode ? record.column6 || "" : record.column3 || "").trim();
    if (category) {
      const key = category.toLowerCase();
      const entry = categoryCounts.get(key) || { name: category, count: 0 };
      entry.count += 1;
      categoryCounts.set(key, entry);
    } else {
      missingCategoryCount += 1;
    }
    const status = permitsMode
      ? String(record.status || "").trim() || "Unspecified"
      : weighbridgeMode ? weighbridgeDataStatus(record)
      : String(record.column32 || "").trim() || "Unspecified";
    statusCounts.set(status, (statusCounts.get(status) || 0) + 1);
  });
  const categories = [...categoryCounts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  if (missingCategoryCount) categories.push({
    name: permitsMode ? "Permit type not specified" : "Company not specified",
    count: missingCategoryCount
  });
  const statuses = [...statusCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const subject = permitsMode ? "manual permit applications" : weighbridgeMode ? "weighbridge slips" : "examination entries";
  const categoryPlural = permitsMode ? "permit types" : "companies";
  const recordPlural = permitsMode ? "applications" : weighbridgeMode ? "slips" : "entries";
  document.querySelector("#dashboard-analytics-title").textContent =
    permitsMode ? "Manual permit analytics" : weighbridgeMode ? "Weighbridge analytics" : "Examination analytics";
  document.querySelector("#dashboard-analytics-period").textContent =
    `${monitoringPeriodDescription(range)} · Counts reflect ${subject} in this period.`;
  document.querySelector("#analytics-category-title").textContent =
    permitsMode ? "Applications by permit type" : weighbridgeMode ? "Slips by company" : "Entries by company";
  document.querySelector("#analytics-category-column").textContent = permitsMode ? "Permit type" : "Company";
  document.querySelector("#analytics-category-table").setAttribute("aria-label",
    permitsMode ? "Manual permit applications by permit type" :
      weighbridgeMode ? "Weighbridge slips by company" : "Examination entries by company");
  document.querySelector("#analytics-category-summary").textContent =
    `${categoryCounts.size.toLocaleString()} ${categoryPlural} · ${records.length.toLocaleString()} ${recordPlural}`;
  document.querySelector("#analytics-category-counts").innerHTML = categories.length
    ? categories.map(({ name, count }) => `<tr><td>${escapeHtml(name)}</td><td>${count.toLocaleString()}</td></tr>`).join("")
    : `<tr><td class="empty-cell" colspan="2">No ${subject} in this period.</td></tr>`;
  document.querySelector("#analytics-status-summary").textContent =
    `${records.length.toLocaleString()} ${recordPlural} across ${statuses.length.toLocaleString()} ${weighbridgeMode ? "data statuses" : "statuses"}`;
  document.querySelector("#analytics-status-table-title").textContent =
    permitsMode ? "Applications by status" : weighbridgeMode ? "Slips by data status" : "Entries by status";
  document.querySelector("#analytics-status-table").setAttribute("aria-label",
    `${permitsMode ? "Manual permit applications" : weighbridgeMode ? "Weighbridge slips" : "Examination entries"} by ${weighbridgeMode ? "data status" : "status"}`);
  document.querySelector("#analytics-status-counts").innerHTML = statuses.length
    ? statuses.map(([status, count]) => `<tr><td>${escapeHtml(status)}</td><td>${count.toLocaleString()}</td></tr>`).join("")
    : `<tr><td class="empty-cell" colspan="2">No ${subject} in this period.</td></tr>`;
}

function renderDashboardCharts() {
  renderBarChart();
  renderLineChart();
  renderStatusPie();
  renderDashboardBreakdowns();
}

function openDashboardAnalytics(mode) {
  selectedDashboardAnalytics = mode;
  document.querySelector("#chart-metric").value =
    mode === "permits" ? "permits" : mode === "weighbridge" ? "trips" : "examinations";
  renderDashboardCharts();
  document.querySelector("#dashboard-analytics").scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderUsers() {
  const query = document.querySelector("#user-search").value.trim().toLowerCase();
  const filtered = users.filter((user) =>
    [user.name, user.username || "", user.email, user.position, user.status].some((value) => value.toLowerCase().includes(query))
  );
  document.querySelector("#users-table tbody").innerHTML = filtered.length
    ? filtered.map((user) => {
      const index = users.indexOf(user);
      const editButton = user.status === "Pending setup"
        ? `<button class="button button-outline user-row-action" type="button" data-edit-user="${index}">Set up</button>`
        : renderIconActionButton("edit", "Edit user", `data-edit-user="${index}"`);
      return `<tr><td>${escapeHtml(user.name)}</td><td>${escapeHtml(user.username || "Not set")}</td><td>${escapeHtml(user.position)}</td><td>${statusMarkup(user.status)}</td><td>${escapeHtml(user.created)}</td><td><div class="user-row-actions">${editButton}${renderIconActionButton("delete", "Delete user", `data-delete-user="${index}"`, true)}</div></td></tr>`;
    }).join("")
    : `<tr><td class="empty-cell" colspan="6">No matching users found.</td></tr>`;
  document.querySelector("#user-count").textContent = `${filtered.length} ${filtered.length === 1 ? "user" : "users"}`;
  document.querySelector("#user-table-summary").textContent = `Showing ${filtered.length} of ${users.length} sample users`;
}

const manualPermitIssuedFilter = "__issued_completed__";
const manualPermitIssuedStatuses = ["Issued", "Completed"];
const manualPermitSummaryStatuses = {
  review: "Pending Staff Review",
  approved: "Approved",
  rejected: "Rejected",
  amended: "Returned"
};

function buildManualPermitFilters() {
  const config = window.EAD_MANUAL_PERMIT;
  document.querySelector("#manual-permit-type-filter").innerHTML =
    `<option value="">All permit types</option>${config.permitTypes.map((type) => `<option value="${escapeHtml(type)}">${escapeHtml(type)}</option>`).join("")}`;
  document.querySelector("#manual-permit-status-filter").innerHTML =
    `<option value="">All statuses</option><option value="${manualPermitIssuedFilter}">Issued / Completed</option>${config.statuses.map((status) => `<option value="${escapeHtml(status)}">${escapeHtml(status)}</option>`).join("")}`;
}

function getFilteredManualPermitRecords() {
  const query = document.querySelector("#manual-permit-search").value.trim().toLowerCase();
  const permitType = document.querySelector("#manual-permit-type-filter").value;
  const status = document.querySelector("#manual-permit-status-filter").value;
  const range = manualPermitMonitoringRange();
  return manualPermitRecords
    .filter((record) => monitoringDateInRange(record.applicationDate, range))
    .filter((record) => Object.values(record).some((value) => String(value ?? "").toLowerCase().includes(query)))
    .filter((record) => (!permitType || record.permitType === permitType) &&
      (!status || (status === manualPermitIssuedFilter ? manualPermitIssuedStatuses.includes(record.status) : record.status === status)))
    .sort((left, right) => String(right.submittedAt || right.applicationDate).localeCompare(String(left.submittedAt || left.applicationDate)));
}

function renderManualPermits() {
  const filtered = getFilteredManualPermitRecords();
  const range = manualPermitMonitoringRange();
  const periodRecords = manualPermitRecords.filter((record) => monitoringDateInRange(record.applicationDate, range));
  const pendingCount = periodRecords.filter((record) => record.status === "Pending Staff Review").length;
  const approvedCount = periodRecords.filter((record) => record.status === "Approved").length;
  const rejectedCount = periodRecords.filter((record) => record.status === "Rejected").length;
  const amendedCount = periodRecords.filter((record) => record.status === "Returned").length;
  document.querySelector("#manual-permit-total").textContent = periodRecords.length.toLocaleString();
  document.querySelector("#manual-permit-pending").textContent = pendingCount.toLocaleString();
  document.querySelector("#manual-permit-approved").textContent = approvedCount.toLocaleString();
  document.querySelector("#manual-permit-rejected").textContent = rejectedCount.toLocaleString();
  document.querySelector("#manual-permit-amended").textContent = amendedCount.toLocaleString();
  const typeCounts = new Map(window.EAD_MANUAL_PERMIT.permitTypes.map((type) => [type, 0]));
  periodRecords.forEach(({ permitType }) => {
    if (typeCounts.has(permitType)) typeCounts.set(permitType, typeCounts.get(permitType) + 1);
  });
  document.querySelectorAll("[data-manual-permit-type-count]").forEach((counter) => {
    counter.textContent = typeCounts.get(counter.dataset.manualPermitTypeCount).toLocaleString();
  });
  const typeFilter = document.querySelector("#manual-permit-type-filter").value;
  const statusFilter = document.querySelector("#manual-permit-status-filter").value;
  const search = document.querySelector("#manual-permit-search").value.trim();
  document.querySelectorAll("[data-manual-permit-summary]").forEach((button) => {
    const filter = button.dataset.manualPermitSummary;
    const selected = !search && (
      filter === "all" ? !typeFilter && !statusFilter :
      filter === "type" ? !statusFilter && typeFilter === button.dataset.permitType :
      !typeFilter && statusFilter === manualPermitSummaryStatuses[filter]
    );
    button.setAttribute("aria-pressed", String(selected));
  });
  document.querySelector("#manual-permit-count").textContent = `${filtered.length} ${filtered.length === 1 ? "record" : "records"}`;
  const missingDates = range ? manualPermitRecords.filter((record) => monitoringDate(record.applicationDate) === null).length : 0;
  document.querySelector("#manual-permit-period-note").textContent =
    `${monitoringPeriodDescription(range)} · ${filtered.length.toLocaleString()} ${filtered.length === 1 ? "transaction" : "transactions"}${missingDates ? ` · ${missingDates.toLocaleString()} ${missingDates === 1 ? "record" : "records"} with missing or invalid application dates excluded` : ""}. Based on Application Date; summary cards reflect the selected period.`;
  document.querySelector("#manual-permit-source").textContent = isSheetsConnected() && eadSessionToken
    ? "Connected Google Sheets"
    : "Browser-local preview";
  document.querySelector("#manual-permit-table tbody").innerHTML = filtered.length
    ? filtered.map((record) => `
      <tr>
        <td>${escapeHtml(record.applicationDate || "—")}</td>
        <td>${escapeHtml(`${record.permitType || ""} · ${record.scope || ""}`)}</td>
        <td>${escapeHtml(record.controlNumber || "Pending")}</td>
        <td>${escapeHtml(record.enterprise || "—")}</td>
        <td>${escapeHtml(record.documentReferenceNumber || "—")}</td>
        <td>${monitoringStatusMarkup(record.status)}</td>
        <td>${escapeHtml(record.validUntil || "—")}</td>
        <td class="record-actions">
          ${renderIconActionButton("view", "View application", `data-manual-permit-action="view" data-record-id="${escapeHtml(record.recordId)}"`)}
          ${record.status === "Pending Staff Review"
            ? renderIconActionButton("review", "Review application", `data-manual-permit-action="process" data-record-id="${escapeHtml(record.recordId)}"`)
            : renderIconActionButton("edit", "Edit application", `data-manual-permit-action="edit" data-record-id="${escapeHtml(record.recordId)}"`)}
          ${renderIconActionButton("delete", "Delete application", `data-manual-permit-action="delete" data-record-id="${escapeHtml(record.recordId)}"`, true)}
        </td>
      </tr>`).join("")
    : `<tr><td class="empty-cell" colspan="8">No manual permit applications or records found.</td></tr>`;
}

function exportManualPermits() {
  const columns = [
    ["recordId", "Tracking number"],
    ["applicationDate", "Application date"],
    ["permitType", "Permit type"],
    ["purpose", "Purpose"],
    ["purposeOther", "Other purpose"],
    ["scope", "Applicant type"],
    ["clientName", "Client name"],
    ["clientEmail", "Client email"],
    ["officialNameAndSignature", "Authorized Official Name and Signature"],
    ["clientPhone", "Client phone"],
    ["controlNumber", "EAD control number"],
    ["enterprise", "Enterprise"],
    ["commodityDescription", "Commodity description"],
    ["supplierOrConsignee", "Supplier / shipper / consignee"],
    ["partyAddress", "Supplier / consignee address"],
    ["containerTruckCount", "Number of containers / trucks"],
    ["bringClassification", "PBI / PBO classification"],
    ["bringPurposes", "PBI / PBO purpose / intended use"],
    ["bringPurposeOther", "Other PBI / PBO purpose"],
    ["ttcbwPboNumber", "TTCBW return PBO number"],
    ["ttncbwPboNumber", "TTNCBW return PBO number"],
    ["documentReferenceNumber", "Document reference number"],
    ["transferType", "Transfer type"],
    ["transferAttachmentTypes", "Transfer attachment types"],
    ["quantity", "Quantity"],
    ["unitOfMeasure", "Unit of measure"],
    ["attachmentTypes", "Attachment types"],
    ["itemDollarValues", "Unit / item values in USD (commodity order)"],
    ["itemPesoValues", "Total / item values in PHP (commodity order)"],
    ["pesoValue", "Previous application total in pesos"],
    ["dollarValue", "Previous application total in dollars"],
    ["encoder", "Reviewed By"],
    ["recommendedBy", "Recommended by"],
    ["approver", "Approved by"],
    ["status", "Status"],
    ["remarks", "Remarks"],
    ["recommendedDate", "Date recommended"],
    ["approvedDate", "Date approved"],
    ["validUntil", "Date valid until"],
    ["submittedAt", "Submitted at"]
  ];
  const csvCell = (value) => {
    let text = String(value ?? "");
    if (/^[\t\r ]*[=+\-@]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csv = [
    columns.map(([, label]) => csvCell(label)).join(","),
    ...getFilteredManualPermitRecords().map((record) => columns.map(([key]) => csvCell(record[key])).join(","))
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "manual-permit-records.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderExaminerSchedule() {
  const dateInput = document.querySelector("#examiner-schedule-date");
  if (!dateInput.value) dateInput.value = getLocalDateValue();
  const selectedDate = dateInput.value;
  const dailyRecords = examinerSchedules
    .filter((record) => record.shiftDate === selectedDate)
    .sort((left, right) =>
      examinerScheduleConfig.shifts.indexOf(left.shiftSchedule) - examinerScheduleConfig.shifts.indexOf(right.shiftSchedule) ||
      left.employeeName.localeCompare(right.employeeName)
    );
  document.querySelector("#examiner-schedule-total").textContent = dailyRecords.length.toLocaleString();
  document.querySelector("#examiner-schedule-on-duty").textContent =
    dailyRecords.filter((record) => record.dutyStatus === "Scheduled").length.toLocaleString();
  document.querySelector("#examiner-schedule-relievers").textContent =
    dailyRecords.filter((record) => record.dutyStatus === "Reliever").length.toLocaleString();
  document.querySelector("#examiner-schedule-on-leave").textContent =
    dailyRecords.filter((record) => record.dutyStatus === "On Leave").length.toLocaleString();
  document.querySelector("#examiner-schedule-source").textContent =
    isSheetsConnected() && eadSessionToken ? "Connected Google Sheets" : "Browser-local preview";
  document.querySelector("#examiner-schedule-board thead").innerHTML =
    `<tr><th scope="col">Shift schedule</th>${examinerScheduleConfig.areas.map((area) => `<th scope="col">${escapeHtml(area)}</th>`).join("")}</tr>`;
  document.querySelector("#examiner-schedule-board tbody").innerHTML = examinerScheduleConfig.shifts
    .filter((shift) => dailyRecords.some((record) => record.shiftSchedule === shift))
    .map((shift) => {
      const shiftRecords = dailyRecords.filter((record) => record.shiftSchedule === shift);
      return `<tr><th scope="row">${escapeHtml(shift)}</th>${examinerScheduleConfig.areas.map((area) => {
        const assignments = shiftRecords.filter((record) => record.assignedAreas.includes(area));
        return `<td>${assignments.length
          ? assignments.map((record) => `<span class="examiner-assignment"><strong>${escapeHtml(record.employeeName)}</strong><small class="examiner-duty-status ${record.dutyStatus === "On Leave" ? "is-leave" : record.dutyStatus === "Reliever" ? "is-reliever" : ""}">${escapeHtml(record.dutyStatus)}</small></span>`).join("")
          : '<span class="examiner-unassigned">—</span>'}</td>`;
      }).join("")}</tr>`;
    }).join("");

  const query = document.querySelector("#examiner-schedule-search").value.trim().toLowerCase();
  const filtered = examinerSchedules
    .filter((record) => Object.values(record).some((value) =>
      (Array.isArray(value) ? value.join(", ") : String(value ?? "")).toLowerCase().includes(query)
    ))
    .sort((left, right) =>
      right.shiftDate.localeCompare(left.shiftDate) ||
      String(right.createdAt || "").localeCompare(String(left.createdAt || ""))
    );
  document.querySelector("#examiner-schedule-record-count").textContent =
    `${filtered.length} ${filtered.length === 1 ? "assignment" : "assignments"}`;
  document.querySelector("#examiner-schedule-records tbody").innerHTML = filtered.length
    ? filtered.map((record) => `<tr>
      <td>${escapeHtml(record.shiftDate)}</td>
      <td>${escapeHtml(record.employeeName)}</td>
      <td>${escapeHtml(record.shiftSchedule)}</td>
      <td>${escapeHtml(record.assignedAreas.join(", "))}</td>
      <td><span class="examiner-duty-status ${record.dutyStatus === "On Leave" ? "is-leave" : record.dutyStatus === "Reliever" ? "is-reliever" : ""}">${escapeHtml(record.dutyStatus)}</span></td>
      <td class="record-actions">
        ${renderIconActionButton("edit", "Edit assignment", `data-examiner-schedule-action="edit" data-record-id="${escapeHtml(record.recordId)}"`)}
        ${renderIconActionButton("delete", "Delete assignment", `data-examiner-schedule-action="delete" data-record-id="${escapeHtml(record.recordId)}"`, true)}
      </td>
    </tr>`).join("")
    : `<tr><td class="empty-cell" colspan="6">No examiner schedule assignments found.</td></tr>`;
}

function renderPublicExaminerSchedule(message = "") {
  const dateInput = document.querySelector("#public-examiner-schedule-date");
  if (!dateInput.value) dateInput.value = getLocalDateValue();
  const selectedDate = dateInput.value;
  const dailyRecords = publicExaminerSchedules
    .filter((record) => record.shiftDate === selectedDate &&
      ["Scheduled", "Reliever"].includes(record.dutyStatus))
    .sort((left, right) =>
      examinerScheduleConfig.shifts.indexOf(left.shiftSchedule) - examinerScheduleConfig.shifts.indexOf(right.shiftSchedule) ||
      left.employeeName.localeCompare(right.employeeName)
    );
  document.querySelector("#public-examiner-schedule-table thead").innerHTML =
    `<tr><th scope="col">Shift schedule</th>${examinerScheduleConfig.areas.map((area) => `<th scope="col">${escapeHtml(area)}</th>`).join("")}</tr>`;
  document.querySelector("#public-examiner-schedule-table tbody").innerHTML = examinerScheduleConfig.shifts
    .filter((shift) => dailyRecords.some((record) => record.shiftSchedule === shift))
    .map((shift) => {
      const shiftRecords = dailyRecords.filter((record) => record.shiftSchedule === shift);
      return `<tr><th scope="row">${escapeHtml(shift)}</th>${examinerScheduleConfig.areas.map((area) => {
        const assignments = shiftRecords.filter((record) => record.assignedAreas.includes(area));
        return `<td>${assignments.length
          ? assignments.map((record) => `<span class="examiner-assignment"><strong>${escapeHtml(record.employeeName)}</strong><small class="examiner-duty-status ${record.dutyStatus === "Reliever" ? "is-reliever" : ""}">${escapeHtml(record.dutyStatus)}</small></span>`).join("")
          : '<span class="examiner-unassigned">—</span>'}</td>`;
      }).join("")}</tr>`;
    }).join("");
  document.querySelector("#public-examiner-schedule-status").textContent = message ||
    (dailyRecords.length
      ? `${dailyRecords.length} examiner ${dailyRecords.length === 1 ? "assignment is" : "assignments are"} posted for ${selectedDate}.`
      : `No examiner assignments have been posted for ${selectedDate}.`);
  document.querySelector("#public-examiner-schedule-source").textContent = publicExaminerScheduleSource;
}

function readLocalPublicExaminerSchedules() {
  const savedSchedules = window.localStorage.getItem(examinerScheduleConfig.storageKey);
  if (savedSchedules === null) return [];
  const parsedSchedules = JSON.parse(savedSchedules);
  const valid = Array.isArray(parsedSchedules) && parsedSchedules.every((record) =>
    record && typeof record.recordId === "string" &&
    examinerScheduleConfig.employees.includes(record.employeeName) &&
    /^\d{4}-\d{2}-\d{2}$/.test(record.shiftDate) &&
    examinerScheduleConfig.shifts.includes(record.shiftSchedule) &&
    examinerScheduleConfig.statuses.includes(record.dutyStatus) &&
    Array.isArray(record.assignedAreas) &&
    record.assignedAreas.length > 0 &&
    record.assignedAreas.every((area) => examinerScheduleConfig.areas.includes(area))
  );
  if (!valid) throw new Error("Saved examiner schedules have an invalid format.");
  return parsedSchedules;
}

async function refreshPublicExaminerSchedule() {
  const requestId = ++publicExaminerScheduleLoadId;
  const shiftDate = document.querySelector("#public-examiner-schedule-date").value || getLocalDateValue();
  document.querySelector("#public-examiner-schedule-date").value = shiftDate;
  document.querySelector("#public-examiner-schedule-source").textContent = "Loading schedule...";
  renderPublicExaminerSchedule("Loading examiner assignments...");
  try {
    if (isSheetsConnected()) {
      const result = await window.EADSheets.send("getPublicExaminerSchedule", { shiftDate });
      if (requestId !== publicExaminerScheduleLoadId) return;
      if (result.shiftDate !== shiftDate || !Array.isArray(result.records)) {
        throw new Error("The published schedule response has an invalid format.");
      }
      publicExaminerSchedules = result.records;
      publicExaminerScheduleSource = "Published EAD schedule";
    } else {
      publicExaminerSchedules = readLocalPublicExaminerSchedules();
      publicExaminerScheduleSource = "Browser preview · not shared";
    }
    if (requestId === publicExaminerScheduleLoadId) renderPublicExaminerSchedule();
  } catch (error) {
    if (requestId !== publicExaminerScheduleLoadId) return;
    publicExaminerSchedules = [];
    publicExaminerScheduleSource = "Unavailable";
    renderPublicExaminerSchedule(`Examiner schedule could not be loaded: ${error.message}`);
  }
}

function buildExaminerScheduleForm() {
  const form = document.querySelector("#examiner-schedule-form");
  form.elements.namedItem("employeeName").innerHTML = `<option value="">Select examiner</option>${examinerScheduleConfig.employees.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join("")}`;
  form.elements.namedItem("shiftSchedule").innerHTML = `<option value="">Select shift</option>${examinerScheduleConfig.shifts.map((shift) => `<option value="${escapeHtml(shift)}">${escapeHtml(shift)}</option>`).join("")}`;
  form.elements.namedItem("dutyStatus").innerHTML = `<option value="">Select duty status</option>${examinerScheduleConfig.statuses.map((status) => `<option value="${escapeHtml(status)}">${escapeHtml(status)}</option>`).join("")}`;
  document.querySelector("#examiner-schedule-areas").innerHTML = examinerScheduleConfig.areas.map((area) =>
    `<label class="examiner-area-option"><input name="assignedAreas" type="checkbox" value="${escapeHtml(area)}"><span>${escapeHtml(area)}</span></label>`
  ).join("");
}

const examinerScheduleModal = document.querySelector("#examiner-schedule-modal");
const examinerScheduleForm = document.querySelector("#examiner-schedule-form");

function closeExaminerScheduleModal() {
  examinerScheduleModal.classList.add("is-hidden");
  examinerScheduleForm.reset();
}

function openExaminerScheduleModal(record = null) {
  examinerScheduleForm.reset();
  examinerScheduleForm.elements.namedItem("recordId").value = record?.recordId || "";
  examinerScheduleForm.elements.namedItem("employeeName").value = record?.employeeName || "";
  examinerScheduleForm.elements.namedItem("shiftDate").value = record?.shiftDate || document.querySelector("#examiner-schedule-date").value || getLocalDateValue();
  examinerScheduleForm.elements.namedItem("shiftSchedule").value = record?.shiftSchedule || "";
  examinerScheduleForm.elements.namedItem("dutyStatus").value = record?.dutyStatus || "Scheduled";
  const selectedAreas = new Set(record?.assignedAreas || []);
  examinerScheduleForm.querySelectorAll('input[name="assignedAreas"]').forEach((checkbox) => {
    checkbox.checked = selectedAreas.has(checkbox.value);
  });
  document.querySelector("#examiner-schedule-modal-title").textContent =
    record ? "Edit schedule assignment" : "Add schedule assignment";
  document.querySelector("#examiner-schedule-save").textContent =
    record ? "Save changes" : "Save assignment";
  examinerScheduleModal.classList.remove("is-hidden");
  examinerScheduleForm.elements.namedItem("employeeName").focus();
}

async function handleExaminerScheduleSave(event) {
  event.preventDefault();
  const formData = new FormData(examinerScheduleForm);
  const recordId = String(formData.get("recordId") || "");
  const assignedAreas = formData.getAll("assignedAreas").map((area) => String(area));
  if (!assignedAreas.length) {
    showToast("Select at least one assigned area.");
    examinerScheduleForm.querySelector('input[name="assignedAreas"]').focus();
    return;
  }
  const record = {
    employeeName: String(formData.get("employeeName") || "").trim(),
    shiftDate: String(formData.get("shiftDate") || "").trim(),
    shiftSchedule: String(formData.get("shiftSchedule") || "").trim(),
    dutyStatus: String(formData.get("dutyStatus") || "").trim(),
    assignedAreas
  };
  const saveButton = document.querySelector("#examiner-schedule-save");
  saveButton.disabled = true;
  try {
    if (isSheetsConnected()) {
      const result = await sendDatabaseRequest("saveExaminerSchedule", { recordId, record });
      record.recordId = result.recordId;
      record.createdAt = result.createdAt;
      if (!record.recordId) throw new Error("The database did not confirm the examiner schedule assignment.");
    } else {
      record.recordId = recordId || `examiner-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      record.createdAt = examinerSchedules.find((item) => item.recordId === recordId)?.createdAt || new Date().toISOString();
    }
    const updatedSchedules = recordId
      ? examinerSchedules.map((item) => item.recordId === recordId ? record : item)
      : [record, ...examinerSchedules];
    if (!isSheetsConnected()) {
      window.localStorage.setItem(examinerScheduleConfig.storageKey, JSON.stringify(updatedSchedules));
    }
    examinerSchedules = updatedSchedules;
    publicExaminerSchedules = updatedSchedules;
    publicExaminerScheduleSource = isSheetsConnected() ? "Published EAD schedule" : "Browser preview · not shared";
    publicExaminerScheduleLoadId += 1;
    document.querySelector("#examiner-schedule-date").value = record.shiftDate;
    closeExaminerScheduleModal();
    renderExaminerSchedule();
    renderPublicExaminerSchedule();
    showToast(recordId ? "Examiner schedule assignment updated." : "Examiner schedule assignment saved.");
  } catch (error) {
    showToast(`Could not save examiner schedule assignment: ${error.message}`);
  } finally {
    saveButton.disabled = false;
  }
}

async function handleExaminerScheduleAction(button) {
  const record = examinerSchedules.find((item) => item.recordId === button.dataset.recordId);
  if (!record) {
    showToast("That examiner schedule assignment could not be found. Refresh the list and try again.");
    return;
  }
  if (button.dataset.examinerScheduleAction === "edit") {
    openExaminerScheduleModal(record);
    return;
  }
  if (button.dataset.examinerScheduleAction !== "delete" ||
      !window.confirm(`Delete the schedule assignment for ${record.employeeName} on ${record.shiftDate}?`)) return;
  try {
    if (isSheetsConnected()) {
      await sendDatabaseRequest("deleteExaminerSchedule", { recordId: record.recordId });
    } else {
      window.localStorage.setItem(
        examinerScheduleConfig.storageKey,
        JSON.stringify(examinerSchedules.filter((item) => item.recordId !== record.recordId))
      );
    }
    examinerSchedules = examinerSchedules.filter((item) => item.recordId !== record.recordId);
    publicExaminerSchedules = examinerSchedules;
    publicExaminerScheduleSource = isSheetsConnected() ? "Published EAD schedule" : "Browser preview · not shared";
    publicExaminerScheduleLoadId += 1;
    renderExaminerSchedule();
    renderPublicExaminerSchedule();
    showToast("Examiner schedule assignment deleted.");
  } catch (error) {
    showToast(`Could not delete examiner schedule assignment: ${error.message}`);
  }
}

async function loadConnectedPortalData(generation = authGeneration) {
  const data = await sendDatabaseRequest("getData");
  if (generation !== authGeneration) return false;
  if (!Array.isArray(data.examination?.records) || !Array.isArray(data.weighbridge?.records)) {
    throw new Error("The database returned an invalid records response.");
  }
  if (data.weighbridge.accreditationSupported !== true || data.weighbridge.records.some((record) =>
    !["", "Unclassified", "Accredited", "Non-accredited"].includes(record.accreditation))) {
    throw new Error("The Apps Script backend must be updated to support per-slip accreditation.");
  }
  if (!Array.isArray(data.examinerSchedules?.records)) {
    throw new Error("The Apps Script backend must be updated to support examiner area assignment schedules.");
  }
  if (!Array.isArray(data.manualPermits?.records)) {
    throw new Error("The Apps Script backend must be updated to support manual permit monitoring.");
  }
  if (!Array.isArray(data.scrapTraderAccreditation?.records)) {
    throw new Error("The Apps Script backend must be updated to support Scrap Trader Accreditation monitoring.");
  }
  if (!Array.isArray(data.manualPermitStaff) || data.manualPermitStaff.some((staff) =>
    !staff || typeof staff.name !== "string" || typeof staff.position !== "string")) {
    throw new Error("The Apps Script backend must be updated to provide eligible manual permit staff.");
  }
  const examinationHeadersMatch = Array.isArray(data.examination.headers) &&
    data.examination.headers.length === fabSheetHeaders.length &&
    data.examination.headers.every((header, index) => header === fabSheetHeaders[index]);
  const weighbridgeHeadersMatch = Array.isArray(data.weighbridge.headers) &&
    data.weighbridge.headers.length === weighbridgeSheetHeaders.length &&
    data.weighbridge.headers.every((header, index) => header === weighbridgeSheetHeaders[index]);
  if (!examinationHeadersMatch || !weighbridgeHeadersMatch) {
    throw new Error("The connected Google Sheets columns do not match this portal’s forms.");
  }
  fabSheetRecords = data.examination.records;
  weighbridgeSheetRecords = data.weighbridge.records;
  examinerSchedules = data.examinerSchedules.records;
  publicExaminerSchedules = examinerSchedules;
  publicExaminerScheduleSource = "Published EAD schedule";
  renderPublicExaminerSchedule();
  manualPermitRecords = data.manualPermits.records;
  scrapTraderRecords = data.scrapTraderAccreditation.records;
  dashboardConnectedDataLoaded = true;
  manualPermitStaff = data.manualPermitStaff;
  weighbridgeCompanyAccreditations = data.accreditations || {};
  currentUser = data.currentUser;
  if (currentUser.position.toLowerCase() === "administrator") users = data.users;
  fabLastControlNumber = getLatestFabControlNumber(fabSheetRecords);
  views.examinations.records = fabSheetRecords;
  views.weighbridge.records = weighbridgeSheetRecords;
  renderOverviewMetrics();
  renderDashboardCharts();
  renderWeighbridgeSummary();
  renderUsers();
  document.querySelector(".examination-note").textContent =
    "New records receive the next control number automatically. Editing changes only the selected permit row. Client email is not stored in the examination record. Changes are saved to Google Sheets.";
  document.querySelector(".weighbridge-note").textContent =
    "Changes are saved to the connected Google Sheets workbook.";
  document.querySelector(".accreditation-note").textContent =
    "Company classifications are saved to the connected Google Sheets workbook.";
  document.querySelector(".account-note").textContent =
    "Account updates are stored in the connected Google Sheets workbook.";
  document.querySelector(".profile-edit-note").textContent =
    "Profile details, photos, and signatures are saved in the staff workbook.";
  document.querySelector(".password-note").textContent =
    "Passwords are stored as salted, iterated hashes. Use a unique password for this prototype.";
  document.querySelector("#permit-update-panel p").textContent =
    "Applies the selected values to every row with this exact permit number. “Cleared by” is saved in the sheet’s Attended by column.";
  return true;
}

document.querySelector("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password"));
  const generation = ++authGeneration;
  if (isSheetsConnected()) {
    try {
      const session = await window.EADSheets.send("login", { username, password });
      if (generation !== authGeneration) return;
      eadSessionToken = session.token;
      sessionStorage.setItem("ead-portal-session", eadSessionToken);
      clearDocumentSignatureCache();
      currentUser = session.user;
      if (!await loadConnectedPortalData(generation)) return;
      enterPreview();
    } catch (error) {
      if (generation !== authGeneration) return;
      eadSessionToken = "";
      currentUser = null;
      removeSessionItem("ead-portal-session");
      showToast(error.message);
    }
    return;
  }
  const account = users.find((user) => {
    const loginValue = (user.username || user.email || "").toLowerCase();
    return loginValue === username && Boolean(user.password) && user.password === password && user.status === "Active";
  });
  if (!account) {
    const pendingAccount = users.find((user) => {
      const loginValue = (user.username || user.email || "").toLowerCase();
      return loginValue === username && user.status === "Pending setup";
    });
    showToast(pendingAccount
      ? "This account is pending setup. Contact your EAD administrator."
      : "Username or password is incorrect, or the account is inactive.");
    return;
  }
  clearDocumentSignatureCache();
  currentUser = account;
  savePreviewSession();
  enterPreview();
});
document.querySelectorAll("[data-open-sign-in]").forEach((button) => {
  button.addEventListener("click", showSignIn);
});
document.querySelector("#back-to-home").addEventListener("click", showHome);
document.querySelector("#home-brand").addEventListener("click", (event) => {
  event.preventDefault();
  showHome();
});
document.querySelector(".sidebar-brand").addEventListener("click", (event) => {
  event.preventDefault();
  setView("overview");
});
document.querySelector("#sign-out").addEventListener("click", openSignOutModal);
document.querySelector("#profile-menu-toggle").addEventListener("click", () => {
  const menu = document.querySelector("#profile-menu");
  const isOpening = menu.classList.contains("is-hidden");
  menu.classList.toggle("is-hidden", !isOpening);
  document.querySelector("#profile-menu-toggle").setAttribute("aria-expanded", String(isOpening));
});
document.querySelector("#profile-menu").addEventListener("click", (event) => {
  const action = event.target.closest("[data-profile-action]")?.dataset.profileAction;
  if (!action) return;
  closeProfileMenu();
  if (action === "account") openAccountModal();
  if (action === "password") {
    document.querySelector("#password-form").reset();
    document.querySelector("#password-modal").classList.remove("is-hidden");
    document.querySelector('#password-form [name="currentPassword"]').focus();
  }
  if (action === "update") openProfileEditModal();
  if (action === "logout") openSignOutModal();
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".profile-menu-wrap")) closeProfileMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeProfileMenu();
});
const publicResourceMenus = document.querySelectorAll(".public-resource-menu");
document.addEventListener("click", (event) => {
  publicResourceMenus.forEach((menu) => {
    if (!menu.contains(event.target)) menu.open = false;
  });
});
publicResourceMenus.forEach((menu) => {
  menu.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
});
document.querySelectorAll("[data-view]").forEach((control) => {
  control.addEventListener("click", () => setView(control.dataset.view));
});
document.querySelector("#user-search").addEventListener("input", renderUsers);
document.querySelector("#manual-permit-search").addEventListener("input", renderManualPermits);
document.querySelector("#manual-permit-period-filter").addEventListener("change", (event) => {
  const month = document.querySelector("#manual-permit-month-filter");
  month.hidden = event.target.value !== "specific-month";
  if (!month.hidden && !month.value) month.value = window.EAD_EXAMINATION_FORM.filedDateTime().date.slice(0, 7);
  renderManualPermits();
});
document.querySelector("#manual-permit-month-filter").addEventListener("change", renderManualPermits);
document.querySelector("#manual-permit-type-filter").addEventListener("change", renderManualPermits);
document.querySelector("#manual-permit-status-filter").addEventListener("change", renderManualPermits);
document.querySelector("#scrap-trader-status-filter").innerHTML =
  `<option value="">All statuses</option>${window.EAD_SCRAP_TRADER.applicationStatuses.map((status) => `<option value="${escapeHtml(status)}">${escapeHtml(status)}</option>`).join("")}`;
document.querySelector("#scrap-trader-search").addEventListener("input", renderScrapTraderMonitoring);
document.querySelector("#scrap-trader-status-filter").addEventListener("change", renderScrapTraderMonitoring);
document.querySelector("#scrap-trader-type-filter").addEventListener("change", renderScrapTraderMonitoring);
document.querySelector("#scrap-trader-export").addEventListener("click", exportScrapTraderRecords);
document.querySelector("#scrap-trader-add").addEventListener("click", () => openScrapTraderModal());
document.querySelector("#scrap-trader-table tbody").addEventListener("click", (event) => {
  const button = event.target.closest("[data-scrap-trader-action]");
  if (!button) return;
  const record = scrapTraderRecords.find((item) => item.recordId === button.dataset.recordId);
  if (!record) return;
  if (button.dataset.scrapTraderAction === "print") openScrapTraderPrintView(record);
  if (button.dataset.scrapTraderAction === "edit") openScrapTraderModal(record);
  if (button.dataset.scrapTraderAction === "delete") deleteScrapTraderApplication(record);
});
document.querySelector("#scrap-trader-print-close").addEventListener("click", closeScrapTraderPrintView);
document.querySelector("#scrap-trader-print-modal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeScrapTraderPrintView();
});
document.querySelector("#scrap-trader-pdf-download").addEventListener("click", () => {
  if (!scrapTraderPdfUrl) return;
  const link = document.createElement("a");
  link.href = scrapTraderPdfUrl;
  link.download = `${String(scrapTraderPdfApplicationNumber || "scrap-trader-accreditation").replace(/[^A-Za-z0-9_-]+/g, "-")}.pdf`;
  link.click();
});
document.querySelector("#scrap-trader-staff-form").addEventListener("submit", saveScrapTraderApplication);
document.querySelector("#scrap-trader-delete").addEventListener("click", () => deleteScrapTraderApplication());
document.querySelector("#scrap-trader-modal-close").addEventListener("click", closeScrapTraderModal);
document.querySelector("#scrap-trader-cancel").addEventListener("click", closeScrapTraderModal);
document.querySelector("#scrap-trader-modal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeScrapTraderModal();
});
document.querySelector("#scrap-trader-staff-form").addEventListener("change", (event) => {
  if (["ownershipType", "applicationType", "hazardousWaste", "tsdFacility", "environmentalClearanceDate"].includes(event.target.name)) {
    const form = event.currentTarget;
    const record = Object.fromEntries(window.EAD_SCRAP_TRADER.fields.map((field) => {
      const control = form.elements.namedItem(field.name);
      return [field.name, field.type === "checkbox" ? control.checked : field.type === "checkboxes" ? [...form.querySelectorAll(`input[name="${field.name}"]:checked`)].map((input) => input.value) : control.value];
    }));
    window.EAD_SCRAP_TRADER.requirements.forEach((requirement) => {
      const row = form.querySelector(`[data-admin-requirement="${requirement.id}"]`);
      const status = row.querySelector(`[name="requirement_${requirement.id}_status"]`);
      const applicable = isScrapTraderRequirementApplicable(requirement, record);
      row.hidden = !applicable;
      if (!applicable) status.value = "Not Applicable";
      else if (status.value === "Not Applicable") status.value = "Pending";
    });
  }
});
manualPermitsView.addEventListener("click", (event) => {
  const button = event.target.closest("[data-manual-permit-summary]");
  if (!button) return;
  const filter = button.dataset.manualPermitSummary;
  document.querySelector("#manual-permit-search").value = "";
  document.querySelector("#manual-permit-type-filter").value = filter === "type" ? button.dataset.permitType : "";
  document.querySelector("#manual-permit-status-filter").value = manualPermitSummaryStatuses[filter] || "";
  renderManualPermits();
});
document.querySelector("#manual-permit-export").addEventListener("click", exportManualPermits);
document.querySelector("#manual-permit-add").addEventListener("click", () => openManualPermitModal());
document.querySelector("#manual-permit-table tbody").addEventListener("click", (event) => {
  const button = event.target.closest("[data-manual-permit-action]");
  if (button) handleManualPermitTableAction(button);
});
document.querySelector("#manual-permit-staff-form").addEventListener("submit", handleManualPermitSave);
document.querySelectorAll("[data-manual-permit-action-status]").forEach((button) => {
  button.addEventListener("click", () => {
    const status = button.dataset.manualPermitActionStatus;
    manualPermitStaffForm.elements.namedItem("status").value = status;
    updateManualPermitValidity();
    manualPermitStaffForm.requestSubmit(document.querySelector("#manual-permit-save"));
  });
});
document.querySelector("#manual-permit-view").addEventListener("click", openManualPermitPrintView);
document.querySelector("#manual-permit-print-close").addEventListener("click", closeManualPermitPrintView);
document.querySelector("#manual-permit-print-modal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeManualPermitPrintView();
});
document.querySelector("#manual-permit-sign-button").addEventListener("click", signManualPermitPrint);
document.querySelector("#manual-permit-print-button").addEventListener("click", () => {
  if (!manualPermitPdfUrl || document.querySelector("#manual-permit-print-button").disabled) return;
  const link = document.createElement("a");
  link.href = manualPermitPdfUrl;
  link.download = `populated-${manualPermitPdfName}.pdf`;
  link.click();
});
document.querySelector("#manual-permit-pdf-open").addEventListener("click", () => {
  if (!manualPermitPdfUrl) return;
  document.querySelector("#manual-permit-print-button").disabled = false;
  document.querySelector("#manual-permit-print-note").textContent = "The populated PDF is open in a new tab. Review it there, then download it here or use the PDF viewer's Print control.";
});
document.querySelector("#manual-permit-staff-form").addEventListener("change", (event) => {
  if (event.target.name === "permitType") {
    updateManualPermitStaffScopes();
    updateManualPermitStaffChoices();
    document.querySelector("#manual-permit-recommend").classList.toggle(
      "is-hidden",
      !manualPermitStaffForm.elements.namedItem("recordId").value || !manualPermitUsesRecommendation(event.target.value)
    );
  }
  if (event.target.name === "permitType" || event.target.name === "purpose") updateManualPermitPurposeFields(event.currentTarget);
  if (event.target.name === "permitType" || event.target.name === "bringPurposes") updateManualPermitBringFields(event.currentTarget);
  if (event.target.name === "permitType") updateManualPermitTransferFields(event.currentTarget);
  if (["permitType", "status", "recommendedDate", "approvedDate"].includes(event.target.name)) updateManualPermitValidity();
});
function openLocalManualPermitPhoto(event) {
  const button = event.target.closest("[data-local-permit-photo]");
  if (!button) return;
  const recordId = document.querySelector('#manual-permit-staff-form [name="recordId"]').value;
  const record = manualPermitRecords.find((item) => item.recordId === recordId);
  const photo = record?.attachmentPhotos?.[Number(button.dataset.localPermitPhoto)];
  try {
    if (!photo || !["image/jpeg", "image/png"].includes(photo.type) || typeof photo.data !== "string") {
      throw new Error("The photo data is invalid.");
    }
    const bytes = Uint8Array.from(atob(photo.data), (character) => character.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type: photo.type }));
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (error) {
    showToast(`Could not open application photo: ${error.message}`);
  }
}

  function scrapTraderRequirementStatus(record, id) {
    return record.requirements?.find((requirement) => requirement.id === id) || {
      id,
      status: "Pending",
      dateSubmitted: "",
      validUntil: "",
      remarks: ""
    };
  }

  function isScrapTraderRequirementApplicable(requirement, record) {
    if (requirement.conditional === "corporation") return record.ownershipType === "Corporation";
    if (requirement.conditional === "renewal") return record.applicationType === "Renewal";
    if (requirement.conditional === "hazardousWaste") return Boolean(record.hazardousWaste);
    if (requirement.conditional === "tsdFacility") return Boolean(record.tsdFacility);
    if (requirement.conditional === "oldEnvironmentalClearance") {
      if (!record.environmentalClearanceDate) return false;
      const cutoff = new Date();
      cutoff.setFullYear(cutoff.getFullYear() - 1);
      return new Date(`${record.environmentalClearanceDate}T00:00:00`) < cutoff;
    }
    return true;
  }

  function scrapTraderRequirementSummary(record) {
    const applicable = (record.requirements || []).filter((requirement) => requirement.status !== "Not Applicable");
    const submitted = applicable.filter((requirement) => requirement.status === "Submitted");
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());
    let expiring = 0;
    let expired = 0;
    submitted.forEach((requirement) => {
      if (!requirement.validUntil) return;
      const remainingDays = Math.floor((Date.parse(`${requirement.validUntil}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000);
      if (remainingDays < 0) expired += 1;
      else if (remainingDays <= 30) expiring += 1;
    });
    const label = !submitted.length
      ? "No Docs Logged"
      : `${submitted.length} of ${applicable.length} submitted${expiring ? ` · ${expiring} expiring` : ""}${expired ? ` · ${expired} expired` : ""}`;
    return { applicable: applicable.length, submitted: submitted.length, expiring, expired, label };
  }

  function scrapTraderCurrentStage(record) {
    const activeStage = (record.workflow || []).find((stage) => stage.status !== "Completed");
    return activeStage ? activeStage.stage : "Certificate Released";
  }

  function scrapTraderDateTimeInput(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }

  function scrapTraderStatusMarkup(status) {
    const color = status === "COMPLETED" ? "completed" :
      status === "REJECTED" ? "rejected" :
        ["PENDING REQUIREMENTS", "FOR REVIEW", "FOR EVALUATION"].includes(status) ? "pending" : "progress";
    return `<span class="scrap-trader-status ${color}">${escapeHtml(status || "—")}</span>`;
  }

  function getFilteredScrapTraderRecords() {
    const query = document.querySelector("#scrap-trader-search").value.trim().toLowerCase();
    const status = document.querySelector("#scrap-trader-status-filter").value;
    const applicationType = document.querySelector("#scrap-trader-type-filter").value;
    return scrapTraderRecords
      .filter((record) => !query || JSON.stringify(record).toLowerCase().includes(query))
      .filter((record) => (!status || record.applicationStatus === status) &&
        (!applicationType || record.applicationType === applicationType))
      .sort((left, right) => String(right.submittedAt || right.applicationDate).localeCompare(String(left.submittedAt || left.applicationDate)));
  }

  function renderScrapTraderMonitoring() {
    const filtered = getFilteredScrapTraderRecords();
    document.querySelector("#scrap-trader-total").textContent = scrapTraderRecords.length.toLocaleString();
    document.querySelector("#scrap-trader-pending").textContent = scrapTraderRecords
      .filter((record) => record.applicationStatus === "PENDING REQUIREMENTS").length.toLocaleString();
    document.querySelector("#scrap-trader-expiring").textContent = scrapTraderRecords.reduce((sum, record) => {
      const summary = scrapTraderRequirementSummary(record);
      return sum + summary.expiring + summary.expired;
    }, 0).toLocaleString();
    document.querySelector("#scrap-trader-completed").textContent = scrapTraderRecords
      .filter((record) => record.applicationStatus === "COMPLETED").length.toLocaleString();
    document.querySelector("#scrap-trader-count").textContent = `${filtered.length} ${filtered.length === 1 ? "application" : "applications"}`;
    document.querySelector("#scrap-trader-source").textContent = isSheetsConnected() && eadSessionToken
      ? "Connected Google Sheets"
      : "Browser-local preview";
    document.querySelector("#scrap-trader-table tbody").innerHTML = filtered.length
      ? filtered.map((record) => {
        const requirements = scrapTraderRequirementSummary(record);
        return `<tr>
          <td>${escapeHtml(record.applicationNumber || "Pending")}</td>
          <td>${escapeHtml(record.applicationDate || "—")}</td>
          <td>${escapeHtml(record.companyName || "—")}</td>
          <td>${escapeHtml(record.applicationType || "—")}</td>
          <td><span class="scrap-documents-summary ${requirements.expiring || requirements.expired ? "has-expiry" : ""}">${escapeHtml(requirements.label)}</span></td>
          <td>${scrapTraderStatusMarkup(record.applicationStatus)}</td>
          <td>${escapeHtml(scrapTraderCurrentStage(record))}</td>
          <td class="record-actions">${renderIconActionButton("print", "Print application", `data-scrap-trader-action="print" data-record-id="${escapeHtml(record.recordId)}"`)}${renderIconActionButton("edit", "Edit application", `data-scrap-trader-action="edit" data-record-id="${escapeHtml(record.recordId)}"`)}${renderIconActionButton("delete", "Delete application", `data-scrap-trader-action="delete" data-record-id="${escapeHtml(record.recordId)}"`, true)}</td>
        </tr>`;
      }).join("")
      : `<tr><td class="empty-cell" colspan="8">No scrap trader accreditation applications found.</td></tr>`;
  }

  function scrapTraderDraftRecord() {
    return {
      recordId: "",
      revision: 0,
      applicationNumber: "",
      applicationDate: getLocalDateValue(),
      applicationType: "New",
      applicationStatus: "PENDING REQUIREMENTS",
      scrapMaterials: [],
      requirements: window.EAD_SCRAP_TRADER.requirements.map((requirement) => ({
        id: requirement.id,
        status: requirement.conditional ? "Not Applicable" : "Pending",
        dateSubmitted: "",
        validUntil: "",
        remarks: ""
      })),
      workflow: window.EAD_SCRAP_TRADER.workflowStages.map((stage) => ({ stage, status: "Pending", assignedTo: "", date: "", remarks: "" })),
      submittedAt: "",
      declarationAccepted: false,
      staffRemarks: ""
    };
  }

  function nextLocalScrapTraderNumber(records) {
    const year = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", year: "2-digit" }).format(new Date());
    const stored = window.localStorage.getItem(window.EAD_SCRAP_TRADER.sequenceStorageKey);
    const sequences = stored ? JSON.parse(stored) : {};
    if (!sequences || typeof sequences !== "object" || Array.isArray(sequences)) throw new Error("Saved preview application numbers have an invalid format.");
    const pattern = new RegExp(`^STC-(\\d{4})-${year}$`);
    const highest = records.reduce((max, record) => {
      const match = pattern.exec(String(record.applicationNumber || ""));
      return match ? Math.max(max, Number(match[1])) : max;
    }, Number(sequences[year] || 0));
    if (!Number.isInteger(highest) || highest < 0 || highest >= 9999) throw new Error("The preview application number series has reached its limit.");
    sequences[year] = highest + 1;
    window.localStorage.setItem(window.EAD_SCRAP_TRADER.sequenceStorageKey, JSON.stringify(sequences));
    return `STC-${String(highest + 1).padStart(4, "0")}-${year}`;
  }

  function scrapTraderAdminFieldMarkup(field, record) {
    const value = record[field.name];
    if (field.type === "checkboxes") {
      const selected = Array.isArray(value) ? value : [];
      return `<fieldset class="scrap-admin-section"><legend>${escapeHtml(field.label)}</legend><div class="scrap-admin-checks">${window.EAD_SCRAP_TRADER[field.options].map((option) => `<label class="scrap-admin-check"><input type="checkbox" name="${field.name}" value="${escapeHtml(option)}"${selected.includes(option) ? " checked" : ""}><span>${escapeHtml(option)}</span></label>`).join("")}</div></fieldset>`;
    }
    if (field.type === "checkbox") {
      return `<label class="scrap-admin-check"><input type="checkbox" name="${field.name}"${value ? " checked" : ""}><span>${escapeHtml(field.label)}</span></label>`;
    }
    const input = field.type === "select"
      ? `<select name="${field.name}"${field.required ? " required" : ""}><option value="">Select</option>${window.EAD_SCRAP_TRADER[field.options].map((option) => `<option value="${escapeHtml(option)}"${value === option ? " selected" : ""}>${escapeHtml(option)}</option>`).join("")}</select>`
      : field.type === "textarea"
        ? `<textarea name="${field.name}"${field.required ? " required" : ""}>${escapeHtml(value || "")}</textarea>`
        : `<input name="${field.name}" type="${field.type}" value="${escapeHtml(value || "")}"${field.required ? " required" : ""}${field.type === "number" ? ' min="0" step="0.01"' : ""}${field.placeholder ? ` placeholder="${escapeHtml(field.placeholder)}"` : ""}${field.pattern ? ` pattern="${escapeHtml(field.pattern)}"` : ""}>`;
    return `<label class="field${field.wide ? " wide" : ""}"><span>${escapeHtml(field.label)}</span>${input}</label>`;
  }

  function renderScrapTraderStaffForm(record) {
    const config = window.EAD_SCRAP_TRADER;
    const groups = [...new Set(config.fields.map((field) => field.group))];
    const applicantSections = groups.map((group) => `<fieldset class="scrap-admin-section"><legend>${escapeHtml(group)}</legend><div class="scrap-admin-grid">${config.fields.filter((field) => field.group === group).map((field) => scrapTraderAdminFieldMarkup(field, record)).join("")}</div></fieldset>`).join("");
    const requirements = config.requirements.map((requirement) => {
      const data = scrapTraderRequirementStatus(record, requirement.id);
      const links = (data.attachmentIds || []).map((id, index) => /^[A-Za-z0-9_-]+$/.test(id)
        ? `<a href="https://drive.google.com/file/d/${encodeURIComponent(id)}/view" target="_blank" rel="noopener noreferrer">View document ${index + 1}</a>`
        : `<span>Invalid document ID</span>`);
      (data.attachmentPhotos || []).forEach((photo, index) => {
        links.push(`<button type="button" class="button button-outline" data-scrap-upload="${escapeHtml(requirement.id)}" data-scrap-upload-index="${index}">View preview document ${index + 1}</button>`);
      });
      return `<div class="scrap-admin-requirement" data-admin-requirement="${requirement.id}">
        <span>${escapeHtml(requirement.label)}${links.length ? `<br>${links.join(" ")}` : ""}</span>
        <label class="field"><span>Status</span><select name="requirement_${requirement.id}_status">${config.requirementStatuses.map((status) => `<option${data.status === status ? " selected" : ""}>${escapeHtml(status)}</option>`).join("")}</select></label>
        <label class="field"><span>Date received</span><input type="date" name="requirement_${requirement.id}_date" value="${escapeHtml(data.dateSubmitted || "")}"></label>
        <label class="field"><span>Valid until</span><input type="date" name="requirement_${requirement.id}_expiry" value="${escapeHtml(data.validUntil || "")}"></label>
        <label class="field"><span>Remarks</span><input type="text" name="requirement_${requirement.id}_remarks" value="${escapeHtml(data.remarks || "")}"></label>
      </div>`;
    }).join("");
    const workflow = config.workflowStages.map((stage, index) => {
      const data = record.workflow?.find((item) => item.stage === stage) || { status: "Pending", assignedTo: "", date: "" };
      return `<div class="scrap-admin-stage">
        <strong>${escapeHtml(stage)}</strong>
        <label class="field"><span>Stage status</span><select name="workflow_${index}_status"><option${data.status === "Pending" ? " selected" : ""}>Pending</option><option${data.status === "In Progress" ? " selected" : ""}>In Progress</option><option${data.status === "Completed" ? " selected" : ""}>Completed</option></select></label>
        <label class="field"><span>Assigned to</span><input type="text" name="workflow_${index}_assigned" value="${escapeHtml(data.assignedTo || "")}"></label>
        <label class="field"><span>Date / time</span><input type="datetime-local" name="workflow_${index}_date" value="${escapeHtml(scrapTraderDateTimeInput(data.date))}"></label>
      </div>`;
    }).join("");
    document.querySelector("#scrap-trader-staff-fields").innerHTML = `
      <fieldset class="scrap-admin-section"><legend>Application tracking</legend><div class="scrap-admin-grid">
        <label class="field"><span>Application number</span><input name="applicationNumber" type="text" value="${escapeHtml(record.applicationNumber || "")}" readonly></label>
        <label class="field"><span>Date filed</span><input name="applicationDate" type="date" value="${escapeHtml(record.applicationDate || getLocalDateValue())}" required></label>
        <label class="field"><span>Application status</span><select name="applicationStatus" required>${config.applicationStatuses.map((status) => `<option value="${escapeHtml(status)}"${record.applicationStatus === status ? " selected" : ""}>${escapeHtml(status)}</option>`).join("")}</select></label>
        <label class="field"><span>Applicant declaration confirmed</span><select name="declarationAccepted"><option value="false"${record.declarationAccepted ? "" : " selected"}>No</option><option value="true"${record.declarationAccepted ? " selected" : ""}>Yes</option></select></label>
        <label class="field"><span>Application fee (PHP)</span><input name="applicationFee" type="number" value="${escapeHtml(record.applicationFee || "1200.00")}" readonly></label>
        <label class="field"><span>Application O.R. number</span><input name="applicationOrNumber" type="text" value="${escapeHtml(record.applicationOrNumber || "")}"></label>
        <label class="field"><span>Accreditation fee (PHP)</span><input name="accreditationFee" type="number" value="${escapeHtml(record.accreditationFee || "15000.00")}" readonly></label>
        <label class="field"><span>Accreditation O.R. number</span><input name="accreditationOrNumber" type="text" value="${escapeHtml(record.accreditationOrNumber || "")}"></label>
        <label class="field wide"><span>Staff remarks</span><textarea name="staffRemarks">${escapeHtml(record.staffRemarks || "")}</textarea></label>
      </div></fieldset>
      ${applicantSections}
      <fieldset class="scrap-admin-section"><legend>Requirements and validity</legend><div class="scrap-admin-requirements">${requirements}</div></fieldset>
      <fieldset class="scrap-admin-section"><legend>Processing workflow</legend><div class="scrap-admin-workflow">${workflow}</div></fieldset>`;
  }

  function openScrapTraderModal(record = null) {
    const selected = record || scrapTraderDraftRecord();
    const form = document.querySelector("#scrap-trader-staff-form");
    form.reset();
    form.elements.namedItem("recordId").value = selected.recordId || "";
    form.elements.namedItem("revision").value = String(selected.revision || 0);
    renderScrapTraderStaffForm(selected);
    window.EAD_SCRAP_TRADER.requirements.forEach((requirement) => {
      const row = form.querySelector(`[data-admin-requirement="${requirement.id}"]`);
      row.hidden = !isScrapTraderRequirementApplicable(requirement, selected);
    });
    document.querySelector("#scrap-trader-modal-title").textContent = record ? "Review accreditation application" : "Add accreditation application";
    document.querySelector("#scrap-trader-review-summary").innerHTML = `
      <div><span>Application number</span><strong>${escapeHtml(selected.applicationNumber || "Pending assignment")}</strong></div>
      <div><span>Company</span><strong>${escapeHtml(selected.companyName || "New application")}</strong></div>
      <div><span>Application type</span><strong>${escapeHtml(selected.applicationType || "Not selected")}</strong></div>
      <div><span>Current status</span><strong>${escapeHtml(selected.applicationStatus || "Pending")}</strong></div>`;
    document.querySelector("#scrap-trader-save").textContent = record ? "Save changes" : "Save application";
    document.querySelector("#scrap-trader-delete").classList.toggle("is-hidden", !record);
    document.querySelector("#scrap-trader-modal").classList.remove("is-hidden");
    document.querySelector("#scrap-trader-staff-fields input:not([readonly])")?.focus();
  }

  document.querySelector("#scrap-trader-staff-fields").addEventListener("click", (event) => {
    const button = event.target.closest("[data-scrap-upload]");
    if (!button) return;
    const recordId = document.querySelector('#scrap-trader-staff-form [name="recordId"]').value;
    const requirement = scrapTraderRecords.find((item) => item.recordId === recordId)?.requirements?.find((item) => item.id === button.dataset.scrapUpload);
    const file = requirement?.attachmentPhotos?.[Number(button.dataset.scrapUploadIndex)];
    try {
      if (!file || !["image/jpeg", "image/png", "application/pdf"].includes(file.type) || typeof file.data !== "string") throw new Error("The document data is invalid.");
      const bytes = Uint8Array.from(atob(file.data), (character) => character.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: file.type }));
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (error) {
      showToast(`Could not open application document: ${error.message}`);
    }
  });

  function closeScrapTraderModal() {
    document.querySelector("#scrap-trader-modal").classList.add("is-hidden");
  }

  function collectScrapTraderStaffRecord(existingRecord) {
    const form = document.querySelector("#scrap-trader-staff-form");
    const formData = new FormData(form);
    const record = {};
    window.EAD_SCRAP_TRADER.fields.forEach((field) => {
      if (field.type === "checkboxes") record[field.name] = formData.getAll(field.name).map(String);
      else if (field.type === "checkbox") record[field.name] = formData.has(field.name);
      else record[field.name] = String(formData.get(field.name) || "").trim();
    });
    record.applicationNumber = String(formData.get("applicationNumber") || "").trim();
    record.applicationDate = String(formData.get("applicationDate") || "").trim();
    record.applicationStatus = String(formData.get("applicationStatus") || "");
    record.declarationAccepted = formData.get("declarationAccepted") === "true";
    record.applicationFee = "1200.00";
    record.applicationOrNumber = String(formData.get("applicationOrNumber") || "").trim();
    record.accreditationFee = "15000.00";
    record.accreditationOrNumber = String(formData.get("accreditationOrNumber") || "").trim();
    record.staffRemarks = String(formData.get("staffRemarks") || "").trim();
    record.requirements = window.EAD_SCRAP_TRADER.requirements.map((requirement) => ({
      id: requirement.id,
      status: String(formData.get(`requirement_${requirement.id}_status`) || "Pending"),
      dateSubmitted: String(formData.get(`requirement_${requirement.id}_date`) || ""),
      validUntil: String(formData.get(`requirement_${requirement.id}_expiry`) || ""),
      remarks: String(formData.get(`requirement_${requirement.id}_remarks`) || "").trim()
    })).map((requirement) => {
      const previous = existingRecord?.requirements?.find((item) => item.id === requirement.id);
      requirement.checked = previous?.checked === true;
      if (previous?.attachmentIds) requirement.attachmentIds = previous.attachmentIds;
      if (previous?.attachmentPhotos) requirement.attachmentPhotos = previous.attachmentPhotos;
      const definition = window.EAD_SCRAP_TRADER.requirements.find((item) => item.id === requirement.id);
      if (!isScrapTraderRequirementApplicable(definition, record)) return { ...requirement, status: "Not Applicable" };
      return requirement.status === "Not Applicable" ? { ...requirement, status: "Pending" } : requirement;
    });
    record.workflow = window.EAD_SCRAP_TRADER.workflowStages.map((stage, index) => ({
      stage,
      status: String(formData.get(`workflow_${index}_status`) || "Pending"),
      assignedTo: String(formData.get(`workflow_${index}_assigned`) || "").trim(),
      date: formData.get(`workflow_${index}_date`) ? new Date(formData.get(`workflow_${index}_date`)).toISOString() : "",
      remarks: ""
    }));
    record.recordId = existingRecord?.recordId || "";
    record.revision = existingRecord?.revision || 0;
    record.submittedAt = existingRecord?.submittedAt || new Date().toISOString();
    record.createdAt = existingRecord?.createdAt || record.submittedAt;
    const requiredRequirements = record.requirements.filter((requirement) => requirement.status !== "Not Applicable");
    record.requirementsSummary = `${requiredRequirements.filter((requirement) => requirement.status === "Submitted").length} of ${requiredRequirements.length} submitted`;
    if (!record.scrapMaterials.length) throw new Error("Select at least one type of scrap material.");
    if (record.scrapMaterials.includes("Others") && !record.scrapMaterialsOther) throw new Error("Specify the other scrap material selected.");
    return record;
  }

  async function saveScrapTraderApplication(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const recordId = form.elements.namedItem("recordId").value;
    const existingRecord = recordId ? scrapTraderRecords.find((record) => record.recordId === recordId) : null;
    const record = collectScrapTraderStaffRecord(existingRecord);
    const saveButton = document.querySelector("#scrap-trader-save");
    saveButton.disabled = true;
    try {
      if (isSheetsConnected()) {
        const saved = await sendDatabaseRequest("saveScrapTraderApplication", {
          recordId: record.recordId,
          expectedRevision: Number(form.elements.namedItem("revision").value || 0),
          record
        });
        if (!saved?.recordId || !saved?.applicationNumber) throw new Error("The database did not confirm the accreditation record.");
        const index = scrapTraderRecords.findIndex((item) => item.recordId === saved.recordId);
        if (index >= 0) scrapTraderRecords[index] = saved;
        else scrapTraderRecords.unshift(saved);
      } else {
        if (!record.recordId) record.recordId = crypto.randomUUID();
        if (!record.applicationNumber) record.applicationNumber = nextLocalScrapTraderNumber(scrapTraderRecords);
        record.revision += 1;
        const index = scrapTraderRecords.findIndex((item) => item.recordId === record.recordId);
        if (index >= 0) scrapTraderRecords[index] = record;
        else scrapTraderRecords.unshift(record);
        window.localStorage.setItem(window.EAD_SCRAP_TRADER.storageKey, JSON.stringify(scrapTraderRecords));
      }
      closeScrapTraderModal();
      renderScrapTraderMonitoring();
      showToast("Scrap trader accreditation application saved.");
    } catch (error) {
      showToast(`Could not save accreditation application: ${error.message}`);
    } finally {
      saveButton.disabled = false;
    }
  }

  async function deleteScrapTraderApplication(recordToDelete = null) {
    const recordId = recordToDelete?.recordId || document.querySelector("#scrap-trader-staff-form [name=recordId]").value;
    const record = recordToDelete || scrapTraderRecords.find((item) => item.recordId === recordId);
    if (!record || !window.confirm(`Delete application ${record.applicationNumber || record.companyName}?`)) return;
    const deleteButton = document.querySelector("#scrap-trader-delete");
    deleteButton.disabled = true;
    try {
      if (isSheetsConnected()) {
        await sendDatabaseRequest("deleteScrapTraderApplication", { recordId, expectedRevision: record.revision || 0 });
      }
      scrapTraderRecords = scrapTraderRecords.filter((item) => item.recordId !== recordId);
      if (!isSheetsConnected()) window.localStorage.setItem(window.EAD_SCRAP_TRADER.storageKey, JSON.stringify(scrapTraderRecords));
      closeScrapTraderModal();
      renderScrapTraderMonitoring();
      showToast("Scrap trader accreditation application deleted.");
    } catch (error) {
      showToast(`Could not delete accreditation application: ${error.message}`);
    } finally {
      deleteButton.disabled = false;
    }
  }

  let scrapTraderPdfUrl = "";
  let scrapTraderPdfApplicationNumber = "";
  let scrapTraderPrintGeneration = 0;

  function openScrapTraderPrintView(record) {
    const generation = ++scrapTraderPrintGeneration;
    const openLink = document.querySelector("#scrap-trader-pdf-open");
    const downloadButton = document.querySelector("#scrap-trader-pdf-download");
    const status = document.querySelector("#scrap-trader-print-fields");
    if (scrapTraderPdfUrl) URL.revokeObjectURL(scrapTraderPdfUrl);
    scrapTraderPdfUrl = "";
    scrapTraderPdfApplicationNumber = record.applicationNumber || "scrap-trader-accreditation";
    openLink.removeAttribute("href");
    openLink.classList.add("is-hidden");
    downloadButton.disabled = true;
    status.innerHTML = '<p role="status">Preparing the populated application form...</p>';
    document.querySelector("#scrap-trader-print-reference").textContent =
      `EAD-FM-031 Rev. 00 · ${record.applicationNumber || "Pending number"}`;
    document.querySelector("#scrap-trader-print-modal").classList.remove("is-hidden");
    document.querySelector("#scrap-trader-print-close").focus();
    createScrapTraderPdf(record).then((bytes) => {
      if (generation !== scrapTraderPrintGeneration) return;
      scrapTraderPdfUrl = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      status.innerHTML = '<p role="status">Populated PDF ready. Open it to review and print.</p>';
      openLink.href = scrapTraderPdfUrl;
      openLink.classList.remove("is-hidden");
      downloadButton.disabled = false;
    }).catch((error) => {
      if (generation !== scrapTraderPrintGeneration) return;
      status.innerHTML = '<p role="alert"></p>';
      status.firstElementChild.textContent = `Unable to prepare the application PDF: ${error.message}`;
    });
  }

  function closeScrapTraderPrintView() {
    scrapTraderPrintGeneration += 1;
    if (scrapTraderPdfUrl) URL.revokeObjectURL(scrapTraderPdfUrl);
    scrapTraderPdfUrl = "";
    const openLink = document.querySelector("#scrap-trader-pdf-open");
    openLink.removeAttribute("href");
    openLink.classList.add("is-hidden");
    document.querySelector("#scrap-trader-pdf-download").disabled = true;
    document.querySelector("#scrap-trader-print-modal").classList.add("is-hidden");
  }

  function exportScrapTraderRecords() {
    const columns = [
      ["applicationNumber", "Application number"], ["applicationDate", "Date filed"],
      ["applicationType", "Application type"], ["applicationStatus", "Application status"],
      ...window.EAD_SCRAP_TRADER.fields.map((field) => [field.name, field.label]),
      ["applicationFee", "Application fee (PHP)"], ["applicationOrNumber", "Application O.R. number"],
      ["accreditationFee", "Accreditation fee (PHP)"], ["accreditationOrNumber", "Accreditation O.R. number"],
      ...window.EAD_SCRAP_TRADER.requirements.flatMap((requirement) => [
        [`requirement:${requirement.id}:status`, `${requirement.id} status`],
        [`requirement:${requirement.id}:dateSubmitted`, `${requirement.id} received date`],
        [`requirement:${requirement.id}:validUntil`, `${requirement.id} valid until`],
        [`requirement:${requirement.id}:remarks`, `${requirement.id} remarks`]
      ]),
      ...window.EAD_SCRAP_TRADER.workflowStages.flatMap((stage, index) => [
        [`workflow:${index}:status`, `${stage} status`],
        [`workflow:${index}:assignedTo`, `${stage} assigned to`],
        [`workflow:${index}:date`, `${stage} date and time`]
      ]),
      ["requirementsSummary", "Requirements summary"], ["staffRemarks", "Staff remarks"]
    ];
    const csvCell = (value) => {
      let text = Array.isArray(value) ? value.join("; ") : String(value ?? "");
      if (/^[\t\r ]*[=+\-@]/.test(text)) text = `'${text}`;
      return `"${text.replace(/"/g, '""')}"`;
    };
    const csv = [columns.map(([, label]) => csvCell(label)).join(","), ...getFilteredScrapTraderRecords().map((record) => columns.map(([key]) => {
      const [type, identifier, property] = key.split(":");
      const value = type === "requirement"
        ? scrapTraderRequirementStatus(record, identifier)[property]
        : type === "workflow"
          ? record.workflow?.[Number(identifier)]?.[property]
          : record[key];
      return csvCell(value);
    }).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "scrap-trader-accreditation-records.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
document.querySelector("#manual-permit-staff-fields").addEventListener("click", openLocalManualPermitPhoto);
document.querySelector("#manual-permit-print-attachments").addEventListener("click", openLocalManualPermitPhoto);
document.querySelector("#manual-permit-modal-close").addEventListener("click", closeManualPermitModal);
document.querySelector("#manual-permit-modal-cancel").addEventListener("click", closeManualPermitModal);
document.querySelector("#manual-permit-modal").addEventListener("click", (event) => {
  if (event.target === manualPermitModal) closeManualPermitModal();
});
document.querySelector("#examiner-schedule-date").addEventListener("change", renderExaminerSchedule);
document.querySelector("#examiner-schedule-search").addEventListener("input", renderExaminerSchedule);
document.querySelector("#examiner-schedule-add").addEventListener("click", () => openExaminerScheduleModal());
document.querySelector("#examiner-schedule-records tbody").addEventListener("click", (event) => {
  const button = event.target.closest("[data-examiner-schedule-action]");
  if (button) handleExaminerScheduleAction(button);
});
examinerScheduleForm.addEventListener("submit", handleExaminerScheduleSave);
document.querySelector("#examiner-schedule-modal-close").addEventListener("click", closeExaminerScheduleModal);
document.querySelector("#examiner-schedule-cancel").addEventListener("click", closeExaminerScheduleModal);
examinerScheduleModal.addEventListener("click", (event) => {
  if (event.target === examinerScheduleModal) closeExaminerScheduleModal();
});
document.querySelector("#examiner-schedule-print").addEventListener("click", () => {
  document.body.classList.add("printing-examiner-schedule");
  window.print();
});
window.addEventListener("afterprint", () => document.body.classList.remove("printing-examiner-schedule"));
document.querySelector("#public-examiner-schedule-date").addEventListener("change", refreshPublicExaminerSchedule);
document.querySelector("#public-examiner-schedule-refresh").addEventListener("click", refreshPublicExaminerSchedule);
window.addEventListener("focus", () => {
  if (!homeView.classList.contains("is-hidden")) refreshPublicExaminerSchedule();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !homeView.classList.contains("is-hidden")) refreshPublicExaminerSchedule();
});
window.setInterval(() => {
  if (!homeView.classList.contains("is-hidden")) refreshPublicExaminerSchedule();
}, 60000);
window.addEventListener("storage", (event) => {
  if (event.key !== examinerScheduleConfig.storageKey || isSheetsConnected()) return;
  try {
    publicExaminerSchedules = readLocalPublicExaminerSchedules();
    publicExaminerScheduleSource = "Browser preview · not shared";
    renderPublicExaminerSchedule();
  } catch (error) {
    publicExaminerSchedules = [];
    publicExaminerScheduleSource = "Unavailable";
    renderPublicExaminerSchedule(`Examiner schedule could not be loaded: ${error.message}`);
  }
});
document.querySelector("#previous-page").addEventListener("click", () => {
  currentPage = Math.max(1, currentPage - 1);
  renderRecords();
});
document.querySelector("#next-page").addEventListener("click", () => {
  currentPage += 1;
  renderRecords();
});
document.querySelector("#examination-summary").addEventListener("click", (event) => {
  const button = event.target.closest("[data-examination-status]");
  if (!button) return;
  examinationStatusFilter = button.dataset.examinationStatus;
  searchInput.value = "";
  currentPage = 1;
  renderRecords();
});
document.querySelector("#weighbridge-summary").addEventListener("click", (event) => {
  const button = event.target.closest("[data-weighbridge-tare-out]");
  if (!button) return;
  const filter = button.dataset.weighbridgeTareOut;
  weighbridgeTareOutFilter = filter === "all" || filter === weighbridgeTareOutFilter ? "" : filter;
  searchInput.value = "";
  currentPage = 1;
  renderRecords();
});
searchInput.addEventListener("input", () => {
  currentPage = 1;
  renderRecords();
});
document.querySelector("#record-period-filter").addEventListener("change", (event) => {
  monitoringPeriods[currentView] = event.target.value;
  const month = document.querySelector("#record-month-filter");
  month.hidden = event.target.value !== "specific-month";
  if (!month.hidden && !month.value) {
    month.value = window.EAD_EXAMINATION_FORM.filedDateTime().date.slice(0, 7);
    monitoringMonths[currentView] = month.value;
  }
  currentPage = 1;
  renderRecords();
});
document.querySelector("#record-month-filter").addEventListener("change", (event) => {
  monitoringMonths[currentView] = event.target.value;
  currentPage = 1;
  renderRecords();
});
document.querySelector("#permit-status").addEventListener("change", updatePermitSaveButton);
document.querySelector("#permit-cleared-by").addEventListener("change", updatePermitSaveButton);
document.querySelector("#permit-update-panel").addEventListener("submit", handlePermitUpdateSubmit);
document.querySelector("#menu-toggle").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("is-open");
});
document.querySelector("#dashboard-transport-date").value = window.EAD_EXAMINATION_FORM.filedDateTime().date;
document.querySelector("#dashboard-port-date").value = window.EAD_EXAMINATION_FORM.filedDateTime().date;
renderOverviewMetrics();
renderDashboardCharts();
renderPublicExaminerSchedule("Loading examiner assignments...");
refreshPublicExaminerSchedule();
if (isSheetsConnected()) {
  document.querySelector(".demo-credentials").classList.add("is-hidden");
  document.querySelector(".prototype-note").textContent =
    "Sign in with the username and password provisioned by your EAD administrator.";
  document.querySelector("#public-request-description").textContent =
    "Submit an examination request to receive an automatically assigned control number by email. No EAD approval is required.";
}
document.addEventListener("DOMContentLoaded", async () => {
  const restore = document.querySelector("#session-restore");
  document.documentElement.classList.remove("restoring-staff-session");
  if (window.location.hash === "#public-request-title") return;
  if (isSheetsConnected() && eadSessionToken) {
    const generation = ++authGeneration;
    authScreen.classList.add("is-hidden");
    restore.classList.remove("is-hidden");
    try {
      if (!await loadConnectedPortalData(generation)) return;
      enterPreview(restoredStaffView());
    } catch (error) {
      if (generation !== authGeneration) return;
      currentUser = null;
      dashboardConnectedDataLoaded = false;
      appScreen.classList.add("is-hidden");
      const sessionRejected = error.message === "Your session has expired. Sign in again." || error.message === "This account is inactive.";
      if (sessionRejected) {
        eadSessionToken = "";
        removeSessionItem("ead-portal-session");
        removeSessionItem(staffViewKey);
      }
      authScreen.classList.remove("is-hidden");
      showSignIn();
      showToast(`Could not restore the Google Sheets session: ${error.message}${sessionRejected ? "" : " Refresh to retry or sign in again."}`);
    } finally {
      restore.classList.add("is-hidden");
    }
  } else if (!isSheetsConnected()) {
    try {
      if (restorePreviewSession()) enterPreview(restoredStaffView());
    } catch (error) {
      currentUser = null;
      appScreen.classList.add("is-hidden");
      authScreen.classList.remove("is-hidden");
      removeSessionItem(previewSessionKey);
      showToast(`Could not restore the preview session: ${error.message}`);
    }
  }
});
document.querySelectorAll(".period-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    selectedChartPeriod = tab.dataset.period;
    document.querySelectorAll(".period-tab").forEach((periodTab) => {
      periodTab.classList.toggle("is-active", periodTab === tab);
      periodTab.setAttribute("aria-pressed", String(periodTab === tab));
    });
    renderDashboardCharts();
  });
});
document.querySelector("#chart-metric").addEventListener("change", () => {
  const metric = document.querySelector("#chart-metric").value;
  selectedDashboardAnalytics = metric === "permits" ? "permits" :
    metric === "trips" || metric === "cargo" ? "weighbridge" : "examinations";
  renderDashboardCharts();
});
document.querySelector("#examination-rows-card").addEventListener("click", () => openDashboardAnalytics("examinations"));
document.querySelector("#manual-permits-analytics-card").addEventListener("click", () => openDashboardAnalytics("permits"));
document.querySelector("#weighbridge-analytics-card").addEventListener("click", () => openDashboardAnalytics("weighbridge"));
document.querySelector("#dashboard-period").addEventListener("change", () => {
  renderOverviewMetrics();
  renderDashboardCharts();
  renderActivity();
});
document.querySelector("#dashboard-transport-period").addEventListener("change", renderOverviewMetrics);
document.querySelector("#dashboard-transport-date").addEventListener("change", renderOverviewMetrics);
document.querySelector("#dashboard-port-period").addEventListener("change", renderOverviewMetrics);
document.querySelector("#dashboard-port-date").addEventListener("change", renderOverviewMetrics);
document.querySelector("#dashboard-trucks-chart-mode").addEventListener("change", renderOverviewMetrics);
document.querySelector("#dashboard-ports-chart-mode").addEventListener("change", renderOverviewMetrics);

function updatePermitSaveButton() {
  document.querySelector("#permit-update-save").disabled =
    !document.querySelector("#permit-status").value && !document.querySelector("#permit-cleared-by").value;
}

function buildWeighbridgeForm() {
  const fields = document.querySelector("#weighbridge-fields");
  const renderField = (index) => {
    const label = weighbridgeSheetHeaders[index];
    if ([3, 10, 11].includes(index)) return "";
    const columnName = `Column ${String.fromCharCode(65 + index)}`;
    const fieldLabel = ({
      4: "Time weigh in",
      5: "Time weigh out",
      6: "Company",
      7: "Hauler",
      8: "Driver",
      9: "Plate no.",
      12: "Tare-in",
      13: "Tare-out",
      14: "Net weight"
    })[index] || label.trim() || `${columnName} (header is blank in the source sheet)`;
    const control = index === 18 || index === 19
      ? `<select name="column${index}"></select>`
      : index === 17
      ? `<textarea name="column${index}" rows="2"></textarea>`
      : `<input name="column${index}" type="text" autocomplete="off"${index === 12 || index === 13 ? ' inputmode="decimal"' : ""}${index === 2 ? ' readonly placeholder="Assigned when saved"' : ""}${index === 14 ? ' readonly title="Calculated from tare-out minus tare-in"' : ""}${index === 16 ? ' readonly placeholder="Recorded when saved" title="Automatically recorded when the entry is saved"' : ""}>`;
    const accreditation = index === 7 ? `<fieldset class="weighbridge-accreditation"><legend>Weigh slip accreditation</legend>
    <label><input type="checkbox" name="accreditation" value="Accredited"> Accredited</label>
    <label><input type="checkbox" name="accreditation" value="Non-accredited"> Non-accredited</label>
    <small>Applies only to this slip. Leave both unchecked if unclassified.</small>
  </fieldset>` : "";
    const fieldClass = index === 17 ? "field weighbridge-record-wide" : "field";
    return `<label class="${fieldClass}"><span>${escapeHtml(fieldLabel)}${[14, 16].includes(index) ? " (automatic)" : ""}</span>${control}</label>${accreditation}`;
  };
  const renderFields = (...indices) => indices.map(renderField).join("");
  fields.innerHTML = `
    <section class="weighbridge-form-section" aria-labelledby="weighbridge-client-heading">
      <h3 id="weighbridge-client-heading">Client information</h3>
      <div class="weighbridge-client-grid">${renderFields(6, 7, 8, 9)}</div>
    </section>
    <section class="weighbridge-form-section" aria-labelledby="weighbridge-measurement-heading">
      <h3 id="weighbridge-measurement-heading">Weighbridge details</h3>
      <div class="weighbridge-measurement-grid">
        <div class="weighbridge-measurement-pair">${renderFields(4, 12)}</div>
        <div class="weighbridge-measurement-pair">${renderFields(5, 13)}</div>
        ${renderFields(14)}
      </div>
    </section>
    <section class="weighbridge-form-section weighbridge-record-section" aria-labelledby="weighbridge-record-heading">
      <h3 id="weighbridge-record-heading">Other record details</h3>
      <div class="weighbridge-record-grid">${renderFields(0, 1, 2, 15, 16, 17, 18, 19)}</div>
    </section>`;
}

function buildExaminationForm() {
  const fields = document.querySelector("#examination-fields");
  const { shipmentTypes, ports, serviceLocations, truckTypes, fieldOrder } = window.EAD_EXAMINATION_FORM;
  const companies = [...new Set(fabSheetRecords.map((record) => record.column3.trim()).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right));
  const brokerages = [...new Set(fabSheetRecords.map((record) => record.column4.trim()).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right));
  const select = (name, placeholder, options, required = false) =>
    `<select name="${name}"${required ? " required" : ""}><option value="">${escapeHtml(placeholder)}</option>${options.map((option) => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`).join("")}</select>`;
  const radio = (name, label) =>
    `<fieldset class="examination-radio-field"><legend>${escapeHtml(label)} <span class="examination-required">*</span></legend><div><label><input type="radio" name="${name}" value="Yes" required> Yes</label><label><input type="radio" name="${name}" value="No" required> No</label></div></fieldset>`;
  const order = fieldOrder(fabSheetHeaders);
  const renderedFields = order.map((index) => {
    if ((index >= 15 && index <= 18) || [27, 28, 32].includes(index)) return "";
    const label = fabSheetHeaders[index];
    const columnName = `Column ${String.fromCharCode(65 + index)}`;
    const fieldLabel = label.trim() || `${columnName} (header is blank in the source sheet)`;
    const name = `column${index}`;
    let control;
    const required = [3, 4, 5, 6, 8, 9, 20, 22].includes(index);
    if (index === 0 || index === 1 || index === 2) {
      control = `<input name="${name}" type="text" readonly>`;
    } else if (index === 3 || index === 4 || index === 8) {
      control = select(name, `Select ${index === 3 ? "company" : index === 4 ? "brokerage/forwarder" : "shipment type"}`,
        index === 3 ? companies : index === 4 ? brokerages : shipmentTypes, true);
    } else if (index === 7 || index === 10) {
      return radio(name, index === 7 ? "Co-load shipment" : "Partial transaction");
    } else if (index === 12) {
      return `<label class="field" id="examination-port-field" hidden><span>Port of loading <span class="examination-required">*</span></span>${select(name, "Select port", ports, true)}</label><label class="field" id="examination-other-port-field" hidden><span>Other port <span class="examination-required">*</span></span><input name="otherPort" type="text"></label>`;
    } else if (index === 13) {
      return `<label class="field" id="examination-transhipment-field" hidden><span>Transhipment number <span class="examination-required">*</span></span><input name="${name}" type="text"></label>`;
    } else if (index === 14) {
      return `<label class="field"><span>Type of truck <span class="examination-required">*</span></span>${select("truckType", "Select type", truckTypes, true)}</label>`;
    } else if (index === 19) {
      return `<label class="field" id="examination-vessel-field" hidden><span>Vessel name <span class="examination-required">*</span></span><input name="${name}" type="text"></label>`;
    } else if (index === 20) {
      control = `<input name="${name}" type="text" inputmode="numeric" pattern="[0-9]+" title="Enter a whole number of trucks" required>`;
    } else if (index === 21) {
      return `<label class="field"><span>Service required at <span class="examination-required">*</span></span>${select(name, "Select service location", serviceLocations, true)}</label><label class="field" id="examination-other-service-field" hidden><span>Other service location <span class="examination-required">*</span></span><input name="otherService" type="text"></label>`;
    } else if (index === 22) {
      return `<label class="field"><span>Time of Request <span class="examination-required">*</span></span><input name="${name}" type="text" placeholder="e.g. 1:30 PM" autocomplete="off" required><small id="examination-previous-request-date" hidden></small></label>`;
    } else if (window.EAD_EXAMINATION_FORM.staffTimeIndexes.includes(index)) {
      control = `<input name="${name}" type="text" placeholder="e.g. 1:30 PM" autocomplete="off">`;
    } else if (index === 26) {
      control = select(name, "Select person", getExaminationAttendees());
    } else if (index === 29) {
      return `<div class="field examination-tagged-date-field"><label for="examination-date-tagged"><span>${escapeHtml(fieldLabel)}</span></label><input id="examination-date-tagged" name="${name}" type="date" aria-describedby="examination-previous-tagged-date"><small id="examination-previous-tagged-date" hidden></small><label id="examination-clear-tagged-date-label" hidden><input name="clearLegacyTaggedDate" type="checkbox"> Clear previous value</label></div>`;
    } else if (index === 33) {
      control = `<textarea name="${name}" rows="2"></textarea>`;
    } else {
      control = `<input name="${name}" type="text" autocomplete="off"${required ? " required" : ""}>`;
    }
    return `<label class="field"><span>${escapeHtml(fieldLabel)}${required ? ' <span class="examination-required">*</span>' : ""}</span>${control}</label>`;
  });
  const sectionFields = (staff) => renderedFields.filter((_, position) => (order[position] >= 23) === staff).join("");
  fields.innerHTML = `<fieldset class="examination-record-section"><legend>Client request and filing details</legend><p>Includes the automatically assigned filing date, time, and control number.</p><div class="examination-record-grid">${sectionFields(false)}</div></fieldset>
    <fieldset class="examination-record-section"><legend>Staff processing details</legend><div class="examination-record-grid">${sectionFields(true)}</div></fieldset>`;
}

function getLocalDateValue() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function buildManualPermitStaffForm() {
  const container = document.querySelector("#manual-permit-staff-fields");
  const fields = [...window.EAD_MANUAL_PERMIT.clientFields, ...window.EAD_MANUAL_PERMIT.staffFields];
  container.innerHTML = fields.map((field) => {
    if (field.type === "bring-classification" || field.type === "bring-purposes") return renderManualPermitBringChoices(field);
    if (field.type === "transfer-attachments") return renderManualPermitTransferChoices(field);
    if (field.name === "documentReferenceNumber") {
      return `<section class="manual-permit-documents manual-permit-wide-field" aria-label="Documents"><strong>Documents</strong><label class="field"><span>${escapeHtml(field.label)} *</span><input name="${field.name}" type="text" required autocomplete="off"></label><div id="manual-permit-attachments" class="manual-permit-attachments"></div></section>`;
    }
    let control;
    if (field.name === "status") {
      control = '<input name="status" type="hidden" required>';
    } else if (field.type === "staff") {
      control = `<select name="${field.name}"><option value="">Select ${escapeHtml(field.label.toLowerCase())}</option></select>`;
    } else if (field.type === "select") {
      const options = window.EAD_MANUAL_PERMIT[field.options];
      control = `<select name="${field.name}"${field.required ? " required" : ""}><option value="">Select ${escapeHtml(field.label.toLowerCase())}</option>${options.map((option) => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`).join("")}</select>`;
    } else if (field.type === "textarea" || ["quantity", "unitOfMeasure", "itemDollarValues", "itemPesoValues"].includes(field.name)) {
      control = `<textarea name="${field.name}" rows="3"${field.required ? " required" : ""}></textarea>`;
    } else {
      control = `<input name="${field.name}" type="${field.type}"${field.required ? " required" : ""}${field.readonly ? " readonly" : ""} autocomplete="off">`;
    }
    if (field.name === "status") return control;
    const isWideField = field.type === "textarea";
    return `<label class="field${isWideField ? " manual-permit-wide-field" : ""}"><span>${escapeHtml(field.label)}${field.required || ["transfer", "otherPurpose"].includes(field.conditional) ? " *" : ""}</span>${control}</label>`;
  }).join("");
  updateManualPermitStaffScopes();
  updateManualPermitPurposeFields(document.querySelector("#manual-permit-staff-form"));
  updateManualPermitTransferFields(document.querySelector("#manual-permit-staff-form"));
  updateManualPermitBringFields(document.querySelector("#manual-permit-staff-form"));
}

function updateManualPermitStaffScopes() {
  const form = document.querySelector("#manual-permit-staff-form");
  const permitType = form.elements.namedItem("permitType").value;
  const scopeField = form.elements.namedItem("scope");
  const currentScope = scopeField.value;
  const config = window.EAD_MANUAL_PERMIT;
  const scopes = config.scopesByPermitType[permitType] || config.scopes;
  scopeField.innerHTML = `<option value="">Select ${escapeHtml(config.clientFields.find((field) => field.name === "scope").label.toLowerCase())}</option>${scopes.map((scope) => `<option value="${escapeHtml(scope)}">${escapeHtml(scope)}</option>`).join("")}`;
  if (scopes.includes(currentScope)) scopeField.value = currentScope;
  updateManualPermitTransferFields(form);
}

const manualPermitModal = document.querySelector("#manual-permit-modal");
const manualPermitStaffForm = document.querySelector("#manual-permit-staff-form");

function getEligibleStaffByPositions(positions) {
  const staff = isSheetsConnected() ? manualPermitStaff : users.filter(({ status }) => ["Active", "Pending setup"].includes(status));
  if (!Array.isArray(staff)) throw new Error("Eligible staff are unavailable. Refresh the portal.");
  return staff.filter(({ name, position }) => name && positions.includes(position))
    .sort((left, right) => left.name.localeCompare(right.name));
}

function manualPermitEligibleStaff(permitType, fieldName) {
  if (fieldName === "encoder") return getEligibleStaffByPositions(manualPermitReviewerPositions);
  const positions = fieldName === "recommendedBy"
    ? (manualPermitUsesRecommendation(permitType) ? ["Document Examiner III"] : [])
    : manualPermitUsesRecommendation(permitType)
      ? ["Division Manager A", "Enterprise Services Officer V"]
      : ["ENGP", "EXGP"].includes(permitType)
        ? examinationClearerPositions
        : [];
  return getEligibleStaffByPositions(positions);
}

function updateManualPermitStaffChoices() {
  const permitType = manualPermitStaffForm.elements.namedItem("permitType").value;
  const labels = { encoder: "reviewed by", recommendedBy: "recommended by", approver: "approved by" };
  ["encoder", "recommendedBy", "approver"].forEach((name) => {
    const select = manualPermitStaffForm.elements.namedItem(name);
    const current = select.value;
    const eligible = manualPermitEligibleStaff(permitType, name);
    const previous = current && !eligible.some((staff) => staff.name === current)
      ? `<option value="${escapeHtml(current)}">${escapeHtml(current)} (previous selection; no longer eligible)</option>`
      : "";
    select.innerHTML = `<option value="">Select ${labels[name]}</option>${previous}${eligible.map((staff) =>
      `<option value="${escapeHtml(staff.name)}">${escapeHtml(staff.name)} — ${escapeHtml(staff.position)}</option>`).join("")}`;
    select.value = current;
  });
}

function updateManualPermitValidity() {
  const form = manualPermitStaffForm;
  const recommended = form.elements.namedItem("recommendedDate");
  const recommendedBy = form.elements.namedItem("recommendedBy");
  const approved = form.elements.namedItem("approvedDate");
  const validUntil = form.elements.namedItem("validUntil");
  const usesRecommendation = manualPermitUsesRecommendation(form.elements.namedItem("permitType").value);
  const status = form.elements.namedItem("status").value;
  const active = ["Issued", "Completed", "Approved"].includes(status);
  const recommendedStage = status === "Recommended";
  recommended.closest("label").hidden = !usesRecommendation;
  recommended.disabled = !usesRecommendation;
  recommendedBy.closest("label").hidden = !usesRecommendation;
  recommendedBy.disabled = !usesRecommendation;
  recommended.required = (active || recommendedStage) && usesRecommendation;
  recommendedBy.required = (active || recommendedStage) && usesRecommendation;
  form.elements.namedItem("approver").required = active;
  approved.required = active;
  validUntil.value = active
    ? calculateManualPermitValidUntil(usesRecommendation ? recommended.value : approved.value)
    : "";
}

function renderManualPermitAttachments(container, record) {
  const rawIds = String(record?.attachmentIds || "");
  const ids = rawIds ? rawIds.split(";").map((id) => id.trim()) : [];
  const documentTypes = String(record?.attachmentTypes || "").split(";").map((type) => type.trim());
  const localPhotos = Array.isArray(record?.attachmentPhotos) ? record.attachmentPhotos : [];
  const links = ids.map((id, index) => {
    if (!/^[A-Za-z0-9_-]+$/.test(id)) return `<span>Attachment ${index + 1}: invalid file ID</span>`;
    const label = `View attachment ${index + 1}: ${documentTypes[index] || "Type not specified"}`;
    return `<a class="button button-outline" href="https://drive.google.com/file/d/${encodeURIComponent(id)}/view" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
  });
  localPhotos.forEach((photo, index) => {
    const label = `View attachment ${index + 1}: ${photo?.documentType || "Type not specified"} — ${photo?.name || `Photo ${index + 1}`}`;
    links.push(`<button class="button button-outline" type="button" data-local-permit-photo="${index}">${escapeHtml(label)}</button>`);
  });
  container.innerHTML = `<strong>Application attachments</strong><div>${links.length ? links.join("") : "No photos attached."}</div>${ids.length ? "<small>Drive attachments open in a new tab and require access to the private folder.</small>" : ""}`;
}

let manualPermitPdfUrl = "";
let manualPermitPdfName = "";
let manualPermitPrintGeneration = 0;

function openManualPermitPrintView() {
  const form = manualPermitStaffForm;
  const value = (name) => {
    const field = form.elements.namedItem(name);
    return field && !field.disabled ? String(field.value || "").trim() : "";
  };
  const templates = {
    PBI: { title: "MANUAL PERMIT TO BRING-IN", reference: "EAD-FM-011 Rev. 01", file: "EAD-FM-011 Rev.01 Manual Permit to Bring-In.pdf" },
    PBO: { title: "MANUAL PERMIT TO BRING-OUT", reference: "EAD-FM-012 Rev. 01", file: "EAD-FM-012 Rev.01 Manual Permit to Bring-Out.pdf" },
    ENGP: { title: "MANUAL ENTRY GATE PASS", reference: "EAD-FM-001 Rev. 01", file: "EAD-FM-001 Rev. 01 Manual Entry Gate Pass.pdf" },
    EXGP: { title: "MANUAL EXIT GATE PASS", reference: "EAD-FM-002 Rev. 01", file: "EAD-FM-002 Rev. 01 Manual Exit Gate Pass.pdf" },
    "Transfer Notification": { title: "MANUAL TRANSFER NOTIFICATION", reference: "EAD-FM-003 Rev. 01", file: "EAD-FM-003 Rev. 01 Manual Transfer Notification.pdf" }
  };
  const permitType = value("permitType");
  const template = templates[permitType];
  if (!template) {
    showToast("Select a permit type before opening the printable form.");
    form.elements.namedItem("permitType").focus();
    return;
  }
  const record = manualPermitRecords.find((item) => item.recordId === value("recordId"));
  manualPermitPrintRecord = record || null;
  manualPermitPrintValues = null;
  manualPermitPrintType = permitType;
  renderManualPermitAttachments(document.querySelector("#manual-permit-print-attachments"), record);
  const downloadButton = document.querySelector("#manual-permit-print-button");
  const signButton = document.querySelector("#manual-permit-sign-button");
  const openPreviewLink = document.querySelector("#manual-permit-pdf-open");
  const printFields = document.querySelector("#manual-permit-print-fields");
  const printNote = document.querySelector("#manual-permit-print-note");
  const generation = ++manualPermitPrintGeneration;
  if (manualPermitPdfUrl) URL.revokeObjectURL(manualPermitPdfUrl);
  manualPermitPdfUrl = "";
  openPreviewLink.removeAttribute("href");
  openPreviewLink.classList.add("is-hidden");
  manualPermitPdfName = permitType === "Transfer Notification" ? "tn" : permitType.toLowerCase();
  const names = [
    "controlNumber", "status", "clientName", "clientEmail", "officialNameAndSignature", "clientPhone", "scope", "purpose", "purposeOther",
    "applicationDate", "enterprise", "supplierOrConsignee", "documentReferenceNumber",
    "partyAddress", "containerTruckCount", "bringPurposeOther", "ttcbwPboNumber", "ttncbwPboNumber",
    "commodityDescription", "quantity", "unitOfMeasure", "itemDollarValues", "itemPesoValues", "dollarValue", "pesoValue",
    "encoder", "recommendedBy", "recommendedDate", "approver", "approvedDate", "validUntil", "remarks"
  ];
  const values = Object.fromEntries(names.map((name) => [name, value(name)]));
  ["bringClassification", "bringPurposes"].forEach((name) => {
    values[name] = [...form.querySelectorAll(`input[name="${name}"]:checked:not(:disabled)`)].map((input) => input.value).join("; ");
  });
  manualPermitPrintValues = values;
  const printableRecordMatches = Boolean(record) && Object.entries(values).every(([name, currentValue]) =>
    String(record[name] || "").trim() === String(currentValue || "").trim());
  printFields.innerHTML = '<p role="status">Preparing the populated form preview...</p>';
  downloadButton.disabled = true;
  signButton.disabled = true;
  signButton.textContent = "Apply signature & update audit";
  printNote.textContent = "The populated PDF includes current review edits, which are not saved until you save the record. Only details with fields on the form are printed. Open the PDF preview to review it before downloading or printing.";
  document.querySelector("#manual-permit-print-reference").textContent = template.reference;
  document.querySelector("#manual-permit-print-title").textContent = template.title;
  document.querySelector("#manual-permit-original").href = `./${encodeURIComponent(template.file)}`;
  document.querySelector("#manual-permit-print-modal").classList.remove("is-hidden");
  document.querySelector("#manual-permit-print-close").focus();
  prepareSigningButton("manual-permit", record?.recordId || "", record, signButton, printNote, () => {})
    .then((loadedSignature) => {
      if (!printableRecordMatches) {
        signButton.disabled = true;
        printNote.textContent = "Save the current permit edits before applying a signature.";
        return createManualPermitPdf(permitType, values);
      }
      const signature = loadedSignature;
      if (signature) signButton.textContent = "Signature recorded";
      return createManualPermitPdf(permitType, values, signature);
    })
    .then((bytes) => {
    if (generation !== manualPermitPrintGeneration) return;
    manualPermitPdfUrl = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    status.textContent = "Populated PDF ready. Open the preview to review it before downloading or printing.";
    printFields.replaceChildren(status);
    openPreviewLink.href = manualPermitPdfUrl;
    openPreviewLink.classList.remove("is-hidden");
  }).catch((error) => {
    if (generation !== manualPermitPrintGeneration) return;
    printFields.innerHTML = '<p role="alert"></p>';
    printFields.firstElementChild.textContent = `Unable to prepare the permit PDF: ${error.message}`;
    downloadButton.disabled = true;
  });
}

function closeManualPermitPrintView() {
  manualPermitPrintGeneration += 1;
  documentSignatureGeneration += 1;
  if (manualPermitPdfUrl) URL.revokeObjectURL(manualPermitPdfUrl);
  manualPermitPdfUrl = "";
  const openPreviewLink = document.querySelector("#manual-permit-pdf-open");
  openPreviewLink.removeAttribute("href");
  openPreviewLink.classList.add("is-hidden");
  document.querySelector("#manual-permit-print-modal").classList.add("is-hidden");
  manualPermitPrintRecord = null;
  manualPermitPrintValues = null;
  manualPermitPrintType = "";
  document.querySelector("#manual-permit-view").focus();
}

async function signManualPermitPrint() {
  const signButton = document.querySelector("#manual-permit-sign-button");
  const record = manualPermitPrintRecord;
  const values = manualPermitPrintValues;
  const permitType = manualPermitPrintType;
  const generation = manualPermitPrintGeneration;
  if (!record || !values) {
    showToast("Save this permit before signing it.");
    return;
  }
  const changed = Object.entries(values).some(([name, value]) =>
    String(record[name] || "").trim() !== String(value || "").trim());
  if (changed) {
    showToast("Save the current permit edits before signing so the signature matches the saved record.");
    return;
  }
  signButton.disabled = true;
  let signature;
  try {
    signature = await signDocumentRecord(
      "manual-permit",
      record.recordId,
      record,
      record.controlNumber || permitType
    );
    if (!signature) {
      signButton.disabled = false;
      return;
    }
  } catch (error) {
    signButton.disabled = false;
    showToast(`Could not sign this permit: ${error.message}`);
    return;
  }
  if (generation !== manualPermitPrintGeneration) return;
  if (manualPermitPdfUrl) URL.revokeObjectURL(manualPermitPdfUrl);
  manualPermitPdfUrl = "";
  const previewLink = document.querySelector("#manual-permit-pdf-open");
  previewLink.removeAttribute("href");
  previewLink.classList.add("is-hidden");
  document.querySelector("#manual-permit-print-button").disabled = true;
  try {
    const bytes = await createManualPermitPdf(permitType, values, signature);
    if (generation !== manualPermitPrintGeneration) return;
    manualPermitPdfUrl = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    document.querySelector("#manual-permit-pdf-open").href = manualPermitPdfUrl;
    document.querySelector("#manual-permit-pdf-open").classList.remove("is-hidden");
    document.querySelector("#manual-permit-print-button").disabled = false;
    signButton.textContent = "Signature recorded";
    document.querySelector("#manual-permit-print-note").textContent =
      `Authenticated signature recorded for ${signature.signerName} at ${new Date(signature.signedAt).toLocaleString("en-PH")}. The signed PDF is prepared for download or printing.`;
    showToast("Signature recorded for this saved permit revision.");
  } catch (error) {
    signButton.disabled = true;
    signButton.textContent = "Signature recorded";
    document.querySelector("#manual-permit-print-note").textContent =
      `The signature audit was recorded, but the signed PDF could not be prepared: ${error.message}`;
    showToast(`Signature recorded, but the signed permit PDF could not be prepared: ${error.message}`);
  }
}

function closeManualPermitModal() {
  manualPermitModal.classList.add("is-hidden");
  manualPermitStaffForm.reset();
}

function openManualPermitModal(record = null, processRequest = false) {
  manualPermitStaffForm.reset();
  const nextRecord = {
    ...(record || {}),
    status: record?.status || "Pending Staff Review",
    applicationDate: record?.applicationDate || getLocalDateValue()
  };
  manualPermitStaffForm.elements.namedItem("recordId").value = record?.recordId || "";
  manualPermitStaffForm.elements.namedItem("permitType").value = nextRecord.permitType || "";
  updateManualPermitPurposeFields(manualPermitStaffForm);
  ["encoder", "recommendedBy", "approver"].forEach((name) => {
    const select = manualPermitStaffForm.elements.namedItem(name);
    select.innerHTML = `<option value="${escapeHtml(nextRecord[name] || "")}">${escapeHtml(nextRecord[name] || "")}</option>`;
  });
  updateManualPermitStaffChoices();
  [...window.EAD_MANUAL_PERMIT.clientFields, ...window.EAD_MANUAL_PERMIT.staffFields].forEach(({ name }) => {
    if (name === "bringClassification" || name === "bringPurposes" || name === "transferAttachmentTypes") return;
    const field = manualPermitStaffForm.elements.namedItem(name);
    if (field) field.value = nextRecord[name] || "";
  });
  ["dollarValue", "pesoValue"].forEach((name) => {
    manualPermitStaffForm.elements.namedItem(name).closest("label").hidden = !nextRecord[name];
  });
  renderManualPermitAttachments(document.querySelector("#manual-permit-attachments"), record);
  updateManualPermitStaffScopes();
  updateManualPermitPurposeFields(manualPermitStaffForm);
  setManualPermitBringChoices(manualPermitStaffForm, nextRecord);
  setManualPermitTransferChoices(manualPermitStaffForm, nextRecord);
  updateManualPermitValidity();
  document.querySelector("#manual-permit-modal-title").textContent = processRequest
    ? "Review client application"
    : record ? "Edit manual permit record" : "Add staff permit record";
  document.querySelector("#manual-permit-save").textContent = processRequest
    ? "Issue permit"
    : record ? "Save changes" : "Save staff record";
  const actionButtons = ["reject", "amend", "recommend", "approve"].map((action) =>
    document.querySelector(`#manual-permit-${action}`));
  const reviewing = Boolean(record);
  actionButtons.forEach((button) => { button.classList.toggle("is-hidden", !reviewing); });
  document.querySelector("#manual-permit-save").classList.toggle("is-hidden", reviewing);
  const permitType = manualPermitStaffForm.elements.namedItem("permitType").value;
  document.querySelector("#manual-permit-recommend").classList.toggle(
    "is-hidden",
    !reviewing || !manualPermitUsesRecommendation(permitType)
  );
  document.querySelector(".manual-permit-note").textContent =
    "Select eligible staff for recommendations and approvals. Approving assigns a control number; Amend sends a correction link to the client when connected.";
  manualPermitModal.classList.remove("is-hidden");
  manualPermitStaffForm.elements.namedItem("clientName").focus();
}

async function handleManualPermitSave(event) {
  event.preventDefault();
  uppercaseFormText(manualPermitStaffForm);
  const formData = new FormData(manualPermitStaffForm);
  const recordId = String(formData.get("recordId") || "");
  const record = {};
  const existingRecord = manualPermitRecords.find((item) => item.recordId === recordId);
  [...window.EAD_MANUAL_PERMIT.clientFields, ...window.EAD_MANUAL_PERMIT.staffFields].forEach(({ name }) => {
    record[name] = ["bringClassification", "bringPurposes", "transferAttachmentTypes"].includes(name)
      ? formData.getAll(name).map((value) => String(value).trim()).join("; ")
      : String(formData.get(name) || "").trim();
  });
  if (record.permitType === "Transfer Notification") {
    if (!window.EAD_MANUAL_PERMIT.transferTypes.includes(record.transferType)) {
      showToast("Choose Single or Multiple for the transfer type.");
      manualPermitStaffForm.elements.namedItem("transferType").focus();
      return;
    }
    if (record.transferAttachmentTypes.split("; ").filter(Boolean).some((type) => !window.EAD_MANUAL_PERMIT.attachmentTypes.includes(type))) {
      showToast("Choose valid attachment types for the Transfer Notification.");
      return;
    }
  } else {
    record.transferType = "";
    record.transferAttachmentTypes = "";
  }
  const itemCount = record.commodityDescription.split(";").length;
  const itemFields = ["commodityDescription", "quantity", "unitOfMeasure", "itemDollarValues", "itemPesoValues"];
  if (itemFields.some((name) => {
    const values = String(record[name] || "").split(";").map((value) => value.trim());
    return values.length !== itemCount || values.some((value) => !value);
  })) {
    showToast("Complete quantity, description, unit of measure, USD value, and PHP value for every commodity. Use NCV when a value is not applicable.");
    manualPermitStaffForm.elements.namedItem("commodityDescription").focus();
    return;
  }
  const allowedScopes = window.EAD_MANUAL_PERMIT.scopesByPermitType[record.permitType] || [];
  if (!allowedScopes.includes(record.scope)) {
    showToast("Choose an applicant type supported by the selected permit type.");
    manualPermitStaffForm.elements.namedItem("scope").focus();
    return;
  }
  const purposes = getManualPermitPurposes(record.permitType);
  if (purposes.length &&
      (!purposes.includes(record.purpose) || (record.purpose === "Other" && !record.purposeOther))) {
    showToast("Choose a purpose and specify it if you select Other.");
    manualPermitStaffForm.elements.namedItem(record.purpose === "Other" ? "purposeOther" : "purpose").focus();
    return;
  }
  const active = ["Issued", "Completed", "Approved"].includes(record.status);
  const startField = manualPermitUsesRecommendation(record.permitType) ? "recommendedDate" : "approvedDate";
  const restrictedField = record.status === "Recommended" ? "recommendedBy" : record.status === "Approved" ? "approver" : "";
  if (restrictedField && !manualPermitEligibleStaff(record.permitType, restrictedField).some((staff) => staff.name === record[restrictedField])) {
    showToast(`Select an eligible ${restrictedField === "approver" ? "approver" : "recommender"} for this permit type.`);
    manualPermitStaffForm.elements.namedItem(restrictedField).focus();
    return;
  }
  if (record.status === "Recommended" &&
      (!manualPermitUsesRecommendation(record.permitType) || !record.recommendedDate || !record.recommendedBy)) {
    showToast("Enter Reviewed By, Recommended by, and Date recommended before recommending the application.");
    manualPermitStaffForm.elements.namedItem(!record.recommendedBy ? "recommendedBy" : "recommendedDate").focus();
    return;
  }
  if (active && !calculateManualPermitValidUntil(record[startField])) {
    showToast(`Enter a valid ${startField === "recommendedDate" ? "date recommended" : "date approved"} to calculate the 30-day validity.`);
    manualPermitStaffForm.elements.namedItem(startField).focus();
    return;
  }
  record.validUntil = active ? calculateManualPermitValidUntil(record[startField]) : "";
  record.submittedAt = existingRecord?.submittedAt || new Date().toISOString();
  if (existingRecord?.timeIn) record.timeIn = existingRecord.timeIn;
  if (existingRecord?.timeOut) record.timeOut = existingRecord.timeOut;
  if (existingRecord?.attachmentIds) record.attachmentIds = existingRecord.attachmentIds;
  if (existingRecord?.attachmentTypes) record.attachmentTypes = existingRecord.attachmentTypes;
  if (existingRecord?.attachmentPhotos) record.attachmentPhotos = existingRecord.attachmentPhotos;
  if (record.status !== "Pending Staff Review" && !record.encoder) {
    showToast("Enter the reviewer before changing the request from pending.");
    manualPermitStaffForm.elements.namedItem("encoder").focus();
    return;
  }

  const saveButton = document.querySelector("#manual-permit-save");
  let purposeConfirmed = true;
  let datesConfirmed = true;
  let controlConfirmed = true;
  let recommendationConfirmed = true;
  let bringConfirmed = true;
  let valuesConfirmed = true;
  let transferConfirmed = true;
  let notificationWarning = "";
  saveButton.disabled = true;
  try {
    if (isSheetsConnected()) {
      const result = await sendDatabaseRequest("saveManualPermit", { recordId, record, expectedStatus: existingRecord?.status || "" });
      record.recordId = result.recordId;
      record.attachmentIds = result.attachmentIds;
      record.attachmentTypes = result.attachmentTypes;
      if (!record.recordId) throw new Error("The database did not confirm the manual permit record.");
      record.controlNumber = String(result.controlNumber || "");
      if (result.correctionEmailStatus === "failed") {
        notificationWarning = `The record was saved, but the correction link could not be sent or cleared: ${result.correctionEmailError || "Contact the administrator."}`;
      } else if (record.status === "Returned" && result.correctionEmailStatus !== "sent") {
        notificationWarning = "The record was saved, but the correction email was not confirmed. Update the backend and check the record.";
      }
      controlConfirmed = result.controlNumberVersion === 1 && (!active || Boolean(record.controlNumber));
      recommendationConfirmed = !manualPermitUsesRecommendation(record.permitType) ||
        result.recommendedBy === record.recommendedBy;
      record.recommendedBy = String(result.recommendedBy || "");
      purposeConfirmed = !purposes.length ||
        (result.purpose === record.purpose && result.purposeOther === record.purposeOther);
      bringConfirmed = !["PBI", "PBO"].includes(record.permitType) ||
        window.EAD_MANUAL_PERMIT.bringDetailFields.every((name) => result[name] === record[name]);
      valuesConfirmed = ["itemDollarValues", "itemPesoValues"].every((name) => result[name] === record[name]);
      transferConfirmed = result.transferType === record.transferType &&
        result.transferAttachmentTypes === record.transferAttachmentTypes;
      datesConfirmed = result.validityVersion === 1 && ["recommendedDate", "approvedDate", "validUntil"]
        .every((field) => result[field] === record[field]);
      ["recommendedDate", "approvedDate", "validUntil"].forEach((field) => {
        record[field] = String(result[field] || "");
      });
      record.purpose = result.purpose || "";
      record.purposeOther = result.purposeOther || "";
    } else {
      const saved = await withManualPermitLocalLock(() => {
        const records = readManualPermitLocalRecords();
        const current = recordId ? records.find((item) => item.recordId === recordId) : null;
        if (recordId && !current) throw new Error("The manual permit record no longer exists. Refresh and retry.");
        if (current?.controlNumber && current.permitType !== record.permitType) {
          throw new Error("The permit type cannot be changed after a control number has been assigned.");
        }
        record.recordId = recordId || `manual-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        record.controlNumber = current?.controlNumber || "";
        if (current?.timeIn) record.timeIn = current.timeIn;
        if (current?.timeOut) record.timeOut = current.timeOut;
        if (current?.attachmentIds) record.attachmentIds = current.attachmentIds;
        if (current?.attachmentTypes) record.attachmentTypes = current.attachmentTypes;
        if (current?.attachmentPhotos) record.attachmentPhotos = current.attachmentPhotos;
        if (active && !record.controlNumber) record.controlNumber = nextLocalManualPermitNumber(record.permitType, records);
        const updated = recordId
          ? records.map((item) => item.recordId === recordId ? record : item)
          : [record, ...records];
        window.localStorage.setItem(window.EAD_MANUAL_PERMIT.storageKey, JSON.stringify(updated));
        return updated;
      });
      manualPermitRecords = saved;
      if (record.status === "Returned") notificationWarning = "Preview only: the record was returned, but no email was sent.";
    }
    if (isSheetsConnected()) {
      manualPermitRecords = recordId
        ? manualPermitRecords.map((item) => item.recordId === recordId ? record : item)
        : [record, ...manualPermitRecords];
    }
    closeManualPermitModal();
    renderManualPermits();
    showToast(notificationWarning
      ? notificationWarning
      : !recommendationConfirmed
      ? "The record was saved, but Recommended by was not confirmed. Update the backend and check the record."
      : !controlConfirmed
      ? "The record was saved, but automatic numbering was not confirmed. Update the backend and check the record."
      : !datesConfirmed
      ? "The record was saved, but its dates were not confirmed. Update the backend and check the record."
      : !purposeConfirmed
      ? "The record was saved, but its purpose was not confirmed. Update the backend and check the record."
      : !bringConfirmed
      ? "The record was saved, but its PBI/PBO details were not confirmed. Update the backend and check the record."
      : !valuesConfirmed
      ? "The record was saved, but its item values were not confirmed. Update the backend and check the record."
      : !transferConfirmed
      ? "The record was saved, but its transfer type or attachment checklist was not confirmed. Update the backend and check the record."
      : recordId
      ? "Manual permit record updated."
      : "Manual permit staff record saved.");
  } catch (error) {
    showToast(`Could not save manual permit record: ${error.message}`);
  } finally {
    saveButton.disabled = false;
  }
}

async function handleManualPermitTableAction(button) {
  const record = manualPermitRecords.find((item) => item.recordId === button.dataset.recordId);
  if (!record) {
    showToast("That manual permit record could not be found. Refresh the list and try again.");
    return;
  }
  if (button.dataset.manualPermitAction === "view") {
    openManualPermitModal(record, record.status === "Pending Staff Review");
    manualPermitStaffForm.elements.namedItem("applicationDate").value = record.applicationDate || "";
    openManualPermitPrintView();
    return;
  }
  if (button.dataset.manualPermitAction === "process") {
    openManualPermitModal(record, true);
    return;
  }
  if (button.dataset.manualPermitAction === "edit") {
    openManualPermitModal(record);
    return;
  }
  if (button.dataset.manualPermitAction !== "delete" ||
      !window.confirm(`Delete the manual permit record for ${record.enterprise || record.clientName}?`)) return;
  try {
    if (isSheetsConnected()) {
      await sendDatabaseRequest("deleteManualPermit", { recordId: record.recordId });
      manualPermitRecords = manualPermitRecords.filter((item) => item.recordId !== record.recordId);
    } else {
      manualPermitRecords = await withManualPermitLocalLock(() => {
        const records = readManualPermitLocalRecords();
        if (!records.some((item) => item.recordId === record.recordId)) {
          throw new Error("The manual permit record no longer exists. Refresh and retry.");
        }
        rememberLocalManualPermitNumber(records.find((item) => item.recordId === record.recordId).controlNumber);
        const updated = records.filter((item) => item.recordId !== record.recordId);
        window.localStorage.setItem(window.EAD_MANUAL_PERMIT.storageKey, JSON.stringify(updated));
        return updated;
      });
    }
    renderManualPermits();
    showToast("Manual permit record deleted.");
  } catch (error) {
    showToast(`Could not delete manual permit record: ${error.message}`);
  }
}

let editingExaminationRecordId = null;
let examinationInitialTruckType = "";
const examinationModal = document.querySelector("#examination-modal");
const examinationForm = document.querySelector("#examination-form");

function examinationTruckType(record) {
  const selected = window.EAD_EXAMINATION_FORM.truckTypes.filter((_, index) => {
    const value = String(record?.[`column${14 + index}`] || "").trim();
    return value !== "" && (!Number.isFinite(Number(value)) || Number(value) > 0);
  });
  return selected.length > 1 ? "__existing__" : selected[0] || "";
}

function updateExaminationConditionalFields() {
  const portField = examinationForm.elements.namedItem("column12");
  const port = portField.value;
  const showPort = window.EAD_EXAMINATION_FORM.requiresPort(examinationForm.elements.namedItem("column8").value);
  const otherPort = examinationForm.elements.namedItem("otherPort");
  const otherService = examinationForm.elements.namedItem("otherService");
  const transhipment = examinationForm.elements.namedItem("column13");
  const vesselName = examinationForm.elements.namedItem("column19");
  const type = examinationForm.elements.namedItem("truckType").value;
  const record = fabSheetRecords.find(({ recordId }) => recordId === editingExaminationRecordId);
  const existingVessel = type === "__existing__" && record && examinationTruckType({ column18: record.column18 }) === "Vessel";
  const showOtherPort = showPort && port === "Other";
  const showOtherService = examinationForm.elements.namedItem("column21").value === "Other";
  const showTranshipment = showPort && (showOtherPort ? otherPort.value.trim().toUpperCase() : port) === "SUBIC";
  [[portField, "examination-port-field", showPort], [otherPort, "examination-other-port-field", showOtherPort],
    [otherService, "examination-other-service-field", showOtherService],
    [transhipment, "examination-transhipment-field", showTranshipment],
    [vesselName, "examination-vessel-field", type === "Vessel" || Boolean(existingVessel)]
  ].forEach(([input, id, visible]) => {
    document.getElementById(id).hidden = !visible;
    input.disabled = !visible;
    input.required = visible;
  });
}

function closeExaminationModal() {
  examinationModal.classList.add("is-hidden");
  editingExaminationRecordId = null;
  examinationForm.reset();
}

function openExaminationModal(record = null) {
  editingExaminationRecordId = record?.recordId ?? null;
  buildExaminationForm();
  examinationForm.reset();
  document.querySelector("#examination-modal-title").textContent = record ? "Edit examination record" : "Add examination record";
  document.querySelector("#examination-save").textContent = record ? "Save changes" : "Save record";
  fabSheetHeaders.forEach((_, index) => {
    const field = examinationForm.elements.namedItem(`column${index}`);
    if (!field) return;
    const value = String(record?.[`column${index}`] || "");
    if (index === 7 || index === 10) {
      field.value = value.toUpperCase() === "YES" ? "Yes" : value.toUpperCase() === "NO" ? "No" : "";
    } else if (index === 12 || index === 21) {
      const options = index === 12 ? window.EAD_EXAMINATION_FORM.ports : window.EAD_EXAMINATION_FORM.serviceLocations;
      const isOther = value && !options.includes(value);
      field.value = isOther ? "Other" : value;
      examinationForm.elements.namedItem(index === 12 ? "otherPort" : "otherService").value = isOther ? value : "";
    } else if (index === 29) {
      const date = monitoringDate(value);
      field.value = date === null ? "" : new Date(date).toISOString().slice(0, 10);
      field.dataset.initialDate = field.value;
      if (value && date === null) {
        const note = document.querySelector("#examination-previous-tagged-date");
        note.textContent = `Previously saved value: ${value}. Choose a date to replace it; leave blank to keep it or select Clear previous value.`;
        note.hidden = false;
        document.querySelector("#examination-clear-tagged-date-label").hidden = false;
      }
    } else if (index === 1 || index === 22 || window.EAD_EXAMINATION_FORM.staffTimeIndexes.includes(index)) {
      const formatted = window.EAD_EXAMINATION_FORM.formatTime(value);
      field.value = formatted || (index === 22 ? "" : value);
      field.dataset.initialTime = field.value;
      if (index !== 22 || !value) return;
      const note = document.querySelector("#examination-previous-request-date");
      note.hidden = Boolean(field.value);
      if (!field.value) note.textContent = `Previously saved value: ${value}. Enter a request time.`;
    } else {
      if (field.tagName === "SELECT" && value && ![...field.options].some((option) => option.value === value)) {
        field.add(new Option(value, value));
      }
      field.value = value;
    }
  });
  examinationInitialTruckType = examinationTruckType(record);
  const truckField = examinationForm.elements.namedItem("truckType");
  if (examinationInitialTruckType === "__existing__") {
    truckField.add(new Option("Existing multiple shipment sizes (keep)", "__existing__"));
  }
  truckField.value = examinationInitialTruckType;
  if (!record) {
    const filed = window.EAD_EXAMINATION_FORM.filedDateTime();
    examinationForm.elements.namedItem("column0").value = filed.date;
    examinationForm.elements.namedItem("column1").value = window.EAD_EXAMINATION_FORM.formatTime(filed.time);
  }
  if (fabControlNumberIndex >= 0) {
    const controlNumberField = examinationForm.elements.namedItem(`column${fabControlNumberIndex}`);
    controlNumberField.readOnly = !record;
    if (!record) controlNumberField.value = getNextFabControlNumber();
  }
  updateExaminationConditionalFields();
  examinationModal.classList.remove("is-hidden");
  examinationForm.elements.namedItem("column0").focus();
}

async function handleExaminationRecordAction(button) {
  const record = fabSheetRecords.find(({ recordId }) => recordId === button.dataset.recordId);
  if (!record) {
    showToast("That examination record could not be found. Refresh the list and try again.");
    return;
  }
  if (button.dataset.recordAction === "view") {
    openExaminationPrintView(record);
    return;
  }
  if (button.dataset.recordAction === "edit") {
    openExaminationModal(record);
    return;
  }
  if (button.dataset.recordAction === "delete" && window.confirm(`Delete this examination record${isSheetsConnected() ? " from Google Sheets" : " from this browser"}?`)) {
    const updatedRecords = fabSheetRecords.filter(({ recordId }) => recordId !== record.recordId);
    if (!await saveFabExaminationRecords(updatedRecords)) return;
    fabSheetRecords = updatedRecords;
    refreshFabExaminationData();
    showToast(isSheetsConnected()
      ? "Examination record deleted from Google Sheets."
      : "Examination record deleted from this browser. The Google Sheets snapshot is unchanged.");
  }
}

function openExaminationPrintView(record) {
  const fields = document.querySelector("#print-request-fields");
  const value = (index) => String(record[`column${index}`] ?? "").trim();
  const date = value(0);
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const filedDate = dateMatch
    ? new Date(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3]))
      .toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" })
    : date;
  const timeMatch = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(window.EAD_EXAMINATION_FORM.parseTime(value(22)) || "");
  const requestTime = timeMatch
    ? `${String(Number(timeMatch[1]) % 12 || 12).padStart(2, "0")}:${timeMatch[2]}`
    : "";
  const requestPeriod = timeMatch ? Number(timeMatch[1]) < 12 ? "AM" : "PM" : "";
  const requestDate = /^\d{4}-\d{2}-\d{2}$/.test(value(22))
    ? new Date(`${value(22)}T00:00:00`).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" })
    : filedDate;
  const controlNumber = value(fabControlNumberIndex);
  const signingRelatedRecords = controlNumber
    ? fabSheetRecords.filter((item) => String(item[`column${fabControlNumberIndex}`] || "").trim() === controlNumber)
    : [record];
  examinationPrintRecord = { record, relatedRecords: signingRelatedRecords };
  const referenceMatch = /^ERF-(\d+)-(\d+)$/i.exec(controlNumber);
  const referenceNumber = referenceMatch
    ? `ERF - ${referenceMatch[1]} - ${referenceMatch[2]}`
    : "ERF - __________________ - ____";
  const barcode = /^ERF-\d+-\d{2}$/i.test(controlNumber)
    ? window.EADBarcode.toSvg(controlNumber)
    : "";
  const checkOption = (label, checked) => `
    <span class="request-print-option"><span class="request-print-checkbox">${checked ? "✓" : ""}</span>${label}</span>`;
  const requestRecords = controlNumber
    ? [record, ...fabSheetRecords.filter((item) => String(item[`column${fabControlNumberIndex}`] || "").trim() === controlNumber)]
    : [record];
  const permits = [...new Set(requestRecords.map((item) => String(item.column9 || "").trim()).filter(Boolean))];
  const shipmentTypes = [...new Set(requestRecords.map((item) => String(item.column8 || "").trim().toUpperCase()).filter(Boolean))];
  const countShipmentType = ["IMPORT", "EXPORT", "FARM-IN", "FARM-OUT", "INTRA ZONESALE/TRANSFER", "SCRAP/WASTE DISPOSAL"]
    .find((shipmentType) => shipmentTypes.includes(shipmentType));
  const selectedTransport = [14, 15, 16, 17, 18].filter((index) => Number(value(index)) > 0);
  const shipmentRows = [
    ["IMPORT", "IMPORT"], ["EXPORT", "EXPORT"], ["FARM-IN", "FARM-IN"], ["FARM-OUT", "FARM-OUT"],
    ["INTRA ZONE SALE/TRANSFER", "INTRA ZONESALE/TRANSFER"],
    ...(shipmentTypes.includes("SCRAP/WASTE DISPOSAL") ? [["SCRAP/WASTE DISPOSAL", "SCRAP/WASTE DISPOSAL"]] : [])
  ].map(([label, type]) => {
    const matches = requestRecords.filter((item) => String(item.column8 || "").trim().toUpperCase() === type);
    const count = new Set(matches.map((item) => String(item.column9 || "").trim()).filter(Boolean)).size;
    const showCounts = type === countShipmentType;
    return `<tr><th>${label}</th>${[14, 15, 16, 17].map((index) =>
      `<td>${showCounts ? escapeHtml(value(index) || "") : ""}</td>`).join("")}<td>${showCounts ? escapeHtml(value(35) || "") : ""}</td></tr>`;
  }).join("");
  const permitRows = Array.from({ length: Math.max(10, permits.length) }, (_, index) => `
    <tr>
      <td>${permits[index] ? escapeHtml(permits[index]) : "&nbsp;"}</td>
      <td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td>
    </tr>`).join("");
  const vessel = value(18);
  const vesselSelected = vessel !== "" && (!Number.isFinite(Number(vessel)) || Number(vessel) > 0);
  const carrier = vesselSelected || value(19) ? `Vessel${value(19) ? `: ${value(19)}` : ""}` : "";
  const remarks = [
    permits.length === 1 ? `Permit number: ${permits[0]}` : permits.length > 1 ? "Permit numbers: see attached table." : "",
    (shipmentTypes.length > 1 || selectedTransport.length > 1) && selectedTransport.some((index) => index !== 18)
      ? `Truck types: ${selectedTransport.filter((index) => index !== 18).map((index) => ["LCL", "20’", "40’", "45’"][index - 14]).join(", ")}; total trucks: ${value(20) || "not specified"}`
      : ""
  ].filter(Boolean).join(" | ");
  fields.innerHTML = `
    <section class="request-print-page" aria-label="Examination request form">
      <h3 class="request-print-title">EXAMINATION REQUEST FORM</h3>
      <header class="request-print-header">
        <img src="assets/print/fab-logo.jpeg" alt="Freeport Area of Bataan logo">
        <div class="request-print-agency">
          <strong>THE AUTHORITY OF THE FREEPORT AREA OF BATAAN</strong>
          <span>FAB ENTERPRISE DEPARTMENT</span>
          <span>ENTERPRISE ASSISTANCE DIVISION</span>
        </div>
        <div class="request-print-reference"><span>REFERENCE NO.</span><strong>${escapeHtml(referenceNumber)}</strong>${barcode ? `<div class="request-print-barcode">${barcode}</div>` : ""}</div>
      </header>
      <p class="request-print-instructions">Instructions: Please accomplish this form by providing the required information on appropriate spaces and submit to EAD for assigning of examiner.</p>
      <div class="request-print-schedule">
        ${checkOption("REGULAR", false)}${checkOption("OVERTIME", false)}
      </div>
      <table class="request-print-form">
        <colgroup><col style="width:21%"><col style="width:34%"><col style="width:21%"><col style="width:24%"></colgroup>
        <tbody>
          <tr><th>COMPANY</th><td>${escapeHtml(value(3))}</td><th>DATE FILED</th><td>${escapeHtml(filedDate)}</td></tr>
          <tr><th>BROKERAGE/FORWARDER<br>(if applicable)</th><td>${escapeHtml(value(4))}</td><th>NAME OF BROKER/COMPANY REPRESENTATIVE</th><td>${escapeHtml(value(5))}</td></tr>
          <tr><th>TIME OF ARRIVAL/DEPARTURE</th><td>${escapeHtml(value(34) ? window.EAD_EXAMINATION_FORM.formatTime(value(34)) || value(34) : "")}</td><th>SIGNATURE</th><td></td></tr>
          <tr><th colspan="4" class="request-print-centered">TYPE OF CARRIER ${escapeHtml(carrier)}</th></tr>
        </tbody>
      </table>
      <table class="request-print-form request-print-shipment-table">
        <colgroup><col style="width:21%"><col style="width:13.5%"><col style="width:13.5%"><col style="width:13.5%"><col style="width:13.5%"><col style="width:25%"></colgroup>
        <thead><tr><th rowspan="2">SHIPMENT</th><th colspan="4">NUMBER OF TRUCKS</th><th rowspan="2">NUMBER OF DOCUMENTS</th></tr>
        <tr><th>LCL</th><th>20’</th><th>40’</th><th>45’</th></tr></thead>
        <tbody>${shipmentRows}</tbody>
      </table>
      <table class="request-print-form">
        <tbody>
          <tr><th>SERVICE REQUIRED AT</th><td>${escapeHtml(value(21))}</td><th>DATE</th><td>${escapeHtml(value(36) ? new Date(`${value(36)}T00:00:00`).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" }) : requestDate)}</td><th>TIME</th><td>${escapeHtml(requestTime)} ${checkOption("AM", requestPeriod === "AM")} ${checkOption("PM", requestPeriod === "PM")}</td></tr>
          <tr><th>REMARKS</th><td colspan="5">${escapeHtml(remarks)}</td></tr>
        </tbody>
      </table>
      <div class="request-print-staff">
        <table class="request-print-form">
          <tbody>
            <tr><th colspan="6" class="request-print-centered">DO NOT WRITE ANYTHING BEYOND THIS POINT (TO BE FILLED OUT BY EAD PERSONNEL ONLY)</th></tr>
            <tr><th>ASSIGNED EXAMINER</th><td colspan="2"></td><th>APPROVED BY</th><td colspan="2"></td></tr>
            <tr><td colspan="6"><em>Instructions: Kindly submit this form to your assigned examiner prior to inspection.</em></td></tr>
            <tr><th>EXAMINED</th><td>${checkOption("Y", false)} ${checkOption("N", false)}</td><th>TIME ATTENDED</th><td></td><th>TIME FINISHED</th><td></td></tr>
            <tr><th>REMARKS</th><td colspan="3"></td><th>SIGNATURE</th><td><div data-examination-signature class="request-print-signature-mark"></div></td></tr>
          </tbody>
        </table>
      </div>
      <footer class="request-print-footer">
        <strong>EAD-FM-008 Rev. 02</strong><span>Date Effective: 01 January 2023</span>
        <p>Privacy Notice: The Authority of the Freeport Area of Bataan (AFAB) ensures that the data gathered in this form are held under strict confidentiality in accordance with the R.A. 10173 otherwise known as the Data Privacy Act of 2012.</p>
      </footer>
    </section>
    ${permits.length > 1 ? `<section class="request-print-continuation" aria-label="Permit numbers">
      <table class="request-print-permits">
        <thead><tr><th>PERMIT NUMBER</th><th>TIME ATTENDED</th><th>TIME FINISHED</th><th>REMARKS</th></tr></thead>
        <tbody>${permitRows}</tbody>
      </table>
    </section>` : ""}`;
  document.querySelector("#print-request-title").textContent = `Examination Request · ${controlNumber}`;
  document.querySelector("#print-request-modal").classList.remove("is-hidden");
  const signButton = document.querySelector("#examination-sign-button");
  signButton.disabled = true;
  signButton.textContent = "Apply signature & update audit";
  prepareSigningButton(
    "examination-request",
    record.recordId,
    examinationPrintRecord,
    signButton,
    document.querySelector("#examination-sign-note"),
    (signature) => {
      document.querySelector("[data-examination-signature]").innerHTML =
        documentSignatureMarkup(signature, "request-print-signature-mark");
    }
  ).then((signature) => {
    if (signature) signButton.textContent = "Signature recorded";
  });
}

function closeExaminationPrintView() {
  documentSignatureGeneration += 1;
  examinationPrintRecord = null;
  document.querySelector("#print-request-modal").classList.add("is-hidden");
}

function printExaminationRequest() {
  document.body.classList.add("printing-examination-request");
  window.print();
}

window.addEventListener("afterprint", () => document.body.classList.remove("printing-examination-request"));

async function handleExaminationFormSubmit(event) {
  event.preventDefault();
  const isEditing = editingExaminationRecordId !== null;
  const previous = isEditing ? fabSheetRecords.find(({ recordId }) => recordId === editingExaminationRecordId) : null;
  if (isEditing && !previous) {
    showToast("That examination record no longer exists. Close the form and refresh the list.");
    return;
  }
  for (const index of [22, ...window.EAD_EXAMINATION_FORM.staffTimeIndexes]) {
    const field = examinationForm.elements.namedItem(`column${index}`);
    if (!field) continue;
    const unchanged = index !== 22 && previous ? field.dataset.initialTime : null;
    if (!window.EAD_EXAMINATION_FORM.validateTimeField(field, unchanged)) {
      field.reportValidity();
      return;
    }
    window.EAD_EXAMINATION_FORM.formatTimeField(field);
  }
  const emptyText = [...examinationForm.querySelectorAll("input[required]:not(:disabled)")].find((input) =>
    input.type === "text" && !input.value.trim()
  );
  if (emptyText) {
    emptyText.setCustomValidity("Enter a value for this field.");
    emptyText.reportValidity();
    emptyText.setCustomValidity("");
    return;
  }
  const formData = new FormData(examinationForm);
  const updatedRecord = { ...previous, recordId: editingExaminationRecordId ?? createFabRecordId() };
  fabSheetHeaders.forEach((_, index) => {
    const name = `column${index}`;
    if (formData.has(name)) updatedRecord[name] = String(formData.get(name) ?? "").trim();
    else if (!previous) updatedRecord[name] = "";
  });
  const taggedDate = examinationForm.elements.namedItem("column29");
  if (previous && taggedDate.value === taggedDate.dataset.initialDate && !formData.has("clearLegacyTaggedDate")) {
    updatedRecord.column29 = previous.column29;
  }
  [1, 22, ...window.EAD_EXAMINATION_FORM.staffTimeIndexes].forEach((index) => {
    const field = examinationForm.elements.namedItem(`column${index}`);
    if (!field) return;
    const value = field.value.trim();
    updatedRecord[`column${index}`] = previous && value === field.dataset.initialTime
      ? previous[`column${index}`]
      : value ? window.EAD_EXAMINATION_FORM.parseTime(value) : "";
  });
  updatedRecord.column12 = formData.get("column12") === "Other"
    ? String(formData.get("otherPort") ?? "").trim() : updatedRecord.column12;
  if (!formData.has("column12") && (!previous || updatedRecord.column8 !== previous.column8)) {
    updatedRecord.column12 = "";
    updatedRecord.column13 = "";
  }
  updatedRecord.column21 = formData.get("column21") === "Other"
    ? String(formData.get("otherService") ?? "").trim() : updatedRecord.column21;
  if (!formData.has("column13") && (!previous || updatedRecord.column12 !== previous.column12)) updatedRecord.column13 = "";
  const truckType = String(formData.get("truckType") || "");
  if (!previous || truckType !== examinationInitialTruckType) {
    const selectedIndex = window.EAD_EXAMINATION_FORM.truckTypes.indexOf(truckType);
    for (let index = 0; index < 5; index++) updatedRecord[`column${14 + index}`] = index === selectedIndex ? "1" : "";
    if (!formData.has("column19")) updatedRecord.column19 = "";
  }
  const nextControlNumber = isEditing
    ? fabLastControlNumber
    : getNextFabControlNumber();
  if (!isEditing && fabControlNumberIndex >= 0) {
    updatedRecord[`column${fabControlNumberIndex}`] = nextControlNumber;
  }
  const updatedRecords = isEditing
    ? fabSheetRecords.map((record) => record.recordId === editingExaminationRecordId ? updatedRecord : record)
    : [updatedRecord, ...fabSheetRecords];
  if (!await saveFabExaminationRecords(updatedRecords, nextControlNumber)) return;
  fabLastControlNumber = nextControlNumber;
  fabSheetRecords = updatedRecords;
  closeExaminationModal();
  currentPage = 1;
  searchInput.value = "";
  refreshFabExaminationData();
  showToast(isSheetsConnected()
    ? isEditing ? "Examination record updated in Google Sheets." : "Examination record added to Google Sheets."
    : isEditing ? "Examination record updated in this browser." : "Examination record added in this browser.");
}

const accreditationModal = document.querySelector("#accreditation-modal");
const accreditationForm = document.querySelector("#accreditation-form");

document.querySelector("#migrate-weigh-slip-numbers").addEventListener("click", async (event) => {
  if (currentUser?.position.toLowerCase() !== "administrator") {
    showToast("Only an administrator can combine existing slip numbers.");
    return;
  }
  const connected = isSheetsConnected();
  const message = connected
    ? "Back up the weighbridge sheet first. Combine existing slip numbers into column C and clear column D? This changes the shared sheet."
    : "Combine existing slip numbers in this browser? The original snapshot is unchanged.";
  if (!window.confirm(message)) return;
  const button = event.currentTarget;
  button.disabled = true;
  try {
    let count;
    if (connected) {
      const result = await sendDatabaseRequest("migrateWeighSlipNumbers");
      if (!Number.isInteger(result.count) || !Array.isArray(result.records)) {
        throw new Error("The database did not confirm the migration. Refresh the records before retrying.");
      }
      count = result.count;
      weighbridgeSheetRecords = result.records;
    } else {
      const result = await withWeighbridgeLocalLock(() => {
        let changed = 0;
        const records = readLocalWeighbridgeRecords().map((record) => {
          if (!String(record.column3 || "").trim()) return record;
          const number = combinedWeighSlipNumber(record);
          changed++;
          return { ...record, column2: number, column3: "" };
        });
        window.localStorage.setItem(weighbridgeStorageKey, JSON.stringify(records));
        return { records, count: changed };
      });
      count = result.count;
      weighbridgeSheetRecords = result.records;
    }
    refreshWeighbridgeData();
    showToast(`Combined ${count} existing weigh slip ${count === 1 ? "number" : "numbers"}.`);
  } catch (error) {
    showToast(`Could not combine weigh slip numbers: ${error.message}`);
  } finally {
    button.disabled = false;
  }
});

function closeAccreditationModal() {
  accreditationModal.classList.add("is-hidden");
}

function openAccreditationModal() {
  if (currentUser?.position.toLowerCase() !== "administrator") {
    showToast("Only an administrator can manage company accreditation.");
    return;
  }
  const companyList = document.querySelector("#accreditation-list");
  companyList.innerHTML = getWeighbridgeCompanies().map((company, index) => `
    <label class="accreditation-row">
      <span>${escapeHtml(company)}</span>
      <select name="company-${index}" aria-label="Accreditation for ${escapeHtml(company)}">
        <option value="">Unclassified</option>
        <option value="Accredited" ${weighbridgeCompanyAccreditations[company] === "Accredited" ? "selected" : ""}>Accredited</option>
        <option value="Non-accredited" ${weighbridgeCompanyAccreditations[company] === "Non-accredited" ? "selected" : ""}>Non-accredited</option>
      </select>
    </label>
  `).join("");
  accreditationModal.classList.remove("is-hidden");
}

async function handleAccreditationFormSubmit(event) {
  event.preventDefault();
  const companyList = getWeighbridgeCompanies();
  const formData = new FormData(accreditationForm);
  const updatedAccreditations = { ...weighbridgeCompanyAccreditations };
  companyList.forEach((company, index) => {
    const classification = String(formData.get(`company-${index}`) ?? "");
    if (classification) updatedAccreditations[company] = classification;
    else delete updatedAccreditations[company];
  });
  if (!await saveWeighbridgeCompanyAccreditations(updatedAccreditations)) return;
  weighbridgeCompanyAccreditations = updatedAccreditations;
  closeAccreditationModal();
  renderWeighbridgeSummary();
  showToast(isSheetsConnected()
    ? "Company accreditation classifications saved to Google Sheets."
    : "Company accreditation classifications saved in this browser.");
}

let editingWeighbridgeRecordId = null;
const weighbridgeModal = document.querySelector("#weighbridge-modal");
const weighbridgeForm = document.querySelector("#weighbridge-form");

function closeWeighbridgeModal() {
  weighbridgeModal.classList.add("is-hidden");
  editingWeighbridgeRecordId = null;
  weighbridgeForm.reset();
}

function openWeighbridgeModal(record = null) {
  editingWeighbridgeRecordId = record?.recordId ?? null;
  weighbridgeForm.reset();
  document.querySelector("#weighbridge-modal-title").textContent = record ? "Edit weighbridge entry" : "Add weighbridge entry";
  document.querySelector("#weighbridge-save").textContent = record ? "Save changes" : "Save entry";
  ["column18", "column19"].forEach((name) => {
    const current = record ? String(record[name] || "") : "";
    const staff = getEligibleStaffByPositions(weighbridgeStaffPositions[name]);
    const previous = current && !staff.some((person) => person.name === current)
      ? `<option value="${escapeHtml(current)}" selected disabled>${escapeHtml(current)} (previously recorded)</option>` : "";
    weighbridgeForm.elements.namedItem(name).innerHTML = `<option value="">Select staff</option>${previous}${staff.map((person) =>
      `<option value="${escapeHtml(person.name)}">${escapeHtml(person.name)} — ${escapeHtml(person.position)}</option>`).join("")}`;
  });
  weighbridgeSheetHeaders.forEach((_, index) => {
    const field = weighbridgeForm.elements.namedItem(`column${index}`);
    if (!field) return;
    field.value = record ? (index === 2 ? weighSlipNumber(record) : record[`column${index}`]) : "";
  });
  const classification = record ? (record.accreditation || weighbridgeCompanyAccreditations[String(record.column6 || "").trim()] || "") : "";
  weighbridgeForm.querySelectorAll('input[name="accreditation"]').forEach((input) => {
    input.checked = input.value === classification;
  });
  [1, 4, 5].forEach((index) => delete weighbridgeForm.elements.namedItem(`column${index}`).dataset.autoWeighTimestamp);
  [12, 13].forEach((index) => {
    const field = weighbridgeForm.elements.namedItem(`column${index}`);
    field.dataset.initialWeight = field.value;
    field.setCustomValidity("");
  });
  weighbridgeModal.classList.remove("is-hidden");
  weighbridgeForm.elements.namedItem("column0").focus();
}

function openWeighSlipPrintView(record) {
  weighSlipPrintRecord = record;
  const value = (index) => String(record[`column${index}`] ?? "").trim();
  const slipNumber = weighSlipNumber(record);
  const dateTime = [value(0), value(4)].filter(Boolean).join(" ");
  const accreditation = record.accreditation || weighbridgeCompanyAccreditations[value(6)];
  const line = (label, content) => `<div class="weigh-slip-line"><span>${label}</span><strong>${content ? escapeHtml(content) : "&nbsp;"}</strong></div>`;
  const option = (label, selected) => `<span class="weigh-slip-option"><span class="weigh-slip-box">${selected ? "✓" : ""}</span>${label}</span>`;
  const copy = () => `
    <section class="weigh-slip-copy" aria-label="Weigh slip copy">
      <header class="weigh-slip-header">
        <img src="assets/print/fab-logo.jpeg" alt="">
        <div><strong>THE AUTHORITY OF THE FREEPORT AREA OF BATAAN</strong><span>FAB ENTERPRISE DEPARTMENT</span><span>ENTERPRISE ASSISTANCE DIVISION</span></div>
      </header>
      <h3>WEIGH SLIP</h3>
      <div class="weigh-slip-reference">${escapeHtml(slipNumber) || "&nbsp;"}</div>
      <div class="weigh-slip-classification"><strong>VEHICLE INFORMATION:</strong><div>${option("Accredited", accreditation === "Accredited")}${option("Non-Accredited", accreditation === "Non-accredited")}</div></div>
      ${line("Date/Time Issued:", dateTime)}
      <div class="weigh-slip-details">
        <div>${line("FAB Enterprise:", value(6))}${line("Hauler:", value(7))}${line("Driver:", value(8))}${line("Plate No.:", value(9))}</div>
        <div>${line("Gross Wt. (kg):", "")}${line("Tare-in Wt. (kg):", value(12))}${line("Tare-out Wt. (kg):", value(13))}${line("Net Wt. (kg):", value(14))}</div>
      </div>
      <div class="weigh-slip-signatures">
        <div>${line("Issued by:", value(19))}<small>Signature over Printed Name</small></div>
        <div>${line("Received by:", "")}<small>Signature over Printed Name</small></div>
      </div>
      <div class="weigh-slip-audit-stamp"><strong>STAFF E-SIGNATURE</strong><span data-weigh-slip-signature></span></div>
      <p class="weigh-slip-validity">This pass is valid for one (1) transaction only.</p>
      <p class="weigh-slip-privacy">Privacy Notice: The Authority of the Freeport Area of Bataan (AFAB) ensures that the data gathered in this form are held under strict confidentiality in accordance with the R.A.10173 otherwise known as the Data Privacy Act of 2012.</p>
      <footer>FED-FM-001<br>Rev.00 Date Effective: 05 July 2021</footer>
    </section>`;
  document.querySelector("#weigh-slip-print-fields").innerHTML = `${copy()}${copy()}`;
  document.querySelector("#weigh-slip-print-title").textContent = slipNumber ? `Weigh Slip · ${slipNumber}` : "Weigh Slip";
  document.querySelector("#weigh-slip-print-modal").classList.remove("is-hidden");
  const signButton = document.querySelector("#weigh-slip-sign-button");
  signButton.disabled = true;
  signButton.textContent = "Apply signature & update audit";
  prepareSigningButton(
    "weigh-slip",
    record.recordId,
    record,
    signButton,
    document.querySelector("#weigh-slip-sign-note"),
    (signature) => {
      document.querySelectorAll("[data-weigh-slip-signature]").forEach((marker) => {
        marker.innerHTML = documentSignatureMarkup(signature);
      });
    }
  ).then((signature) => {
    if (signature) signButton.textContent = "Signature recorded";
  });
}

function closeWeighSlipPrintView() {
  documentSignatureGeneration += 1;
  weighSlipPrintRecord = null;
  document.querySelector("#weigh-slip-print-modal").classList.add("is-hidden");
}

async function handleWeighbridgeRecordAction(event) {
  const button = event.target.closest("[data-record-action]");
  if (!button) return;
  if (button.dataset.recordType === "examination") {
    await handleExaminationRecordAction(button);
    return;
  }
  const record = weighbridgeSheetRecords.find(({ recordId }) => recordId === button.dataset.recordId);
  if (!record) {
    showToast("That weighbridge entry could not be found. Refresh the list and try again.");
    return;
  }
  if (button.dataset.recordAction === "print") {
    openWeighSlipPrintView(record);
    return;
  }
  if (button.dataset.recordAction === "edit") {
    openWeighbridgeModal(record);
    return;
  }
  if (button.dataset.recordAction === "delete" && window.confirm(`Delete this weighbridge entry${isSheetsConnected() ? " from Google Sheets" : " from this browser"}?`)) {
    const updatedRecords = weighbridgeSheetRecords.filter(({ recordId }) => recordId !== record.recordId);
    const saved = await saveWeighbridgeRecords(updatedRecords);
    if (!saved) return;
    weighbridgeSheetRecords = saved;
    refreshWeighbridgeData();
    showToast(isSheetsConnected()
      ? "Weighbridge entry deleted from Google Sheets."
      : "Weighbridge entry deleted from this browser. The Google Sheets snapshot is unchanged.");
  }
}

async function handleWeighbridgeFormSubmit(event) {
  event.preventDefault();
  uppercaseFormText(weighbridgeForm);
  const isEditing = editingWeighbridgeRecordId !== null;
  let weightChanged = false;
  [12, 13].forEach((index) => {
    const input = weighbridgeForm.elements.namedItem(`column${index}`);
    if (input.value !== input.dataset.initialWeight) {
      weightChanged = true;
      updateWeighbridgeTimestamp(input);
    }
  });
  if (weightChanged) updateWeighbridgeNetWeight();
  if (!weighbridgeForm.reportValidity()) return;
  const formData = new FormData(weighbridgeForm);
  const updatedRecord = { recordId: editingWeighbridgeRecordId ?? createWeighbridgeRecordId() };
  const previous = isEditing ? weighbridgeSheetRecords.find(({ recordId }) => recordId === editingWeighbridgeRecordId) : null;
  const encodedAt = window.EAD_EXAMINATION_FORM.filedDateTime();
  weighbridgeSheetHeaders.forEach((_, index) => {
    if ([2, 3, 10, 11].includes(index)) {
      updatedRecord[`column${index}`] = previous?.[`column${index}`] ?? "";
      return;
    }
    const value = index === 18 || index === 19
      ? weighbridgeForm.elements.namedItem(`column${index}`).value
      : index === 16 && !isEditing
      ? `${encodedAt.date} ${encodedAt.time}`
      : formData.get(`column${index}`);
    updatedRecord[`column${index}`] = String(value ?? "").trim();
  });
  const classifications = formData.getAll("accreditation");
  if (classifications.length > 1 || classifications.some((value) => !["Accredited", "Non-accredited"].includes(value))) {
    showToast("Choose only one valid accreditation classification.");
    return;
  }
  updatedRecord.accreditation = classifications[0] || "Unclassified";
  for (const name of ["column18", "column19"]) {
    const selected = updatedRecord[name];
    if (selected && selected !== String(previous?.[name] || "").trim() &&
        !getEligibleStaffByPositions(weighbridgeStaffPositions[name]).some((person) => person.name === selected)) {
      showToast(`Select eligible staff for ${name === "column18" ? "Weigh by" : "Released by"}.`);
      return;
    }
  }
  const updatedRecords = editingWeighbridgeRecordId
    ? weighbridgeSheetRecords.map((record) => record.recordId === editingWeighbridgeRecordId ? updatedRecord : record)
    : [updatedRecord, ...weighbridgeSheetRecords];
  if (editingWeighbridgeRecordId && !weighbridgeSheetRecords.some(({ recordId }) => recordId === editingWeighbridgeRecordId)) {
    showToast("That weighbridge entry no longer exists. Close the form and refresh the list.");
    return;
  }
  const saveButton = document.querySelector("#weighbridge-save");
  saveButton.disabled = true;
  let saved;
  try {
    saved = await saveWeighbridgeRecords(updatedRecords);
  } finally {
    saveButton.disabled = false;
  }
  if (!saved) return;
  weighbridgeSheetRecords = saved;
  closeWeighbridgeModal();
  closeWeighSlipPrintView();
  currentPage = 1;
  searchInput.value = "";
  refreshWeighbridgeData();
  showToast(isSheetsConnected()
    ? isEditing ? "Weighbridge entry updated in Google Sheets." : "Weighbridge entry added to Google Sheets."
    : isEditing ? "Weighbridge entry updated in this browser." : "Weighbridge entry added in this browser.");
}

function updateWeighbridgeNetWeight() {
  const inputs = [12, 13].map((index) => weighbridgeForm.elements.namedItem(`column${index}`));
  const values = inputs.map((input) => {
    const text = input.value.trim();
    const valid = !text || /^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)$/.test(text);
    input.setCustomValidity(valid ? "" : "Enter a valid numeric weight.");
    return valid ? text.replace(/,/g, "") : "";
  });
  const net = weighbridgeForm.elements.namedItem("column14");
  if (values.some((value) => !value)) {
    net.value = "";
    return;
  }
  const parts = values.map((value) => {
    const negative = value.startsWith("-");
    const [whole, fraction = ""] = value.replace(/^[+-]/, "").split(".");
    return { negative, whole: whole || "0", fraction };
  });
  const scale = Math.max(...parts.map(({ fraction }) => fraction.length));
  const units = parts.map(({ negative, whole, fraction }) => {
    const amount = BigInt(whole + fraction.padEnd(scale, "0"));
    return negative ? -amount : amount;
  });
  const difference = units[1] - units[0];
  const digits = (difference < 0n ? -difference : difference).toString().padStart(scale + 1, "0");
  const fraction = scale ? digits.slice(-scale).replace(/0+$/, "") : "";
  net.value = `${difference < 0n ? "-" : ""}${scale ? digits.slice(0, -scale) : digits}${fraction ? `.${fraction}` : ""}`;
}

function updateWeighbridgeTimestamp(input) {
  const targets = input.name === "column12" ? [[0, "date"], [4, "time"]] : [[1, "date"], [5, "time"]];
  if (!input.value.trim()) {
    targets.forEach(([index]) => {
      const field = weighbridgeForm.elements.namedItem(`column${index}`);
      if (field.dataset.autoWeighTimestamp && field.value === field.dataset.autoWeighTimestamp) field.value = "";
      delete field.dataset.autoWeighTimestamp;
    });
    return;
  }
  const now = window.EAD_EXAMINATION_FORM.filedDateTime();
  targets.forEach(([index, part]) => {
    const field = weighbridgeForm.elements.namedItem(`column${index}`);
    if (!field.value.trim()) {
      field.value = now[part];
      field.dataset.autoWeighTimestamp = now[part];
    }
  });
}

buildWeighbridgeForm();
buildExaminationForm();
buildManualPermitFilters();
buildManualPermitStaffForm();
enableUppercaseText(weighbridgeForm);
enableUppercaseText(manualPermitStaffForm);
buildExaminerScheduleForm();
if (fabStorageError) {
  showToast(`Saved examination changes could not be loaded: ${fabStorageError}`);
}
if (weighbridgeStorageError) {
  showToast(`Saved weighbridge changes could not be loaded: ${weighbridgeStorageError}`);
}
if (weighbridgeAccreditationStorageError) {
  showToast(`Saved company accreditation settings could not be loaded: ${weighbridgeAccreditationStorageError}`);
}
if (manualPermitStorageError) {
  showToast(`Saved manual permit records could not be loaded: ${manualPermitStorageError}`);
}
if (examinerScheduleStorageError) {
  showToast(`Saved examiner schedules could not be loaded: ${examinerScheduleStorageError}`);
}

const modal = document.querySelector("#record-modal");
function closeModal() {
  modal.classList.add("is-hidden");
}
document.querySelector("#add-record").addEventListener("click", () => {
  if (currentView === "examinations") {
    openExaminationModal();
    return;
  }
  if (currentView === "weighbridge") {
    openWeighbridgeModal();
    return;
  }
  if (!views[currentView] || currentView === "examinations") return;
  document.querySelector("#record-form").reset();
  document.querySelector('#record-form [name="date"]').value = new Date().toISOString().slice(0, 10);
  modal.classList.remove("is-hidden");
  document.querySelector('#record-form [name="reference"]').focus();
});
document.querySelector("#modal-close").addEventListener("click", closeModal);
document.querySelector("#modal-cancel").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
    closeUserModal();
    closeWeighbridgeModal();
    closeAccreditationModal();
    closeExaminationModal();
    closeExaminationRequestScanner();
    document.querySelector("#examination-request-detail-modal").classList.add("is-hidden");
    closeManualPermitModal();
    closeExaminerScheduleModal();
  }
});
document.querySelector("#record-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const date = new Date(`${formData.get("date")}T00:00:00`);
  const record = {
    reference: String(formData.get("reference")).trim(),
    date: date.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
    enterprise: String(formData.get("company")).trim(),
    status: String(formData.get("status"))
  };
  views[currentView].records.unshift(record);
  currentRecords = views[currentView].records;
  closeModal();
  renderRecords();
  showToast("Sample record added to this preview session.");
});
document.querySelector("#records-table tbody").addEventListener("click", handleWeighbridgeRecordAction);
document.querySelector("#records-table tbody").addEventListener("change", handleRecordPermitStatusChange);
document.querySelector("#records-table tbody").addEventListener("change", handleExaminationClearerChange);
document.querySelector("#scan-examination-request").addEventListener("click", openExaminationRequestScanner);
document.querySelector("#examination-request-scan-close").addEventListener("click", closeExaminationRequestScanner);
document.querySelector("#examination-request-scan-modal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeExaminationRequestScanner();
});
document.querySelector("#examination-request-reference-form").addEventListener("submit", (event) => {
  event.preventDefault();
  stopExaminationRequestScanner();
  findExaminationRequest(document.querySelector("#examination-request-reference").value);
});
document.querySelector("#examination-request-detail-close").addEventListener("click", () => {
  document.querySelector("#examination-request-detail-modal").classList.add("is-hidden");
});
document.querySelector("#examination-request-detail-modal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) {
    document.querySelector("#examination-request-detail-modal").classList.add("is-hidden");
  }
});
document.querySelector("#examination-request-examined").addEventListener("click", () =>
  setScannedExaminationRequestStatus("EXAMINED"));
document.querySelector("#examination-request-cancelled").addEventListener("click", () =>
  setScannedExaminationRequestStatus("CANCELLED"));
document.querySelector("#examination-modal-close").addEventListener("click", closeExaminationModal);
document.querySelector("#examination-modal-cancel").addEventListener("click", closeExaminationModal);
document.querySelector("#print-request-close").addEventListener("click", closeExaminationPrintView);
document.querySelector("#print-request-button").addEventListener("click", printExaminationRequest);
document.querySelector("#examination-sign-button").addEventListener("click", () => {
  if (!examinationPrintRecord) return;
  handleDocumentSignButton(
    "examination-request",
    examinationPrintRecord.record.recordId,
    examinationPrintRecord,
    examinationPrintRecord.record[`column${fabControlNumberIndex}`],
    document.querySelector("#examination-sign-button"),
    document.querySelector("#examination-sign-note"),
    (signature) => {
      document.querySelector("[data-examination-signature]").innerHTML =
        documentSignatureMarkup(signature, "request-print-signature-mark");
    }
  );
});
document.querySelector("#print-request-modal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeExaminationPrintView();
});
examinationModal.addEventListener("click", (event) => {
  if (event.target === examinationModal) closeExaminationModal();
});
examinationForm.addEventListener("submit", handleExaminationFormSubmit);
examinationForm.addEventListener("change", updateExaminationConditionalFields);
examinationForm.addEventListener("input", (event) => {
  if (event.target.name === "otherPort") updateExaminationConditionalFields();
  const index = Number(event.target.name.replace(/^column/, ""));
  if (index === 22 || window.EAD_EXAMINATION_FORM.staffTimeIndexes.includes(index)) {
    const unchanged = index !== 22 && editingExaminationRecordId !== null ? event.target.dataset.initialTime : null;
    window.EAD_EXAMINATION_FORM.validateTimeField(event.target, unchanged);
  }
});
examinationForm.addEventListener("focusout", (event) => {
  const index = Number(event.target.name.replace(/^column/, ""));
  if (index === 22 || window.EAD_EXAMINATION_FORM.staffTimeIndexes.includes(index)) {
    window.EAD_EXAMINATION_FORM.formatTimeField(event.target);
  }
});
document.querySelector("#weighbridge-modal-close").addEventListener("click", closeWeighbridgeModal);
document.querySelector("#weighbridge-modal-cancel").addEventListener("click", closeWeighbridgeModal);
document.querySelector("#weigh-slip-print-close").addEventListener("click", closeWeighSlipPrintView);
document.querySelector("#weigh-slip-sign-button").addEventListener("click", () => {
  if (!weighSlipPrintRecord) return;
  handleDocumentSignButton(
    "weigh-slip",
    weighSlipPrintRecord.recordId,
    weighSlipPrintRecord,
    weighSlipNumber(weighSlipPrintRecord),
    document.querySelector("#weigh-slip-sign-button"),
    document.querySelector("#weigh-slip-sign-note"),
    (signature) => {
      document.querySelectorAll("[data-weigh-slip-signature]").forEach((marker) => {
        marker.innerHTML = documentSignatureMarkup(signature);
      });
    }
  );
});
document.querySelector("#weigh-slip-print-button").addEventListener("click", () => {
  document.body.classList.add("printing-weigh-slip");
  window.print();
});
window.addEventListener("afterprint", () => document.body.classList.remove("printing-weigh-slip"));
document.querySelector("#weigh-slip-print-modal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeWeighSlipPrintView();
});
weighbridgeModal.addEventListener("click", (event) => {
  if (event.target === weighbridgeModal) closeWeighbridgeModal();
});
weighbridgeForm.addEventListener("submit", handleWeighbridgeFormSubmit);
weighbridgeForm.addEventListener("input", (event) => {
  if (event.target.name === "column12" || event.target.name === "column13") {
    updateWeighbridgeTimestamp(event.target);
    updateWeighbridgeNetWeight();
  }
});
weighbridgeForm.addEventListener("change", (event) => {
  if (event.target.name === "accreditation" && event.target.checked) {
    weighbridgeForm.querySelectorAll('input[name="accreditation"]').forEach((input) => {
      if (input !== event.target) input.checked = false;
    });
  }
});
document.querySelector("#manage-accreditation").addEventListener("click", openAccreditationModal);
document.querySelector("#accreditation-modal-close").addEventListener("click", closeAccreditationModal);
document.querySelector("#accreditation-modal-cancel").addEventListener("click", closeAccreditationModal);
accreditationModal.addEventListener("click", (event) => {
  if (event.target === accreditationModal) closeAccreditationModal();
});
accreditationForm.addEventListener("submit", handleAccreditationFormSubmit);

const userModal = document.querySelector("#user-modal");
function closeUserModal() {
  userModal.classList.add("is-hidden");
  editingUser = null;
  document.querySelector("#user-form").reset();
}
function openUserModal(user = null) {
  if (currentUser?.position.toLowerCase() !== "administrator") {
    showToast("Only an administrator can manage user accounts.");
    return false;
  }
  const form = document.querySelector("#user-form");
  editingUser = user;
  form.reset();
  form.elements.namedItem("name").value = user?.name ?? "";
  form.elements.namedItem("username").value = user?.username ?? "";
  form.elements.namedItem("email").value = user?.email ?? "";
  form.elements.namedItem("position").value = user?.position ?? "";
  form.elements.namedItem("password").value = "";
  form.elements.namedItem("password").required = !user || user.status === "Pending setup";
  form.elements.namedItem("password").placeholder = user && user.status !== "Pending setup"
    ? "Leave blank to keep current password"
    : "At least 12 characters";
  document.querySelector("#user-modal-title").textContent = user
    ? user.status === "Pending setup" ? "Set Up Staff Account" : "Update User Account"
    : "Create user account";
  document.querySelector("#user-save-button").textContent = user
    ? user.status === "Pending setup" ? "Activate account" : "Save changes"
    : "Create account";
  document.querySelector("#user-modal-note").textContent = user?.status === "Pending setup"
    ? "Choose the staff member’s position, including Administrator if they need admin access. Assign a unique username and a temporary password of at least 12 characters."
    : "Choose the user’s position and update their account details. Administrator grants admin access.";
  userModal.classList.remove("is-hidden");
  form.elements.namedItem("name").focus();
  return true;
}
document.querySelector("#add-user").addEventListener("click", () => openUserModal());
document.querySelector("#users-table tbody").addEventListener("click", (event) => {
  const button = event.target.closest("[data-edit-user]");
  if (!button) return;
  const user = users[Number(button.dataset.editUser)];
  if (!user) {
    showToast("That account could not be found. Refresh the user list and try again.");
    return;
  }
  openUserModal(user);
});
document.querySelector("#users-table tbody").addEventListener("click", async (event) => {
  const button = event.target.closest("[data-delete-user]");
  if (!button) return;
  if (currentUser?.position.toLowerCase() !== "administrator") {
    showToast("Only an administrator can manage user accounts.");
    return;
  }
  const user = users[Number(button.dataset.deleteUser)];
  if (!user) {
    showToast("That account could not be found. Refresh the user list and try again.");
    return;
  }
  const isCurrentUser = user === currentUser ||
    Boolean(user.userId && user.userId === currentUser.userId);
  if (isCurrentUser) {
    showToast("You cannot delete your own account. Ask another administrator.");
    return;
  }
  const isLastActiveAdministrator = user.status === "Active" &&
    user.position.toLowerCase() === "administrator" &&
    users.filter((candidate) =>
      candidate.status === "Active" && candidate.position.toLowerCase() === "administrator"
    ).length <= 1;
  if (isLastActiveAdministrator) {
    showToast("The last active administrator account cannot be deleted.");
    return;
  }
  if (!window.confirm(`Permanently delete the account for ${user.name}${user.username ? ` (${user.username})` : ""}? This cannot be undone.`)) {
    return;
  }
  try {
    if (isSheetsConnected()) {
      const result = await sendDatabaseRequest("deleteUser", { userId: user.userId || "" });
      if (!Array.isArray(result.users)) throw new Error("The server did not return the updated user list.");
      users = result.users;
      manualPermitStaff = users.filter(({ status }) => ["Active", "Pending setup"].includes(status))
        .map(({ name, position }) => ({ name, position }));
    } else {
      users = users.filter((candidate) => candidate !== user);
    }
    renderUsers();
    showToast(isSheetsConnected()
      ? "User account deleted from Google Sheets."
      : "User account deleted from this browser preview.");
  } catch (error) {
    showToast(`Could not delete the user account: ${error.message}`);
  }
});
document.querySelector("#user-modal-close").addEventListener("click", closeUserModal);
document.querySelector("#user-modal-cancel").addEventListener("click", closeUserModal);
userModal.addEventListener("click", (event) => {
  if (event.target === userModal) closeUserModal();
});
document.querySelectorAll("[data-close-account]").forEach((button) => {
  button.addEventListener("click", closeAccountModal);
});
document.querySelector("#account-modal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeAccountModal();
});
document.querySelectorAll("[data-close-sign-out]").forEach((button) => {
  button.addEventListener("click", closeSignOutModal);
});
document.querySelector("#sign-out-modal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeSignOutModal();
});
document.querySelector("#confirm-sign-out").addEventListener("click", exitPreview);
document.querySelector("#account-edit-button").addEventListener("click", openProfileEditModal);
document.querySelectorAll("[data-close-profile-edit]").forEach((button) => {
  button.addEventListener("click", closeProfileEditModal);
});
document.querySelector("#profile-edit-modal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeProfileEditModal();
});
document.querySelector("#profile-photo-input").addEventListener("change", async (event) => {
  const [file] = event.currentTarget.files;
  if (!file) return;
  try {
    profilePhotoDraft = await prepareProfilePhoto(file);
    renderProfilePhotoPreview(profilePhotoDraft);
  } catch (error) {
    event.currentTarget.value = "";
    showToast(`Could not use that profile photo: ${error.message}`);
  }
});
document.querySelector("#profile-photo-clear").addEventListener("click", () => {
  profilePhotoDraft = "";
  document.querySelector("#profile-photo-input").value = "";
  renderProfilePhotoPreview("");
});
document.querySelector("#profile-signature-input").addEventListener("change", async (event) => {
  const input = event.currentTarget;
  const [file] = input.files;
  if (!file) return;
  if (profileSignatureLoading) {
    input.value = "";
    showToast("Wait for the signature to finish loading before uploading another.");
    return;
  }
  const generation = ++profileSignatureGeneration;
  profileSignatureLoading = true;
  try {
    const image = await prepareProfileSignature(file);
    if (generation !== profileSignatureGeneration) return;
    profileSignatureContext.clearRect(0, 0, profileSignatureCanvas.width, profileSignatureCanvas.height);
    profileSignatureContext.drawImage(image, 0, 0);
    profileSignatureHasContent = true;
    showToast("Signature uploaded. Check the preview before saving.");
  } catch (error) {
    if (generation === profileSignatureGeneration) showToast(`Could not use that signature: ${error.message}`);
  } finally {
    if (generation === profileSignatureGeneration) {
      profileSignatureLoading = false;
      input.value = "";
    }
  }
});
document.querySelector("#profile-signature-clear").addEventListener("click", clearProfileSignatureCanvas);
profileSignatureCanvas.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary) return;
  if (profileSignatureLoading) {
    showToast("Wait for the signature to finish loading before drawing.");
    return;
  }
  event.preventDefault();
  profileSignatureCanvas.setPointerCapture(event.pointerId);
  const bounds = profileSignatureCanvas.getBoundingClientRect();
  const x = (event.clientX - bounds.left) * profileSignatureCanvas.width / bounds.width;
  const y = (event.clientY - bounds.top) * profileSignatureCanvas.height / bounds.height;
  profileSignatureContext.beginPath();
  profileSignatureContext.moveTo(x, y);
  profileSignatureContext.lineCap = "round";
  profileSignatureContext.lineJoin = "round";
  profileSignatureContext.lineWidth = 5;
  profileSignatureContext.strokeStyle = "#17243b";
  profileSignatureDrawing = true;
});
profileSignatureCanvas.addEventListener("pointermove", (event) => {
  if (!profileSignatureDrawing) return;
  const bounds = profileSignatureCanvas.getBoundingClientRect();
  const x = (event.clientX - bounds.left) * profileSignatureCanvas.width / bounds.width;
  const y = (event.clientY - bounds.top) * profileSignatureCanvas.height / bounds.height;
  profileSignatureContext.lineTo(x, y);
  profileSignatureContext.stroke();
  profileSignatureHasContent = true;
});
["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => {
  profileSignatureCanvas.addEventListener(eventName, () => { profileSignatureDrawing = false; });
});
document.querySelector("#profile-edit-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser) return;
  if (profileSignatureLoading) {
    showToast("Wait for the signature to finish loading before saving your profile.");
    return;
  }
  const formData = new FormData(event.currentTarget);
  const name = String(formData.get("name")).trim();
  const email = String(formData.get("email")).trim().toLowerCase();
  if (!isSheetsConnected() && email && users.some((user) => user !== currentUser && user.email.toLowerCase() === email)) {
    showToast("Another preview account already uses this email.");
    return;
  }
  if (isSheetsConnected()) {
    try {
      const result = await sendDatabaseRequest("updateProfile", {
        name, email, photo: profilePhotoDraft, signature: profileSignatureDataUrl()
      });
      if (Array.isArray(manualPermitStaff)) {
        manualPermitStaff = manualPermitStaff.map((staff) =>
          staff.name === currentUser.name && staff.position === currentUser.position
            ? { ...staff, name: result.currentUser.name }
            : staff);
      }
      currentUser = result.currentUser;
      users = users.map((user) =>
        user.userId && user.userId === currentUser.userId ? { ...user, ...currentUser } : user);
    } catch (error) {
      showToast(`Could not update your profile: ${error.message}`);
      return;
    }
  } else {
    currentUser.name = name;
    currentUser.email = email;
    currentUser.photo = profilePhotoDraft;
    currentUser.signature = profileSignatureDataUrl();
    savePreviewSession();
  }
  closeProfileEditModal();
  renderCurrentUser();
  if (currentView === "users") renderUsers();
  showToast(isSheetsConnected()
    ? "Profile updated in the connected staff account."
    : "Profile updated for this browser session.");
});
document.querySelectorAll("[data-close-password]").forEach((button) => {
  button.addEventListener("click", closePasswordModal);
});
document.querySelector("#password-modal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closePasswordModal();
});
document.querySelector("#password-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser) return;
  const formData = new FormData(event.currentTarget);
  const currentPassword = String(formData.get("currentPassword"));
  const newPassword = String(formData.get("newPassword"));
  const confirmPassword = String(formData.get("confirmPassword"));
  if (!isSheetsConnected() && !currentUser.password) {
    showToast("Preview passwords reset on refresh. Sign out and ask an administrator to set up this account again.");
    return;
  }
  if (!isSheetsConnected() && currentPassword !== currentUser.password) {
    showToast("Current password is incorrect.");
    return;
  }
  if (newPassword.length < 12) {
    showToast("New password must be at least 12 characters.");
    return;
  }
  if (newPassword !== confirmPassword) {
    showToast("New password and confirmation do not match.");
    return;
  }
  if (isSheetsConnected()) {
    try {
      await sendDatabaseRequest("changePassword", { currentPassword, newPassword });
    } catch (error) {
      showToast(`Could not change your password: ${error.message}`);
      return;
    }
  } else {
    currentUser.password = newPassword;
  }
  closePasswordModal();
  showToast(isSheetsConnected() ? "Password changed." : "Password changed for this browser session.");
});
document.querySelector("#user-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const wasEditing = Boolean(editingUser);
  const wasCurrentUser = editingUser === currentUser ||
    Boolean(editingUser?.userId && editingUser.userId === currentUser?.userId);
  const formData = new FormData(event.currentTarget);
  const username = String(formData.get("username")).trim();
  const email = String(formData.get("email")).trim().toLowerCase();
  const name = String(formData.get("name")).trim();
  const position = String(formData.get("position")).trim();
  const password = String(formData.get("password"));
  if (isSheetsConnected()) {
    try {
      const result = await sendDatabaseRequest("saveUser", {
        userId: editingUser?.userId || "",
        username,
        name,
        email,
        position,
        password
      });
      users = result.users;
      manualPermitStaff = users.filter(({ status }) => ["Active", "Pending setup"].includes(status))
        .map(({ name, position }) => ({ name, position }));
      if (wasCurrentUser) {
        currentUser = users.find(({ userId }) => userId === currentUser.userId) || currentUser;
      }
    } catch (error) {
      showToast(`Could not save the user account: ${error.message}`);
      return;
    }
    closeUserModal();
    document.querySelector("#user-search").value = "";
    renderUsers();
    if (wasCurrentUser) {
      renderCurrentUser();
      document.querySelectorAll(".admin-only").forEach((item) =>
        item.classList.toggle("is-hidden", currentUser.position.toLowerCase() !== "administrator"));
    }
    showToast(wasEditing ? "User account updated in Google Sheets." : "Account created in Google Sheets.");
    return;
  }
  if (users.some((user) => user !== editingUser && user.email && user.email.toLowerCase() === email)) {
    showToast("A preview account with this email already exists.");
    return;
  }
  if (editingUser) {
    editingUser.username = username;
    editingUser.name = name;
    editingUser.email = email;
    editingUser.position = position;
    if (password) editingUser.password = password;
    editingUser.status = editingUser.username && (editingUser.password || (wasCurrentUser && editingUser.status === "Active"))
      ? "Active" : "Pending setup";
    if (editingUser.status === "Active" && editingUser.created === "—") {
      editingUser.created = new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
    }
  } else {
    users.unshift({
      name,
      username,
      email,
      position,
      status: "Active",
      created: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      password
    });
  }
  closeUserModal();
  document.querySelector("#user-search").value = "";
  renderUsers();
  if (wasCurrentUser) {
    savePreviewSession();
    renderCurrentUser();
    document.querySelectorAll(".admin-only").forEach((item) =>
      item.classList.toggle("is-hidden", currentUser.position.toLowerCase() !== "administrator"));
  }
  showToast(wasEditing
    ? "User account updated."
    : "Account created. The user can sign in with their username and temporary password.");
});
document.querySelector("#export-button").addEventListener("click", () => {
  if (!views[currentView]) return;
  const config = views[currentView];
  const filtered = getFilteredMonitoringRecords();
  const csvCell = (value) => `"${String(value).replace(/"/g, '""')}"`;
  const headers = config.columns.map(([, label]) => label);
  if (currentView === "weighbridge") headers.push("Weigh Slip Accreditation");
  const csv = [
    headers.map(csvCell).join(","),
    ...filtered.map((record) => {
      const values = config.columns.map(([key]) =>
        currentView === "weighbridge" && key === "column2" ? weighSlipNumber(record) : record[key]);
      if (currentView === "weighbridge") values.push(record.accreditation || weighbridgeCompanyAccreditations[String(record.column6 || "").trim()] || "Unclassified");
      return values.map(csvCell).join(",");
    })
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = currentView === "weighbridge"
    ? "weighbridge-records.csv"
    : currentView === "examinations" ? "fab-examination-records.csv" : `${currentView}-sample-records.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
});
