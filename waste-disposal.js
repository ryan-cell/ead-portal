(() => {
  const config = window.EAD_WASTE_DISPOSAL;
  const form = document.querySelector("#waste-disposal-form");
  const status = document.querySelector("#waste-status");
  const submit = form.querySelector('button[type="submit"]');
  const company = form.elements.namedItem("company");
  const connected = Boolean(String(window.EAD_SHEETS_API_URL || "").trim());

  function message(text, error = false) {
    status.textContent = text;
    status.classList.add("is-visible");
    status.classList.toggle("is-error", error);
  }

  function addRow(rows, index, extra = false) {
    if (rows.children.length >= 100) throw new Error("The continuation table is limited to 100 items.");
    const row = document.createElement("div");
    row.className = extra ? "waste-row waste-extra-row" : "paper-row";
    row.innerHTML = `<select data-category aria-label="Material type for item ${index}"><option value="">Select type</option><option value="hazardous">Hazardous</option><option value="nonHazardous">Non-hazardous</option></select><input data-item maxlength="200" aria-label="Item ${index} description" placeholder="Item description"><input data-quantity maxlength="100" aria-label="Item ${index} quantity and unit" placeholder="Quantity and unit">${extra ? '<button class="request-secondary-button" type="button" data-remove-row>Remove</button>' : ""}`;
    rows.append(row);
  }

  function materialRows() {
    const materials = { hazardous: [], nonHazardous: [] };
    form.querySelectorAll(".paper-row, .waste-extra-row").forEach((row) => {
      const description = row.querySelector("[data-item]").value.trim();
      const quantity = row.querySelector("[data-quantity]").value.trim();
      if (Boolean(description) !== Boolean(quantity)) throw new Error("Enter both the item description and quantity for each material row.");
      if (description) {
        const category = row.querySelector("[data-category]").value;
        if (!category) throw new Error("Select hazardous or non-hazardous for each item.");
        materials[category].push({ description, quantity });
      }
    });
    if (materials.hazardous.length > 50 || materials.nonHazardous.length > 50) throw new Error("Each material type is limited to 50 items.");
    return materials;
  }

  function updateMarks() {
    const rows = [...form.querySelectorAll(".paper-row, .waste-extra-row")];
    rows.forEach((row, index) => {
      row.querySelector("[data-category]").setAttribute("aria-label", `Material type for item ${index + 1}`);
      row.querySelector("[data-item]").setAttribute("aria-label", `Item ${index + 1} description`);
      row.querySelector("[data-quantity]").setAttribute("aria-label", `Item ${index + 1} quantity and unit`);
    });
    for (const [type, selector] of [["hazardous", ".paper-mark-hazardous"], ["nonHazardous", ".paper-mark-nonhazardous"]]) {
      form.querySelector(selector).textContent = rows.some((row) => row.querySelector("[data-category]").value === type && row.querySelector("[data-item]").value.trim()) ? "X" : "";
    }
  }

  async function loadCompanies() {
    try {
      const names = connected
        ? (await window.EADSheets.send("getWasteDisposalCompanies")).companies
        : window.EAD_FAB_EXAMINATION.rows.map((row) => row[3]);
      if (!Array.isArray(names) || names.some((name) => typeof name !== "string")) throw new Error("The company list is invalid.");
      const unique = [...new Set(names.map((name) => name.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
      if (!unique.length) throw new Error("No companies are available from examination records.");
      company.innerHTML = '<option value="">Select company</option>' + unique.map((name) => `<option value="${config.escape(name)}">${config.escape(name)}</option>`).join("");
      company.disabled = false;
    } catch (error) {
      message(`Could not load examination companies: ${error.message}`, true);
      submit.disabled = true;
    }
  }

  const paperRows = document.querySelector("#waste-paper-rows");
  const extraRows = document.querySelector("#waste-extra-rows");
  for (let index = 1; index <= 7; index++) addRow(paperRows, index);
  form.addEventListener("click", (event) => {
    try {
      if (event.target.closest("#waste-add-extra")) addRow(extraRows, paperRows.children.length + extraRows.children.length + 1, true);
      if (event.target.closest("[data-remove-row]")) {
        event.target.closest(".waste-extra-row").remove();
        updateMarks();
      }
    } catch (error) { message(error.message, true); }
  });
  form.addEventListener("input", updateMarks);
  form.addEventListener("change", updateMarks);
  let submittedRecord = null;
  document.querySelector("#waste-print").addEventListener("click", async () => {
    try { await window.EADWastePdf.open(submittedRecord); } catch (error) { message(error.message || "The form could not be generated.", true); }
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    submit.disabled = true;
    try {
      const record = {};
      config.fields.forEach((field) => { record[field] = String(form.elements.namedItem(field).value).trim(); });
      record.carrierCount = String(Number(record.carrierCount));
      const materials = materialRows();
      record.hazardous = materials.hazardous;
      record.nonHazardous = materials.nonHazardous;
      if (!record.hazardous.length && !record.nonHazardous.length) throw new Error("Enter at least one hazardous or non-hazardous item.");
      if (config.fields.some((field) => !record[field])) throw new Error("Complete all required fields.");
      record.declarationAccepted = form.elements.namedItem("declaration").checked;
      let saved;
      if (connected) {
        saved = await window.EADSheets.send("submitWasteDisposal", { record });
        if (!saved?.recordId || !saved?.referenceNumber) throw new Error("The server did not confirm the reference number.");
      } else {
        saved = await config.lock(() => {
          const records = config.readLocal();
          const result = { ...record, recordId: crypto.randomUUID(), revision: 1, referenceNumber: config.nextNumber(records), submittedAt: new Date().toISOString(), status: "Pending endorsement", approvedHazardous: false, approvedNonHazardous: false, endorsementOfficial: "", endorsementDate: "", denialReason: "", examinationFindings: "", examiner: "" };
          records.push(result);
          localStorage.setItem(config.storageKey, JSON.stringify(records));
          return result;
        });
      }
      form.elements.namedItem("referenceNumber").value = saved.referenceNumber;
      submittedRecord = { ...record, referenceNumber: saved.referenceNumber, status: "Pending endorsement" };
      form.querySelectorAll("input, select, textarea, button").forEach((control) => { control.disabled = true; });
      const print = document.querySelector("#waste-print");
      print.hidden = false;
      print.disabled = false;
      message(`${connected ? "Submitted" : "Saved in this browser only; not submitted to EAD"}. Reference: ${saved.referenceNumber}. Open the filled official form, print it, and sign it by hand; FFD–EUD endorsement is separate.`);
    } catch (error) {
      message(error.message || "The form could not be submitted.", true);
      submit.disabled = false;
    }
  });
  loadCompanies();
})();
