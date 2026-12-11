(() => {
  const $ = (id) => document.getElementById(`trade-report-${id}`);
  const source = $("source");
  const year = $("year");
  const period = $("period");
  const direction = $("direction");
  const detailType = $("detail-type");
  const file = $("file");
  const status = $("status");
  const pageSize = 50;
  const labels = ["LCL", "20-foot", "40-foot", "45-foot", "Vessel"];
  let currentRecords = [];
  let currentHeaders = [];
  let historical = null;
  let page = 1;
  let sheetPage = 1;
  let columnPage = 1;
  let sheetRows = [];
  let sheetColumns = [];
  let loadId = 0;

  year.value = String(new Date().getFullYear());

  function dateValue(value) {
    if (typeof value === "number" && Number.isFinite(value)) {
      const date = window.XLSX.SSF.parse_date_code(value);
      if (!date) return "";
      return `${date.y}-${String(date.m).padStart(2, "0")}-${String(date.d).padStart(2, "0")}`;
    }
    const text = String(value ?? "").trim();
    let match = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:\D.*)?$/.exec(text);
    if (!match) {
      const american = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\D.*)?$/.exec(text);
      if (american) match = [american[0], american[3], american[1], american[2]];
    }
    if (!match) return "";
    const y = Number(match[1]), m = Number(match[2]), d = Number(match[3]);
    const check = new Date(Date.UTC(y, m - 1, d));
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return "";
    return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  function periodKey(date) {
    if (period.value === "day") return date;
    if (period.value === "month") return date.slice(0, 7);
    if (period.value === "half") return `${date.slice(0, 4)} ${Number(date.slice(5, 7)) <= 6 ? "Jan–Jun" : "Jul–Dec"}`;
    return date.slice(0, 4);
  }

  function extractRows(sheet, headerRow, maxColumn) {
    const rows = new Map();
    Object.keys(sheet).forEach((address) => {
      if (address.startsWith("!")) return;
      const cell = sheet[address];
      if (!cell || cell.v === undefined || cell.v === null || cell.v === "") return;
      const position = window.XLSX.utils.decode_cell(address);
      if (position.r < headerRow || position.c > maxColumn) return;
      if (!rows.has(position.r)) rows.set(position.r, { values: [], formatted: [] });
      rows.get(position.r).values[position.c] = cell.v;
      rows.get(position.r).formatted[position.c] = cell.w ?? String(cell.v);
    });
    const headers = rows.get(headerRow)?.formatted || [];
    rows.delete(headerRow);
    return { headers, rows: [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([, values]) => values) };
  }

  function requireHeader(sheet, index, fragment) {
    if (!String(sheet.headers[index] || "").toUpperCase().includes(fragment)) {
      throw new Error(`The workbook has an unexpected ${fragment} column. Select a supported 2019 or 2020 EAD statistics workbook.`);
    }
  }

  function parseWorkbook(buffer) {
    if (!window.XLSX) throw new Error("The Excel reader is unavailable. Check that the SheetJS script is installed.");
    const workbook = window.XLSX.read(buffer, { type: "array", cellFormula: false, cellHTML: false });
    for (const name of ["EXPORT", "IMPORT", "TRUCKS"]) {
      if (!workbook.Sheets[name]) throw new Error(`The workbook is missing the ${name} sheet.`);
    }
    const title = String(workbook.Sheets.EXPORT.A1?.v || "");
    const reportYear = /\b(2019|2020)\b/.exec(title)?.[1];
    if (!reportYear) throw new Error("The EXPORT sheet does not identify a supported 2019 or 2020 workbook.");
    const is2020 = reportYear === "2020";
    const exportSheet = extractRows(workbook.Sheets.EXPORT, is2020 ? 1 : 2, is2020 ? 32 : 29);
    const importSheet = extractRows(workbook.Sheets.IMPORT, is2020 ? 1 : 2, 32);
    const truckSheet = extractRows(workbook.Sheets.TRUCKS, 1, is2020 ? 33 : 30);
    const truckOffset = 1;
    requireHeader(exportSheet, is2020 ? 20 : 16, "INSPECTION");
    requireHeader(importSheet, is2020 ? 19 : 18, "INSPECTION");
    requireHeader(truckSheet, truckOffset, "DATE");
    requireHeader(truckSheet, 9 + truckOffset, "IMPORT LCL");
    requireHeader(truckSheet, 13 + truckOffset, "EXPORT LCL");
    return {
      year: reportYear,
      workbook,
      IMPORT: { ...importSheet, dateIndex: is2020 ? 19 : 18, identityIndexes: [6, 8] },
      EXPORT: { ...exportSheet, dateIndex: is2020 ? 20 : 16, identityIndexes: is2020 ? [5, 7] : [2, 4] },
      trucks: truckSheet,
      truckOffset
    };
  }

  function numberValue(value) {
    if (value === undefined || value === null || String(value).trim() === "") return null;
    const text = String(value).trim().replace(/,/g, "");
    if (!/^\d+(?:\.\d+)?$/.test(text)) return null;
    const number = Number(text);
    return Number.isFinite(number) ? number : null;
  }

  function table(element, headers, rows) {
    const head = document.createElement("tr");
    headers.forEach((value) => {
      const th = document.createElement("th");
      th.textContent = value || "Unlabelled column";
      head.append(th);
    });
    element.tHead.replaceChildren(head);
    const body = document.createDocumentFragment();
    rows.forEach((values) => {
      const tr = document.createElement("tr");
      values.forEach((value) => {
        const td = document.createElement("td");
        td.textContent = value === null || value === undefined || value === "" ? "—" : String(value);
        tr.append(td);
      });
      body.append(tr);
    });
    element.tBodies[0].replaceChildren(body);
  }

  function addBucket(buckets, date) {
    const key = periodKey(date);
    if (!buckets.has(key)) buckets.set(key, { transactions: 0, counts: labels.map(() => null) });
    return buckets.get(key);
  }

  function addCounts(bucket, counts) {
    counts.forEach((count, index) => {
      if (count !== null) bucket.counts[index] = (bucket.counts[index] ?? 0) + count;
    });
  }

  function currentReport(buckets) {
    const selected = currentRecords.filter((row) => String(row.column8 || "").trim().toUpperCase() === direction.value);
    const groups = new Map();
    let missingControl = 0;
    selected.forEach((row) => {
      const control = String(row.column2 || "").trim().toUpperCase();
      if (!control) {
        missingControl++;
        return;
      }
      if (!groups.has(control)) groups.set(control, []);
      groups.get(control).push(row);
    });
    let invalidDate = 0, conflictingCounts = 0, unknownCounts = 0;
    groups.forEach((rows) => {
      const dates = [...new Set(rows.map((row) => dateValue(row.column0)))];
      if (dates.length !== 1 || !dates[0]) {
        invalidDate++;
        return;
      }
      const date = dates[0];
      if (!date.startsWith(`${year.value}-`)) return;
      const bucket = addBucket(buckets, date);
      bucket.transactions++;
      let invalidTransport = false;
      const signatures = rows.map((row) => {
        const raw = labels.map((_, index) => row[`column${14 + index}`]);
        const values = raw.map(numberValue);
        if (raw.some((value, index) => String(value ?? "").trim() && values[index] === null)) {
          invalidTransport = true;
          return null;
        }
        const selected = values.map((value, index) => value > 0 ? index : -1).filter((index) => index >= 0);
        if (!selected.length) return null;
        const index = selected[0];
        const quantity = index === 4 ? values[index] : numberValue(row.column20);
        if (selected.length !== 1 || quantity === null) {
          invalidTransport = true;
          return null;
        }
        return labels.map((_, i) => i === index ? quantity : null);
      }).filter(Boolean);
      const distinct = new Map(signatures.map((values) => [JSON.stringify(values), values]));
      if (distinct.size > 1) conflictingCounts++;
      else if (invalidTransport || !distinct.size) unknownCounts++;
      else addCounts(bucket, [...distinct.values()][0]);
    });
    const rows = selected.filter((row) => dateValue(row.column0).startsWith(`${year.value}-`));
    return {
      headers: currentHeaders,
      rows: rows.map((row) => currentHeaders.map((_, index) => row[`column${index}`])),
      warnings: `${missingControl} rows without a control number and ${invalidDate} requests with missing, invalid, or conflicting dates are excluded from request totals. ${conflictingCounts} requests with conflicting transport values and ${unknownCounts} with missing, invalid, or multiple transport types or missing quantities are excluded from transport totals.`
    };
  }

  function historicalReport(buckets) {
    const trade = historical[direction.value];
    let invalidTradeDates = 0, invalidTruckDates = 0, invalidCounts = 0;
    const tradeRows = [];
    trade.rows.forEach(({ values: row, formatted }) => {
      if (!trade.identityIndexes.some((index) => String(row[index] ?? "").trim())) return;
      const date = dateValue(row[trade.dateIndex]);
      if (!date) {
        invalidTradeDates++;
        return;
      }
      if (!date.startsWith(`${year.value}-`)) return;
      addBucket(buckets, date).transactions++;
      tradeRows.push(formatted);
    });
    const truckRows = [];
    const start = (direction.value === "IMPORT" ? 9 : 13) + historical.truckOffset;
    historical.trucks.rows.forEach(({ values: row, formatted }) => {
      const values = row.slice(start, start + 4);
      const documents = row[(direction.value === "IMPORT" ? 4 : 5) + historical.truckOffset];
      if (!values.some((value) => String(value ?? "").trim()) && !String(documents ?? "").trim()) return;
      const date = dateValue(row[historical.truckOffset]);
      if (!date) {
        invalidTruckDates++;
        return;
      }
      if (!date.startsWith(`${year.value}-`)) return;
      const counts = Array.from({ length: 4 }, (_, index) => {
        const value = values[index];
        const parsed = numberValue(value);
        if (String(value ?? "").trim() && parsed === null) invalidCounts++;
        return parsed;
      });
      addCounts(addBucket(buckets, date), [...counts, null]);
      truckRows.push(formatted);
    });
    const selected = detailType.value === "trucks" ? historical.trucks : trade;
    return {
      headers: selected.headers,
      rows: detailType.value === "trucks" ? truckRows : tradeRows,
      warnings: `${invalidTradeDates} transaction rows and ${invalidTruckDates} truck rows with missing or invalid dates were excluded. ${invalidCounts} non-numeric truck values in the selected year were not counted.`
    };
  }

  function render() {
    detailType.querySelector('option[value="trucks"]').disabled = source.value !== "historical";
    if (source.value !== "historical") detailType.value = "transactions";
    const isHistorical = source.value === "historical";
    $("note").textContent = isHistorical
      ? "Transactions are individual IMPORT or EXPORT sheet rows by inspection date. Transport totals come separately from the TRUCKS sheet by its date; they may not match the transaction rows. Vessel counts cannot be reliably assigned to import or export."
      : "Counts use distinct control numbers per direction and Date Filed, including all statuses. A request appearing in both directions is counted in each. Number of Trucks is counted once per request under its single selected type; vessel values are separate. A dash means no usable value was reported.";
    const buckets = new Map();
    if (!/^\d{4}$/.test(year.value)) {
      status.textContent = "Enter a four-digit year.";
      table($("summary"), ["Period", "Transactions / requests", ...labels], []);
      table($("details"), [], []);
      $("count").textContent = "";
      $("page").textContent = "";
      $("previous").disabled = $("next").disabled = true;
      return;
    }
    if (isHistorical && !historical) {
      status.textContent = "Select a local 2019 or 2020 workbook to load its reports.";
      table($("summary"), ["Period", "Transactions / requests", ...labels], []);
      table($("details"), [], []);
      $("count").textContent = "No workbook loaded.";
      $("page").textContent = "";
      $("previous").disabled = $("next").disabled = true;
      return;
    }
    const result = isHistorical ? historicalReport(buckets) : currentReport(buckets);
    status.textContent = result.warnings;
    const totals = [...buckets.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([key, bucket]) =>
      [key, bucket.transactions, ...bucket.counts.map((count) => count === null ? "—" : count.toLocaleString())]);
    table($("summary"), ["Period", isHistorical ? "Transaction rows" : "Requests", ...labels], totals);
    const pages = Math.max(1, Math.ceil(result.rows.length / pageSize));
    page = Math.min(page, pages);
    const width = Math.max(result.headers.length, ...result.rows.slice((page - 1) * pageSize, page * pageSize).map((row) => row.length), 0);
    const headers = Array.from({ length: width }, (_, index) => result.headers[index] || `Column ${index + 1}`);
    const shown = result.rows.slice((page - 1) * pageSize, page * pageSize);
    table($("details"), headers, shown.map((row) => headers.map((_, index) => row[index])));
    $("count").textContent = result.rows.length ? `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, result.rows.length)} of ${result.rows.length.toLocaleString()} source rows` : "No source rows for this year.";
    $("page").textContent = `Page ${page} of ${pages}`;
    $("previous").disabled = page === 1;
    $("next").disabled = page === pages;
  }

  function selectSheet() {
    const sheet = historical.workbook.Sheets[$("sheet").value];
    const rows = new Map();
    const columns = new Set();
    Object.keys(sheet).forEach((address) => {
      if (address.startsWith("!")) return;
      const cell = sheet[address];
      if (!cell || cell.v === undefined || cell.v === null || cell.v === "") return;
      const position = window.XLSX.utils.decode_cell(address);
      if (!rows.has(position.r)) rows.set(position.r, []);
      rows.get(position.r)[position.c] = cell.w ?? String(cell.v);
      columns.add(position.c);
    });
    sheetRows = [...rows.entries()].sort((a, b) => a[0] - b[0]);
    sheetColumns = [...columns].sort((a, b) => a - b);
    sheetPage = 1;
    columnPage = 1;
    renderSheet();
  }

  function renderSheet() {
    const pages = Math.max(1, Math.ceil(sheetRows.length / pageSize));
    sheetPage = Math.min(sheetPage, pages);
    const columnPages = Math.max(1, Math.ceil(sheetColumns.length / 20));
    columnPage = Math.min(columnPage, columnPages);
    const columns = sheetColumns.slice((columnPage - 1) * 20, columnPage * 20);
    const headers = ["Row", ...columns.map((index) => window.XLSX.utils.encode_col(index))];
    const shown = sheetRows.slice((sheetPage - 1) * pageSize, sheetPage * pageSize);
    table($("sheet-table"), headers, shown.map(([row, values]) =>
      [row + 1, ...columns.map((index) => values[index])]));
    $("sheet-columns").textContent = sheetColumns.length
      ? `Columns ${((columnPage - 1) * 20) + 1}–${Math.min(columnPage * 20, sheetColumns.length)} of ${sheetColumns.length} nonempty columns`
      : "This sheet has no cell values.";
    $("column-previous").disabled = columnPage === 1;
    $("column-next").disabled = columnPage === columnPages;
    $("sheet-count").textContent = sheetRows.length
      ? `Showing ${(sheetPage - 1) * pageSize + 1}–${Math.min(sheetPage * pageSize, sheetRows.length)} of ${sheetRows.length.toLocaleString()} nonempty rows`
      : "This sheet has no cell values.";
    $("sheet-page").textContent = `Page ${sheetPage} of ${pages}`;
    $("sheet-previous").disabled = sheetPage === 1;
    $("sheet-next").disabled = sheetPage === pages;
  }

  [source, year, period, direction, detailType].forEach((control) => control.addEventListener("change", () => {
    if (control === source) year.value = source.value === "historical" && historical ? historical.year : String(new Date().getFullYear());
    page = 1;
    render();
  }));
  $("previous").addEventListener("click", () => { page--; render(); });
  $("next").addEventListener("click", () => { page++; render(); });
  $("sheet").addEventListener("change", selectSheet);
  $("sheet-previous").addEventListener("click", () => { sheetPage--; renderSheet(); });
  $("sheet-next").addEventListener("click", () => { sheetPage++; renderSheet(); });
  $("column-previous").addEventListener("click", () => { columnPage--; renderSheet(); });
  $("column-next").addEventListener("click", () => { columnPage++; renderSheet(); });
  file.addEventListener("change", async () => {
    const selected = file.files[0];
    if (!selected) return;
    const id = ++loadId;
    historical = null;
    $("workbook").hidden = true;
    source.value = "historical";
    page = 1;
    render();
    status.textContent = "Reading workbook locally; large files may take a moment.";
    try {
      const buffer = await selected.arrayBuffer();
      await new Promise((resolve) => setTimeout(resolve, 0));
      const result = parseWorkbook(buffer);
      if (id !== loadId) return;
      historical = result;
      if (source.value === "historical") year.value = result.year;
      $("sheet").replaceChildren(...result.workbook.SheetNames.map((name) => {
        const option = document.createElement("option");
        option.value = option.textContent = name;
        return option;
      }));
      $("workbook").hidden = false;
      selectSheet();
      render();
    } catch (error) {
      if (id !== loadId) return;
      status.textContent = `Could not read the workbook: ${error.message}`;
    }
  });

  window.EADTradeReport = {
    render(records, headers) {
      currentRecords = records;
      currentHeaders = headers;
      render();
    }
  };
})();
