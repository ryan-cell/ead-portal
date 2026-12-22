async function createManualPermitPdf(type, values, signature = null) {
  const isBringPermit = type === "PBI" || type === "PBO";
  const template = type === "PBI" ? window.EAD_PBI_TEMPLATE_BASE64 : window.EAD_MANUAL_PERMIT_TEMPLATES?.[type];
  if (!template) throw new Error(`The bundled ${type} template could not be loaded.`);
  const pdf = await PDFLib.PDFDocument.load(template);
  if (pdf.getPageCount() !== (isBringPermit ? 2 : 1)) throw new Error(`The ${type} template has an unexpected number of pages.`);
  const font = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);
  const characterSpacing = 0.2;
  const pages = pdf.getPages();
  const itemFields = ["commodityDescription", "quantity", "unitOfMeasure"];
  const lists = itemFields.map((name) => values[name].split(";").map((item) => item.trim()));
  const dollarValues = String(values.itemDollarValues || "").split(";").map((item) => item.trim());
  const pesoValues = String(values.itemPesoValues || "").split(";").map((item) => item.trim());
  const itemCount = Math.max(...lists.map((items) => items.length));
  const itemColumns = [...lists, dollarValues, pesoValues];
  if (!itemCount || itemColumns.some((items) => items.length !== itemCount || items.some((item) => !item))) {
    throw new Error("Complete quantity, description, unit of measure, USD value, and PHP value for every commodity before printing.");
  }
  const firstPageRows = type === "PBI" ? 7 : 5;
  if (!isBringPermit && itemCount > 10) {
    throw new Error("This form can print at most 10 commodity items. Reduce the number of items before printing.");
  }
  if (isBringPermit) {
    const continuationCount = Math.ceil(Math.max(0, itemCount - firstPageRows) / 36);
    while (pages.length < continuationCount + 1) {
      const [copy] = await pdf.copyPages(pdf, [1]);
      pdf.addPage(copy);
      pages.push(copy);
    }
  }

  function textWidth(text, size, selectedFont = font) {
    try {
      return selectedFont.widthOfTextAtSize(text, size) + Math.max(0, text.length - 1) * characterSpacing;
    } catch (error) {
      throw new Error("A field contains characters the PDF font cannot display. Please replace those characters before printing.");
    }
  }

  function writeCell(page, text, x, y, width, maxSize = 9) {
    const singleLine = String(text || "").replace(/\s+/g, " ").trim();
    if (!singleLine) return;
    let size = maxSize;
    while (size > 6 && textWidth(singleLine, size) > width) size -= 0.5;
    if (textWidth(singleLine, size) > width) {
      throw new Error(`This value is too long to fit on the form: "${singleLine.slice(0, 40)}${singleLine.length > 40 ? "..." : ""}". Shorten it before printing.`);
    }
    page.drawText(singleLine, { x, y, size, font, maxWidth: width, characterSpacing });
  }

  if (isBringPermit) {
    const offset = type === "PBO" ? -1 : 0;
    writeCell(pages[0], values.controlNumber, 399, 782, 160);
    const partyY = type === "PBO" ? 513 : 475;
    writeCell(pages[0], [values.supplierOrConsignee, values.partyAddress].filter(Boolean).join(", "), 35, partyY, 240);
    writeCell(pages[0], values.containerTruckCount, 290, partyY, 265);
    const classifications = String(values.bringClassification || "").split(";").map((item) => item.trim());
    const classificationY = type === "PBO" ? 568 : 530;
    [
      ["Foreign: Exempt from duties and taxes", 204, classificationY],
      ["Foreign: Taxes/Duties Paid", 389, classificationY],
      ["Domestic: VAT Exempt / VAT zero rated", 204, classificationY - 17.5],
      ["Domestic: Taxes/Duties Paid", 389, classificationY - 17.5]
    ].forEach(([name, x, y]) => {
      if (classifications.includes(name)) writeCell(pages[0], "X", x, y, 7, 7);
    });
    const purposes = String(values.bringPurposes || "").split(";").map((item) => item.trim());
    const purposeBoxes = type === "PBI" ? {
      Retail: [39, 375], Wholesale: [39, 359], Both: [39, 343],
      "Raw materials for manufacturing": [204, 389], "Office equipment": [204, 373],
      "Production equipment": [204, 357], "For consumption": [204, 330],
      "For subsequent export": [370, 402], "Sub-con": [370, 386],
      "Return from TTCBW under PBO number": [370, 370],
      "Return from TTNCBW under PBO number": [370, 343], Others: [370, 316]
    } : {
      "Local sales": [39, 440], "Constructive export": [39, 424], "Scrap waste": [39, 408],
      Hazardous: [39, 393], "Non-hazardous": [39, 377], "Return to source": [39, 361],
      "Sub-con completed": [39, 346], "Defective items": [39, 330], "Return equipment": [39, 314],
      "Temporary transfer to CBW": [307, 440], "Temporary transfer to non-CBW": [307, 424],
      Others: [307, 408]
    };
    purposes.forEach((purpose) => {
      if (Object.prototype.hasOwnProperty.call(purposeBoxes, purpose)) {
        const [x, y] = purposeBoxes[purpose];
        writeCell(pages[0], "X", x, y, 7, 7);
      }
    });
    if (purposes.includes("Others")) writeCell(pages[0], values.bringPurposeOther, type === "PBI" ? 415 : 352, type === "PBI" ? 316 : 408, 150, 7);
    if (type === "PBI" && purposes.includes("Return from TTCBW under PBO number")) writeCell(pages[0], values.ttcbwPboNumber, 370, 354, 150, 7);
    if (type === "PBI" && purposes.includes("Return from TTNCBW under PBO number")) writeCell(pages[0], values.ttncbwPboNumber, 370, 327, 150, 7);
    writeCell(pages[0], values.applicationDate, 35, 294 + offset, 155);
    writeCell(pages[0], values.documentReferenceNumber, 200, 294 + offset, 155);
    writeCell(pages[0], values.enterprise, 365, 294 + offset, 195);
    writeCell(pages[0], values.recommendedBy, 35, 237 + offset, 155);
    writeCell(pages[0], values.approver, 200, 237 + offset, 155);
    writeCell(pages[0], values.validUntil, 365, 237 + offset, 195);
    writeCell(pages[0], values.recommendedDate, 104, 200 + offset, 80, 8);
    writeCell(pages[0], values.approvedDate, 269, 200 + offset, 80, 8);
  } else {
    const isTransfer = type === "Transfer Notification";
    const offset = type === "EXGP" ? 2.9 : isTransfer ? 0.7 : 0;
    if (!isTransfer) writeCell(pages[0], values.controlNumber, 412, 770 + offset, 150);
    writeCell(pages[0], values.applicationDate, 480, 734 + offset, 80, 8);
    writeCell(pages[0], values.supplierOrConsignee, 320, 644 + offset, 235);
    writeCell(pages[0], values.enterprise, 35, 580 + offset, 265);
    if (!isTransfer) {
      writeCell(pages[0], values.documentReferenceNumber, 35, type === "EXGP" ? 305 : 316, 370);
      writeCell(pages[0], values.approver, 302, type === "EXGP" ? 87 : 94, 250);
      writeCell(pages[0], values.approvedDate, type === "EXGP" ? 477 : 473, type === "EXGP" ? 189 : 196, 78, 8);
      writeCell(pages[0], values.validUntil, type === "EXGP" ? 462 : 457, type === "EXGP" ? 161 : 168, 93, 8);
    } else {
      writeCell(pages[0], values.recommendedBy, 35, 120, 160);
      writeCell(pages[0], values.approver, 211, 120, 170);
      writeCell(pages[0], values.recommendedDate, 110, 82, 88, 8);
      writeCell(pages[0], values.approvedDate, 270, 82, 105, 8);
      writeCell(pages[0], values.validUntil, 470, 247, 85, 8);
    }
    if (["ENGP", "EXGP", "Transfer Notification"].includes(type)) {
      writeCell(pages[0], values.officialNameAndSignature, 35, 604, 275);
    }
    const purposes = type === "ENGP"
      ? { Borrowed: 199.8, Trading: 190.7, Consumption: 181.4, "Whole Sale": 172.3, Other: 163.1 }
      : type === "EXGP"
        ? { Return: 193.2, Trading: 184.1, Consumption: 174.8, "Whole Sale": 165.7, Other: 156.5 }
        : { "Intrazone Sale": 292.4, "Intrazone Transfer": 283.2, Warehousing: 274.1, "Sub-contracting": 264.8, Other: 255.7 };
    if (Object.prototype.hasOwnProperty.call(purposes, values.purpose)) {
      writeCell(pages[0], "X", 48, purposes[values.purpose], 6, 7);
      if (values.purpose === "Other") {
        writeCell(pages[0], values.purposeOther, 140, purposes.Other + 3, 74, 8);
      }
    }
    if (isTransfer) {
      const attachmentPositions = [
        ["Original Receipt", 294.4],
        ["Delivery Receipt", 285.2],
        ["Sales Invoice", 276.1],
        ["Purchase Order", 266.8],
        ["Company Gate Pass", 257.7],
        ["Contract Agreement", 248.5],
        ["Letter of Authority (if applicable)", 239.4],
        ["Previous Approved Transfer Notification", 230.2]
      ];
      const selectedAttachments = String(values.transferAttachmentTypes || "").split(";").map((value) => value.trim());
      attachmentPositions.forEach(([name, y]) => {
        if (selectedAttachments.includes(name)) writeCell(pages[0], "X", 238, y, 7, 7);
      });
      const transferTypePositions = { Single: 292.4, Multiple: 283.2 };
      if (Object.prototype.hasOwnProperty.call(transferTypePositions, values.transferType)) {
        writeCell(pages[0], "X", 432, transferTypePositions[values.transferType], 7, 7);
      }
    }
  }

  const visibleItems = isBringPermit ? itemCount : Math.min(itemCount, 10);
  for (let index = 0; index < visibleItems; index += 1) {
    let page;
    let row;
    let cells;
    if (!isBringPermit) {
      page = pages[0];
      row = index;
      cells = [[35, 55], [163, 165], [95, 62]];
    } else if (index < firstPageRows) {
      page = pages[0];
      row = index;
      cells = [[35, 50], [95, 203], [309, 80]];
    } else {
      const continuation = Math.floor((index - firstPageRows) / 36);
      page = pages[continuation + 1];
      row = (index - firstPageRows) % 36;
      cells = [[55, 50], [115, 160], [286, 80]];
    }
    const y = !isBringPermit ? (type === "EXGP" ? 533 : 530) - row * 18
      : (index < firstPageRows ? 691 : 740) - row * 18.9;
    writeCell(page, lists[1][index], cells[0][0], y, cells[0][1]);
    writeCell(page, lists[0][index], cells[1][0], y, cells[1][1]);
    writeCell(page, lists[2][index], cells[2][0], y, cells[2][1]);
    const valueCells = !isBringPermit ? [[400, 70], [480, 78]]
      : index < firstPageRows ? [[400, 74], [485, 74]] : [[378, 74], [463, 75]];
    writeCell(page, dollarValues[index], valueCells[0][0], y, valueCells[0][1]);
    writeCell(page, pesoValues[index], valueCells[1][0], y, valueCells[1][1]);
  }
  if (signature) {
    const signatureBytes = Uint8Array.from(
      atob(signature.signatureData.replace(/^data:image\/png;base64,/, "")),
      (character) => character.charCodeAt(0)
    );
    const image = await pdf.embedPng(signatureBytes);
    const locations = {
      PBI: [200, 247, 88, 24, 200, 241],
      PBO: [200, 246, 88, 24, 200, 240],
      ENGP: [302, 104, 88, 24, 302, 98],
      EXGP: [302, 97, 88, 24, 302, 91],
      "Transfer Notification": [211, 131, 88, 24, 211, 125]
    };
    const [x, y, width, height, textX, textY] = locations[type];
    pages[0].drawImage(image, { x, y, width, height });
    const signedAt = new Date(signature.signedAt);
    const timestamp = Number.isNaN(signedAt.getTime())
      ? signature.signedAt
      : signedAt.toLocaleString("en-PH", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    writeCell(pages[0], `E-signed by ${signature.signerName}`, textX, textY, 170, 6);
    writeCell(pages[0], timestamp, textX, textY - 6, 170, 6);
  }
  return pdf.save();
}
