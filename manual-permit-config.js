window.EAD_MANUAL_PERMIT = Object.freeze({
  storageKey: "ead-manual-permit-records-v1",
  sequenceStorageKey: "ead-manual-permit-sequences-v1",
  permitTypes: ["PBI", "PBO", "ENGP", "EXGP", "Transfer Notification"],
  scopes: ["Enterprise", "Business"],
  transferTypes: ["Single", "Multiple"],
  scopesByPermitType: {
    PBI: ["Enterprise"],
    PBO: ["Enterprise"],
    ENGP: ["Enterprise", "Business"],
    EXGP: ["Enterprise", "Business"],
    "Transfer Notification": ["Enterprise", "Business"]
  },
  statuses: ["Pending Staff Review", "Returned", "Rejected", "Recommended", "Approved", "Issued", "Completed"],
  transferPurposes: ["Intrazone Sale", "Intrazone Transfer", "Warehousing", "Sub-contracting", "Other"],
  entryGatePassPurposes: ["Borrowed", "Trading", "Consumption", "Whole Sale", "Other"],
  exitGatePassPurposes: ["Return", "Borrowed", "Trading", "Consumption", "Whole Sale", "Other"],
  bringDetailFields: ["partyAddress", "containerTruckCount", "bringClassification", "bringPurposes", "bringPurposeOther", "ttcbwPboNumber", "ttncbwPboNumber"],
  bringClassifications: [
    { value: "Foreign: Exempt from duties and taxes", label: "Foreign articles: Exempt from duties and taxes" },
    { value: "Foreign: Taxes/Duties Paid", label: "Foreign articles: Taxes/duties paid" },
    { value: "Domestic: VAT Exempt / VAT zero rated", label: "Domestic articles: VAT exempt / VAT zero rated" },
    { value: "Domestic: Taxes/Duties Paid", label: "Domestic articles: Taxes/duties paid" }
  ],
  bringPurposes: {
    PBI: [
      { label: "For trading", options: ["Retail", "Wholesale", "Both"] },
      { label: "For company use", options: ["Raw materials for manufacturing", "Office equipment", "Production equipment", "For consumption"] },
      { label: "Other use", options: ["For subsequent export", "Sub-con", "Return from TTCBW under PBO number", "Return from TTNCBW under PBO number", "Others"] }
    ],
    PBO: [
      { label: "For trading", options: ["Local sales", "Constructive export", "Scrap waste", "Hazardous", "Non-hazardous", "Return to source", "Sub-con completed", "Defective items", "Return equipment"] },
      { label: "For company use", options: ["Temporary transfer to CBW", "Temporary transfer to non-CBW", "Others"] }
    ]
  },
  attachmentTypes: [
    "Original Receipt",
    "Delivery Receipt",
    "Sales Invoice",
    "Contract Agreement",
    "Purchase Order",
    "Company Gate Pass",
    "Letter of Authority (if applicable)",
    "Previous Approved Transfer Notification"
  ],
  clientFields: [
    { name: "clientName", label: "Client name", type: "text", required: true },
    { name: "clientEmail", label: "Client email", type: "email", required: true },
    { name: "officialNameAndSignature", label: "Authorized Official Name and Signature", type: "text" },
    { name: "clientPhone", label: "Contact number", type: "tel" },
    { name: "permitType", label: "Permit / transaction type", type: "select", options: "permitTypes", required: true },
    { name: "purpose", label: "Purpose", type: "select", options: "transferPurposes", conditional: "transfer" },
    { name: "transferType", label: "Transfer type", type: "select", options: "transferTypes", conditional: "transfer" },
    { name: "transferAttachmentTypes", label: "Applicable attachment types", type: "transfer-attachments", conditional: "transfer" },
    { name: "purposeOther", label: "Other purpose (please specify)", type: "text", conditional: "otherPurpose" },
    { name: "scope", label: "Applicant type", type: "select", options: "scopes", required: true },
    { name: "applicationDate", label: "Application date", type: "date", required: true },
    { name: "enterprise", label: "Enterprise", type: "text", required: true },
    { name: "commodityDescription", label: "Commodity description", type: "textarea", required: true },
    { name: "supplierOrConsignee", label: "Supplier / shipper / consignee", type: "text", required: true },
    { name: "partyAddress", label: "Supplier / consignee address", type: "text", conditional: "bring" },
    { name: "containerTruckCount", label: "Number of containers / trucks", type: "text", conditional: "bring" },
    { name: "bringClassification", label: "Classification", type: "bring-classification" },
    { name: "bringPurposes", label: "Purpose / intended use", type: "bring-purposes" },
    { name: "bringPurposeOther", label: "Other purpose (please specify)", type: "text", conditional: "bringOther" },
    { name: "ttcbwPboNumber", label: "Return from TTCBW: PBO number", type: "text", conditional: "ttcbw" },
    { name: "ttncbwPboNumber", label: "Return from TTNCBW: PBO number", type: "text", conditional: "ttncbw" },
    { name: "documentReferenceNumber", label: "Document reference number", type: "text", required: true },
    { name: "quantity", label: "Quantity", type: "text", required: true },
    { name: "unitOfMeasure", label: "Unit of measure", type: "text", required: true },
    { name: "itemDollarValues", label: "Unit / item value in USD (one value per commodity)", type: "text", required: true },
    { name: "itemPesoValues", label: "Total / item value in PHP (one value per commodity)", type: "text", required: true }
  ],
  staffFields: [
    { name: "dollarValue", label: "Previous application total in dollars", type: "text" },
    { name: "pesoValue", label: "Previous application total in pesos", type: "text" },
    { name: "controlNumber", label: "EAD control number (automatic)", type: "text", readonly: true },
    { name: "status", label: "Permit status", type: "select", options: "statuses", required: true },
    { name: "encoder", label: "Reviewed By", type: "staff" },
    { name: "recommendedBy", label: "Recommended by", type: "staff" },
    { name: "approver", label: "Approved by", type: "staff" },
    { name: "recommendedDate", label: "Date recommended", type: "date" },
    { name: "approvedDate", label: "Date approved", type: "date" },
    { name: "validUntil", label: "Date valid until", type: "date", readonly: true },
    { name: "remarks", label: "Staff remarks", type: "textarea" }
  ]
});

function renderManualPermitBringChoices(field) {
  const choices = (items, name) => items.map(({ value, label }) =>
    `<label class="manual-permit-choice"><input type="checkbox" name="${name}" value="${value}"><span>${label}</span></label>`).join("");
  if (field.type === "bring-classification") {
    return `<fieldset class="manual-permit-bring-group" data-bring-group><legend>Classification</legend>${choices(window.EAD_MANUAL_PERMIT.bringClassifications, field.name)}</fieldset>`;
  }
  return `<fieldset class="manual-permit-bring-group" data-bring-group><legend>Purpose / intended use</legend>${Object.entries(window.EAD_MANUAL_PERMIT.bringPurposes).map(([type, groups]) =>
    `<div data-bring-purpose-type="${type}">${groups.map((group) =>
      `<div class="manual-permit-choice-group"><strong>${group.label}</strong>${choices(group.options.map((value) => ({ value, label: value })), field.name)}</div>`).join("")}</div>`).join("")}</fieldset>`;
}

function renderManualPermitTransferChoices(field) {
  return `<fieldset id="manual-permit-transfer-attachment-options" class="manual-permit-bring-group manual-permit-transfer-attachments" data-manual-permit-transfer-field><legend>${field.label}</legend>${window.EAD_MANUAL_PERMIT.attachmentTypes.map((type) =>
    `<label class="manual-permit-choice"><input type="checkbox" name="${field.name}" value="${type}"><span>${type}</span></label>`).join("")}</fieldset>`;
}

function updateManualPermitTransferFields(form) {
  const isTransfer = form.elements.namedItem("permitType").value === "Transfer Notification";
  const transferType = form.elements.namedItem("transferType");
  const attachmentTypes = form.querySelector("#manual-permit-transfer-attachment-options");
  if (transferType) {
    transferType.closest("label").hidden = !isTransfer;
    transferType.disabled = !isTransfer;
    transferType.required = isTransfer &&
      !transferType.closest("label").classList.contains("manual-permit-source-choices");
  }
  if (attachmentTypes) {
    attachmentTypes.hidden = !isTransfer;
    attachmentTypes.querySelectorAll("input").forEach((input) => { input.disabled = !isTransfer; });
  }
}

function setManualPermitTransferChoices(form, record) {
  const transferType = form.elements.namedItem("transferType");
  if (transferType) transferType.value = record.transferType || "";
  const selected = String(record.transferAttachmentTypes || "").split(";").map((value) => value.trim());
  form.querySelectorAll('input[name="transferAttachmentTypes"]').forEach((input) => {
    input.checked = selected.includes(input.value);
  });
  updateManualPermitTransferFields(form);
}

function updateManualPermitBringFields(form) {
  const type = form.elements.namedItem("permitType").value;
  const isBring = type === "PBI" || type === "PBO";
  form.querySelectorAll("[data-bring-group]").forEach((group) => {
    group.hidden = !isBring;
    group.querySelectorAll("input").forEach((input) => {
      const purposeGroup = input.closest("[data-bring-purpose-type]");
      input.disabled = !isBring || Boolean(purposeGroup && purposeGroup.dataset.bringPurposeType !== type);
    });
  });
  form.querySelectorAll("[data-bring-purpose-type]").forEach((group) => { group.hidden = group.dataset.bringPurposeType !== type; });
  const selected = [...form.querySelectorAll('input[name="bringPurposes"]:checked:not(:disabled)')].map((input) => input.value);
  const visibility = {
    partyAddress: isBring,
    containerTruckCount: isBring,
    bringPurposeOther: isBring && selected.includes("Others"),
    ttcbwPboNumber: type === "PBI" && selected.includes("Return from TTCBW under PBO number"),
    ttncbwPboNumber: type === "PBI" && selected.includes("Return from TTNCBW under PBO number")
  };
  Object.entries(visibility).forEach(([name, visible]) => {
    const field = form.elements.namedItem(name);
    field.closest("label").hidden = !visible;
    field.disabled = !visible;
    if (name === "bringPurposeOther") {
      field.required = type === "PBO" && visible;
      field.closest("label").querySelector("span").textContent =
        `Other purpose (please specify)${field.required ? " *" : ""}`;
    }
  });
  form.elements.namedItem("supplierOrConsignee").closest("label").querySelector("span").textContent =
    type === "PBI" ? "Supplier / transferor name *" : type === "PBO" ? "Consignee / buyer name *" : "Supplier / shipper / consignee *";
}

function setManualPermitBringChoices(form, record) {
  ["bringClassification", "bringPurposes"].forEach((name) => {
    const selected = String(record[name] || "").split(";").map((value) => value.trim());
    form.querySelectorAll(`input[name="${name}"]`).forEach((input) => {
      const group = input.closest("[data-bring-purpose-type]");
      input.checked = selected.includes(input.value) && (!group || group.dataset.bringPurposeType === record.permitType);
    });
  });
  updateManualPermitBringFields(form);
}

function withManualPermitLocalLock(callback) {
  if (!navigator.locks) {
    throw new Error("This browser cannot safely synchronize manual permit records. Use a browser with Web Locks support.");
  }
  return navigator.locks.request("ead-manual-permit-records-v1", callback);
}

function readManualPermitLocalRecords() {
  const saved = window.localStorage.getItem(window.EAD_MANUAL_PERMIT.storageKey);
  const records = saved === null ? [] : JSON.parse(saved);
  if (!Array.isArray(records)) throw new Error("Saved manual permit records have an invalid format.");
  return records;
}

function manualPermitSequencePattern(type, year) {
  const yy = year.slice(-2);
  if (type === "PBI" || type === "PBO") return new RegExp(`^${type}-(\\d{4})-${yy}$`, "i");
  if (type === "ENGP" || type === "EXGP") return new RegExp(`^B${yy}-(\\d{4})-${type === "ENGP" ? "ENT" : "EXT"}$`, "i");
  if (type === "Transfer Notification") return new RegExp(`^${yy}-(\\d{4})-TN$`, "i");
  throw new Error("Cannot assign a control number for this permit type.");
}

function formatManualPermitControlNumber(type, year, number) {
  const sequence = String(number).padStart(4, "0");
  const yy = year.slice(-2);
  if (type === "PBI" || type === "PBO") return `${type}-${sequence}-${yy}`;
  if (type === "ENGP" || type === "EXGP") return `B${yy}-${sequence}-${type === "ENGP" ? "ENT" : "EXT"}`;
  if (type === "Transfer Notification") return `${yy}-${sequence}-TN`;
  throw new Error("Cannot assign a control number for this permit type.");
}

function readLocalManualPermitSequences() {
  const stored = window.localStorage.getItem(window.EAD_MANUAL_PERMIT.sequenceStorageKey);
  const sequences = stored === null ? {} : JSON.parse(stored);
  if (!sequences || typeof sequences !== "object" || Array.isArray(sequences)) {
    throw new Error("Saved manual permit sequences have an invalid format.");
  }
  return sequences;
}

function localManualPermitSequenceValue(sequences, key) {
  const previous = Object.prototype.hasOwnProperty.call(sequences, key) ? sequences[key] : 0;
  if (!Number.isInteger(previous) || previous < 0 || previous > 9999) {
    throw new Error("The saved manual permit sequence is invalid.");
  }
  return previous;
}

function rememberLocalManualPermitNumber(number) {
  const year = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", year: "numeric" }).format(new Date());
  for (const type of window.EAD_MANUAL_PERMIT.permitTypes) {
    const match = manualPermitSequencePattern(type, year).exec(String(number || "").trim());
    if (!match) continue;
    const sequences = readLocalManualPermitSequences();
    const key = `${year}:${type}`;
    sequences[key] = Math.max(localManualPermitSequenceValue(sequences, key), Number(match[1]));
    window.localStorage.setItem(window.EAD_MANUAL_PERMIT.sequenceStorageKey, JSON.stringify(sequences));
    return;
  }
}

function nextLocalManualPermitNumber(type, records) {
  const year = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", year: "numeric" }).format(new Date());
  const key = `${year}:${type}`;
  const sequences = readLocalManualPermitSequences();
  const previous = localManualPermitSequenceValue(sequences, key);
  const pattern = manualPermitSequencePattern(type, year);
  const highest = records.reduce((max, record) => {
    const match = pattern.exec(String(record.controlNumber || "").trim());
    return match ? Math.max(max, Number(match[1])) : max;
  }, previous);
  if (highest >= 9999) throw new Error("The yearly control number series has reached 9999. Contact the administrator.");
  sequences[key] = highest + 1;
  window.localStorage.setItem(window.EAD_MANUAL_PERMIT.sequenceStorageKey, JSON.stringify(sequences));
  return formatManualPermitControlNumber(type, year, highest + 1);
}

function manualPermitUsesRecommendation(permitType) {
  return ["PBI", "PBO", "Transfer Notification"].includes(permitType);
}

function calculateManualPermitValidUntil(startDate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return "";
  const date = new Date(`${startDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== startDate) return "";
  date.setUTCDate(date.getUTCDate() + 29);
  return date.getUTCFullYear() <= 9999 ? date.toISOString().slice(0, 10) : "";
}

function getManualPermitPurposes(permitType) {
  if (permitType === "Transfer Notification") return window.EAD_MANUAL_PERMIT.transferPurposes;
  if (permitType === "ENGP") return window.EAD_MANUAL_PERMIT.entryGatePassPurposes;
  if (permitType === "EXGP") return window.EAD_MANUAL_PERMIT.exitGatePassPurposes;
  return [];
}

function updateManualPermitPurposeFields(form) {
  const permitType = form.elements.namedItem("permitType").value;
  const purposes = getManualPermitPurposes(permitType);
  const purpose = form.elements.namedItem("purpose");
  const other = form.elements.namedItem("purposeOther");
  if (purpose.dataset.permitType !== permitType) {
    purpose.replaceChildren(new Option("Select purpose", ""));
    purposes.forEach((value) => purpose.add(new Option(value, value)));
    purpose.dataset.permitType = permitType;
    other.value = "";
  }
  const hasPurpose = purposes.length > 0;
  const isOther = hasPurpose && purpose.value === "Other";
  purpose.closest("label").hidden = !hasPurpose;
  purpose.disabled = !hasPurpose;
  purpose.required = hasPurpose;
  other.closest("label").hidden = !isOther;
  other.disabled = !isOther;
  other.required = isOther;
}
