const scrapTraderConfig = window.EAD_SCRAP_TRADER;
const scrapTraderForm = document.querySelector("#scrap-trader-client-form");
const scrapTraderFields = document.querySelector("#scrap-trader-fields");
const scrapTraderRequirements = document.querySelector("#scrap-trader-requirements");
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
      : `<input name="${field.name}" type="${field.type}"${required}${field.type === "number" ? ' min="0" step="0.01"' : ""} autocomplete="off">`;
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
  updateScrapTraderRequirementVisibility();
}

function updateScrapTraderRequirementVisibility() {
  scrapTraderConfig.requirements.forEach((requirement) => {
    const row = scrapTraderRequirements.querySelector(`[data-requirement-id="${requirement.id}"]`);
    const applicable = isScrapTraderRequirementApplicable(requirement);
    row.hidden = !applicable;
    const checkbox = row.querySelector('input[type="checkbox"]');
    checkbox.disabled = !applicable;
    if (!applicable) checkbox.checked = false;
  });
}

function localScrapTraderNumber(records) {
  const year = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", year: "2-digit" }).format(new Date());
  const stored = localStorage.getItem(scrapTraderConfig.sequenceStorageKey);
  const sequences = stored ? JSON.parse(stored) : {};
  if (!sequences || typeof sequences !== "object" || Array.isArray(sequences)) throw new Error("Saved preview application numbers have an invalid format.");
  const pattern = new RegExp(`^PREVIEW-(\\d{4})-${year}$`);
  const highest = records.reduce((max, record) => {
    const match = pattern.exec(String(record.applicationNumber || ""));
    return match ? Math.max(max, Number(match[1])) : max;
  }, Number(sequences[year] || 0));
  if (!Number.isInteger(highest) || highest < 0 || highest >= 9999) throw new Error("The preview application number series has reached its limit.");
  sequences[year] = highest + 1;
  localStorage.setItem(scrapTraderConfig.sequenceStorageKey, JSON.stringify(sequences));
  return `PREVIEW-${String(highest + 1).padStart(4, "0")}-${year}`;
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
    const submitted = applicable && formData.has(`document_${requirement.id}`);
    return {
      id: requirement.id,
      status: !applicable ? "Not Applicable" : requirement.id === "applicationForm" || submitted ? "Submitted" : "Pending",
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

function setScrapTraderConfirmation(message, isError = false) {
  scrapTraderConfirmation.textContent = message;
  scrapTraderConfirmation.classList.add("is-visible");
  scrapTraderConfirmation.classList.toggle("is-error", isError);
}

renderScrapTraderFields();
renderScrapTraderRequirements();
scrapTraderForm.addEventListener("change", (event) => {
  if (["ownershipType", "applicationType", "hazardousWaste", "tsdFacility", "environmentalClearanceDate"].includes(event.target.name)) {
    updateScrapTraderRequirementVisibility();
  }
});

scrapTraderForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = scrapTraderForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const record = createScrapTraderApplication(new FormData(scrapTraderForm));
    if (window.EAD_SHEETS_API_URL) {
      const saved = await window.EADSheets.send("submitScrapTraderApplication", { record });
      if (!saved?.recordId || !saved?.applicationNumber) throw new Error("The server did not confirm the application number.");
      setScrapTraderConfirmation(`Application received. Reference number: ${saved.applicationNumber}. Current status: ${saved.applicationStatus}. Keep this reference for inquiries.`);
    } else {
      let records = [];
      const existing = localStorage.getItem(scrapTraderConfig.storageKey);
      if (existing) records = JSON.parse(existing);
      if (!Array.isArray(records)) throw new Error("Saved preview applications have an invalid format.");
      record.recordId = crypto.randomUUID();
      record.applicationNumber = localScrapTraderNumber(records);
      records.push(record);
      localStorage.setItem(scrapTraderConfig.storageKey, JSON.stringify(records));
      setScrapTraderConfirmation(`Preview application saved in this browser only. Reference number: ${record.applicationNumber}. It is not shared with EAD staff.`);
    }
    scrapTraderForm.querySelectorAll("input, select, textarea, button").forEach((control) => { control.disabled = true; });
  } catch (error) {
    setScrapTraderConfirmation(error instanceof Error ? error.message : "The application could not be submitted. Please try again.", true);
    button.disabled = false;
  }
});