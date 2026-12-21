const requestHeaders = window.EAD_FAB_EXAMINATION.headers;
const requestRows = window.EAD_FAB_EXAMINATION.rows;
const requestFieldContainer = document.querySelector("#request-fields");
const requestForm = document.querySelector("#public-examination-form");
const requestConfirmation = document.querySelector("#request-confirmation");
const { shipmentTypes, ports, serviceLocations } = window.EAD_EXAMINATION_FORM;
const internalOnlyFieldNames = new Set([
  "time attended",
  "time finished",
  "attended by",
  "time received",
  "time released",
  "date tagged",
  "time tagged",
  "status",
  "remarks, if any"
]);
const companies = [...new Set(requestRows.map((row) => row[3].trim()).filter(Boolean))]
  .sort((left, right) => left.localeCompare(right));
const brokerages = [...new Set(requestRows.map((row) => row[4].trim()).filter(Boolean))]
  .sort((left, right) => left.localeCompare(right));

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function createField(label, control, required = false) {
  const requiredMarker = required ? `<span class="required-marker" aria-hidden="true">*</span>` : "";
  return `<label class="request-field"><span>${escapeHtml(label)}${requiredMarker}</span>${control}</label>`;
}

function createSelect(name, placeholder, options, required = false) {
  const requiredAttribute = required ? " required" : "";
  return `<select name="${name}"${requiredAttribute}><option value="">${escapeHtml(placeholder)}</option>${options.map((option) => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`).join("")}</select>`;
}

function createYesNoField(name, label) {
  return `<fieldset class="request-radio-field"><legend>${escapeHtml(label)}<span class="required-marker" aria-hidden="true">*</span></legend><div class="request-radio-options"><label><input type="radio" name="${name}" value="Yes" required> Yes</label><label><input type="radio" name="${name}" value="No" required> No</label></div></fieldset>`;
}

function renderRequestForm() {
  const emailField = createField(
    "Client Email",
    '<input name="clientEmail" type="email" autocomplete="email" required>',
    true
  );
  const arrivalField = createField(
    "Time of arrival/departure",
    '<input name="arrivalDepartureTime" type="text" placeholder="e.g. 1:30 PM" autocomplete="off" required>',
    true
  );
  const documentCountField = createField(
    "Number of documents",
    '<input name="documentCount" type="number" readonly aria-describedby="document-count-note"><small id="document-count-note">Calculated from entered permit numbers.</small>'
  );
  const fieldOrder = window.EAD_EXAMINATION_FORM.fieldOrder(requestHeaders);
  const recordFields = fieldOrder.map((index) => {
    const label = requestHeaders[index];
    if ((index >= 15 && index <= 18) || index === 23 || internalOnlyFieldNames.has(label.trim().toLowerCase())) return "";
    const fieldName = `column${index}`;
    const fieldLabel = label.trim() || `Column ${String.fromCharCode(65 + index)}`;
    let control;
    let required = false;

    if (index === 0) {
      control = `<input name="${fieldName}" type="date" readonly>`;
    } else if (index === 1) {
      control = `<input name="${fieldName}" type="text" readonly>`;
    } else if (index === 2) {
      control = `<input name="${fieldName}" type="text" placeholder="Assigned automatically on submission" readonly aria-describedby="control-number-note">`;
    } else if (index === 3) {
      control = createSelect(fieldName, "Select company", companies, true);
      required = true;
    } else if (index === 4) {
      control = createSelect(fieldName, "Select brokerage/forwarder", brokerages, true);
      required = true;
    } else if (index === 8) {
      return "";
    } else if (index === 7) {
      return createYesNoField(fieldName, "Co-load shipment");
    } else if (index === 9) {
      return `<div class="request-field permit-numbers"><span>Permits and shipment types<span class="required-marker" aria-hidden="true">*</span></span><div id="permit-number-list"></div><button type="button" class="request-secondary-button" id="add-permit-number">+ Add permit</button></div>`;
    } else if (index === 10) {
      return createYesNoField(fieldName, "Partial transaction");
    } else if (index === 12) {
      return `<label class="request-field" id="request-port-field" hidden><span>Port of loading/discharge<span class="required-marker" aria-hidden="true">*</span></span>${createSelect(fieldName, "Select port", ports, true)}</label><label class="request-field" id="other-port-field" hidden><span>Other port<span class="required-marker" aria-hidden="true">*</span></span><input name="otherPort" type="text" autocomplete="off"></label>`;
    } else if (index === 13) {
      return `<label class="request-field" id="transhipment-field" hidden><span>Transhipment number<span class="required-marker" aria-hidden="true">*</span></span><input name="${fieldName}" type="text" autocomplete="off"></label>`;
    } else if (index === 14) {
      return `<div class="request-field truck-count-field"><span>Number of trucks<span class="required-marker" aria-hidden="true">*</span></span><div class="truck-count-grid"><label><span>LCL</span><input name="lclCount" type="number" min="0" max="100000" step="1" value="0" inputmode="numeric"></label><label><span>20 footer</span><input name="20FootCount" type="number" min="0" max="100000" step="1" value="0" inputmode="numeric"></label><label><span>40 footer</span><input name="40FootCount" type="number" min="0" max="100000" step="1" value="0" inputmode="numeric"></label><label><span>45 footer</span><input name="45FootCount" type="number" min="0" max="100000" step="1" value="0" inputmode="numeric"></label></div></div>`;
    } else if (index === 19) {
      return createField("Vessel name (if applicable)", `<input name="${fieldName}" type="text" autocomplete="off">`);
    } else if (index === 20) {
      return createField("Total number of trucks", `<input name="${fieldName}" type="number" readonly>`);
    } else if (index === 21) {
      return `${createField("Service required at", createSelect(fieldName, "Select service location", serviceLocations.filter((location) => location !== "Other"), true), true)}${createField("Date", '<input name="examinationDate" type="date" required autocomplete="off">', true)}`;
    } else if (index === 22) {
      control = `<input name="${fieldName}" type="text" placeholder="e.g. 1:30 PM" autocomplete="off" required>`;
      required = true;
    } else {
      required = index !== 11;
      control = `<input name="${fieldName}" type="text" autocomplete="off"${required ? " required" : ""}>`;
    }

    const note = index === 2 ? '<small id="control-number-note">Assigned automatically when you submit.</small>' : "";
    return `${createField(fieldLabel, control, required)}${note}`;
  });

  const clientFieldIndexes = new Set([0, 1, 3, 4, 5, 6]);
  const documentFieldIndexes = [9, 7, 10, 11, 14, 20, 19, 12, 13];
  const clientRecordFields = recordFields.filter((_, position) => clientFieldIndexes.has(fieldOrder[position])).join("");
  const documentRecordFields = documentFieldIndexes.map((index) =>
    `${index === 11 ? documentCountField : ""}${recordFields[fieldOrder.indexOf(index)]}`
  ).join("");
  const otherRecordFields = recordFields.filter((_, position) =>
    ![2, 21, 22].includes(fieldOrder[position]) && !clientFieldIndexes.has(fieldOrder[position]) && !documentFieldIndexes.includes(fieldOrder[position])
  ).join("");
  const serviceFields = `${recordFields[fieldOrder.indexOf(21)]}${recordFields[fieldOrder.indexOf(22)]}`;
  requestFieldContainer.innerHTML = `<div class="request-control-number">${recordFields[fieldOrder.indexOf(2)]}</div><fieldset class="examination-section examination-client-section"><legend>Client and filing details</legend><div class="request-fields">${emailField}${arrivalField}${clientRecordFields}</div></fieldset><fieldset class="examination-section examination-document-section"><legend>Document details</legend><div class="request-fields">${documentRecordFields}</div></fieldset>${otherRecordFields}<div class="examination-service-fields">${serviceFields}</div>`;
  addPermitNumber();
  updateFiledDateTime();
  updateTruckCounts();
  updateConditionalFields();
}

function addPermitNumber() {
  const list = document.querySelector("#permit-number-list");
  list.insertAdjacentHTML("beforeend", `<div class="permit-number-row"><label><span>Permit number</span><input name="permitNumber" type="text" autocomplete="off" required><small></small></label><label><span>Type of shipment</span>${createSelect("permitShipmentType", "Select shipment type", shipmentTypes, true)}</label><button type="button" class="request-secondary-button" data-remove-permit>Remove</button></div>`);
  updatePermitNumberRows();
}

function updatePermitNumberRows() {
  const rows = document.querySelectorAll(".permit-number-row");
  rows.forEach((row, index) => {
    const input = row.querySelector("input");
    input.setAttribute("aria-label", `Permit number ${index + 1}`);
    row.querySelector("select").setAttribute("aria-label", `Shipment type for permit ${index + 1}`);
    const button = row.querySelector("button");
    button.hidden = rows.length === 1;
    button.setAttribute("aria-label", `Remove permit number ${index + 1}`);
  });
}

function validatePermitNumbers() {
  const rows = [...document.querySelectorAll(".permit-number-row")];
  const numbers = rows.map((row) => row.querySelector("input").value.trim().toUpperCase());
  requestForm.elements.namedItem("documentCount").value = String(numbers.filter(Boolean).length);
  rows.forEach((row, index) => {
    const input = row.querySelector("input");
    const type = row.querySelector("select").value;
    const example = window.EAD_EXAMINATION_FORM.permitExamples[type];
    row.querySelector("small").textContent = example ? `Examples: ${example}` : "Select a shipment type to see its permit formats.";
    const duplicate = numbers[index] && numbers.indexOf(numbers[index]) !== index;
    const invalid = numbers[index] && type && !window.EAD_EXAMINATION_FORM.validPermitNumber(numbers[index], type);
    input.setCustomValidity(duplicate ? "Enter each permit number only once." : invalid ? `Enter a valid ${type} permit number. Examples: ${example}.` : "");
  });
}

function updateFiledDateTime() {
  const filed = window.EAD_EXAMINATION_FORM.filedDateTime();
  requestForm.elements.namedItem("column0").value = filed.date;
  requestForm.elements.namedItem("column1").value = window.EAD_EXAMINATION_FORM.formatTime(filed.time);
}

function updateTruckCounts() {
  const names = ["lclCount", "20FootCount", "40FootCount", "45FootCount"];
  const total = names.reduce((sum, name) => {
    const value = Number(requestForm.elements.namedItem(name)?.value || 0);
    return sum + (Number.isInteger(value) && value > 0 ? value : 0);
  }, 0);
  const vesselName = requestForm.elements.namedItem("column19")?.value.trim();
  const totalField = requestForm.elements.namedItem("column20");
  if (totalField) totalField.value = String(total);
  names.forEach((name) => {
    const input = requestForm.elements.namedItem(name);
    if (input) input.setCustomValidity(total === 0 && !vesselName ? "Enter at least one truck count or a vessel name." : "");
  });
}

function updateConditionalFields() {
  const portField = requestForm.elements.namedItem("column12");
  const port = portField.value;
  const showPort = [...requestForm.querySelectorAll('[name="permitShipmentType"]')]
    .some((select) => window.EAD_EXAMINATION_FORM.requiresPort(select.value));
  const otherPort = requestForm.elements.namedItem("otherPort");
  const transhipment = requestForm.elements.namedItem("column13");
  const showOtherPort = showPort && port === "Other";
  const showTranshipment = showPort && (showOtherPort ? otherPort.value.trim().toUpperCase() : port) === "SUBIC";
  [[portField, "request-port-field", showPort], [otherPort, "other-port-field", showOtherPort],
    [transhipment, "transhipment-field", showTranshipment]
  ].forEach(([input, id, visible]) => {
    document.getElementById(id).hidden = !visible;
    input.required = visible;
    input.disabled = !visible;
  });
}

if (window.EAD_SHEETS_API_URL) {
  document.querySelector("#request-form-notice").textContent =
    "Submitting assigns your control number, records your request, and emails you a printable PDF. No EAD approval is required.";
}

requestForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  document.querySelector("#request-barcode-panel").hidden = true;
  uppercaseFormText(requestForm);
  updateTruckCounts();
  validatePermitNumbers();
  if (!requestForm.reportValidity()) return;
  const arrivalDepartureTime = requestForm.elements.namedItem("arrivalDepartureTime");
  if (!window.EAD_EXAMINATION_FORM.validateTimeField(arrivalDepartureTime)) {
    arrivalDepartureTime.reportValidity();
    return;
  }
  window.EAD_EXAMINATION_FORM.formatTimeField(arrivalDepartureTime);
  const requestTime = requestForm.elements.namedItem("column22");
  if (!window.EAD_EXAMINATION_FORM.validateTimeField(requestTime)) {
    requestTime.reportValidity();
    return;
  }
  window.EAD_EXAMINATION_FORM.formatTimeField(requestTime);
  const emptyText = [...requestForm.querySelectorAll("input[required]:not(:disabled)")].find((input) =>
    ["text", "email", "tel"].includes(input.type) && !input.value.trim()
  );
  if (emptyText) {
    emptyText.setCustomValidity("Enter a value for this field.");
    emptyText.reportValidity();
    emptyText.setCustomValidity("");
    return;
  }
  const submitButton = requestForm.querySelector(".submit-request");
  let popupMessage = "";
  submitButton.disabled = true;
  submitButton.textContent = "Submitting...";
  if (window.EAD_SHEETS_API_URL) {
    updateFiledDateTime();
    const formData = new FormData(requestForm);
    const fields = requestHeaders.map((_, index) => String(formData.get(`column${index}`) ?? "").trim());
    while (fields.length < 37) fields.push("");
    fields[1] = window.EAD_EXAMINATION_FORM.parseTime(fields[1]);
    fields[22] = window.EAD_EXAMINATION_FORM.parseTime(fields[22]);
    try {
      const permits = [...document.querySelectorAll(".permit-number-row")].map((row) => ({
        number: row.querySelector("input").value.trim().toUpperCase(),
        shipmentType: row.querySelector("select").value
      }));
      fields[8] = permits[0].shipmentType;
      fields[9] = permits[0].number;
      fields[12] = fields[12] === "Other" ? String(formData.get("otherPort") ?? "").trim() : fields[12];
      fields[14] = String(formData.get("lclCount") ?? "").trim();
      fields[15] = String(formData.get("20FootCount") ?? "").trim();
      fields[16] = String(formData.get("40FootCount") ?? "").trim();
      fields[17] = String(formData.get("45FootCount") ?? "").trim();
      fields[19] = String(formData.get("column19") ?? "").trim();
      fields[18] = fields[19] ? "1" : "";
      fields[20] = String(
        [14, 15, 16, 17].reduce((sum, index) => sum + (Number(fields[index]) || 0), 0)
      );
      fields[34] = window.EAD_EXAMINATION_FORM.parseTime(String(formData.get("arrivalDepartureTime") ?? "").trim()) || "";
      fields[35] = String(formData.get("documentCount") ?? "").trim();
      fields[36] = String(formData.get("examinationDate") ?? "").trim();
      const result = await window.EADSheets.send("submitRequest", {
        clientEmail: String(formData.get("clientEmail") ?? "").trim(),
        fields,
        permits
      });
      requestForm.elements.namedItem("column2").value = result.controlNumber;
      const confirmed = [7, 8].includes(result.requestVersion) && result.permitCount === permits.length;
      const pdfConfirmed = result.requestVersion === 8;
      if (confirmed) {
        document.querySelector("#request-barcode-code").innerHTML = window.EADBarcode.toSvg(result.controlNumber);
        document.querySelector("#request-barcode-reference").textContent = result.controlNumber;
        document.querySelector("#request-barcode-panel").hidden = false;
      }
      requestConfirmation.textContent = !confirmed
        ? `Your request was submitted with control number ${result.controlNumber}, but the server did not confirm all request details. Contact EAD with this number; do not resubmit. An administrator must update the backend.`
        : !pdfConfirmed
        ? `Your request was submitted with control number ${result.controlNumber}, but the server did not send a printable PDF. Contact EAD with this number; do not resubmit. An administrator must update the backend.`
        : result.emailSent
        ? `Your request was submitted successfully. Your control number is ${result.controlNumber}. A printable PDF was emailed to ${formData.get("clientEmail")}. No EAD approval is required.`
        : `Your request was submitted successfully. Your control number is ${result.controlNumber}. However, the PDF or confirmation email could not be sent. Please save this control number and contact EAD; do not resubmit. No EAD approval is required.`;
      popupMessage = !confirmed
        ? "Your request was submitted, but the server did not confirm all request details. Contact EAD with your control number; do not resubmit."
        : !pdfConfirmed
        ? "Your request was submitted, but the server did not send a printable PDF. Contact EAD with your control number; do not resubmit."
        : result.emailSent
        ? "Your request has been submitted successfully and the printable PDF was emailed."
        : "Your request has been submitted successfully, but the PDF or confirmation email could not be sent. Please save your control number and contact EAD; do not resubmit.";
    } catch (error) {
      requestConfirmation.textContent = `Your request could not be confirmed: ${error.message} If the save was uncertain or timed out, contact EAD before submitting again.`;
    }
  } else {
    requestConfirmation.textContent = "Preview mode only: your request was not sent or saved, so no control number or barcode was issued. Connect the Google Sheets backend to enable official submissions.";
    popupMessage = "Preview mode only. Your request was not sent or saved, so no control number or barcode was issued.";
  }
  submitButton.disabled = false;
  submitButton.textContent = "Submit examination request";
  requestConfirmation.classList.add("is-visible");
  requestConfirmation.scrollIntoView({ behavior: "smooth", block: "nearest" });
  if (popupMessage) window.alert(popupMessage);
});

renderRequestForm();
validatePermitNumbers();
document.querySelector("#add-permit-number").addEventListener("click", () => {
  addPermitNumber();
  validatePermitNumbers();
});
document.querySelector("#permit-number-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-permit]");
  if (button && document.querySelectorAll(".permit-number-row").length > 1) {
    button.closest(".permit-number-row").remove();
    updatePermitNumberRows();
    validatePermitNumbers();
    updateConditionalFields();
  }
});
requestForm.addEventListener("input", (event) => {
  if (event.isComposing) return;
  uppercaseTextInput(event.target);
  if (event.target.name === "permitNumber") validatePermitNumbers();
  if (["lclCount", "20FootCount", "40FootCount", "45FootCount", "column19"].includes(event.target.name)) updateTruckCounts();
});
requestForm.addEventListener("compositionend", (event) => {
  uppercaseTextInput(event.target);
  if (event.target.name === "permitNumber") validatePermitNumbers();
});
requestForm.addEventListener("change", (event) => {
  uppercaseTextInput(event.target);
  validatePermitNumbers();
  updateConditionalFields();
});
requestForm.elements.namedItem("column22").addEventListener("input", (event) => {
  window.EAD_EXAMINATION_FORM.validateTimeField(event.target);
});
requestForm.elements.namedItem("column22").addEventListener("blur", (event) => {
  window.EAD_EXAMINATION_FORM.formatTimeField(event.target);
});
requestForm.elements.namedItem("otherPort").addEventListener("input", updateConditionalFields);
