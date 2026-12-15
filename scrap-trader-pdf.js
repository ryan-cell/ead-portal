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
  if (applicationChecks.new) mark(0, 0.224, 0.157);
  if (applicationChecks.renewal) mark(0, 0.224, 0.179);

  writeRelative(0, record.applicationNumber, 0.77, 0.151, 0.15, 8);
  writeRelative(0, record.applicationDate, 0.77, 0.165, 0.15, 8);
  writeRelative(0, record.applicationFee, 0.80, 0.178, 0.12, 8);
  writeRelative(0, record.applicationOrNumber, 0.76, 0.191, 0.16, 8);
  writeRelative(0, record.companyName, 0.085, 0.280, 0.80, 9);
  writeRelative(0, record.addressStreet, 0.17, 0.323, 0.56, 8);
  writeRelative(0, record.addressBarangay, 0.17, 0.343, 0.56, 8);
  writeRelative(0, record.addressCity, 0.17, 0.363, 0.56, 8);
  writeRelative(0, record.addressProvince, 0.17, 0.386, 0.38, 8);
  writeRelative(0, record.addressZip, 0.67, 0.386, 0.07, 8);

  const ownershipPositions = {
    Corporation: 0.329,
    Partnership: 0.350,
    "Sole Proprietorship": 0.371,
    Cooperative: 0.392
  };
  if (ownershipPositions[record.ownershipType]) mark(0, 0.789, ownershipPositions[record.ownershipType]);

  writeRelative(0, record.telephone || "N/A", 0.17, 0.430, 0.31, 8);
  writeRelative(0, record.cellphone, 0.62, 0.430, 0.28, 8);
  writeRelative(0, record.companyEmail, 0.17, 0.455, 0.70, 8);

  const materialPositions = {
    Aluminum: [0.092, 0.504], "Iron/Steel": [0.244, 0.504], Rubber: [0.344, 0.504],
    Ceramic: [0.092, 0.525], Lead: [0.244, 0.525], Textile: [0.344, 0.525],
    Chemical: [0.092, 0.546], Leather: [0.244, 0.546], Wood: [0.344, 0.546],
    Copper: [0.092, 0.567], Metal: [0.244, 0.567], Zinc: [0.344, 0.567],
    Glass: [0.092, 0.588], Paper: [0.244, 0.588], Others: [0.344, 0.588]
  };
  (Array.isArray(record.scrapMaterials) ? record.scrapMaterials : []).forEach((material) => {
    const position = materialPositions[material];
    if (position) mark(0, position[0], position[1]);
  });
  if (record.scrapMaterials?.includes("Others")) writeRelative(0, record.scrapMaterialsOther, 0.395, 0.588, 0.13, 7);

  const intendedUses = String(record.materialsAndUses || "").replace(/\s+/g, " ").trim();
  const useWords = intendedUses.split(" ");
  const useLines = ["", "", "", ""];
  let useLine = 0;
  useWords.forEach((word) => {
    const next = useLines[useLine] ? `${useLines[useLine]} ${word}` : word;
    if (textWidth(next, 8) > pageWidth * 0.34 && useLine < useLines.length - 1) useLine += 1;
    useLines[useLine] = useLines[useLine] ? `${useLines[useLine]} ${word}` : word;
  });
  useLines.forEach((line, index) => writeRelative(0, line, 0.55, 0.514 + index * 0.0205, 0.35, 8));

  const signatoryFullName = [record.signatoryFirstName, record.signatoryMiddleName, record.signatoryName]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(" ");
  writeRelative(0, record.signatoryName, 0.145, 0.644, 0.49, 8);
  writeRelative(0, record.signatoryFirstName, 0.145, 0.665, 0.49, 8);
  writeRelative(0, record.signatoryMiddleName, 0.145, 0.686, 0.49, 8);
  writeRelative(0, record.signatoryDesignation, 0.71, 0.654, 0.19, 8);
  writeRelative(0, record.signatoryEmail || "N/A", 0.17, 0.712, 0.47, 8);
  writeRelative(0, record.idPresented, 0.75, 0.683, 0.16, 8);
  writeRelative(0, record.idNumber, 0.72, 0.704, 0.18, 8);
  const idDates = [record.idIssueDate, record.idExpiryDate].filter(Boolean).join(" / ") || "N/A";
  writeRelative(0, idDates, 0.77, 0.724, 0.14, 6.5);

  writeRelative(1, record.signatureTypedName || signatoryFullName || record.signatoryName || "", 0.12, 0.096, 0.38, 9);
  writeRelative(1, record.applicationDate, 0.63, 0.096, 0.22, 9);

  if (record.processorFirstName || record.processorMiddleInitial) {
    writeRelative(1, record.processorName, 0.10, 0.203, 0.19, 8);
    writeRelative(1, record.processorFirstName, 0.31, 0.203, 0.18, 8);
    writeRelative(1, record.processorMiddleInitial, 0.52, 0.203, 0.05, 8);
  } else {
    writeRelative(1, record.processorName, 0.10, 0.203, 0.47, 8);
  }
  writeRelative(1, record.processorIdPresented, 0.62, 0.203, 0.27, 8);
  writeRelative(1, record.processorIdNumber, 0.60, 0.226, 0.14, 7);
  const processorIdDates = [record.processorIdIssueDate, record.processorIdExpiryDate].filter(Boolean).join(" / ");
  writeRelative(1, processorIdDates, 0.72, 0.226, 0.17, 6);
  if (record.authorizationLetterAttached) mark(1, 0.08, 0.244);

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
