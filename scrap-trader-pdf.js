async function createScrapTraderPdf(record) {
  const template = window.EAD_SCRAP_TRADER_TEMPLATE_BASE64;
  if (!template) throw new Error("The bundled Scrap Trader Accreditation template could not be loaded.");
  const pdf = await PDFLib.PDFDocument.load(template);
  if (pdf.getPageCount() < 2) throw new Error("The Scrap Trader Accreditation form has an unexpected number of pages.");
  const font = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);
  const pages = pdf.getPages();
  const pageSize = pages.map((page) => page.getSize());
  const characterSpacing = 0.1;

  function textWidth(text, size) {
    try {
      return font.widthOfTextAtSize(String(text), size) + Math.max(0, String(text).length - 1) * characterSpacing;
    } catch (error) {
      throw new Error("A field contains characters the PDF font cannot display. Replace those characters before printing.");
    }
  }

  function write(pageIndex, text, x, y, width, maxSize = 9) {
    const value = String(text ?? "").replace(/\s+/g, " ").trim();
    if (!value) return;
    let size = maxSize;
    while (size > 6 && textWidth(value, size) > width) size -= 0.5;
    if (textWidth(value, size) > width) size = 6;
    pages[pageIndex].drawText(value, {
      x,
      y,
      size,
      font,
      characterSpacing,
      maxWidth: width
    });
  }

  function x(pageIndex, ratio) {
    return pageSize[pageIndex].width * ratio;
  }

  function fromTop(pageIndex, ratio) {
    return pageSize[pageIndex].height * (1 - ratio);
  }

  function writeRelative(pageIndex, text, left, top, width, maxSize = 9) {
    write(pageIndex, text, x(pageIndex, left), fromTop(pageIndex, top), pageSize[pageIndex].width * width, maxSize);
  }

  function mark(pageIndex, left, top) {
    write(pageIndex, "X", x(pageIndex, left), fromTop(pageIndex, top), 10, 9);
  }

  const pageWidth = pageSize[0].width;
  const applicationChecks = record.applicationType === "Renewal"
    ? { renewal: true }
    : { new: true };
  if (applicationChecks.new) mark(0, 0.263, 0.170);
  if (applicationChecks.renewal) mark(0, 0.263, 0.198);

  writeRelative(0, record.companyName, 0.105, 0.281, 0.70, 9);
  writeRelative(0, record.addressStreet, 0.20, 0.360, 0.62, 8);
  writeRelative(0, record.addressBarangay, 0.20, 0.388, 0.62, 8);
  writeRelative(0, record.addressCity, 0.20, 0.416, 0.46, 8);
  writeRelative(0, record.addressProvince, 0.20, 0.444, 0.41, 8);
  writeRelative(0, record.addressZip, 0.75, 0.444, 0.11, 8);

  const ownershipPositions = {
    Corporation: 0.356,
    Partnership: 0.383,
    "Sole Proprietorship": 0.410,
    Cooperative: 0.437
  };
  if (ownershipPositions[record.ownershipType]) mark(0, 0.825, ownershipPositions[record.ownershipType]);

  writeRelative(0, record.telephone || "N/A", 0.20, 0.475, 0.33, 8);
  writeRelative(0, record.cellphone, 0.55, 0.475, 0.42, 8);
  writeRelative(0, record.companyEmail, 0.20, 0.506, 0.77, 8);

  const materialPositions = {
    Aluminum: [0.103, 0.558], "Iron/Steel": [0.322, 0.558], Rubber: [0.542, 0.558],
    Ceramic: [0.103, 0.586], Lead: [0.322, 0.586], Textile: [0.542, 0.586],
    Chemical: [0.103, 0.614], Leather: [0.322, 0.614], Wood: [0.542, 0.614],
    Copper: [0.103, 0.642], Metal: [0.322, 0.642], Zinc: [0.542, 0.642],
    Glass: [0.103, 0.670], Paper: [0.322, 0.670], Others: [0.542, 0.670]
  };
  (Array.isArray(record.scrapMaterials) ? record.scrapMaterials : []).forEach((material) => {
    const position = materialPositions[material];
    if (position) mark(0, position[0], position[1]);
  });
  if (record.scrapMaterials?.includes("Others")) writeRelative(0, record.scrapMaterialsOther, 0.61, 0.674, 0.16, 7);

  const intendedUses = String(record.materialsAndUses || "").replace(/\s+/g, " ").trim();
  const useWords = intendedUses.split(" ");
  const useLines = ["", "", "", ""];
  let useLine = 0;
  useWords.forEach((word) => {
    const next = useLines[useLine] ? `${useLines[useLine]} ${word}` : word;
    if (textWidth(next, 8) > pageWidth * 0.34 && useLine < useLines.length - 1) useLine += 1;
    useLines[useLine] = useLines[useLine] ? `${useLines[useLine]} ${word}` : word;
  });
  useLines.forEach((line, index) => writeRelative(0, line, 0.56, 0.558 + index * 0.025, 0.42, 8));

  writeRelative(0, record.signatoryName, 0.17, 0.735, 0.58, 8);
  writeRelative(0, record.signatoryDesignation, 0.80, 0.704, 0.17, 8);
  writeRelative(0, record.signatoryEmail || "N/A", 0.19, 0.792, 0.58, 8);
  writeRelative(0, record.idPresented, 0.80, 0.746, 0.17, 8);
  writeRelative(0, record.idNumber, 0.80, 0.774, 0.17, 8);
  const idDates = [record.idIssueDate, record.idExpiryDate].filter(Boolean).join(" / ") || "N/A";
  writeRelative(0, idDates, 0.79, 0.803, 0.18, 7);

  writeRelative(1, record.signatureTypedName || record.signatoryName, 0.25, 0.104, 0.38, 9);
  writeRelative(1, record.applicationDate, 0.75, 0.104, 0.16, 9);

  if (record.processorName) {
    writeRelative(1, record.processorName, 0.18, 0.215, 0.36, 8);
    writeRelative(1, record.processorIdPresented, 0.69, 0.211, 0.27, 8);
    writeRelative(1, record.processorIdNumber, 0.68, 0.229, 0.17, 8);
  }

  const submittedRequirements = new Set(
    (Array.isArray(record.requirements) ? record.requirements : [])
      .filter((requirement) => requirement.status === "Submitted")
      .map((requirement) => requirement.id)
  );
  const requirementPositions = {
    applicationForm: 0.384, businessPermit: 0.405, birRegistration: 0.422,
    secretaryCertificate: 0.441, previousAccreditation: 0.459, denrEcc: 0.477,
    financialDocuments: 0.507, goodStanding: 0.540, denrNoViolation: 0.598,
    transporterRegistration: 0.617, tsdRegistration: 0.635
  };
  Object.entries(requirementPositions).forEach(([id, top]) => {
    if (submittedRequirements.has(id)) mark(1, 0.125, top);
  });

  return pdf.save();
}
