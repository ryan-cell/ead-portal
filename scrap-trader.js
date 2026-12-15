const scrapTraderConfig = window.EAD_SCRAP_TRADER;
const scrapTraderForm = document.querySelector("#scrap-trader-client-form");
const scrapTraderFields = document.querySelector("#scrap-trader-fields");
const scrapTraderRequirements = document.querySelector("#scrap-trader-requirements");
const scrapTraderUploads = document.querySelector("#scrap-trader-uploads");
const scrapTraderConfirmation = document.querySelector("#scrap-trader-confirmation");

function escapeScrapTraderHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function scrapTraderInputMarkup(field) {
  const required = field.required ? " required" : "";
  if (field.type === "checkboxes") {
    return `<fieldset class="scrap-check-section"><legend>${escapeScrapTraderHtml(field.label)}${required ? '<span class="required-marker">*</span>' : ""}</legend><div class="scrap-check-grid">${scrapTraderConfig[field.options].map((option) => `<label class="scrap-check-option"><input type="checkbox" name="${field.name}" value="${escapeScrapTraderHtml(option)}"><span>${escapeScrapTraderHtml(option)}</span></label>`).join("")}</div></fieldset>`;
  }
  if (field.type === "checkbox") {
    return `<label class="scrap-check-option"><input type="checkbox" name="${field.name}"><span>${escapeScrapTraderHtml(field.label)}</span></label>`;
  }
  const input = field.type === "select"
    ? `<select name="${field.name}"${required}><option value="">Select ${escapeScrapTraderHtml(field.label.toLowerCase())}</option>${scrapTraderConfig[field.options].map((option) => `<option value="${escapeScrapTraderHtml(option)}">${escapeScrapTraderHtml(option)}</option>`).join("")}</select>`
    : field.type === "textarea"
      ? `<textarea name="${field.name}" rows="3"${required}></textarea>`
      : `<input name="${field.name}" type="${field.type}"${required}${field.type === "number" ? ' min="0" step="0.01"' : ""}${field.placeholder ? ` placeholder="${escapeScrapTraderHtml(field.placeholder)}"` : ""}${field.pattern ? ` pattern="${escapeScrapTraderHtml(field.pattern)}"` : ""} autocomplete="off">`;
  return `<label class="request-field${field.wide ? " wide" : ""}"><span>${escapeScrapTraderHtml(field.label)}${field.required ? '<span class="required-marker" aria-hidden="true">*</span>' : ""}</span>${input}</label>`;
}

function renderScrapTraderFields() {
  const groups = [...new Set(scrapTraderConfig.fields.map((field) => field.group))];
  scrapTraderFields.innerHTML = groups.map((group) => {
    const fields = scrapTraderConfig.fields.filter((field) => field.group === group);
    return `<section class="scrap-form-section"><div class="scrap-section-heading"><div><p class="eyebrow">APPLICATION DETAILS</p><h2>${escapeScrapTraderHtml(group)}</h2></div></div><div class="scrap-form-grid">${fields.map(scrapTraderInputMarkup).join("")}</div></section>`;
  }).join("");
}

function isScrapTraderRequirementApplicable(requirement, form = scrapTraderForm) {
  if (requirement.conditional === "corporation") return form.elements.namedItem("ownershipType").value === "Corporation";
  if (requirement.conditional === "renewal") return form.elements.namedItem("applicationType").value === "Renewal";
  if (requirement.conditional === "hazardousWaste") return form.elements.namedItem("hazardousWaste").checked;
  if (requirement.conditional === "tsdFacility") return form.elements.namedItem("tsdFacility").checked;
  if (requirement.conditional === "oldEnvironmentalClearance") {
    const clearanceDate = form.elements.namedItem("environmentalClearanceDate").value;
    if (!clearanceDate) return false;
    const cutoff = new Date();
    cutoff.setFullYear(cutoff.getFullYear() - 1);
    return new Date(`${clearanceDate}T00:00:00`) < cutoff;
  }
  return true;
}

function renderScrapTraderRequirements() {
  const groups = [...new Set(scrapTraderConfig.requirements.map((requirement) => requirement.category))];
  scrapTraderRequirements.innerHTML = groups.map((group) =>
    `<h3 class="scrap-requirement-group-title">${escapeScrapTraderHtml(group)} requirements</h3>${scrapTraderConfig.requirements.filter((requirement) => requirement.category === group).map((requirement) => `
      <div class="scrap-requirement-row" data-requirement-id="${requirement.id}">
        <label><input type="checkbox" name="document_${requirement.id}"${requirement.id === "applicationForm" ? " checked disabled" : ""}><span>${escapeScrapTraderHtml(requirement.label)}</span></label>
        ${requirement.annual ? `<label class="scrap-expiry-field"><span>Valid until</span><input type="date" name="expiry_${requirement.id}" aria-label="Business permit expiry date"></label>` : ""}
      </div>`).join("")}`).join("");
  scrapTraderUploads.innerHTML = scrapTraderConfig.requirements.filter((item) => item.category === "General").map((requirement) =>
    `<label class="scrap-upload-field" data-upload-requirement="${requirement.id}"><span>${escapeScrapTraderHtml(requirement.label)} <span class="required-marker" aria-hidden="true">*</span></span><input type="file" name="upload_${requirement.id}" accept="image/jpeg,image/png,application/pdf" multiple required></label>`
  ).join("");
  updateScrapTraderRequirementVisibility();
}

function updateScrapTraderRequirementVisibility() {
  scrapTraderConfig.requirements.forEach((requirement) => {
    const row = scrapTraderRequirements.querySelector(`[data-requirement-id="${requirement.id}"]`);
    const applicable = isScrapTraderRequirementApplicable(requirement);
    row.hidden = !applicable || !requirement.annual;
    const checkbox = scrapTraderForm.elements.namedItem(`document_${requirement.id}`);
    const paperLabel = scrapTraderForm.querySelector(`[data-page-two-requirement="${requirement.id}"]`);
    if (paperLabel) paperLabel.hidden = !applicable;
    checkbox.disabled = !applicable || requirement.category === "General";
    if (!applicable) checkbox.checked = false;
    const upload = scrapTraderUploads.querySelector(`[data-upload-requirement="${requirement.id}"]`);
    if (upload) {
      upload.hidden = !applicable;
      const input = upload.querySelector("input");
      input.disabled = !applicable;
      input.required = applicable;
      checkbox.checked = applicable && input.files.length > 0;
    }
  });
}

function localScrapTraderNumber(records) {
  const year = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", year: "2-digit" }).format(new Date());
  const stored = localStorage.getItem(scrapTraderConfig.sequenceStorageKey);
  const sequences = stored ? JSON.parse(stored) : {};
  if (!sequences || typeof sequences !== "object" || Array.isArray(sequences)) throw new Error("Saved preview application numbers have an invalid format.");
  const pattern = new RegExp(`^STC-(\\d{4})-${year}$`);
  const highest = records.reduce((max, record) => {
    const match = pattern.exec(String(record.applicationNumber || ""));
    return match ? Math.max(max, Number(match[1])) : max;
  }, Number(sequences[year] || 0));
  if (!Number.isInteger(highest) || highest < 0 || highest >= 9999) throw new Error("The preview application number series has reached its limit.");
  sequences[year] = highest + 1;
  localStorage.setItem(scrapTraderConfig.sequenceStorageKey, JSON.stringify(sequences));
  return `STC-${String(highest + 1).padStart(4, "0")}-${year}`;
}

function createScrapTraderApplication(formData) {
  const record = {};
  scrapTraderConfig.fields.forEach((field) => {
    if (field.type === "checkboxes") record[field.name] = formData.getAll(field.name).map((value) => String(value));
    else if (field.type === "checkbox") record[field.name] = formData.has(field.name);
    else record[field.name] = String(formData.get(field.name) || "").trim();
  });
  if (!record.scrapMaterials.length) throw new Error("Select at least one type of scrap material.");
  if (record.scrapMaterials.includes("Others") && !record.scrapMaterialsOther) {
    throw new Error("Specify the other scrap material selected.");
  }
  record.requirements = scrapTraderConfig.requirements.map((requirement) => {
    const applicable = isScrapTraderRequirementApplicable(requirement);
    const submitted = applicable && (requirement.category === "General"
      ? scrapTraderForm.elements.namedItem(`upload_${requirement.id}`).files.length > 0
      : formData.has(`document_${requirement.id}`));
    return {
      id: requirement.id,
      status: !applicable ? "Not Applicable" : submitted ? "Submitted" : "Pending",
      dateSubmitted: submitted ? new Date().toISOString().slice(0, 10) : "",
      validUntil: submitted ? String(formData.get(`expiry_${requirement.id}`) || "") : "",
      remarks: ""
    };
  });
  const requiredRequirements = record.requirements.filter((requirement) => requirement.status !== "Not Applicable");
  record.requirementsSummary = `${requiredRequirements.filter((requirement) => requirement.status === "Submitted").length} of ${requiredRequirements.length} submitted`;
  record.applicationStatus = requiredRequirements.every((requirement) => requirement.status === "Submitted")
    ? "FOR REVIEW"
    : "PENDING REQUIREMENTS";
  record.workflow = scrapTraderConfig.workflowStages.map((stage, index) => ({
    stage,
    status: index === 0 ? "Completed" : "Pending",
    assignedTo: "",
    date: index === 0 ? new Date().toISOString() : "",
    remarks: ""
  }));
  record.declarationAccepted = formData.has("declarationAccepted");
  record.submittedAt = new Date().toISOString();
  record.applicationDate = record.submittedAt.slice(0, 10);
  return record;
}

async function readScrapTraderUploads() {
  const files = scrapTraderConfig.requirements.filter((item) => item.category === "General" && isScrapTraderRequirementApplicable(item))
    .flatMap((item) => [...scrapTraderForm.elements.namedItem(`upload_${item.id}`).files].map((file) => ({ file, requirementId: item.id })));
  if (!files.length || files.length > 30) throw new Error("Select no more than 30 requirement files.");
  if (files.some(({ file }) => !file.size || !["image/jpeg", "image/png", "application/pdf"].includes(file.type))) {
    throw new Error("Requirement files must be non-empty JPEG, PNG, or PDF files.");
  }
  if (files.reduce((total, { file }) => total + file.size, 0) > 8 * 1024 * 1024) throw new Error("Requirement files must be 8 MB or less combined.");
  return Promise.all(files.map(({ file, requirementId }) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const data = String(reader.result).split(",")[1];
      const prefix = atob(data.slice(0, 12));
      const valid = file.type === "image/jpeg" ? prefix.startsWith("\xff\xd8\xff")
        : file.type === "image/png" ? prefix.startsWith("\x89PNG\r\n\x1a\n") : prefix.startsWith("%PDF-");
      if (!valid) return reject(new Error(`File "${file.name}" does not match its file type.`));
      resolve({ requirementId, type: file.type, data });
    };
    reader.onerror = () => reject(new Error(`Could not read file "${file.name}".`));
    reader.onabort = () => reject(new Error(`Reading file "${file.name}" was interrupted.`));
    reader.readAsDataURL(file);
  })));
}

function setScrapTraderConfirmation(message, isError = false) {
  scrapTraderConfirmation.textContent = message;
  scrapTraderConfirmation.classList.add("is-visible");
  scrapTraderConfirmation.classList.toggle("is-error", isError);
}

renderScrapTraderFields();
renderScrapTraderRequirements();
scrapTraderForm.addEventListener("change", (event) => {
  if (event.target.name.startsWith("upload_") || ["ownershipType", "applicationType", "hazardousWaste", "tsdFacility", "environmentalClearanceDate"].includes(event.target.name)) {
    updateScrapTraderRequirementVisibility();
  }
});

scrapTraderForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = scrapTraderForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const record = createScrapTraderApplication(new FormData(scrapTraderForm));
    const uploads = await readScrapTraderUploads();
    if (window.EAD_SHEETS_API_URL) {
      const saved = await window.EADSheets.send("submitScrapTraderApplication", { record, uploads });
      if (!saved?.recordId || !saved?.applicationNumber) throw new Error("The server did not confirm the application number.");
      const confirmed = saved.requirements?.reduce((total, item) => total + (item.attachmentIds?.length || 0), 0) === uploads.length;
      setScrapTraderConfirmation(confirmed
        ? `Application received. Reference number: ${saved.applicationNumber}. Current status: ${saved.applicationStatus}. Keep this reference for inquiries.`
        : `Application ${saved.applicationNumber} was submitted, but document storage was not confirmed. Contact EAD; do not resubmit.`, !confirmed);
    } else {
      let records = [];
      const existing = localStorage.getItem(scrapTraderConfig.storageKey);
      if (existing) records = JSON.parse(existing);
      if (!Array.isArray(records)) throw new Error("Saved preview applications have an invalid format.");
      record.recordId = crypto.randomUUID();
      record.applicationNumber = localScrapTraderNumber(records);
      record.requirements.forEach((item) => { item.attachmentPhotos = uploads.filter((upload) => upload.requirementId === item.id); });
      records.push(record);
      localStorage.setItem(scrapTraderConfig.storageKey, JSON.stringify(records));
      setScrapTraderConfirmation(`Preview application saved in this browser only. Reference number: ${record.applicationNumber}. It is not shared with EAD staff.`);
    }
    const applicationDateDisplay = scrapTraderForm.querySelector("#scrap-trader-application-date-display");
    if (applicationDateDisplay) applicationDateDisplay.value = record.applicationDate;
    scrapTraderForm.querySelectorAll("input, select, textarea, button").forEach((control) => { control.disabled = true; });
  } catch (error) {
    setScrapTraderConfirmation(error instanceof Error ? error.message : "The application could not be submitted. Please try again.", true);
    button.disabled = false;
  }
});