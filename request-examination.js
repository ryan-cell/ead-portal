const requestHeaders = window.EAD_FAB_EXAMINATION.headers;
const requestRows = window.EAD_FAB_EXAMINATION.rows;
const requestFieldContainer = document.querySelector("#request-fields");
const requestForm = document.querySelector("#public-examination-form");
const requestConfirmation = document.querySelector("#request-confirmation");
const { shipmentTypes, ports, serviceLocations, truckTypes } = window.EAD_EXAMINATION_FORM;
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
      return `<label class="request-field" id="request-port-field" hidden><span>Port of loading<span class="required-marker" aria-hidden="true">*</span></span>${createSelect(fieldName, "Select port", ports, true)}</label><label class="request-field" id="other-port-field" hidden><span>Other port<span class="required-marker" aria-hidden="true">*</span></span><input name="otherPort" type="text" autocomplete="off"></label>`;
    } else if (index === 13) {
      return `<label class="request-field" id="transhipment-field" hidden><span>Transhipment number<span class="required-marker" aria-hidden="true">*</span></span><input name="${fieldName}" type="text" autocomplete="off"></label>`;
    } else if (index === 14) {
      return createField("Type of truck", createSelect("truckType", "Select type", truckTypes, true), true);
    } else if (index === 19) {
      return `<label class="request-field" id="vessel-name-field" hidden><span>Vessel name<span class="required-marker" aria-hidden="true">*</span></span><input name="${fieldName}" type="text" autocomplete="off"></label>`;
    } else if (index === 20) {
      control = `<input name="${fieldName}" type="text" inputmode="numeric" pattern="[0-9]+" title="Enter a whole number of trucks" autocomplete="off" required>`;
      required = true;
    } else if (index === 21) {
      return `${createField("Service required at", createSelect(fieldName, "Select service location", serviceLocations, true), true)}<label class="request-field" id="other-service-field" hidden><span>Other service location<span class="required-marker" aria-hidden="true">*</span></span><input name="otherService" type="text" autocomplete="off"></label>`;
    } else if (index === 22) {
      control = `<input name="${fieldName}" type="text" placeholder="e.g. 1:30 PM" autocomplete="off" required>`;
      required = true;
    } else {
      required = index !== 11;
      control = `<input name="${fieldName}" type="text" autocomplete="off"${required ? " required" : ""}>`;
    }

    const note = index === 2 ? '<small id="control-number-note">Assigned automatically when you submit.</small>' : "";
    return `${createField(fieldLabel, control, required)}${note}`;
  }).join("");

  requestFieldContainer.innerHTML = `${emailField}${recordFields}`;
  addPermitNumber();
  updateFiledDateTime();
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

function updateConditionalFields() {
  const portField = requestForm.elements.namedItem("column12");
  const port = portField.value;
  const showPort = [...requestForm.querySelectorAll('[name="permitShipmentType"]')]
    .some((select) => window.EAD_EXAMINATION_FORM.requiresPort(select.value));
  const otherPort = requestForm.elements.namedItem("otherPort");
  const otherService = requestForm.elements.namedItem("otherService");
  const transhipment = requestForm.elements.namedItem("column13");
  const vesselName = requestForm.elements.namedItem("column19");
  const showOtherPort = showPort && port === "Other";
  const showOtherService = requestForm.elements.namedItem("column21").value === "Other";
  const showTranshipment = showPort && (showOtherPort ? otherPort.value.trim().toUpperCase() : port) === "SUBIC";
  const showVessel = requestForm.elements.namedItem("truckType").value === "Vessel";
  [[portField, "request-port-field", showPort], [otherPort, "other-port-field", showOtherPort], [otherService, "other-service-field", showOtherService],
    [transhipment, "transhipment-field", showTranshipment], [vesselName, "vessel-name-field", showVessel]
  ].forEach(([input, id, visible]) => {
    document.getElementById(id).hidden = !visible;
    input.required = visible;
    input.disabled = !visible;
  });
}

if (window.EAD_SHEETS_API_URL) {
  document.querySelector("#request-form-notice").textContent =
    "Submitting assigns your control number, records your request, and emails you a confirmation. No EAD approval is required.";
}

requestForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  document.querySelector("#request-barcode-panel").hidden = true;
  uppercaseFormText(requestForm);
  validatePermitNumbers();
  if (!requestForm.reportValidity()) return;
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
      fields[21] = fields[21] === "Other" ? String(formData.get("otherService") ?? "").trim() : fields[21];
      const truckIndex = truckTypes.indexOf(String(formData.get("truckType") ?? ""));
      if (truckIndex >= 0) fields[14 + truckIndex] = "1";
      const result = await window.EADSheets.send("submitRequest", {
        clientEmail: String(formData.get("clientEmail") ?? "").trim(),
        fields,
        permits
      });
      requestForm.elements.namedItem("column2").value = result.controlNumber;
      const confirmed = result.requestVersion === 6 && result.permitCount === permits.length;
      if (confirmed) {
        document.querySelector("#request-barcode-code").innerHTML = window.EADBarcode.toSvg(result.controlNumber);
        document.querySelector("#request-barcode-reference").textContent = result.controlNumber;
        document.querySelector("#request-barcode-panel").hidden = false;
      }
      requestConfirmation.textContent = !confirmed
        ? `Your request was submitted with control number ${result.controlNumber}, but the server did not confirm all request details. Contact EAD with this number; do not resubmit. An administrator must update the backend.`
        : result.emailSent
        ? `Your request was submitted successfully. Your control number is ${result.controlNumber}. A confirmation email was sent to ${formData.get("clientEmail")}. No EAD approval is required.`
        : `Your request was submitted successfully. Your control number is ${result.controlNumber}. However, the confirmation email could not be sent. Please save this control number and contact EAD. No EAD approval is required.`;
      popupMessage = !confirmed
        ? "Your request was submitted, but the server did not confirm all request details. Contact EAD with your control number; do not resubmit."
        : result.emailSent
        ? "Your request has been submitted successfully."
        : "Your request has been submitted successfully, but the confirmation email could not be sent. Please save your control number and contact EAD.";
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
