(function () {
  const yearSelect = document.querySelector("#stat-report-year");
  const periodSelect = document.querySelector("#stat-report-period");
  const monthSelect = document.querySelector("#stat-report-month");
  const categorySelect = document.querySelector("#stat-report-category");
  const reportRefresh = document.querySelector("#stat-report-refresh");
  const impexPrevious = document.querySelector("#impex-report-previous");
  const impexNext = document.querySelector("#impex-report-next");
  
  // IMPEX search/filter elements
  const impexSearchType = document.querySelector("#impex-search-type");
  const impexSearchCompany = document.querySelector("#impex-search-company");
  const impexSearchPermit = document.querySelector("#impex-search-permit");
  const impexSearchPort = document.querySelector("#impex-search-port");
  const impexSearchExaminer = document.querySelector("#impex-search-examiner");
  const impexSearchClear = document.querySelector("#impex-search-clear");
  
  const requiredTables = ["monthly", "annual", "companyDetails", "truckBreakdown", "historicalAnnual", "historicalConstructive", "historicalTrucks"];
  const impexPageSize = 50;
  const reportChartColors = ["#5277e4", "#39a37c", "#e5a84e", "#8c6bd1", "#e07872"];
  const reportMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  let impexPage = 1;
  let sharedReportYear = "";
  let sharedMonthlyReports = [];
  let loadingReportYear = "";
  let failedReportYear = "";
  let reportLoadGeneration = 0;

  function number(value) {
    return value == null ? "—" : value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  }

  function numericOrNull(value) {
    return value == null || value === "" ? null : Number(value);
  }

  function sharedReportRows(reports) {
    return reports.flatMap(({ report }) => {
      const [year, month] = report.month.split("-").map(Number);
      const monthName = reportMonths[month - 1];
      return report.categories.map((entry) => [
        year,
        monthName,
        entry.category,
        numericOrNull(entry.transactions),
        numericOrNull(entry.usd),
        `Shared report · ${report.month}`
      ]);
    });
  }

  function monthlyRowsForYear(data, year) {
    const rows = new Map(data.monthly
      .filter((row) => row[0] === year)
      .map((row) => [`${row[1]}|${row[2]}`, row]));
    if (sharedReportYear === String(year)) {
      sharedReportRows(sharedMonthlyReports).forEach((row) => {
        rows.set(`${row[1]}|${row[2]}`, row);
      });
    }
    return [...rows.values()].sort((left, right) =>
      reportMonths.indexOf(left[1]) - reportMonths.indexOf(right[1])
    );
  }

  function annualRowsFromMonthly(monthlyRows, year) {
    return ["Import", "Export", "Constructive import", "Constructive export", "Trucks"].map((category) => {
      const rows = monthlyRows.filter((row) => row[2] === category);
      const counts = rows.map((row) => row[3]).filter(Number.isFinite);
      const values = rows.map((row) => row[4]).filter(Number.isFinite);
      return [
        year,
        category,
        counts.length ? counts.reduce((sum, value) => sum + value, 0) : null,
        values.length ? values.reduce((sum, value) => sum + value, 0) : null,
        counts.length,
        values.length,
        "Calculated from available monthly reports; blank values are excluded."
      ];
    }).filter((row) => row[4] || row[5]);
  }

  function validSharedReports(result, year) {
    const categories = ["Import", "Export", "Constructive import", "Constructive export", "Trucks"];
    if (!result || !Array.isArray(result.reports)) return false;
    const seenMonths = new Set();
    return result.reports.every((saved) => {
      const report = saved && saved.report;
      if (!report || !new RegExp(`^${year}-(0[1-9]|1[0-2])$`).test(report.month) ||
          seenMonths.has(report.month) || !Array.isArray(report.categories) ||
          report.categories.length !== categories.length) return false;
      seenMonths.add(report.month);
      return categories.every((category) => {
        const entries = report.categories.filter((entry) => entry && entry.category === category);
        if (entries.length !== 1) return false;
        const entry = entries[0];
        return ["transactions", "usd", "php"].every((key) => typeof entry[key] === "string") &&
          Array.isArray(entry.quantities) && entry.quantities.every((quantity) =>
            quantity && typeof quantity.unit === "string" && typeof quantity.amount === "string");
      });
    });
  }

  function updateSourceStatus(year) {
    const status = document.querySelector("#stat-report-source-status");
    if (loadingReportYear === String(year)) {
      status.textContent = `Loading saved monthly reports for ${year}…`;
    } else if (failedReportYear === String(year)) {
      return;
    } else if (!isSheetsConnected() || !eadSessionToken) {
      status.textContent = "Sign in with a connected Google Sheets backend to load shared monthly reports. The October 2026 snapshot remains available when 2026 is selected.";
    } else if (sharedReportYear === String(year)) {
      status.textContent = sharedMonthlyReports.length
        ? `${sharedMonthlyReports.length} saved month(s) loaded for ${year}. Saved values replace only the matching month in the workbook summary.`
        : `No saved monthly reports for ${year}. The October 2026 snapshot remains available when 2026 is selected.`;
    }
  }

  async function loadSharedReports(year) {
    const yearText = String(year);
    if (!/^[1-9]\d{3}$/.test(yearText) || !isSheetsConnected() || !eadSessionToken ||
        sharedReportYear === yearText || loadingReportYear === yearText || failedReportYear === yearText) return;
    const request = ++reportLoadGeneration;
    loadingReportYear = yearText;
    updateSourceStatus(yearText);
    try {
      const result = await sendDatabaseRequest("getMonthlyStatReports", { year: yearText });
      if (request !== reportLoadGeneration) return;
      if (!validSharedReports(result, yearText)) {
        throw new Error("The server returned invalid monthly report data.");
      }
      sharedMonthlyReports = result.reports;
      sharedReportYear = yearText;
      failedReportYear = "";
      updateSourceStatus(yearText);
      render();
    } catch (error) {
      if (request !== reportLoadGeneration) return;
      failedReportYear = yearText;
      document.querySelector("#stat-report-source-status").textContent =
        `Could not load saved reports for ${yearText}: ${error.message}`;
    } finally {
      if (request === reportLoadGeneration) {
        loadingReportYear = "";
        updateSourceStatus(yearText);
      }
    }
  }

  reportMonths.forEach((month) => {
    const option = document.createElement("option");
    option.value = month;
    option.textContent = month;
    monthSelect.append(option);
  });
  monthSelect.value = "October";

  reportRefresh.addEventListener("click", () => {
    reportLoadGeneration += 1;
    sharedReportYear = "";
    sharedMonthlyReports = [];
    loadingReportYear = "";
    failedReportYear = "";
    render();
  });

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
    document.querySelector("#stat-dashboard-breakdown-title").textContent =
      category === "Trucks" ? "Reported trucks (bar graph)" : "Transactions by category (bar graph)";
    container.replaceChildren();
    const categoryNames = category === "Trucks"
      ? ["Trucks"]
      : ["Import", "Export", "Constructive import", "Constructive export"];
    const categories = categoryNames
      .filter((name) => !category || name === category)
      .map((name) => ({ name, count: total(records.filter((item) => item.category === name), "count") }));
    if (!categories.length || categories.every((item) => item.count === null)) {
      const message = document.createElement("p");
      message.className = "dashboard-empty";
      message.textContent = category === "Trucks"
        ? "No truck count data available for this selection."
        : "No transaction count data available for this selection.";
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

  function reportSvgElement(name, attributes) {
    const element = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
    return element;
  }

  function showReportChartMessage(container, message) {
    const paragraph = document.createElement("p");
    paragraph.className = "dashboard-empty";
    paragraph.textContent = message;
    container.replaceChildren(paragraph);
  }

  function renderStatReportPie(records, category) {
    const pie = document.querySelector("#stat-report-category-pie");
    const legend = document.querySelector("#stat-report-category-legend");
    pie.style.background = "var(--line)";
    if (category === "Trucks") {
      pie.setAttribute("aria-label", "Truck counts are reported separately from transaction categories.");
      showReportChartMessage(legend, "Truck counts are shown separately in the report overview.");
      return;
    }
    const categoryTotals = new Map();
    records.forEach((record) => {
      if (record.category !== "Trucks" && Number.isFinite(record.count)) {
        categoryTotals.set(record.category, (categoryTotals.get(record.category) || 0) + record.count);
      }
    });
    const entries = [...categoryTotals.entries()];
    const total = entries.reduce((sum, [, count]) => sum + count, 0);
    if (!total) {
      pie.setAttribute("aria-label", "No transaction count data available for this selection.");
      showReportChartMessage(legend, "No reported transaction counts available for this selection.");
      return;
    }
    let offset = 0;
    const segments = entries.map(([label, count], index) => {
      const start = offset;
      offset += (count / total) * 100;
      return `${reportChartColors[index % reportChartColors.length]} ${start}% ${offset}%`;
    });
    pie.style.background = `conic-gradient(${segments.join(", ")})`;
    pie.setAttribute("aria-label", `Transaction count by category: ${entries.map(([label, count]) => `${label}, ${number(count)}`).join("; ")}`);
    const fragment = document.createDocumentFragment();
    entries.forEach(([label, count], index) => {
      const item = document.createElement("div");
      item.className = "pie-legend-item";
      const swatch = document.createElement("span");
      swatch.className = "pie-swatch";
      swatch.style.setProperty("--swatch-color", reportChartColors[index % reportChartColors.length]);
      const name = document.createElement("span");
      name.className = "pie-legend-label";
      name.title = label;
      name.textContent = label;
      const value = document.createElement("strong");
      value.textContent = `${number(count)} · ${(count / total * 100).toFixed(1)}%`;
      item.append(swatch, name, value);
      fragment.append(item);
    });
    legend.replaceChildren(fragment);
  }

  function renderStatReportTrendChart(series, year, category) {
    const container = document.querySelector("#stat-report-trend-chart");
    const available = series.filter((item) => Number.isFinite(item.value));
    document.querySelector("#stat-report-trend-note").textContent =
      `${year} · ${category || "Trade categories only"} · Missing counts are not treated as zero.`;
    if (!available.length) {
      showReportChartMessage(container, "No monthly count data available for this selection.");
      return;
    }
    const width = Math.max(520, series.length * 52);
    const height = 228;
    const left = 44;
    const right = 10;
    const top = 14;
    const bottom = 42;
    const chartHeight = height - top - bottom;
    const chartWidth = width - left - right;
    const maxValue = Math.max(1, ...available.map((item) => item.value));
    const axisMax = Math.ceil(maxValue / 10) * 10 || 1;
    const svg = reportSvgElement("svg", { viewBox: `0 0 ${width} ${height}`, role: "img" });
    const summary = `${year} monthly count trend. ${available.map((item) => `${item.label}: ${number(item.value)}`).join("; ")}.`;
    svg.setAttribute("aria-label", summary);
    const title = reportSvgElement("title", {});
    title.textContent = summary;
    svg.append(title);
    for (let index = 0; index <= 4; index += 1) {
      const y = top + (chartHeight / 4) * index;
      const value = axisMax - (axisMax / 4) * index;
      svg.append(
        reportSvgElement("line", { x1: left, y1: y, x2: width - right, y2: y, class: "chart-gridline" })
      );
      const label = reportSvgElement("text", { x: left - 7, y: y + 3, "text-anchor": "end", class: "chart-axis-label" });
      label.textContent = value.toLocaleString("en-US", { maximumFractionDigits: 1 });
      svg.append(label);
    }
    const slot = chartWidth / Math.max(1, series.length);
    let segment = [];
    const flushSegment = () => {
      if (segment.length > 1) {
        svg.append(reportSvgElement("polyline", {
          points: segment.map(({ x, y }) => `${x},${y}`).join(" "),
          class: "stat-report-chart-line",
          fill: "none",
          "stroke-width": 2.5,
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        }));
      }
      segment = [];
    };
    const markers = [];
    series.forEach((item, index) => {
      const x = left + slot * index + slot / 2;
      if (Number.isFinite(item.value)) {
        const y = top + chartHeight - (item.value / axisMax) * chartHeight;
        segment.push({ x, y });
        const marker = reportSvgElement("circle", { cx: x, cy: y, r: 3.5, class: "stat-report-chart-point" });
        const markerTitle = reportSvgElement("title", {});
        markerTitle.textContent = `${item.label}: ${number(item.value)}`;
        marker.append(markerTitle);
        markers.push(marker);
      } else {
        flushSegment();
      }
      const label = reportSvgElement("text", {
        x,
        y: height - 15,
        "text-anchor": "middle",
        class: "chart-axis-label"
      });
      label.textContent = item.label.slice(0, 3);
      svg.append(label);
    });
    flushSegment();
    markers.forEach((marker) => svg.append(marker));
    container.replaceChildren(svg);
  }

  function renderStatReportCharts(data, rows, annual, year, month, category, monthlyData) {
    const records = rows.map((row) => annual
      ? { category: row[1], count: row[2] }
      : { category: row[2], count: row[3] });
    renderStatReportPie(records, category);

    const monthlyRows = monthlyData.filter((row) =>
      row[0] === year &&
      (!month || row[1] === month) &&
      (category ? row[2] === category : row[2] !== "Trucks")
    );
    const buckets = new Map();
    monthlyRows.forEach((row) => {
      const bucket = buckets.get(row[1]) || { value: 0, available: false };
      if (Number.isFinite(row[3])) {
        bucket.value += row[3];
        bucket.available = true;
      }
      buckets.set(row[1], bucket);
    });
    const months = month ? [month] : reportMonths;
    const series = months.map((label) => {
      const bucket = buckets.get(label);
      return { label, value: bucket && bucket.available ? bucket.value : null };
    });
    renderStatReportTrendChart(series, year, category);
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

  function renderHistoricalSummary(data) {
    table("#stat-report-historical-annual", [
      "Year", "Export invoice value (as reported)", "Export transactions",
      "Import invoice value (as reported)", "Import transactions", "Source scope / gaps"
    ], data.historicalAnnual.map((entry) => [
      entry.year, number(entry.exportValue), number(entry.exportTransactions),
      number(entry.importValue), number(entry.importTransactions), entry.notes
    ]));

    table("#stat-report-historical-constructive", [
      "Year", "Constructive import value (as reported)", "Import transactions",
      "Constructive export value (as reported)", "Export transactions", "Source scope / gaps"
    ], data.historicalConstructive.map((entry) => [
      entry.year, number(entry.importValue), number(entry.importTransactions),
      number(entry.exportValue), number(entry.exportTransactions), entry.notes
    ]));

    table("#stat-report-historical-trucks", [
      "Year", "Report category", "Reported count"
    ], data.historicalTrucks.map((entry) => [
      entry.year, entry.category, number(entry.count)
    ]));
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
    renderHistoricalSummary(data);

    const year = Number(yearSelect.value);
    const annual = periodSelect.value === "annual";
    const month = annual ? "" : monthSelect.value;
    const category = categorySelect.value;
    loadSharedReports(year);
    updateSourceStatus(year);
    monthSelect.disabled = annual;
    const matchesCategory = (value) => !category || value === category;
    const matchesMonth = (value) => !month || value === month;

    const monthlyData = monthlyRowsForYear(data, year);
    const hasSharedReports = sharedReportYear === String(year) && sharedMonthlyReports.length > 0;
    const annualData = year === 2026 && !hasSharedReports
      ? data.annual.filter((row) => row[0] === year)
      : annualRowsFromMonthly(monthlyData, year);
    const summaryRows = annual
      ? annualData.filter((row) => matchesCategory(row[1]))
      : monthlyData.filter((row) => matchesMonth(row[1]) && matchesCategory(row[2]));
    renderDashboard(summaryRows, annual, year, month, category);
    renderStatReportCharts(data, summaryRows, annual, year, month, category, monthlyData);
    const summary = annual
      ? summaryRows.map((row) => [
        String(year), row[1], number(row[2]), number(row[3]),
        `${row[6]} · Count: ${row[4]} months; USD: ${row[5]} months`
      ])
      : summaryRows.map((row) => [
        row[1], row[2], number(row[3]), number(row[4]), row[5]
      ]);
    table("#stat-report-summary", ["Period", "Category", "Transactions / trucks", "Value (USD)", "Coverage"], summary);

    const showOctoberWorkbookDetails = year === 2026 && !annual && month === "October";
    const companyDetails = (showOctoberWorkbookDetails ? data.companyDetails : [])
      .filter((entry) => matchesCategory(entry.category))
      .map((entry) => [
        entry.category, entry.company, entry.invoiceValue == null ? null : number(entry.invoiceValue),
        entry.php == null ? null : number(entry.php), entry.usd == null ? null : number(entry.usd),
        number(entry.transactions)
      ]);
    table("#stat-report-details", [
      "Category", "Enterprise", "Invoice value (as reported)", "Value (PHP)", "Value (USD)", "Transactions"
    ], companyDetails);

    const truckBreakdown = showOctoberWorkbookDetails && matchesCategory("Trucks")
      ? data.truckBreakdown.map((entry) => [
        entry.category, number(entry.lcl), number(entry.twentyFoot), number(entry.fortyFoot),
        number(entry.fortyFiveFoot), number(entry.total)
      ])
      : [];
    table("#stat-report-trucks", ["Truck type", "LCL", "20-foot", "40-foot", "45-foot", "Total"], truckBreakdown);

    renderImpexReport();
  }

  [yearSelect, periodSelect, monthSelect, categorySelect].forEach((select) => select.addEventListener("change", () => {
    impexPage = 1;
    if (select === yearSelect) {
      sharedReportYear = "";
      sharedMonthlyReports = [];
      failedReportYear = "";
    }
    render();
  }));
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
  
  window.EADStatisticalReport = {
    render,
    refreshYear(year) {
      if (String(year) !== yearSelect.value) return;
      sharedReportYear = "";
      sharedMonthlyReports = [];
      failedReportYear = "";
      render();
    }
  };
}());
