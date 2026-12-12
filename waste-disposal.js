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

  function addRow(section) {
    const rows = section.querySelector(".waste-rows");
    if (rows.children.length >= 50) throw new Error("Each material table is limited to 50 items.");
    const row = document.createElement("div");
    row.className = "waste-row";
    row.innerHTML = '<label class="request-field"><span>Item description</span><input data-item maxlength="200"></label><label class="request-field"><span>Quantity and unit</span><input data-quantity maxlength="100"></label><button class="request-secondary-button" type="button" data-remove-row>Remove</button>';
    rows.append(row);
  }

  function materialRows(section) {
    return [...section.querySelectorAll(".waste-row")].map((row) => {
      const description = row.querySelector("[data-item]").value.trim();
      const quantity = row.querySelector("[data-quantity]").value.trim();
      if (Boolean(description) !== Boolean(quantity)) throw new Error("Enter both the item description and quantity for each material row.");
      return { description, quantity };
    }).filter((row) => row.description);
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

  form.querySelectorAll("[data-materials]").forEach((section) => addRow(section));
  form.addEventListener("click", (event) => {
    const section = event.target.closest("[data-materials]");
    if (!section) return;
    try {
      if (event.target.closest("[data-add-row]")) addRow(section);
      if (event.target.closest("[data-remove-row]")) event.target.closest(".waste-row").remove();
    } catch (error) { message(error.message, true); }
  });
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
      record.hazardous = materialRows(form.querySelector('[data-materials="hazardous"]'));
      record.nonHazardous = materialRows(form.querySelector('[data-materials="nonHazardous"]'));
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
