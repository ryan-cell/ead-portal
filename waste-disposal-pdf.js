window.EADWastePdf = (() => {
  // Positions are measured on the 924 x 1307 pixel render of the official EAD-FM-014 Rev. 03 form.
  const RENDER_WIDTH = 924;
  const RENDER_HEIGHT = 1307;
  const rowCenters = [327, 355, 383, 410, 437, 465, 493];

  async function create(record) {
    const template = window.EAD_WASTE_DISPOSAL_TEMPLATE_BASE64;
    if (!template || !window.PDFLib) throw new Error("The bundled Scrap and Waste Disposal form could not be loaded.");
    const pdf = await PDFLib.PDFDocument.load(template);
    const font = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);
    const page = pdf.getPages()[0];
    const { width, height } = page.getSize();
    const px = (value) => (value / RENDER_WIDTH) * width;
    const py = (value) => height - (value / RENDER_HEIGHT) * height;

    function clean(text) {
      return Array.from(String(text ?? "").replace(/\s+/g, " ").trim()).map((character) => {
        try {
          font.encodeText(character);
          return character;
        } catch (error) {
          return "?";
        }
      }).join("");
    }

    function fit(text, maxWidth, maxSize) {
      let size = maxSize;
      while (size > 5.5 && font.widthOfTextAtSize(text, size) > maxWidth) size -= 0.5;
      return size;
    }

    function write(target, text, x, y, maxWidth, maxSize = 8.5) {
      const value = clean(text);
      if (!value) return;
      const size = fit(value, maxWidth, maxSize);
      let output = value;
      while (output.length > 1 && font.widthOfTextAtSize(output, size) > maxWidth) output = output.slice(0, -1);
      target.drawText(output, { x, y, size, font });
    }

    function field(text, left, right, y) {
      write(page, text, px(left), py(y + 4), px(right - left), 8.5);
    }

    function mark(centerX, centerY) {
      page.drawText("X", { x: px(centerX) - 3, y: py(centerY) - 3.5, size: 10, font });
    }

    function wrap(text, maxWidth, size) {
      const lines = [];
      String(text ?? "").split(/\r?\n/).forEach((paragraph) => {
        let line = "";
        clean(paragraph).split(" ").filter(Boolean).forEach((word) => {
          const next = line ? `${line} ${word}` : word;
          if (font.widthOfTextAtSize(next, size) <= maxWidth) {
            line = next;
          } else {
            if (line) lines.push(line);
            line = word;
          }
        });
        lines.push(line);
      });
      return lines;
    }

    field(record.company, 195, 575, 127);
    field(record.referenceNumber, 664, 860, 127);
    field(`${record.enterpriseContact} / ${record.enterprisePhone}`, 295, 580, 154);
    field(record.disposalDate, 684, 860, 154);
    field(record.buyer, 278, 580, 181);
    field(record.carrierCount, 714, 860, 181);
    field(`${record.buyerContact} / ${record.buyerPhone}`, 295, 580, 208);
    field(record.plates, 660, 860, 208);

    if (record.hazardous?.length) mark(175, 257);
    if (record.nonHazardous?.length) mark(450, 257);

    const labelled = Boolean(record.hazardous?.length && record.nonHazardous?.length);
    const items = [
      ...(record.hazardous || []).map((item) => ({ ...item, category: "HAZARDOUS", tag: labelled ? "(HAZARDOUS) " : "" })),
      ...(record.nonHazardous || []).map((item) => ({ ...item, category: "NON-HAZARDOUS", tag: labelled ? "(NON-HAZARDOUS) " : "" }))
    ];
    const overflow = items.slice(rowCenters.length);
    items.slice(0, rowCenters.length).forEach((item, index) => {
      const y = py(rowCenters[index] + 4);
      write(page, `${item.tag}${item.description}`, px(92), y, px(366), 8.5);
      write(page, item.quantity, px(472), y, px(384), 8.5);
    });
    if (overflow.length) write(page, "CONTINUED ON ATTACHED PAGE", px(92), py(516), px(250), 6.5);

    write(page, `PRINTED NAME: ${record.officialName}`, px(92), py(626), px(480), 8.5);

    const approved = record.status === "Approved for disposal";
    const denied = record.status === "Denied for disposal";
    if (approved) {
      mark(172, 702);
      if (record.approvedHazardous) page.drawText("X", { x: px(339.5), y: py(702) - 3.5, size: 9, font });
      if (record.approvedNonHazardous) page.drawText("X", { x: px(440.5), y: py(702) - 3.5, size: 9, font });
    }
    if (denied) {
      mark(172, 727);
      write(page, record.denialReason, px(350), py(725), px(490), 8.5);
    }
    if (approved || denied) {
      write(page, `${record.endorsementOfficial}, ${record.endorsementDate}`, px(92), py(776), px(480), 8.5);
    }

    write(page, record.examiner, px(158), py(859), px(400), 8.5);
    const findings = wrap(record.examinationFindings, px(765), 8.5);
    const findingLines = 4;
    findings.slice(0, findingLines).forEach((line, index) => {
      page.drawText(line, { x: px(92), y: py(886 + index * 13), size: 8.5, font });
    });
    const findingOverflow = findings.slice(findingLines);
    if (findingOverflow.length) write(page, "CONTINUED ON ATTACHED PAGE", px(600), py(933), px(250), 6.5);

    if (overflow.length || findingOverflow.length) {
      let continuation;
      let y = 0;
      const fresh = () => {
        continuation = pdf.addPage([width, height]);
        y = height - 60;
        continuation.drawText("SCRAP AND WASTE DISPOSAL FORM - CONTINUATION", { x: 50, y, size: 12, font });
        y -= 16;
        continuation.drawText(clean(`Reference No.: ${record.referenceNumber}   Enterprise: ${record.company}`).slice(0, 110), { x: 50, y, size: 9, font });
        y -= 28;
      };
      fresh();
      if (overflow.length) {
        const columns = [
          { title: "NO.", x: 50, width: 30 },
          { title: "TYPE", x: 80, width: 90 },
          { title: "ITEM/S", x: 170, width: 215 },
          { title: "QUANTITY / UNIT OF MEASURE", x: 385, width: 160 }
        ];
        const rowHeight = 20;
        const left = 50;
        const right = 545;
        const rule = (at) => continuation.drawLine({ start: { x: left, y: at }, end: { x: right, y: at }, thickness: 0.7 });
        const header = () => {
          rule(y);
          columns.forEach((column) => write(continuation, column.title, column.x + 4, y - 13, column.width - 8, 7));
          y -= rowHeight;
        };
        let top = 0;
        const closeTable = () => {
          rule(y);
          [left, ...columns.slice(1).map((column) => column.x), right].forEach((lineX) => {
            continuation.drawLine({ start: { x: lineX, y: top }, end: { x: lineX, y }, thickness: 0.7 });
          });
        };
        const startTable = () => {
          top = y;
          header();
        };
        continuation.drawText("ITEMS FOR DISPOSAL (CONTINUED)", { x: left, y, size: 10, font });
        y -= 12;
        startTable();
        overflow.forEach((item, index) => {
          if (y < 70) {
            closeTable();
            fresh();
            startTable();
          }
          rule(y);
          write(continuation, String(index + rowCenters.length + 1), columns[0].x + 4, y - 13, columns[0].width - 8, 9);
          write(continuation, item.category, columns[1].x + 4, y - 13, columns[1].width - 8, 8);
          write(continuation, item.description, columns[2].x + 4, y - 13, columns[2].width - 8, 9);
          write(continuation, item.quantity, columns[3].x + 4, y - 13, columns[3].width - 8, 9);
          y -= rowHeight;
        });
        closeTable();
        y -= 24;
      }
      if (findingOverflow.length) {
        if (y < 90) fresh();
        continuation.drawText("EXAMINATION FINDINGS (CONTINUED)", { x: 50, y, size: 10, font });
        y -= 16;
        wrap(findingOverflow.join(" "), width - 100, 9).forEach((line) => {
          if (y < 60) fresh();
          continuation.drawText(line, { x: 50, y, size: 9, font });
          y -= 13;
        });
      }
    }

    return pdf.save();
  }

  async function open(record) {
    const popup = window.open("", "_blank");
    try {
      const bytes = await create(record);
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      if (popup) popup.location.href = url;
      else window.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 120000);
    } catch (error) {
      if (popup) popup.close();
      throw error;
    }
  }

  return { create, open };
})();
