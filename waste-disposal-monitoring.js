(() => {
  const config = window.EAD_WASTE_DISPOSAL;
  const view = document.querySelector("#waste-disposal-view");
  const table = view.querySelector("tbody");
  const status = view.querySelector("#waste-monitor-status");
  const review = view.querySelector("#waste-review");
  const form = view.querySelector("#waste-review-form");
  const reviewStatus = form.querySelector("#waste-review-status");
  const editor = view.querySelector("#waste-edit");
  const editForm = view.querySelector("#waste-edit-form");
  let editing = null;
  let records = [];
  let selected = null;
  let options = null;
  let generation = 0;
  const escape = config.escape;

  function render() {
    const query = view.querySelector("#waste-search").value.trim().toLowerCase();
    const filter = view.querySelector("#waste-filter").value;
    const filtered = records.filter((record) =>
      (!filter || record.status === filter) &&
      [record.referenceNumber, record.company, record.buyer].some((value) => String(value || "").toLowerCase().includes(query)));
    table.innerHTML = filtered.length ? filtered.map((record) => `<tr>
      <td>${escape(record.referenceNumber)}</td><td>${escape(record.company)}</td><td>${escape(record.disposalDate)}</td>
      <td>${escape(record.status)}</td><td class="waste-actions">
        <button class="waste-icon" type="button" title="Review" aria-label="Review ${escape(record.referenceNumber)}" data-review="${escape(record.recordId)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg></button>
        <button class="waste-icon" type="button" title="Edit" aria-label="Edit ${escape(record.referenceNumber)}" data-edit="${escape(record.recordId)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button>
        <button class="waste-icon" type="button" title="Print" aria-label="Print ${escape(record.referenceNumber)}" data-print="${escape(record.recordId)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg></button>
        <button class="waste-icon waste-icon-danger" type="button" title="Delete" aria-label="Delete ${escape(record.referenceNumber)}" data-delete="${escape(record.recordId)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg></button></td>
    </tr>`).join("") : '<tr><td colspan="5">No matching disposal forms.</td></tr>';
    view.querySelector("#waste-count").textContent = `${filtered.length} of ${records.length} records`;
  }

  function renderMaterials(rows) {
    return rows.length ? `<ul class="waste-material-list">${rows.map((item) => `<li><span>${escape(item.description)}</span><strong>${escape(item.quantity)}</strong></li>`).join("")}</ul>` : '<p class="waste-material-empty">None declared</p>';
  }

  function openRecord(record) {
    selected = record;
    closeEditor();
    reviewStatus.textContent = "";
    const fields = [
      ["Reference", record.referenceNumber], ["Enterprise", record.company], ["Enterprise contact", `${record.enterpriseContact} / ${record.enterprisePhone}`],
      ["Contact email", record.email], ["Disposal date", record.disposalDate], ["Accredited scrap buyer", record.buyer],
      ["Buyer contact", `${record.buyerContact} / ${record.buyerPhone}`], ["Carriers", record.carrierCount],
      ["Plate numbers", record.plates], ["Enterprise official (printed name)", record.officialName]
    ];
    view.querySelector("#waste-details").innerHTML = `<div class="waste-application-summary">
      <div class="waste-summary-title"><div><span>Application reference</span><strong>${escape(record.referenceNumber)}</strong></div><span class="waste-status-badge">${escape(record.status)}</span></div>
      <dl>${fields.map(([label, value]) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join("")}</dl>
    </div>
    <div class="waste-material-columns">
      <section><h3>Hazardous materials</h3>${renderMaterials(record.hazardous)}</section>
      <section><h3>Non-hazardous materials</h3>${renderMaterials(record.nonHazardous)}</section>
    </div>`;
    ["status", "endorsementOfficial", "endorsementDate", "denialReason", "examinationFindings", "examiner"].forEach((field) => {
      form.elements.namedItem(field).value = record[field] || "";
    });
    ["approvedHazardous", "approvedNonHazardous"].forEach((field) => {
      form.elements.namedItem(field).checked = record[field] === true;
    });
    review.hidden = false;
    review.querySelector("[data-modal-body]")?.scrollTo?.(0, 0);
  }

  function addMaterialRow(section, item = {}) {
    const rows = section.querySelector(".waste-edit-rows");
    if (rows.children.length >= 50) throw new Error("Each material table is limited to 50 items.");
    const row = document.createElement("div");
    row.className = "waste-edit-row";
    row.innerHTML = '<input data-item maxlength="200" placeholder="Item description" aria-label="Item description"><input data-quantity maxlength="100" placeholder="Quantity and unit" aria-label="Quantity and unit"><button class="button button-outline" type="button" data-remove-row>Remove</button>';
    row.querySelector("[data-item]").value = item.description || "";
    row.querySelector("[data-quantity]").value = item.quantity || "";
    rows.append(row);
  }

  function materialRows(section) {
    return [...section.querySelectorAll(".waste-edit-row")].map((row) => {
      const description = row.querySelector("[data-item]").value.trim();
      const quantity = row.querySelector("[data-quantity]").value.trim();
      if (Boolean(description) !== Boolean(quantity)) throw new Error("Enter both the item description and quantity for each material row.");
      return { description, quantity };
    }).filter((row) => row.description);
  }

  async function companyNames() {
    const names = options.connected
      ? (await options.send("getWasteDisposalCompanies")).companies
      : window.EAD_FAB_EXAMINATION.rows.map((row) => row[3]);
    if (!Array.isArray(names)) throw new Error("The company list is invalid.");
    return [...new Set(names.map((name) => String(name).trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  }

  async function openEditor(record) {
    if (!options) return;
    try {
      const names = await companyNames();
      if (record && !names.includes(record.company)) names.unshift(record.company);
      editing = record;
      review.hidden = true;
      editForm.reset();
      editForm.elements.namedItem("company").innerHTML = names.map((name) => `<option value="${escape(name)}">${escape(name)}</option>`).join("");
      config.fields.forEach((field) => { editForm.elements.namedItem(field).value = record ? record[field] : ""; });
      editor.querySelectorAll("[data-materials]").forEach((section) => {
        section.querySelector(".waste-edit-rows").innerHTML = "";
        const items = record ? record[section.dataset.materials] : [];
        (items.length || record ? items : [{}]).forEach((item) => addMaterialRow(section, item));
      });
      editor.querySelector("#waste-edit-title").textContent = record ? `Edit ${record.referenceNumber}` : "Add disposal form";
      editor.hidden = false;
      editor.scrollTop = 0;
    } catch (error) {
      status.textContent = `Could not open the form: ${error.message}`;
    }
  }

  function closeEditor() {
    editor.hidden = true;
    editing = null;
  }

  async function saveEditor(event) {
    event.preventDefault();
    if (!options) return;
    const button = editForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const data = {};
      config.fields.forEach((field) => { data[field] = String(editForm.elements.namedItem(field).value).trim(); });
      data.carrierCount = String(Number(data.carrierCount));
      data.hazardous = materialRows(editor.querySelector('[data-materials="hazardous"]'));
      data.nonHazardous = materialRows(editor.querySelector('[data-materials="nonHazardous"]'));
      if (!data.hazardous.length && !data.nonHazardous.length) throw new Error("Enter at least one hazardous or non-hazardous item.");
      if (editing && ((editing.approvedHazardous && !data.hazardous.length) || (editing.approvedNonHazardous && !data.nonHazardous.length))) {
        throw new Error("An approved material category cannot be removed. Reset the endorsement decision first.");
      }
      data.declarationAccepted = true;
      let saved;
      if (options.connected) {
        saved = await options.send("saveWasteDisposal", editing
          ? { recordId: editing.recordId, expectedRevision: editing.revision, record: data }
          : { record: data });
      } else {
        saved = await config.lock(() => {
          const current = config.readLocal();
          if (!editing) {
            const created = {
              ...data, recordId: crypto.randomUUID(), revision: 1, referenceNumber: config.nextNumber(current),
              submittedAt: new Date().toISOString(), status: config.statuses[0], approvedHazardous: false, approvedNonHazardous: false,
              endorsementOfficial: "", endorsementDate: "", denialReason: "", examinationFindings: "", examiner: ""
            };
            current.push(created);
            localStorage.setItem(config.storageKey, JSON.stringify(current));
            return created;
          }
          const index = current.findIndex((record) => record.recordId === editing.recordId);
          if (index < 0 || current[index].revision !== editing.revision) throw new Error("This disposal record changed. Refresh before saving.");
          const updated = { ...current[index], ...data, revision: editing.revision + 1 };
          current[index] = updated;
          localStorage.setItem(config.storageKey, JSON.stringify(current));
          return updated;
        });
      }
      const index = records.findIndex((record) => record.recordId === saved.recordId);
      if (index >= 0) records[index] = saved; else records.push(saved);
      render();
      status.textContent = `Disposal form ${saved.referenceNumber} saved.`;
      closeEditor();
    } catch (error) {
      status.textContent = `Could not save the disposal form: ${error.message}`;
    } finally {
      button.disabled = false;
    }
  }

  async function removeRecord(record) {
    if (!options || !window.confirm(`Delete disposal form ${record.referenceNumber}? This cannot be undone.`)) return;
    try {
      if (options.connected) {
        await options.send("deleteWasteDisposal", { recordId: record.recordId, expectedRevision: record.revision });
      } else {
        await config.lock(() => {
          const current = config.readLocal();
          const index = current.findIndex((item) => item.recordId === record.recordId);
          if (index < 0 || current[index].revision !== record.revision) throw new Error("This disposal record changed. Refresh before deleting.");
          current.splice(index, 1);
          localStorage.setItem(config.storageKey, JSON.stringify(current));
        });
      }
      records = records.filter((item) => item.recordId !== record.recordId);
      if (selected?.recordId === record.recordId) { selected = null; review.hidden = true; }
      if (editing?.recordId === record.recordId) closeEditor();
      render();
      status.textContent = `Disposal form ${record.referenceNumber} deleted.`;
    } catch (error) {
      status.textContent = `Could not delete the disposal form: ${error.message}`;
    }
  }

  function validateReview(data) {
    if (!config.statuses.includes(data.status)) throw new Error("Select a valid endorsement status.");
    if (data.status !== config.statuses[0] && (!data.endorsementOfficial || !data.endorsementDate)) throw new Error("Enter the externally signing official and endorsement date.");
    if (data.status === config.statuses[0] && (data.endorsementOfficial || data.endorsementDate || data.denialReason)) throw new Error("Clear endorsement details while the decision is pending.");
    if (data.status === config.statuses[2] && !data.denialReason) throw new Error("Enter the reason for denial.");
    if (data.status !== config.statuses[2] && data.denialReason) throw new Error("A denial reason is only applicable to a denied form.");
    if (data.status === config.statuses[1] && !data.approvedHazardous && !data.approvedNonHazardous) throw new Error("Select at least one approved material category.");
    if (data.status !== config.statuses[1] && (data.approvedHazardous || data.approvedNonHazardous)) throw new Error("Material categories can only be marked approved when the disposal is approved.");
    if ((data.approvedHazardous && !selected.hazardous.length) || (data.approvedNonHazardous && !selected.nonHazardous.length)) throw new Error("Only declared material categories can be approved.");
    if (Boolean(data.examinationFindings) !== Boolean(data.examiner)) throw new Error("Enter both the examiner and examination findings.");
  }

  async function load(nextOptions) {
    options = nextOptions;
    const current = ++generation;
    selected = null;
    closeEditor();
    review.hidden = true;
    status.textContent = "Loading disposal forms...";
    try {
      const result = options.connected ? (await options.send("listWasteDisposal")).records : config.readLocal();
      if (current !== generation) return;
      if (!Array.isArray(result) || result.some((record) => !record || !record.recordId || !Array.isArray(record.hazardous) || !Array.isArray(record.nonHazardous))) throw new Error("Disposal records have an invalid format.");
      records = result;
      render();
      status.textContent = options.connected ? "Google Sheets · external decisions recorded by staff" : "Browser-local preview · not shared with EAD";
    } catch (error) {
      if (current !== generation) return;
      records = [];
      render();
      status.textContent = `Could not load disposal forms: ${error.message}`;
    }
  }

  view.querySelector("#waste-search").addEventListener("input", render);
  view.querySelector("#waste-filter").addEventListener("change", render);
  view.querySelector("#waste-refresh").addEventListener("click", () => load(options));
  table.addEventListener("click", async (event) => {
    const target = event.target.closest("[data-review], [data-edit], [data-print], [data-delete]");
    if (!target) return;
    const id = target.dataset.review || target.dataset.edit || target.dataset.print || target.dataset.delete;
    const record = records.find((item) => item.recordId === id);
    if (!record) return;
    if (target.dataset.review) openRecord(record);
    if (target.dataset.edit) await openEditor(record);
    if (target.dataset.print) {
      try { await window.EADWastePdf.open(record); } catch (error) { status.textContent = error.message || "The form could not be generated."; }
    }
    if (target.dataset.delete) await removeRecord(record);
  });
  view.querySelector("#waste-add").addEventListener("click", () => openEditor(null));
  view.querySelector("#waste-edit-close").addEventListener("click", closeEditor);
  editor.addEventListener("click", (event) => {
    const section = event.target.closest("[data-materials]");
    if (!section) return;
    if (event.target.closest("[data-add-row]")) addMaterialRow(section);
    if (event.target.closest("[data-remove-row]")) event.target.closest(".waste-edit-row").remove();
  });
  editForm.addEventListener("submit", saveEditor);
  view.querySelector("#waste-review-close").addEventListener("click", () => { review.hidden = true; selected = null; });
  view.querySelectorAll(".waste-modal-close").forEach((button) => button.addEventListener("click", () => {
    if (button.closest("#waste-edit")) closeEditor(); else { review.hidden = true; selected = null; }
  }));
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!editor.hidden) closeEditor(); else if (!review.hidden) { review.hidden = true; selected = null; }
  });
  view.querySelector("#waste-review-print").addEventListener("click", async () => {
    if (!selected) return;
    try { await window.EADWastePdf.open(selected); } catch (error) { status.textContent = error.message || "The form could not be generated."; }
  });
  view.querySelectorAll("[data-waste-review-status]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!selected || !options) return;
      form.elements.namedItem("status").value = button.dataset.wasteReviewStatus;
      form.requestSubmit();
    });
  });
  view.querySelector("#waste-review-delete").addEventListener("click", () => {
    if (selected) removeRecord(selected);
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!selected || !options) {
      reviewStatus.textContent = "Could not save the review because the selected application is no longer available. Close this window and refresh.";
      return;
    }
    const buttons = [...form.querySelectorAll("button")];
    buttons.forEach((button) => { button.disabled = true; });
    reviewStatus.textContent = "Saving review...";
    try {
      const data = {};
      ["status", "endorsementOfficial", "endorsementDate", "denialReason", "examinationFindings", "examiner"].forEach((field) => {
        data[field] = form.elements.namedItem(field).value.trim();
      });
      ["approvedHazardous", "approvedNonHazardous"].forEach((field) => { data[field] = form.elements.namedItem(field).checked; });
      validateReview(data);
      let saved;
      if (options.connected) {
        saved = await options.send("saveWasteDisposalReview", { recordId: selected.recordId, expectedRevision: selected.revision, review: data });
      } else {
        saved = await config.lock(() => {
          const current = config.readLocal();
          const index = current.findIndex((record) => record.recordId === selected.recordId);
          if (index < 0 || current[index].revision !== selected.revision) throw new Error("This disposal record changed. Refresh before saving.");
          const result = { ...current[index], ...data, revision: selected.revision + 1, reviewedBy: options.userName, reviewedAt: new Date().toISOString() };
          current[index] = result;
          localStorage.setItem(config.storageKey, JSON.stringify(current));
          return result;
        });
      }
      const index = records.findIndex((record) => record.recordId === saved.recordId);
      if (index >= 0) records[index] = saved;
      selected = saved;
      render();
      status.textContent = "External endorsement and examination details saved.";
      review.hidden = true;
    } catch (error) {
      const message = `Could not save disposal review: ${error.message}`;
      reviewStatus.textContent = message;
      status.textContent = message;
    } finally {
      buttons.forEach((button) => { button.disabled = false; });
    }
  });
  window.EADWasteMonitoring = Object.freeze({
    load,
    reset() {
      generation += 1;
      records = [];
      selected = null;
      options = null;
      closeEditor();
      review.hidden = true;
      form.reset();
      view.querySelector("#waste-details").textContent = "";
      status.textContent = "";
      render();
    }
  });
})();
