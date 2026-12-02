(function () {
  const categories = ["Import", "Export", "Constructive import", "Constructive export", "Trucks"];
  const monthInput = document.querySelector("#monthly-stat-month");
  const loadButton = document.querySelector("#monthly-stat-load");
  const status = document.querySelector("#monthly-stat-status");
  const form = document.querySelector("#monthly-stat-form");
  const fields = document.querySelector("#monthly-stat-fields");
  const container = document.querySelector("#monthly-stat-categories");
  const printButton = document.querySelector("#monthly-stat-print-button");
  const printPage = document.querySelector("#monthly-stat-print");
  const dashboard = document.querySelector("#monthly-stat-dashboard-content");
  let loadedMonth = "";
  let revision = "";
  let updatedAt = "";
  let updatedBy = "";
  let dirty = false;
  let generation = 0;

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("monthly-stat-status-error", isError);
  }

  function setBusy(busy) {
    monthInput.disabled = busy;
    loadButton.disabled = busy;
    fields.disabled = busy;
    form.querySelector('button[type="submit"]').disabled = busy;
    printButton.disabled = busy;
  }

  function makeInput(labelText, value, inputMode, key) {
    const label = document.createElement("label");
    label.className = "field";
    const text = document.createElement("span");
    text.textContent = labelText;
    const input = document.createElement("input");
    input.type = "text";
    input.inputMode = inputMode;
    input.maxLength = key === "unit" ? 100 : 22;
    input.value = value;
    input.dataset.field = key;
    label.append(text, input);
    return label;
  }

  function addQuantity(list, category, quantity = { unit: "", amount: "" }) {
    if (list.children.length >= 50) {
      setStatus(`${category}: no more than 50 quantity units are allowed.`, true);
      return false;
    }
    const row = document.createElement("div");
    row.className = "monthly-stat-quantity";
    row.append(makeInput(`${category} quantity`, quantity.amount, "decimal", "amount"));
    row.append(makeInput(`${category} unit`, quantity.unit, "text", "unit"));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "button button-outline";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${category} quantity`);
    remove.addEventListener("click", () => { row.remove(); markDirty(); });
    row.append(remove);
    list.append(row);
    return true;
  }

  function renderForm(report) {
    container.replaceChildren();
    report.categories.forEach((entry) => {
      const section = document.createElement("section");
      section.className = "monthly-stat-category";
      section.dataset.category = entry.category;
      const heading = document.createElement("h3");
      heading.textContent = entry.category;
      section.append(heading);
      const numbers = document.createElement("div");
      numbers.className = "monthly-stat-numbers";
      numbers.append(makeInput(entry.category === "Trucks" ? "Number of trucks" : "Transactions", entry.transactions, "numeric", "transactions"));
      if (entry.category !== "Trucks") {
        numbers.append(makeInput("Value (USD)", entry.usd, "decimal", "usd"));
        numbers.append(makeInput("Value (PHP)", entry.php, "decimal", "php"));
      }
      section.append(numbers);
      if (entry.category !== "Trucks") {
        const list = document.createElement("div");
        list.className = "monthly-stat-quantities";
        entry.quantities.forEach((quantity) => addQuantity(list, entry.category, quantity));
        const add = document.createElement("button");
        add.type = "button";
        add.className = "button button-outline";
        add.textContent = "Add quantity";
        add.setAttribute("aria-label", `Add ${entry.category} quantity`);
        add.addEventListener("click", () => { if (addQuantity(list, entry.category)) markDirty(); });
        section.append(list, add);
      }
      container.append(section);
    });
    document.querySelector("#monthly-stat-heading").textContent = `Monthly report: ${report.month}`;
    form.classList.remove("is-hidden");
  }

  function renderDashboard(report, month) {
    dashboard.replaceChildren();
    if (!report) {
      dashboard.textContent = month ? `No saved monthly report for ${month}.` : "No saved monthly report loaded.";
      return;
    }
    const heading = document.createElement("p");
    heading.textContent = `Saved report for ${report.month} · Blank values are unavailable.`;
    const cards = document.createElement("div");
    cards.className = "monthly-stat-dashboard-grid";
    report.categories.forEach((entry) => {
      const card = document.createElement("div");
      card.className = "monthly-stat-dashboard-card";
      const label = document.createElement("span");
      label.textContent = entry.category === "Trucks" ? "Trucks" : `${entry.category} transactions`;
      const value = document.createElement("strong");
      value.textContent = entry.transactions || "—";
      card.append(label, value);
      cards.append(card);
    });
    const wrap = document.createElement("div");
    wrap.className = "table-wrap";
    const table = document.createElement("table");
    const header = table.createTHead().insertRow();
    ["Category", "Transactions / trucks", "Value (USD)", "Value (PHP)", "Quantities by unit"].forEach((label) => {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = label;
      header.append(cell);
    });
    const body = table.createTBody();
    report.categories.forEach((entry) => {
      const row = body.insertRow();
      const quantities = entry.quantities.map((quantity) => `${quantity.amount} ${quantity.unit}`).join("; ");
      [entry.category, entry.transactions, entry.usd, entry.php, quantities].forEach((value) => {
        row.insertCell().textContent = value || "—";
      });
    });
    wrap.append(table);
    dashboard.append(heading, cards, wrap);
  }

  function emptyReport(month) {
    return {
      month,
      categories: categories.map((category) => ({ category, transactions: "", usd: "", php: "", quantities: [] }))
    };
  }

  function validResponse(result, month) {
    if (!result || typeof result.revision !== "string") return false;
    if (!result.report) return result.report === null && result.revision === "";
    if (!result.revision || result.report.month !== month || !Array.isArray(result.report.categories) ||
        result.report.categories.length !== categories.length) return false;
    return categories.every((category) => {
      const entries = result.report.categories.filter((entry) => entry && entry.category === category);
      if (entries.length !== 1) return false;
      const entry = entries[0];
      return ["transactions", "usd", "php"].every((key) => typeof entry[key] === "string") &&
        Array.isArray(entry.quantities) && entry.quantities.every((quantity) =>
          quantity && typeof quantity.unit === "string" && typeof quantity.amount === "string");
    });
  }

  function markDirty() {
    dirty = true;
    setStatus(`Editing ${loadedMonth}. Changes have not been saved.`);
  }

  function collect() {
    let hasValue = false;
    function numeric(value, whole, label) {
      const text = value.trim();
      if (text && !(whole ? /^\d{1,15}$/ : /^\d{1,15}(\.\d{1,6})?$/).test(text)) {
        throw new Error(`${label} must be non-negative with at most 15 whole digits${whole ? "" : " and 6 decimal places"}.`);
      }
      if (text) hasValue = true;
      return text;
    }
    const entries = Array.from(container.querySelectorAll(".monthly-stat-category"), (section) => {
      const category = section.dataset.category;
      const value = (key) => section.querySelector(`[data-field="${key}"]`)?.value || "";
      const transactions = numeric(value("transactions"), true, `${category} count`);
      const usd = numeric(value("usd"), false, `${category} USD value`);
      const php = numeric(value("php"), false, `${category} PHP value`);
      const units = new Set();
      const quantities = Array.from(section.querySelectorAll(".monthly-stat-quantity"), (row) => {
        const unit = row.querySelector('[data-field="unit"]').value.trim();
        const rawAmount = row.querySelector('[data-field="amount"]').value.trim();
        if (!unit && !rawAmount) return null;
        if (!unit || unit.length > 100 || /[\u0000-\u001f]/.test(unit) || units.has(unit.toUpperCase())) {
          throw new Error(`${category}: quantity units must be unique and nonempty.`);
        }
        units.add(unit.toUpperCase());
        const amount = numeric(rawAmount, false, `${category} quantity for ${unit}`);
        if (!amount) throw new Error(`${category}: enter a quantity for ${unit}.`);
        return { unit, amount };
      }).filter(Boolean);
      return { category, transactions, usd, php, quantities };
    });
    if (!hasValue) throw new Error("Enter at least one count, value, or quantity.");
    return { month: loadedMonth, categories: entries };
  }

  function reset() {
    generation += 1;
    loadedMonth = "";
    revision = "";
    updatedAt = "";
    updatedBy = "";
    dirty = false;
    form.classList.add("is-hidden");
    container.replaceChildren();
    document.querySelector("#monthly-stat-entry").open = false;
    renderDashboard(null);
    setBusy(false);
    setStatus("Choose a month and select Load month. Shared reports require a connected Google Sheets backend.");
  }

  loadButton.addEventListener("click", async () => {
    const month = monthInput.value;
    if (!/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month)) {
      setStatus("Choose a valid report month.", true);
      return;
    }
    if (!isSheetsConnected() || !eadSessionToken) {
      setStatus("Shared reports require a connected Google Sheets backend and a staff session.", true);
      return;
    }
    if (dirty && !window.confirm("Discard unsaved changes and load the selected month?")) return;
    const request = ++generation;
    setBusy(true);
    setStatus(`Loading ${month} from Google Sheets…`);
    try {
      const result = await sendDatabaseRequest("getMonthlyStatReport", { month });
      if (request !== generation) return;
      if (!validResponse(result, month)) {
        throw new Error("The server returned an invalid monthly report.");
      }
      loadedMonth = month;
      revision = result.revision;
      updatedAt = result.updatedAt || "";
      updatedBy = result.updatedBy || "";
      dirty = false;
      renderForm(result.report || emptyReport(month));
      renderDashboard(result.report, month);
      setStatus(result.report ? `Loaded ${month}. Last saved ${updatedAt} by ${updatedBy}.` : `No report exists for ${month}; enter a new shared report.`);
    } catch (error) {
      if (request === generation) setStatus(`Could not load the monthly report: ${error.message}`, true);
    } finally {
      if (request === generation) setBusy(false);
    }
  });

  monthInput.addEventListener("change", () => {
    if (loadedMonth && monthInput.value !== loadedMonth) {
      setStatus(`The open form is for ${loadedMonth}. Select Load month to switch; unsaved edits remain in the open form.`);
    }
  });

  form.addEventListener("input", markDirty);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (monthInput.value !== loadedMonth) {
      setStatus(`This form is for ${loadedMonth}. Select Load month to switch, or select ${loadedMonth} before saving.`, true);
      return;
    }
    let report;
    try { report = collect(); } catch (error) { setStatus(error.message, true); return; }
    if (!isSheetsConnected() || !eadSessionToken) {
      setStatus("Shared reports require a connected Google Sheets backend and a staff session.", true);
      return;
    }
    const request = ++generation;
    setBusy(true);
    setStatus(`Saving ${loadedMonth} to Google Sheets…`);
    try {
      const result = await sendDatabaseRequest("saveMonthlyStatReport", { report, revision });
      if (request !== generation) return;
      if (!validResponse(result, loadedMonth) || !result.report) {
        throw new Error("The server did not confirm the saved report. Reload the month to verify it.");
      }
      revision = result.revision;
      updatedAt = result.updatedAt || "";
      updatedBy = result.updatedBy || "";
      dirty = false;
      renderForm(result.report);
      renderDashboard(result.report, loadedMonth);
      setStatus(`Saved ${loadedMonth} to Google Sheets. Last saved ${updatedAt} by ${updatedBy}.`);
      if (window.EADStatisticalReport) {
        window.EADStatisticalReport.refreshYear(loadedMonth.slice(0, 4));
      }
    } catch (error) {
      if (request === generation) setStatus(`Could not save the monthly report: ${error.message}`, true);
    } finally {
      if (request === generation) setBusy(false);
    }
  });

  printButton.addEventListener("click", () => {
    if (monthInput.value !== loadedMonth) {
      setStatus(`This form is for ${loadedMonth}. Select Load month to switch, or select ${loadedMonth} before printing.`, true);
      return;
    }
    let report;
    try { report = collect(); } catch (error) { setStatus(error.message, true); return; }
    printPage.replaceChildren();
    function appendText(tag, text) {
      const element = document.createElement(tag);
      element.textContent = text;
      printPage.append(element);
    }
    appendText("h1", "EAD Monthly Statistical Report");
    appendText("p", `Month: ${report.month} · ${dirty || !revision ? "DRAFT — unsaved changes" : `Saved ${updatedAt} by ${updatedBy}`}`);
    appendText("p", "Blank values are unavailable. Quantities are listed separately by unit.");
    const table = document.createElement("table");
    const header = table.createTHead().insertRow();
    ["Category", "Transactions / trucks", "Value (USD)", "Value (PHP)", "Quantities by unit"].forEach((value) => {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = value;
      header.append(cell);
    });
    const body = table.createTBody();
    report.categories.forEach((entry) => {
      const row = body.insertRow();
      const quantities = entry.quantities.map((quantity) => `${quantity.amount} ${quantity.unit}`).join("; ");
      [entry.category, entry.transactions, entry.usd, entry.php, quantities].forEach((value) => {
        row.insertCell().textContent = value || "—";
      });
    });
    printPage.append(table);
    document.body.classList.add("printing-monthly-stat");
    window.print();
  });

  window.addEventListener("afterprint", () => document.body.classList.remove("printing-monthly-stat"));
  window.addEventListener("beforeunload", (event) => {
    if (!dirty) return;
    event.preventDefault();
    event.returnValue = "";
  });
  monthInput.value = window.EAD_EXAMINATION_FORM.filedDateTime().date.slice(0, 7);
  window.EADMonthlyStatReport = { reset, hasUnsavedChanges: () => dirty };
}());
