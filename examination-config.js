const examinationServiceAreaByLocation = new Map([
  ["FAB ANNEX BUILDING - IMPEX", "DEA - IMPEX"],
  ["FAB ANNEX BUILDING - LOCAL/TRANSFER", "DEA - LOCAL/TRANSFER"],
  ["COMPANY PREMISES - FEA", "FAB EXPANSION AREA"],
  ["COMPANY PREMISES - PHASE 1", "PHASE 1"],
  ["COMPANY PREMISES - PHASE 2", "PHASE 2/3/4"],
  ["COMPANY PREMISES - PHASE 3", "PHASE 2/3/4"],
  ["COMPANY PREMISES - PHASE 4", "PHASE 2/3/4"]
]);

window.EAD_EXAMINATION_FORM = {
  shipmentTypes: ["EXPORT", "FARM-IN", "FARM-OUT", "IMPORT", "INTRA ZONESALE/TRANSFER", "SCRAP/WASTE DISPOSAL"],
  ports: ["NAIA", "MICP", "CLARK", "MARIVELES", "SUBIC", "POM", "LIMAY", "Other"],
  serviceLocations: [
    "FAB ANNEX BUILDING - IMPEX", "FAB ANNEX BUILDING - LOCAL/TRANSFER",
    "COMPANY PREMISES - FEA", "COMPANY PREMISES - PHASE 1",
    "COMPANY PREMISES - PHASE 2", "Other"
  ],
  truckTypes: ["LCL", "20 footer", "40 footer", "45 footer", "Vessel"],
  staffTimeIndexes: [24, 25, 27, 28, 30, 31],
  permitExamples: {
    IMPORT: "AFAB01234526E or AFAB-012345-26I",
    EXPORT: "2026P02BXE001234 or P16-26-01234I",
    "FARM-IN": "PBI-26012345678-26I, PBI-001234-26E or PBI-0123-26",
    "FARM-OUT": "PBO-26012345678-26I, PBO-001234-26E or PBO-0123-26",
    "INTRA ZONESALE/TRANSFER": "TN-20260123456-26I or 26-0123-TN",
    "SCRAP/WASTE DISPOSAL": "SWDF-0123-26"
  },
  validPermitNumber(number, shipmentType) {
    const text = String(number || "").trim().toUpperCase();
    const type = String(shipmentType || "").trim().toUpperCase();
    if (type === "IMPORT") return /^AFAB\d{6}\d{2}E$|^AFAB-\d{6}-\d{2}I$/.test(text);
    if (type === "EXPORT") return /^\d{4}P\d{2}[A-Z]{2}E\d{6}$|^P\d{2}-\d{2}-\d{5}I$/.test(text);
    if (type === "FARM-IN" || type === "FARM-OUT") {
      const prefix = type === "FARM-IN" ? "PBI" : "PBO";
      const automated = new RegExp(`^${prefix}-(\\d{2})\\d{9}-(\\d{2})I$`).exec(text);
      return automated ? automated[1] === automated[2] : new RegExp(`^${prefix}-(?:\\d{6}-\\d{2}E|\\d{4}-\\d{2})$`).test(text);
    }
    if (type === "INTRA ZONESALE/TRANSFER") {
      const automated = /^TN-(\d{4})\d{7}-(\d{2})I$/.exec(text);
      return automated ? automated[1].slice(-2) === automated[2] : /^\d{2}-\d{4}-TN$/.test(text);
    }
    return type === "SCRAP/WASTE DISPOSAL" && /^SWDF-\d{4}-\d{2}$/.test(text);
  },
  parseTime(value) {
    const text = String(value || "").trim();
    const match = /^(\d{1,2}):([0-5]\d)(?::([0-5]\d))?\s*(AM|PM)?$/i.exec(text);
    if (!match) return null;
    let hour = Number(match[1]);
    const period = match[4]?.toUpperCase();
    if (period) {
      if (hour < 1 || hour > 12) return null;
      hour = hour % 12 + (period === "PM" ? 12 : 0);
    } else if (hour > 23) {
      return null;
    }
    return `${String(hour).padStart(2, "0")}:${match[2]}${match[3] === undefined ? "" : `:${match[3]}`}`;
  },
  getScheduledExaminers(schedules, request) {
    const area = examinationServiceAreaByLocation.get(String(request.serviceLocation || "").trim().toUpperCase());
    const requestTime = this.parseTime(request.time);
    if (!area || !requestTime || !/^\d{4}-\d{2}-\d{2}$/.test(String(request.date || "")) || !Array.isArray(schedules)) {
      return [];
    }

    const toMinutes = (time) => {
      const parsed = this.parseTime(time);
      if (!parsed) return null;
      const [hour, minute] = parsed.split(":").map(Number);
      return hour * 60 + minute;
    };
    const requestMinutes = toMinutes(requestTime);
    const names = schedules
      .filter((record) =>
        record &&
        record.shiftDate === request.date &&
        ["Scheduled", "Reliever"].includes(record.dutyStatus) &&
        Array.isArray(record.assignedAreas) &&
        record.assignedAreas.includes(area)
      )
      .filter((record) => {
        const shift = /^(\d{1,2}:\d{2}\s*[AP]M)\s*-\s*(\d{1,2}:\d{2}\s*[AP]M)(?:\s*\([^)]*\))?$/i
          .exec(String(record.shiftSchedule || "").trim());
        if (!shift) return false;
        const start = toMinutes(shift[1]);
        const end = toMinutes(shift[2]);
        if (start === null || end === null || start === end) return false;
        return start < end
          ? requestMinutes >= start && requestMinutes < end
          : requestMinutes >= start || requestMinutes < end;
      })
      .map((record) => String(record.employeeName || "").trim())
      .filter(Boolean);
    return [...new Set(names)].sort((left, right) => left.localeCompare(right));
  },
  getAssignedExaminers(attendedBy, schedules, request) {
    const attendees = Array.isArray(attendedBy)
      ? [...new Set(attendedBy.map((name) => String(name || "").trim()).filter(Boolean))]
      : [];
    return attendees.length ? attendees : this.getScheduledExaminers(schedules, request);
  },
  formatTime(value) {
    const time = this.parseTime(value);
    if (!time) return null;
    const [hour, minute, second] = time.split(":");
    const number = Number(hour);
    return `${number % 12 || 12}:${minute}${second === undefined ? "" : `:${second}`} ${number < 12 ? "AM" : "PM"}`;
  },
  validateTimeField(input, unchangedValue = null) {
    const value = input.value.trim();
    const valid = !value || value === unchangedValue || this.parseTime(value) !== null;
    input.setCustomValidity(valid ? "" : "Enter a time like 1:30 PM or 13:30.");
    return valid;
  },
  formatTimeField(input) {
    const formatted = this.formatTime(input.value);
    if (formatted !== null) input.value = formatted;
  },
  requiresPort(shipmentType) {
    return ["IMPORT", "EXPORT"].includes(String(shipmentType || "").trim().toUpperCase());
  },
  filedDateTime() {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date());
    const value = (type) => parts.find((part) => part.type === type).value;
    return {
      date: `${value("year")}-${value("month")}-${value("day")}`,
      time: `${value("hour")}:${value("minute")}:${value("second")}`
    };
  },
  fieldOrder(headers) {
    const order = headers.map((_, index) => index);
    [order[8], order[9]] = [order[9], order[8]];
    [order[12], order[13], order[14], order[19]] = [order[14], order[19], order[12], order[13]];
    return order;
  }
};
