window.EAD_WASTE_DISPOSAL = Object.freeze({
  storageKey: "ead-waste-disposal-records-v1",
  sequenceKey: "ead-waste-disposal-sequences-v1",
  fields: ["company", "enterpriseContact", "enterprisePhone", "email", "buyer", "buyerContact", "buyerPhone", "disposalDate", "carrierCount", "plates", "officialName"],
  statuses: ["Pending endorsement", "Approved for disposal", "Denied for disposal"],
  readLocal() {
    const raw = localStorage.getItem(this.storageKey);
    const records = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(records)) throw new Error("Saved waste disposal records have an invalid format.");
    return records;
  },
  lock(callback) {
    if (!navigator.locks) throw new Error("This browser cannot safely synchronize waste disposal records. Use a browser with Web Locks support.");
    return navigator.locks.request(this.storageKey, callback);
  },
  nextNumber(records) {
    const year = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", year: "numeric" }).format(new Date());
    const raw = localStorage.getItem(this.sequenceKey);
    const sequences = raw === null ? {} : JSON.parse(raw);
    if (!sequences || typeof sequences !== "object" || Array.isArray(sequences)) throw new Error("Saved waste disposal sequences have an invalid format.");
    let highest = Number(sequences[year] || 0);
    if (!Number.isSafeInteger(highest) || highest < 0) throw new Error("Saved waste disposal sequence is invalid.");
    const pattern = new RegExp(`^PREVIEW-SWDF-(\\d+)-${year.slice(-2)}$`);
    records.forEach((record) => {
      const match = pattern.exec(String(record.referenceNumber || ""));
      if (match) highest = Math.max(highest, Number(match[1]));
    });
    if (highest >= 999999) throw new Error("The preview waste disposal reference sequence is exhausted.");
    sequences[year] = highest + 1;
    localStorage.setItem(this.sequenceKey, JSON.stringify(sequences));
    return `PREVIEW-SWDF-${String(highest + 1).padStart(4, "0")}-${year.slice(-2)}`;
  },
  escape(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  },
  printMarkup(record) {
    const escape = this.escape;
    const fields = [
      ["Enterprise", record.company], ["Reference number", record.referenceNumber],
      ["Enterprise contact person and number", `${record.enterpriseContact} / ${record.enterprisePhone}`],
      ["Contact email", record.email], ["Date of disposal", record.disposalDate],
      ["Accredited scrap buyer", record.buyer], ["Buyer contact person and number", `${record.buyerContact} / ${record.buyerPhone}`],
      ["Number of carriers", record.carrierCount], ["Plate numbers", record.plates]
    ];
    const materialTable = (title, items) => `<h2>${title}</h2><table><thead><tr><th>Item description</th><th>Quantity and unit</th></tr></thead><tbody>${items.length ? items.map((item) => `<tr><td>${escape(item.description)}</td><td>${escape(item.quantity)}</td></tr>`).join("") : '<tr><td colspan="2">None declared</td></tr>'}</tbody></table>`;
    return `<h1>Scrap and Waste Disposal — Portal Summary</h1><p>Attach this summary to the official EAD-FM-014 Rev. 03 form. Reference: ${escape(record.referenceNumber)}. This summary is not the official form.</p>
      <table><tbody>${fields.map(([label, value]) => `<tr><th>${escape(label)}</th><td>${escape(value)}</td></tr>`).join("")}</tbody></table>
      ${materialTable("Hazardous materials", record.hazardous)}${materialTable("Non-hazardous materials", record.nonHazardous)}
      <h2>Enterprise declaration</h2><p>The enterprise declares that the information provided is true and complete.</p>
      <p class="signature-line">_______________________________________<br>${escape(record.officialName)} — Enterprise authorized official, handwritten signature</p>
      <h2>FFD–EUD endorsement</h2><p>☐ Approved for disposal: ☐ Hazardous &nbsp; ☐ Non-hazardous &nbsp;&nbsp; ☐ Denied for disposal</p><p>Reason if denied: ___________________________________________________________</p>
      <p class="signature-line">_______________________________________<br>FFD–EUD authorized official, printed name and handwritten signature / date</p>
      <h2>EAD examination</h2><p>Findings: __________________________________________________________________</p>
      <p class="signature-line">_______________________________________<br>EAD examiner, printed name and handwritten signature / date</p>`;
  }
});
