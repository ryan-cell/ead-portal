(() => {
  const config = window.EAD_WASTE_DISPOSAL;
  const view = document.querySelector("#waste-disposal-view");
  const table = view.querySelector("tbody");
  const status = view.querySelector("#waste-monitor-status");
  const review = view.querySelector("#waste-review");
  const form = view.querySelector("#waste-review-form");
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
      <td>${escape(record.status)}</td><td><button class="button button-outline" type="button" data-review="${escape(record.recordId)}">Review</button></td>
    </tr>`).join("") : '<tr><td colspan="5">No matching disposal forms.</td></tr>';
    view.querySelector("#waste-count").textContent = `${filtered.length} of ${records.length} records`;
  }

  function renderMaterials(rows) {
    return rows.length ? `<ul>${rows.map((item) => `<li>${escape(item.description)} — ${escape(item.quantity)}</li>`).join("")}</ul>` : "<p>None declared</p>";
  }

  function openRecord(record) {
    selected = record;
    const fields = [
      ["Reference", record.referenceNumber], ["Enterprise", record.company], ["Enterprise contact", `${record.enterpriseContact} / ${record.enterprisePhone}`],
      ["Contact email", record.email], ["Disposal date", record.disposalDate], ["Accredited scrap buyer", record.buyer],
      ["Buyer contact", `${record.buyerContact} / ${record.buyerPhone}`], ["Carriers", record.carrierCount],
      ["Plate numbers", record.plates], ["Enterprise official (printed name)", record.officialName]
    ];
    view.querySelector("#waste-details").innerHTML = `<dl>${fields.map(([label, value]) => `<dt>${escape(label)}</dt><dd>${escape(value)}</dd>`).join("")}</dl>
      <h3>Hazardous materials</h3>${renderMaterials(record.hazardous)}
      <h3>Non-hazardous materials</h3>${renderMaterials(record.nonHazardous)}
      <p>Signatures are handwritten on the physical form; names entered here are not electronic signatures.</p>`;
    ["status", "endorsementOfficial", "endorsementDate", "denialReason", "examinationFindings", "examiner"].forEach((field) => {
      form.elements.namedItem(field).value = record[field] || "";
    });
    ["approvedHazardous", "approvedNonHazardous"].forEach((field) => {
      form.elements.namedItem(field).checked = record[field] === true;
    });
    review.hidden = false;
    review.scrollIntoView({ behavior: "smooth", block: "start" });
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
  table.addEventListener("click", (event) => {
    const button = event.target.closest("[data-review]");
    if (!button) return;
    const record = records.find((item) => item.recordId === button.dataset.review);
    if (record) openRecord(record);
  });
  view.querySelector("#waste-review-close").addEventListener("click", () => { review.hidden = true; selected = null; });
  view.querySelector("#waste-review-print").addEventListener("click", async () => {
    if (!selected) return;
    try { await window.EADWastePdf.open(selected); } catch (error) { status.textContent = error.message || "The form could not be generated."; }
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!selected || !options) return;
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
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
      status.textContent = `Could not save disposal review: ${error.message}`;
    } finally {
      button.disabled = false;
    }
  });
  window.EADWasteMonitoring = Object.freeze({
    load,
    reset() {
      generation += 1;
      records = [];
      selected = null;
      options = null;
      review.hidden = true;
      form.reset();
      view.querySelector("#waste-details").textContent = "";
      status.textContent = "";
      render();
    }
  });
})();
