const PORTAL_CONFIG = {
  examinationSpreadsheetId: "1zd8MhvmGawc9eYB6w-fLZbUkVIo4-BoPuVWik2qRkyA",
  examinationSheetId: 740496544,
  weighbridgeSpreadsheetId: "1GZi8fdw-U_tcJkQm6wTHpPuu6aL5eVjbLGysm6sDZ4Q",
  weighbridgeSheetId: 470700951,
  examinationColumns: 37,
  weighbridgeColumns: 20,
  sessionSeconds: 21600,
  passwordIterations: 10000
};

const PORTAL_TABS = {
  users: "Portal Users",
  requests: "Public Requests",
  accreditation: "Company Accreditation",
  manualPermits: "Manual Permit Monitoring",
  scrapTraderAccreditation: "Scrap Trader Accreditation",
  wasteDisposal: "Scrap and Waste Disposal",
  examinerSchedules: "Examiner Area Assignment",
  monthlyStatistics: "Monthly Statistical Reports",
  clientFaqs: "Client FAQ",
  profileAssets: "Portal Profile Assets",
  signatureAudit: "Portal Signature Audit"
};

const USER_HEADERS = [
  "User ID", "Username", "Name", "Email", "Position", "Status",
  "Created At", "Password Salt", "Password Hash"
];
const ACCREDITATION_HEADERS = ["Company", "Classification"];
const REQUEST_HEADERS = ["Submitted At", "Client Email", "Form Data"];
const EXAMINATION_CLEARER_POSITIONS = ["Document Examiner I", "Document Examiner II", "Document Examiner III"];
const WEIGHBRIDGE_ACCREDITATION_HEADER = "Portal Weigh Slip Accreditation";
const WEIGHBRIDGE_STAFF_POSITIONS = {
  column18: ["Document Assistant", "Document Examiner I", "Document Examiner II", "Document Examiner III"],
  column19: ["Document Examiner II", "Document Examiner III", "Enterprise Services Officer III", "Enterprise Services Officer IV", "Enterprise Services Officer V"]
};
const MANUAL_PERMIT_RECORD_FIELDS = [
  "status", "submittedAt", "clientName", "clientEmail", "clientPhone",
  "permitType", "scope", "applicationDate", "controlNumber", "enterprise",
  "commodityDescription", "supplierOrConsignee", "documentReferenceNumber",
  "quantity", "unitOfMeasure", "pesoValue", "dollarValue", "encoder",
  "approver", "remarks", "timeIn", "timeOut", "attachmentIds", "attachmentTypes",
  "purpose", "purposeOther", "recommendedDate", "approvedDate", "validUntil", "recommendedBy",
  "officialNameAndSignature", "partyAddress", "containerTruckCount", "bringClassification",
  "bringPurposes", "bringPurposeOther", "ttcbwPboNumber", "ttncbwPboNumber",
  "itemDollarValues", "itemPesoValues", "transferType", "transferAttachmentTypes"
];
const MANUAL_PERMIT_HEADERS = [
  "Record ID", "Status", "Submitted At", "Client Name", "Client Email",
  "Client Phone", "Permit Type", "Applicant Type", "Application Date",
  "EAD Control Number", "Enterprise", "Commodity Description",
  "Supplier / Shipper / Consignee", "Document Reference Number", "Quantity",
  "Unit of Measure", "Peso Value", "Dollar Value", "Reviewed By", "Approved By",
  "Remarks", "Time In", "Time Out", "Attachment File IDs", "Attachment Types",
  "Purpose", "Other Purpose", "Date Recommended", "Date Approved", "Date Valid Until", "Recommended By",
  "Authorized Official Name and Signature", "Supplier / Consignee Address", "Number of Containers / Trucks",
  "Bring Permit Classification", "Bring Permit Purposes", "Other Bring Permit Purpose",
  "TTCBW Return PBO Number", "TTNCBW Return PBO Number", "Item Dollar Values", "Item Peso Values",
  "Transfer Type", "Transfer Attachment Types"
];
const MANUAL_PERMIT_TYPES = ["PBI", "PBO", "ENGP", "EXGP", "Transfer Notification"];
const MANUAL_PERMIT_PURPOSES = {
  "Transfer Notification": ["Intrazone Sale", "Intrazone Transfer", "Warehousing", "Sub-contracting", "Other"],
  ENGP: ["Borrowed", "Trading", "Consumption", "Whole Sale", "Other"],
  EXGP: ["Return", "Borrowed", "Trading", "Consumption", "Whole Sale", "Other"]
};
const MANUAL_PERMIT_BRING_CLASSIFICATIONS = [
  "Foreign: Exempt from duties and taxes", "Foreign: Taxes/Duties Paid",
  "Domestic: VAT Exempt / VAT zero rated", "Domestic: Taxes/Duties Paid"
];
const MANUAL_PERMIT_BRING_PURPOSES = {
  PBI: ["Retail", "Wholesale", "Both", "Raw materials for manufacturing", "Office equipment", "Production equipment", "For consumption", "For subsequent export", "Sub-con", "Return from TTCBW under PBO number", "Return from TTNCBW under PBO number", "Others"],
  PBO: ["Local sales", "Constructive export", "Scrap waste", "Hazardous", "Non-hazardous", "Return to source", "Sub-con completed", "Defective items", "Return equipment", "Temporary transfer to CBW", "Temporary transfer to non-CBW", "Others"]
};
const MANUAL_PERMIT_ATTACHMENT_TYPES = [
  "Original Receipt", "Delivery Receipt", "Sales Invoice", "Contract Agreement",
  "Purchase Order", "Company Gate Pass", "Letter of Authority (if applicable)",
  "Previous Approved Transfer Notification"
];
const MANUAL_PERMIT_TRANSFER_TYPES = ["Single", "Multiple"];
const MANUAL_PERMIT_SCOPES = ["Enterprise", "Business"];
const MANUAL_PERMIT_SCOPES_BY_TYPE = {
  PBI: ["Enterprise"],
  PBO: ["Enterprise"],
  ENGP: ["Enterprise", "Business"],
  EXGP: ["Enterprise", "Business"],
  "Transfer Notification": ["Enterprise"]
};
const MANUAL_PERMIT_STATUSES = ["Pending Staff Review", "Returned", "Rejected", "Recommended", "Approved", "Issued", "Completed"];
const SCRAP_TRADER_FIELD_NAMES = [
  "applicationType", "companyName", "addressStreet", "addressBarangay", "addressCity", "addressProvince", "addressZip",
  "ownershipType", "telephone", "cellphone", "companyEmail", "scrapMaterials", "scrapMaterialsOther", "materialsAndUses",
  "signatoryName", "signatureTypedName", "signatoryDesignation", "signatoryEmail", "idPresented", "idNumber", "idIssueDate", "idExpiryDate",
  "netWorth", "liquidatedAssets", "hazardousWaste", "tsdFacility", "environmentalClearanceDate", "processorName",
  "processorIdPresented", "processorIdNumber", "authorizationLetterAttached", "applicationFee", "applicationOrNumber",
  "accreditationFee", "accreditationOrNumber"
];
const SCRAP_TRADER_ADDITIONAL_FIELD_NAMES = [
  "signatoryFirstName", "signatoryMiddleName", "processorFirstName", "processorMiddleInitial",
  "processorIdIssueDate", "processorIdExpiryDate"
];
const SCRAP_TRADER_BASE_HEADERS = [
  "Record ID", "Revision", "Application Number", "Date Filed", "Application Type", "Application Status", "Submitted At",
  ...SCRAP_TRADER_FIELD_NAMES, "Requirements JSON", "Workflow JSON", "Requirements Summary", "Declaration Accepted", "Staff Remarks"
];
const SCRAP_TRADER_HEADERS = [...SCRAP_TRADER_BASE_HEADERS, ...SCRAP_TRADER_ADDITIONAL_FIELD_NAMES];
const SCRAP_TRADER_OWNERSHIP_TYPES = ["Corporation", "Partnership", "Sole Proprietorship", "Cooperative"];
const SCRAP_TRADER_APPLICATION_TYPES = ["New", "Renewal"];
const SCRAP_TRADER_MATERIALS = ["Aluminum", "Iron/Steel", "Rubber", "Ceramic", "Lead", "Textile", "Chemical", "Leather", "Wood", "Copper", "Metal", "Zinc", "Glass", "Paper", "Others"];
const SCRAP_TRADER_REQUIREMENTS = [
  { id: "applicationForm", conditional: "" }, { id: "businessPermit", conditional: "" },
  { id: "birRegistration", conditional: "" }, { id: "secretaryCertificate", conditional: "corporation" },
  { id: "previousAccreditation", conditional: "renewal" }, { id: "denrEcc", conditional: "" },
  { id: "financialDocuments", conditional: "" }, { id: "goodStanding", conditional: "" },
  { id: "denrNoViolation", conditional: "oldEnvironmentalClearance" },
  { id: "transporterRegistration", conditional: "hazardousWaste" }, { id: "tsdRegistration", conditional: "tsdFacility" }
];
const SCRAP_TRADER_WORKFLOW_STAGES = [
  "Receiving", "Evaluation", "Drafting of Certificate", "Recommendation Approval", "Endorsement",
  "ODA/OAD Signature", "Advise and Payment", "Certificate Released"
];
const SCRAP_TRADER_APPLICATION_STATUSES = [
  "PENDING REQUIREMENTS", "FOR REVIEW", "FOR EVALUATION", "FOR SIGNATURE",
  "FOR PAYMENT OF CERTIFICATE", "PAID FOR APPLICATION FEE", "REJECTED", "COMPLETED"
];
const SCRAP_TRADER_REQUIREMENT_STATUSES = ["Pending", "Submitted", "Not Applicable"];
const SCRAP_TRADER_STAGE_STATUSES = ["Pending", "In Progress", "Completed"];
const WASTE_DISPOSAL_HEADERS = ["Record ID", "Revision", "Reference Number", "Submitted At", "Company", "Status", "Record JSON"];
const WASTE_DISPOSAL_FIELDS = ["company", "enterpriseContact", "enterprisePhone", "email", "buyer", "buyerContact", "buyerPhone", "disposalDate", "carrierCount", "plates", "officialName"];
const WASTE_DISPOSAL_STATUSES = ["Pending endorsement", "Approved for disposal", "Denied for disposal"];
const EXAMINER_SCHEDULE_FIELDS = [
  "createdAt", "employeeName", "shiftDate", "shiftSchedule", "dutyStatus", "assignedAreas"
];
const EXAMINER_SCHEDULE_HEADERS = [
  "Record ID", "Created At", "Employee Name", "Shift Date", "Shift Schedule",
  "Duty Status", "Assigned Areas"
];
const EXAMINER_SCHEDULE_EMPLOYEES = [
  "Louis Anthony Yarra", "Jonathan Gilbert Laylo", "Arben Cauilan",
  "Patrizia Beatrice Dela Rosa", "Reprym Lloyd Mendoza", "Joward Sayaboc",
  "Mark Anthony Khederian", "Rachelle Sacdalan", "Ryan John Mendoza", "Aldrei Carlos"
];
const EXAMINER_SCHEDULE_SHIFTS = [
  "08:00 AM - 05:00 PM (Day Shift)",
  "08:00 AM - 08:00 PM (Day Shift)",
  "02:00 PM - 11:00 PM (Mid Shift)",
  "08:00 PM - 08:00 AM (Night Shift)",
  "11:00 PM - 08:00 AM (Night Shift)"
];
const EXAMINER_SCHEDULE_STATUSES = ["Scheduled", "On Leave", "Reliever"];
const EXAMINER_SCHEDULE_AREAS = [
  "DEA - IMPEX", "DEA - LOCAL/TRANSFER", "PHASE 1", "PHASE 2/3/4", "FAB EXPANSION AREA"
];
const MONTHLY_STAT_HEADERS = ["Month", "Report JSON", "Revision", "Updated At", "Updated By"];
const CLIENT_FAQ_HEADERS = ["FAQ ID", "FAQ JSON", "Revision", "Updated At", "Updated By"];
const PROFILE_ASSET_HEADERS = ["User ID", "Photo Data URL", "Signature Data URL", "Updated At"];
const SIGNATURE_AUDIT_HEADERS = [
  "Signed At", "User ID", "Signer Name", "Signer Position", "Document Type",
  "Record ID", "Document Reference", "Record Revision SHA-256", "Signature SHA-256",
  "Signature Data URL"
];
const CLIENT_FAQ_CATEGORIES = ["services", "policies", "updates"];
const MONTHLY_STAT_CATEGORIES = ["Import", "Export", "Constructive import", "Constructive export", "Trucks"];
const RECORD_ID_HEADER = "Portal Record ID";

function doGet() {
  return HtmlService.createHtmlOutput("EAD Sheets backend is ready. Send requests from the portal.");
}

function doPost(event) {
  let request = {};
  try {
    request = JSON.parse(event.parameter.payload || "{}");
    const result = dispatchPortalRequest_(request);
    return portalResponse_(request.requestId, { ok: true, data: result });
  } catch (error) {
    return portalResponse_(request.requestId, {
      ok: false,
      error: error instanceof Error ? error.message : "The request could not be completed."
    });
  }
}

function portalResponse_(requestId, response) {
  const message = JSON.stringify({ requestId: requestId || "", response })
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
  return HtmlService.createHtmlOutput(
    `<script>parent.parent.parent.postMessage(${message}, "*");</script>`
  ).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function dispatchPortalRequest_(request) {
  const action = String(request.action || "");
  if (action === "login") return login_(request);
  if (action === "submitRequest") return submitPublicRequest_(request);
  if (action === "submitManualPermitRequest") return submitManualPermitRequest_(request);
  if (action === "submitScrapTraderApplication") return submitScrapTraderApplication_(request);
  if (action === "getWasteDisposalCompanies") return { companies: wasteDisposalCompanies_() };
  if (action === "submitWasteDisposal") return submitWasteDisposal_(request);
  if (action === "getManualPermitCorrection") return getManualPermitCorrection_(request);
  if (action === "submitManualPermitCorrection") return submitManualPermitCorrection_(request);
  if (action === "getPublicExaminerSchedule") return getPublicExaminerSchedule_(request);
  if (action === "getPublicFaqs") return getPublicFaqs_();

  const user = requireSession_(request.token);
  if (action === "getData") return getPortalData_(user);
  if (action === "getDocumentSignature") return getDocumentSignature_(user, request);
  if (action === "signDocument") return signDocument_(user, request);
  if (action === "getMonthlyStatReport") return getMonthlyStatReport_(request);
  if (action === "getMonthlyStatReports") return getMonthlyStatReports_(request);
  if (action === "saveMonthlyStatReport") return saveMonthlyStatReport_(request, user);
  if (action === "saveExaminerSchedule") return saveExaminerSchedule_(request);
  if (action === "deleteExaminerSchedule") return deleteExaminerSchedule_(request);
  if (action === "saveClientFaq") return saveClientFaq_(request, user);
  if (action === "deleteClientFaq") return deleteClientFaq_(request);
  if (action === "saveManualPermit") return saveManualPermit_(request);
  if (action === "deleteManualPermit") return deleteManualPermit_(request);
  if (action === "saveScrapTraderApplication") return saveScrapTraderApplication_(request);
  if (action === "deleteScrapTraderApplication") return deleteScrapTraderApplication_(request);
  if (action === "listWasteDisposal") return readWasteDisposal_();
  if (action === "saveWasteDisposalReview") return saveWasteDisposalReview_(request, user);
  if (action === "syncRecords") return syncRecords_(user, request);
  if (action === "createWeighbridgeRecord") return createWeighbridgeRecord_(user, request);
  if (action === "migrateWeighSlipNumbers") return migrateWeighSlipNumbers_(user);
  if (action === "setExaminationClearer") return setExaminationClearer_(request);
  if (action === "getExaminationRequest") return getExaminationRequest_(user, request);
  if (action === "setExaminationRequestStatus") return setExaminationRequestStatus_(user, request);
  if (action === "saveRecord") return saveRecordLocked_(user, request);
  if (action === "deleteRecord") return deleteRecordLocked_(user, request);
  if (action === "saveAccreditations") return saveAccreditations_(user, request);
  if (action === "listUsers") return listUsers_(user);
  if (action === "saveUser") return saveUser_(user, request);
  if (action === "deleteUser") return deleteUser_(user, request);
  if (action === "updateProfile") return updateProfile_(user, request);
  if (action === "changePassword") return changePassword_(user, request);
  if (action === "logout") {
    CacheService.getScriptCache().remove(`session:${request.token}`);
    return { signedOut: true };
  }
  throw new Error("Unsupported portal action.");
}

function setupPortal() {
  const properties = PropertiesService.getScriptProperties();
  const username = String(properties.getProperty("BOOTSTRAP_ADMIN_USERNAME") || "").trim();
  const password = String(properties.getProperty("BOOTSTRAP_ADMIN_PASSWORD") || "");
  const examinationSheet = getDataSheet_("examination");
  const weighbridgeSheet = getDataSheet_("weighbridge");
  ensureRecordIdColumn_(examinationSheet, PORTAL_CONFIG.examinationColumns);
  ensureRecordIdColumn_(weighbridgeSheet, PORTAL_CONFIG.weighbridgeColumns);
  const examinationSpreadsheet = SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId);
  const userSheet = ensureTab_(examinationSpreadsheet, PORTAL_TABS.users, USER_HEADERS);
  ensureTab_(examinationSpreadsheet, PORTAL_TABS.requests, REQUEST_HEADERS);
  ensureTab_(examinationSpreadsheet, PORTAL_TABS.accreditation, ACCREDITATION_HEADERS);
  getManualPermitSheet_();
  getScrapTraderSheet_();
  getWasteDisposalSheet_();
  ensureTab_(examinationSpreadsheet, PORTAL_TABS.examinerSchedules, EXAMINER_SCHEDULE_HEADERS);
  ensureTab_(examinationSpreadsheet, PORTAL_TABS.monthlyStatistics, MONTHLY_STAT_HEADERS);
  ensureTab_(examinationSpreadsheet, PORTAL_TABS.clientFaqs, CLIENT_FAQ_HEADERS);
  ensureTab_(examinationSpreadsheet, PORTAL_TABS.profileAssets, PROFILE_ASSET_HEADERS);
  ensureTab_(examinationSpreadsheet, PORTAL_TABS.signatureAudit, SIGNATURE_AUDIT_HEADERS);
  if (!properties.getProperty("PASSWORD_PEPPER")) {
    if (userSheet.getLastRow() > 1) {
      throw new Error("Portal users already exist but PASSWORD_PEPPER is missing. Do not reset it; contact the script administrator.");
    }
    properties.setProperty("PASSWORD_PEPPER", Utilities.getUuid() + Utilities.getUuid());
  }

  const hasActiveAdministrator = userSheet.getLastRow() > 1 &&
    userSheet.getRange(2, 1, userSheet.getLastRow() - 1, USER_HEADERS.length).getValues()
      .some((row) => String(row[4]).toLowerCase() === "administrator" && row[5] === "Active");
  if (!hasActiveAdministrator) {
    if (!isValidUsername_(username) || password.length < 12 || password.length > 256) {
      throw new Error("Set a 3–64 character BOOTSTRAP_ADMIN_USERNAME and a 12–256 character BOOTSTRAP_ADMIN_PASSWORD in Script Properties first.");
    }
    if (findUserByUsername_(username.toLowerCase())) {
      throw new Error("The bootstrap username already exists.");
    }
    const salt = Utilities.getUuid().replace(/-/g, "");
    userSheet.appendRow([
      Utilities.getUuid(), username, "Portal Administrator", "", "Administrator",
      "Active", new Date(), salt, hashPassword_(password, salt)
    ]);
  }
  seedPendingUsers_(userSheet);

  properties.deleteProperty("BOOTSTRAP_ADMIN_PASSWORD");
  return "Portal tabs and sheet record IDs are ready. Remove the bootstrap username property after confirming sign-in.";
}

function recoverPortalAdministrator() {
  const properties = PropertiesService.getScriptProperties();
  const password = String(properties.getProperty("RECOVERY_ADMIN_PASSWORD") || "");
  if (password.length < 12 || password.length > 256) {
    throw new Error("Set RECOVERY_ADMIN_PASSWORD to a password between 12 and 256 characters in Script Properties.");
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another account is being updated. Please retry.");
  try {
    const sheet = getUserSheet_();
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) throw new Error("No portal accounts exist. Run setupPortal to create the first administrator.");
    const rows = sheet.getRange(2, 1, lastRow - 1, USER_HEADERS.length).getValues();
    const administrators = rows.map((row, index) => ({ row, sheetRow: index + 2 }))
      .filter(({ row }) => String(row[4]).toLowerCase() === "administrator" && row[5] === "Active");
    if (administrators.length !== 1) {
      throw new Error("Recovery requires exactly one active administrator. Contact an existing administrator or review the portal accounts.");
    }
    const administrator = administrators[0];
    const username = String(administrator.row[1]).trim();
    if (!isValidUsername_(username)) throw new Error("The administrator username is invalid. Review the portal accounts.");
    const salt = Utilities.getUuid().replace(/-/g, "");
    const passwordHash = hashPassword_(password, salt);
    sheet.getRange(administrator.sheetRow, 8, 1, 2).setValues([[salt, passwordHash]]);
    SpreadsheetApp.flush();
    properties.deleteProperty("RECOVERY_ADMIN_PASSWORD");
    Logger.log(`Administrator password reset. Sign-in username: ${username}`);
  } finally {
    lock.releaseLock();
  }
}

function authorizeRequestEmails() {
  const remainingRecipients = MailApp.getRemainingDailyQuota();
  Logger.log(`Request email authorization confirmed. Remaining recipient quota: ${remainingRecipients}`);
}

function authorizeManualPermitAttachments() {
  Logger.log(`Manual permit attachment folder: ${getManualPermitAttachmentFolder_().getName()}`);
}

function seedPendingUsers_(sheet) {
  const staff = [
    ["Francis Anthony B. Emata", "Division Manager A"],
    ["Ariston P. Merino", "Driver"],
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
  ];
  const existingNames = new Set(
    sheet.getLastRow() > 1
      ? sheet.getRange(2, 3, sheet.getLastRow() - 1, 1).getDisplayValues().flat()
      : []
  );
  const rows = staff.filter(([name]) => !existingNames.has(name)).map(([name, position]) => [
    Utilities.getUuid(), "", name, "", position, "Pending setup", "", "", ""
  ]);
  if (rows.length) sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, USER_HEADERS.length).setValues(rows);
}

function ensureTab_(spreadsheet, name, headers, legacyHeaderAliases = {}) {
  let sheet = spreadsheet.getSheetByName(name);
  if (!sheet) sheet = spreadsheet.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  } else {
    const actualHeaders = sheet.getRange(1, 1, 1, headers.length).getDisplayValues()[0];
    if (headers.some((header, index) =>
      actualHeaders[index] !== header && !(legacyHeaderAliases[index] || []).includes(actualHeaders[index]))) {
      throw new Error(`The "${name}" tab already exists with an unexpected header row.`);
    }
    headers.forEach((header, index) => {
      if (actualHeaders[index] !== header) sheet.getRange(1, index + 1).setValue(header);
    });
  }
  return sheet;
}

function getDataSheet_(type) {
  const isExamination = type === "examination";
  const spreadsheetId = isExamination
    ? PORTAL_CONFIG.examinationSpreadsheetId
    : PORTAL_CONFIG.weighbridgeSpreadsheetId;
  const sheetId = isExamination
    ? PORTAL_CONFIG.examinationSheetId
    : PORTAL_CONFIG.weighbridgeSheetId;
  const sheet = SpreadsheetApp.openById(spreadsheetId).getSheets()
    .find((candidate) => candidate.getSheetId() === sheetId);
  if (!sheet) throw new Error(`The configured ${type} worksheet was not found or is inaccessible.`);
  return sheet;
}

function ensureRecordIdColumn_(sheet, dataColumns) {
  const existingHeaders = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), dataColumns)).getDisplayValues()[0];
  let idColumn = existingHeaders.indexOf(RECORD_ID_HEADER) + 1;
  if (!idColumn) {
    idColumn = Math.max(sheet.getLastColumn(), dataColumns) + 1;
    sheet.getRange(1, idColumn).setValue(RECORD_ID_HEADER);
    sheet.hideColumns(idColumn);
  }

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return idColumn;
  const idRange = sheet.getRange(2, idColumn, lastRow - 1, 1);
  const ids = idRange.getDisplayValues();
  const data = sheet.getRange(2, 1, lastRow - 1, dataColumns).getDisplayValues();
  let changed = false;
  ids.forEach((row, index) => {
    if (!row[0] && data[index].some((value) => value !== "")) {
      row[0] = Utilities.getUuid();
      changed = true;
    }
  });
  if (changed) idRange.setValues(ids);
  return idColumn;
}

function weighbridgeAccreditationColumn_(sheet, create) {
  const headers = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), PORTAL_CONFIG.weighbridgeColumns)).getDisplayValues()[0];
  const index = headers.indexOf(WEIGHBRIDGE_ACCREDITATION_HEADER);
  if (index !== -1 && headers.lastIndexOf(WEIGHBRIDGE_ACCREDITATION_HEADER) !== index) {
    throw new Error("Duplicate weigh slip accreditation columns. Contact the administrator.");
  }
  if (index !== -1 && index < PORTAL_CONFIG.weighbridgeColumns) {
    throw new Error("The weigh slip accreditation column overlaps source data. Contact the administrator.");
  }
  if (index !== -1) return index + 1;
  if (!create) return 0;
  const column = Math.max(sheet.getLastColumn(), PORTAL_CONFIG.weighbridgeColumns) + 1;
  if (column > sheet.getMaxColumns()) sheet.insertColumnsAfter(sheet.getMaxColumns(), column - sheet.getMaxColumns());
  sheet.getRange(1, column).setValue(WEIGHBRIDGE_ACCREDITATION_HEADER);
  return column;
}

function readRecords_(type) {
  const isExamination = type === "examination";
  const columns = isExamination ? PORTAL_CONFIG.examinationColumns : PORTAL_CONFIG.weighbridgeColumns;
  const sheet = getDataSheet_(type);
  const idColumn = ensureRecordIdColumn_(sheet, columns);
  const lastRow = sheet.getLastRow();
  const headers = sheet.getRange(1, 1, 1, columns).getDisplayValues()[0];
  const accreditationColumn = isExamination ? 0 : weighbridgeAccreditationColumn_(sheet, false);
  if (lastRow < 2) return isExamination ? { headers, records: [] } : { headers, records: [], accreditationSupported: true };
  const values = sheet.getRange(2, 1, lastRow - 1, columns).getDisplayValues();
  const ids = sheet.getRange(2, idColumn, lastRow - 1, 1).getDisplayValues();
  const accreditations = accreditationColumn ? sheet.getRange(2, accreditationColumn, lastRow - 1, 1).getDisplayValues() : [];
  const records = values.map((row, rowIndex) => {
    if (!ids[rowIndex][0]) return null;
    const record = { recordId: ids[rowIndex][0] };
    row.forEach((value, index) => {
      record[`column${index}`] = value;
    });
    if (!isExamination) {
      record.accreditation = accreditationColumn ? accreditations[rowIndex][0] : "";
      if (!["", "Unclassified", "Accredited", "Non-accredited"].includes(record.accreditation)) {
        throw new Error("A weigh slip has an invalid accreditation classification. Contact the administrator.");
      }
    }
    return record;
  }).filter(Boolean);
  return isExamination ? { headers, records } : { headers, records, accreditationSupported: true };
}

function getScrapTraderSheet_() {
  const spreadsheet = SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId);
  const sheet = spreadsheet.getSheetByName(PORTAL_TABS.scrapTraderAccreditation);
  if (!sheet || sheet.getLastRow() === 0) {
    return ensureTab_(spreadsheet, PORTAL_TABS.scrapTraderAccreditation, SCRAP_TRADER_HEADERS);
  }
  const actualHeaders = sheet.getRange(1, 1, 1, SCRAP_TRADER_BASE_HEADERS.length).getDisplayValues()[0];
  if (SCRAP_TRADER_BASE_HEADERS.some((header, index) => actualHeaders[index] !== header)) {
    throw new Error(`The "${PORTAL_TABS.scrapTraderAccreditation}" tab already exists with an unexpected header row.`);
  }
  SCRAP_TRADER_ADDITIONAL_FIELD_NAMES.forEach((field, index) => {
    const column = SCRAP_TRADER_BASE_HEADERS.length + index + 1;
    const actualHeader = sheet.getLastColumn() >= column ? sheet.getRange(1, column).getDisplayValue() : "";
    if (actualHeader && actualHeader !== field) {
      throw new Error(`The "${PORTAL_TABS.scrapTraderAccreditation}" tab has an unexpected "${field}" column.`);
    }
    if (!actualHeader) sheet.getRange(1, column).setValue(field);
  });
  return sheet;
}

function scrapTraderRecordFromRow_(row) {
  if (!row[0]) return null;
  const record = {
    recordId: row[0],
    revision: Number(row[1]) || 0,
    applicationNumber: row[2] || "",
    applicationDate: row[3] || "",
    applicationType: row[4] || "",
    applicationStatus: row[5] || "",
    submittedAt: row[6] || ""
  };
  SCRAP_TRADER_ADDITIONAL_FIELD_NAMES.forEach((field, index) => {
    record[field] = row[SCRAP_TRADER_BASE_HEADERS.length + index] || "";
  });
  SCRAP_TRADER_FIELD_NAMES.forEach((field, index) => {
    record[field] = row[index + 7] || "";
  });
  const requirementsIndex = SCRAP_TRADER_FIELD_NAMES.length + 7;
  try {
    record.requirements = row[requirementsIndex] ? JSON.parse(row[requirementsIndex]) : [];
    record.workflow = row[requirementsIndex + 1] ? JSON.parse(row[requirementsIndex + 1]) : [];
  } catch (error) {
    throw new Error(`Scrap trader record ${record.applicationNumber || record.recordId} contains invalid tracking data.`);
  }
  record.requirementsSummary = row[requirementsIndex + 2] || "";
  record.declarationAccepted = row[requirementsIndex + 3] === "TRUE";
  record.staffRemarks = row[requirementsIndex + 4] || "";
  try {
    record.scrapMaterials = Array.isArray(record.scrapMaterials) ? record.scrapMaterials : JSON.parse(record.scrapMaterials || "[]");
  } catch (error) {
    throw new Error(`Scrap trader record ${record.applicationNumber || record.recordId} contains invalid material data.`);
  }
  ["hazardousWaste", "tsdFacility", "authorizationLetterAttached"].forEach((field) => {
    record[field] = record[field] === true || record[field] === "TRUE";
  });
  return record;
}

function readScrapTraderApplications_() {
  const sheet = getScrapTraderSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { records: [] };
  return {
    records: sheet.getRange(2, 1, lastRow - 1, SCRAP_TRADER_HEADERS.length).getDisplayValues()
      .map(scrapTraderRecordFromRow_).filter(Boolean)
  };
}

function scrapTraderRequirementApplicable_(definition, record) {
  if (definition.conditional === "corporation") return record.ownershipType === "Corporation";
  if (definition.conditional === "renewal") return record.applicationType === "Renewal";
  if (definition.conditional === "hazardousWaste") return record.hazardousWaste === true;
  if (definition.conditional === "tsdFacility") return record.tsdFacility === true;
  if (definition.conditional === "oldEnvironmentalClearance") {
    if (!record.environmentalClearanceDate) return false;
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    return new Date(`${record.environmentalClearanceDate}T00:00:00`) < oneYearAgo;
  }
  return true;
}

function validScrapTraderDate_(value, label, required) {
  const text = String(value || "");
  if (!text && !required) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(Date.parse(`${text}T00:00:00Z`)) ||
      new Date(`${text}T00:00:00Z`).toISOString().slice(0, 10) !== text) {
    throw new Error(`${label} must be a valid calendar date.`);
  }
  return text;
}

function normalizeScrapTraderApplication_(source, isPublic) {
  if (!source || typeof source !== "object" || Array.isArray(source)) throw new Error("Enter a valid scrap trader application.");
  const record = {};
  SCRAP_TRADER_FIELD_NAMES.forEach((field) => {
    const value = source[field];
    if (["scrapMaterials"].includes(field)) {
      if (!Array.isArray(value)) throw new Error("Select one or more scrap material types.");
      record[field] = [...new Set(value.map((item) => String(item)))];
      return;
    }
    if (["hazardousWaste", "tsdFacility", "authorizationLetterAttached"].includes(field)) {
      if (typeof value !== "boolean") throw new Error(`${field} must be a true or false value.`);
      record[field] = value;
      return;
    }
    record[field] = String(value ?? "").trim();
    if (record[field].length > 2000) throw new Error("An application field exceeds the maximum length.");
  });
  SCRAP_TRADER_ADDITIONAL_FIELD_NAMES.forEach((field) => {
    record[field] = String(source[field] ?? "").trim();
    if (record[field].length > 2000) throw new Error("An application field exceeds the maximum length.");
  });
  if (!SCRAP_TRADER_APPLICATION_TYPES.includes(record.applicationType) ||
      !SCRAP_TRADER_OWNERSHIP_TYPES.includes(record.ownershipType) ||
      !record.companyName || !record.addressStreet || !record.addressBarangay || !record.addressCity ||
      !record.addressProvince || !record.addressZip || !record.cellphone || !record.companyEmail ||
      !record.materialsAndUses || !record.signatoryName || (isPublic && !record.signatoryFirstName) ||
      !record.signatureTypedName || !record.signatoryDesignation ||
      !record.idPresented || !record.idNumber || !record.scrapMaterials.length ||
      record.scrapMaterials.some((material) => !SCRAP_TRADER_MATERIALS.includes(material)) ||
      (record.scrapMaterials.includes("Others") && !record.scrapMaterialsOther)) {
    throw new Error("Complete the required applicant, ownership, contact, and operations details.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.companyEmail) || record.companyEmail.length > 254 ||
      (record.signatoryEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.signatoryEmail))) {
    throw new Error("Enter a valid company or signatory email address.");
  }
  ["netWorth", "liquidatedAssets"].forEach((field) => {
    if (record[field] && (!/^\d{1,15}(\.\d{1,2})?$/.test(record[field]) || Number(record[field]) < 0)) {
      throw new Error(`${field === "netWorth" ? "Net worth" : "Liquidated assets"} must be a non-negative amount.`);
    }
  });
  record.idIssueDate = validScrapTraderDate_(record.idIssueDate, "ID issue date", false);
  record.idExpiryDate = validScrapTraderDate_(record.idExpiryDate, "ID expiry date", false);
  record.processorIdIssueDate = validScrapTraderDate_(record.processorIdIssueDate, "Processor ID issue date", false);
  record.processorIdExpiryDate = validScrapTraderDate_(record.processorIdExpiryDate, "Processor ID expiry date", false);
  record.environmentalClearanceDate = validScrapTraderDate_(record.environmentalClearanceDate, "Environmental clearance date", false);
  record.applicationDate = isPublic
    ? Utilities.formatDate(new Date(), "Asia/Manila", "yyyy-MM-dd")
    : validScrapTraderDate_(source.applicationDate, "Application date", true);
  record.submittedAt = isPublic ? new Date().toISOString() : String(source.submittedAt || new Date().toISOString());
  record.declarationAccepted = source.declarationAccepted === true;
  if (isPublic && !record.declarationAccepted) throw new Error("Accept the applicant declaration before submitting.");
  record.applicationFee = "1200.00";
  record.accreditationFee = "15000.00";
  if (!isPublic) {
    record.applicationOrNumber = String(source.applicationOrNumber || "").trim();
    record.accreditationOrNumber = String(source.accreditationOrNumber || "").trim();
    if (record.applicationOrNumber.length > 100 || record.accreditationOrNumber.length > 100) {
      throw new Error("An official receipt number exceeds the maximum length.");
    }
  } else {
    record.applicationOrNumber = "";
    record.accreditationOrNumber = "";
  }
  record.staffRemarks = isPublic ? "" : String(source.staffRemarks || "").trim();
  if (record.staffRemarks.length > 5000) throw new Error("Staff remarks exceed the maximum length.");
  const sourceRequirements = Array.isArray(source.requirements) ? source.requirements : [];
  const sourceById = new Map(sourceRequirements.map((item) => [String(item?.id || ""), item]));
  if (sourceById.size !== sourceRequirements.length || sourceById.size > SCRAP_TRADER_REQUIREMENTS.length ||
      sourceById.size !== SCRAP_TRADER_REQUIREMENTS.length) {
    throw new Error("The application requirement checklist is invalid.");
  }
  record.requirements = SCRAP_TRADER_REQUIREMENTS.map((definition) => {
    const item = sourceById.get(definition.id);
    if (!item) throw new Error("The application requirement checklist is incomplete.");
    let status = String(item.status || "Pending");
    if (!SCRAP_TRADER_REQUIREMENT_STATUSES.includes(status)) throw new Error("A document requirement has an invalid status.");
    if (!scrapTraderRequirementApplicable_(definition, record)) status = "Not Applicable";
    else if (status === "Not Applicable") status = "Pending";
    if (isPublic && status !== "Submitted") status = "Pending";
    return {
      id: definition.id,
      checked: item.checked === true,
      status,
      dateSubmitted: status === "Submitted" ? validScrapTraderDate_(item.dateSubmitted, "Document received date", false) : "",
      validUntil: status === "Submitted" ? validScrapTraderDate_(item.validUntil, "Document validity date", false) : "",
      remarks: isPublic ? "" : String(item.remarks || "").trim().slice(0, 1000)
    };
  });
  const applicableRequirements = record.requirements.filter((item) => item.status !== "Not Applicable");
  const submittedCount = applicableRequirements.filter((item) => item.status === "Submitted").length;
  record.requirementsSummary = `${submittedCount} of ${applicableRequirements.length} submitted`;
  const sourceWorkflow = Array.isArray(source.workflow) ? source.workflow : [];
  record.workflow = SCRAP_TRADER_WORKFLOW_STAGES.map((stage, index) => {
    const item = sourceWorkflow.find((candidate) => candidate?.stage === stage) || {};
    if (isPublic) {
      return { stage, status: index === 0 ? "Completed" : "Pending", assignedTo: "", date: index === 0 ? record.submittedAt : "", remarks: "" };
    }
    const status = String(item.status || "Pending");
    if (!SCRAP_TRADER_STAGE_STATUSES.includes(status)) throw new Error("A processing stage has an invalid status.");
    const date = String(item.date || "");
    if (date && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(date)) throw new Error("A processing stage has an invalid date and time.");
    return { stage, status, assignedTo: String(item.assignedTo || "").trim().slice(0, 200), date, remarks: String(item.remarks || "").trim().slice(0, 1000) };
  });
  if (isPublic) {
    record.applicationStatus = submittedCount === applicableRequirements.length ? "FOR REVIEW" : "PENDING REQUIREMENTS";
  } else {
    record.applicationStatus = String(source.applicationStatus || "");
    if (!SCRAP_TRADER_APPLICATION_STATUSES.includes(record.applicationStatus)) throw new Error("Select a valid accreditation application status.");
  }
  return record;
}

function scrapTraderApplicationRow_(record) {
  const values = [
    record.recordId, String(record.revision), record.applicationNumber, record.applicationDate,
    record.applicationType, record.applicationStatus, record.submittedAt,
    ...SCRAP_TRADER_FIELD_NAMES.map((field) => field === "scrapMaterials" ? JSON.stringify(record[field]) : String(record[field] ?? "")),
    JSON.stringify(record.requirements), JSON.stringify(record.workflow), record.requirementsSummary,
    String(record.declarationAccepted).toUpperCase(), record.staffRemarks,
    ...SCRAP_TRADER_ADDITIONAL_FIELD_NAMES.map((field) => String(record[field] ?? ""))
  ];
  return values.map((value) => safeSheetText_(value));
}

function nextScrapTraderApplicationNumber_(sheet) {
  const year = Utilities.formatDate(new Date(), "Asia/Manila", "yy");
  const key = `SCRAP_TRADER_SEQUENCE_${year}`;
  let highest = Number(PropertiesService.getScriptProperties().getProperty(key) || 0);
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    const applicationColumn = SCRAP_TRADER_HEADERS.indexOf("Application Number") + 1;
    const pattern = new RegExp(`^STC-(\\d{4})-${year}$`);
    sheet.getRange(2, applicationColumn, lastRow - 1, 1).getDisplayValues().forEach(([value]) => {
      const match = pattern.exec(value.trim());
      if (match) highest = Math.max(highest, Number(match[1]));
    });
  }
  if (highest >= 9999) throw new Error("The yearly Scrap Trader application number sequence reached 9999. Contact the administrator.");
  const next = highest + 1;
  PropertiesService.getScriptProperties().setProperty(key, String(next));
  return `STC-${String(next).padStart(4, "0")}-${year}`;
}

function findScrapTraderRow_(sheet, recordId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2 || !recordId) throw new Error("The scrap trader application no longer exists.");
  const found = sheet.getRange(2, 1, lastRow - 1, 1).createTextFinder(recordId).matchEntireCell(true).findNext();
  if (!found) throw new Error("The scrap trader application no longer exists. Refresh and retry.");
  return found.getRow();
}

function getPortalData_(user) {
  const examination = readRecords_("examination");
  const weighbridge = readRecords_("weighbridge");
  const accreditationSheet = ensureTab_(
    SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId),
    PORTAL_TABS.accreditation,
    ACCREDITATION_HEADERS
  );
  const accreditations = {};
  if (accreditationSheet.getLastRow() > 1) {
    accreditationSheet.getRange(2, 1, accreditationSheet.getLastRow() - 1, 2).getDisplayValues()
      .forEach(([company, classification]) => {
        if (company && ["Accredited", "Non-accredited"].includes(classification)) {
          accreditations[company] = classification;
        }
      });
  }
  return {
    examination,
    weighbridge,
    examinerSchedules: readExaminerSchedules_(),
    manualPermits: readManualPermitRecords_(),
    scrapTraderAccreditation: readScrapTraderApplications_(),
    manualPermitStaff: listManualPermitStaff_(),
    accreditations,
    currentUser: safeUserWithProfile_(user),
    users: user.position.toLowerCase() === "administrator" ? listUsers_(user) : []
  };
}

function submitScrapTraderApplication_(request) {
  const record = normalizeScrapTraderApplication_(request.record, true);
  const uploads = validateScrapTraderUploads_(request.uploads, record);
  const folder = getScrapTraderAttachmentFolder_();
  const emailKey = Utilities.base64Encode(Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    record.companyEmail.toLowerCase(),
    Utilities.Charset.UTF_8
  )).replace(/[^A-Za-z0-9]/g, "").slice(0, 32);
  const rateKey = `scrap-trader-request:${emailKey}`;
  const cache = CacheService.getScriptCache();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another accreditation application is being submitted. Please try again.");
  try {
    const requestCount = Number(cache.get(rateKey) || 0);
    if (requestCount >= 5) throw new Error("The application limit was reached for this email address. Please try again later.");
    const sheet = getScrapTraderSheet_();
    record.recordId = Utilities.getUuid();
    record.revision = 1;
    record.applicationNumber = nextScrapTraderApplicationNumber_(sheet);
    const files = [];
    let writeAttempted = false;
    try {
      uploads.forEach((upload, index) => {
        const extension = upload.type === "image/png" ? "png" : upload.type === "image/jpeg" ? "jpg" : "pdf";
        const file = folder.createFile(Utilities.newBlob(upload.bytes, upload.type, `${record.recordId}-${index + 1}.${extension}`));
        files.push(file);
        const requirement = record.requirements.find((item) => item.id === upload.requirementId);
        if (!requirement.attachmentIds) requirement.attachmentIds = [];
        requirement.attachmentIds.push(file.getId());
        requirement.status = "Submitted";
        requirement.dateSubmitted = record.applicationDate;
      });
      const applicable = record.requirements.filter((item) => item.status !== "Not Applicable");
      const submitted = applicable.filter((item) => item.status === "Submitted").length;
      record.requirementsSummary = `${submitted} of ${applicable.length} submitted`;
      record.applicationStatus = submitted === applicable.length ? "FOR REVIEW" : "PENDING REQUIREMENTS";
      const row = Math.max(sheet.getLastRow() + 1, 2);
      writeAttempted = true;
      sheet.getRange(row, 1, 1, SCRAP_TRADER_HEADERS.length).setValues([scrapTraderApplicationRow_(record)]);
      SpreadsheetApp.flush();
    } catch (error) {
      if (writeAttempted) throw new Error(`The application may have been saved as ${record.applicationNumber}, but confirmation failed. Contact EAD before resubmitting. ${error.message}`);
      const cleanupErrors = [];
      files.forEach((file) => {
        try { file.setTrashed(true); } catch (cleanupError) { cleanupErrors.push(file.getId()); }
      });
      if (cleanupErrors.length) throw new Error(`${error.message} Document cleanup failed for file IDs: ${cleanupErrors.join(", ")}.`);
      throw error;
    }
    cache.put(rateKey, String(requestCount + 1), 21600);
  } finally {
    lock.releaseLock();
  }
  return record;
}

function getScrapTraderAttachmentFolder_() {
  const folderId = PropertiesService.getScriptProperties().getProperty("SCRAP_TRADER_ATTACHMENT_FOLDER_ID");
  if (!folderId) throw new Error("Scrap trader document storage is not configured. Contact the administrator.");
  return DriveApp.getFolderById(folderId);
}

function authorizeScrapTraderAttachments() {
  Logger.log(`Scrap trader attachment folder: ${getScrapTraderAttachmentFolder_().getName()}`);
}

function validateScrapTraderUploads_(uploads, record) {
  if (!Array.isArray(uploads) || !uploads.length || uploads.length > 30) throw new Error("Select between 1 and 30 requirement files.");
  const general = SCRAP_TRADER_REQUIREMENTS.slice(0, 8).filter((item) => scrapTraderRequirementApplicable_(item, record));
  const allowed = new Set(general.map((item) => item.id));
  let total = 0;
  const validated = uploads.map((upload) => {
    if (!upload || !allowed.has(upload.requirementId) || !["image/jpeg", "image/png", "application/pdf"].includes(upload.type) ||
        typeof upload.data !== "string" || upload.data.length > 11184812 ||
        !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(upload.data)) {
      throw new Error("Requirement files must be valid JPEG, PNG, or PDF files for applicable general requirements.");
    }
    const bytes = Utilities.base64Decode(upload.data);
    total += bytes.length;
    if (!bytes.length || total > 8 * 1024 * 1024) throw new Error("Requirement files must be 8 MB or less combined.");
    const prefix = bytes.slice(0, 8).map((value) => value & 255);
    const valid = upload.type === "image/jpeg" ? prefix[0] === 255 && prefix[1] === 216 && prefix[2] === 255
      : upload.type === "image/png" ? [137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => prefix[index] === value)
      : [37, 80, 68, 70, 45].every((value, index) => prefix[index] === value);
    if (!valid) throw new Error("A requirement file does not match its file type.");
    return { requirementId: upload.requirementId, type: upload.type, bytes };
  });
  if (general.some((item) => !validated.some((upload) => upload.requirementId === item.id))) {
    throw new Error("Upload a photo or scanned copy of every applicable general requirement.");
  }
  return validated;
}

function saveScrapTraderApplication_(request) {
  const recordId = String(request.recordId || "");
  const expectedRevision = Number(request.expectedRevision);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another accreditation record is being updated. Please retry.");
  try {
    const sheet = getScrapTraderSheet_();
    let row = Math.max(sheet.getLastRow() + 1, 2);
    let existing = null;
    if (recordId) {
      row = findScrapTraderRow_(sheet, recordId);
      existing = scrapTraderRecordFromRow_(sheet.getRange(row, 1, 1, SCRAP_TRADER_HEADERS.length).getDisplayValues()[0]);
      if (!Number.isInteger(expectedRevision) || existing.revision !== expectedRevision) {
        throw new Error("This accreditation record changed in another session. Refresh before saving.");
      }
    }
    const record = normalizeScrapTraderApplication_(request.record, false);
    record.requirements.forEach((item) => {
      const previous = existing?.requirements.find((candidate) => candidate.id === item.id);
      if (previous?.attachmentIds) item.attachmentIds = previous.attachmentIds;
    });
    record.recordId = existing ? existing.recordId : Utilities.getUuid();
    record.revision = existing ? existing.revision + 1 : 1;
    record.applicationNumber = existing?.applicationNumber || nextScrapTraderApplicationNumber_(sheet);
    record.submittedAt = existing?.submittedAt || record.submittedAt;
    if (!existing) record.applicationDate = record.applicationDate || Utilities.formatDate(new Date(), "Asia/Manila", "yyyy-MM-dd");
    sheet.getRange(row, 1, 1, SCRAP_TRADER_HEADERS.length).setValues([scrapTraderApplicationRow_(record)]);
    SpreadsheetApp.flush();
    return record;
  } finally {
    lock.releaseLock();
  }
}

function deleteScrapTraderApplication_(request) {
  const recordId = String(request.recordId || "");
  const expectedRevision = Number(request.expectedRevision);
  if (!recordId || !Number.isInteger(expectedRevision)) throw new Error("Refresh the accreditation record before deleting.");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another accreditation record is being updated. Please retry.");
  try {
    const sheet = getScrapTraderSheet_();
    const row = findScrapTraderRow_(sheet, recordId);
    const current = scrapTraderRecordFromRow_(sheet.getRange(row, 1, 1, SCRAP_TRADER_HEADERS.length).getDisplayValues()[0]);
    if (current.revision !== expectedRevision) throw new Error("This accreditation record changed in another session. Refresh before deleting.");
    sheet.deleteRow(row);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return { deleted: true };
}

function getWasteDisposalSheet_() {
  return ensureTab_(SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId), PORTAL_TABS.wasteDisposal, WASTE_DISPOSAL_HEADERS);
}

function wasteDisposalCompanies_() {
  const sheet = getDataSheet_("examination");
  if (sheet.getLastRow() < 2) return [];
  return [...new Set(sheet.getRange(2, 4, sheet.getLastRow() - 1, 1).getDisplayValues().map(([name]) => name.trim()).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
}

function wasteDisposalRecord_(row) {
  if (!row[0]) return null;
  let record;
  try {
    record = JSON.parse(row[6]);
  } catch (error) {
    throw new Error(`Waste disposal record ${row[2] || row[0]} contains invalid data.`);
  }
  if (!record || typeof record !== "object" || Array.isArray(record) ||
      record.recordId !== row[0] || record.referenceNumber !== row[2] ||
      record.revision !== Number(row[1]) || record.status !== row[5]) {
    throw new Error(`Waste disposal record ${row[2] || row[0]} is inconsistent.`);
  }
  return record;
}

function readWasteDisposal_() {
  const sheet = getWasteDisposalSheet_();
  if (sheet.getLastRow() < 2) return { records: [] };
  return { records: sheet.getRange(2, 1, sheet.getLastRow() - 1, WASTE_DISPOSAL_HEADERS.length).getDisplayValues().map(wasteDisposalRecord_).filter(Boolean) };
}

function wasteDisposalRow_(record) {
  return [record.recordId, String(record.revision), record.referenceNumber, record.submittedAt,
    safeSheetText_(record.company), record.status, JSON.stringify(record)];
}

function normalizeWasteDisposal_(source) {
  if (!source || typeof source !== "object" || Array.isArray(source)) throw new Error("Enter a valid disposal form.");
  const record = {};
  WASTE_DISPOSAL_FIELDS.forEach((field) => {
    record[field] = String(source[field] ?? "").trim();
    const limit = field === "plates" ? 500 : field === "email" ? 254 : field.endsWith("Phone") ? 100 : 200;
    if (!record[field] || record[field].length > limit) throw new Error(`Complete the ${field} field within its length limit.`);
  });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) throw new Error("Enter a valid contact email.");
  validScrapTraderDate_(record.disposalDate, "Disposal date", true);
  if (!/^[1-9]\d{0,3}$/.test(record.carrierCount)) throw new Error("Enter a valid number of carriers.");
  ["hazardous", "nonHazardous"].forEach((key) => {
    if (!Array.isArray(source[key]) || source[key].length > 50) throw new Error("Each material table must contain at most 50 items.");
    record[key] = source[key].map((item) => {
      const description = String(item?.description ?? "").trim();
      const quantity = String(item?.quantity ?? "").trim();
      if (!description || description.length > 200 || !quantity || quantity.length > 100) throw new Error("Complete the description and quantity of each material.");
      return { description, quantity };
    });
  });
  if (!record.hazardous.length && !record.nonHazardous.length) throw new Error("Enter at least one material.");
  if (source.declarationAccepted !== true) throw new Error("Accept the declaration before submitting.");
  record.declarationAccepted = true;
  return record;
}

function submitWasteDisposal_(request) {
  const record = normalizeWasteDisposal_(request.record);
  const emailKey = Utilities.base64Encode(Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256, record.email.toLowerCase(), Utilities.Charset.UTF_8
  )).replace(/[^A-Za-z0-9]/g, "").slice(0, 32);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another disposal form is being submitted. Please retry.");
  try {
    if (!wasteDisposalCompanies_().includes(record.company)) throw new Error("Select an enterprise from the current examination records.");
    const cache = CacheService.getScriptCache();
    const rateKey = `waste-disposal:${emailKey}`;
    const count = Number(cache.get(rateKey) || 0);
    if (count >= 5) throw new Error("The disposal form submission limit was reached for this email. Please try again later.");
    const sheet = getWasteDisposalSheet_();
    const year = Utilities.formatDate(new Date(), "Asia/Manila", "yyyy");
    const propertyKey = `WASTE_DISPOSAL_SEQUENCE_${year}`;
    const properties = PropertiesService.getScriptProperties();
    let highest = Number(properties.getProperty(propertyKey) || 0);
    if (!Number.isSafeInteger(highest) || highest < 0) throw new Error("The disposal reference sequence is invalid.");
    if (sheet.getLastRow() > 1) {
      const pattern = new RegExp(`^SWDF-(\\d+)-${year.slice(-2)}$`);
      sheet.getRange(2, 3, sheet.getLastRow() - 1, 1).getDisplayValues().forEach(([value]) => {
        const match = pattern.exec(value);
        if (match) highest = Math.max(highest, Number(match[1]));
      });
    }
    if (highest >= 999999) throw new Error("The yearly disposal reference sequence is exhausted.");
    properties.setProperty(propertyKey, String(highest + 1));
    Object.assign(record, {
      recordId: Utilities.getUuid(), revision: 1,
      referenceNumber: `SWDF-${String(highest + 1).padStart(4, "0")}-${year.slice(-2)}`,
      submittedAt: new Date().toISOString(), status: WASTE_DISPOSAL_STATUSES[0],
      approvedHazardous: false, approvedNonHazardous: false,
      endorsementOfficial: "", endorsementDate: "", denialReason: "", examinationFindings: "", examiner: ""
    });
    sheet.getRange(Math.max(sheet.getLastRow() + 1, 2), 1, 1, WASTE_DISPOSAL_HEADERS.length).setValues([wasteDisposalRow_(record)]);
    SpreadsheetApp.flush();
    cache.put(rateKey, String(count + 1), 21600);
    return { recordId: record.recordId, referenceNumber: record.referenceNumber };
  } finally {
    lock.releaseLock();
  }
}

function saveWasteDisposalReview_(request, user) {
  const id = String(request.recordId || "");
  const revision = Number(request.expectedRevision);
  if (!id || !Number.isInteger(revision)) throw new Error("Refresh the disposal record before saving.");
  const review = request.review;
  if (!review || typeof review !== "object" || Array.isArray(review)) throw new Error("Enter a valid disposal review.");
  const status = String(review.status || "");
  if (!WASTE_DISPOSAL_STATUSES.includes(status)) throw new Error("Select a valid endorsement status.");
  const fields = {};
  ["approvedHazardous", "approvedNonHazardous"].forEach((field) => {
    if (typeof review[field] !== "boolean") throw new Error("Select valid material approval categories.");
    fields[field] = review[field];
  });
  ["endorsementOfficial", "endorsementDate", "denialReason", "examinationFindings", "examiner"].forEach((field) => {
    fields[field] = String(review[field] || "").trim();
    if (fields[field].length > (field === "examinationFindings" || field === "denialReason" ? 2000 : 200)) throw new Error("A review field is too long.");
  });
  if (status !== WASTE_DISPOSAL_STATUSES[0] && (!fields.endorsementOfficial || !fields.endorsementDate)) throw new Error("Enter the externally signing official and endorsement date.");
  if (status === WASTE_DISPOSAL_STATUSES[2] && !fields.denialReason) throw new Error("Enter the reason for denial.");
  if (status === WASTE_DISPOSAL_STATUSES[0] && (fields.endorsementOfficial || fields.endorsementDate || fields.denialReason)) throw new Error("Clear endorsement details while the decision is pending.");
  if (status !== WASTE_DISPOSAL_STATUSES[2] && fields.denialReason) throw new Error("A denial reason is only applicable to a denied form.");
  if (status === WASTE_DISPOSAL_STATUSES[1] && !fields.approvedHazardous && !fields.approvedNonHazardous) throw new Error("Select at least one approved material category.");
  if (status !== WASTE_DISPOSAL_STATUSES[1] && (fields.approvedHazardous || fields.approvedNonHazardous)) throw new Error("Material categories can only be marked approved when the disposal is approved.");
  validScrapTraderDate_(fields.endorsementDate, "Endorsement date", false);
  if (Boolean(fields.examinationFindings) !== Boolean(fields.examiner)) throw new Error("Enter both the examiner and examination findings.");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another disposal record is being updated. Please retry.");
  try {
    const sheet = getWasteDisposalSheet_();
    const found = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).createTextFinder(id).matchEntireCell(true).findNext() : null;
    if (!found) throw new Error("The disposal record no longer exists. Refresh and retry.");
    const row = found.getRow();
    const record = wasteDisposalRecord_(sheet.getRange(row, 1, 1, WASTE_DISPOSAL_HEADERS.length).getDisplayValues()[0]);
    if (record.revision !== revision) throw new Error("This disposal record changed in another session. Refresh before saving.");
    if ((fields.approvedHazardous && !record.hazardous.length) || (fields.approvedNonHazardous && !record.nonHazardous.length)) throw new Error("Only declared material categories can be approved.");
    Object.assign(record, fields, { status, revision: revision + 1, reviewedBy: user.name, reviewedAt: new Date().toISOString() });
    sheet.getRange(row, 1, 1, WASTE_DISPOSAL_HEADERS.length).setValues([wasteDisposalRow_(record)]);
    SpreadsheetApp.flush();
    return record;
  } finally {
    lock.releaseLock();
  }
}

function validStatMonth_(month) {
  return /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month);
}

function normalizeMonthlyStatReport_(source) {
  if (!source || typeof source !== "object" || !validStatMonth_(String(source.month || "")) ||
      !Array.isArray(source.categories) || source.categories.length !== MONTHLY_STAT_CATEGORIES.length) {
    throw new Error("Choose a valid month and provide all five report categories.");
  }
  let hasValue = false;
  const categories = MONTHLY_STAT_CATEGORIES.map((category) => {
    const matches = source.categories.filter((entry) => entry && entry.category === category);
    if (matches.length !== 1) throw new Error(`The ${category} category is missing or duplicated.`);
    const entry = matches[0];
    function numeric(value, whole, label) {
      if (typeof value !== "string") throw new Error(`${category}: ${label} must be a number or blank.`);
      const text = value.trim();
      if (text && !(whole ? /^\d{1,15}$/ : /^\d{1,15}(\.\d{1,6})?$/).test(text)) {
        throw new Error(`${category}: ${label} must be non-negative with at most 15 whole digits${whole ? "" : " and 6 decimal places"}.`);
      }
      if (text) hasValue = true;
      return text;
    }
    const transactions = numeric(entry.transactions, true, category === "Trucks" ? "truck count" : "transactions");
    const usd = numeric(entry.usd, false, "USD value");
    const php = numeric(entry.php, false, "PHP value");
    if (!Array.isArray(entry.quantities) || entry.quantities.length > 50) {
      throw new Error(`${category}: provide no more than 50 quantity units.`);
    }
    const units = new Set();
    const quantities = entry.quantities.map((quantity) => {
      if (!quantity || typeof quantity.unit !== "string") throw new Error(`${category}: each quantity needs a unit.`);
      const unit = quantity.unit.trim();
      if (!unit || unit.length > 100 || /[\u0000-\u001f]/.test(unit) || units.has(unit.toUpperCase())) {
        throw new Error(`${category}: quantity units must be unique, nonempty, and at most 100 characters.`);
      }
      units.add(unit.toUpperCase());
      const amount = numeric(quantity.amount, false, `quantity for ${unit}`);
      if (!amount) throw new Error(`${category}: enter a quantity for ${unit}.`);
      return { unit, amount };
    });
    if (category === "Trucks" && (usd || php || quantities.length)) {
      throw new Error("Trucks accepts a count only.");
    }
    return { category, transactions, usd, php, quantities };
  });
  if (!hasValue) throw new Error("Enter at least one count, value, or quantity before saving.");
  return { month: source.month, categories };
}

function monthlyStatSheet_() {
  return ensureTab_(SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId),
    PORTAL_TABS.monthlyStatistics, MONTHLY_STAT_HEADERS);
}

function monthlyStatRow_(sheet, month) {
  if (sheet.getLastRow() < 2) return null;
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, MONTHLY_STAT_HEADERS.length).getDisplayValues();
  const matches = rows.map((row, index) => ({ row, number: index + 2 })).filter((item) => item.row[0] === month);
  if (matches.length > 1) throw new Error(`Multiple monthly reports exist for ${month}. Ask an administrator to resolve the duplicate sheet rows.`);
  return matches[0] || null;
}

function readMonthlyStatRow_(item, month) {
  if (!item) return { report: null, revision: "", updatedAt: "", updatedBy: "" };
  if (!item.row[2]) throw new Error(`The saved report for ${month} has no revision. Ask an administrator to check the sheet.`);
  let parsed;
  try {
    parsed = JSON.parse(item.row[1]);
  } catch (error) {
    throw new Error(`The saved report for ${month} contains invalid data. Ask an administrator to check the sheet.`);
  }
  const report = normalizeMonthlyStatReport_(parsed);
  if (report.month !== month) throw new Error(`The saved report for ${month} has a mismatched month.`);
  return { report, revision: item.row[2], updatedAt: item.row[3], updatedBy: item.row[4] };
}

function getMonthlyStatReport_(request) {
  const month = String(request.month || "");
  if (!validStatMonth_(month)) throw new Error("Choose a valid report month.");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another monthly report is being updated. Please retry.");
  try {
    return readMonthlyStatRow_(monthlyStatRow_(monthlyStatSheet_(), month), month);
  } finally {
    lock.releaseLock();
  }
}

function getMonthlyStatReports_(request) {
  const year = String(request.year || "");
  if (!/^[1-9]\d{3}$/.test(year)) throw new Error("Choose a valid report year.");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Monthly reports are being updated. Please retry.");
  try {
    const sheet = monthlyStatSheet_();
    if (sheet.getLastRow() < 2) return { reports: [] };
    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, MONTHLY_STAT_HEADERS.length).getDisplayValues();
    const months = rows.map((row) => row[0]).filter((month) =>
      month.slice(0, 4) === year && validStatMonth_(month)
    );
    const uniqueMonths = [...new Set(months)];
    return {
      reports: uniqueMonths.map((month) => {
        const item = monthlyStatRow_(sheet, month);
        const saved = readMonthlyStatRow_(item, month);
        return {
          report: saved.report,
          revision: saved.revision,
          updatedAt: saved.updatedAt,
          updatedBy: saved.updatedBy
        };
      })
    };
  } finally {
    lock.releaseLock();
  }
}

function saveMonthlyStatReport_(request, user) {
  const report = normalizeMonthlyStatReport_(request.report);
  if (typeof request.revision !== "string") throw new Error("Reload the monthly report before saving.");
  const json = JSON.stringify(report);
  if (json.length > 45000) throw new Error("The monthly report is too large to save.");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another monthly report is being updated. Please retry.");
  try {
    const sheet = monthlyStatSheet_();
    const item = monthlyStatRow_(sheet, report.month);
    const existing = readMonthlyStatRow_(item, report.month);
    if (existing.revision !== request.revision) {
      throw new Error("This month was changed by another user. Your edits have not been saved; reload the report before trying again.");
    }
    const revision = Utilities.getUuid();
    const updatedAt = new Date().toISOString();
    const updatedBy = String(user.name || user.username || "").trim();
    const row = item ? item.number : Math.max(sheet.getLastRow() + 1, 2);
    sheet.getRange(row, 1, 1, MONTHLY_STAT_HEADERS.length).setNumberFormat("@").setValues([[
      report.month, json, revision, updatedAt, safeSheetText_(updatedBy)
    ]]);
    SpreadsheetApp.flush();
    return { report, revision, updatedAt, updatedBy };
  } finally {
    lock.releaseLock();
  }
}

function getExaminerScheduleSheet_() {
  return ensureTab_(
    SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId),
    PORTAL_TABS.examinerSchedules,
    EXAMINER_SCHEDULE_HEADERS
  );
}

function readExaminerSchedules_() {
  const sheet = getExaminerScheduleSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { records: [] };
  const records = sheet.getRange(2, 1, lastRow - 1, EXAMINER_SCHEDULE_HEADERS.length)
    .getDisplayValues().map((row) => {
      if (!row[0]) return null;
      return {
        recordId: row[0],
        createdAt: row[1],
        employeeName: row[2],
        shiftDate: row[3],
        shiftSchedule: row[4],
        dutyStatus: row[5],
        assignedAreas: row[6] ? row[6].split(", ").filter(Boolean) : []
      };
    }).filter(Boolean);
  return { records };
}

function getPublicExaminerSchedule_(request) {
  const shiftDate = String(request.shiftDate || "").trim();
  const date = new Date(`${shiftDate}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(shiftDate) ||
      Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== shiftDate) {
    throw new Error("Choose a valid date to view the examiner schedule.");
  }
  const records = readExaminerSchedules_().records
    .filter((record) => record.shiftDate === shiftDate &&
      ["Scheduled", "Reliever"].includes(record.dutyStatus))
    .map(({ employeeName, shiftDate: date, shiftSchedule, dutyStatus, assignedAreas }) => ({
      employeeName,
      shiftDate: date,
      shiftSchedule,
      dutyStatus,
      assignedAreas
    }));
  return { shiftDate, records };
}

function normalizeExaminerSchedule_(source) {
  const areas = Array.isArray(source.assignedAreas)
    ? source.assignedAreas.map((area) => String(area).trim())
    : [];
  const record = {
    employeeName: String(source.employeeName || "").trim(),
    shiftDate: String(source.shiftDate || "").trim(),
    shiftSchedule: String(source.shiftSchedule || "").trim(),
    dutyStatus: String(source.dutyStatus || "").trim(),
    assignedAreas: [...new Set(areas)]
  };
  const date = new Date(`${record.shiftDate}T00:00:00.000Z`);
  if (!EXAMINER_SCHEDULE_EMPLOYEES.includes(record.employeeName) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(record.shiftDate) ||
      Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== record.shiftDate ||
      !EXAMINER_SCHEDULE_SHIFTS.includes(record.shiftSchedule) ||
      !EXAMINER_SCHEDULE_STATUSES.includes(record.dutyStatus) ||
      !record.assignedAreas.length ||
      record.assignedAreas.some((area) => !EXAMINER_SCHEDULE_AREAS.includes(area))) {
    throw new Error("Complete the employee, shift date, shift, duty status, and at least one valid assigned area.");
  }
  return record;
}

function saveExaminerSchedule_(request) {
  const record = normalizeExaminerSchedule_(request.record || {});
  const sheet = getExaminerScheduleSheet_();
  const recordId = String(request.recordId || "");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another examiner schedule is being updated. Please retry.");
  try {
    const row = recordId ? findScheduleRow_(sheet, recordId) : Math.max(sheet.getLastRow() + 1, 2);
    record.recordId = recordId || Utilities.getUuid();
    record.createdAt = recordId
      ? String(sheet.getRange(row, 2).getDisplayValue() || "")
      : new Date().toISOString();
    const values = [
      record.recordId,
      safeSheetText_(record.createdAt),
      safeSheetText_(record.employeeName),
      safeSheetText_(record.shiftDate),
      safeSheetText_(record.shiftSchedule),
      safeSheetText_(record.dutyStatus),
      safeSheetText_(record.assignedAreas.join(", "))
    ];
    sheet.getRange(row, 1, 1, values.length).setValues([values]);
  } finally {
    lock.releaseLock();
  }
  return record;
}

function findScheduleRow_(sheet, recordId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2 || !recordId) throw new Error("The examiner schedule assignment no longer exists.");
  const found = sheet.getRange(2, 1, lastRow - 1, 1)
    .createTextFinder(recordId).matchEntireCell(true).findNext();
  if (!found) throw new Error("The examiner schedule assignment no longer exists. Refresh and retry.");
  return found.getRow();
}

function deleteExaminerSchedule_(request) {
  const sheet = getExaminerScheduleSheet_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another examiner schedule is being updated. Please retry.");
  try {
    sheet.deleteRow(findScheduleRow_(sheet, String(request.recordId || "")));
  } finally {
    lock.releaseLock();
  }
  return { deleted: true };
}

function normalizeClientFaq_(source) {
  if (!source || typeof source !== "object" || Array.isArray(source)) throw new Error("Enter a valid question and answer.");
  const record = {};
  ["category", "questionEn", "answerEn", "questionFil", "answerFil"].forEach((key) => {
    if (typeof source[key] !== "string") throw new Error("Enter valid FAQ text.");
    record[key] = source[key].trim();
  });
  if (!CLIENT_FAQ_CATEGORIES.includes(record.category)) throw new Error("Choose a valid FAQ category.");
  if ((!record.questionEn !== !record.answerEn) || (!record.questionFil !== !record.answerFil) ||
      (!record.questionEn && !record.questionFil)) {
    throw new Error("Enter a complete question and answer in at least one language.");
  }
  if (record.questionEn.length > 500 || record.questionFil.length > 500 ||
      record.answerEn.length > 4000 || record.answerFil.length > 4000) {
    throw new Error("The FAQ question or answer is too long.");
  }
  return record;
}

function clientFaqSheet_(create) {
  const spreadsheet = SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId);
  if (create) return ensureTab_(spreadsheet, PORTAL_TABS.clientFaqs, CLIENT_FAQ_HEADERS);
  const sheet = spreadsheet.getSheetByName(PORTAL_TABS.clientFaqs);
  if (!sheet) throw new Error("Client FAQ storage is not configured. Ask an administrator to run setupPortal.");
  const headers = sheet.getRange(1, 1, 1, CLIENT_FAQ_HEADERS.length).getDisplayValues()[0];
  if (CLIENT_FAQ_HEADERS.some((header, index) => headers[index] !== header)) {
    throw new Error("The Client FAQ tab has an unexpected header row. Contact the administrator.");
  }
  return sheet;
}

function readClientFaqRows_(sheet) {
  if (sheet.getLastRow() < 2) return [];
  const seen = new Set();
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, CLIENT_FAQ_HEADERS.length).getDisplayValues()
    .map((row, index) => {
      if (!row.some(Boolean)) return null;
      if (!row[0] || !row[2] || seen.has(row[0])) throw new Error("Client FAQ records have missing or duplicate IDs or revisions. Contact the administrator.");
      seen.add(row[0]);
      let data;
      try {
        data = JSON.parse(row[1]);
      } catch (error) {
        throw new Error("A Client FAQ record contains invalid data. Contact the administrator.");
      }
      return { row: index + 2, record: { ...normalizeClientFaq_(data), recordId: row[0], revision: row[2] } };
    }).filter(Boolean);
}

function getPublicFaqs_() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Client FAQs are being updated. Please retry.");
  try {
    return { version: 1, records: readClientFaqRows_(clientFaqSheet_(false)).map((item) => item.record) };
  } finally {
    lock.releaseLock();
  }
}

function saveClientFaq_(request, user) {
  const record = normalizeClientFaq_(request.record);
  const recordId = String(request.recordId || "");
  if (typeof request.revision !== "string" || (!recordId && request.revision)) throw new Error("Reload the FAQ before saving.");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Client FAQs are being updated. Please retry.");
  try {
    const sheet = clientFaqSheet_(true);
    const rows = readClientFaqRows_(sheet);
    const existing = recordId ? rows.find((item) => item.record.recordId === recordId) : null;
    if (recordId && (!existing || existing.record.revision !== request.revision)) {
      throw new Error("This FAQ was changed or deleted by another user. Reload before saving.");
    }
    const id = recordId || Utilities.getUuid();
    const revision = Utilities.getUuid();
    const row = existing ? existing.row : Math.max(sheet.getLastRow() + 1, 2);
    sheet.getRange(row, 1, 1, CLIENT_FAQ_HEADERS.length).setNumberFormat("@").setValues([[
      id, JSON.stringify(record), revision, new Date().toISOString(),
      safeSheetText_(String(user.name || user.username || "").trim())
    ]]);
    SpreadsheetApp.flush();
    return { version: 1, record: { ...record, recordId: id, revision } };
  } finally {
    lock.releaseLock();
  }
}

function deleteClientFaq_(request) {
  const recordId = String(request.recordId || "");
  if (!recordId || typeof request.revision !== "string" || !request.revision) throw new Error("Reload the FAQ before deleting.");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Client FAQs are being updated. Please retry.");
  try {
    const sheet = clientFaqSheet_(false);
    const existing = readClientFaqRows_(sheet).find((item) => item.record.recordId === recordId);
    if (!existing || existing.record.revision !== request.revision) {
      throw new Error("This FAQ was changed or deleted by another user. Reload before deleting.");
    }
    sheet.deleteRow(existing.row);
    SpreadsheetApp.flush();
    return { version: 1, deleted: true };
  } finally {
    lock.releaseLock();
  }
}

function getManualPermitSheet_() {
  const spreadsheet = SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId);
  const headers = MANUAL_PERMIT_HEADERS.slice(0, 23);
  const reviewedByIndex = headers.indexOf("Reviewed By");
  const sheet = ensureTab_(spreadsheet, PORTAL_TABS.manualPermits, headers, {
    [reviewedByIndex]: ["Encoder"]
  });
  const lastColumn = MANUAL_PERMIT_HEADERS.length;
  if (sheet.getMaxColumns() < lastColumn) sheet.insertColumnsAfter(sheet.getMaxColumns(), lastColumn - sheet.getMaxColumns());
  for (let column = 24; column <= lastColumn; column++) {
    const header = sheet.getRange(1, column).getDisplayValue();
    const expected = MANUAL_PERMIT_HEADERS[column - 1];
    if (!header && sheet.getLastColumn() < column) {
      sheet.getRange(1, column).setValue(expected);
    } else if ((expected === "Purpose" && header === "Transfer Purpose") ||
               (expected === "Other Purpose" && header === "Other Transfer Purpose") ||
               (expected === "Authorized Official Name and Signature" && header === "Authorised Official Name and Signature")) {
      sheet.getRange(1, column).setValue(expected);
    } else if (header !== expected) {
      throw new Error('A "Manual Permit Monitoring" supplemental column is not empty or has an unexpected header.');
    }
  }
  return sheet;
}

function getManualPermitAttachmentFolder_() {
  const folderId = PropertiesService.getScriptProperties().getProperty("MANUAL_PERMIT_ATTACHMENT_FOLDER_ID");
  if (!folderId) throw new Error("Manual permit photo storage is not configured. Contact the administrator.");
  return DriveApp.getFolderById(folderId);
}

function validateManualPermitPhotos_(photos, permitType) {
  if (!Array.isArray(photos) || photos.length < 1 || photos.length > 5) {
    throw new Error("Select between 1 and 5 application photos.");
  }
  let total = 0;
  return photos.map((photo) => {
    if (!photo || !MANUAL_PERMIT_ATTACHMENT_TYPES.includes(photo.documentType) ||
        (photo.documentType === "Previous Approved Transfer Notification" && permitType !== "Transfer Notification")) {
      throw new Error("Choose a valid document type for every attachment.");
    }
    if (!photo || !["image/jpeg", "image/png"].includes(photo.type) ||
        typeof photo.data !== "string" || photo.data.length > 2796204 ||
        !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(photo.data)) {
      throw new Error("Application photos must be valid JPEG or PNG files.");
    }
    const bytes = Utilities.base64Decode(photo.data);
    total += bytes.length;
    if (!bytes.length || total > 2 * 1024 * 1024) throw new Error("Application photos must be 2 MB or less combined.");
    const prefix = bytes.slice(0, 8).map((value) => value & 255);
    const jpeg = prefix[0] === 255 && prefix[1] === 216 && prefix[2] === 255;
    const png = [137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => prefix[index] === value);
    if ((photo.type === "image/jpeg" && !jpeg) || (photo.type === "image/png" && !png)) {
      throw new Error("Application photos must be valid JPEG or PNG files.");
    }
    return { type: photo.type, bytes, documentType: photo.documentType };
  });
}

function readManualPermitRecords_() {
  const sheet = getManualPermitSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { records: [] };
  const rows = sheet.getRange(2, 1, lastRow - 1, MANUAL_PERMIT_HEADERS.length).getDisplayValues();
  const records = rows.map((row) => {
    if (!row[0]) return null;
    return manualPermitRecordFromRow_(row);
  }).filter(Boolean);
  return { records };
}

function manualPermitRecordFromRow_(row) {
  const record = { recordId: row[0] };
  MANUAL_PERMIT_RECORD_FIELDS.forEach((field, index) => {
    record[field] = row[index + 1] || "";
  });
  return record;
}

function validateManualPermitPurpose_(record) {
  const purposes = MANUAL_PERMIT_PURPOSES[record.permitType];
  if (!purposes) {
    record.purpose = "";
    record.purposeOther = "";
    return;
  }
  if (!purposes.includes(record.purpose) ||
      (record.purpose === "Other" && !record.purposeOther)) {
    throw new Error("Choose a purpose and specify it if you select Other.");
  }
  if (record.purpose !== "Other") record.purposeOther = "";
}

function validateManualPermitBringDetails_(record) {
  const purposes = MANUAL_PERMIT_BRING_PURPOSES[record.permitType];
  const fields = ["partyAddress", "containerTruckCount", "bringClassification", "bringPurposes", "bringPurposeOther", "ttcbwPboNumber", "ttncbwPboNumber"];
  if (!purposes) {
    fields.forEach((field) => { record[field] = ""; });
    return;
  }
  const parse = (value, allowed, label) => {
    const selected = value ? value.split(";").map((item) => item.trim()) : [];
    if (selected.some((item) => !allowed.includes(item)) || new Set(selected).size !== selected.length) {
      throw new Error(`Choose valid ${label} for this permit type.`);
    }
    return selected;
  };
  const classifications = parse(record.bringClassification, MANUAL_PERMIT_BRING_CLASSIFICATIONS, "classifications");
  const selectedPurposes = parse(record.bringPurposes, purposes, "purposes");
  if (record.permitType === "PBO" && selectedPurposes.includes("Others") && !record.bringPurposeOther) {
    throw new Error("Specify the other PBO purpose.");
  }
  record.bringClassification = classifications.join("; ");
  record.bringPurposes = selectedPurposes.join("; ");
  if (!selectedPurposes.includes("Others")) record.bringPurposeOther = "";
  if (!selectedPurposes.includes("Return from TTCBW under PBO number")) record.ttcbwPboNumber = "";
  if (!selectedPurposes.includes("Return from TTNCBW under PBO number")) record.ttncbwPboNumber = "";
}

function manualPermitValidUntil_(startDate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return "";
  const date = new Date(`${startDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== startDate) return "";
  date.setUTCDate(date.getUTCDate() + 29);
  return date.getUTCFullYear() <= 9999 ? date.toISOString().slice(0, 10) : "";
}

function validateManualPermitItemValues_(record) {
  const fields = ["commodityDescription", "quantity", "unitOfMeasure", "itemDollarValues", "itemPesoValues"];
  const values = Object.fromEntries(fields.map((name) =>
    [name, String(record[name] || "").split(";").map((value) => value.trim())]));
  const count = values.commodityDescription[0] ? values.commodityDescription.length : 0;
  if (!count || fields.some((name) => values[name].length !== count || values[name].some((value) => !value))) {
    throw new Error("Complete the description, quantity, unit of measure, USD value, and PHP value for every commodity.");
  }
}

function validateManualPermitTransferFields_(record) {
  if (record.permitType !== "Transfer Notification") {
    record.transferType = "";
    record.transferAttachmentTypes = "";
    return;
  }
  if (!MANUAL_PERMIT_TRANSFER_TYPES.includes(record.transferType)) {
    throw new Error("Choose Single or Multiple for the transfer type.");
  }
  const attachmentTypes = String(record.transferAttachmentTypes || "").split(";").map((value) => value.trim()).filter(Boolean);
  if (attachmentTypes.some((type) => !MANUAL_PERMIT_ATTACHMENT_TYPES.includes(type)) ||
      new Set(attachmentTypes).size !== attachmentTypes.length) {
    throw new Error("Choose valid attachment types for the Transfer Notification.");
  }
  record.transferAttachmentTypes = attachmentTypes.join("; ");
}

function normalizeManualPermitRecord_(source) {
  const record = {};
  MANUAL_PERMIT_RECORD_FIELDS.forEach((field) => {
    record[field] = String(source[field] || "").trim();
  });
  if (!MANUAL_PERMIT_TYPES.includes(record.permitType) ||
      !MANUAL_PERMIT_SCOPES.includes(record.scope) ||
      !MANUAL_PERMIT_SCOPES_BY_TYPE[record.permitType].includes(record.scope) ||
      !MANUAL_PERMIT_STATUSES.includes(record.status)) {
    throw new Error("Choose a valid permit type, applicant type, and permit status.");
  }
  validateManualPermitPurpose_(record);
  validateManualPermitBringDetails_(record);
  validateManualPermitItemValues_(record);
  validateManualPermitTransferFields_(record);
  const usesRecommendation = ["PBI", "PBO", "Transfer Notification"].includes(record.permitType);
  if (!usesRecommendation) {
    record.recommendedDate = "";
    record.recommendedBy = "";
  }
  if ([record.recommendedDate, record.approvedDate].some((date) => date && !manualPermitValidUntil_(date))) {
    throw new Error("Enter valid recommendation and approval dates.");
  }
  const active = ["Issued", "Completed", "Approved"].includes(record.status);
  const startDate = usesRecommendation ? record.recommendedDate : record.approvedDate;
  if (record.status === "Recommended" && (!usesRecommendation || !record.recommendedDate || !record.recommendedBy)) {
    throw new Error("Enter the reviewer, recommended by, and date recommended before recommending the application.");
  }
  if (active && !startDate) {
    throw new Error(`Enter the ${usesRecommendation ? "date recommended" : "date approved"} to calculate the 30-day validity.`);
  }
  record.validUntil = active ? manualPermitValidUntil_(startDate) : "";
  if (!record.clientName || record.clientName.length > 200 ||
      record.clientEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.clientEmail) ||
      !record.applicationDate || !record.enterprise || !record.commodityDescription ||
      !record.supplierOrConsignee || !record.documentReferenceNumber ||
      !record.quantity || !record.unitOfMeasure) {
    throw new Error("Complete the required applicant and permit application details.");
  }
  if (record.status !== "Pending Staff Review" && !record.encoder) {
    throw new Error("Enter the reviewer before changing the request from pending.");
  }
  if (MANUAL_PERMIT_RECORD_FIELDS.some((field) => record[field].length > 5000)) {
    throw new Error("A manual permit field exceeds the maximum length.");
  }
  return record;
}

function submitManualPermitRequest_(request) {
  const source = request.record || {};
  const record = {};
  MANUAL_PERMIT_RECORD_FIELDS.forEach((field) => {
    record[field] = String(source[field] || "").trim();
  });
  record.status = "Pending Staff Review";
  record.submittedAt = new Date().toISOString();
  record.controlNumber = "";
  record.encoder = "";
  record.recommendedBy = "";
  record.approver = "";
  record.remarks = "";
  record.timeIn = "";
  record.timeOut = "";
  record.recommendedDate = "";
  record.approvedDate = "";
  record.validUntil = "";
  record.attachmentIds = "";
  record.attachmentTypes = "";
  if (!MANUAL_PERMIT_TYPES.includes(record.permitType) ||
      !MANUAL_PERMIT_SCOPES.includes(record.scope) ||
      !MANUAL_PERMIT_SCOPES_BY_TYPE[record.permitType].includes(record.scope) ||
      !record.clientName || record.clientName.length > 200 ||
      record.clientEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.clientEmail) ||
      !record.applicationDate || !record.enterprise || !record.commodityDescription ||
      !record.supplierOrConsignee || !record.documentReferenceNumber ||
      !record.quantity || !record.unitOfMeasure ||
      MANUAL_PERMIT_RECORD_FIELDS.some((field) => record[field].length > 5000)) {
    throw new Error("Complete the required client and permit application details.");
  }
  validateManualPermitPurpose_(record);
  validateManualPermitBringDetails_(record);
  validateManualPermitItemValues_(record);
  validateManualPermitTransferFields_(record);

  const cache = CacheService.getScriptCache();
  const emailKey = Utilities.base64Encode(Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    record.clientEmail.toLowerCase(),
    Utilities.Charset.UTF_8
  )).replace(/[^a-zA-Z0-9]/g, "").slice(0, 32);
  const rateKey = `manual-permit-request:${emailKey}`;
  const requestCount = Number(cache.get(rateKey) || 0);
  if (requestCount >= 5) throw new Error("The permit application limit was reached. Please try again later.");
  const photos = validateManualPermitPhotos_(request.photos, record.permitType);
  const folder = getManualPermitAttachmentFolder_();

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another permit application is being submitted. Please try again.");
  try {
    record.recordId = Utilities.getUuid();
    const sheet = getManualPermitSheet_();
    const files = [];
    try {
      photos.forEach((photo, index) => {
        const extension = photo.type === "image/png" ? "png" : "jpg";
        const blob = Utilities.newBlob(photo.bytes, photo.type, `${record.recordId}-${index + 1}.${extension}`);
        files.push(folder.createFile(blob));
      });
      record.attachmentIds = files.map((file) => file.getId()).join(";");
      record.attachmentTypes = photos.map((photo) => photo.documentType).join("; ");
      const row = [record.recordId, ...MANUAL_PERMIT_RECORD_FIELDS.map((field) => safeSheetText_(record[field]))];
      const newRow = Math.max(sheet.getLastRow() + 1, 2);
      sheet.getRange(newRow, MANUAL_PERMIT_HEADERS.indexOf("Date Recommended") + 1, 1, 3).setNumberFormat("@");
      sheet.getRange(newRow, 1, 1, row.length).setValues([row]);
    } catch (error) {
      const cleanupErrors = [];
      files.forEach((file) => {
        try {
          file.setTrashed(true);
        } catch (cleanupError) {
          cleanupErrors.push(file.getId());
        }
      });
      if (cleanupErrors.length) throw new Error(`${error.message} Photo cleanup failed for file IDs: ${cleanupErrors.join(", ")}.`);
      throw error;
    }
    cache.put(rateKey, String(requestCount + 1), 21600);
  } finally {
    lock.releaseLock();
  }
  return record;
}

function findManualPermitRow_(sheet, recordId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2 || !recordId) throw new Error("The manual permit record no longer exists.");
  const found = sheet.getRange(2, 1, lastRow - 1, 1)
    .createTextFinder(recordId).matchEntireCell(true).findNext();
  if (!found) throw new Error("The manual permit record no longer exists. Refresh and retry.");
  return found.getRow();
}

const MANUAL_PERMIT_CORRECTION_FIELDS = [
  "clientName", "clientPhone", "officialNameAndSignature", "permitType", "purpose", "purposeOther", "scope",
  "applicationDate", "enterprise", "commodityDescription", "supplierOrConsignee",
  "documentReferenceNumber", "quantity", "unitOfMeasure", "pesoValue", "dollarValue", "itemDollarValues", "itemPesoValues",
  "partyAddress", "containerTruckCount", "bringClassification", "bringPurposes", "bringPurposeOther",
  "ttcbwPboNumber", "ttncbwPboNumber", "transferType", "transferAttachmentTypes"
];
const MANUAL_PERMIT_EDIT_PREFIX = "MANUAL_PERMIT_EDIT_LINK_";

function manualPermitEditKey_(recordId) {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(recordId)) throw new Error("The correction link is invalid or expired.");
  return MANUAL_PERMIT_EDIT_PREFIX + recordId;
}

function manualPermitTokenHash_(token) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token, Utilities.Charset.UTF_8)
    .map((byte) => (byte & 255).toString(16).padStart(2, "0")).join("");
}

function verifyManualPermitEdit_(recordId, token) {
  if (!/^[a-f0-9]{64}$/.test(token)) throw new Error("The correction link is invalid or expired.");
  const saved = PropertiesService.getScriptProperties().getProperty(manualPermitEditKey_(recordId));
  if (!saved) throw new Error("The correction link is invalid or expired.");
  let link;
  try {
    link = JSON.parse(saved);
  } catch (error) {
    throw new Error("The correction link is invalid or expired. Contact EAD for a new link.");
  }
  const actual = manualPermitTokenHash_(token);
  const expected = String(link.hash || "");
  let difference = expected.length ^ actual.length;
  for (let index = 0; index < actual.length; index++) {
    difference |= actual.charCodeAt(index) ^ (expected.charCodeAt(index) || 0);
  }
  if (difference || !Number.isFinite(link.expiresAt) || link.expiresAt <= Date.now()) {
    throw new Error("The correction link is invalid or expired. Contact EAD for a new link.");
  }
}

function sendManualPermitCorrectionEmail_(record) {
  const properties = PropertiesService.getScriptProperties();
  const pageUrl = String(properties.getProperty("MANUAL_PERMIT_EDIT_PAGE_URL") || "").trim();
  if (!/^https:\/\/[A-Za-z0-9.-]+(?::\d{1,5})?\/(?:[A-Za-z0-9._~%/-]*\/)?manual-permit\.html$/.test(pageUrl)) {
    throw new Error("Configure the HTTPS MANUAL_PERMIT_EDIT_PAGE_URL script property.");
  }
  const allProperties = properties.getProperties();
  Object.keys(allProperties).filter((key) => key.startsWith(MANUAL_PERMIT_EDIT_PREFIX)).forEach((key) => {
    let link;
    try {
      link = JSON.parse(allProperties[key]);
    } catch (error) {
      throw new Error("A saved correction link is invalid. Contact the administrator.");
    }
    if (!Number.isFinite(link.expiresAt)) throw new Error("A saved correction link has an invalid expiry.");
    if (link.expiresAt <= Date.now()) properties.deleteProperty(key);
  });
  const token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "").toLowerCase();
  const key = manualPermitEditKey_(record.recordId);
  properties.setProperty(key, JSON.stringify({
    hash: manualPermitTokenHash_(token),
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000
  }));
  const link = `${pageUrl}#correction=${encodeURIComponent(record.recordId)}.${token}`;
  try {
    MailApp.sendEmail({
      to: record.clientEmail,
      subject: "EAD manual permit application: correction requested",
      body: `EAD returned your manual permit application for correction.\n\nTracking number: ${record.recordId}\n\nOpen this link to review and resubmit your application:\n${link}\n\nThis link expires in 7 days and can be used to submit one correction. Do not share it. Contact EAD if you need help.`
    });
  } catch (error) {
    properties.deleteProperty(key);
    throw error;
  }
}

function getManualPermitCorrection_(request) {
  const recordId = String(request.recordId || "");
  const token = String(request.editToken || "");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("The application is being updated. Please retry.");
  try {
    verifyManualPermitEdit_(recordId, token);
    const sheet = getManualPermitSheet_();
    const row = findManualPermitRow_(sheet, recordId);
    const record = manualPermitRecordFromRow_(sheet.getRange(row, 1, 1, MANUAL_PERMIT_HEADERS.length).getDisplayValues()[0]);
    if (record.status !== "Returned") throw new Error("This application is no longer available for correction.");
    const result = { recordId, clientEmail: record.clientEmail, attachmentTypes: record.attachmentTypes, permitTypeLocked: Boolean(record.controlNumber) };
    MANUAL_PERMIT_CORRECTION_FIELDS.forEach((field) => { result[field] = record[field]; });
    return result;
  } finally {
    lock.releaseLock();
  }
}

function submitManualPermitCorrection_(request) {
  const recordId = String(request.recordId || "");
  const token = String(request.editToken || "");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("The application is being updated. Please retry.");
  try {
    verifyManualPermitEdit_(recordId, token);
    const sheet = getManualPermitSheet_();
    const row = findManualPermitRow_(sheet, recordId);
    const previous = manualPermitRecordFromRow_(sheet.getRange(row, 1, 1, MANUAL_PERMIT_HEADERS.length).getDisplayValues()[0]);
    if (previous.status !== "Returned") throw new Error("This application is no longer available for correction.");
    const corrected = { ...previous, status: "Pending Staff Review" };
    MANUAL_PERMIT_CORRECTION_FIELDS.forEach((field) => {
      if (["pesoValue", "dollarValue", "itemDollarValues", "itemPesoValues"].includes(field) &&
          !Object.prototype.hasOwnProperty.call(request.record || {}, field)) return;
      corrected[field] = String((request.record || {})[field] || "").trim();
    });
    if (previous.controlNumber && corrected.permitType !== previous.permitType) {
      throw new Error("The permit type cannot be changed after a control number has been assigned.");
    }
    if (request.photos === undefined && corrected.permitType !== "Transfer Notification" &&
        previous.attachmentTypes.split(";").some((type) => type.trim() === "Previous Approved Transfer Notification")) {
      throw new Error("Replace the attachments when changing from Transfer Notification to this permit type.");
    }
    corrected.recommendedBy = "";
    corrected.approver = "";
    corrected.recommendedDate = "";
    corrected.approvedDate = "";
    corrected.validUntil = "";
    const record = normalizeManualPermitRecord_(corrected);
    record.recordId = recordId;
    if (request.photos !== undefined) {
      const photos = validateManualPermitPhotos_(request.photos, record.permitType);
      const folder = getManualPermitAttachmentFolder_();
      const files = [];
      try {
        photos.forEach((photo, index) => {
          const extension = photo.type === "image/png" ? "png" : "jpg";
          files.push(folder.createFile(Utilities.newBlob(photo.bytes, photo.type, `${recordId}-correction-${index + 1}.${extension}`)));
        });
      } catch (error) {
        const failed = [];
        files.forEach((file) => {
          try { file.setTrashed(true); } catch (cleanupError) { failed.push(file.getId()); }
        });
        if (failed.length) throw new Error(`${error.message} Photo cleanup failed for file IDs: ${failed.join(", ")}.`);
        throw error;
      }
      record.attachmentIds = files.map((file) => file.getId()).join(";");
      record.attachmentTypes = photos.map((photo) => photo.documentType).join("; ");
    }
    const values = [recordId, ...MANUAL_PERMIT_RECORD_FIELDS.map((field) => safeSheetText_(record[field]))];
    try {
      sheet.getRange(row, 1, 1, values.length).setValues([values]);
      SpreadsheetApp.flush();
    } catch (error) {
      throw new Error("The correction could not be confirmed. Contact EAD before retrying.");
    }
    let cleanupWarning = false;
    try {
      PropertiesService.getScriptProperties().deleteProperty(manualPermitEditKey_(recordId));
    } catch (error) {
      Logger.log(`Could not remove used manual permit correction link for ${recordId}: ${error.message}`);
      cleanupWarning = true;
    }
    return {
      recordId, status: record.status, cleanupWarning,
      partyAddress: record.partyAddress, containerTruckCount: record.containerTruckCount,
      bringClassification: record.bringClassification, bringPurposes: record.bringPurposes,
      bringPurposeOther: record.bringPurposeOther, ttcbwPboNumber: record.ttcbwPboNumber,
      ttncbwPboNumber: record.ttncbwPboNumber,
      itemDollarValues: record.itemDollarValues, itemPesoValues: record.itemPesoValues,
      transferType: record.transferType, transferAttachmentTypes: record.transferAttachmentTypes
    };
  } finally {
    lock.releaseLock();
  }
}

function manualPermitSequence_(permitType, year) {
  const yy = year.slice(-2);
  const code = {
    PBI: "PBI", PBO: "PBO", ENGP: "ENT", EXGP: "EXT", "Transfer Notification": "TN"
  }[permitType];
  if (!code) throw new Error("Cannot assign a control number for this permit type.");
  const pattern = code === "PBI" || code === "PBO"
    ? new RegExp(`^${code}-(\\d{4})-${yy}$`, "i")
    : code === "TN"
    ? new RegExp(`^${yy}-(\\d{4})-TN$`, "i")
    : new RegExp(`^B${yy}-(\\d{4})-${code}$`, "i");
  const key = `MANUAL_PERMIT_SEQUENCE_${year}_${code}`;
  return { code, yy, pattern, key };
}

function readManualPermitSequence_(properties, key) {
  const stored = properties.getProperty(key);
  if (stored !== null && !/^(?:0|[1-9]\d{0,3})$/.test(stored)) {
    throw new Error("The saved manual permit sequence is invalid. Contact the administrator.");
  }
  return stored === null ? 0 : Number(stored);
}

function rememberManualPermitControlNumber_(number) {
  const year = Utilities.formatDate(new Date(), "Asia/Manila", "yyyy");
  for (const type of MANUAL_PERMIT_TYPES) {
    const sequence = manualPermitSequence_(type, year);
    const match = sequence.pattern.exec(String(number || "").trim());
    if (!match) continue;
    const properties = PropertiesService.getScriptProperties();
    const highest = Math.max(readManualPermitSequence_(properties, sequence.key), Number(match[1]));
    properties.setProperty(sequence.key, String(highest));
    return;
  }
}

function nextManualPermitControlNumber_(sheet, permitType) {
  const year = Utilities.formatDate(new Date(), "Asia/Manila", "yyyy");
  const { code, yy, pattern, key } = manualPermitSequence_(permitType, year);
  const properties = PropertiesService.getScriptProperties();
  let highest = readManualPermitSequence_(properties, key);
  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    const column = MANUAL_PERMIT_HEADERS.indexOf("EAD Control Number") + 1;
    sheet.getRange(2, column, lastRow - 1, 1).getDisplayValues().forEach(([value]) => {
      const match = pattern.exec(String(value).trim());
      if (match) highest = Math.max(highest, Number(match[1]));
    });
  }
  if (highest >= 9999) throw new Error("The yearly control number series has reached 9999. Contact the administrator.");
  const next = highest + 1;
  properties.setProperty(key, String(next));
  const serial = String(next).padStart(4, "0");
  if (code === "PBI" || code === "PBO") return `${code}-${serial}-${yy}`;
  if (code === "TN") return `${yy}-${serial}-TN`;
  return `B${yy}-${serial}-${code}`;
}

function saveManualPermit_(request) {
  const source = request.record || {};
  const record = normalizeManualPermitRecord_(source);
  const field = record.status === "Recommended" ? "recommendedBy" : record.status === "Approved" ? "approver" : "";
  if (field) {
    const usesRecommendation = ["PBI", "PBO", "Transfer Notification"].includes(record.permitType);
    const positions = field === "recommendedBy"
      ? (usesRecommendation ? ["Document Examiner III"] : [])
      : usesRecommendation
        ? ["Division Manager A", "Enterprise Services Officer V"]
        : EXAMINATION_CLEARER_POSITIONS;
    if (!listManualPermitStaff_().some((staff) => staff.name === record[field] && positions.includes(staff.position))) {
      throw new Error(`Select an eligible ${field === "approver" ? "approver" : "recommender"} for this permit type.`);
    }
  }
  const recordId = String(request.recordId || "");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another permit record is being updated. Please retry.");
  try {
    const sheet = getManualPermitSheet_();
    const row = recordId ? findManualPermitRow_(sheet, recordId) : Math.max(sheet.getLastRow() + 1, 2);
    if (recordId) {
      const currentStatus = String(sheet.getRange(row, MANUAL_PERMIT_HEADERS.indexOf("Status") + 1).getDisplayValue() || "");
      if (typeof request.expectedStatus !== "string" || currentStatus !== request.expectedStatus) {
        throw new Error("The application status changed. Refresh the records before saving.");
      }
      const previous = manualPermitRecordFromRow_(sheet.getRange(row, 1, 1, MANUAL_PERMIT_HEADERS.length).getDisplayValues()[0]);
      ["itemDollarValues", "itemPesoValues"].forEach((name) => {
        if (!Object.prototype.hasOwnProperty.call(source, name)) record[name] = previous[name];
      });
      validateManualPermitItemValues_(record);
    }
    record.recordId = recordId || Utilities.getUuid();
    if (!record.submittedAt) {
      record.submittedAt = recordId
        ? String(sheet.getRange(row, 3).getDisplayValue() || "")
        : new Date().toISOString();
    }
    const controlColumn = MANUAL_PERMIT_HEADERS.indexOf("EAD Control Number") + 1;
    record.controlNumber = recordId ? String(sheet.getRange(row, controlColumn).getDisplayValue() || "") : "";
    const existingType = recordId ? String(sheet.getRange(row, MANUAL_PERMIT_HEADERS.indexOf("Permit Type") + 1).getDisplayValue() || "") : "";
    if (record.controlNumber && existingType !== record.permitType) {
      throw new Error("The permit type cannot be changed after a control number has been assigned.");
    }
    record.attachmentIds = recordId ? String(sheet.getRange(row, MANUAL_PERMIT_HEADERS.indexOf("Attachment File IDs") + 1).getDisplayValue() || "") : "";
    record.attachmentTypes = recordId ? String(sheet.getRange(row, MANUAL_PERMIT_HEADERS.indexOf("Attachment Types") + 1).getDisplayValue() || "") : "";
    record.timeIn = recordId ? String(sheet.getRange(row, MANUAL_PERMIT_HEADERS.indexOf("Time In") + 1).getDisplayValue() || "") : "";
    record.timeOut = recordId ? String(sheet.getRange(row, MANUAL_PERMIT_HEADERS.indexOf("Time Out") + 1).getDisplayValue() || "") : "";
    if (["Issued", "Completed", "Approved"].includes(record.status) && !record.controlNumber) {
      record.controlNumber = nextManualPermitControlNumber_(sheet, record.permitType);
    }
    const values = [record.recordId, ...MANUAL_PERMIT_RECORD_FIELDS.map((field) => safeSheetText_(record[field]))];
    sheet.getRange(row, MANUAL_PERMIT_HEADERS.indexOf("Date Recommended") + 1, 1, 3).setNumberFormat("@");
    sheet.getRange(row, 1, 1, values.length).setValues([values]);
    SpreadsheetApp.flush();
    try {
      PropertiesService.getScriptProperties().deleteProperty(manualPermitEditKey_(record.recordId));
      if (record.status === "Returned") {
        sendManualPermitCorrectionEmail_(record);
        record.correctionEmailStatus = "sent";
      }
    } catch (error) {
      Logger.log(`Manual permit correction notification failed for ${record.recordId}: ${error.message}`);
      record.correctionEmailStatus = "failed";
      record.correctionEmailError = error.message;
    }
  } finally {
    lock.releaseLock();
  }
  record.validityVersion = 1;
  record.controlNumberVersion = 1;
  return record;
}

function deleteManualPermit_(request) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another permit record is being updated. Please retry.");
  try {
    const sheet = getManualPermitSheet_();
    const row = findManualPermitRow_(sheet, String(request.recordId || ""));
    PropertiesService.getScriptProperties().deleteProperty(manualPermitEditKey_(String(request.recordId || "")));
    const controlColumn = MANUAL_PERMIT_HEADERS.indexOf("EAD Control Number") + 1;
    rememberManualPermitControlNumber_(sheet.getRange(row, controlColumn).getDisplayValue());
    sheet.deleteRow(row);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return { deleted: true };
}

function login_(request) {
  const username = String(request.username || "").trim().toLowerCase();
  const password = String(request.password || "");
  if (!isValidUsername_(username) || !password || password.length > 256) {
    throw new Error("Enter your username and password.");
  }
  const usernameKey = Utilities.base64Encode(Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    username,
    Utilities.Charset.UTF_8
  )).replace(/[^a-zA-Z0-9]/g, "").slice(0, 32);
  const attemptKey = `login-attempts:${usernameKey}`;
  const cache = CacheService.getScriptCache();
  const attempts = Number(cache.get(attemptKey) || 0);
  if (attempts >= 10) throw new Error("Too many sign-in attempts. Try again in 15 minutes.");
  const user = findUserByUsername_(username);
  if (!user || user.status !== "Active" || hashPassword_(password, user.salt) !== user.passwordHash) {
    cache.put(attemptKey, String(attempts + 1), 900);
    throw new Error("Username or password is incorrect, or the account is inactive.");
  }
  cache.remove(attemptKey);
  const token = Utilities.getUuid() + Utilities.getUuid();
  CacheService.getScriptCache().put(
    `session:${token}`,
    JSON.stringify({ userId: user.userId }),
    PORTAL_CONFIG.sessionSeconds
  );
  return { token, user: safeUser_(user) };
}

function requireSession_(token) {
  if (!token) throw new Error("Your session has expired. Sign in again.");
  const cached = CacheService.getScriptCache().get(`session:${token}`);
  if (!cached) throw new Error("Your session has expired. Sign in again.");
  const session = JSON.parse(cached);
  const user = findUserById_(session.userId);
  if (!user || user.status !== "Active") throw new Error("This account is inactive.");
  return user;
}

function requireAdministrator_(user) {
  if (user.position.toLowerCase() !== "administrator") {
    throw new Error("Administrator access is required for this action.");
  }
}

function getUserSheet_() {
  return ensureTab_(
    SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId),
    PORTAL_TABS.users,
    USER_HEADERS
  );
}

function listManualPermitStaff_() {
  const sheet = getUserSheet_();
  if (sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, 3, sheet.getLastRow() - 1, 4).getValues()
    .filter(([name, , position, status]) => name && position && ["Active", "Pending setup"].includes(String(status)))
    .map(([name, , position]) => ({ name: String(name).trim(), position: String(position).trim() }));
}

function findUserByUsername_(username) {
  const sheet = getUserSheet_();
  if (sheet.getLastRow() < 2) return null;
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, USER_HEADERS.length).getValues();
  const row = rows.find((values) => String(values[1]).toLowerCase() === username);
  return row ? userFromRow_(row) : null;
}

function findUserById_(id) {
  const sheet = getUserSheet_();
  if (sheet.getLastRow() < 2) return null;
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, USER_HEADERS.length).getValues();
  const row = rows.find((values) => values[0] === id);
  return row ? userFromRow_(row) : null;
}

function userFromRow_(row) {
  return {
    userId: String(row[0]), username: String(row[1]), name: String(row[2]),
    email: String(row[3]), position: String(row[4]), status: String(row[5]),
    created: row[6] instanceof Date ? Utilities.formatDate(row[6], Session.getScriptTimeZone(), "MMM d, yyyy") : String(row[6]),
    salt: String(row[7]), passwordHash: String(row[8])
  };
}

function safeUser_(user) {
  return {
    userId: user.userId,
    username: user.username,
    name: user.name,
    email: user.email,
    position: user.position,
    status: user.status,
    created: user.created
  };
}

function getProfileAssetSheet_() {
  return ensureTab_(
    SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId),
    PORTAL_TABS.profileAssets,
    PROFILE_ASSET_HEADERS
  );
}

function getProfileAssets_(userId) {
  const sheet = getProfileAssetSheet_();
  if (sheet.getLastRow() < 2) return { photo: "", signature: "" };
  const ids = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getDisplayValues().flat();
  const rowIndex = ids.findIndex((id) => id === userId);
  if (rowIndex < 0) return { photo: "", signature: "" };
  const values = sheet.getRange(rowIndex + 2, 2, 1, 2).getDisplayValues()[0];
  return { photo: String(values[0] || ""), signature: String(values[1] || "") };
}

function safeUserWithProfile_(user) {
  return { ...safeUser_(user), ...getProfileAssets_(user.userId) };
}

function listUsers_(user) {
  requireAdministrator_(user);
  const sheet = getUserSheet_();
  if (sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, USER_HEADERS.length).getValues()
    .map(userFromRow_).map(safeUser_);
}

function saveUser_(actor, request) {
  requireAdministrator_(actor);
  const username = String(request.username || "").trim();
  const name = String(request.name || "").trim();
  const email = String(request.email || "").trim();
  const position = String(request.position || "").trim();
  const password = String(request.password || "");
  const userId = String(request.userId || "");
  if (!isValidUsername_(username) || !name || !position || name.length > 200 || position.length > 100) {
    throw new Error("Enter a valid username, name, and position.");
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another account is being updated. Please retry.");
  try {
    const currentActor = findUserById_(actor.userId);
    if (!currentActor || currentActor.status !== "Active") {
      throw new Error("Your account is no longer active. Sign in again.");
    }
    requireAdministrator_(currentActor);
    const sheet = getUserSheet_();
    const existing = userId ? findUserById_(userId) : null;
    if (userId && !existing) throw new Error("The account no longer exists.");
    const conflict = findUserByUsername_(username.toLowerCase());
    if (conflict && conflict.userId !== userId) throw new Error("That username is already in use.");
    if ((!existing || existing.status === "Pending setup") && (password.length < 12 || password.length > 256)) {
      throw new Error("New accounts require a password between 12 and 256 characters.");
    }
    if (password && (password.length < 12 || password.length > 256)) {
      throw new Error("Passwords must be between 12 and 256 characters.");
    }
    if (existing && existing.status === "Active" &&
        existing.position.toLowerCase() === "administrator" &&
        position.toLowerCase() !== "administrator" && activeAdministratorCount_(sheet) <= 1) {
      throw new Error("The last active administrator cannot be changed to another position.");
    }

    const salt = password ? Utilities.getUuid().replace(/-/g, "") : existing.salt;
    const existingRow = existing ? findUserRow_(sheet, userId) : 0;
    const createdAt = existing
      ? sheet.getRange(existingRow, 7).getValue() || new Date()
      : new Date();
    const values = [
      existing ? existing.userId : Utilities.getUuid(), username, name, email,
      position, "Active", createdAt,
      salt, password ? hashPassword_(password, salt) : existing.passwordHash
    ];
    if (existing) sheet.getRange(existingRow, 1, 1, values.length).setValues([values]);
    else sheet.appendRow(values);
    return { users: listUsers_(currentActor) };
  } finally {
    lock.releaseLock();
  }
}

function activeAdministratorCount_(sheet) {
  if (sheet.getLastRow() < 2) return 0;
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, USER_HEADERS.length)
    .getValues().filter((row) =>
      String(row[4]).toLowerCase() === "administrator" && String(row[5]) === "Active"
    ).length;
}

function deleteUser_(actor, request) {
  requireAdministrator_(actor);
  const userId = String(request.userId || "").trim();
  if (!userId) throw new Error("Choose a user account to delete.");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another account is being updated. Please retry.");
  try {
    const currentActor = findUserById_(actor.userId);
    if (!currentActor || currentActor.status !== "Active") {
      throw new Error("Your account is no longer active. Sign in again.");
    }
    requireAdministrator_(currentActor);
    if (userId === currentActor.userId) {
      throw new Error("You cannot delete your own account. Ask another administrator.");
    }
    const sheet = getUserSheet_();
    const target = findUserById_(userId);
    if (!target) throw new Error("The account no longer exists. Refresh the user list and try again.");
    if (target.status === "Active" && target.position.toLowerCase() === "administrator") {
      if (activeAdministratorCount_(sheet) <= 1) {
        throw new Error("The last active administrator account cannot be deleted.");
      }
    }
    sheet.deleteRow(findUserRow_(sheet, userId));
    SpreadsheetApp.flush();
    return { users: listUsers_(currentActor) };
  } finally {
    lock.releaseLock();
  }
}

function findUserRow_(sheet, userId) {
  const finder = sheet.getRange(2, 1, Math.max(1, sheet.getLastRow() - 1), 1)
    .createTextFinder(userId).matchEntireCell(true);
  const cell = finder.findNext();
  if (!cell) throw new Error("The account no longer exists.");
  return cell.getRow();
}

function updateProfile_(user, request) {
  const name = String(request.name || "").trim();
  const email = String(request.email || "").trim();
  if (!name) throw new Error("Name is required.");
  if (name.length > 200 || (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))) {
    throw new Error("Enter a valid name and email address.");
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another account is being updated. Please retry.");
  try {
    const activeUser = findUserById_(user.userId);
    if (!activeUser || activeUser.status !== "Active") {
      throw new Error("Your account is no longer active. Sign in again.");
    }
    const existingAssets = getProfileAssets_(activeUser.userId);
    const photo = typeof request.photo === "string"
      ? validateProfileImage_(request.photo, "image/jpeg")
      : existingAssets.photo;
    const signature = typeof request.signature === "string"
      ? validateProfileImage_(request.signature, "image/png")
      : existingAssets.signature;
    const sheet = getUserSheet_();
    const row = findUserRow_(sheet, activeUser.userId);
    sheet.getRange(row, 3, 1, 2).setValues([[name, email]]);
    saveProfileAssets_(activeUser.userId, photo, signature);
    return { currentUser: safeUserWithProfile_(findUserById_(activeUser.userId)) };
  } finally {
    lock.releaseLock();
  }
}

function validateProfileImage_(dataUrl, mimeType) {
  if (!dataUrl) return "";
  const prefix = `data:${mimeType};base64,`;
  if (!dataUrl.startsWith(prefix)) {
    throw new Error(`Profile ${mimeType === "image/png" ? "signature" : "photo"} must be a ${mimeType} image.`);
  }
  const encoded = dataUrl.slice(prefix.length);
  if (!encoded || encoded.length > 40000 ||
      !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded)) {
    throw new Error("Profile images must be valid and no larger than 30 KB.");
  }
  let bytes;
  try {
    bytes = Utilities.base64Decode(encoded);
  } catch (error) {
    throw new Error("Profile image data is invalid.");
  }
  const isJpeg = mimeType === "image/jpeg" &&
    bytes.length >= 3 && (bytes[0] & 255) === 255 && (bytes[1] & 255) === 216 && (bytes[2] & 255) === 255;
  const isPng = mimeType === "image/png" &&
    [137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => (bytes[index] & 255) === value);
  if (!bytes.length || bytes.length > 30 * 1024 || (!isJpeg && !isPng)) {
    throw new Error("Profile images must be valid and no larger than 30 KB.");
  }
  return `${prefix}${encoded}`;
}

function saveProfileAssets_(userId, photo, signature) {
  const sheet = getProfileAssetSheet_();
  const lastRow = sheet.getLastRow();
  const ids = lastRow > 1
    ? sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues().flat()
    : [];
  const existingIndex = ids.findIndex((id) => id === userId);
  const values = [userId, photo, signature, new Date()];
  if (existingIndex < 0) sheet.appendRow(values);
  else sheet.getRange(existingIndex + 2, 1, 1, values.length).setValues([values]);
}

function signingRecord_(documentType, recordId) {
  if (!recordId) throw new Error("Choose a saved record before signing.");
  if (documentType === "manual-permit") {
    const record = readManualPermitRecords_().records.find((item) => item.recordId === recordId);
    if (!record) throw new Error("The manual permit no longer exists. Refresh and retry.");
    return { record, reference: record.controlNumber || record.permitType };
  }
  if (documentType === "examination-request" || documentType === "weigh-slip") {
    const recordType = documentType === "examination-request" ? "examination" : "weighbridge";
    const data = readRecords_(recordType);
    const records = data.records;
    const record = records.find((item) => item.recordId === recordId);
    if (!record) throw new Error("The record no longer exists. Refresh and retry.");
    if (documentType === "examination-request") {
      const controlNumberIndex = data.headers.findIndex((header) => header.trim().toLowerCase() === "control no.");
      const controlNumber = controlNumberIndex < 0 ? "" : String(record[`column${controlNumberIndex}`] || "").trim();
      const relatedRecords = controlNumber
        ? records.filter((item) => String(item[`column${controlNumberIndex}`] || "").trim() === controlNumber)
        : [record];
      return {
        record: { record, relatedRecords },
        reference: controlNumber || recordId
      };
    }
    return {
      record,
      reference: record.column2 || record.recordId
    };
  }
  throw new Error("Choose a supported document type.");
}

function signatureDigest_(value) {
  return Utilities.base64Encode(Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    value,
    Utilities.Charset.UTF_8
  ));
}

function readSignatureAudit_(documentType, recordId, revisionHash) {
  const sheet = ensureTab_(
    SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId),
    PORTAL_TABS.signatureAudit,
    SIGNATURE_AUDIT_HEADERS
  );
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;
  const documentKeys = sheet.getRange(2, 5, lastRow - 1, 2).getDisplayValues();
  const revisionHashes = sheet.getRange(2, 8, lastRow - 1, 1).getDisplayValues();
  for (let index = documentKeys.length - 1; index >= 0; index -= 1) {
    if (documentKeys[index][0] !== documentType ||
        documentKeys[index][1] !== recordId ||
        revisionHashes[index][0] !== revisionHash) continue;
    const row = sheet.getRange(index + 2, 1, 1, SIGNATURE_AUDIT_HEADERS.length).getValues()[0];
    return {
      signedAt: row[0] instanceof Date ? row[0].toISOString() : String(row[0]),
      signerName: String(row[2]),
      signerPosition: String(row[3]),
      signatureData: String(row[9]),
      revisionHash: String(row[7])
    };
  }
  return null;
}

function getDocumentSignature_(user, request) {
  const documentType = String(request.documentType || "");
  const recordId = String(request.recordId || "");
  const { record } = signingRecord_(documentType, recordId);
  const revisionHash = signatureDigest_(JSON.stringify(record));
  return {
    signature: readSignatureAudit_(documentType, recordId, revisionHash),
    revisionHash,
    record
  };
}

function signDocument_(user, request) {
  const documentType = String(request.documentType || "");
  const recordId = String(request.recordId || "");
  const expectedRevisionHash = String(request.expectedRevisionHash || "");
  const { record, reference } = signingRecord_(documentType, recordId);
  const revisionHash = signatureDigest_(JSON.stringify(record));
  if (!expectedRevisionHash || expectedRevisionHash !== revisionHash) {
    throw new Error("This record changed before it could be signed. Refresh and review it again.");
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another signing action is in progress. Please retry.");
  try {
    const activeUser = findUserById_(user.userId);
    if (!activeUser || activeUser.status !== "Active") {
      throw new Error("Your account is no longer active. Sign in again.");
    }
    if (documentType === "manual-permit" &&
        activeUser.position.toLowerCase() === "document examiner i" &&
        ["PBO", "EXGP"].includes(record.permitType)) {
      throw new Error("Document Examiner I accounts cannot sign PBO or EXGP permits.");
    }
    const assets = getProfileAssets_(activeUser.userId);
    if (!assets.signature) throw new Error("Save a profile signature before signing documents.");
    const latestRecord = signingRecord_(documentType, recordId).record;
    const latestRevisionHash = signatureDigest_(JSON.stringify(latestRecord));
    if (latestRevisionHash !== revisionHash) {
      throw new Error("This record changed before it could be signed. Refresh and review it again.");
    }
    if (readSignatureAudit_(documentType, recordId, revisionHash)) {
      throw new Error("This record revision has already been signed.");
    }
    const signedAt = new Date();
    const sheet = ensureTab_(
      SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId),
      PORTAL_TABS.signatureAudit,
      SIGNATURE_AUDIT_HEADERS
    );
    sheet.appendRow([
      signedAt, activeUser.userId, activeUser.name, activeUser.position,
      documentType, recordId, String(reference), revisionHash,
      signatureDigest_(assets.signature), assets.signature
    ]);
    SpreadsheetApp.flush();
    return {
      signature: {
        signedAt: signedAt.toISOString(),
        signerName: activeUser.name,
        signerPosition: activeUser.position,
        signatureData: assets.signature,
        revisionHash
      }
    };
  } finally {
    lock.releaseLock();
  }
}

function changePassword_(user, request) {
  const currentPassword = String(request.currentPassword || "");
  const newPassword = String(request.newPassword || "");
  if (currentPassword.length > 256 || newPassword.length < 12 || newPassword.length > 256) {
    throw new Error("New passwords must be between 12 and 256 characters.");
  }
  if (hashPassword_(currentPassword, user.salt) !== user.passwordHash) throw new Error("Current password is incorrect.");
  const salt = Utilities.getUuid().replace(/-/g, "");
  getUserSheet_().getRange(findUserRow_(getUserSheet_(), user.userId), 8, 1, 2)
    .setValues([[salt, hashPassword_(newPassword, salt)]]);
  return { changed: true };
}

function setExaminationClearer_(request) {
  const recordId = String(request.recordId || "");
  const clearer = String(request.clearer || "").trim();
  if (!recordId || !clearer || typeof request.expectedClearer !== "string") {
    throw new Error("Select an examiner and refresh the examination record.");
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another records update is in progress. Please retry.");
  try {
    if (!listManualPermitStaff_().some((staff) =>
      staff.name === clearer && EXAMINATION_CLEARER_POSITIONS.includes(staff.position))) {
      throw new Error("Select an eligible Document Examiner I, II, or III.");
    }
    const sheet = getDataSheet_("examination");
    const idColumn = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), PORTAL_CONFIG.examinationColumns))
      .getDisplayValues()[0].indexOf(RECORD_ID_HEADER) + 1;
    if (!idColumn || sheet.getLastRow() < 2) {
      throw new Error("The examination record no longer exists. Refresh and retry.");
    }
    const found = sheet.getRange(2, idColumn, sheet.getLastRow() - 1, 1)
      .createTextFinder(recordId).matchEntireCell(true).findNext();
    if (!found) throw new Error("The examination record no longer exists. Refresh and retry.");
    const cell = sheet.getRange(found.getRow(), 27);
    if (cell.getDisplayValue() !== request.expectedClearer) {
      throw new Error("The cleared-by value has changed. Refresh the records and retry.");
    }
    cell.setValue(safeSheetText_(clearer));
    SpreadsheetApp.flush();
    return { recordId, clearer };
  } finally {
    lock.releaseLock();
  }
}

function requireExaminationExaminer_(user) {
  const allowedPositions = ["Document Examiner I", "Document Examiner II", "Document Examiner III"];
  if (!allowedPositions.includes(user.position) && user.position.toLowerCase() !== "administrator") {
    throw new Error("Document Examiner access is required to scan or update an examination request.");
  }
}

function getExaminationRequest_(user, request) {
  requireExaminationExaminer_(user);
  const controlNumber = String(request.controlNumber || "").trim().toUpperCase();
  if (!/^ERF-\d+-\d{2}$/.test(controlNumber)) throw new Error("Enter a valid examination control number.");
  const sheet = getDataSheet_("examination");
  const idColumn = ensureRecordIdColumn_(sheet, PORTAL_CONFIG.examinationColumns);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) throw new Error("No examination request was found for that control number.");
  const rowCount = lastRow - 1;
  const values = sheet.getRange(2, 1, rowCount, PORTAL_CONFIG.examinationColumns).getDisplayValues();
  const recordIds = sheet.getRange(2, idColumn, rowCount, 1).getDisplayValues();
  const records = [];
  values.forEach((row, index) => {
    if (String(row[2]).trim().toUpperCase() !== controlNumber) return;
    const record = { recordId: recordIds[index][0] };
    row.forEach((value, column) => { record[`column${column}`] = value; });
    records.push(record);
  });
  if (!records.length) throw new Error("No examination request was found for that control number.");
  let clientEmail = "";
  const requestSheet = ensureTab_(
    SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId),
    PORTAL_TABS.requests,
    REQUEST_HEADERS
  );
  if (requestSheet.getLastRow() > 1) {
    const logRange = requestSheet.getRange(2, 3, requestSheet.getLastRow() - 1, 1);
    const matchingLog = logRange.createTextFinder(controlNumber).matchEntireCell(false).findNext();
    if (matchingLog) {
      const requestData = JSON.parse(String(matchingLog.getValue() || "{}"));
      if (Array.isArray(requestData.fields) && String(requestData.fields[2] || "").trim().toUpperCase() === controlNumber) {
        clientEmail = String(requestSheet.getRange(matchingLog.getRow(), 2).getDisplayValue() || "").trim();
      }
    }
  }
  records.forEach((record) => { record.clientEmail = clientEmail; });
  return { controlNumber, records };
}

function setExaminationRequestStatus_(user, request) {
  requireExaminationExaminer_(user);
  const controlNumber = String(request.controlNumber || "").trim().toUpperCase();
  const status = String(request.status || "").trim().toUpperCase();
  const expectedStatuses = request.expectedStatuses;
  if (!/^ERF-\d+-\d{2}$/.test(controlNumber) || !["EXAMINED", "CANCELLED"].includes(status)) {
    throw new Error("The control number or examination request status is invalid.");
  }
  if (!Array.isArray(expectedStatuses) || !expectedStatuses.length || expectedStatuses.length > 1000 ||
      expectedStatuses.some((item) => !item || typeof item.recordId !== "string" ||
        typeof item.status !== "string" || !item.recordId)) {
    throw new Error("Refresh the examination request before updating its status.");
  }
  const expectedById = new Map(expectedStatuses.map((item) => [item.recordId, item.status]));
  if (expectedById.size !== expectedStatuses.length) {
    throw new Error("The examination request contains duplicate record identifiers. Refresh and retry.");
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another examination request is being updated. Please retry.");
  try {
    const sheet = getDataSheet_("examination");
    const idColumn = ensureRecordIdColumn_(sheet, PORTAL_CONFIG.examinationColumns);
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) throw new Error("The examination request no longer exists. Refresh and retry.");
    const rowCount = lastRow - 1;
    const controlNumbers = sheet.getRange(2, 3, rowCount, 1).getDisplayValues();
    const statuses = sheet.getRange(2, 33, rowCount, 1).getDisplayValues();
    const recordIds = sheet.getRange(2, idColumn, rowCount, 1).getDisplayValues();
    const matchingRows = [];
    for (let index = 0; index < rowCount; index += 1) {
      if (String(controlNumbers[index][0]).trim().toUpperCase() !== controlNumber) continue;
      const recordId = recordIds[index][0];
      if (!recordId || expectedById.get(recordId) !== statuses[index][0]) {
        throw new Error("The examination request changed. Refresh the records and scan again.");
      }
      matchingRows.push({ row: index + 2, recordId, status: statuses[index][0] });
    }
    if (!matchingRows.length || matchingRows.length !== expectedById.size) {
      throw new Error("The examination request changed. Refresh the records and scan again.");
    }
    if (matchingRows.some((record) => ["EXAMINED", "CANCELLED"].includes(record.status)) &&
        !matchingRows.every((record) => record.status === status)) {
      throw new Error("This examination request has already been finalized. Refresh the records.");
    }
    matchingRows.forEach(({ row }) => sheet.getRange(row, 33).setValue(status));
    SpreadsheetApp.flush();
    return { controlNumber, status, updatedCount: matchingRows.length };
  } finally {
    lock.releaseLock();
  }
}

function weighSlipSequence_(sheet, numberToRemember) {
  const year = Utilities.formatDate(new Date(), "Asia/Manila", "yyyy");
  const yy = year.slice(-2);
  const key = `WEIGH_SLIP_SEQUENCE_${year}`;
  const properties = PropertiesService.getScriptProperties();
  const stored = properties.getProperty(key);
  let highest = stored === null ? 0 : Number(stored);
  if ((stored !== null && !/^\d+$/.test(stored)) || !Number.isSafeInteger(highest) || highest < 0) {
    throw new Error("The saved weigh slip sequence is invalid. Contact the administrator.");
  }
  const pattern = new RegExp(`^WS-(\\d+)-${yy}$`, "i");
  const consider = (number) => {
    const match = pattern.exec(String(number || "").trim());
    if (!match) return;
    const serial = Number(match[1]);
    if (!Number.isSafeInteger(serial)) throw new Error("An existing weigh slip number is too large.");
    highest = Math.max(highest, serial);
  };
  if (numberToRemember !== undefined) {
    consider(numberToRemember);
  } else if (sheet.getLastRow() >= 2) {
    sheet.getRange(2, 3, sheet.getLastRow() - 1, 2).getDisplayValues().forEach(([number, suffix]) => {
      number = String(number).trim();
      suffix = String(suffix).trim();
      consider(number && suffix && !number.toLowerCase().endsWith(`-${suffix.toLowerCase()}`)
        ? `${number}-${suffix}` : number || suffix);
    });
  }
  if (numberToRemember !== undefined) {
    properties.setProperty(key, String(highest));
    return "";
  }
  if (highest >= Number.MAX_SAFE_INTEGER) throw new Error("The yearly weigh slip number sequence is exhausted.");
  properties.setProperty(key, String(highest + 1));
  return `WS-${String(highest + 1).padStart(3, "0")}-${yy}`;
}

function createWeighbridgeRecord_(user, request) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another records update is in progress. Please retry.");
  try {
    return saveRecord_(user, { recordType: "weighbridge", record: request.record, assignWeighSlipNumber: true });
  } finally {
    lock.releaseLock();
  }
}

function saveRecordLocked_(user, request) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another records update is in progress. Please retry.");
  try {
    return saveRecord_(user, request);
  } finally {
    lock.releaseLock();
  }
}

function deleteRecordLocked_(user, request) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another records update is in progress. Please retry.");
  try {
    return deleteRecord_(user, request);
  } finally {
    lock.releaseLock();
  }
}

function migrateWeighSlipNumbers_(user) {
  requireAdministrator_(user);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another records update is in progress. Please retry.");
  try {
    const sheet = getDataSheet_("weighbridge");
    const count = Math.max(0, sheet.getLastRow() - 1);
    const changes = [];
    if (count) {
      const range = sheet.getRange(2, 3, count, 2);
      const values = range.getDisplayValues();
      const formulas = range.getFormulas();
      values.forEach(([rawNumber, rawSuffix], index) => {
        const number = String(rawNumber).trim();
        const suffix = String(rawSuffix).trim();
        if (!suffix) return;
        if (formulas[index].some(Boolean) || !/^\d{2}$/.test(suffix) ||
            !/^WS-\d+(?:-\d{2})?$/i.test(number) ||
            (/^WS-\d+-\d{2}$/i.test(number) && !number.endsWith(`-${suffix}`))) {
          throw new Error(`Cannot combine weigh slip number on sheet row ${index + 2}; check its values and formulas first.`);
        }
        changes.push({ row: index + 2, values: [number.endsWith(`-${suffix}`) ? number : `${number}-${suffix}`, ""] });
      });
    }
    try {
      for (let index = 0; index < changes.length;) {
        let end = index + 1;
        while (end < changes.length && changes[end].row === changes[end - 1].row + 1) end++;
        sheet.getRange(changes[index].row, 3, end - index, 2).setValues(changes.slice(index, end).map((change) => change.values));
        index = end;
      }
      SpreadsheetApp.flush();
      return { count: changes.length, records: readRecords_("weighbridge").records };
    } catch (error) {
      throw new Error(`Migration may be partially applied. Refresh and retry after correcting the error: ${error.message}`);
    }
  } finally {
    lock.releaseLock();
  }
}

function saveRecord_(user, request) {
  const type = request.recordType;
  const isExamination = type === "examination";
  if (!isExamination && type !== "weighbridge") throw new Error("Unsupported record type.");
  const columns = isExamination ? PORTAL_CONFIG.examinationColumns : PORTAL_CONFIG.weighbridgeColumns;
  const sheet = getDataSheet_(type);
  const idColumn = ensureRecordIdColumn_(sheet, columns);
  let recordId = String(request.recordId || "");
  const record = request.record || {};
  const values = Array.from({ length: columns }, (_, index) => safeSheetText_(String(record[`column${index}`] || "")));
  if (values.some((value) => value.length > 5000)) throw new Error("A record field exceeds the maximum length.");
  const hasAccreditation = !isExamination && Object.prototype.hasOwnProperty.call(record, "accreditation");
  if (hasAccreditation && !["Unclassified", "Accredited", "Non-accredited"].includes(record.accreditation)) {
    throw new Error("Select a valid weigh slip accreditation classification.");
  }
  let row;
  if (recordId) {
    const found = sheet.getRange(2, idColumn, Math.max(1, sheet.getLastRow() - 1), 1)
      .createTextFinder(recordId).matchEntireCell(true).findNext();
    if (!found) throw new Error("The record no longer exists. Refresh and retry.");
    row = found.getRow();
  } else {
    row = Math.max(sheet.getLastRow() + 1, 2);
  }
  if (!isExamination) {
    if (!recordId && request.assignWeighSlipNumber !== true) {
      throw new Error("Update the portal before creating a weighbridge record.");
    }
    const previous = recordId ? sheet.getRange(row, 19, 1, 2).getDisplayValues()[0] : ["", ""];
    const staff = listManualPermitStaff_();
    ["column18", "column19"].forEach((field, index) => {
      const selected = String(record[field] || "").trim();
      if (selected && selected !== previous[index].trim() &&
          !staff.some((person) => person.name === selected && WEIGHBRIDGE_STAFF_POSITIONS[field].includes(person.position))) {
        throw new Error(`Select eligible staff for ${field === "column18" ? "Weigh by" : "Released by"}.`);
      }
    });
  }
  const accreditationColumn = hasAccreditation ? weighbridgeAccreditationColumn_(sheet, true) : 0;
  if (!isExamination) {
    if (recordId) {
      const existingNumber = sheet.getRange(row, 3, 1, 2).getDisplayValues()[0];
      values[2] = safeSheetText_(existingNumber[0]);
      values[3] = safeSheetText_(existingNumber[1]);
      const hiddenFields = sheet.getRange(row, 11, 1, 2);
      const existingValues = hiddenFields.getValues()[0];
      const existingFormulas = hiddenFields.getFormulas()[0];
      values[10] = existingFormulas[0] || existingValues[0];
      values[11] = existingFormulas[1] || existingValues[1];
    } else {
      values[2] = weighSlipSequence_(sheet);
      values[3] = "";
    }
  }
  sheet.getRange(row, 1, 1, columns).setValues([values]);
  if (accreditationColumn) sheet.getRange(row, accreditationColumn).setValue(record.accreditation);
  if (!recordId) {
    recordId = Utilities.getUuid();
    sheet.getRange(row, idColumn).setValue(recordId);
  }
  return { recordId, ...(!isExamination && request.assignWeighSlipNumber === true ? { controlNumber: values[2] } : {}) };
}

function syncRecords_(user, request) {
  const type = request.recordType;
  if (!["examination", "weighbridge"].includes(type)) throw new Error("Unsupported record type.");
  const changes = request.changes;
  const deletions = request.deletions;
  if (!Array.isArray(changes) || !Array.isArray(deletions) || changes.length + deletions.length > 1000) {
    throw new Error("The requested record update is invalid or too large.");
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another records update is in progress. Please retry.");
  try {
    const savedIds = changes.map((change) => saveRecord_(user, {
      recordType: type,
      recordId: change.recordId || "",
      record: change.record
    }).recordId);
    deletions.forEach((recordId) => deleteRecord_(user, { recordType: type, recordId }));
    return { savedIds };
  } finally {
    lock.releaseLock();
  }
}

function deleteRecord_(user, request) {
  const type = request.recordType;
  if (!["examination", "weighbridge"].includes(type)) throw new Error("Unsupported record type.");
  const sheet = getDataSheet_(type);
  const columns = type === "examination" ? PORTAL_CONFIG.examinationColumns : PORTAL_CONFIG.weighbridgeColumns;
  const idColumn = ensureRecordIdColumn_(sheet, columns);
  const recordId = String(request.recordId || "");
  const found = sheet.getRange(2, idColumn, Math.max(1, sheet.getLastRow() - 1), 1)
    .createTextFinder(recordId).matchEntireCell(true).findNext();
  if (!found) throw new Error("The record no longer exists. Refresh and retry.");
  if (type === "weighbridge") {
    const [number, suffix] = sheet.getRange(found.getRow(), 3, 1, 2).getDisplayValues()[0].map((value) => String(value).trim());
    weighSlipSequence_(sheet, number && suffix && !number.toLowerCase().endsWith(`-${suffix.toLowerCase()}`)
      ? `${number}-${suffix}` : number || suffix);
    const accreditationColumn = weighbridgeAccreditationColumn_(sheet, false);
    if (accreditationColumn) sheet.getRange(found.getRow(), accreditationColumn).clearContent();
  }
  sheet.getRange(found.getRow(), 1, 1, columns).clearContent();
  sheet.getRange(found.getRow(), idColumn).clearContent();
  return { deleted: true };
}

function saveAccreditations_(user, request) {
  requireAdministrator_(user);
  const values = request.accreditations || {};
  const entries = Object.entries(values).filter(([company, classification]) =>
    company.trim() && ["Accredited", "Non-accredited"].includes(classification)
  );
  const spreadsheet = SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId);
  const sheet = ensureTab_(spreadsheet, PORTAL_TABS.accreditation, ACCREDITATION_HEADERS);
  if (sheet.getLastRow() > 1) sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).clearContent();
  if (entries.length) sheet.getRange(2, 1, entries.length, 2).setValues(entries);
  return { saved: true };
}

function validExaminationPermit_(number, shipmentType) {
  const text = String(number || "").trim().toUpperCase();
  const type = String(shipmentType || "").trim().toUpperCase();
  if (type === "IMPORT") return /^AFAB\d{6}\d{2}E$|^AFAB-\d{6}-\d{2}I$/.test(text);
  if (type === "EXPORT") return /^\d{4}P\d{2}[A-Z]{2}E\d{6}$|^P\d{2}-\d{2}-\d{5}I$/.test(text);
  if (type === "FARM-IN" || type === "FARM-OUT") {
    const prefix = type === "FARM-IN" ? "PBI" : "PBO";
    const automated = new RegExp(`^${prefix}-(\\d{2})\\d{9}-(\\d{2})I$`).exec(text);
    return automated ? automated[1] === automated[2] : new RegExp(`^${prefix}-(?:\\d{6}-\\d{2}E|\\d{4}-\\d{2})$`).test(text);
  }
  if (type === "INTRA ZONESALE/TRANSFER") {
    const automated = /^TN-(\d{4})\d{7}-(\d{2})I$/.exec(text);
    return automated ? automated[1].slice(-2) === automated[2] : /^\d{2}-\d{4}-TN$/.test(text);
  }
  return type === "SCRAP/WASTE DISPOSAL" && /^SWDF-\d{4}-\d{2}$/.test(text);
}

function examinationRequestPdf_(fields, permits) {
  const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
  const value = (index) => escape(fields[index]);
  const barcodePatterns = {
    "0": "000110100", "1": "100100001", "2": "001100001", "3": "101100000",
    "4": "000110001", "5": "100110000", "6": "001110000", "7": "000100101",
    "8": "100100100", "9": "001100100", E: "100011000", F: "001011000",
    R: "100000110", "-": "010000101", "*": "010010100"
  };
  if (!/^ERF-\d+-\d{2}$/.test(fields[2])) throw new Error("The examination reference cannot be encoded.");
  let cursor = 10;
  const bars = [];
  for (const character of `*${fields[2]}*`) {
    const pattern = barcodePatterns[character];
    for (let index = 0; index < pattern.length; index++) {
      const width = pattern[index] === "1" ? 2 : 1;
      if (index % 2 === 0) bars.push(`<rect x="${cursor}" y="2" width="${width}" height="38"/>`);
      cursor += width;
    }
    cursor++;
  }
  const barcode = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cursor + 9} 42" width="160" height="42" aria-label="Code 39 barcode"><rect width="100%" height="100%" fill="white"/><g fill="black">${bars.join("")}</g></svg>`;
  const shipmentTypes = ["IMPORT", "EXPORT", "FARM-IN", "FARM-OUT", "INTRA ZONESALE/TRANSFER", "SCRAP/WASTE DISPOSAL"];
  const selectedTypes = new Set(permits.map((permit) => permit.shipmentType));
  const countType = shipmentTypes.find((type) => selectedTypes.has(type));
  const shipmentRows = shipmentTypes.filter((type) => type !== "SCRAP/WASTE DISPOSAL" || selectedTypes.has(type))
    .map((type) => `<tr><th>${type === "INTRA ZONESALE/TRANSFER" ? "INTRA ZONE SALE/TRANSFER" : type}</th>${[14, 15, 16, 17, 35]
      .map((index) => `<td>${type === countType ? value(index) : ""}</td>`).join("")}</tr>`).join("");
  const permitRows = permits.length > 1
    ? `<h2>Permit numbers</h2><table><thead><tr><th>PERMIT NUMBER</th><th>SHIPMENT TYPE</th><th>TIME ATTENDED</th><th>TIME FINISHED</th><th>REMARKS</th></tr></thead><tbody>${permits.map((permit) =>
      `<tr><td>${escape(permit.number)}</td><td>${escape(permit.shipmentType)}</td><td></td><td></td><td></td></tr>`).join("")}</tbody></table>`
    : "";
  const carrier = fields[19] ? `Vessel: ${value(19)}` : "";
  const remarks = permits.length === 1 ? `Permit number: ${escape(permits[0].number)}` : "Permit numbers: see attached table.";
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    body { font-family: Arial, sans-serif; font-size: 9pt; color: #111; }
    h1 { font-size: 12pt; text-align: center; margin: 0; }
    h2 { font-size: 10pt; margin-top: 18pt; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    th, td { border: 1px solid #111; padding: 4px; text-align: left; overflow-wrap: anywhere; }
    th { background: #ddd; font-weight: normal; }
    .center { text-align: center; } .header td { text-align: center; }
    .instructions { font-style: italic; } .footer { font-size: 7pt; }
  </style></head><body>
    <h1>EXAMINATION REQUEST FORM</h1>
    <table class="header"><tr><td colspan="3"><strong>THE AUTHORITY OF THE FREEPORT AREA OF BATAAN</strong><br>FAB ENTERPRISE DEPARTMENT<br>ENTERPRISE ASSISTANCE DIVISION</td><td>REFERENCE NO.<br><strong>${value(2)}</strong><br>${barcode}</td></tr></table>
    <p class="instructions">Instructions: Please accomplish this form by providing the required information on appropriate spaces and submit to EAD for assigning of examiner.</p>
    <p>REGULAR [ ] &nbsp;&nbsp;&nbsp; OVERTIME [ ]</p>
    <table><tr><th>COMPANY</th><td>${value(3)}</td><th>DATE FILED</th><td>${value(0)}</td></tr>
    <tr><th>BROKERAGE/FORWARDER</th><td>${value(4)}</td><th>NAME OF BROKER/COMPANY REPRESENTATIVE</th><td>${value(5)}</td></tr>
    <tr><th>TIME OF ARRIVAL/DEPARTURE</th><td>${value(34)}</td><th>SIGNATURE</th><td></td></tr>
    <tr><th colspan="4" class="center">TYPE OF CARRIER ${carrier}</th></tr></table>
    <table><tr><th rowspan="2">SHIPMENT</th><th colspan="4" class="center">NUMBER OF TRUCKS</th><th rowspan="2">NUMBER OF DOCUMENTS</th></tr>
    <tr><th>LCL</th><th>20 footer</th><th>40 footer</th><th>45 footer</th></tr>${shipmentRows}</table>
    <table><tr><th>SERVICE REQUIRED AT</th><td>${value(21)}</td><th>DATE</th><td>${value(36)}</td><th>TIME</th><td>${value(22)}</td></tr>
    <tr><th>REMARKS</th><td colspan="5">${remarks}</td></tr></table>
    <table><tr><th colspan="6" class="center">DO NOT WRITE ANYTHING BEYOND THIS POINT (TO BE FILLED OUT BY EAD PERSONNEL ONLY)</th></tr>
    <tr><th>ASSIGNED EXAMINER</th><td colspan="2"></td><th>APPROVED BY</th><td colspan="2"></td></tr>
    <tr><td colspan="6"><em>Instructions: Kindly submit this form to your assigned examiner prior to inspection.</em></td></tr>
    <tr><th>EXAMINED</th><td>Y [ ] N [ ]</td><th>TIME ATTENDED</th><td></td><th>TIME FINISHED</th><td></td></tr>
    <tr><th>REMARKS</th><td colspan="3"></td><th>SIGNATURE</th><td></td></tr></table>
    <p class="footer"><strong>EAD-FM-008 Rev. 02</strong> &nbsp; Date Effective: 01 January 2023<br>Privacy Notice: The Authority of the Freeport Area of Bataan (AFAB) ensures that the data gathered in this form are held under strict confidentiality in accordance with the R.A. 10173 otherwise known as the Data Privacy Act of 2012.</p>
    ${permitRows}</body></html>`;
  return Utilities.newBlob(html, "text/html", `${fields[2]}.html`)
    .getAs("application/pdf").setName(`${fields[2]}.pdf`);
}

function submitPublicRequest_(request) {
  const email = String(request.clientEmail || "").trim();
  if (!Array.isArray(request.fields)) throw new Error("The request form data is invalid.");
  const fields = request.fields.map((value) => String(value || "").trim());
  [5, 6, 11, 12, 13, 19, 21].forEach((index) => {
    if (fields[index] !== undefined) fields[index] = fields[index].toUpperCase();
  });
  if (!Array.isArray(request.permits)) throw new Error("Update the examination request form before submitting.");
  const permits = request.permits.map((permit) => ({
    number: String(permit && permit.number || "").trim().toUpperCase(),
    shipmentType: String(permit && permit.shipmentType || "").trim().toUpperCase()
  }));
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || fields.length !== PORTAL_CONFIG.examinationColumns) {
    throw new Error("Enter a valid client email and complete the request form.");
  }
  if ([3, 4, 5, 6, 7, 10, 21, 22].some((index) => !fields[index]) || !permits.length ||
      fields.some((value) => value.length > 5000) || JSON.stringify({ fields, permits }).length > 45000) {
    throw new Error("Complete the required examination request fields.");
  }
  if (permits.some(({ number, shipmentType }) => !validExaminationPermit_(number, shipmentType))) {
    throw new Error("Enter a valid permit number for each shipment type.");
  }
  if (new Set(permits.map(({ number }) => number)).size !== permits.length) {
    throw new Error("Enter each permit number only once.");
  }
  if (!["Yes", "No"].includes(fields[7]) || !["Yes", "No"].includes(fields[10])) {
    throw new Error("Choose Yes or No for co-load shipment and partial transaction.");
  }
  const truckFields = fields.slice(14, 18);
  if (truckFields.some((value) => value && (!/^\d+$/.test(value) || Number(value) > 100000))) {
    throw new Error("Enter valid truck counts for LCL, 20-foot, 40-foot, and 45-foot.");
  }
  const requiresPort = permits.some(({ shipmentType }) => ["IMPORT", "EXPORT"].includes(shipmentType));
  if (requiresPort && !fields[12]) throw new Error("Select a port of loading for import or export.");
  if (requiresPort && fields[12].toUpperCase() === "SUBIC" && !fields[13]) throw new Error("Enter the transhipment number for Subic.");
  if (fields[18] === "1" && !fields[19]) throw new Error("Enter the vessel name.");
  if (!truckFields.some((value) => Number(value) > 0) && fields[18] !== "1") {
    throw new Error("Enter at least one truck count or a vessel name.");
  }
  if (fields[18] !== "" && fields[18] !== "1") throw new Error("Enter a valid vessel selection.");
  if (!/^[0-9]+$/.test(fields[20])) throw new Error("Enter a whole number of trucks.");
  if (Number(fields[20]) !== truckFields.reduce((sum, value) => sum + Number(value || 0), 0)) {
    throw new Error("The total number of trucks must match the truck counts.");
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(fields[22])) throw new Error("Enter a valid request time.");
  if (!/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(fields[34])) throw new Error("Enter a valid time of arrival/departure.");
  if (!/^[1-9]\d*$/.test(fields[35]) || Number(fields[35]) > 100000) throw new Error("Enter a valid number of documents.");
  const examinationDate = /^\d{4}-\d{2}-\d{2}$/.test(fields[36]) ? new Date(`${fields[36]}T00:00:00Z`) : null;
  if (!examinationDate || Number.isNaN(examinationDate.getTime()) || examinationDate.toISOString().slice(0, 10) !== fields[36]) {
    throw new Error("Enter a valid examination date.");
  }
  if (!requiresPort) fields[12] = "";
  if (!requiresPort || fields[12].toUpperCase() !== "SUBIC") fields[13] = "";
  if (fields[18] !== "1") fields[19] = "";
  const now = new Date();
  fields[0] = Utilities.formatDate(now, "Asia/Manila", "yyyy-MM-dd");
  fields[1] = Utilities.formatDate(now, "Asia/Manila", "HH:mm:ss");
  const cache = CacheService.getScriptCache();
  const emailKey = Utilities.base64Encode(Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    email.toLowerCase(),
    Utilities.Charset.UTF_8
  )).replace(/[^a-zA-Z0-9]/g, "").slice(0, 32);
  const rateKey = `public-request:${emailKey}`;
  const requestCount = Number(cache.get(rateKey) || 0);
  if (requestCount >= 5) throw new Error("The request limit was reached. Please try again later.");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error("Another request is being submitted. Please try again.");
  let controlNumber;
  try {
    const examinationSheet = getDataSheet_("examination");
    const idColumn = ensureRecordIdColumn_(examinationSheet, PORTAL_CONFIG.examinationColumns);
    const detailHeaders = ["Time of Arrival/Departure", "Number of Documents", "Date of Examination"];
    for (let offset = 0; offset < detailHeaders.length; offset++) {
      const column = PORTAL_CONFIG.examinationColumns - detailHeaders.length + offset + 1;
      if (examinationSheet.getRange(1, column).getDisplayValue() === "") {
        examinationSheet.getRange(1, column).setValue(detailHeaders[offset]);
      }
    }
    controlNumber = nextExaminationControlNumber_(examinationSheet);
    fields[2] = controlNumber;
    fields[23] = "";
    fields.fill("", 24, 32);
    fields[32] = "SUBMITTED";
    fields[33] = "";
    if (idColumn <= PORTAL_CONFIG.examinationColumns) throw new Error("The examination record ID column is invalid. Contact the administrator.");
    const rows = permits.map(({ number, shipmentType }) => {
      const values = fields.slice();
      values[8] = shipmentType;
      values[9] = number;
      if (!["IMPORT", "EXPORT"].includes(shipmentType)) {
        values[12] = "";
        values[13] = "";
      }
      const rowValues = values.map(safeSheetText_);
      while (rowValues.length < idColumn) rowValues.push("");
      rowValues[idColumn - 1] = Utilities.getUuid();
      return rowValues;
    });
    const row = Math.max(examinationSheet.getLastRow() + 1, 2);
    [1, 2, 23].forEach((column) => examinationSheet.getRange(row, column, rows.length, 1).setNumberFormat("@"));
    try {
      examinationSheet.getRange(row, 1, rows.length, idColumn).setValues(rows);
      SpreadsheetApp.flush();
    } catch (error) {
      Logger.log(`Could not confirm examination request ${controlNumber}: ${error.message}`);
      throw new Error(`The request may have been saved under ${controlNumber}. Contact EAD before resubmitting.`);
    }

    try {
      const requestSheet = ensureTab_(
        SpreadsheetApp.openById(PORTAL_CONFIG.examinationSpreadsheetId),
        PORTAL_TABS.requests,
        REQUEST_HEADERS
      );
      requestSheet.appendRow([new Date(), email, JSON.stringify({ fields, permits })]);
    } catch (error) {
      Logger.log(`Request ${controlNumber} was saved to the examination worksheet, but its queue log could not be written: ${error.message}`);
    }
    try {
      cache.put(rateKey, String(requestCount + 1), 21600);
    } catch (error) {
      Logger.log(`Could not update the rate limit after examination request ${controlNumber}: ${error.message}`);
      throw new Error(`The request was saved under ${controlNumber}, but could not be fully confirmed. Contact EAD before resubmitting.`);
    }
  } finally {
    lock.releaseLock();
  }

  let emailSent = false;
  const emailBody = [
    "Your examination request has been submitted successfully.",
    "",
    `Control number: ${controlNumber}`,
    `Company: ${fields[3]}`,
    "Permits:",
    ...permits.map(({ number, shipmentType }) => `${number} — ${shipmentType}`),
    "",
    "The printable examination request is attached as a PDF.",
    "Your request is recorded. No EAD staff approval is required for submission.",
    "Please keep this control number for your records."
  ].join("\n");
  try {
    const attachment = examinationRequestPdf_(fields, permits);
    MailApp.sendEmail({
      to: email,
      subject: `Examination request received — ${controlNumber}`,
      body: emailBody,
      name: "EAD Examination Request",
      attachments: [attachment]
    });
    emailSent = true;
  } catch (error) {
    emailSent = false;
    Logger.log(`Request ${controlNumber} was saved, but its PDF or confirmation email could not be sent: ${error.message}`);
  }
  return { submitted: true, controlNumber, emailSent, requestVersion: 8, permitCount: permits.length };
}

function nextExaminationControlNumber_(sheet) {
  const year = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yy");
  let latestSequence = 0;
  let sequenceWidth = 5;
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 3, lastRow - 1, 1).getDisplayValues().flat().forEach((value) => {
      const match = /^ERF-(\d+)-(\d{2})$/i.exec(value.trim());
      if (!match || match[2] !== year) return;
      latestSequence = Math.max(latestSequence, Number(match[1]));
      sequenceWidth = Math.max(sequenceWidth, match[1].length);
    });
  }
  return `ERF-${String(latestSequence + 1).padStart(sequenceWidth, "0")}-${year}`;
}

function hashPassword_(password, salt) {
  const pepper = PropertiesService.getScriptProperties().getProperty("PASSWORD_PEPPER");
  if (!pepper) throw new Error("Run setupPortal after adding a PASSWORD_PEPPER to Script Properties.");
  let value = `${salt}:${password}:${pepper}`;
  for (let iteration = 0; iteration < PORTAL_CONFIG.passwordIterations; iteration += 1) {
    value = Utilities.base64Encode(Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      value,
      Utilities.Charset.UTF_8
    ));
  }
  return value;
}

function isValidUsername_(username) {
  return /^[A-Za-z0-9._-]{3,64}$/.test(username);
}

function safeSheetText_(value) {
  return /^[=+\-@]/.test(value) ? `'${value}` : value;
}
