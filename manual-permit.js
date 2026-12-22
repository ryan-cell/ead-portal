const manualPermitConfig = window.EAD_MANUAL_PERMIT;
const manualPermitForm = document.querySelector("#manual-permit-client-form");
const manualPermitFields = document.querySelector("#manual-permit-client-fields");
const manualPermitConfirmation = document.querySelector("#manual-permit-confirmation");
const manualPermitAttachments = document.querySelector("#manual-permit-attachment-list");
let manualPermitCorrection = null;
let manualPermitCorrectionFinished = false;

function getManualPermitDateValue() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function escapeManualPermitHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function createCommodityItemMarkup(itemNumber) {
  return `
    <div class="manual-permit-commodity-row" role="group" aria-label="Commodity item ${itemNumber}">
      <div class="manual-permit-commodity-row-heading">
        <strong>Commodity ${itemNumber}</strong>
        <button class="button button-outline" type="button" data-remove-commodity aria-label="Remove commodity ${itemNumber}" hidden>Remove</button>
      </div>
      <label class="request-field"><span>Commodity description<span class="required-marker" aria-hidden="true">*</span></span><textarea name="commodityDescription" rows="2" required></textarea></label>
      <label class="request-field"><span>Quantity<span class="required-marker" aria-hidden="true">*</span></span><input name="quantity" type="text" required autocomplete="off"></label>
      <label class="request-field"><span>Unit of measure<span class="required-marker" aria-hidden="true">*</span></span><input name="unitOfMeasure" type="text" required autocomplete="off"></label>
      <label class="request-field"><span>Unit / item value (USD)<span class="required-marker" aria-hidden="true">*</span></span><input name="itemDollarValues" type="text" placeholder="Amount or NCV" pattern="[^;]*" title="Do not use semicolons in an item value." required autocomplete="off"></label>
      <label class="request-field"><span>Total / item value (PHP)<span class="required-marker" aria-hidden="true">*</span></span><input name="itemPesoValues" type="text" placeholder="Amount or NCV" pattern="[^;]*" title="Do not use semicolons in an item value." required autocomplete="off"></label>
    </div>`;
}

function updateCommodityItemLabels() {
  const rows = manualPermitFields.querySelectorAll(".manual-permit-commodity-row");
  rows.forEach((row, index) => {
    const itemNumber = index + 1;
    row.setAttribute("aria-label", `Commodity item ${itemNumber}`);
    row.querySelector(".manual-permit-commodity-row-heading strong").textContent = `Commodity ${itemNumber}`;
    const removeButton = row.querySelector("[data-remove-commodity]");
    removeButton.setAttribute("aria-label", `Remove commodity ${itemNumber}`);
    removeButton.hidden = rows.length === 1;
  });
}

function addCommodityItem() {
  const list = manualPermitFields.querySelector(".manual-permit-commodity-list");
  const itemNumber = list.querySelectorAll(".manual-permit-commodity-row").length + 1;
  list.insertAdjacentHTML("beforeend", createCommodityItemMarkup(itemNumber));
  updateCommodityItemLabels();
}

function resetCommodityItems() {
  const rows = manualPermitFields.querySelectorAll(".manual-permit-commodity-row");
  rows.forEach((row, index) => {
    if (index > 0) row.remove();
  });
  updateCommodityItemLabels();
}

function renderManualPermitClientForm() {
  manualPermitFields.innerHTML = manualPermitConfig.clientFields.map((field) => {
    if (field.type === "bring-classification" || field.type === "bring-purposes") return renderManualPermitBringChoices(field);
    if (field.type === "transfer-attachments") return renderManualPermitTransferChoices(field);
    if (field.name === "permitType") {
      const required = field.required ? " required" : "";
      return `<label class="request-field manual-permit-type-picker"><span>${escapeManualPermitHtml(field.label)}${field.required ? '<span class="required-marker" aria-hidden="true">*</span>' : ""}</span><select class="manual-permit-type-select" name="${field.name}"${required}><option value="">Select permit or transaction type</option>${manualPermitConfig[field.options].map((option) => `<option value="${escapeManualPermitHtml(option)}">${escapeManualPermitHtml(option)}</option>`).join("")}</select></label>`;
    }
    if (field.name === "commodityDescription") {
      return `
        <section class="manual-permit-commodity-section" aria-labelledby="manual-permit-commodity-heading">
          <div class="manual-permit-commodity-heading">
            <strong id="manual-permit-commodity-heading">Commodity items</strong>
            <button class="button button-outline" id="add-manual-permit-commodity" type="button">＋ Add commodity</button>
          </div>
          <div class="manual-permit-commodity-list">${createCommodityItemMarkup(1)}</div>
          <p id="manual-permit-previous-values" hidden></p>
        </section>`;
    }
    if (["quantity", "unitOfMeasure", "itemDollarValues", "itemPesoValues", "documentReferenceNumber"].includes(field.name)) return "";
    const required = field.required ? " required" : "";
    const control = field.type === "select"
      ? `<select name="${field.name}"${required}><option value="">Select ${escapeManualPermitHtml(field.label.toLowerCase())}</option>${manualPermitConfig[field.options].map((option) => `<option value="${escapeManualPermitHtml(option)}">${escapeManualPermitHtml(option)}</option>`).join("")}</select>`
      : field.type === "textarea"
        ? `<textarea name="${field.name}" rows="4"${required}></textarea>`
        : `<input name="${field.name}" type="${field.type}"${required}${field.name === "applicationDate" ? ` value="${getManualPermitDateValue()}"` : ""} autocomplete="off">`;
    return `<label class="request-field${field.type === "textarea" ? " manual-permit-wide-field" : ""}"><span>${escapeManualPermitHtml(field.label)}${field.required || ["transfer", "otherPurpose"].includes(field.conditional) ? '<span class="required-marker" aria-hidden="true">*</span>' : ""}</span>${control}</label>`;
  }).join("");
  updateCommodityItemLabels();
}

function updateManualPermitClientScopes() {
  const permitType = manualPermitForm.elements.namedItem("permitType").value;
  const scopeField = manualPermitForm.elements.namedItem("scope");
  const currentScope = scopeField.value;
  const scopes = manualPermitConfig.scopesByPermitType[permitType] || manualPermitConfig.scopes;
  scopeField.innerHTML = `<option value="">Select applicant type</option>${scopes.map((scope) => `<option value="${escapeManualPermitHtml(scope)}">${escapeManualPermitHtml(scope)}</option>`).join("")}`;
  if (scopes.includes(currentScope)) scopeField.value = currentScope;
  updateManualPermitTransferFields(manualPermitForm);
}

function updateManualPermitAttachmentTypes() {
  const isTransfer = manualPermitForm.elements.namedItem("permitType").value === "Transfer Notification";
  const types = manualPermitConfig.attachmentTypes.filter((type) =>
    type !== "Previous Approved Transfer Notification" || isTransfer
  );
  manualPermitAttachments.querySelectorAll("select").forEach((select) => {
    const selected = select.value;
    select.innerHTML = `<option value="">Select document type</option>${types.map((type) => `<option value="${escapeManualPermitHtml(type)}">${escapeManualPermitHtml(type)}</option>`).join("")}`;
    if (types.includes(selected)) select.value = selected;
  });
}

function updateManualPermitAttachmentRows() {
  const rows = manualPermitAttachments.querySelectorAll(".manual-permit-attachment-row");
  rows.forEach((row, index) => {
    const number = index + 1;
    row.setAttribute("aria-label", `Attachment ${number}`);
    row.querySelector("strong").textContent = `Attachment ${number}`;
    const removeButton = row.querySelector("[data-remove-attachment]");
    removeButton.hidden = rows.length === 1;
    removeButton.setAttribute("aria-label", `Remove attachment ${number}`);
  });
  document.querySelector("#add-manual-permit-attachment").disabled = rows.length >= 5;
}

function addManualPermitAttachment() {
  manualPermitAttachments.insertAdjacentHTML("beforeend", `
    <div class="manual-permit-commodity-row manual-permit-attachment-row" role="group">
      <div class="manual-permit-commodity-row-heading">
        <strong></strong>
        <button class="button button-outline" type="button" data-remove-attachment>Remove</button>
      </div>
      <label class="request-field"><span>Document type<span class="required-marker" aria-hidden="true">*</span></span><select name="attachmentType" required></select></label>
      <label class="request-field"><span>Photo<span class="required-marker" aria-hidden="true">*</span></span><input name="attachmentPhoto" type="file" accept="image/jpeg,image/png" required aria-describedby="manual-permit-photos-help"></label>
    </div>`);
  updateManualPermitAttachmentTypes();
  updateManualPermitAttachmentRows();
}

function createManualPermitRequest(formData) {
  const commodityDescriptions = formData.getAll("commodityDescription").map((value) => String(value).trim());
  const quantities = formData.getAll("quantity").map((value) => String(value).trim());
  const unitsOfMeasure = formData.getAll("unitOfMeasure").map((value) => String(value).trim());
  const dollarValues = formData.getAll("itemDollarValues").map((value) => String(value).trim());
  const pesoValues = formData.getAll("itemPesoValues").map((value) => String(value).trim());
  if ([...dollarValues, ...pesoValues].some((value) => value.includes(";"))) {
    throw new Error("Do not use semicolons in an item value.");
  }
  if (!commodityDescriptions.length ||
      commodityDescriptions.some((description, index) =>
        !description || !quantities[index] || !unitsOfMeasure[index] || !dollarValues[index] || !pesoValues[index])) {
    throw new Error("Complete the description, quantity, unit of measure, USD value, and PHP value for every commodity.");
  }
  const record = Object.fromEntries([
    ["clientName", "clientName"],
    ["clientEmail", "clientEmail"],
    ["officialNameAndSignature", "officialNameAndSignature"],
    ["clientPhone", "clientPhone"],
    ["permitType", "permitType"],
    ["purpose", "purpose"],
    ["purposeOther", "purposeOther"],
    ["scope", "scope"],
    ["applicationDate", "applicationDate"],
    ["enterprise", "enterprise"],
    ["supplierOrConsignee", "supplierOrConsignee"],
    ["partyAddress", "partyAddress"],
    ["containerTruckCount", "containerTruckCount"],
    ["bringPurposeOther", "bringPurposeOther"],
    ["ttcbwPboNumber", "ttcbwPboNumber"],
    ["ttncbwPboNumber", "ttncbwPboNumber"],
    ["documentReferenceNumber", "documentReferenceNumber"],
    ["transferType", "transferType"]
  ].map(([key, name]) => [key, String(formData.get(name) ?? (name === "permitType" ? manualPermitForm.elements.namedItem(name).value : "")).trim()]));
  record.transferAttachmentTypes = formData.getAll("transferAttachmentTypes").map((value) => String(value).trim()).join("; ");
  if (record.permitType === "Transfer Notification") {
    if (!manualPermitConfig.transferTypes.includes(record.transferType)) {
      throw new Error("Choose Single or Multiple for the transfer type.");
    }
    const selectedAttachmentTypes = record.transferAttachmentTypes ? record.transferAttachmentTypes.split("; ") : [];
    if (selectedAttachmentTypes.some((type) => !manualPermitConfig.attachmentTypes.includes(type))) {
      throw new Error("Choose valid attachment types for the Transfer Notification.");
    }
  } else {
    record.transferType = "";
    record.transferAttachmentTypes = "";
  }
  record.commodityDescription = commodityDescriptions.join("; ");
  record.bringClassification = formData.getAll("bringClassification").map((value) => String(value).trim()).join("; ");
  record.bringPurposes = formData.getAll("bringPurposes").map((value) => String(value).trim()).join("; ");
  record.quantity = quantities.join("; ");
  record.unitOfMeasure = unitsOfMeasure.join("; ");
  record.itemDollarValues = dollarValues.some(Boolean) ? dollarValues.join("; ").trim() : "";
  record.itemPesoValues = pesoValues.some(Boolean) ? pesoValues.join("; ").trim() : "";
  const allowedScopes = manualPermitConfig.scopesByPermitType[record.permitType] || [];
  if (!allowedScopes.includes(record.scope)) {
    throw new Error("Choose an applicant type supported by the selected permit type.");
  }
  const purposes = getManualPermitPurposes(record.permitType);
  if (purposes.length &&
      (!purposes.includes(record.purpose) || (record.purpose === "Other" && !record.purposeOther))) {
    throw new Error("Choose a purpose and specify it if you select Other.");
  }
  return record;
}

function saveManualPermitLocally(record) {
  return withManualPermitLocalLock(() => {
    const records = readManualPermitLocalRecords();
    record.recordId = `manual-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    record.status = "Pending Staff Review";
    record.submittedAt = new Date().toISOString();
    record.controlNumber = "";
    record.encoder = "";
    record.approver = "";
    record.timeIn = "";
    record.timeOut = "";
    record.remarks = "";
    records.push(record);
    window.localStorage.setItem(manualPermitConfig.storageKey, JSON.stringify(records));
    return record;
  });
}

async function readManualPermitPhotos() {
  const rows = [...manualPermitAttachments.querySelectorAll(".manual-permit-attachment-row")];
  if (!rows.length || rows.length > 5) throw new Error("Select between 1 and 5 application photos.");
  const files = rows.map((row) => row.querySelector('input[type="file"]').files[0]);
  const documentTypes = rows.map((row) => row.querySelector("select").value);
  const permitType = manualPermitForm.elements.namedItem("permitType").value;
  if (documentTypes.some((type) => !manualPermitConfig.attachmentTypes.includes(type) ||
      (type === "Previous Approved Transfer Notification" && permitType !== "Transfer Notification"))) {
    throw new Error("Choose a valid document type for every attachment.");
  }
  if (files.some((file) => !file)) throw new Error("Select a photo for every attachment.");
  if (files.some((file) => !["image/jpeg", "image/png"].includes(file.type) || !file.size)) {
    throw new Error("Application photos must be non-empty JPEG or PNG files.");
  }
  if (files.reduce((total, file) => total + file.size, 0) > 2 * 1024 * 1024) {
    throw new Error("Application photos must be 2 MB or less combined.");
  }
  return Promise.all(files.map((file, index) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const data = String(reader.result).split(",")[1];
      const prefix = atob(data.slice(0, 12));
      const jpeg = prefix.startsWith("\xff\xd8\xff");
      const png = prefix.startsWith("\x89PNG\r\n\x1a\n");
      if ((file.type === "image/jpeg" && !jpeg) || (file.type === "image/png" && !png)) {
        reject(new Error(`Photo "${file.name}" is not a valid JPEG or PNG file.`));
        return;
      }
      resolve({ name: file.name, type: file.type, data, documentType: documentTypes[index] });
    };
    reader.onerror = () => reject(new Error(`Could not read photo "${file.name}".`));
    reader.onabort = () => reject(new Error(`Reading photo "${file.name}" was interrupted.`));
    reader.readAsDataURL(file);
  })));
}

manualPermitForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  uppercaseFormText(manualPermitForm);
  const submitButton = manualPermitForm.querySelector(".submit-request");
  let popupMessage = "";
  submitButton.disabled = true;
  submitButton.textContent = "Submitting...";
  try {
    const record = createManualPermitRequest(new FormData(manualPermitForm));
    if (manualPermitCorrectionFinished) throw new Error("This correction has already been submitted.");
    if (manualPermitCorrection) {
      const payload = {
        recordId: manualPermitCorrection.recordId,
        editToken: manualPermitCorrection.token,
        record
      };
      if (document.querySelector("#manual-permit-replace-attachments").checked) {
        payload.photos = await readManualPermitPhotos();
      }
      const result = await window.EADSheets.send("submitManualPermitCorrection", payload);
      if (result.recordId !== manualPermitCorrection.recordId || result.status !== "Pending Staff Review") {
        throw new Error("The server did not confirm the correction. Contact EAD before retrying.");
      }
      manualPermitCorrectionFinished = true;
      manualPermitCorrection = null;
      manualPermitForm.querySelectorAll("input, select, textarea, button").forEach((control) => { control.disabled = true; });
      const valuesConfirmed = ["itemDollarValues", "itemPesoValues"].every((name) => result[name] === record[name]);
      const transferConfirmed = result.transferType === record.transferType &&
        result.transferAttachmentTypes === record.transferAttachmentTypes;
      const bringConfirmed = valuesConfirmed && (!["PBI", "PBO"].includes(record.permitType) ||
        manualPermitConfig.bringDetailFields.every((name) => result[name] === record[name]));
      manualPermitConfirmation.textContent = bringConfirmed && transferConfirmed
        ? "Your corrected application was submitted to EAD for review."
        : "Your correction was submitted, but the server did not confirm all application details. Contact EAD; do not resubmit.";
      manualPermitConfirmation.classList.toggle("is-success", bringConfirmed && transferConfirmed);
      popupMessage = manualPermitConfirmation.textContent;
    } else {
      const photos = await readManualPermitPhotos();
      const connected = Boolean(window.EAD_SHEETS_API_URL);
      const savedRecord = connected
        ? await window.EADSheets.send("submitManualPermitRequest", { record, photos })
        : await saveManualPermitLocally({ ...record, attachmentTypes: photos.map((photo) => photo.documentType).join("; "), attachmentPhotos: photos });
      const attachmentsConfirmed = !connected ||
        (typeof savedRecord.attachmentIds === "string" &&
          savedRecord.attachmentIds.split(";").filter(Boolean).length === photos.length &&
          savedRecord.attachmentTypes === photos.map((photo) => photo.documentType).join("; "));
      const purposeConfirmed = !connected || !getManualPermitPurposes(record.permitType).length ||
        (savedRecord.purpose === record.purpose && savedRecord.purposeOther === record.purposeOther);
      const transferConfirmed = !connected ||
        (savedRecord.transferType === record.transferType &&
          savedRecord.transferAttachmentTypes === record.transferAttachmentTypes);
      const bringConfirmed = !connected || !["PBI", "PBO"].includes(record.permitType) ||
        manualPermitConfig.bringDetailFields.every((name) => savedRecord[name] === record[name]);
      const valuesConfirmed = !connected || ["itemDollarValues", "itemPesoValues"].every((name) => savedRecord[name] === record[name]);
      const submissionConfirmed = attachmentsConfirmed && purposeConfirmed && bringConfirmed && valuesConfirmed && transferConfirmed;
      manualPermitConfirmation.textContent = !submissionConfirmed
        ? `Your application was submitted (tracking number: ${savedRecord.recordId}), but the server did not confirm all attachment and application details were saved. Contact EAD with your tracking number; do not resubmit. An administrator must update the backend.`
        : connected
        ? `Your application was submitted to the EAD staff review queue. Tracking number: ${savedRecord.recordId}. A permit control number will be assigned when staff issues or completes the permit.`
        : `Preview only: this application was saved in this browser, not sent to EAD. Tracking number: ${savedRecord.recordId}.`;
      popupMessage = !submissionConfirmed
        ? "Your application was submitted, but the server did not confirm all attachment and application details were saved. Contact EAD with your tracking number; do not resubmit."
        : connected
        ? "Thank you! Your application has been submitted to the EAD staff review queue."
        : "Thank you! Your application has been saved in this browser preview, but has not been submitted to EAD.";
      manualPermitConfirmation.classList.toggle("is-success", submissionConfirmed);
      manualPermitForm.reset();
      manualPermitForm.elements.namedItem("permitType").value = record.permitType;
      resetCommodityItems();
      manualPermitAttachments.innerHTML = "";
      manualPermitForm.elements.namedItem("applicationDate").value = getManualPermitDateValue();
      updateManualPermitClientScopes();
      updateManualPermitPurposeFields(manualPermitForm);
      updateManualPermitBringFields(manualPermitForm);
      addManualPermitAttachment();
    }
  } catch (error) {
    manualPermitConfirmation.textContent = manualPermitCorrection
      ? `The correction could not be confirmed: ${error.message} Contact EAD before retrying if the request timed out.`
      : `Your application could not be submitted: ${error.message}`;
    manualPermitConfirmation.classList.remove("is-success");
  }
  submitButton.disabled = manualPermitCorrectionFinished;
  submitButton.textContent = manualPermitCorrectionFinished ? "Correction submitted" : manualPermitCorrection ? "Submit correction" : "Submit permit application";
  manualPermitConfirmation.classList.add("is-visible");
  manualPermitConfirmation.scrollIntoView({ behavior: "smooth", block: "nearest" });
  if (popupMessage) window.alert(popupMessage);
});

renderManualPermitClientForm();
enableUppercaseText(manualPermitForm);
addManualPermitAttachment();
document.querySelector("#add-manual-permit-attachment").addEventListener("click", () => {
  if (manualPermitAttachments.children.length < 5) {
    addManualPermitAttachment();
    manualPermitAttachments.lastElementChild.querySelector("select").focus();
  }
});
manualPermitAttachments.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-attachment]");
  if (button && manualPermitAttachments.children.length > 1) {
    button.closest(".manual-permit-attachment-row").remove();
    updateManualPermitAttachmentRows();
  }
});
manualPermitFields.addEventListener("click", (event) => {
  const addButton = event.target.closest("#add-manual-permit-commodity");
  if (addButton) {
    addCommodityItem();
    return;
  }
  const removeButton = event.target.closest("[data-remove-commodity]");
  if (removeButton && manualPermitFields.querySelectorAll(".manual-permit-commodity-row").length > 1) {
    removeButton.closest(".manual-permit-commodity-row").remove();
    updateCommodityItemLabels();
  }
});
manualPermitForm.elements.namedItem("permitType").addEventListener("change", () => {
  updateManualPermitClientScopes();
  updateManualPermitAttachmentTypes();
  updateManualPermitPurposeFields(manualPermitForm);
  updateManualPermitBringFields(manualPermitForm);
});
manualPermitForm.elements.namedItem("purpose").addEventListener("change", () => updateManualPermitPurposeFields(manualPermitForm));
manualPermitForm.addEventListener("change", (event) => {
  if (event.target.name === "bringPurposes") updateManualPermitBringFields(manualPermitForm);
});
updateManualPermitClientScopes();
updateManualPermitPurposeFields(manualPermitForm);
updateManualPermitBringFields(manualPermitForm);
document.querySelector("#manual-permit-preview-print").addEventListener("click", async () => {
  const button = document.querySelector("#manual-permit-preview-print");
  const status = document.querySelector("#manual-permit-pdf-status");
  button.disabled = true;
  status.textContent = "Preparing the filled PDF...";
  try {
    uppercaseFormText(manualPermitForm);
    const formData = new FormData(manualPermitForm);
    const values = Object.fromEntries([...formData.entries()].map(([key, value]) => [key, typeof value === "string" ? value.trim() : ""]));
    ["commodityDescription", "quantity", "unitOfMeasure", "itemDollarValues", "itemPesoValues", "bringClassification", "bringPurposes", "transferAttachmentTypes"].forEach((name) => {
      values[name] = formData.getAll(name).map((value) => String(value).trim()).join("; ");
    });
    const type = manualPermitForm.elements.namedItem("permitType").value;
    const bytes = await createManualPermitPdf(type, values);
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `manual-permit-${type === "Transfer Notification" ? "TN" : type}.pdf`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    status.textContent = "Filled PDF downloaded. Open it to print. Submitting the application requires the additional details and attachments below.";
  } catch (error) {
    status.textContent = `Could not prepare the PDF: ${error.message}`;
  } finally {
    button.disabled = false;
  }
});
const correctionParameter = new URLSearchParams(window.location.hash.slice(1)).get("correction");
if (correctionParameter !== null) {
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  document.querySelector("#manual-permit-choices").hidden = true;
  manualPermitForm.hidden = true;
  document.querySelector("#manual-permit-notice").textContent = "Checking your correction link...";
  const match = /^([A-Za-z0-9_-]{1,128})\.([a-f0-9]{64})$/.exec(correctionParameter);
  if (!match) {
    document.querySelector("#manual-permit-notice").textContent = "This correction link is invalid. Contact EAD for a new link.";
  } else {
    Promise.resolve().then(() => window.EADSheets.send("getManualPermitCorrection", { recordId: match[1], editToken: match[2] })).then((record) => {
      manualPermitCorrection = { recordId: match[1], token: match[2] };
      manualPermitForm.elements.namedItem("permitType").value = record.permitType || "";
      updateManualPermitClientScopes();
      updateManualPermitPurposeFields(manualPermitForm);
      manualPermitConfig.clientFields.forEach(({ name }) => {
        if (["commodityDescription", "quantity", "unitOfMeasure", "itemDollarValues", "itemPesoValues", "bringClassification", "bringPurposes", "transferAttachmentTypes"].includes(name)) return;
        const field = manualPermitForm.elements.namedItem(name);
        if (field) field.value = record[name] || "";
      });
      updateManualPermitPurposeFields(manualPermitForm);
      setManualPermitBringChoices(manualPermitForm, record);
      setManualPermitTransferChoices(manualPermitForm, record);
      const descriptions = String(record.commodityDescription || "").split(";");
      const quantities = String(record.quantity || "").split(";");
      const units = String(record.unitOfMeasure || "").split(";");
      const dollars = String(record.itemDollarValues || "").split(";");
      const pesos = String(record.itemPesoValues || "").split(";");
      const previousValues = document.querySelector("#manual-permit-previous-values");
      if (record.dollarValue || record.pesoValue) {
        previousValues.textContent = `Previously recorded application totals: USD ${record.dollarValue || "-"}; PHP ${record.pesoValue || "-"}. These totals are retained separately from item values.`;
        previousValues.hidden = false;
      }
      for (let index = 1; index < Math.max(descriptions.length, quantities.length, units.length, dollars.length, pesos.length); index++) addCommodityItem();
      manualPermitFields.querySelectorAll(".manual-permit-commodity-row").forEach((row, index) => {
        row.querySelector('[name="commodityDescription"]').value = (descriptions[index] || "").trim();
        row.querySelector('[name="quantity"]').value = (quantities[index] || "").trim();
        row.querySelector('[name="unitOfMeasure"]').value = (units[index] || "").trim();
        row.querySelector('[name="itemDollarValues"]').value = (dollars[index] || "").trim();
        row.querySelector('[name="itemPesoValues"]').value = (pesos[index] || "").trim();
      });
      manualPermitForm.elements.namedItem("clientEmail").readOnly = true;
      manualPermitForm.elements.namedItem("permitType").disabled = Boolean(record.permitTypeLocked);
      updateManualPermitAttachmentTypes();
      document.querySelector("#manual-permit-correction-attachments").hidden = false;
      document.querySelector("#manual-permit-existing-attachments").textContent =
        `Existing attachment types: ${record.attachmentTypes || "None recorded"}.`;
      document.querySelector("#form-title").textContent = "Correct Manual Permit Application";
      document.querySelector("#manual-permit-notice").textContent =
        "Make your corrections and submit them for EAD review. The verified email address cannot be changed here. Select the checkbox to replace all attachments.";
      manualPermitForm.querySelector(".submit-request").textContent = "Submit correction";
      manualPermitForm.classList.add("is-correction");
      updateCorrectionAttachmentVisibility();
      manualPermitForm.hidden = false;
      document.querySelector("#manual-permit-correction-open").hidden = false;
      manualPermitForm.dispatchEvent(new Event("manual-permit-correction-ready"));
    }).catch((error) => {
      document.querySelector("#manual-permit-notice").textContent = `Could not open the correction: ${error.message}`;
    });
  }
} else if (window.EAD_SHEETS_API_URL) {
  document.querySelector("#manual-permit-notice").textContent =
    "Applications are saved to the EAD staff review queue. A control number is assigned when EAD staff issues or completes the permit.";
} else {
  document.querySelector("#manual-permit-notice").textContent =
    "Preview mode only: applications are saved in this browser and are not sent to EAD or shared with staff.";
}

function updateCorrectionAttachmentVisibility() {
  const replace = document.querySelector("#manual-permit-replace-attachments").checked;
  manualPermitAttachments.hidden = !replace;
  document.querySelector("#manual-permit-photos-help").hidden = !replace;
  document.querySelector("#add-manual-permit-attachment").hidden = !replace;
  document.querySelector(".manual-permit-attachment-field").querySelectorAll(".manual-permit-attachment-row input, .manual-permit-attachment-row select, .manual-permit-attachment-row button, #add-manual-permit-attachment").forEach((control) => {
    control.disabled = !replace;
  });
  if (replace) updateManualPermitAttachmentRows();
}

document.querySelector("#manual-permit-replace-attachments").addEventListener("change", updateCorrectionAttachmentVisibility);
