(function () {
  const yearSelect = document.querySelector("#stat-report-year");
  const periodSelect = document.querySelector("#stat-report-period");
  const monthSelect = document.querySelector("#stat-report-month");
  const categorySelect = document.querySelector("#stat-report-category");
  const previous = document.querySelector("#stat-report-quantity-previous");
  const next = document.querySelector("#stat-report-quantity-next");
  const impexPrevious = document.querySelector("#impex-report-previous");
  const impexNext = document.querySelector("#impex-report-next");
  
  // IMPEX search/filter elements
  const impexSearchType = document.querySelector("#impex-search-type");
  const impexSearchCompany = document.querySelector("#impex-search-company");
  const impexSearchPermit = document.querySelector("#impex-search-permit");
  const impexSearchPort = document.querySelector("#impex-search-port");
  const impexSearchExaminer = document.querySelector("#impex-search-examiner");
  const impexSearchClear = document.querySelector("#impex-search-clear");
  
  const requiredTables = ["monthly", "annual", "monthlyQuantities", "annualQuantities", "pesoValues", "issues"];
  const quantityPageSize = 50;
  const impexPageSize = 50;
  let quantityPage = 1;
  let impexPage = 1;

  function number(value) {
    return value == null ? "—" : value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  }

  function table(selector, headings, rows) {
    const element = document.querySelector(selector);
    const header = document.createElement("tr");
    headings.forEach((heading) => {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = heading;
      header.append(cell);
    });
    element.tHead.replaceChildren(header);
    const body = element.tBodies[0];
    body.replaceChildren();
    if (!rows.length) {
      const row = body.insertRow();
      const cell = row.insertCell();
      cell.colSpan = headings.length;
      cell.textContent = "No data available for this selection.";
      return;
    }
    const fragment = document.createDocumentFragment();
    rows.forEach((values) => {
      const row = document.createElement("tr");
      values.forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value == null ? "—" : String(value);
        row.append(cell);
      });
      fragment.append(row);
    });
    body.append(fragment);
  }

  function renderDashboard(rows, annual, year, month, category) {
    const records = rows.map((row) => annual
      ? { category: row[1], count: row[2], usd: row[3] }
      : { category: row[2], count: row[3], usd: row[4] });
    const total = (items, field) => {
      const values = items.map((item) => item[field]).filter(Number.isFinite);
      return values.length ? values.reduce((sum, value) => sum + value, 0) : null;
    };
    const trade = records.filter((item) => item.category !== "Trucks");
    const trucks = records.filter((item) => item.category === "Trucks");
    document.querySelector("#stat-dashboard-period").textContent =
      `${annual ? "Yearly" : month || "All months"} · ${year} · ${category || "All categories"}`;
    document.querySelector("#stat-dashboard-transactions").textContent = number(total(trade, "count"));
    document.querySelector("#stat-dashboard-trucks").textContent = number(total(trucks, "count"));
    document.querySelector("#stat-dashboard-usd").textContent = number(total(trade, "usd"));

    const container = document.querySelector("#stat-dashboard-breakdown");
    container.replaceChildren();
    const categories = ["Import", "Export", "Constructive import", "Constructive export"]
      .filter((name) => !category || name === category)
      .map((name) => ({ name, count: total(trade.filter((item) => item.category === name), "count") }));
    if (!categories.length || categories.every((item) => item.count === null)) {
      const message = document.createElement("p");
      message.className = "dashboard-empty";
      message.textContent = "No transaction count data available for this selection.";
      container.append(message);
      return;
    }
    const maximum = Math.max(0, ...categories.map((item) => item.count || 0));
    categories.forEach((item) => {
      const row = document.createElement("div");
      row.className = "stat-dashboard-bar-row";
      const label = document.createElement("span");
      label.textContent = item.name;
      const track = document.createElement("span");
      track.className = "stat-dashboard-bar-track";
      track.setAttribute("aria-hidden", "true");
      const bar = document.createElement("span");
      bar.style.width = `${maximum && item.count !== null ? Math.max(0, item.count / maximum * 100) : 0}%`;
      track.append(bar);
      const value = document.createElement("strong");
      value.textContent = number(item.count);
      row.append(label, track, value);
      container.append(row);
    });
  }

  function renderImpexReport() {
    const fabData = window.EAD_FAB_EXAMINATION;
    if (!fabData || !fabData.headers || !fabData.rows) {
      return;
    }

    const headers = fabData.headers;
    const year = Number(yearSelect.value);

    // Find column indices for required fields
    const getColumnIndex = (name) => headers.findIndex((h) => h.trim().toLowerCase() === name.toLowerCase());
    const dateFiledIdx = getColumnIndex("Date Filed");
    const typeIdx = getColumnIndex("Type of Shipment");
    const companyIdx = getColumnIndex("Company");
    const permitIdx = getColumnIndex("Permit Number");
    const portIdx = getColumnIndex("Port Of Loading/Discharge");
    const vesselIdx = getColumnIndex("Vessel");
    const transhipmentNumIdx = getColumnIndex("Transhipment Number");
    const examinerIdx = getColumnIndex("Attended by");

    // Get filter values
    const filterType = impexSearchType.value.toUpperCase();
    const filterCompany = impexSearchCompany.value.toLowerCase().trim();
    const filterPermit = impexSearchPermit.value.toLowerCase().trim();
    const filterPort = impexSearchPort.value.toLowerCase().trim();
    const filterExaminer = impexSearchExaminer.value.toLowerCase().trim();

    // Filter rows by year and search criteria
    const impexRows = fabData.rows.filter((row) => {
      if (!row[dateFiledIdx]) return false;
      const rowYear = new Date(row[dateFiledIdx]).getFullYear();
      if (rowYear !== year) return false;

      // Apply type filter
      if (filterType && (row[typeIdx] || "").toUpperCase() !== filterType) return false;

      // Apply company filter
      if (filterCompany && !(row[companyIdx] || "").toLowerCase().includes(filterCompany)) return false;

      // Apply permit filter
      if (filterPermit && !(row[permitIdx] || "").toLowerCase().includes(filterPermit)) return false;

      // Apply port filter
      if (filterPort && !(row[portIdx] || "").toLowerCase().includes(filterPort)) return false;

      // Apply examiner filter
      if (filterExaminer && !(row[examinerIdx] || "").toLowerCase().includes(filterExaminer)) return false;

      return true;
    });

    // Extract the required fields
    const impexData = impexRows.map((row) => [
      row[typeIdx] || "—",
      row[companyIdx] || "—",
      row[permitIdx] || "—",
      "—",
      row[portIdx] || "—",
      "—",
      "—",
      "—",
      row[dateFiledIdx] || "—",
      row[examinerIdx] || "—",
      "—",
      "—",
      row[transhipmentNumIdx] || "—"
    ]);

    const impexPages = Math.max(1, Math.ceil(impexData.length / impexPageSize));
    impexPage = Math.min(impexPage, impexPages);
    const start = (impexPage - 1) * impexPageSize;
    table(
      "#impex-report-table",
      ["Type", "Enterprise", "Admission Permit", "Commodity Description", "Transhipment Port", "Gross Weight", "Country of Origin", "Quantity", "Date of Inspection", "Name of Examiner", "Measurement", "Value", "Transhipment Permit"],
      impexData.slice(start, start + impexPageSize)
    );
    document.querySelector("#impex-report-count").textContent = impexData.length
      ? `Showing ${start + 1}–${Math.min(start + impexPageSize, impexData.length)} of ${impexData.length.toLocaleString()} IMPEX records`
      : "No IMPEX records";
    document.querySelector("#impex-report-page").textContent = `Page ${impexPage} of ${impexPages}`;
    impexPrevious.disabled = impexPage === 1;
    impexNext.disabled = impexPage === impexPages;
  }

  function render() {
    const data = window.EAD_STATISTICAL_REPORT;
    const error = document.querySelector("#stat-report-error");
    const content = document.querySelector("#stat-report-content");
    if (!data || requiredTables.some((key) => !Array.isArray(data[key]))) {
      error.textContent = "The statistical report data could not be loaded. Check that the report data file is available.";
      error.classList.remove("is-hidden");
      content.classList.add("is-hidden");
      document.querySelector("#stat-report-dashboard").classList.add("is-hidden");
      return;
    }
    error.classList.add("is-hidden");
    content.classList.remove("is-hidden");
    document.querySelector("#stat-report-dashboard").classList.remove("is-hidden");

    const year = Number(yearSelect.value);
    const annual = periodSelect.value === "annual";
    const month = annual ? "" : monthSelect.value;
    const category = categorySelect.value;
    monthSelect.disabled = annual;
    const matchesCategory = (value) => !category || value === category;
    const matchesMonth = (value) => !month || value === month;

    const summaryRows = annual
      ? data.annual.filter((row) => row[0] === year && matchesCategory(row[1]))
      : data.monthly.filter((row) => row[0] === year && matchesMonth(row[1]) && matchesCategory(row[2]));
    renderDashboard(summaryRows, annual, year, month, category);
    const summary = annual
      ? summaryRows.map((row) => [
        String(year), row[1], number(row[2]), number(row[3]),
        `${row[6]} · Count: ${row[4]} months; USD: ${row[5]} months`
      ])
      : summaryRows.map((row) => [
        row[1], row[2], number(row[3]), number(row[4]), row[5]
      ]);
    table("#stat-report-summary", ["Period", "Category", "Transactions / trucks", "Value (USD)", "Coverage"], summary);

    const quantities = annual
      ? data.annualQuantities.filter((row) => row[0] === year && matchesCategory(row[1])).map((row) => [
        String(year), row[1], row[2], number(row[3]), row[4]
      ])
      : data.monthlyQuantities.filter((row) => row[0] === year && matchesMonth(row[1]) && matchesCategory(row[2])).map((row) => [
        row[1], row[2], row[3], number(row[4]), "See source data issues"
      ]);
    const quantityPages = Math.max(1, Math.ceil(quantities.length / quantityPageSize));
    quantityPage = Math.min(quantityPage, quantityPages);
    const start = (quantityPage - 1) * quantityPageSize;
    table("#stat-report-quantities", ["Period", "Source sheet category", "Source unit", "Quantity", "Coverage"], quantities.slice(start, start + quantityPageSize));
    document.querySelector("#stat-report-quantity-count").textContent = quantities.length
      ? `Showing ${start + 1}–${Math.min(start + quantityPageSize, quantities.length)} of ${quantities.length.toLocaleString()} quantity groups`
      : "No quantity groups";
    document.querySelector("#stat-report-quantity-page").textContent = `Page ${quantityPage} of ${quantityPages}`;
    previous.disabled = quantityPage === 1;
    next.disabled = quantityPage === quantityPages;

    const pesos = data.pesoValues.filter((row) =>
      row[0] === year && matchesCategory(row[2]) &&
      (annual ? row[1] === "Annual total" : row[1] !== "Annual total" && matchesMonth(row[1]))
    ).map((row) => [row[1], row[2], number(row[3]), row[4]]);
    table("#stat-report-pesos", ["Period", "Source sheet category", "Value (PHP)", "Coverage"], pesos);

    const issues = data.issues.filter((row) =>
      row[0] === year && matchesCategory(row[2]) && (!month || row[1] === month || row[1] === "Unassigned")
    );
    const issueContainer = document.querySelector("#stat-report-issues");
    issueContainer.replaceChildren();
    if (!issues.length) {
      const message = document.createElement("p");
      message.textContent = "No source data issues recorded for this selection. This does not guarantee completeness.";
      issueContainer.append(message);
    } else {
      const list = document.createElement("ul");
      issues.forEach((row) => {
        const item = document.createElement("li");
        item.textContent = `${row[1]} · ${row[2]}: ${row[3]}`;
        list.append(item);
      });
      issueContainer.append(list);
    }

    renderImpexReport();
  }

  [yearSelect, periodSelect, monthSelect, categorySelect].forEach((select) => select.addEventListener("change", () => {
    quantityPage = 1;
    impexPage = 1;
    render();
  }));
  previous.addEventListener("click", () => { quantityPage -= 1; render(); });
  next.addEventListener("click", () => { quantityPage += 1; render(); });
  impexPrevious.addEventListener("click", () => { impexPage -= 1; renderImpexReport(); });
  impexNext.addEventListener("click", () => { impexPage += 1; renderImpexReport(); });
  
  // IMPEX search filter event listeners
  [impexSearchType, impexSearchCompany, impexSearchPermit, impexSearchPort, impexSearchExaminer].forEach((filter) => {
    if (filter) {
      filter.addEventListener("change", () => { impexPage = 1; renderImpexReport(); });
      filter.addEventListener("input", () => { impexPage = 1; renderImpexReport(); });
    }
  });
  
  // Clear filters button
  if (impexSearchClear) {
    impexSearchClear.addEventListener("click", () => {
      impexSearchType.value = "";
      impexSearchCompany.value = "";
      impexSearchPermit.value = "";
      impexSearchPort.value = "";
      impexSearchExaminer.value = "";
      impexPage = 1;
      renderImpexReport();
    });
  }
  
  window.EADStatisticalReport = { render };
}());
